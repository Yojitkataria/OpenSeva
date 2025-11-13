const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    case_id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    requested: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    verified_by: { type: String },
    impact: { type: String },
    status: { type: String, default: 'OPEN' },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Case', caseSchema);
