const axios = require("axios");
const KHALTI_CONFIG = require("../config/khaltiConfig");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const generateTrackingCode = require("../utils/generateTrackingCode");

const MIN_KHALTI_AMOUNT_IN_PAISA = 1000;

const getKhaltiHeaders = () => {
  if (!KHALTI_CONFIG.SECRET_KEY) {
    throw new Error("Khalti secret key is missing");
  }

  return {
    Authorization: `Key ${KHALTI_CONFIG.SECRET_KEY}`,
    "Content-Type": "application/json",
  };
};

const getKhaltiErrorMessage = (error, fallbackMessage) => {
  if (error.code === "ECONNABORTED") {
    return "Khalti request timed out";
  }

  return (
    error.response?.data?.detail ||
    error.response?.data?.message ||
    error.message ||
    fallbackMessage
  );
};

const postToKhalti = (url, payload) =>
  axios.post(url, payload, {
    headers: getKhaltiHeaders(),
    timeout: KHALTI_CONFIG.TIMEOUT,
  });

const toPaisa = (amount) => Math.round(Number(amount) * 100);
const getItemProductId = (item) => String(item.product?._id || item.product);

const populateOrders = (query) =>
  query
    .populate("user", "name email phone")
    .populate("vendor", "name email phone organizationName")
    .populate("payment", "provider status amount transactionId pidx")
    .populate("items.product", "name images category price");

const getProductsMap = async (items) => {
  const productIds = [...new Set(items.map(getItemProductId))];
  const products = await Product.find({ _id: { $in: productIds } });
  return new Map(products.map((product) => [String(product._id), product]));
};

const ensureProductStillExists = (item, product) => {
  if (!product) {
    throw new Error("A product in your cart no longer exists");
  }

  if (product.stock < item.quantity) {
    throw new Error(`Not enough stock left for ${product.name}`);
  }
};

const ensureItemCanBeInitiated = (item, product) => {
  ensureProductStillExists(item, product);

  if (product.status !== "active") {
    throw new Error(`${product.name} is no longer available for purchase`);
  }
};

const buildCartSnapshot = (cart, productsMap) => {
  const items = cart.items.map((item) => {
    const product = productsMap.get(getItemProductId(item));

    ensureItemCanBeInitiated(item, product);

    return {
      product: product._id,
      vendor: product.vendor,
      quantity: item.quantity,
      price: Number(Number(item.price).toFixed(2)),
      name: item.name || product.name,
      image: item.image || product.images?.[0] || "",
    };
  });

  return {
    items,
    subtotal: Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)),
  };
};

const groupItemsByVendor = (items) => {
  const groupedItems = new Map();

  items.forEach((item) => {
    const vendorId = String(item.vendor);
    const currentItems = groupedItems.get(vendorId) || [];
    currentItems.push(item);
    groupedItems.set(vendorId, currentItems);
  });

  return groupedItems;
};

const reconcileCartAfterSuccessfulPayment = (cart, purchasedItems) => {
  const purchasedQuantities = new Map();

  purchasedItems.forEach((item) => {
    const productId = getItemProductId(item);
    purchasedQuantities.set(productId, (purchasedQuantities.get(productId) || 0) + item.quantity);
  });

  cart.items = cart.items.reduce((remainingItems, item) => {
    const productId = getItemProductId(item);
    const purchasedQuantity = purchasedQuantities.get(productId) || 0;

    if (!purchasedQuantity) {
      remainingItems.push(item);
      return remainingItems;
    }

    const remainingQuantity = item.quantity - purchasedQuantity;
    purchasedQuantities.delete(productId);

    if (remainingQuantity > 0) {
      item.quantity = remainingQuantity;
      remainingItems.push(item);
    }

    return remainingItems;
  }, []);

  cart.subtotal = Number(
    cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
};

const initiateKhaltiPayment = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error("Your cart is empty");
  }

  const { shippingInfo } = req.body;

  if (
    !shippingInfo?.fullName ||
    !shippingInfo?.email ||
    !shippingInfo?.phone ||
    !shippingInfo?.address ||
    !shippingInfo?.city
  ) {
    res.status(400);
    throw new Error("Complete shipping information is required");
  }

  const productsMap = await getProductsMap(cart.items);
  const cartSnapshot = buildCartSnapshot(cart, productsMap);
  const amount = toPaisa(cartSnapshot.subtotal);
  const purchaseOrderId = `PO-${Date.now()}-${String(req.user._id).slice(-4)}`;

  if (!cartSnapshot.items.length) {
    res.status(400);
    throw new Error("Your cart is empty");
  }

  if (amount < MIN_KHALTI_AMOUNT_IN_PAISA) {
    res.status(400);
    throw new Error("Khalti checkout requires a minimum amount of Rs. 10");
  }

  const payload = {
    return_url: `${KHALTI_CONFIG.WEBSITE_URL.replace(/\/$/, "")}/payment/khalti-return`,
    website_url: KHALTI_CONFIG.WEBSITE_URL,
    amount,
    purchase_order_id: purchaseOrderId,
    purchase_order_name: `PawPets Store Order ${purchaseOrderId}`,
    customer_info: {
      name: shippingInfo.fullName,
      email: shippingInfo.email,
      phone: shippingInfo.phone,
    },
    amount_breakdown: [
      {
        label: "Subtotal",
        amount,
      },
    ],
    product_details: cartSnapshot.items.map((item) => ({
      identity: String(item.product),
      name: item.name,
      total_price: toPaisa(item.price * item.quantity),
      quantity: item.quantity,
      unit_price: toPaisa(item.price),
    })),
  };

  try {
    const response = await postToKhalti(KHALTI_CONFIG.INITIATE_URL, payload);

    const payment = await Payment.create({
      user: req.user._id,
      provider: "khalti",
      amount: cartSnapshot.subtotal,
      pidx: response.data.pidx,
      purchaseOrderId,
      paymentUrl: response.data.payment_url,
      status: "initiated",
      shippingInfo,
      cartSnapshot,
      response: response.data,
    });

    res.json({
      message: "Payment initiated successfully",
      paymentUrl: response.data.payment_url,
      pidx: response.data.pidx,
      paymentId: payment._id,
      purchaseOrderId,
    });
  } catch (error) {
    const message = getKhaltiErrorMessage(error, "Payment initiation failed");

    res.status(error.code === "ECONNABORTED" ? 504 : 400);
    throw new Error(`Khalti payment initiation failed: ${message}`);
  }
});

