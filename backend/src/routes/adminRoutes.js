const express = require("express");
const {
  getUsers,
  getVendors,
  updateUserRole,
  updateUserStatus,
  updateVendorApproval,
  deleteUser,
  getAllConversations,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/users", getUsers);
router.get("/vendors", getVendors);
router.get("/messages", getAllConversations);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/status", updateUserStatus);
router.put("/vendors/:id/approval", updateVendorApproval);
router.delete("/users/:id", deleteUser);

module.exports = router;
