const express = require('express');
const router = express.Router();
const { getLocation, updateLocation } = require('../controllers/locationController');

// Location Fetch aur Update Routes
router.route('/')
  .get(getLocation)
  .post(updateLocation);

module.exports = router;
