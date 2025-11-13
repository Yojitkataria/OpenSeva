const QRCode = require('qrcode');

async function generateQR(text) {
  if (!text) {
    throw new Error('QR text is required');
  }

  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    margin: 2
  });
}

module.exports = generateQR;

