export default function Media() {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <h1 className="text-3xl font-bold text-slate-900">Media & Highlights</h1>
          <p className="mt-2 text-sm text-slate-500">
            Stories, press releases, and social impact highlights from the OpenSeva network.
          </p>
        </header>

        <section className="rounded-3xl bg-white p-6 text-sm text-slate-500 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
          <p>
            A curated feed of media mentions, SDG progress briefs, and campaign updates will appear
            here. Stay tuned as we expand OpenSeva&apos;s storytelling in the coming releases.
          </p>
        </section>
      </div>
    </div>
  );
}

