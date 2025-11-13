const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const RECEIPT_DIR = path.join(__dirname, '..', 'temp', 'receipts');

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;
}

async function ensureDirectory() {
  await fs.promises.mkdir(RECEIPT_DIR, { recursive: true });
}

function extractQRBuffer(qrDataUrl) {
  if (!qrDataUrl) {
    return null;
  }

  const [, base64] = qrDataUrl.split(',');
  if (!base64) {
    return null;
  }

  return Buffer.from(base64, 'base64');
}

async function generateReceiptPDF(receipt, qrDataUrl) {
  if (!receipt || !receipt.receiptId) {
    throw new Error('Receipt data with receiptId is required to generate PDF');
  }

  await ensureDirectory();

  const pdfPath = path.join(RECEIPT_DIR, `${receipt.receiptId}.pdf`);

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(pdfPath);

    doc.pipe(stream);

    doc.font('Helvetica-Bold').fontSize(22).fillColor('#1f2937');
    doc.text('OpenSeva — Official Donation Receipt');

    doc.moveDown(1);

    const startY = doc.y;
    const qrBuffer = extractQRBuffer(qrDataUrl);
    if (qrBuffer) {
      doc.image(qrBuffer, 380, startY - 10, { width: 120, align: 'right' });
    }

    doc.font('Helvetica').fontSize(12).fillColor('#1f2937');
    doc.text(`Receipt No: ${receipt.receiptId}`, { width: 320 });
    const createdAt =
      receipt.createdAt instanceof Date ? receipt.createdAt : new Date(receipt.createdAt || Date.now());
    doc.text(`Date: ${createdAt.toLocaleDateString()}`, { width: 320 });

    doc.moveDown(1);
    doc.text(`Donor Name: ${receipt.anonymous ? 'Anonymous' : receipt.donorName || 'N/A'}`, {
      width: 320
    });
    doc.text(`Amount: ${formatCurrency(receipt.amount)}`, { width: 320 });
    doc.text(`Purpose: ${receipt.purpose || 'General Donation'}`, { width: 320 });
    doc.text(`80G: ${receipt.want80G ? 'Yes' : 'No'}`, { width: 320 });

    doc.moveDown(1);
    doc.text(`On-Chain Proof: ${receipt.onchainHash || 'Pending'}`, {
      width: 460
    });

    doc.moveDown(4);
    doc
      .fontSize(10)
      .fillColor('#6b7280')
      .text('This is a system-generated receipt.', { align: 'center' });

    doc.end();

    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return pdfPath;
}

module.exports = generateReceiptPDF;

