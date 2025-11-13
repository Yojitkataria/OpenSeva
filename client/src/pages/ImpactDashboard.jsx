import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const formatCurrency = (value) =>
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

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316'];

export default function ImpactDashboard() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadDonations = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_BASE}/donations`);
        if (!isMounted) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.donations || [];
        const sorted = data.sort(
          (a, b) => new Date(b.createdAt || b.updatedAt || b.timestamp) - new Date(a.createdAt || a.updatedAt || a.timestamp)
        );
        setDonations(sorted);
      } catch (err) {
        console.error('Failed to fetch donations', err);
        if (isMounted) {
          setError('Unable to load donations data. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDonations();

    return () => {
      isMounted = false;
    };
  }, []);

  const {
    totalAmount,
    totalDonations,
    totalDonors,
    purposeTotals,
    dailyTotals,
    recentDonations,
    topDonors
  } = useMemo(() => {
    if (!donations.length) {
      return {
        totalAmount: 0,
        totalDonations: 0,
        totalDonors: 0,
        purposeTotals: [],
        dailyTotals: [],
        recentDonations: [],
        topDonors: []
      };
    }

    const total = donations.reduce((sum, donation) => sum + (donation.amount || 0), 0);
    const donorsSet = new Set(
      donations
        .filter((donation) => !donation.anonymous && donation.donorName)
        .map((donation) => donation.donorName.trim())
    );

    const purposeMap = donations.reduce((acc, donation) => {
      const key = donation.purpose || 'General';
      acc[key] = (acc[key] || 0) + (donation.amount || 0);
      return acc;
    }, {});

    const purposeData = Object.entries(purposeMap).map(([name, value]) => ({ name, value }));

    const dateMap = donations.reduce((acc, donation) => {
      const date = new Date(donation.createdAt || donation.updatedAt || donation.timestamp);
      const key = Number.isNaN(date.getTime())
        ? 'Unknown'
        : date.toISOString().slice(0, 10);
      acc[key] = (acc[key] || 0) + (donation.amount || 0);
      return acc;
    }, {});

    const dailyData = Object.entries(dateMap)
      .map(([date, value]) => ({ date, value }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const recent = donations.slice(0, 5);

    const donorMap = donations.reduce((acc, donation) => {
      if (donation.anonymous || !donation.donorName) return acc;
      const key = donation.donorName.trim();
      acc[key] = (acc[key] || 0) + (donation.amount || 0);
      return acc;
    }, {});

    const top = Object.entries(donorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    return {
      totalAmount: total,
      totalDonations: donations.length,
      totalDonors: donorsSet.size,
      purposeTotals: purposeData,
      dailyTotals: dailyData,
      recentDonations: recent,
      topDonors: top
    };
  }, [donations]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100 py-12 px-4">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="rounded-3xl bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500 p-8 text-white shadow-xl">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Impact Dashboard</h1>
            <p className="text-sm text-indigo-100">
              Track donations, transparency, and outcomes across the OpenSeva ecosystem.
            </p>
            <Link
              to="/"
              className="inline-flex w-max items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              ← Back to Home
            </Link>
          </div>
        </header>

        {loading && (
          <div className="rounded-3xl bg-white p-8 text-center text-sm text-slate-500 shadow-lg">
            Loading impact metrics…
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-600 shadow-lg">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total Donations
                </p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{formatCurrency(totalAmount)}</p>
                <p className="mt-1 text-xs text-slate-500">Combined across all contributions</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total Transactions
                </p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{totalDonations}</p>
                <p className="mt-1 text-xs text-slate-500">Successful donation records</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total Donors
                </p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{totalDonors}</p>
                <p className="mt-1 text-xs text-slate-500">Unique donors requesting visibility</p>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Purpose-wise Allocation</h2>
                <p className="text-xs text-slate-500">Distribution of funds by donation purpose</p>
                <div className="mt-4 h-72">
                  {purposeTotals.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No data available yet.
                    </div>
                  ) : (
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={purposeTotals}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                        >
                          {purposeTotals.map((entry, index) => (
                            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Legend iconType="circle" layout="horizontal" verticalAlign="bottom" align="center" />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Donations Over Time</h2>
                <p className="text-xs text-slate-500">Cumulative inflows by day</p>
                <div className="mt-4 h-72">
                  {dailyTotals.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No daily activity recorded yet.
                    </div>
                  ) : (
                    <ResponsiveContainer>
                      <BarChart data={dailyTotals}>
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#6366F1" />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Top Donors</h2>
                <p className="text-xs text-slate-500">Recognizing non-anonymous supporters</p>
                <div className="mt-4 divide-y divide-slate-100">
                  {topDonors.length === 0 && (
                    <p className="py-4 text-sm text-slate-400">No eligible donor data yet.</p>
                  )}
                  {topDonors.map((donor, index) => (
                    <div key={donor.name} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-600">
                          {index + 1}
                        </span>
                        <span className="font-medium text-slate-800">{donor.name}</span>
                      </div>
                      <span className="font-semibold text-emerald-600">{formatCurrency(donor.value)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Recent Donations</h2>
                <p className="text-xs text-slate-500">Latest contributions across the platform</p>
                <div className="mt-4 space-y-3">
                  {recentDonations.length === 0 && (
                    <p className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-400">
                      No recent donations available.
                    </p>
                  )}
                  {recentDonations.map((donation) => (
                    <div
                      key={donation._id}
                      className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm shadow-slate-200/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">
                          {donation.anonymous ? 'Anonymous' : donation.donorName || '—'}
                        </span>
                        <span className="text-sm font-semibold text-emerald-600">
                          {formatCurrency(donation.amount)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{donation.purpose || 'General Donation'}</p>
                      <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-400">
                        {formatDate(donation.createdAt || donation.updatedAt || donation.timestamp)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

