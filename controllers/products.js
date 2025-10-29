const Product = require('../models/Product');
const Category = require('../models/Category');
const Vendor = require('../models/Vendor');

// @desc      Get all products
// @route     GET /api/v1/products
// @route     GET /api/v1/categories/:categoryId/products
// @access    Public
exports.getProducts = async (req, res, next) => {
  try {
    let query;

    if (req.params.categoryId) {
      query = Product.find({ category: req.params.categoryId });
    } else {
      query = Product.find().populate({
        path: 'category',
        select: 'name description'
      });
    }

    const products = await query;

    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Get single product
// @route     GET /api/v1/products/:id
// @access    Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate({
      path: 'category',
      select: 'name description'
    });

    if (!product) {
      return res.status(404).json({ success: false, msg: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Create new product
// @route     POST /api/v1/categories/:categoryId/products
// @access    Private
exports.createProduct = async (req, res, next) => {
  try {
    req.body.category = req.params.categoryId;
    req.body.user = req.user.id;

    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      return res.status(404).json({ success: false, msg: 'Category not found' });
    }

    const vendor = await Vendor.findById(category.vendor);

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to add a product to this category' });
    }

    req.body.vendor = vendor._id;

    const product = await Product.create(req.body);

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Update product
// @route     PUT /api/v1/products/:id
// @access    Private
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, msg: 'Product not found' });
    }

    const vendor = await Vendor.findById(product.vendor);

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to update this product' });
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Delete product
// @route     DELETE /api/v1/products/:id
// @access    Private
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, msg: 'Product not found' });
    }

    const vendor = await Vendor.findById(product.vendor);

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to delete this product' });
    }

    product.remove();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};
