const express = require('express');
const router = express.Router();
const {
  createReview,
  likeReview,
  reportReview,
  getProductReviews
} = require('../controllers/reviewController');

// Clean Enterprise API Routing Matrix
router.post('/add', createReview);
router.get('/product/:productId', getProductReviews);
router.put('/like/:reviewId', likeReview);
router.post('/report/:reviewId', reportReview);

module.exports = router;
