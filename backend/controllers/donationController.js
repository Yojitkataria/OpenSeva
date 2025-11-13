const Donation = require('../models/donationModel');
const Ledger = require('../models/Ledger');
const generateHash = require('../utils/generateHash');
const { createReceipt } = require('./receiptController');

const createDonation = async (req, res) => {
  try {
    const donation = new Donation(req.body);
    const blockNumberGenerator = generateHash.generateBlockNumber;
    const txId = generateHash();

    donation.onchainHash = txId;
    await donation.save();

    const displayDonorName = donation.anonymous ? 'Anon' : donation.donorName || 'Unknown Donor';
    const purpose = donation.purpose || 'General Donation';

    const ledgerEntry = await Ledger.create({
      txId,
      amount: donation.amount,
      donorName: displayDonorName,
      purpose,
      blockNumber: typeof blockNumberGenerator === 'function' ? blockNumberGenerator() : 1920000,
      timestamp: new Date(),
      relatedId: donation._id.toString(),
      anonymous: Boolean(donation.anonymous)
    });

    const receipt = await createReceipt({
      donationId: donation._id.toString(),
      donorName: donation.donorName || 'Unknown Donor',
      amount: donation.amount,
      purpose,
      anonymous: donation.anonymous,
      want80G: donation.want80G,
      onchainHash: txId
    });

    res.json({ success: true, donation, ledgerEntry, receipt });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getDonations = async (req, res) => {
  try {
    const donations = await Donation.find();
    res.json(donations);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createDonation,
  getDonations
};
