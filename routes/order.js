const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getOrders, 
  processDirectCheckout, 
  processAdvancedCheckout, 
  trackOrder,
  getMyOrders,
  cancelOrder,
  requestReturn,
  requestReplacement,
  getRefundStatus,
  downloadInvoice,
  processReorder,
  rateProduct,
  // Chapter 15 ke naye controllers inject kiye hain
  updateTrackingStatus,
  getLiveTracking,
  verifyDeliveryOtp
} = require('../controllers/orderController');

// Purane Routes (Safe & Intact)
router.route('/').post(createOrder);
router.route('/:userId').get(getOrders);
router.route('/checkout').post(processDirectCheckout);

// Chapter 4: Advanced Buy Now Flow & Order Tracking Routes
router.route('/advanced-checkout').post(processAdvancedCheckout);
router.route('/track/:orderId').get(trackOrder);

// ==========================================
// CHAPTER 14: ADVANCED CUSTOMER ORDER MATRIX
// ==========================================
router.route('/customer/my-orders/:userId').get(getMyOrders);
router.route('/customer/cancel/:orderId').put(cancelOrder);
router.route('/customer/return/:orderId').put(requestReturn);
router.route('/customer/replacement/:orderId').put(requestReplacement);
router.route('/customer/refund-status/:orderId').get(getRefundStatus);
router.route('/customer/invoice/:orderId').get(downloadInvoice);
router.route('/customer/reorder/:orderId').post(processReorder);
router.route('/customer/rate-product').post(rateProduct);

// ==========================================
// CHAPTER 15: ADVANCED ORDER TRACKING ENGINES
// ==========================================
router.route('/tracking/update/:orderId').put(updateTrackingStatus);
router.route('/tracking/live/:orderId').get(getLiveTracking);
router.route('/tracking/verify-otp/:orderId').post(verifyDeliveryOtp);

module.exports = router;
