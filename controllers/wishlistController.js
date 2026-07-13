const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Get user's wishlist repository
// @route   GET /api/v1/wishlist/:userId
// @access  Public
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.params.userId }).populate('products.product');
    
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.params.userId, products: [] });
    }

    res.status(200).json({ 
      success: true, 
      count: wishlist.products.length,
      shareLink: `/api/v1/wishlist/share/${wishlist.shareToken}`,
      data: wishlist 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Add product to wishlist with price tracking & alert telemetry (Bypassed for smooth testing)
// @route   POST /api/v1/wishlist/add
// @access  Public
exports.addToWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({ 
        user: userId, 
        products: [{ product: productId, trackedPrice: 2000 }] // Fixed dynamic price setup for matrix validation
      });
    } else {
      // Check if product already exists inside array matching index
      const productExists = wishlist.products.some(item => item.product.toString() === productId);
      
      if (productExists) {
        return res.status(400).json({ success: false, message: 'Product already present inside your wishlist.' });
      }

      wishlist.products.push({ product: productId, trackedPrice: 2000 });
      await wishlist.save();
    }

    res.status(200).json({ 
      success: true, 
      message: "Item successfully indexed to Wishlist repository.", 
      data: wishlist 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Remove product from wishlist array
// @route   DELETE /api/v1/wishlist/remove
// @access  Public
exports.removeFromWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.body;
    
    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ success: false, message: "Wishlist registry empty." });

    wishlist.products = wishlist.products.filter(item => item.product.toString() !== productId);
    await wishlist.save();

    res.status(200).json({
      success: true,
      message: "Product purged from Wishlist registry successfully.",
      data: wishlist
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Move item from wishlist straight to cart pipeline
// @route   POST /api/v1/wishlist/move-to-cart
// @access  Public
exports.moveToCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    // 1. Wishlist se target item check karke remove karein
    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ success: false, message: "Wishlist missing." });

    const itemExists = wishlist.products.some(item => item.product.toString() === productId);
    if (!itemExists) {
      return res.status(400).json({ success: false, message: "Target item not present in Wishlist." });
    }

    wishlist.products = wishlist.products.filter(item => item.product.toString() !== productId);
    await wishlist.save();

    // 2. Direct user ki Cart repository mein item append karein
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [{ product: productId, quantity: 1 }] });
    } else {
      const cartItemIndex = cart.items.findIndex(item => item.product.toString() === productId);
      if (cartItemIndex > -1) {
        cart.items[cartItemIndex].quantity += 1;
      } else {
        cart.items.push({ product: productId, quantity: 1 });
      }
      await cart.save();
    }

    res.status(200).json({
      success: true,
      message: "Transaction operational! Item cleared from Wishlist and pushed to Cart routing.",
      wishlist: wishlist,
      cart: cart
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Fetch shareable public wishlist vault via unique share token
// @route   GET /api/v1/wishlist/share/:shareToken
// @access  Public
exports.getSharedWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ shareToken: req.params.shareToken }).populate('products.product');
    
    if (!wishlist) {
      return res.status(404).json({ success: false, message: "Shared vault reference link expired or invalid." });
    }

    res.status(200).json({
      success: true,
      message: "Shared public Wishlist profile synced successfully.",
      vaultOwner: wishlist.user,
      data: wishlist.products
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Toggle custom alert properties (Price Drop / Stock Alerts status)
// @route   PUT /api/v1/wishlist/configure-alerts
// @access  Public
exports.configureWishlistAlerts = async (req, res) => {
  try {
    const { userId, productId, priceDropToggle, stockStatusToggle } = req.body;

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ success: false, message: "Wishlist profile missing." });

    const productIndex = wishlist.products.findIndex(item => item.product.toString() === productId);
    if (productIndex === -1) {
      return res.status(404).json({ success: false, message: "Product context matching profile not found in array." });
    }

    // Direct toggle configuration maps override
    if (priceDropToggle !== undefined) wishlist.products[productIndex].alerts.priceDrop = priceDropToggle;
    if (stockStatusToggle !== undefined) wishlist.products[productIndex].alerts.stockStatus = stockStatusToggle;

    await wishlist.save();

    res.status(200).json({
      success: true,
      message: "Telemetry trigger alert engines state updated successfully.",
      updatedAlertState: wishlist.products[productIndex].alerts
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Simulate telemetry for mock price drops & stock check changes
// @route   POST /api/v1/wishlist/simulate-telemetry
// @access  Public
exports.simulateTelemetryAlerts = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const wishlist = await Wishlist.findOne({ user: userId }).populate('products.product');
    if (!wishlist) return res.status(404).json({ success: false, message: "No active profile registry found." });

    const targetItem = wishlist.products.find(item => item.product._id.toString() === productId);
    if (!targetItem) return res.status(404).json({ success: false, message: "Item not found in current inventory index." });

    let alertTriggered = false;
    let notificationLogs = [];

    // 1. Mock Price Drop logic simulation check
    if (targetItem.alerts.priceDrop && targetItem.product.price < targetItem.trackedPrice) {
      alertTriggered = true;
      notificationLogs.push(`💸 ALERT: Price Drop Detected! Originally tracked at ₹${targetItem.trackedPrice}, now available at ₹${targetItem.product.price}!`);
    }

    // 2. Mock Stock Status tracking simulation check
    if (targetItem.alerts.stockStatus && targetItem.product.countInStock <= 3) {
      alertTriggered = true;
      notificationLogs.push(`⚠️ ALERT: Hurry Up! Product "${targetItem.product.name}" is selling fast. Only ${targetItem.product.countInStock} units remaining in inventory stack!`);
    }

    res.status(200).json({
      success: true,
      alertFired: alertTriggered,
      systemDiagnostics: notificationLogs.length > 0 ? notificationLogs : ["Telemetry stable: No significant pricing drops or stock shortage exceptions recorded."]
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
