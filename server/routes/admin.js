const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const upload = require('../config/upload');

// Catches multer errors (bad file type, too large) so the controller can
// show them as a normal inline form error instead of the generic error page.
function handleImageUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err) {
      req.uploadError = err.message || 'There was a problem uploading that image.';
    }
    next();
  });
}

// Must stay scoped to '/admin' — this router mounts at app-level path '/',
// so a path-less router.use() here would gate every request on the site.
router.use('/admin', requireAuth, requireAdmin);

router.get('/admin', adminController.showDashboard);

router.get('/admin/products', adminController.listProducts);
router.get('/admin/products/new', adminController.showNewProduct);
router.post('/admin/products', handleImageUpload, adminController.createProduct);
router.get('/admin/products/:id/edit', adminController.showEditProduct);
router.post('/admin/products/:id', handleImageUpload, adminController.updateProduct);
router.post('/admin/products/:id/delete', adminController.deleteProduct);

router.get('/admin/categories', adminController.listCategories);
router.post('/admin/categories', adminController.createCategory);
router.post('/admin/categories/:id', adminController.updateCategory);
router.post('/admin/categories/:id/delete', adminController.deleteCategory);

router.get('/admin/orders', adminController.listOrders);
router.get('/admin/orders/:id', adminController.showOrderDetail);
router.post('/admin/orders/:id/status', adminController.updateOrderStatus);

router.get('/admin/users', adminController.listUsers);

module.exports = router;
