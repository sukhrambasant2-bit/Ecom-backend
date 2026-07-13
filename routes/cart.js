const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { getCartSummary } = require('../controllers/cartController');

// Chapter 11 New Flow: Summary & Billing Pipeline Blueprint
router.route('/summary').get(getCartSummary);

// ==========================================
// Existing Core Database Routes (Kept Safe)
// ==========================================

// @desc    Add item to cart
// @route   POST /api/v1/cart
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ product: productId, quantity }]
      });
    } else {
      const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += Number(quantity);
      } else {
        cart.items.push({ product: productId, quantity });
      }

      await cart.save();
    }

    res.status(200).json({
      success: true,
      data: cart
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Get user cart
// @route   GET /api/v1/cart/:userId
// @access  Public
router.get('/:userId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.params.userId }).populate('items.product');

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    res.status(200).json({
      success: true,
      data: cart
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
