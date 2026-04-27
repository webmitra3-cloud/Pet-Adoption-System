const express = require("express");
const {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const preventCartCaching = (_req, res, next) => {
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "Surrogate-Control": "no-store",
  });
  res.append("Vary", "Authorization");
  next();
};

router.use(preventCartCaching);
router.use(protect, authorize("user"));

router.get("/", getCart);
router.post("/items", addToCart);
router.post("/add", addToCart);
router.put("/items/:productId", updateCartItemQuantity);
router.delete("/items/:productId", removeCartItem);
router.delete("/clear", clearCart);

module.exports = router;
