const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true // Fast scanning for individual user feeds
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: [
      'Order_Update', 
      'Offer', 
      'Coupon', 
      'Wishlist_Alert', 
      'Price_Drop', 
      'Flash_Sale', 
      'Account_Alert'
    ],
    required: true
  },
  channels: {
    push: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  },
  isRead: {
    type: Boolean,
    default: false
  },
  metadata: {
    targetId: { type: mongoose.Schema.Types.ObjectId }, // OrderId, ProductId, etc.
    actionUrl: { type: String } // Deep-linking URL for frontend/app routing
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', NotificationSchema);
