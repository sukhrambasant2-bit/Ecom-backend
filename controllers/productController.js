const Product = require('../models/Product');

// @desc    Create a new product
// @route   POST /api/v1/products
// @access  Public (Abhi ke liye public rakh rahe hain, baad mein secure karenge)
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all products
// @route   GET /api/v1/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search Products dynamically by Keyword (Search Bar & Voice Search Backend)
// @route   GET /api/v1/products/search
// @access  Public
exports.searchProducts = async (req, res) => {
  try {
    const { keyword } = req.query;
    
    let query = {};
    if (keyword) {
      // Keyword ke base par case-insensitive search logic
      query = {
        name: { $regex: keyword, $options: 'i' }
      };
    }

    const products = await Product.find(query);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
// @desc    Get Single Product Details (Chapter 3 Pipeline)
// @route   GET /api/v1/products/:id
// @access  Public
exports.getProductDetails = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product nahi mila" });
    }

    res.status(200).json({
      success: true,
      message: "Product Details Fetched Successfully",
      data: product
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
