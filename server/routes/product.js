const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireAuth } = require('../middleware/auth');

router.get('/product/:slug', productController.showProduct);
router.post('/product/:slug/reviews', requireAuth, productController.submitReview);

module.exports = router;
