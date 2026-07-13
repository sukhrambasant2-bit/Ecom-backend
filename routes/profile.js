const express = require('express');
const router = express.Router();
const { getProfileHub } = require('../controllers/profileController');

// Chapter 9: Customer Profile Management Route
router.route('/hub').get(getProfileHub);

module.exports = router;
