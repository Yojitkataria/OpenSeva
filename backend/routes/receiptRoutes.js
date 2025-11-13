const express = require('express');
const {
  generateReceipt,
  listReceipts,
  getReceipt,
  downloadReceipt
} = require('../controllers/receiptController');

const router = express.Router();

router.post('/generate', generateReceipt);
router.get('/', listReceipts);
router.get('/:receiptId/download', downloadReceipt);
router.get('/:receiptId', getReceipt);

module.exports = router;

