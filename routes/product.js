const express = require('express');
const router = express.Router();
const { searchProducts, getProductDetails } = require('../controllers/productController');

// Purana Search Route (Safe & Intact)
router.route('/search').get(searchProducts);

// Chapter 3: Individual Product Details Page Route
router.route('/:id').get(getProductDetails);

module.exports = router;
