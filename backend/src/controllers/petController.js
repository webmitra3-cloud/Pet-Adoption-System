const Pet = require("../models/Pet");
const asyncHandler = require("../utils/asyncHandler");
const { createRegex } = require("../utils/matchQuery");
const { getPagination, getPaginationMeta } = require("../utils/pagination");
const { uploadImages } = require("../utils/cloudinaryUpload");
const { parseStringArrayField } = require("../utils/parseFormData");
const {
  calculateDistanceKm,
  hasValidCoordinates,
  parseCoordinate,
  resolvePetCoordinates,
} = require("../utils/location");

const populateVendor = "name email phone avatar organizationName address locationCoordinates";

const parseNumberField = (value) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : undefined;
};

const getRequestedImages = (body) => {
  if (body.existingImages !== undefined) {
    return parseStringArrayField(body.existingImages);
  }

  if (body.images !== undefined) {
    return parseStringArrayField(body.images);
  }

  return undefined;
};

const buildPetFilter = (query) => {
  const filter = {};

  if (query.search) {
    filter.$or = [
      { name: createRegex(query.search) },
      { type: createRegex(query.search) },
      { breed: createRegex(query.search) },
      { location: createRegex(query.search) },
    ];
  }

  if (query.type) filter.type = createRegex(query.type);
  if (query.status) filter.status = query.status;
  if (query.location) filter.location = createRegex(query.location);
  if (query.vendor) filter.vendor = query.vendor;

  return filter;
};

const getPets = asyncHandler(async (req, res) => {
  const filter = buildPetFilter(req.query);
  const isNearMeRequest = String(req.query.nearMe).toLowerCase() === "true";

  if (isNearMeRequest) {
    const latitude = parseCoordinate(req.query.latitude);
    const longitude = parseCoordinate(req.query.longitude);

    if (!hasValidCoordinates(latitude, longitude)) {
      res.status(400);
      throw new Error("Valid latitude and longitude are required for near me");
    }

    const requestedLocation = { latitude, longitude };
    const pets = await Pet.find(filter).populate("vendor", populateVendor).sort({ createdAt: -1 });
    const nearbyPets = pets
      .map((pet) => {
        const resolvedCoordinates = resolvePetCoordinates(pet);
        const distanceKm = calculateDistanceKm(requestedLocation, resolvedCoordinates);

        if (distanceKm === null) {
          return null;
        }

        return {
          ...pet.toObject(),
          distanceKm: Number(distanceKm.toFixed(1)),
        };
      })
      .filter(Boolean)
      .sort((left, right) => left.distanceKm - right.distanceKm);

    const uniqueShelterPets = [];
    const seenVendors = new Set();

    for (const pet of nearbyPets) {
      const vendorId = String(pet.vendor?._id || "");

      if (!vendorId || seenVendors.has(vendorId)) {
        continue;
      }

      seenVendors.add(vendorId);
      uniqueShelterPets.push(pet);

      if (uniqueShelterPets.length === 5) {
        break;
      }
    }

    res.json({
      pets: uniqueShelterPets,
      meta: getPaginationMeta(uniqueShelterPets.length, 1, 5),
    });
    return;
  }

  const { page, limit, skip } = getPagination(req.query, 9);

  const [pets, total] = await Promise.all([
    Pet.find(filter)
      .populate("vendor", populateVendor)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Pet.countDocuments(filter),
  ]);

  res.json({
    pets,
    meta: getPaginationMeta(total, page, limit),
  });
});

const getPetById = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id).populate("vendor", populateVendor);

  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  res.json({ pet });
});

const getMyPets = asyncHandler(async (req, res) => {
  const pets = await Pet.find({ vendor: req.user._id })
    .populate("vendor", populateVendor)
    .sort({ createdAt: -1 });

  res.json({ pets });
});

const createPet = asyncHandler(async (req, res) => {
  if (req.user.role === "vendor" && !req.user.isApproved) {
    res.status(403);
    throw new Error("Vendor account is not approved");
  }

  const { name, type, description } = req.body;
  const adoptionFee = parseNumberField(req.body.adoptionFee);

  if (!name || !type || !description) {
    res.status(400);
    throw new Error("Name, type, and description are required");
  }

  const existingImages = getRequestedImages(req.body) ?? [];
  const uploadedImages = await uploadImages(req.files, "pawpets/pets");

  const pet = await Pet.create({
    name,
    type,
    breed: req.body.breed ?? "",
    age: req.body.age ?? "",
    gender: req.body.gender ?? "unknown",
    size: req.body.size ?? "",
    color: req.body.color ?? "",
    healthStatus: req.body.healthStatus ?? "",
    vaccinationStatus: req.body.vaccinationStatus ?? "",
    adoptionFee: adoptionFee ?? 0,
    description,
    images: [...existingImages, ...uploadedImages],
    location: req.body.location ?? "",
    status: req.body.status || "available",
    vendor: req.user._id,
  });

  await pet.populate("vendor", populateVendor);

  res.status(201).json({
    message: "Pet created successfully",
    pet,
  });
});

const updatePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);

  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  if (req.user.role !== "admin" && String(pet.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only update your own pets");
  }

  const uploadedImages = await uploadImages(req.files, "pawpets/pets");
  const requestedImages = getRequestedImages(req.body);

  if (req.body.name !== undefined) pet.name = req.body.name;
  if (req.body.type !== undefined) pet.type = req.body.type;
  if (req.body.breed !== undefined) pet.breed = req.body.breed;
  if (req.body.age !== undefined) pet.age = req.body.age;
  if (req.body.gender !== undefined) pet.gender = req.body.gender;
  if (req.body.size !== undefined) pet.size = req.body.size;
  if (req.body.color !== undefined) pet.color = req.body.color;
  if (req.body.healthStatus !== undefined) pet.healthStatus = req.body.healthStatus;
  if (req.body.vaccinationStatus !== undefined) pet.vaccinationStatus = req.body.vaccinationStatus;
  if (req.body.description !== undefined) pet.description = req.body.description;
  if (req.body.location !== undefined) pet.location = req.body.location;
  if (req.body.status !== undefined) pet.status = req.body.status;

  if (req.body.adoptionFee !== undefined) {
    const adoptionFee = parseNumberField(req.body.adoptionFee);

    if (adoptionFee === undefined) {
      res.status(400);
      throw new Error("Invalid adoption fee value");
    }

    pet.adoptionFee = adoptionFee;
  }

  if (requestedImages !== undefined || uploadedImages.length) {
    pet.images = [...(requestedImages ?? pet.images), ...uploadedImages];
  }

  const updatedPet = await pet.save();
  await updatedPet.populate("vendor", populateVendor);

  res.json({
    message: "Pet updated successfully",
    pet: updatedPet,
  });
});

const deletePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);

  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  if (req.user.role !== "admin" && String(pet.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only delete your own pets");
  }

  await pet.deleteOne();

  res.json({ message: "Pet deleted successfully" });
});

module.exports = {
  getPets,
  getPetById,
  getMyPets,
  createPet,
  updatePet,
  deletePet,
};
