const mongoose = require("mongoose");

const paymentCartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    provider: {
      type: String,
      default: "khalti",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    pidx: {
      type: String,
      default: "",
    },
    purchaseOrderId: {
      type: String,
      default: "",
    },
    transactionId: {
      type: String,
      default: "",
    },
    paymentUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["initiated", "completed", "failed"],
      default: "initiated",
    },
    shippingInfo: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    cartSnapshot: {
      items: {
        type: [paymentCartItemSchema],
        default: [],
      },
      subtotal: {
        type: Number,
        default: 0,
      },
    },
    response: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    orderIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
