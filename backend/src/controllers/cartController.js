const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

const getEffectivePrice = (product) => {
  const discountedPrice =
    product.discount > 0 ? product.price - (product.price * product.discount) / 100 : product.price;

  return Number(discountedPrice.toFixed(2));
};

const populateCart = (query) =>
  query.populate({
    path: "items.product",
    populate: {
      path: "vendor",
      select: "name organizationName email phone",
    },
  });

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      subtotal: 0,
    });
  }

  return cart;
};

const recalculateCart = (cart) => {
  cart.subtotal = Number(
    cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  return cart;
};

const parseQuantity = (value, { allowZero = false } = {}) => {
  const parsedQuantity = Number(value);

  if (!Number.isInteger(parsedQuantity)) {
    return undefined;
  }

  if (allowZero) {
    return parsedQuantity >= 0 ? parsedQuantity : undefined;
  }

  return parsedQuantity >= 1 ? parsedQuantity : undefined;
};

const getItemProductId = (item) => String(item.product?._id || item.product || "");

const logCartDebug = (label, payload) => {
  if (process.env.NODE_ENV !== "production") {
    console.debug(`[cart] ${label}`, payload);
  }
};

const buildCartResponse = (cart, userId) => {
  const normalizedCart = cart
    ? typeof cart.toObject === "function"
      ? cart.toObject()
      : cart
    : {
        user: userId,
        items: [],
        subtotal: 0,
      };

  return {
    cart: normalizedCart,
    items: Array.isArray(normalizedCart.items) ? normalizedCart.items : [],
    subtotal: Number(normalizedCart.subtotal || 0),
    cartId: normalizedCart._id ? String(normalizedCart._id) : null,
    userId: String(userId),
  };
};

const repairCartItems = async (cart) => {
  if (!cart?.items?.length) {
    return false;
  }

  const productIds = [
    ...new Set(
      cart.items
        .map(getItemProductId)
        .filter((productId) => mongoose.Types.ObjectId.isValid(productId))
    ),
  ];

  const products = productIds.length ? await Product.find({ _id: { $in: productIds } }) : [];
  const productsMap = new Map(products.map((product) => [String(product._id), product]));
  let changed = false;

  cart.items = cart.items.reduce((nextItems, item) => {
    const productId = getItemProductId(item);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      changed = true;
      return nextItems;
    }

    const product = productsMap.get(productId);

    if (!product || !product.vendor || !product.name) {
      changed = true;
      return nextItems;
    }

    const nextPrice = getEffectivePrice(product);
    const nextImage = product.images?.[0] || "";
    const nextQuantity =
      Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0 ? Number(item.quantity) : 1;

    if (String(item.vendor || "") !== String(product.vendor)) {
      item.vendor = product.vendor;
      changed = true;
    }

    if (item.name !== product.name) {
      item.name = product.name;
      changed = true;
    }

    if (Number(item.price) !== nextPrice) {
      item.price = nextPrice;
      changed = true;
    }

    if ((item.image || "") !== nextImage) {
      item.image = nextImage;
      changed = true;
    }

    if (Number(item.quantity) !== nextQuantity) {
      item.quantity = nextQuantity;
      changed = true;
    }

    nextItems.push(item);
    return nextItems;
  }, []);

  const currentSubtotal = Number(cart.subtotal || 0);
  recalculateCart(cart);

  if (currentSubtotal !== cart.subtotal) {
    changed = true;
  }

  return changed;
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const changed = await repairCartItems(cart);

  if (changed) {
    await cart.save();
  }

  const populatedCart = await populateCart(Cart.findById(cart._id));
  const payload = buildCartResponse(populatedCart, req.user._id);

  logCartDebug("get", {
    userId: payload.userId,
    cartId: payload.cartId,
    itemCount: payload.items.length,
  });

  res.status(200).json(payload);
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const parsedQuantity = parseQuantity(quantity);

  if (!productId) {
    res.status(400);
    throw new Error("Product is required");
  }

  if (parsedQuantity === undefined) {
    res.status(400);
    throw new Error("Quantity must be a whole number greater than 0");
  }

  const product = await Product.findById(productId);

  if (!product || product.status !== "active") {
    res.status(404);
    throw new Error("Product not found");
  }

  if (product.stock <= 0) {
    res.status(400);
    throw new Error("This product is out of stock");
  }

  if (product.stock < parsedQuantity) {
    res.status(400);
    throw new Error("Not enough product stock available");
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((item) => String(item.product) === String(product._id));

  if (existingItem) {
    existingItem.quantity += parsedQuantity;

    if (existingItem.quantity > product.stock) {
      res.status(400);
      throw new Error("Requested quantity exceeds stock");
    }
  } else {
    cart.items.push({
      product: product._id,
      vendor: product.vendor,
      quantity: parsedQuantity,
      price: getEffectivePrice(product),
      name: product.name,
      image: product.images?.[0] || "",
    });
  }

  await repairCartItems(cart);
  recalculateCart(cart);
  await cart.save();

  const populatedCart = await populateCart(Cart.findById(cart._id));
  const payload = buildCartResponse(populatedCart, req.user._id);

  logCartDebug("add", {
    userId: payload.userId,
    cartId: payload.cartId,
    productId: String(product._id),
    itemCount: payload.items.length,
  });

  res.status(200).json({
    message: "Product added to cart",
    ...payload,
  });
});

const updateCartItemQuantity = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const parsedQuantity = parseQuantity(quantity, { allowZero: true });

  if (parsedQuantity === undefined) {
    res.status(400);
    throw new Error("Quantity must be a whole number of 0 or more");
  }

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((cartItem) => String(cartItem.product) === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error("Cart item not found");
  }

  const product = await Product.findById(item.product);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (parsedQuantity === 0) {
    cart.items = cart.items.filter((cartItem) => String(cartItem.product) !== req.params.productId);
  } else {
    if (product.stock < parsedQuantity) {
      res.status(400);
      throw new Error("Requested quantity exceeds stock");
    }

    item.quantity = parsedQuantity;
    item.price = getEffectivePrice(product);
  }

  await repairCartItems(cart);
  recalculateCart(cart);
  await cart.save();

  const populatedCart = await populateCart(Cart.findById(cart._id));
  const payload = buildCartResponse(populatedCart, req.user._id);

  logCartDebug("update", {
    userId: payload.userId,
    cartId: payload.cartId,
    productId: req.params.productId,
    itemCount: payload.items.length,
  });

  res.status(200).json({
    message: "Cart updated successfully",
    ...payload,
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((item) => String(item.product) !== req.params.productId);

  await repairCartItems(cart);
  recalculateCart(cart);
  await cart.save();

  const populatedCart = await populateCart(Cart.findById(cart._id));
  const payload = buildCartResponse(populatedCart, req.user._id);

  logCartDebug("remove", {
    userId: payload.userId,
    cartId: payload.cartId,
    productId: req.params.productId,
    itemCount: payload.items.length,
  });

  res.status(200).json({
    message: "Item removed from cart",
    ...payload,
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.subtotal = 0;
  await cart.save();

  const populatedCart = await populateCart(Cart.findById(cart._id));
  const payload = buildCartResponse(populatedCart, req.user._id);

  logCartDebug("clear", {
    userId: payload.userId,
    cartId: payload.cartId,
    itemCount: payload.items.length,
  });

  res.status(200).json({
    message: "Cart cleared successfully",
    ...payload,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
};
