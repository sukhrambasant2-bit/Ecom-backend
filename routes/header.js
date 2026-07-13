const express = require('express');
const router = express.Router();

// @desc    Header Layout with Redirection Maps
// @route   GET /api/v1/header
// @access  Public
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chapter 1 — Homepage (Step 1 — Header) Configured Successfully",
    headerComponents: {
      logo: {
        name: "Logo",
        redirectTo: "/" // Homepage
      },
      searchBar: {
        name: "Search Bar",
        redirectTo: "/api/v1/products/search" // Search Result Page
      },
      voiceSearch: {
        name: "Voice Search",
        redirectTo: "/api/v1/products/search/voice" // Voice Search Action
      },
      location: {
        name: "Location",
        redirectTo: "/api/v1/user/location" // Location Selector Page
      },
      login: {
        name: "Login",
        redirectTo: "/api/v1/auth/otp-login" // OTP Login Page
      },
      wishlist: {
        name: "Wishlist",
        redirectTo: "/api/v1/wishlist" // Wishlist Page
      },
      cart: {
        name: "Cart",
        redirectTo: "/api/v1/cart" // Cart Page
      },
      menu: {
        name: "Menu",
        redirectTo: "/api/v1/categories" // Categories/Menu Dropdown
      }
    }
  });
});

module.exports = router;
