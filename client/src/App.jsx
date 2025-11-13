import { useState } from 'react';
import axios from 'axios';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import './index.css';
import CaseDetail from './pages/CaseDetail';
import FullLedger from './pages/FullLedger';
import ImpactDashboard from './pages/ImpactDashboard';
import Ledger from './pages/Ledger';
import Cases from './pages/Cases';
import ReceiptDetails from './pages/ReceiptDetails';
import Receipts from './pages/Receipts';
import Media from './pages/Media';
import Wallet from './pages/Wallet';
import Settings from './pages/Settings';
import Home from './pages/Home';
import WingDetail from './pages/WingDetail';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

function DonationHome() {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
    message: ''
  });
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState('');
  const [frequency, setFrequency] = useState('one-time');
  const [amountError, setAmountError] = useState('');
  const [minimumWarning, setMinimumWarning] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [want80G, setWant80G] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null);

  const MINIMUM_AMOUNT = 501;

  const handleChange = (e) =>
    setFormData((s) => ({ ...s, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    let amount = null;
    if (selectedAmount) {
      amount = parseFloat(selectedAmount);
      setAmountError('');
      setMinimumWarning('');
    } else if (customAmount.trim()) {
      const customAmountNum = parseFloat(customAmount);
      if (Number.isNaN(customAmountNum) || customAmountNum <= 0) {
        setAmountError('Please enter a valid amount.');
        setMinimumWarning('');
        return;
      }
      if (customAmountNum < MINIMUM_AMOUNT) {
        setAmountError('');
        setMinimumWarning(`Minimum donation is ₹${MINIMUM_AMOUNT}`);
        return;
      }
      amount = customAmountNum;
      setAmountError('');
      setMinimumWarning('');
    } else {
      setAmountError('Please select an amount or enter a custom amount.');
      setMinimumWarning('');
      return;
    }

    if (!paymentMethod) {
      setPaymentError('Please select a payment method.');
      return;
    }

    setAmountError('');
    setMinimumWarning('');
    setPaymentError('');
    setLoading(true);
    setResponseMsg(null);
    try {
      const payload = {
        donorName: formData.name,
        amount,
        frequency,
        purpose: 'General Donation',
        paymentMethod,
        anonymous,
        want80G,
        meta: {
          mobile: formData.mobile,
          address: formData.address,
          note: formData.message
        }
      };

      const res = await axios.post(`${API_BASE}/create-order`, payload, { timeout: 8000 });
      setResponseMsg({ type: 'success', text: '🎉 Donation submitted successfully!' });
      setFormData({ name: '', mobile: '', address: '', message: '' });
      setSelectedAmount(null);
      setCustomAmount('');
      setFrequency('one-time');
      setPaymentMethod(null);
      setWant80G(false);
      setAnonymous(false);
      setAmountError('');
      setMinimumWarning('');
      setPaymentError('');
      console.log('server response:', res.data);
    } catch (err) {
      console.error(err?.response ?? err);
      setResponseMsg({ type: 'error', text: '❌ Error submitting donation. Check console.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAmountButtonClick = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount('');
    setAmountError('');
    setMinimumWarning('');
  };

  const handleCustomAmountChange = (e) => {
    const { value } = e.target;
    setCustomAmount(value);

    if (value.trim()) {
      setSelectedAmount(null);
    }

    setAmountError('');

    if (value.trim()) {
      const customAmountNum = parseFloat(value);
      if (!Number.isNaN(customAmountNum) && customAmountNum > 0 && customAmountNum < MINIMUM_AMOUNT) {
        setMinimumWarning(`Minimum donation is ₹${MINIMUM_AMOUNT}`);
      } else {
        setMinimumWarning('');
      }
    } else {
      setMinimumWarning('');
    }
  };

  const handlePaymentMethodClick = (method) => {
    setPaymentMethod(method);
    setPaymentError('');
  };

  const toggleAnonymous = () => {
    setAnonymous(true);
    setWant80G(false);
  };

  const toggle80G = () => {
    setWant80G(true);
    setAnonymous(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <header className="mb-4 text-center">
          <h1 className="text-2xl font-extrabold text-blue-700">OpenSeva</h1>
          <p className="text-sm text-slate-500">Transparent • Trackable • Impactful</p>
          <div className="mt-2 text-xs">
            <Link to="/settings" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Manage Settings →
            </Link>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <input
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Your full name"
              className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Mobile</label>
            <input
              name="mobile"
              required
              value={formData.mobile}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Address</label>
            <input
              name="address"
              required
              value={formData.address}
              onChange={handleChange}
              placeholder="City / District / State"
              className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Message (optional)</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Say something about your donation..."
              rows="3"
              className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold">Donation Amount</label>
            <div className="mb-3 grid grid-cols-3 gap-2.5">
              {['501', '1100', '2100'].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleAmountButtonClick(amount)}
                  className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all duration-300 ease-in-out ${
                    selectedAmount === amount
                      ? 'scale-105 border-blue-600 bg-blue-600 text-white shadow-lg ring-2 ring-blue-200 ring-opacity-50'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md hover:scale-105 active:scale-95'
                  }`}
                >
                  ₹{amount}
                </button>
              ))}
            </div>

            <div>
              <input
                type="number"
                min={MINIMUM_AMOUNT}
                step="1"
                value={customAmount}
                onChange={handleCustomAmountChange}
                placeholder={`Or enter custom amount (min ₹${MINIMUM_AMOUNT})`}
                className={`w-full rounded-lg border-2 px-4 py-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 ${
                  customAmount.trim() && !selectedAmount
                    ? minimumWarning
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-blue-600 focus:border-blue-700'
                    : selectedAmount
                    ? 'border-gray-200'
                    : 'border-gray-200 focus:border-blue-600'
                }`}
              />
              {minimumWarning && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{minimumWarning}</p>
              )}
              {amountError && !minimumWarning && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{amountError}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="one-time">One-time</option>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          </div>

          <div className="mt-4 border-t pt-4">
            <div className="mb-4">
              <label className="mb-2 block text-xs font-semibold">Payment Method</label>
              <div className="grid grid-cols-2 gap-2.5">
                {['UPI', 'Card', 'NetBanking', 'Wallet'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => handlePaymentMethodClick(method)}
                    className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all duration-300 ease-in-out ${
                      paymentMethod === method
                        ? 'scale-105 border-blue-600 bg-blue-600 text-white shadow-lg ring-2 ring-blue-200 ring-opacity-50'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md hover:scale-105 active:scale-95'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
              {paymentError && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{paymentError}</p>
              )}
            </div>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={want80G}
                  onChange={(e) => {
                    if (e.target.checked) {
                      toggle80G();
                    } else {
                      setWant80G(false);
                    }
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">I want 80G receipt</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => {
                    if (e.target.checked) {
                      toggleAnonymous();
                    } else {
                      setAnonymous(false);
                    }
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Anonymous donation</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Processing...' : 'Donate Securely'}
          </button>
        </form>

        {responseMsg && (
          <div
            className={`mt-4 text-center font-medium ${
              responseMsg.type === 'success' ? 'text-green-700' : 'text-red-600'
            }`}
          >
            {responseMsg.text}
          </div>
        )}

        <footer className="mt-6 text-center text-xs text-slate-400">
          Payments simulated • Receipts & on-chain proof will be generated server-side
        </footer>
      </div>
    </div>
  );
}

function CaseDetailRoute() {
  const { id } = useParams();
  return <CaseDetail caseId={id || 'CASE-001'} />;
}

export default function App() {
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Home', icon: '🏠' },
    { to: '/cases', label: 'Seva Kendra', icon: '🛠' },
    { to: '/donate', label: 'CSR', icon: '💰' },
    { to: '/impact', label: 'SDG', icon: '📊' },
    { to: '/media', label: 'Media', icon: '📢' }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <div className="min-h-screen pb-24">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/donate" element={<DonationHome />} />
          <Route path="/case/:id" element={<CaseDetailRoute />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/receipts" element={<Receipts />} />
          <Route path="/receipt/:receiptId" element={<ReceiptDetails />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/ledger" element={<Ledger />} />
          <Route path="/ledger/full" element={<FullLedger />} />
          <Route path="/impact" element={<ImpactDashboard />} />
          <Route path="/media" element={<Media />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/wing/:slug" element={<WingDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white shadow-lg shadow-slate-900/5">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-3 text-xs font-semibold text-slate-500">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-1 rounded-xl px-2 py-1 transition ${
                isActive(item.to)
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-500 hover:text-indigo-500'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
