const fs = require('fs');
const path = require('path');
const Receipt = require('../models/Receipt');
const generateReceiptId = require('../utils/generateReceiptId');
const generateQR = require('../utils/generateQR');
const generateReceiptPDF = require('../utils/generateReceiptPDF');

const RECEIPT_DIR = path.join(__dirname, '..', 'temp', 'receipts');

const buildQrTarget = (receiptId, onchainHash) => {
  if (onchainHash) {
    return `https://explorer.openseva/tx/${onchainHash}`;
  }
  return `https://openseva.org/receipts/${receiptId}`;
};

async function createReceipt(payload) {
  if (!payload || !payload.donationId) {
    throw new Error('Donation details are required to create a receipt');
  }

  const receiptId = generateReceiptId();
  const qrUrl = buildQrTarget(receiptId, payload.onchainHash);
  const qrDataUrl = await generateQR(qrUrl);

  const receiptRecord = await Receipt.create({
    receiptId,
    donationId: payload.donationId,
    donorName: payload.donorName,
    amount: payload.amount,
    purpose: payload.purpose,
    anonymous: Boolean(payload.anonymous),
    want80G: Boolean(payload.want80G),
    onchainHash: payload.onchainHash,
    qrUrl
  });

  await generateReceiptPDF(receiptRecord.toObject(), qrDataUrl);

  return receiptRecord;
}

const generateReceipt = async (req, res) => {
  try {
    const receipt = await createReceipt(req.body);
    res.json({ success: true, receipt });
  } catch (error) {
    res.status(400).json({ message: 'Failed to generate receipt', error: error.message });
  }
};

const listReceipts = async (req, res) => {
  try {
    const receipts = await Receipt.find().sort({ createdAt: -1 });
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch receipts', error: error.message });
  }
};

const getReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findOne({ receiptId: req.params.receiptId });
    if (!receipt) {
      return res.status(404).json({ message: 'Receipt not found' });
    }

    res.json(receipt);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch receipt', error: error.message });
  }
};

const downloadReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findOne({ receiptId: req.params.receiptId });
    if (!receipt) {
      return res.status(404).json({ message: 'Receipt not found' });
    }

    const pdfPath = path.join(RECEIPT_DIR, `${receipt.receiptId}.pdf`);

    if (!fs.existsSync(pdfPath)) {
      const qrDataUrl = await generateQR(receipt.qrUrl || buildQrTarget(receipt.receiptId, receipt.onchainHash));
      await generateReceiptPDF(receipt.toObject(), qrDataUrl);
    }

    res.download(pdfPath, `${receipt.receiptId}.pdf`, (err) => {
      if (err) {
        res.status(500).json({ message: 'Failed to download receipt', error: err.message });
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to download receipt', error: error.message });
  }
};

module.exports = {
  generateReceipt,
  listReceipts,
  getReceipt,
  downloadReceipt,
  createReceipt
};

