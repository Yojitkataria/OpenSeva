function generateHash() {
  const chars = 'abcdef0123456789';
  let hash = '0x';

  for (let i = 0; i < 8; i += 1) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }

  hash += '...';

  for (let i = 0; i < 4; i += 1) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }

  return hash;
}

const MIN_BLOCK = 1920000;
const MAX_BLOCK = 1930000;

function generateBlockNumber() {
  return Math.floor(Math.random() * (MAX_BLOCK - MIN_BLOCK + 1)) + MIN_BLOCK;
}

module.exports = generateHash;
module.exports.generateBlockNumber = generateBlockNumber;

