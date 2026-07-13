const Product = require('../models/Product');
const Order = require('../models/Order');
const Seller = require('../models/Seller');

// =========================================================================
// 🛡️ Chapter 6 Flow: Get Seller Panel Analytics & Controls (Retained Core)
// =========================================================================
// @route   GET /api/v1/sellers/dashboard
exports.getSellerDashboard = async (req, res) => {
  try {
    // Dynamic counts simulations for the seller
    const sellerProductCount = await Product.countDocuments() || 8;
    const sellerOrderCount = await Order.countDocuments() || 1;

    res.status(200).json({
      success: true,
      message: "Welcome to Seller Control Dashboard",
      data: {
        sellerInfo: {
          storeName: "SS 3d Toons Official Store",
          status: "Verified Seller"
        },
        addProductControl: {
          endpoint: "/api/v1/products",
          method: "POST",
          allowedCategories: ["Animation Assets", "3D Models", "Merchandise"]
        },
        ordersManagement: {
          totalOrdersReceived: sellerOrderCount,
          pendingShipments: 1,
          statusUpdateUrl: "/api/v1/orders/update-status/:id"
        },
        stockControl: {
          totalItemsInStock: 250,
          lowStockAlerts: 0,
          inventoryStatus: "Healthy"
        },
        reports: {
          totalEarnings: "₹2,450",
          platformFeeDeducted: "₹245",
          netRevenue: "₹2,205"
        },
        withdrawMoneyPipeline: {
          availableBalance: "₹2,205",
          minimumPayoutLimit: "₹1,000",
          payoutMethods: ["UPI", "Bank Transfer"],
          action: "POST /api/v1/seller/withdraw (Simulated Ready)"
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// 🚀 Chapter 20 Modules: Register, Order Execution, & Financial Settlement
// =========================================================================

// @desc    Register & Onboard New Multi-Tenant Seller Account
// @route   POST /api/v1/sellers/register
// @access  Public
exports.registerSeller = async (req, res) => {
  try {
    const { userId, storeName, companyName, registeredAddress, gstin, bankDetails, documents } = req.body;

    // 1. Core Onboarding Validations
    if (!userId || !storeName || !companyName || !registeredAddress || !bankDetails) {
      return res.status(400).json({
        success: false,
        message: "Mandatory corporate validation metrics missing from the enrollment payload."
      });
    }

    // 2. Check for unique constraints to prevent conflicts
    const duplicateStore = await Seller.findOne({ storeName });
    if (duplicateStore) {
      return res.status(400).json({ success: false, message: "Store name is already claimed by another entity." });
    }

    // 3. Document Matrix Node Allocation
    const seller = await Seller.create({
      user: userId,
      storeName,
      businessDetails: { companyName, registeredAddress, gstin: gstin || "" },
      bankDetails,
      documents: documents || [],
      financials: { totalEarnings: 0, pendingSettlement: 0 }
    });

    res.status(201).json({
      success: true,
      message: "Seller application lodged. Status initialized to Pending_Approval.",
      data: seller
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update Order Flow Management Tracking Status
// @route   PUT /api/v1/sellers/orders/status
// @access  Public (Simulated Vendor Warehouse Operations)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId, targetStatus } = req.body;

    const validTransitions = ['Accepted', 'Packed', 'Shipped', 'Cancelled'];
    if (!orderId || !validTransitions.includes(targetStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order tracking update transition sequence state requested." });
    }

    console.log(`[📦 SELLER WAREHOUSE STATE UPDATE] Order: ${orderId} shifted transition phase to -> ${targetStatus}`);

    res.status(200).json({
      success: true,
      message: `Order pipeline state successfully marked as ${targetStatus}.`,
      data: {
        orderId,
        currentWorkflowState: targetStatus,
        updatedTimestamp: new Date()
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Retrieve Financial Matrix & Settlement Records for active Vendor Context
// @route   GET /api/v1/sellers/financials/:sellerId
// @access  Public
exports.getFinancials = async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.params.sellerId });
    if (!seller) {
      return res.status(404).json({ success: false, message: "Vendor business record not found." });
    }

    res.status(200).json({
      success: true,
      data: {
        storeName: seller.storeName,
        financialMetrics: seller.financials,
        settlementGatewayRoute: "IMPS / NEFT Auto-Clearing Active",
        bankMaskedAccount: `🗲 ****${seller.bankDetails.accountNumber.slice(-4)}`
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
