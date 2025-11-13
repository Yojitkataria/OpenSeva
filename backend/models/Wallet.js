const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  userId: { type: String, default: 'USER-001' },
  balance: { type: Number, default: 0 },
  autoTopUpEnabled: { type: Boolean, default: false },
  autoTopUpAmount: { type: Number, default: 0 },
  history: [
    {
      type: { type: String },
      amount: { type: Number },
      reason: { type: String },
      createdAt: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model('Wallet', walletSchema);

