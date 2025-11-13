import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const shortenHash = (hash = '') => {
  if (hash.length <= 10) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  })}`;

const formatTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleString([], { hour: '2-digit', minute: '2-digit' });
};

const buildExplorerUrl = (txId) => `https://explorer.openseva/tx/${txId}`;

export default function FullLedger() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEntries = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_BASE}/ledger/all`);
        setEntries(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load full ledger', err);
        setError('Unable to load full ledger entries.');
      } finally {
        setLoading(false);
      }
    };

    loadEntries();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Full Transparency Ledger</h1>
          <p className="text-sm text-slate-500">
            Review the complete transaction history of the OpenSeva ledger.
          </p>
          <a
            href="/ledger"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            ← Back to latest entries
          </a>
        </header>

        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          {loading && (
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-500">
              Loading ledger entries…
            </div>
          )}

          {error && !loading && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-600">
              {error}
            </div>
          )}

          {!loading && !error && entries.length === 0 && (
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-500">
              No ledger entries available.
            </div>
          )}

          <div className="mt-4 max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <article
                key={entry._id ?? entry.txId}
                className="rounded-xl border border-slate-100 bg-white p-4 shadow-md shadow-slate-200/40"
              >
                <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Tx ID</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-800">
                      {shortenHash(entry.txId)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Donor</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{entry.donorName}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Amount</p>
                    <p className="mt-1 text-sm font-semibold text-emerald-600">{formatAmount(entry.amount)}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-1">
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Purpose</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{entry.purpose}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Block</p>
                    <p className="mt-1 text-sm font-semibold text-indigo-600">
                      #{entry.blockNumber?.toLocaleString('en-IN') ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">Time</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{formatTime(entry.timestamp)}</p>
                  </div>
                  <div className="flex items-end justify-start lg:justify-end">
                    <a
                      href={buildExplorerUrl(entry.txId)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:border-indigo-400 hover:bg-indigo-50"
                    >
                      Verify On-Chain →
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

