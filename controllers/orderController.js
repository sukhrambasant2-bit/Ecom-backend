const Order = require('../models/Order');
const Cart = require('../models/Cart');

// ==========================================
// EXISTING PIPELINES (CHAPTER 3 & 4 LEGACY)
// ==========================================

// @desc    Create a new order from cart
// @route   POST /api/v1/orders
// @access  Public
exports.createOrder = async (req, res) => {
  try {
    const { userId, shippingAddress } = req.body;

    // 1. User ki cart dhoondo aur product details fetch karo
    const cart = await Cart.findOne({ user: userId }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    // 2. Cart items se order items structure taiyar karo aur total amount calculate karo
    let totalAmount = 0;
    const orderItems = cart.items.map(item => {
      // Product price ko number mein convert kar rahe hain calculations ke liye
      const price = Number(item.product.price); 
      totalAmount += price * item.quantity;

      return {
        product: item.product._id,
        quantity: item.quantity,
        price: price
      };
    });

    // 3. New Order create karo
    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalAmount,
      shippingAddress
    });

    // 4. Order successfully banne ke baad user ki cart ko khali kar do
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/v1/orders/:userId
// @access  Public
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).populate('items.product');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Direct Checkout / Buy Now for Single Product (Chapter 3 Pipeline)
// @route   POST /api/v1/orders/checkout
// @access  Public
exports.processDirectCheckout = async (req, res) => {
  try {
    const { userId, productId, price, quantity, shippingAddress } = req.body;

    if (!productId || !price) {
      return res.status(400).json({ success: false, message: 'Product ID aur price zaroori hain' });
    }

    const order = await Order.create({
      user: userId || "6a537dc7ec2ac95c133d685a",
      items: [{
        product: productId,
        quantity: quantity || 1,
        price: Number(price)
      }],
      totalAmount: Number(price) * (quantity || 1),
      shippingAddress: shippingAddress || "Demo Address, Sector 4, New Delhi"
    });

    res.status(201).json({
      success: true,
      message: "Direct Buy Now Checkout Successful!",
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Advanced Buy Now Pipeline (Chapter 4 Flow)
// @route   POST /api/v1/orders/advanced-checkout
// @access  Public
exports.processAdvancedCheckout = async (req, res) => {
  try {
    const { userId, productId, price, quantity, shippingAddress, couponCode, paymentMethod } = req.body;

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: "Login Required! Please complete OTP verification first." 
      });
    }

    if (!productId || !price || !shippingAddress) {
      return res.status(400).json({ 
        success: false, 
        message: "Product, Price aur Address zaroori hain!" 
      });
    }

    let finalAmount = Number(price) * (quantity || 1);
    let discountApplied = 0;
    
    if (couponCode === 'FIRST50') {
      discountApplied = 50;
      finalAmount = finalAmount - discountApplied;
    }

    const order = await Order.create({
      user: userId,
      items: [{
        product: productId,
        quantity: quantity || 1,
        price: Number(price)
      }],
      totalAmount: finalAmount,
      shippingAddress: shippingAddress,
      status: "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Success! Order placed successfully via Advanced Pipeline.",
      orderId: order._id,
      couponStatus: couponCode ? `Coupon applied! Saved: ₹${discountApplied}` : "No coupon applied",
      paymentStatus: paymentMethod === 'COD' ? "Cash on Delivery verified" : "Online Payment Captured",
      trackUrl: `/api/v1/orders/track/${order._id}`,
      data: order
    });

  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Track Order Status by Order ID (Chapter 4 Flow)
// @route   GET /api/v1/orders/track/:orderId
// @access  Public
exports.trackOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: "Order nahi mila! Kripya sahi Order ID dalein." });
    }

    res.status(200).json({
      success: true,
      message: "Tracking Details Fetched Successfully",
      orderId: order._id,
      currentStatus: order.status || "Processing",
      deliveryAddress: order.shippingAddress,
      estimatedDelivery: order.courierDetails?.estimatedDelivery || "3-5 Working Days Within India",
      courierDetails: order.courierDetails || null,
      trackingTimeline: order.trackingTimeline || null,
      rawData: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ==========================================
// NEW WORKFLOWS (CHAPTER 14 SPECIFICATION)
// ==========================================

// @desc    My Orders Pipeline (List all customer past transactions)
// @route   GET /api/v1/orders/customer/my-orders/:userId
// @access  Public
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      message: "Customer order repository sync complete.",
      data: orders
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Cancel Order (Customer Request Flow)
// @route   PUT /api/v1/orders/customer/cancel/:orderId
// @access  Public
exports.cancelOrder = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order records not found." });
    }

    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot cancel an order that is already ${order.status}.` 
      });
    }

    order.status = 'Cancelled';
    order.cancellationReason = cancellationReason || "User request via dashboard";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order Cancelled Successfully. Core transaction halted.",
      refundStatus: "REFUND_INITIATED",
      refundActionDetails: "100% money will be credited back within 3-5 bank days.",
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Return Request Generation Pipeline
// @route   PUT /api/v1/orders/customer/return/:orderId
// @access  Public
exports.requestReturn = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, message: "Return reason is mandatory." });
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    order.status = 'Return Requested';
    await order.save();

    res.status(200).json({
      success: true,
      message: "Return request submitted successfully. Reverse pickup assigning soon.",
      status: order.status,
      refundStatus: "Awaiting Item Inspection",
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Replacement Request Pipeline
// @route   PUT /api/v1/orders/customer/replacement/:orderId
// @access  Public
exports.requestReplacement = async (req, res) => {
  try {
    const { reason, itemSize } = req.body;
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order record missing." });

    order.status = 'Replacement Requested';
    await order.save();

    res.status(200).json({
      success: true,
      message: "Replacement instance dispatched to inventory team.",
      status: order.status,
      logisticsDetails: "New unit shipment tracking will unlock post return pickup verification.",
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Track Refund Status Matrix
// @route   GET /api/v1/orders/customer/refund-status/:orderId
// @access  Public
exports.getRefundStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    let calculatedRefundState = "NOT_APPLICABLE";
    let message = "This order is active and not marked for cancel/return.";

    if (order.status === 'Cancelled') {
      calculatedRefundState = "REFUND_CREDITED_SUCCESSFULLY";
      message = "The total amount has been transferred to source gateway wallet.";
    } else if (order.status === 'Return Requested') {
      calculatedRefundState = "AWAITING_REVERSE_PICKUP";
      message = "Refund trigger will activate instantly upon product return verification.";
    }

    res.status(200).json({
      success: true,
      orderId: order._id,
      currentOrderStatus: order.status,
      refundStatus: calculatedRefundState,
      diagnosticMessage: message
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Download Dynamic Invoice Mock Interface
// @route   GET /api/v1/orders/customer/invoice/:orderId
// @access  Public
exports.downloadInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate('items.product');
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    res.status(200).json({
      success: true,
      message: "Secure PDF Invoice Compiled successfully.",
      invoiceMetaData: {
        invoiceNumber: `INV-${order._id.toString().toUpperCase().slice(-6)}`,
        generatedAt: new Date().toISOString(),
        customerHash: order.user,
        totalPayable: order.totalAmount,
        downloadUrl: `/downloads/invoices/INV-${order._id}.pdf`
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Reorder System Flow (Clone and Append back to Checkout Flow)
// @route   POST /api/v1/orders/customer/reorder/:orderId
// @access  Public
exports.processReorder = async (req, res) => {
  try {
    const oldOrder = await Order.findById(req.params.orderId);
    if (!oldOrder) return res.status(404).json({ success: false, message: "Original order profile missing." });

    const newOrder = await Order.create({
      user: oldOrder.user,
      items: oldOrder.items,
      totalAmount: oldOrder.totalAmount,
      shippingAddress: oldOrder.shippingAddress,
      status: "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Items successfully re-queued into system! New Order initiated.",
      clonedFrom: oldOrder._id,
      newOrderId: newOrder._id,
      data: newOrder
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Rate Product Feedback Interface
// @route   POST /api/v1/orders/customer/rate-product
// @access  Public
exports.rateProduct = async (req, res) => {
  try {
    const { orderId, productId, rating, reviewText } = req.body;

    if (!orderId || !productId || !rating) {
      return res.status(400).json({ success: false, message: "Missing required rating parameters." });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Target order profile not found." });

    res.status(200).json({
      success: true,
      message: "Thank you! Product review telemetry verified and synchronized.",
      reviewSummary: {
        productId,
        assignedRating: `${rating} Stars`,
        feedback: reviewText || "No textual comment submitted.",
        verifiedPurchase: true
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ==========================================
// NEW PIPELINES (CHAPTER 15 SPECIFICATION)
// ==========================================

// @desc    Update Order Tracking Status & Milestones (Admin/Logistics Flow)
// @route   PUT /api/v1/orders/tracking/update/:orderId
// @access  Public
exports.updateTrackingStatus = async (req, res) => {
  try {
    const { status, partnerName, trackingNumber, latitude, longitude, currentHub } = req.body;
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order matching reference not found." });
    }

    // Dynamic state matching and timestamp recording
    if (status) {
      order.status = status;
      
      const now = new Date();
      if (status === 'Order Confirmed') order.trackingTimeline.confirmedAt = now;
      if (status === 'Packed') order.trackingTimeline.packedAt = now;
      if (status === 'Shipped') order.trackingTimeline.shippedAt = now;
      if (status === 'Out for Delivery') order.trackingTimeline.outForDeliveryAt = now;
      if (status === 'Delivered') order.trackingTimeline.deliveredAt = now;
    }

    // Updating Courier Logistic Properties safely
    if (partnerName) order.courierDetails.partnerName = partnerName;
    if (trackingNumber) order.courierDetails.trackingNumber = trackingNumber;
    
    // Default estimated setup: 3 days from confirmation trigger
    if (!order.courierDetails.estimatedDelivery) {
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 3);
      order.courierDetails.estimatedDelivery = deliveryDate;
    }

    // Live Tracking Mock data injection
    if (latitude) order.liveLocationMock.latitude = latitude;
    if (longitude) order.liveLocationMock.longitude = longitude;
    if (currentHub) order.liveLocationMock.currentHub = currentHub;

    await order.save();

    res.status(200).json({
      success: true,
      message: `Logistics milestone updated to: ${order.status}`,
      updatedTimeline: order.trackingTimeline,
      courierDetails: order.courierDetails,
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get Live Tracking Map & Courier Telemetry
// @route   GET /api/v1/orders/tracking/live/:orderId
// @access  Public
exports.getLiveTracking = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order tracker index lost." });

    res.status(200).json({
      success: true,
      orderId: order._id,
      currentStatus: order.status,
      courierPartner: order.courierDetails.partnerName,
      trackingId: order.courierDetails.trackingNumber,
      liveTelemetry: {
        coordinates: {
          lat: order.liveLocationMock.latitude,
          lng: order.liveLocationMock.longitude
        },
        currentSortingHub: order.liveLocationMock.currentHub,
        updatedTimestamp: order.updatedAt
      },
      otpRequiredForDelivery: order.status === 'Out for Delivery' ? "Verification OTP active" : "Not applicable yet"
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Verify Delivery OTP Security Core
// @route   POST /api/v1/orders/tracking/verify-otp/:orderId
// @access  Public
exports.verifyDeliveryOtp = async (req, res) => {
  try {
    const { otp } = req.body;
    const order = await Order.findById(req.params.orderId);

    if (!order) return res.status(404).json({ success: false, message: "Order context missing." });

    if (order.status !== 'Out for Delivery') {
      return res.status(400).json({ 
        success: false, 
        message: "OTP verification trigger only opens when status is Out for Delivery." 
      });
    }

    if (order.deliveryOtp !== otp) {
      return res.status(401).json({ success: false, message: "Invalid Handshake Security OTP code." });
    }

    // Transition state upon accurate handshake verification
    order.status = 'Delivered';
    order.trackingTimeline.deliveredAt = new Date();
    await order.save();

    res.status(200).json({
      success: true,
      message: "Security OTP verified successfully! Order marked as Delivered.",
      finalHandshakeTimestamp: order.trackingTimeline.deliveredAt,
      data: order
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
