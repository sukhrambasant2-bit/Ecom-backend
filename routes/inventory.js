const express = require('express');
const router = express.Router();
const {
  getInventoryDashboard,
  updateStockQuantity,
  getStockHistory
} = require('../controllers/inventoryController');

// Standard Enterprise Inventory Aggregation Routes
router.get('/dashboard/:sellerId', getInventoryDashboard); // Total Stock, Low Stock, Out of Stock Alerts
router.put('/update', updateStockQuantity); // Stock Adjustment & Recalculation Core
router.get('/history/:productId', getStockHistory); // Audit history logs array lookup

module.exports = router;
