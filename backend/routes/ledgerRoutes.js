const express = require('express');
const Ledger = require('../models/Ledger');

const router = express.Router();

router.get('/latest', async (req, res) => {
  try {
    const entries = await Ledger.find().sort({ timestamp: -1 }).limit(10);
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch latest ledger entries', error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const entries = await Ledger.find().sort({ timestamp: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch ledger entries', error: error.message });
  }
});

router.get('/all', async (req, res) => {
  try {
    const entries = await Ledger.find().sort({ timestamp: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch ledger entries', error: error.message });
  }
});

router.get('/search', async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ message: 'Query parameter q is required' });
  }

  const regex = new RegExp(q, 'i');

  try {
    const entries = await Ledger.find({
      $or: [
        { donorName: regex },
        { txId: regex },
        { purpose: regex },
        { relatedId: regex }
      ]
    }).sort({ timestamp: -1 });

    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Failed to search ledger entries', error: error.message });
  }
});

module.exports = router;

