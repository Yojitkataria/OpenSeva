import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const AMOUNT_OPTIONS = [250, 500, 1000];

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const formatHistoryItem = (item) => {
  if (!item) return { prefix: '', label: '', timestamp: '' };

  const isCredit = item.type === 'credit';
  const prefix = `${isCredit ? '+' : '-'}${formatCurrency(item.amount)}`;
  const label = item.reason || (isCredit ? 'Wallet Credit' : 'Wallet Debit');

  const createdAt = item.createdAt ? new Date(item.createdAt) : null;
  const timestamp = createdAt
    ? createdAt.toLocaleString(undefined, {
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

  return { prefix, label, timestamp };
};

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [autoTopUpEnabled, setAutoTopUpEnabled] = useState(false);
  const [autoTopUpAmount, setAutoTopUpAmount] = useState(500);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null);

  const hasSelection = useMemo(
    () => selectedAmount !== null || (customAmount && Number(customAmount) > 0),
    [selectedAmount, customAmount]
  );

  const fetchWallet = async () => {
    try {
      const [balanceRes, historyRes] = await Promise.all([
        axios.get(`${API_BASE}/wallet/balance`),
        axios.get(`${API_BASE}/wallet/history`)
      ]);

      setBalance(balanceRes.data.balance ?? 0);
      setAutoTopUpEnabled(Boolean(balanceRes.data.autoTopUpEnabled));
      setAutoTopUpAmount(balanceRes.data.autoTopUpAmount ?? 0);
      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
    } catch (error) {
      console.error('Failed to load wallet data', error);
      setResponseMsg({
        type: 'error',
        text: 'Unable to load wallet data. Please try again.'
      });
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleAmountClick = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount('');
    setResponseMsg(null);
  };

  const handleCustomAmountChange = (event) => {
    setSelectedAmount(null);
    setCustomAmount(event.target.value);
    setResponseMsg(null);
  };

  const resolveAmount = () => {
    if (selectedAmount) return selectedAmount;
    const parsed = Number(customAmount);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  };

  const handleAddMoney = async () => {
    const amount = resolveAmount();

    if (!amount) {
      setResponseMsg({ type: 'error', text: 'Select or enter a valid amount.' });
      return;
    }

    setLoading(true);
    setResponseMsg(null);

    try {
      await axios.post(`${API_BASE}/wallet/add`, { amount });
      await fetchWallet();
      setSelectedAmount(null);
      setCustomAmount('');
      setResponseMsg({
        type: 'success',
        text: `Added ${formatCurrency(amount)} to your wallet.`
      });
    } catch (error) {
      console.error('Failed to add funds', error);
      setResponseMsg({
        type: 'error',
        text: 'Unable to add money right now. Please try again later.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutoTopUp = async (enabled) => {
    setLoading(true);
    setResponseMsg(null);

    try {
      const res = await axios.post(`${API_BASE}/wallet/toggle-auto`, {
        enabled,
        amount: 500
      });

      setAutoTopUpEnabled(Boolean(res.data.autoTopUpEnabled));
      setAutoTopUpAmount(res.data.autoTopUpAmount ?? 0);
      setResponseMsg({
        type: 'success',
        text: enabled
          ? 'Auto top-up enabled for ₹500.'
          : 'Auto top-up disabled.'
      });
    } catch (error) {
      console.error('Failed to update auto top-up', error);
      setResponseMsg({
        type: 'error',
        text: 'Unable to update auto top-up settings.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-slate-900">Wallet</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your OpenSeva wallet balance and top-up preferences.
          </p>
        </header>

        <section className="rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Current Balance</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-3xl font-semibold text-slate-900">
                  {formatCurrency(balance)}
                </span>
                <span className="text-lg">💳</span>
              </div>
            </div>
            <button
              className="rounded-full border border-slate-200 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500"
              type="button"
            >
              Wallet ID: USER-001
            </button>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Add Money
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {AMOUNT_OPTIONS.map((amount) => {
                  const isSelected = selectedAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => handleAmountClick(amount)}
                      className={`rounded-2xl border-2 py-4 text-sm font-semibold transition-all duration-200 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200/60 scale-105'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md hover:scale-105 active:scale-95'
                      }`}
                    >
                      {formatCurrency(amount)}
                    </button>
                  );
                })}
                <div className="col-span-3">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Custom amount
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
                    <span className="text-sm font-semibold text-slate-500">₹</span>
                    <input
                      type="number"
                      min="1"
                      value={customAmount}
                      onChange={handleCustomAmountChange}
                      placeholder="Enter custom amount"
                      className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Auto Top-Up
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="text-sm font-medium text-slate-600">Status:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleAutoTopUp(false)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                      !autoTopUpEnabled
                        ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600'
                    }`}
                    disabled={loading}
                  >
                    Off
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAutoTopUp(true)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                      autoTopUpEnabled
                        ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                        : 'border-slate-300 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600'
                    }`}
                    disabled={loading}
                  >
                    On
                  </button>
                </div>
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {autoTopUpEnabled ? 'Enabled' : 'Disabled'} — ₹
                  {(autoTopUpAmount || 500).toLocaleString('en-IN')}
                  /month
                </span>
              </div>
            </div>

            {responseMsg && (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
                  responseMsg.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-600'
                }`}
              >
                {responseMsg.text}
              </div>
            )}

            <button
              type="button"
              onClick={handleAddMoney}
              disabled={loading || !hasSelection}
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200/70 transition-all hover:bg-blue-700 hover:shadow-blue-300/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Processing…' : 'Add to Wallet →'}
            </button>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">History</h2>
          <p className="text-xs text-slate-500">Track your wallet activity.</p>
          <div className="mt-4 divide-y divide-slate-100">
            {history.length === 0 && (
              <p className="py-6 text-sm font-medium text-slate-400">
                No wallet transactions yet.
              </p>
            )}
            {history.map((item, idx) => {
              const { prefix, label, timestamp } = formatHistoryItem(item);
              return (
                <div key={`${item._id ?? idx}`} className="flex items-center justify-between py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{`${prefix} ${label}`}</p>
                    {timestamp && <p className="text-xs text-slate-400">{timestamp}</p>}
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase tracking-wide ${
                      item.type === 'credit' ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {item.type === 'credit' ? 'CREDIT' : 'DEBIT'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

