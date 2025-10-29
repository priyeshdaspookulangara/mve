const Category = require('../models/Category');
const Vendor = require('../models/Vendor');

// @desc      Get all categories
// @route     GET /api/v1/categories
// @route     GET /api/v1/vendors/:vendorId/categories
// @access    Public
exports.getCategories = async (req, res, next) => {
  try {
    let query;

    if (req.params.vendorId) {
      query = Category.find({ vendor: req.params.vendorId });
    } else {
      query = Category.find().populate({
        path: 'vendor',
        select: 'name description'
      });
    }

    const categories = await query;

    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Get single category
// @route     GET /api/v1/categories/:id
// @access    Public
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate({
      path: 'vendor',
      select: 'name description'
    });

    if (!category) {
      return res.status(404).json({ success: false, msg: 'Category not found' });
    }

    res.status(200).json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Create new category
// @route     POST /api/v1/vendors/:vendorId/categories
// @access    Private
exports.createCategory = async (req, res, next) => {
  try {
    req.body.vendor = req.params.vendorId;
    req.body.user = req.user.id;

    const vendor = await Vendor.findById(req.params.vendorId);

    if (!vendor) {
      return res.status(404).json({ success: false, msg: 'Vendor not found' });
    }

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to add a category to this vendor' });
    }

    const category = await Category.create(req.body);

    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Update category
// @route     PUT /api/v1/categories/:id
// @access    Private
exports.updateCategory = async (req, res, next) => {
  try {
    let category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, msg: 'Category not found' });
    }

    const vendor = await Vendor.findById(category.vendor);

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to update this category' });
    }

    category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: category });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Delete category
// @route     DELETE /api/v1/categories/:id
// @access    Private
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, msg: 'Category not found' });
    }

    const vendor = await Vendor.findById(category.vendor);

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to delete this category' });
    }

    category.remove();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};
