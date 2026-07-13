const mongoose = require('mongoose');

const SellerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  storeName: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  logo: {
    type: String,
    default: ""
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending_Approval', 'Active', 'Suspended'],
    default: 'Pending_Approval',
    index: true
  },
  businessDetails: {
    companyName: { type: String, required: true },
    registeredAddress: { type: String, required: true },
    gstin: { type: String, default: "" } // Optional based on turnover/region rules
  },
  bankDetails: {
    accountHolderName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    bankName: { type: String, required: true }
  },
  documents: [
    {
      docType: { type: String, required: true }, // e.g., 'PAN', 'GST_Cert', 'Address_Proof'
      fileUrl: { type: String, required: true }
    }
  ],
  financials: {
    totalEarnings: { type: Number, default: 0 },
    pendingSettlement: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Seller', SellerSchema);
