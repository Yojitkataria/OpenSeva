const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donation_id: { type: String, alias: 'donationId' },
    donor_name: { type: String, alias: 'donorName' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    purpose: { type: String },
    purpose_type: { type: String, alias: 'purposeType' },
    purpose_ref_id: { type: String, alias: 'purposeRefId' },
    payment_method: { type: String, alias: 'paymentMethod' },
    receipt_id: { type: String, alias: 'receiptId' },
    onchain_hash: { type: String, alias: 'onchainHash' },
    tx_hash: { type: String, alias: 'txHash' },
    anonymous: { type: Boolean, default: false },
    want_80g: { type: Boolean, alias: 'want80G', default: false },
    meta: { type: mongoose.Schema.Types.Mixed },
    status: { type: String, default: 'PENDING' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model('Donation', donationSchema);

