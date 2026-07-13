const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        quantity: {
          type: Number,
          required: true
        },
        price: {
          type: Number,
          required: true
        }
      }
    ],
    totalAmount: {
      type: Number,
      required: true
    },
    shippingAddress: {
      type: String,
      required: [true, 'Please add a shipping address']
    },
    status: {
      type: String,
      // Chapter 15 ke mutabik state parameters ko enhance kiya gaya hai
      enum: ['Pending', 'Order Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Requested', 'Replacement Requested'],
      default: 'Pending'
    },
    // ==========================================
    // EXTENDED SCHEMATICS FOR CHAPTER 15
    // ==========================================
    courierDetails: {
      partnerName: { type: String, default: "Delhivery Logistics" },
      trackingNumber: { type: String, default: function() { return `TRK-${Math.floor(100000 + Math.random() * 900000)}`; } },
      estimatedDelivery: { type: Date }
    },
    trackingTimeline: {
      confirmedAt: { type: Date },
      packedAt: { type: Date },
      shippedAt: { type: Date },
      outForDeliveryAt: { type: Date },
      deliveredAt: { type: Date }
    },
    deliveryOtp: {
      type: String,
      default: function() { return Math.floor(1000 + Math.random() * 9000).toString(); } // Automated 4-digit safe token logic
    },
    liveLocationMock: {
      latitude: { type: Number, default: 19.0760 },
      longitude: { type: Number, default: 72.8777 },
      currentHub: { type: String, default: "Central Sorting Facility" }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Order', OrderSchema);
