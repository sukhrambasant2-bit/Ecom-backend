const mongoose = require('mongoose');

const FAQSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },
  answer: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    index: true // Fast filtering via frontend categories
  }
}, {
  timestamps: true
});

// Text indexing setting up for fast dynamic global string lookup search functionality
FAQSchema.index({ question: 'text', answer: 'text' });

module.exports = mongoose.model('FAQ', FAQSchema);
