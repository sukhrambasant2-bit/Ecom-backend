const mongoose = require('mongoose');

const InventoryHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seller',
    required: true,
    index: true
  },
  changeType: {
    type: String,
    enum: ['Stock_In', 'Stock_Out', 'Order_Deduction', 'Manual_Correction'],
    required: true
  },
  quantityChanged: {
    type: Number,
    required: true
  },
  previousStock: {
    type: Number,
    required: true
  },
  newStock: {
    type: Number,
    required: true
  },
  warehouseContext: {
    type: String,
    default: "Primary_Central_Warehouse" // Future Expansion Node Ready
  },
  reason: {
    type: String,
    default: "Routine stock reconciliation matrix update"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('InventoryHistory', InventoryHistorySchema);
