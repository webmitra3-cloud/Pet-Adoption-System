const Order = require("../models/Order");
const asyncHandler = require("../utils/asyncHandler");

const manageableOrderStatuses = ["processing", "shipped", "delivered", "cancelled"];

const populateOrder = (query) =>
  query
    .populate("user", "name email phone")
    .populate("vendor", "name email phone organizationName")
    .populate("payment", "provider status amount transactionId pidx")
    .populate("items.product", "name images category price");

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ user: req.user._id }).sort({ createdAt: -1 }));

  res.json({ orders });
});

const getVendorOrders = asyncHandler(async (req, res) => {
  const orders = await populateOrder(Order.find({ vendor: req.user._id }).sort({ createdAt: -1 }));

  res.json({ orders });
});

const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await populateOrder(Order.find({}).sort({ createdAt: -1 }));

  res.json({ orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await populateOrder(Order.findById(req.params.id));

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const hasAccess =
    req.user.role === "admin" ||
    String(order.user._id) === String(req.user._id) ||
    String(order.vendor._id) === String(req.user._id);

  if (!hasAccess) {
    res.status(403);
    throw new Error("You do not have access to this order");
  }

  res.json({ order });
});

const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    trackingCode: req.params.trackingCode.toUpperCase(),
  }).populate("vendor", "name organizationName email phone");

  if (!order) {
    res.status(404);
    throw new Error("Tracking code not found");
  }

  res.json({
    order: {
      _id: order._id,
      trackingCode: order.trackingCode,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
      vendor: order.vendor,
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus } = req.body;

  if (!orderStatus) {
    res.status(400);
    throw new Error("Order status is required");
  }

  if (!manageableOrderStatuses.includes(orderStatus)) {
    res.status(400);
    throw new Error(`Order status must be one of: ${manageableOrderStatuses.join(", ")}`);
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (req.user.role !== "admin" && String(order.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only update orders assigned to your store");
  }

  order.orderStatus = orderStatus;

  if (orderStatus === "cancelled" && order.paymentStatus === "pending") {
    order.paymentStatus = "failed";
  }

  const updatedOrder = await order.save();
  const populatedOrder = await populateOrder(Order.findById(updatedOrder._id));

  res.json({
    message: "Order status updated successfully",
    order: populatedOrder,
  });
});

module.exports = {
  getMyOrders,
  getVendorOrders,
  getAllOrders,
  getOrderById,
  trackOrder,
  updateOrderStatus,
};
