const express = require("express");
const {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  markConversationAsRead,
} = require("../controllers/conversationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getConversations);
router.post("/", createConversation);
router.get("/:id/messages", getMessages);
router.post("/:id/messages", sendMessage);
router.patch("/:id/read", markConversationAsRead);

module.exports = router;
