const mongoose = require('mongoose');

const SupportTicketSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  issueType: {
    type: String,
    enum: [
      'Payment_Issue',
      'Delivery_Delay',
      'Wrong_Product',
      'Missing_Product',
      'Damaged_Product',
      'Refund_Issue',
      'General_Inquiry'
    ],
    required: true
  },
  relatedOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null // Optional metadata reference if related to order help
  },
  status: {
    type: String,
    enum: ['Open', 'In_Progress', 'Resolved', 'Closed'],
    default: 'Open',
    index: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  conversation: [
    {
      sender: {
        type: String,
        enum: ['User', 'Support_Agent'],
        required: true
      },
      message: {
        type: String,
        required: true
      },
      attachments: [{ type: String }], // Cloudinary storage urls for images
      timestamp: { type: Date, default: Date.now }
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('SupportTicket', SupportTicketSchema);
