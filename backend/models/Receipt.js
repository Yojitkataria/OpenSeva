const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
  receiptId: { type: String, required: true, unique: true },
  donationId: { type: String, required: true },
  donorName: { type: String },
  amount: { type: Number, required: true },
  purpose: { type: String },
  anonymous: { type: Boolean, default: false },
  want80G: { type: Boolean, default: false },
  onchainHash: { type: String },
  qrUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Receipt', receiptSchema);

