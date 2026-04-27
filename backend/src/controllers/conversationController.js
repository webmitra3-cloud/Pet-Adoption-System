const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Order = require("../models/Order");
const Pet = require("../models/Pet");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const conversationPopulate = [
  { path: "participants", select: "name email avatar role organizationName phone" },
  { path: "pet", select: "name images type" },
  { path: "product", select: "name images category price" },
  { path: "order", select: "trackingCode orderStatus totalAmount" },
];

const applyConversationPopulate = (query) => {
  let builder = query;
  conversationPopulate.forEach((item) => {
    builder = builder.populate(item);
  });
  return builder;
};

const ensureConversationAccess = (conversation, user) => {
  if (
    user.role !== "admin" &&
    !conversation.participants.some((participantId) => String(participantId) === String(user._id))
  ) {
    const error = new Error("You do not have access to this conversation");
    error.statusCode = 403;
    throw error;
  }
};

const resolveParticipantAndSubject = async ({ participantId, subjectType, petId, productId, orderId }) => {
  let resolvedParticipantId = participantId;
  const subject = {
    subjectType: subjectType || "general",
    pet: null,
    product: null,
    order: null,
  };

  if (petId) {
    const pet = await Pet.findById(petId);
    if (!pet) {
      const error = new Error("Pet not found");
      error.statusCode = 404;
      throw error;
    }

    resolvedParticipantId = resolvedParticipantId || String(pet.vendor);
    subject.subjectType = "pet";
    subject.pet = pet._id;
  }

  if (productId) {
    const product = await Product.findById(productId);
    if (!product) {
      const error = new Error("Product not found");
      error.statusCode = 404;
      throw error;
    }

    resolvedParticipantId = resolvedParticipantId || String(product.vendor);
    subject.subjectType = "product";
    subject.product = product._id;
  }

  if (orderId) {
    const order = await Order.findById(orderId);
    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    resolvedParticipantId = resolvedParticipantId || String(order.vendor);
    subject.subjectType = "order";
    subject.order = order._id;
  }

  return { resolvedParticipantId, subject };
};

const getConversations = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { participants: req.user._id };

  if (req.query.subjectType) {
    filter.subjectType = req.query.subjectType;
  }

  const conversations = await applyConversationPopulate(
    Conversation.find(filter).sort({ lastMessageAt: -1 })
  );

  res.json({ conversations });
});

const createConversation = asyncHandler(async (req, res) => {
  const { participantId, subjectType, petId, productId, orderId, message } = req.body;

  if (!message?.trim()) {
    res.status(400);
    throw new Error("Message is required");
  }

  const { resolvedParticipantId, subject } = await resolveParticipantAndSubject({
    participantId,
    subjectType,
    petId,
    productId,
    orderId,
  });

  if (!resolvedParticipantId) {
    res.status(400);
    throw new Error("Conversation participant is required");
  }

  if (String(resolvedParticipantId) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot start a conversation with yourself");
  }

  const otherUser = await User.findById(resolvedParticipantId);
  if (!otherUser) {
    res.status(404);
    throw new Error("Participant not found");
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, resolvedParticipantId], $size: 2 },
    subjectType: subject.subjectType,
    pet: subject.pet,
    product: subject.product,
    order: subject.order,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, resolvedParticipantId],
      ...subject,
      unreadBy: [resolvedParticipantId],
      lastMessage: message.trim(),
      lastMessageAt: new Date(),
    });
  } else {
    conversation.lastMessage = message.trim();
    conversation.lastMessageAt = new Date();
    conversation.unreadBy = [resolvedParticipantId];
    await conversation.save();
  }

  await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text: message.trim(),
    readBy: [req.user._id],
  });

  const populatedConversation = await applyConversationPopulate(
    Conversation.findById(conversation._id)
  );

  res.status(201).json({
    message: "Conversation created successfully",
    conversation: populatedConversation,
  });
});

const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  ensureConversationAccess(conversation, req.user);

  const messages = await Message.find({ conversation: conversation._id })
    .populate("sender", "name email role avatar organizationName")
    .sort({ createdAt: 1 });

  conversation.unreadBy = conversation.unreadBy.filter(
    (userId) => String(userId) !== String(req.user._id)
  );
  await conversation.save();

  await Message.updateMany(
    {
      conversation: conversation._id,
      readBy: { $ne: req.user._id },
    },
    { $addToSet: { readBy: req.user._id } }
  );

  res.json({ messages });
});

const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text?.trim()) {
    res.status(400);
    throw new Error("Message text is required");
  }

  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  ensureConversationAccess(conversation, req.user);

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text: text.trim(),
    readBy: [req.user._id],
  });

  conversation.lastMessage = text.trim();
  conversation.lastMessageAt = new Date();
  conversation.unreadBy = conversation.participants.filter(
    (participantId) => String(participantId) !== String(req.user._id)
  );
  await conversation.save();

  await message.populate("sender", "name email role avatar organizationName");

  res.status(201).json({
    message: "Message sent successfully",
    chatMessage: message,
  });
});

const markConversationAsRead = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  ensureConversationAccess(conversation, req.user);

  conversation.unreadBy = conversation.unreadBy.filter(
    (userId) => String(userId) !== String(req.user._id)
  );
  await conversation.save();

  await Message.updateMany(
    {
      conversation: conversation._id,
      readBy: { $ne: req.user._id },
    },
    { $addToSet: { readBy: req.user._id } }
  );

  res.json({ message: "Conversation marked as read" });
});

module.exports = {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  markConversationAsRead,
};
