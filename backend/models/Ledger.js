const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
  txId: { type: String, required: true },
  amount: { type: Number, required: true },
  donorName: { type: String, required: true },
  purpose: { type: String, required: true },
  blockNumber: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  relatedId: { type: String },
  anonymous: { type: Boolean, default: false }
});

module.exports = mongoose.model('Ledger', ledgerSchema);

