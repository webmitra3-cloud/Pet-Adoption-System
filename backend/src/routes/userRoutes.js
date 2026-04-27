const express = require("express");
const { getMyContacts } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me/contacts", protect, authorize("user"), getMyContacts);

module.exports = router;
