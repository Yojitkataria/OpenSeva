const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  balance: { type: Number, default: 0 },
  transactions: [
    {
      txnType: { type: String, enum: ["credit", "debit"], required: true },
      amount: { type: Number, required: true },
      reason: { type: String },
      timestamp: { type: Date, default: Date.now }
    }
  ]
});

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;

