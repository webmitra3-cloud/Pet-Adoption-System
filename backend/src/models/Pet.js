const mongoose = require("mongoose");

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    breed: { type: String, default: "" },
    age: { type: String, default: "" },
    gender: { type: String, enum: ["male", "female", "unknown"], default: "unknown" },
    size: { type: String, default: "" },
    color: { type: String, default: "" },
    healthStatus: { type: String, default: "" },
    vaccinationStatus: { type: String, default: "" },
    adoptionFee: { type: Number, default: 0 },
    description: { type: String, required: true },
    images: [{ type: String }],
    location: { type: String, default: "" },
    status: {
      type: String,
      enum: ["available", "pending", "adopted"],
      default: "available",
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pet", petSchema);
