const Vendor = require('../models/Vendor');

// @desc      Get all vendors
// @route     GET /api/v1/vendors
// @access    Public
exports.getVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find();
    res.status(200).json({ success: true, count: vendors.length, data: vendors });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Get single vendor
// @route     GET /api/v1/vendors/:id
// @access    Public
exports.getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, msg: 'Vendor not found' });
    }
    res.status(200).json({ success: true, data: vendor });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Create new vendor
// @route     POST /api/v1/vendors
// @access    Private
exports.createVendor = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    const vendor = await Vendor.create(req.body);
    res.status(201).json({ success: true, data: vendor });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Update vendor
// @route     PUT /api/v1/vendors/:id
// @access    Private
exports.updateVendor = async (req, res, next) => {
  try {
    let vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ success: false, msg: 'Vendor not found' });
    }

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to update this vendor' });
    }

    vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: vendor });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc      Delete vendor
// @route     DELETE /api/v1/vendors/:id
// @access    Private
exports.deleteVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ success: false, msg: 'Vendor not found' });
    }

    // Make sure user is vendor owner
    if (vendor.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to delete this vendor' });
    }

    vendor.remove();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};
