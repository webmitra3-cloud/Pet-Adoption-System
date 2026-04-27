const AdoptionRequest = require("../models/AdoptionRequest");
const Order = require("../models/Order");
const Pet = require("../models/Pet");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatMonthlySeries = (items) =>
  items.slice(-6).map((item) => ({
    label: `${monthNames[item._id.month - 1]} ${String(item._id.year).slice(-2)}`,
    sales: Number(item.sales.toFixed(2)),
    orders: item.orders,
  }));

const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    userCount,
    vendorCount,
    pendingVendorCount,
    petCount,
    adoptedPetCount,
    productCount,
    orderCount,
    adoptionRequestCount,
    recentOrders,
    salesSummary,
    monthlySales,
    petsByType,
    orderStatusSummary,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "vendor" }),
    User.countDocuments({ role: "vendor", isApproved: false }),
    Pet.countDocuments(),
    Pet.countDocuments({ status: "adopted" }),
    Product.countDocuments(),
    Order.countDocuments(),
    AdoptionRequest.countDocuments(),
    Order.find({})
      .populate("user", "name")
      .populate("vendor", "name organizationName")
      .sort({ createdAt: -1 })
      .limit(5),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Pet.aggregate([{ $group: { _id: "$type", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Order.aggregate([
      { $group: { _id: "$orderStatus", value: { $sum: 1 } } },
      { $sort: { value: -1 } },
    ]),
  ]);

  res.json({
    stats: {
      userCount,
      vendorCount,
      pendingVendorCount,
      petCount,
      adoptedPetCount,
      productCount,
      orderCount,
      adoptionRequestCount,
      totalSales: Number((salesSummary[0]?.total || 0).toFixed(2)),
    },
    charts: {
      monthlySales: formatMonthlySeries(monthlySales),
      petsByType: petsByType.map((item) => ({ name: item._id || "Other", value: item.value })),
      ordersByStatus: orderStatusSummary.map((item) => ({
        name: item._id || "unknown",
        value: item.value,
      })),
    },
    recentOrders,
  });
});

const getVendorDashboard = asyncHandler(async (req, res) => {
  const vendorId = req.user._id;

  const [
    petCount,
    adoptedPetCount,
    availablePetCount,
    productCount,
    orderCount,
    pendingRequestCount,
    recentOrders,
    salesSummary,
    monthlySales,
    orderStatusSummary,
  ] = await Promise.all([
    Pet.countDocuments({ vendor: vendorId }),
    Pet.countDocuments({ vendor: vendorId, status: "adopted" }),
    Pet.countDocuments({ vendor: vendorId, status: "available" }),
    Product.countDocuments({ vendor: vendorId }),
    Order.countDocuments({ vendor: vendorId }),
    AdoptionRequest.countDocuments({ vendor: vendorId, status: "pending" }),
    Order.find({ vendor: vendorId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(5),
    Order.aggregate([
      { $match: { vendor: vendorId, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Order.aggregate([
      { $match: { vendor: vendorId, paymentStatus: "paid" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Order.aggregate([
      { $match: { vendor: vendorId } },
      { $group: { _id: "$orderStatus", value: { $sum: 1 } } },
      { $sort: { value: -1 } },
    ]),
  ]);

  res.json({
    stats: {
      petCount,
      adoptedPetCount,
      availablePetCount,
      productCount,
      orderCount,
      pendingRequestCount,
      totalSales: Number((salesSummary[0]?.total || 0).toFixed(2)),
    },
    charts: {
      monthlySales: formatMonthlySeries(monthlySales),
      ordersByStatus: orderStatusSummary.map((item) => ({
        name: item._id || "unknown",
        value: item.value,
      })),
    },
    recentOrders,
  });
});

module.exports = {
  getAdminDashboard,
  getVendorDashboard,
};
