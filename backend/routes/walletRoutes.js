const express = require('express');
const Wallet = require('../models/Wallet');
const Ledger = require('../models/Ledger');
const generateHash = require('../utils/generateHash');

const router = express.Router();
const DEFAULT_USER_ID = 'USER-001';
const getBlockNumber = generateHash.generateBlockNumber;

const ensureWallet = async () => {
  let wallet = await Wallet.findOne({ userId: DEFAULT_USER_ID });

  if (!wallet) {
    wallet = await Wallet.create({});
  }

  return wallet;
};

router.get('/balance', async (req, res) => {
  try {
    const wallet = await ensureWallet();

    res.json({
      balance: wallet.balance,
      autoTopUpEnabled: wallet.autoTopUpEnabled,
      autoTopUpAmount: wallet.autoTopUpAmount
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch wallet balance', error: error.message });
  }
});

router.post('/add', async (req, res) => {
  try {
    const { amount } = req.body;

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number' });
    }

    const wallet = await ensureWallet();

    wallet.balance += amount;
    wallet.history.push({
      type: 'credit',
      amount,
      reason: 'Wallet Top-Up'
    });

    await wallet.save();

    const latestHistory = wallet.history[wallet.history.length - 1];

    await Ledger.create({
      txId: generateHash(),
      amount,
      donorName: DEFAULT_USER_ID,
      purpose: 'Wallet Top-Up',
      blockNumber: typeof getBlockNumber === 'function' ? getBlockNumber() : 1920000,
      timestamp: new Date(),
      relatedId: latestHistory?._id ? latestHistory._id.toString() : undefined,
      anonymous: false
    });

    res.json({ balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add funds', error: error.message });
  }
});

router.get('/history', async (req, res) => {
  try {
    const wallet = await ensureWallet();
    res.json(wallet.history);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch wallet history', error: error.message });
  }
});

router.post('/toggle-auto', async (req, res) => {
  try {
    const { enabled, amount } = req.body;

    if (enabled === undefined) {
      return res.status(400).json({ message: 'Enabled flag is required' });
    }

    if (enabled && (typeof amount !== 'number' || amount <= 0)) {
      return res.status(400).json({ message: 'Auto top-up amount must be a positive number when enabled' });
    }

    const wallet = await ensureWallet();

    wallet.autoTopUpEnabled = Boolean(enabled);

    if (typeof amount === 'number') {
      wallet.autoTopUpAmount = amount;
    } else if (!wallet.autoTopUpEnabled) {
      wallet.autoTopUpAmount = 0;
    }

    await wallet.save();

    res.json({
      autoTopUpEnabled: wallet.autoTopUpEnabled,
      autoTopUpAmount: wallet.autoTopUpAmount
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update auto top-up settings', error: error.message });
  }
});

module.exports = router;

