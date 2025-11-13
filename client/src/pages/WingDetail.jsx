import { Link, useParams } from 'react-router-dom';

const DESCRIPTIONS = {
  education:
    'Scholarships, digital classrooms, and mentorship programs helping students reach their potential.',
  health:
    'Primary healthcare, tele-medicine, and preventative campaigns bringing care closer to communities.',
  women:
    'Self-help groups, financial inclusion, and skilling initiatives empowering women-led households.',
  environment:
    'Afforestation, clean energy adoption, and sustainable waste management across districts.',
  sports:
    'Infrastructure, coaching, and nutrition support for grassroots athletes in rural India.',
  martyrs:
    'Holistic welfare programs for the families of brave soldiers who laid down their lives.',
  disaster:
    'Rapid response teams delivering essentials, rehabilitation, and resilience planning.',
  'animal-care':
    'Rescue shelters, veterinary camps, and adoption drives for vulnerable animals.'
};

const TITLES = {
  education: 'Education Wing',
  health: 'Health Wing',
  women: 'Women Empowerment',
  environment: 'Environment Wing',
  sports: 'Rural Sports',
  martyrs: 'Martyrs’ Families',
  disaster: 'Disaster Relief',
  'animal-care': 'Animal Care'
};

export default function WingDetail() {
  const { slug } = useParams();
  const normalized = slug?.toLowerCase();

  const title = TITLES[normalized] || 'Seva Wing';
  const description =
    DESCRIPTIONS[normalized] ||
    'Detailed stories, impact dashboards, and beneficiary updates will appear here.';

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">Seva Wing</span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{title}</h1>
          <p className="mt-3 text-sm text-slate-500">{description}</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            ← Back to Home
          </Link>
        </header>

        <section className="rounded-3xl bg-white p-6 text-sm text-slate-500 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
          <p>
            The OpenSeva team is currently mapping district-level partners, SDG alignments, and outcome
            metrics for this wing. As we onboard verified NGOs and local administrations, you’ll be able to
            browse ongoing cases, pledge monthly support, and receive real-time transparency reports here.
          </p>
        </section>
      </div>
    </div>
  );
}

