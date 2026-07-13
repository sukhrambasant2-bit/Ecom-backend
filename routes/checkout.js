const express = require('express');
const router = express.Router();
const { processCheckout } = require('../controllers/checkoutController');

// Chapter 12: Buy Now & Checkout Routing Pipeline
router.route('/process').post(processCheckout);

module.exports = router;
