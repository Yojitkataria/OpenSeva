import { Link } from 'react-router-dom';

const PLACEHOLDER_CASES = [
  {
    id: 'CASE-001',
    title: 'Rural Sports (Bihar)',
    summary: 'Supporting grassroots sports infrastructure and coaching.',
    status: 'Active'
  },
  {
    id: 'CASE-002',
    title: 'Health Wing – Maternal Care',
    summary: 'Providing prenatal and postnatal care kits in rural clinics.',
    status: 'Funding'
  },
  {
    id: 'CASE-003',
    title: 'Education Wing – Scholarships',
    summary: 'Scholarships for first-generation college students.',
    status: 'Completed'
  }
];

export default function Cases() {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header className="rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <h1 className="text-3xl font-bold text-slate-900">Seva Kendra</h1>
          <p className="mt-2 text-sm text-slate-500">
            Explore the initiatives OpenSeva is championing across India.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {PLACEHOLDER_CASES.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
                {item.status}
              </span>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-500">{item.summary}</p>
              <Link
                to={`/case/${item.id}`}
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View details →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

