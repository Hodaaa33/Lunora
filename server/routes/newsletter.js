const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletterController');

router.post('/newsletter', newsletterController.subscribe);

module.exports = router;
