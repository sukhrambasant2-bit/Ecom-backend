const express = require('express');
const router = express.Router();
const { processPayment, initiateRefund } = require('../controllers/paymentController');

// Chapter 13 Routing Matrix
router.route('/process').post(processPayment);
router.route('/refund/:transactionId').post(initiateRefund);

module.exports = router;
