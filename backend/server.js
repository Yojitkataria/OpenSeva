const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const donationRoutes = require('./routes/donationRoutes');
const walletRoutes = require('./routes/walletRoutes');
const ledgerRoutes = require('./routes/ledgerRoutes');
const receiptRoutes = require('./routes/receiptRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const caseRoutes = require('./routes/caseRoutes');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'OpenSeva backend running successfully' });
});

app.use('/api/donations', donationRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api', paymentRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