const verifyKhaltiPayment = asyncHandler(async (req, res) => {
  const { pidx } = req.body;

  if (!pidx) {
    res.status(400);
    throw new Error("Payment pidx is required");
  }

  const payment = await Payment.findOne({ pidx, user: req.user._id });

  if (!payment) {
    res.status(404);
    throw new Error("Payment record not found");
  }

  if (payment.status === "completed" && payment.orderIds.length > 0) {
    const existingOrders = await populateOrders(
      Order.find({ _id: { $in: payment.orderIds } }).sort({ createdAt: -1 })
    );

    res.json({
      message: "Payment already verified",
      orders: existingOrders,
      payment,
    });
    return;
  }

  try {
    const response = await postToKhalti(KHALTI_CONFIG.LOOKUP_URL, { pidx });

    const lookupData = response.data;
    const paymentStatus = lookupData.status || "";
    const lookupPurchaseOrderId = lookupData.purchase_order_id || lookupData.purchaseOrderId || "";

    payment.response = lookupData;

    if (paymentStatus !== "Completed") {
      if (!["Pending", "Initiated"].includes(paymentStatus)) {
        payment.status = "failed";
      }

      await payment.save();
      res.status(400);
      throw new Error(`Payment not completed. Current status: ${paymentStatus || "Unknown"}`);
    }

    if (lookupPurchaseOrderId && payment.purchaseOrderId && lookupPurchaseOrderId !== payment.purchaseOrderId) {
      payment.status = "failed";
      await payment.save();
      res.status(400);
      throw new Error("Verified payment does not match the initiated purchase order");
    }

    if (Number(lookupData.total_amount) !== toPaisa(payment.amount)) {
      payment.status = "failed";
      await payment.save();
      res.status(400);
      throw new Error("Verified payment amount does not match the initiated order amount");
    }

    let orderSource = payment.cartSnapshot?.items?.length ? payment.cartSnapshot : null;
    const currentCart = await Cart.findOne({ user: req.user._id });

    if (!orderSource) {
      if (!currentCart || currentCart.items.length === 0) {
        res.status(400);
        throw new Error("Cart is empty. Orders could not be created.");
      }

      const fallbackProductsMap = await getProductsMap(currentCart.items);
      orderSource = buildCartSnapshot(currentCart, fallbackProductsMap);
    }

    const productsMap = await getProductsMap(orderSource.items);

    orderSource.items.forEach((item) => {
      const product = productsMap.get(getItemProductId(item));
      ensureProductStillExists(item, product);
    });

    const groupedItems = groupItemsByVendor(orderSource.items);
    const createdOrders = [];

    for (const [vendorId, items] of groupedItems.entries()) {
      const totalAmount = Number(
        items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
      );

      const order = await Order.create({
        user: req.user._id,
        vendor: vendorId,
        items: items.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
          image: item.image,
        })),
        totalAmount,
        paymentMethod: "khalti",
        paymentStatus: "paid",
        shippingInfo: payment.shippingInfo,
        payment: payment._id,
        trackingCode: generateTrackingCode(),
        orderStatus: "processing",
        khalti: {
          pidx,
          transactionId: lookupData.transaction_id || lookupData.transactionId || "",
          raw: lookupData,
        },
      });

      createdOrders.push(order);
    }

    for (const item of orderSource.items) {
      const product = productsMap.get(getItemProductId(item));
      product.stock -= item.quantity;
      await product.save();
    }

    payment.status = "completed";
    payment.transactionId = lookupData.transaction_id || lookupData.transactionId || "";
    payment.orderIds = createdOrders.map((order) => order._id);

    if (!payment.cartSnapshot?.items?.length) {
      payment.cartSnapshot = orderSource;
    }

    await payment.save();

    if (currentCart) {
      reconcileCartAfterSuccessfulPayment(currentCart, orderSource.items);
      await currentCart.save();
    }

    const populatedOrders = await populateOrders(
      Order.find({ _id: { $in: createdOrders.map((order) => order._id) } }).sort({ createdAt: -1 })
    );

    res.json({
      message: "Payment verified and order created successfully",
      orders: populatedOrders,
      payment,
    });
  } catch (error) {
    const message = getKhaltiErrorMessage(error, "Payment verification failed");

    if (!payment.response || Object.keys(payment.response).length === 0) {
      payment.status = "failed";
      payment.response = { message };
      await payment.save();
    }

    if (!res.statusCode || res.statusCode < 400) {
      res.status(error.code === "ECONNABORTED" ? 504 : 400);
    }

    throw new Error(`Khalti payment verification failed: ${message}`);
  }
});

module.exports = {
  initiateKhaltiPayment,
  verifyKhaltiPayment,
};
