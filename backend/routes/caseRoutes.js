const express = require('express');
const router = express.Router();
const Case = require('../models/Case');
const Donation = require('../models/donationModel');
const { randomUUID } = require('crypto');

// GET /api/cases - list cases
router.get('/', async (req, res) => {
  try {
    const cases = await Case.find({});
    res.json({ success: true, cases });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load cases' });
  }
});

// POST /api/cases/:caseId/donate - donate to specific case (simulated payment)
router.post('/:caseId/donate', async (req, res) => {
  try {
    const { caseId } = req.params;
    const { donorName, amount, anonymous, want80G, meta } = req.body;
    const theCase = await Case.findOne({ case_id: caseId });
    if (!theCase) return res.status(404).json({ error: 'Case not found' });

    // create donation (status PAID because simulated)
    const donation = await Donation.create({
      donation_id: `DN-${randomUUID()}`,
      donor_name: donorName || (anonymous ? 'Anonymous' : 'Unknown'),
      purpose_type: 'case',
      purpose_ref_id: caseId,
      amount,
      currency: 'INR',
      payment_method: meta?.paymentMethod || 'Simulated',
      receipt_id: `RI-${randomUUID()}`,
      onchain_hash: null,
      tx_hash: 'sim_' + Date.now(),
      anonymous: !!anonymous,
      want_80g: !!want80G,
      meta,
      status: 'PAID',
    });

    res.json({ success: true, donation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to donate to case' });
  }
});

module.exports = router;
