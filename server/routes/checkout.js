const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkoutController');
const { requireAuth } = require('../middleware/auth');

router.get('/checkout', requireAuth, checkoutController.showCheckout);
router.post('/checkout', requireAuth, checkoutController.placeOrder);
router.get('/checkout/success/:id', requireAuth, checkoutController.showSuccess);

module.exports = router;
