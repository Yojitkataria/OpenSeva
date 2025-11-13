import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const shortenHash = (hash) => {
  if (!hash) return '—';
  if (hash.length <= 12) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

export default function ReceiptDetails() {
  const { receiptId } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchReceipt = async () => {
      try {
        const res = await axios.get(`${API_BASE}/receipts/${receiptId}`);
        if (!isMounted) return;
        const data = res.data?.receipt ?? res.data;
        setReceipt(data);
        setError('');
      } catch (err) {
        console.error('Failed to fetch receipt', err);
        if (isMounted) {
          setError('Unable to load receipt details. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReceipt();
    return () => {
      isMounted = false;
    };
  }, [receiptId]);

  const handleDownload = () => {
    window.open(`${API_BASE}/receipts/${receiptId}/download`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6">
        <Link
          to="/receipts"
          className="self-start text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          ← Back to Receipts
        </Link>

        {loading && (
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-md">
            Loading receipt details…
          </div>
        )}

        {!loading && error && (
          <div className="w-full rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-600 shadow-md">
            {error}
          </div>
        )}

        {!loading && !error && receipt && (
          <article className="w-full space-y-8 rounded-3xl bg-white p-10 shadow-xl ring-1 ring-slate-100">
            <header className="space-y-2 text-center">
              <span className="font-mono text-xs font-semibold uppercase tracking-wide text-indigo-600">
                {receipt.receiptId}
              </span>
              <h1 className="text-3xl font-bold text-slate-900">Donation Receipt</h1>
              <p className="text-sm text-slate-500">
                Issued on {formatDateTime(receipt.createdAt)}
              </p>
            </header>

            <section className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Donor
                  </p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {receipt.anonymous ? 'Anonymous' : receipt.donorName || '—'}
                  </p>
                  {receipt.anonymous && (
                    <span className="mt-2 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      Anonymous Donation
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Amount
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-600">
                    {formatAmount(receipt.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Purpose
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {receipt.purpose || 'General Donation'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                    80G {receipt.want80G ? 'Requested' : 'Not Requested'}
                  </span>
                  <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                    On-Chain: {shortenHash(receipt.onchainHash)}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    QR Link
                  </p>
                  <a
                    href={receipt.qrUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    {receipt.qrUrl}
                  </a>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-4">
                {receipt.qrUrl ? (
                  <img
                    src={receipt.qrUrl}
                    alt="Receipt QR Code"
                    className="h-40 w-40 rounded-2xl border border-slate-200 object-contain shadow-inner"
                  />
                ) : (
                  <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-400">
                    QR code unavailable
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Download PDF
                </button>
                <a
                  href={receipt.qrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:border-indigo-400 hover:bg-indigo-50"
                >
                  Verify On-Chain
                </a>
              </div>
            </section>

            <footer className="text-center text-xs text-slate-400">
              This is a system-generated receipt. No physical signature required.
            </footer>
          </article>
        )}
      </div>
    </div>
  );
}

