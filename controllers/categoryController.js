const Product = require('../models/Product');

// @desc    Get All Categories (Blueprint list)
// @route   GET /api/v1/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const defaultCategories = [
      { name: "Grocery", slug: "grocery" },
      { name: "Fashion", slug: "fashion" },
      { name: "Men's Fashion", slug: "mens-fashion" },
      { name: "Women's Fashion", slug: "womens-fashion" },
      { name: "Kids", slug: "kids" },
      { name: "Electronics", slug: "electronics" },
      { name: "Mobiles", slug: "mobiles" },
      { name: "Laptop", slug: "laptop" },
      { name: "Shoes", slug: "shoes" },
      { name: "Beauty", slug: "beauty" },
      { name: "Home", slug: "home" },
      { name: "Furniture", slug: "furniture" },
      { name: "Books", slug: "books" }
    ];

    res.status(200).json({
      success: true,
      count: defaultCategories.length,
      message: "Chapter 2 - Categories Page Loaded Successfully",
      data: defaultCategories
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get Products or Sub-categories by Specific Category Page
// @route   GET /api/v1/categories/:slug
// @access  Public
exports.getCategoryPage = async (req, res) => {
  try {
    const { slug } = req.params;

    // Chapter 3: Men's Fashion Sub-categories Blueprint Filter
    if (slug === 'mens-fashion') {
      const subCategories = ["Shirts", "T-Shirts", "Jeans", "Jackets", "Shoes", "Watches", "Wallet"];
      return res.status(200).json({
        success: true,
        category: "MEN'S FASHION",
        message: "Welcome to Men's Fashion Category Hub",
        subCategories: subCategories,
        instruction: "Apni pasand ki sub-category select karein (e.g., /categories/shirts)"
      });
    }

    // Database se us specific category/sub-category ke products nikalne ke liye query
    const products = await Product.find({ category: { $regex: slug, $options: 'i' } });

    res.status(200).json({
      success: true,
      category: slug.toUpperCase(),
      message: `Welcome to ${slug} Category Page`,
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
