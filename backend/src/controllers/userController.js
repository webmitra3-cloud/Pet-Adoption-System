const AdoptionRequest = require("../models/AdoptionRequest");
const Conversation = require("../models/Conversation");
const Order = require("../models/Order");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const getMyContacts = asyncHandler(async (req, res) => {
  const contactsMap = new Map();

  const addContact = (contact) => {
    if (!contact || String(contact._id) === String(req.user._id)) {
      return;
    }

    contactsMap.set(String(contact._id), {
      _id: contact._id,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      avatar: contact.avatar,
      role: contact.role,
      organizationName: contact.organizationName,
    });
  };

  const [adoptions, conversations, orders] = await Promise.all([
    AdoptionRequest.find({ user: req.user._id }).populate(
      "vendor",
      "name email phone avatar role organizationName"
    ),
    Conversation.find({ participants: req.user._id }).populate(
      "participants",
      "name email phone avatar role organizationName"
    ),
    Order.find({ user: req.user._id }).populate(
      "vendor",
      "name email phone avatar role organizationName"
    ),
  ]);

  adoptions.forEach((request) => addContact(request.vendor));
  orders.forEach((order) => addContact(order.vendor));

  conversations.forEach((conversation) => {
    conversation.participants.forEach((participant) => {
      if (participant.role === "vendor") {
        addContact(participant);
      }
    });
  });

  const contacts = await User.find({
    _id: { $in: Array.from(contactsMap.keys()) },
  }).select("name email phone avatar role organizationName");

  res.json({ contacts });
});

module.exports = { getMyContacts };
