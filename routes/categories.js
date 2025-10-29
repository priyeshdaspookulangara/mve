const express = require('express');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categories');

// Include other resource routers
const productRouter = require('./products');

const router = express.Router({ mergeParams: true });

const { protect, authorize } = require('../middleware/auth');

// Re-route into other resource routers
router.use('/:categoryId/products', productRouter);

router
  .route('/')
  .get(getCategories)
  .post(protect, authorize('vendor', 'admin'), createCategory);

router
  .route('/:id')
  .get(getCategory)
  .put(protect, authorize('vendor', 'admin'), updateCategory)
  .delete(protect, authorize('vendor', 'admin'), deleteCategory);

module.exports = router;
