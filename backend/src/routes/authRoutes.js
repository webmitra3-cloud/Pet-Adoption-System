const express = require("express");
const {
  signup,
  login,
  getCurrentUser,
  updateProfile,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, upload.single("avatarFile"), updateProfile);

module.exports = router;
