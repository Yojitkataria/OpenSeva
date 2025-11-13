let cachedYear = null;
let sequence = 0;

function generateReceiptId() {
  const now = new Date();
  const year = now.getFullYear();

  if (cachedYear !== year) {
    cachedYear = year;
    sequence = 0;
  }

  sequence += 1;

  return `RI-${year}-${sequence.toString().padStart(6, '0')}`;
}

module.exports = generateReceiptId;

