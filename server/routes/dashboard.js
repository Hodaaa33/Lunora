const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/auth');

router.get('/dashboard', requireAuth, dashboardController.showOrders);
router.get('/dashboard/orders/:id', requireAuth, dashboardController.showOrderDetail);

router.get('/dashboard/addresses', requireAuth, dashboardController.showAddresses);
router.post('/dashboard/addresses', requireAuth, dashboardController.createAddress);
router.post('/dashboard/addresses/:id', requireAuth, dashboardController.updateAddress);
router.post('/dashboard/addresses/:id/delete', requireAuth, dashboardController.deleteAddress);
router.post('/dashboard/addresses/:id/default', requireAuth, dashboardController.setDefaultAddress);

router.get('/dashboard/profile', requireAuth, dashboardController.showProfile);
router.post('/dashboard/profile', requireAuth, dashboardController.updateProfile);
router.post('/dashboard/profile/password', requireAuth, dashboardController.updatePassword);

module.exports = router;
