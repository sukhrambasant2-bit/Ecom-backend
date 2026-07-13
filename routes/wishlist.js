const express = require('express');
const router = express.Router();
const { 
  getWishlist, 
  addToWishlist,
  removeFromWishlist,
  moveToCart,
  getSharedWishlist,
  configureWishlistAlerts,
  simulateTelemetryAlerts
} = require('../controllers/wishlistController');

// Base Core Matrix Architecture Mapping
router.route('/add').post(addToWishlist);
router.route('/remove').delete(removeFromWishlist);
router.route('/move-to-cart').post(moveToCart);
router.route('/configure-alerts').put(configureWishlistAlerts);
router.route('/simulate-telemetry').post(simulateTelemetryAlerts);

// Dynamic Shared Access Validation Endpoint
router.route('/share/:shareToken').get(getSharedWishlist);

// Dynamic Parametric Repository Fetch (Mapping over Legacy Router Array)
router.route('/:userId').get(getWishlist);

module.exports = router;
