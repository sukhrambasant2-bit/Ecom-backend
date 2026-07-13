const mongoose = require('mongoose');
const crypto = require('crypto');

const WishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      addedAt: {
        type: Date,
        default: Date.now
      },
      // Price Drop Trigger System: Wishlist me add karte waqt ka price track karne ke liye
      trackedPrice: {
        type: Number,
        default: 0
      },
      // Alerts Engine Configuration (Bhai ke Blueprint ke hisab se)
      alerts: {
        priceDrop: { type: Boolean, default: true },
        stockStatus: { type: Boolean, default: true }
      }
    }
  ],
  // Share Wishlist Feature: Unique token secure tracking share handle karne ke liye
  shareToken: {
    type: String,
    default: function() {
      return crypto.randomBytes(16).toString('hex');
    },
    unique: true
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Wishlist', WishlistSchema);
