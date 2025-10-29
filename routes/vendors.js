const express = require('express');
const {
  getVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
} = require('../controllers/vendors');

// Include other resource routers
const categoryRouter = require('./categories');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

// Re-route into other resource routers
router.use('/:vendorId/categories', categoryRouter);

router
  .route('/')
  .get(getVendors)
  .post(protect, authorize('vendor', 'admin'), createVendor);

router
  .route('/:id')
  .get(getVendor)
  .put(protect, authorize('vendor', 'admin'), updateVendor)
  .delete(protect, authorize('vendor', 'admin'), deleteVendor);

module.exports = router;
