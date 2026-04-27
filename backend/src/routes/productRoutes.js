const express = require("express");
const {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getProducts);
router.get("/mine", protect, authorize("vendor", "admin"), getMyProducts);
router.get("/:id", getProductById);
router.post("/", protect, authorize("vendor", "admin"), upload.array("images", 6), createProduct);
router.put("/:id", protect, authorize("vendor", "admin"), upload.array("images", 6), updateProduct);
router.delete("/:id", protect, authorize("vendor", "admin"), deleteProduct);

module.exports = router;
