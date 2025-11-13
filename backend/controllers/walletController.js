const Wallet = require('../models/walletModel');

const createOrGetWallet = async (req, res) => {
  try {
    const { userId } = req.params;
    let wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      wallet = new Wallet({ userId, balance: 0, transactions: [] });
      await wallet.save();
    }
    
    res.json(wallet);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const addFunds = async (req, res) => {
  try {
    const { userId, amount, reason } = req.body;
    
    let wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      wallet = new Wallet({ userId, balance: 0, transactions: [] });
    }
    
    wallet.balance += amount;
    wallet.transactions.push({
      txnType: "credit",
      amount,
      reason,
      timestamp: new Date()
    });
    
    await wallet.save();
    res.json(wallet);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const spendFunds = async (req, res) => {
  try {
    const { userId, amount, reason } = req.body;
    
    let wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      return res.status(404).json({ success: false, error: 'Wallet not found' });
    }
    
    if (wallet.balance < amount) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }
    
    wallet.balance -= amount;
    wallet.transactions.push({
      txnType: "debit",
      amount,
      reason,
      timestamp: new Date()
    });
    
    await wallet.save();
    res.json(wallet);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  createOrGetWallet,
  addFunds,
  spendFunds
};

