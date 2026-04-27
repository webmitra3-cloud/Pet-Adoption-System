const express = require("express");
const {
  getMyOrders,
  getVendorOrders,
  getAllOrders,
  getOrderById,
  trackOrder,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/track/:trackingCode", trackOrder);
router.get("/mine", protect, authorize("user"), getMyOrders);
router.get("/vendor", protect, authorize("vendor"), getVendorOrders);
router.get("/admin", protect, authorize("admin"), getAllOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, authorize("vendor", "admin"), updateOrderStatus);

module.exports = router;
