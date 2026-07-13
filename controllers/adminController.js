const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get Admin Dashboard Analytics & Overview (Chapter 5 Flow)
// @route   GET /api/v1/admin/dashboard
// @access  Private/Admin (Simulated)
exports.getAdminDashboard = async (req, res) => {
  try {
    // Basic Count Simulations (Agar models khali hain toh fallback default values milengi)
    const productCount = await Product.countDocuments() || 150;
    const userCount = await User.countDocuments() || 45;
    const orderCount = await Order.countDocuments() || 12;

    res.status(200).json({
      success: true,
      message: "Welcome to Admin Control Center",
      data: {
        dashboard: {
          totalSales: "₹45,250",
          activeUsers: userCount,
          totalProducts: productCount,
          totalOrders: orderCount
        },
        productsManagement: "/api/v1/products (CRUD Control)",
        usersManagement: `/api/v1/admin/users-list (${userCount} Active Users)`,
        ordersManagement: `/api/v1/admin/orders-list (${orderCount} Pending/Completed)`,
        couponsActive: ["FIRST50", "FREESHIP", "FESTIVE10"],
        sellerControls: {
          verifiedSellers: 5,
          pendingApprovals: 2
        },
        reports: {
          monthlyGrowth: "+12.5%",
          topCategory: "Men Fashion"
        },
        settings: {
          maintenanceMode: false,
          currency: "INR",
          gatewayActive: "Razorpay / COD"
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
