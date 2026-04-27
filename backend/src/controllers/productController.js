const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const { createRegex } = require("../utils/matchQuery");
const { getPagination, getPaginationMeta } = require("../utils/pagination");
const { uploadImages } = require("../utils/cloudinaryUpload");
const { parseStringArrayField } = require("../utils/parseFormData");

const populateVendor = "name email phone avatar organizationName address";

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

const buildProductFilter = (query) => {
  const filter = {};

  if (query.search) {
    filter.$or = [
      { name: createRegex(query.search) },
      { category: createRegex(query.search) },
      { description: createRegex(query.search) },
    ];
  }

  if (query.category) filter.category = createRegex(query.category);
  if (query.status) filter.status = query.status;
  if (query.vendor) filter.vendor = query.vendor;

  return filter;
};

const getProducts = asyncHandler(async (req, res) => {
  const filter = buildProductFilter(req.query);
  const { page, limit, skip } = getPagination(req.query, 9);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("vendor", populateVendor)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    meta: getPaginationMeta(total, page, limit),
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("vendor", populateVendor);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({ product });
});

const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ vendor: req.user._id })
    .populate("vendor", populateVendor)
    .sort({ createdAt: -1 });

  res.json({ products });
});

const createProduct = asyncHandler(async (req, res) => {
  if (req.user.role === "vendor" && !req.user.isApproved) {
    res.status(403);
    throw new Error("Vendor account is not approved");
  }

  const { name, category, description } = req.body;
  const price = parseNumberField(req.body.price);
  const stock = parseNumberField(req.body.stock);
  const discount = parseNumberField(req.body.discount);

  if (!name || !category || !description || price === undefined) {
    res.status(400);
    throw new Error("Name, category, description, and price are required");
  }

  const existingImages = getRequestedImages(req.body) ?? [];
  const uploadedImages = await uploadImages(req.files, "pawpets/products");

  const product = await Product.create({
    name,
    category,
    price,
    stock: stock ?? 0,
    description,
    images: [...existingImages, ...uploadedImages],
    status: req.body.status || "active",
    discount: discount ?? 0,
    vendor: req.user._id,
  });

  await product.populate("vendor", populateVendor);

  res.status(201).json({
    message: "Product created successfully",
    product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (req.user.role !== "admin" && String(product.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only update your own products");
  }

  const uploadedImages = await uploadImages(req.files, "pawpets/products");
  const requestedImages = getRequestedImages(req.body);

  if (req.body.name !== undefined) product.name = req.body.name;
  if (req.body.category !== undefined) product.category = req.body.category;
  if (req.body.description !== undefined) product.description = req.body.description;
  if (req.body.status !== undefined) product.status = req.body.status;

  if (req.body.price !== undefined) {
    const price = parseNumberField(req.body.price);

    if (price === undefined) {
      res.status(400);
      throw new Error("Invalid price value");
    }

    product.price = price;
  }

  if (req.body.stock !== undefined) {
    const stock = parseNumberField(req.body.stock);

    if (stock === undefined) {
      res.status(400);
      throw new Error("Invalid stock value");
    }

    product.stock = stock;
  }

  if (req.body.discount !== undefined) {
    const discount = parseNumberField(req.body.discount);

    if (discount === undefined) {
      res.status(400);
      throw new Error("Invalid discount value");
    }

    product.discount = discount;
  }

  if (requestedImages !== undefined || uploadedImages.length) {
    product.images = [...(requestedImages ?? product.images), ...uploadedImages];
  }

  const updatedProduct = await product.save();
  await updatedProduct.populate("vendor", populateVendor);

  res.json({
    message: "Product updated successfully",
    product: updatedProduct,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  if (req.user.role !== "admin" && String(product.vendor) !== String(req.user._id)) {
    res.status(403);
    throw new Error("You can only delete your own products");
  }

  await product.deleteOne();

  res.json({ message: "Product deleted successfully" });
});

module.exports = {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
