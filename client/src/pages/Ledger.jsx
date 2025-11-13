import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const shortenHash = (hash = '') => {
  if (!hash) return '—';
  if (hash.length <= 10) return hash;
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  })}`;

const formatTimestamp = (value) => {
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

const buildExplorerUrl = (txId) => `https://explorer.openseva/tx/${txId}`;

const LedgerCard = ({ entry }) => (
  <article className="rounded-xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
    <header className="flex items-center justify-between">
      <span className="font-mono text-xs font-semibold uppercase tracking-wide text-indigo-600">
        {shortenHash(entry.txId)}
      </span>
      <span className="text-sm font-semibold text-indigo-500">
        #{entry.blockNumber?.toLocaleString('en-IN') ?? '—'}
      </span>
    </header>

    <div className="mt-4 grid gap-4 text-sm text-slate-700 sm:grid-cols-2">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">Donor</p>
        <p className="mt-1 font-semibold text-slate-900">
          {entry.anonymous ? 'Anon' : entry.donorName || '—'}
        </p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">Amount</p>
        <p className="mt-1 font-semibold text-emerald-600">{formatAmount(entry.amount)}</p>
      </div>
      <div className="sm:col-span-2">
        <p className="text-xs uppercase tracking-wide text-slate-400">Purpose</p>
        <p className="mt-1 font-semibold text-slate-900">{entry.purpose || '—'}</p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">Timestamp</p>
        <p className="mt-1 font-semibold text-slate-900">{formatTimestamp(entry.timestamp)}</p>
      </div>
    </div>

    <footer className="mt-5 flex items-center justify-between text-xs font-semibold text-indigo-600">
      <span>Related ID: {entry.relatedId || '—'}</span>
      <a
        href={buildExplorerUrl(entry.txId)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-full border border-indigo-200 px-3 py-1.5 transition hover:border-indigo-400 hover:bg-indigo-50"
      >
        Verify On-Chain →
      </a>
    </footer>
  </article>
);

export default function Ledger() {
  const [entries, setEntries] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchLedger = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_BASE}/ledger`);
        if (!isMounted) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.entries || [];
        setEntries(data);
      } catch (err) {
        console.error('Failed to fetch ledger entries', err);
        if (isMounted) {
          setError('Unable to load ledger entries. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLedger();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredEntries = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return entries;

    return entries.filter((entry) => {
      const txMatch = entry.txId?.toLowerCase().includes(term);
      const donorMatch = entry.donorName?.toLowerCase().includes(term);
      const anonMatch = entry.anonymous && 'anon'.includes(term);
      const purposeMatch = entry.purpose?.toLowerCase().includes(term);
      return txMatch || donorMatch || anonMatch || purposeMatch;
    });
  }, [entries, query]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header className="space-y-2 text-center">
          <h1 className="text-3xl font-bold text-slate-900">On-Chain Ledger</h1>
          <p className="text-sm text-slate-500">
            Track every donation and wallet action anchored to the OpenSeva transparency ledger.
          </p>
        </header>

        <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-100">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Search Ledger
          </label>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
            <span className="text-lg text-indigo-500">🔍</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by tx hash, donor, or purpose..."
              className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none"
            />
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
            Loading ledger entries…
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-600 shadow-sm">
            {error}
          </div>
        )}

        {!loading && !error && filteredEntries.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
            No entries found for your search.
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => (
            <LedgerCard key={entry._id ?? entry.txId} entry={entry} />
          ))}
        </div>
      </div>
    </div>
  );
}

