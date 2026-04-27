const Conversation = require("../models/Conversation");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { createRegex } = require("../utils/matchQuery");
const { getPagination, getPaginationMeta } = require("../utils/pagination");

const buildUserFilter = (query, forceRole = null) => {
  const filter = {};

  if (forceRole) {
    filter.role = forceRole;
  } else if (query.role) {
    filter.role = query.role;
  }

  if (query.search) {
    filter.$or = [
      { name: createRegex(query.search) },
      { email: createRegex(query.search) },
      { organizationName: createRegex(query.search) },
    ];
  }

  return filter;
};

const getUsers = asyncHandler(async (req, res) => {
  const filter = buildUserFilter(req.query);
  const { page, limit, skip } = getPagination(req.query, 10);

  const [users, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    users,
    meta: getPaginationMeta(total, page, limit),
  });
});

const getVendors = asyncHandler(async (req, res) => {
  const filter = buildUserFilter(req.query, "vendor");
  const { page, limit, skip } = getPagination(req.query, 10);

  const [vendors, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    vendors,
    meta: getPaginationMeta(total, page, limit),
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!["user", "vendor", "admin"].includes(role)) {
    res.status(400);
    throw new Error("Invalid role selected");
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.role = role;
  if (role !== "vendor") {
    user.isApproved = true;
  }

  const updatedUser = await user.save();

  res.json({
    message: "User role updated successfully",
    user: {
      ...updatedUser.toObject(),
      password: undefined,
    },
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { isBlocked } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (String(user._id) === String(req.user._id) && isBlocked) {
    res.status(400);
    throw new Error("You cannot block your own admin account");
  }

  user.isBlocked = Boolean(isBlocked);
  const updatedUser = await user.save();

  res.json({
    message: `User ${updatedUser.isBlocked ? "blocked" : "unblocked"} successfully`,
    user: {
      ...updatedUser.toObject(),
      password: undefined,
    },
  });
});

const updateVendorApproval = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;
  const vendor = await User.findById(req.params.id);

  if (!vendor || vendor.role !== "vendor") {
    res.status(404);
    throw new Error("Vendor not found");
  }

  vendor.isApproved = Boolean(isApproved);
  const updatedVendor = await vendor.save();

  res.json({
    message: `Vendor ${updatedVendor.isApproved ? "approved" : "rejected"} successfully`,
    vendor: {
      ...updatedVendor.toObject(),
      password: undefined,
    },
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (String(user._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot delete your own admin account");
  }

  await user.deleteOne();

  res.json({ message: "User deleted successfully" });
});

const getAllConversations = asyncHandler(async (_req, res) => {
  const conversations = await Conversation.find({})
    .populate("participants", "name email role avatar organizationName")
    .populate("pet", "name")
    .populate("product", "name")
    .populate("order", "trackingCode")
    .sort({ lastMessageAt: -1 });

  res.json({ conversations });
});

module.exports = {
  getUsers,
  getVendors,
  updateUserRole,
  updateUserStatus,
  updateVendorApproval,
  deleteUser,
  getAllConversations,
};
