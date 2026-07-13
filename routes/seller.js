const express = require('express');
const router = express.Router();
const {
  getSellerDashboard, // Retained Chapter 6 Core Function
  registerSeller,     // Chapter 20 Additions
  updateOrderStatus,
  getFinancials
} = require('../controllers/sellerController');

// ==========================================
// 🛡️ Chapter 6: Base Seller Panel Routes
// ==========================================
router.route('/dashboard').get(getSellerDashboard);

// ==========================================
// 🚀 Chapter 20: Advanced Multi-Tenant Seller Panel
// ==========================================
router.post('/register', registerSeller); // Onboarding, GST, Documents Upload Pipeline
router.get('/dashboard/:sellerId', getSellerDashboard); // Parametrized lookups for specific sellers
router.put('/orders/status', updateOrderStatus); // Order workflow logic (Accept, Pack, Ship, Cancel)
router.get('/financials/:sellerId', getFinancials); // Settlement & History metrics

module.exports = router;
