const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a product name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [500, 'Description cannot be more than 500 characters']
    },
    price: {
      type: String,
      required: [true, 'Please add a product price']
    },
    category: {
      type: String,
      required: [true, 'Please add a product category'],
      trim: true
    },
    stock: {
      type: Number,
      required: [true, 'Please add stock quantity'],
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', ProductSchema);
