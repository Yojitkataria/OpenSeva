import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';

const QUICK_ACTIONS = [
  {
    title: 'Donate',
    subtitle: 'Make a contribution',
    icon: '💙',
    to: '/donate'
  },
  {
    title: 'Receipts',
    subtitle: 'Access your certificates',
    icon: '📄',
    to: '/receipts'
  },
  {
    title: 'Impact Dashboard',
    subtitle: 'See transparent metrics',
    icon: '📊',
    to: '/impact'
  }
];

const WINGS = [
  { title: 'Education', subtitle: 'Scholarships & digital learning', icon: '🎓', slug: 'education' },
  { title: 'Health', subtitle: 'Primary & preventive care', icon: '🩺', slug: 'health' },
  { title: 'Women Empowerment', subtitle: 'Self-help groups & skilling', icon: '👩‍💼', slug: 'women' },
  { title: 'Environment', subtitle: 'Green drives & clean energy', icon: '🌱', slug: 'environment' },
  { title: 'Rural Sports', subtitle: 'Grassroots athlete support', icon: '🏏', slug: 'sports' },
  { title: "Martyrs' Families", subtitle: 'Support for the bravehearts', icon: '🎖', slug: 'martyrs' },
  { title: 'Disaster Relief', subtitle: 'Rapid response teams', icon: '🚨', slug: 'disaster' },
  { title: 'Animal Care', subtitle: 'Rescue & rehabilitation', icon: '🐾', slug: 'animal-care' }
];

const TRANSPARENCY_POINTS = [
  {
    title: 'Blockchain Anchored',
    description: 'Every donation gets an on-chain proof.',
    icon: '🔗'
  },
  {
    title: 'Instant Receipts',
    description: 'Download 80G-ready PDF anytime.',
    icon: '📄'
  },
  {
    title: 'Real Impact',
    description: 'Track cases, campaigns, and district-level outcomes.',
    icon: '📍'
  }
];

const formatDate = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function Home() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchLedger = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/ledger`);
        if (!isMounted) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.entries || [];
        setEntries(data.slice(0, 5));
      } catch (error) {
        if (isMounted) {
          setEntries([]);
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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-indigo-500 to-indigo-600 text-white">
        <div className="absolute inset-0 opacity-20 mix-blend-overlay">
          <div className="h-full w-full bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.3),transparent_55%)]" />
        </div>
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-20 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
            OpenSeva
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-xl text-indigo-100 sm:text-2xl">
            Transparent • Trackable • Impactful Giving
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="py-16">
        <div className="max-w-5xl mx-auto w-full">
          {/* Quick Actions */}
          <section className="mb-20">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 place-items-center">
              {QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.title}
                  to={action.to}
                  className="group w-full rounded-xl bg-white p-8 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <span className="text-5xl">{action.icon}</span>
                  <h3 className="mt-6 text-xl font-semibold text-slate-900">{action.title}</h3>
                  <p className="mt-3 text-sm text-slate-500">{action.subtitle}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Explore Seva Wings */}
          <section className="mb-20">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Explore Seva Wings</h2>
              <p className="mt-4 text-base text-slate-500">
                Diverse causes powered by OpenSeva. Choose a wing and follow its journey.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 place-items-center">
              {WINGS.map((wing) => (
                <Link
                  key={wing.slug}
                  to={`/wing/${wing.slug}`}
                  className="group w-full max-w-xs rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                >
                  <span className="text-4xl">{wing.icon}</span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{wing.title}</h3>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">{wing.subtitle}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Transparency Highlights */}
          <section className="mb-20">
            <div className="grid md:grid-cols-3 gap-6 place-items-center">
              {TRANSPARENCY_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <span className="text-4xl text-indigo-600">{point.icon}</span>
                  <h3 className="mt-6 text-xl font-semibold text-slate-900">{point.title}</h3>
                  <p className="mt-3 text-sm text-slate-500 leading-relaxed">{point.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Donations */}
          <section className="mb-20">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Recent Donations</h2>
              <p className="mt-3 text-base text-slate-500">
                Latest contributions synced directly from the OpenSeva ledger.
              </p>
            </div>

            <div className="w-full max-w-3xl mx-auto rounded-xl bg-white p-8 shadow-md">
            {loading && (
              <div className="space-y-6">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="h-5 w-1/3 rounded bg-slate-200" />
                    <div className="mt-3 h-4 w-1/4 rounded bg-slate-200" />
                    <div className="mt-2 h-3 w-1/5 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            )}

            {!loading && entries.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-500">
                No donations recorded yet.
              </div>
            )}

            {!loading && entries.length > 0 && (
              <div className="space-y-6">
                {entries.map((entry) => (
                  <div
                    key={entry._id ?? entry.txId}
                    className="flex items-start justify-between border-b border-slate-100 pb-6 last:border-0 last:pb-0"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-lg font-semibold text-slate-900">
                        {entry.anonymous ? 'Anonymous' : entry.donorName || '—'}
                      </div>
                      <div className="mt-2 text-sm text-slate-600">
                        {entry.purpose || 'General Donation'}
                      </div>
                      <div className="mt-3 text-xs text-slate-400">
                        {formatDate(entry.timestamp)}
                      </div>
                    </div>
                    <div className="ml-6 flex-shrink-0 text-right">
                      <div className="text-xl font-bold text-emerald-600">
                        {formatAmount(entry.amount)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
          </section>

          {/* Footer CTA */}
          <section className="mb-20">
            <div className="max-w-3xl mx-auto text-center rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-600 p-12 text-white shadow-xl">
              <h2 className="text-3xl font-bold sm:text-4xl">Ready to make an impact?</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">
                Join thousands of donors making a difference with transparent, trackable giving.
              </p>
              <div className="mt-8">
                <Link
                  to="/donate"
                  className="inline-block rounded-full bg-white px-8 py-4 text-lg font-semibold text-indigo-600 shadow-xl transition hover:-translate-y-1 hover:bg-indigo-50 hover:shadow-2xl"
                >
                  Start Donating
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
