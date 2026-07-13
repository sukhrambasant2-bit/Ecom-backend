const express = require('express');
const router = express.Router();
const { getAuthSystemStatus } = require('../controllers/authSystemController');

// Chapter 8: Auth & Security System Status Route
router.route('/status').get(getAuthSystemStatus);

module.exports = router;
