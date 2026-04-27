const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { uploadImage } = require("../utils/cloudinaryUpload");
const { hasValidCoordinates, parseCoordinate } = require("../utils/location");

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  avatar: user.avatar,
  bio: user.bio,
  organizationName: user.organizationName,
  locationCoordinates: user.locationCoordinates
    ? {
        latitude: user.locationCoordinates.latitude,
        longitude: user.locationCoordinates.longitude,
        updatedAt: user.locationCoordinates.updatedAt,
      }
    : null,
  isApproved: user.isApproved,
  isBlocked: user.isBlocked,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const signup = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = "user",
    phone = "",
    address = "",
    organizationName = "",
  } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required");
  }

  const selectedRole = role === "vendor" ? "vendor" : "user";

  if (selectedRole === "vendor" && !organizationName.trim()) {
    res.status(400);
    throw new Error("Organization or shelter name is required for vendor signup");
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    res.status(400);
    throw new Error("An account already exists with this email");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: selectedRole,
    phone,
    address,
    organizationName,
    isApproved: selectedRole !== "vendor",
  });

  if (user.role === "vendor") {
    res.status(201).json({
      message: "Vendor account created. Please wait for admin approval before logging in.",
      user: serializeUser(user),
      pendingApproval: true,
    });
    return;
  }

  res.status(201).json({
    message: "Signup successful",
    token: generateToken(user._id),
    user: serializeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (user.isBlocked) {
    res.status(403);
    throw new Error("Your account has been blocked by admin");
  }

  if (user.role === "vendor" && !user.isApproved) {
    res.status(403);
    throw new Error("Vendor account is pending admin approval");
  }

  res.json({
    message: "Login successful",
    token: generateToken(user._id),
    user: serializeUser(user),
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const {
    name,
    email,
    phone,
    address,
    avatar,
    bio,
    organizationName,
    password,
    latitude,
    longitude,
  } = req.body;

  if (email && email.toLowerCase() !== user.email) {
    const existingEmail = await User.findOne({ email: email.toLowerCase() });

    if (existingEmail && String(existingEmail._id) !== String(user._id)) {
      res.status(400);
      throw new Error("This email is already in use");
    }

    user.email = email.toLowerCase();
  }

  user.name = name ?? user.name;
  user.phone = phone ?? user.phone;
  user.address = address ?? user.address;
  user.bio = bio ?? user.bio;

  const parsedLatitude = parseCoordinate(latitude);
  const parsedLongitude = parseCoordinate(longitude);
  const latitudeWasProvided = latitude !== undefined;
  const longitudeWasProvided = longitude !== undefined;

  if (latitudeWasProvided || longitudeWasProvided) {
    const shouldClearCoordinates =
      (latitude === "" || latitude === null) && (longitude === "" || longitude === null);

    if (shouldClearCoordinates) {
      user.locationCoordinates = undefined;
    } else if (!hasValidCoordinates(parsedLatitude, parsedLongitude)) {
      res.status(400);
      throw new Error("Valid latitude and longitude are required");
    } else {
      user.locationCoordinates = {
        latitude: parsedLatitude,
        longitude: parsedLongitude,
        updatedAt: new Date(),
      };
    }
  }

  if (req.file) {
    user.avatar = await uploadImage(req.file, "pawpets/avatars");
  } else if (avatar !== undefined) {
    user.avatar = avatar;
  }

  if (user.role === "vendor") {
    user.organizationName = organizationName ?? user.organizationName;
  }

  if (password) {
    user.password = password;
  }

  const updatedUser = await user.save();

  res.json({
    message: "Profile updated successfully",
    user: serializeUser(updatedUser),
  });
});

module.exports = {
  signup,
  login,
  getCurrentUser,
  updateProfile,
};
