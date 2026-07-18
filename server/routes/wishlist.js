const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { requireAuth } = require('../middleware/auth');

router.post('/wishlist/toggle', requireAuth, wishlistController.toggle);

module.exports = router;
