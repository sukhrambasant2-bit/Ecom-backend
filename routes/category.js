const express = require('express');
const router = express.Router();
const { getCategories, getCategoryPage } = require('../controllers/categoryController');

// Main Categories Page Route
router.route('/').get(getCategories);

// Dedicated Individual Category Page Route (Har category ka apna page)
router.route('/:slug').get(getCategoryPage);

module.exports = router;
