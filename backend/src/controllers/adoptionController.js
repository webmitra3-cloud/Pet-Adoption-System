const AdoptionRequest = require("../models/AdoptionRequest");
const Pet = require("../models/Pet");
const asyncHandler = require("../utils/asyncHandler");

const adoptionPopulate = [
  { path: "pet", populate: { path: "vendor", select: "name organizationName email phone" } },
  { path: "user", select: "name email phone avatar address" },
  { path: "vendor", select: "name email phone avatar organizationName" },
];

const getPopulatedRequest = (query) => {
  let builder = query;
  adoptionPopulate.forEach((item) => {
    builder = builder.populate(item);
  });
  return builder;
};

const createAdoptionRequest = asyncHandler(async (req, res) => {
  const { petId, message = "", contactPhone = "", address = "" } = req.body;

  if (!petId) {
    res.status(400);
    throw new Error("Pet is required");
  }

  const pet = await Pet.findById(petId);

  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  if (pet.status === "adopted") {
    res.status(400);
    throw new Error("This pet has already been adopted");
  }

  const existingRequest = await AdoptionRequest.findOne({
    pet: petId,
    user: req.user._id,
    status: { $in: ["pending", "approved"] },
  });

  if (existingRequest) {
    res.status(400);
    throw new Error("You already have an active request for this pet");
  }

  const request = await AdoptionRequest.create({
    pet: pet._id,
    user: req.user._id,
    vendor: pet.vendor,
    message,
    contactPhone,
    address,
  });

  const populatedRequest = await getPopulatedRequest(AdoptionRequest.findById(request._id));

  res.status(201).json({
    message: "Adoption request sent successfully",
    request: populatedRequest,
  });
});

const getMyAdoptionRequests = asyncHandler(async (req, res) => {
  const requests = await getPopulatedRequest(
    AdoptionRequest.find({ user: req.user._id }).sort({ createdAt: -1 })
  );

  res.json({ requests });
});

const getVendorAdoptionRequests = asyncHandler(async (req, res) => {
  const requests = await getPopulatedRequest(
    AdoptionRequest.find({ vendor: req.user._id }).sort({ createdAt: -1 })
  );

  res.json({ requests });
});

const getAllAdoptionRequests = asyncHandler(async (_req, res) => {
  const requests = await getPopulatedRequest(AdoptionRequest.find({}).sort({ createdAt: -1 }));

  res.json({ requests });
});

const updateAdoptionRequestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const request = await AdoptionRequest.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Adoption request not found");
  }

  if (req.user.role !== "admin" && String(request.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only manage requests for your own pets");
  }

  request.status = status || request.status;
  await request.save();

  const pet = await Pet.findById(request.pet);
  if (pet) {
    if (request.status === "approved") {
      pet.status = "pending";
    } else if (request.status === "adopted") {
      pet.status = "adopted";
    } else if (["rejected", "cancelled"].includes(request.status) && pet.status !== "adopted") {
      pet.status = "available";
    }

    await pet.save();
  }

  const populatedRequest = await getPopulatedRequest(AdoptionRequest.findById(request._id));

  res.json({
    message: "Adoption request updated successfully",
    request: populatedRequest,
  });
});

module.exports = {
  createAdoptionRequest,
  getMyAdoptionRequests,
  getVendorAdoptionRequests,
  getAllAdoptionRequests,
  updateAdoptionRequestStatus,
};
