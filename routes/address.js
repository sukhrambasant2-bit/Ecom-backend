const express = require('express');
const router = express.Router();
const { getAddressHub } = require('../controllers/addressController');

// Chapter 10: Address Management Routing Pipeline
router.route('/hub').get(getAddressHub);

module.exports = router;
