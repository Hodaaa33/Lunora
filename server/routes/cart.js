const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

router.get('/cart', cartController.showCart);
router.post('/cart/add', cartController.addToCart);
router.post('/cart/update', cartController.updateItem);
router.post('/cart/remove', cartController.removeItem);

module.exports = router;
