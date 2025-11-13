import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../hooks/useSettings';

const Toggle = ({ id, checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition ${
      checked ? 'bg-indigo-600' : 'bg-slate-200'
    }`}
    id={id}
  >
    <span className="sr-only">{label}</span>
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

const SectionCard = ({ title, subtitle, children }) => (
  <section className="rounded-3xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
    <header className="mb-4 space-y-1">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
    </header>
    <div className="space-y-5">{children}</div>
  </section>
);

const Row = ({ title, description, control }) => (
  <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 last:border-b-0 last:pb-0 md:flex-row md:items-center md:justify-between">
    <div className="space-y-1">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
    <div className="flex items-center gap-3">{control}</div>
  </div>
);

export default function Settings() {
  const { settings, setSetting } = useSettings();

  const monthlyAmount = useMemo(
    () => settings.autoMonthlyDonation?.amount ?? 500,
    [settings.autoMonthlyDonation?.amount]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-12 px-4">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
            <p className="text-sm text-slate-500">
              Manage preferences, auto-donations, and notifications.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-600">
                Auto-saved
              </span>
              <Link to="/" className="font-semibold text-indigo-600 hover:text-indigo-700">
                ← Back to Home
              </Link>
            </div>
          </div>
        </header>

        <SectionCard
          title="Payment Preferences"
          subtitle="Control how OpenSeva remembers your payment details."
        >
          <Row
            title="Save preferred payment mode"
            description="Keep your last used UPI/Card handy for faster checkouts."
            control={
              <Toggle
                id="payment-mode-toggle"
                label="Save payment mode"
                checked={Boolean(settings.savePaymentMode)}
                onChange={(value) => setSetting('savePaymentMode', value)}
              />
            }
          />
        </SectionCard>

        <SectionCard
          title="Auto Donation Rules"
          subtitle="Automate donations based on your daily activity."
        >
          <Row
            title="Round-up purchases to nearest ₹10"
            description="Donate the spare change from every purchase to OpenSeva."
            control={
              <Toggle
                id="round-up-toggle"
                label="Round-up donations"
                checked={Boolean(settings.roundUpEnabled)}
                onChange={(value) => setSetting('roundUpEnabled', value)}
              />
            }
          />

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800">
                  Monthly pledge for Education Wing
                </p>
                <p className="text-xs text-slate-500">
                  Automatically contribute a fixed amount every month.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm">
                  <span className="mr-2 text-slate-400">₹</span>
                  <input
                    type="number"
                    min={100}
                    step={50}
                    value={monthlyAmount}
                    onChange={(event) =>
                      setSetting('autoMonthlyDonation.amount', Number(event.target.value) || 0)
                    }
                    className="w-24 border-none bg-transparent text-sm font-semibold text-slate-800 focus:outline-none focus:ring-0"
                  />
                </div>
                <Toggle
                  id="monthly-pledge-toggle"
                  label="Enable monthly pledge"
                  checked={Boolean(settings.autoMonthlyDonation?.enabled)}
                  onChange={(value) => setSetting('autoMonthlyDonation.enabled', value)}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Alerts & Notifications"
          subtitle="Choose how you would like to stay updated."
        >
          <Row
            title="Receipts via Email/SMS"
            description="Get donation receipts straight to your inbox and phone."
            control={
              <Toggle
                id="alerts-receipt-toggle"
                label="Receipt notifications"
                checked={Boolean(settings.alerts?.receipt)}
                onChange={(value) => setSetting('alerts.receipt', value)}
              />
            }
          />
          <Row
            title="Case impact updates"
            description="Receive progress updates for causes you support."
            control={
              <Toggle
                id="alerts-case-toggle"
                label="Case updates"
                checked={Boolean(settings.alerts?.caseUpdates)}
                onChange={(value) => setSetting('alerts.caseUpdates', value)}
              />
            }
          />
        </SectionCard>
      </div>
    </div>
  );
}

