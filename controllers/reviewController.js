const Review = require('../models/Review');
const Product = require('../models/Product');
// Note: Agar aapka Order model kisi alag naam se hai toh ensure kar lein, generic eCommerce pipeline ke liye:
const Order = require('../models/Order'); 

// @desc    Give Rating & Write Review with Verified Purchase Badge Engine
// @route   POST /api/v1/reviews/add
// @access  Public (Can be protected with Protect Middleware later)
exports.createReview = async (req, res) => {
  try {
    const { productId, userId, rating, comment, images, videos } = req.body;

    // 1. Core Structure Validation
    if (!productId || !userId || !rating || !comment) {
      return res.status(400).json({ success: false, message: "Please provide all mandatory fields (productId, userId, rating, comment)." });
    }

    // 2. Prevent Multiple Reviews from Same User on Same Product
    const alreadyReviewed = await Review.findOne({ product: productId, user: userId });
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: "You have already submitted a review for this product." });
    }

    // 3. Robust Verified Purchase Check Pipeline
    // User ke saare successful orders check karein jisme ye specific product included ho aur state Delivered ho
    let verifiedBadge = false;
    if (Order) {
      const complexOrderCheck = await Order.findOne({
        user: userId,
        "orderItems.product": productId,
        status: "Delivered" // Only verified if delivered successfully
      });
      if (complexOrderCheck) {
        verifiedBadge = true;
      }
    }

    // 4. Create Review Documents
    const review = await Review.create({
      product: productId,
      user: userId,
      rating: Number(rating),
      comment,
      images: images || [],
      videos: videos || [], // Future-proof storage slot
      isVerifiedPurchase: verifiedBadge
    });

    res.status(201).json({
      success: true,
      message: "Review successfully indexed into verification layer.",
      data: review
    });

  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all reviews for a specific product
// @route   GET /api/v1/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name email') // Optional populate if User details are needed
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Like / Upvote a specific review
// @route   PUT /api/v1/reviews/like/:reviewId
// @access  Public
exports.likeReview = async (req, res) => {
  try {
    const { userId } = req.body;
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({ success: false, message: "Target review document missing." });
    }

    // Toggle logic: Agar pehle se like kiya hai toh unlike, warna like
    const likedIndex = review.likes.indexOf(userId);
    if (likedIndex > -1) {
      review.likes.splice(likedIndex, 1); // Unlike
      await review.save();
      return res.status(200).json({ success: true, message: "Review un-liked successfully.", likesCount: review.likes.length });
    } else {
      review.likes.push(userId); // Like
      await review.save();
      return res.status(200).json({ success: true, message: "Review liked successfully.", likesCount: review.likes.length });
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Report an inappropriate review for moderation logs
// @route   POST /api/v1/reviews/report/:reviewId
// @access  Public
exports.reportReview = async (req, res) => {
  try {
    const { userId, reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, message: "Please specify a valid reason for moderation log mapping." });
    }

    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: "Target review document missing." });
    }

    // Check if user already reported this review
    const alreadyReported = review.reports.some(report => report.user.toString() === userId);
    if (alreadyReported) {
      return res.status(400).json({ success: false, message: "This review has already been reported by your profile." });
    }

    review.reports.push({ user: userId, reason });
    await review.save();

    res.status(200).json({
      success: true,
      message: "Review successfully flagged for moderation review.",
      reportsCount: review.reports.length
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
