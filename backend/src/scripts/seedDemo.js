require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Pet = require("../models/Pet");
const Product = require("../models/Product");

const seedDemo = async () => {
  await connectDB();

  let user = await User.findOne({ email: "user@pawpets.com" });
  if (!user) {
    user = await User.create({
      name: "Demo User",
      email: "user@pawpets.com",
      password: "123456",
      role: "user",
      phone: "+9779800000001",
      address: "Kathmandu",
      locationCoordinates: {
        latitude: 27.7172,
        longitude: 85.324,
      },
    });
  }

  let vendor = await User.findOne({ email: "vendor@pawpets.com" });
  if (!vendor) {
    vendor = await User.create({
      name: "Happy Shelter",
      organizationName: "Happy Shelter",
      email: "vendor@pawpets.com",
      password: "123456",
      role: "vendor",
      phone: "+9779800000002",
      address: "Lalitpur",
      locationCoordinates: {
        latitude: 27.6644,
        longitude: 85.3188,
      },
      isApproved: true,
    });
  }

  let pendingVendor = await User.findOne({ email: "pendingvendor@pawpets.com" });
  if (!pendingVendor) {
    pendingVendor = await User.create({
      name: "Pending Vendor",
      organizationName: "Pending Vendor",
      email: "pendingvendor@pawpets.com",
      password: "123456",
      role: "vendor",
      phone: "+9779800000003",
      address: "Bhaktapur",
      locationCoordinates: {
        latitude: 27.671,
        longitude: 85.4298,
      },
      isApproved: false,
    });
  }

  const vendorPets = await Pet.countDocuments({ vendor: vendor._id });
  if (!vendorPets) {
    await Pet.insertMany([
      {
        name: "Milo",
        type: "dog",
        breed: "Indie Mix",
        age: "2 years",
        gender: "male",
        size: "Medium",
        color: "Brown",
        healthStatus: "Healthy",
        vaccinationStatus: "Vaccinated",
        adoptionFee: 0,
        description: "Friendly, active, and already used to home living.",
        images: [],
        location: "Kathmandu",
        status: "available",
        vendor: vendor._id,
      },
      {
        name: "Luna",
        type: "cat",
        breed: "Domestic Short Hair",
        age: "1 year",
        gender: "female",
        size: "Small",
        color: "White",
        healthStatus: "Healthy",
        vaccinationStatus: "Vaccinated",
        adoptionFee: 0,
        description: "Calm indoor cat looking for a patient family.",
        images: [],
        location: "Lalitpur",
        status: "available",
        vendor: vendor._id,
      },
    ]);
  }

  const vendorProducts = await Product.countDocuments({ vendor: vendor._id });
  if (!vendorProducts) {
    await Product.insertMany([
      {
        name: "Premium Dog Food",
        category: "Food",
        price: 2200,
        stock: 18,
        description: "Nutritious daily dog food for active pets.",
        images: [],
        vendor: vendor._id,
        status: "active",
        discount: 5,
      },
      {
        name: "Cat Scratching Post",
        category: "Accessories",
        price: 3200,
        stock: 10,
        description: "A sturdy scratching post for playful cats.",
        images: [],
        vendor: vendor._id,
        status: "active",
        discount: 0,
      },
    ]);
  }

  console.log("Demo data ready.");
  console.log("User: user@pawpets.com / 123456");
  console.log("Vendor: vendor@pawpets.com / 123456");
  console.log("Pending vendor: pendingvendor@pawpets.com / 123456");
  process.exit(0);
};

seedDemo().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
