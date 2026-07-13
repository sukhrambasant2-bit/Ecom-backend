const express = require('express');
const router = express.Router();
const { getAdminDashboard } = require('../controllers/adminController');

// Chapter 5: Admin Panel Control Pipeline Route
router.route('/dashboard').get(getAdminDashboard);

module.exports = router;
