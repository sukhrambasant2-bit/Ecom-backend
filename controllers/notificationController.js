const Notification = require('../models/Notification');

// @desc    Trigger Dynamic Multi-Channel System Notification
// @route   POST /api/v1/notifications/trigger
// @access  Public (Simulated Backend Cron/Admin Hook)
exports.sendSystemNotification = async (req, res) => {
  try {
    const { userId, title, message, type, channels, metadata } = req.body;

    // 1. Structural Checks
    if (!userId || !title || !message || !type) {
      return res.status(400).json({
        success: false,
        message: "Mandatory fields missing: userId, title, message, and type are required."
      });
    }

    // 2. Set Default Delivery Channels Matrix if not explicitly specified
    const targetChannels = channels || {
      push: true,
      email: type === 'Order_Update' || type === 'Account_Alert', // Auto-trigger email for high-priority alerts
      sms: type === 'Order_Update' // Auto-trigger SMS for order placement/dispatches
    };

    // 3. Document Indexing into DB Engine
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      channels: targetChannels,
      metadata: metadata || {}
    });

    // 4. Background Multi-Channel Dispatch Simulation (Enterprise Console Telemetry)
    if (targetChannels.push) {
      console.log(`[🚀 PUSH NOTIFICATION DISPATCHED] To User: ${userId} | Title: ${title}`);
    }
    if (targetChannels.email) {
      console.log(`[📧 EMAIL PIPELINE ROUTED] Sending HTML Template to user bounded inbox | Topic: ${type}`);
    }
    if (targetChannels.sms) {
      console.log(`[💬 SMS GATEWAY DISPATCHED] Dispatched short message tracking string to Twilio queue.`);
    }

    res.status(201).json({
      success: true,
      message: "Multi-channel notification logs stacked and broadcasted successfully.",
      data: notification
    });

  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Retrieve Active User Notification Center Feed
// @route   GET /api/v1/notifications/user/:userId
// @access  Public
exports.getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.params.userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Mark specific notification as Read / Purged from unread counters
// @route   PUT /api/v1/notifications/read/:notificationId
// @access  Public
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.notificationId,
      { isRead: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification context not found." });
    }

    res.status(200).json({
      success: true,
      message: "Notification successfully marked as read.",
      data: notification
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
