import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const shortenHash = (hash) => {
  if (!hash) return '—';
  if (hash.length <= 10) {
    return hash;
  }
  return `${hash.slice(0, 6)}...${hash.slice(-3)}`;
};

export default function Receipts() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchReceipts = async () => {
      try {
        const res = await axios.get(`${API_BASE}/receipts`);
        if (!isMounted) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.receipts || [];
        setReceipts(data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch receipts', err);
        if (isMounted) {
          setError('Unable to load receipts at the moment. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReceipts();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleView = (receiptId) => {
    navigate(`/receipt/${receiptId}`);
  };

  const handleDownload = (receiptId) => {
    window.open(`${API_BASE}/receipts/${receiptId}/download`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header className="space-y-2 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Donation Receipts</h1>
          <p className="text-sm text-slate-500">
            Access your official OpenSeva receipts with on-chain proof and downloadable PDFs.
          </p>
        </header>

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
            Loading receipts…
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-600 shadow-sm">
            {error}
          </div>
        )}

        {!loading && !error && receipts.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
            No receipts to show yet. Complete a donation to generate your first receipt.
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {receipts.map((receipt) => (
            <article
              key={receipt._id ?? receipt.receiptId}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-md shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    {receipt.receiptId}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                    {formatAmount(receipt.amount)}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">Purpose</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {receipt.purpose || 'General Donation'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">Donor</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {receipt.anonymous ? 'Anonymous' : receipt.donorName || '—'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Date</p>
                    <p className="font-semibold text-slate-700">
                      {formatDate(receipt.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">
                      On-Chain Hash
                    </p>
                    <p className="font-mono text-xs font-semibold text-slate-700">
                      {shortenHash(receipt.onchainHash)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleView(receipt.receiptId)}
                  className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(receipt.receiptId)}
                  className="inline-flex flex-1 items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Download PDF
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

