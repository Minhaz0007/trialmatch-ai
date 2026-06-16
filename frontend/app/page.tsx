import PatientForm from "./components/PatientForm";
import SeedPanel from "./components/SeedPanel";

const STACK = [
  {
    label: "LangGraph",
    desc: "Multi-agent orchestration",
    color: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-400",
  },
  {
    label: "Llama 3.3 70B",
    desc: "AI eligibility analysis",
    color: "bg-orange-50 text-orange-700 border-orange-200",
    dot: "bg-orange-400",
  },
  {
    label: "ChromaDB",
    desc: "Vector similarity search",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-400",
  },
  {
    label: "RAGAS",
    desc: "Result quality scoring",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-400",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Parse Profile",
    desc: "FHIR R4 bundle or manual input is parsed into a structured patient profile with conditions, medications, labs, and history.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Semantic Retrieval",
    desc: "Cosine similarity search across 300+ embedded eligibility criteria chunks, with automatic query broadening on empty results.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "AI Eligibility Check",
    desc: "Large language model evaluates each inclusion and exclusion criterion with structured output and confidence scoring.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "Quality Evaluation",
    desc: "Context precision, faithfulness, and answer relevance are scored for each match to surface the most reliable results.",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="animate-fade-in">
      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 hero-grid opacity-100 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(59,130,246,0.25),transparent)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_60%_at_85%_110%,rgba(99,102,241,0.12),transparent)] pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-24 text-center">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 text-blue-200 text-xs font-medium px-4 py-1.5 rounded-full mb-8 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
            Multi-Agent RAG · Open Source · Zero Cost
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] mb-6 tracking-tight text-balance">
            Match Patients to
            <br />
            <span className="gradient-text">Clinical Trials</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300/85 max-w-xl mx-auto mb-14 text-balance leading-relaxed">
            Enter a patient profile and instantly surface recruiting clinical trials ranked by AI eligibility analysis and semantic similarity.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
            {[
              { value: "300+", label: "Recruiting Trials" },
              { value: "~8s", label: "Match Time" },
              { value: "4-step", label: "AI Pipeline" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-white/6 border border-white/10 rounded-2xl py-5 px-3 backdrop-blur-sm hover:bg-white/10 transition-colors duration-200"
              >
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{s.value}</p>
                <p className="text-xs font-medium text-blue-200/80 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">

        {/* ── Trial Data ── */}
        <section>
          <div className="section-header">
            <span className="section-title">Trial Database</span>
            <div className="section-divider" />
            <span className="text-xs text-slate-400 shrink-0">One-time setup</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 max-w-2xl items-start">
            <SeedPanel />
            <div className="space-y-4">
              <div className="rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-50 to-indigo-50/60 p-5">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-blue-800 mb-1">Why seed the database?</p>
                    <p className="text-xs text-blue-700/80 leading-relaxed">
                      The vector database stores clinical trial eligibility criteria as embeddings. Upload a dataset from ClinicalTrials.gov to enable semantic matching against real recruiting studies.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Powered By</p>
                <div className="space-y-2">
                  {STACK.map((s) => (
                    <div key={s.label} className={`flex items-center gap-2 p-2 rounded-lg border ${s.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
                      <span className="text-xs font-semibold flex-1">{s.label}</span>
                      <span className="text-[10px] opacity-60">{s.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Patient Matching ── */}
        <section>
          <div className="section-header">
            <span className="section-title">Patient Matching</span>
            <div className="section-divider" />
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            {/* Form */}
            <div className="lg:col-span-3 card">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <svg className="w-4.5 h-4.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Patient Profile</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Enter manually or upload a FHIR R4 bundle</p>
                </div>
              </div>
              <PatientForm />
            </div>

            {/* Side info */}
            <div className="lg:col-span-2 space-y-4">
              {/* Sample patient */}
              <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 to-orange-50/60 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1 h-4 bg-amber-400 rounded-full" />
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">Sample Patient</p>
                </div>
                <div className="space-y-2.5 text-xs text-amber-800">
                  <div className="flex justify-between">
                    <span className="text-amber-600 font-medium">Age / Sex</span>
                    <span className="font-semibold">58 · Female</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-amber-600 font-medium shrink-0">Conditions</span>
                    <span className="font-semibold text-right">Type 2 diabetes, Hypertension</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-amber-600 font-medium shrink-0">Medications</span>
                    <span className="font-semibold text-right">metformin 1000mg, lisinopril 10mg</span>
                  </div>
                  <div className="pt-2 border-t border-amber-200/60 flex justify-between gap-2">
                    <span className="text-amber-600 font-medium shrink-0">Labs</span>
                    <span className="font-mono font-semibold text-right text-[11px]">HbA1c: 8.4 · eGFR: 62</span>
                  </div>
                </div>
              </div>

              {/* FHIR tip */}
              <div className="rounded-2xl border border-blue-200/60 bg-blue-50/60 p-4">
                <div className="flex items-start gap-2.5">
                  <svg className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-blue-800 mb-0.5">FHIR R4 Support</p>
                    <p className="text-xs text-blue-600/90 leading-relaxed">
                      Use the &quot;Upload FHIR Bundle&quot; tab to import a Synthea-generated patient bundle for automated parsing.
                    </p>
                  </div>
                </div>
              </div>

              {/* What you get */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Results Include</p>
                {[
                  { icon: "✓", label: "Eligibility verdict per trial", color: "text-emerald-600" },
                  { icon: "↗", label: "AI confidence & similarity scores", color: "text-blue-600" },
                  { icon: "⊞", label: "Criterion-by-criterion breakdown", color: "text-violet-600" },
                  { icon: "★", label: "Retrieval quality evaluation", color: "text-amber-500" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${item.color} w-4 shrink-0 text-center`}>{item.icon}</span>
                    <span className="text-xs text-slate-600">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section>
          <div className="section-header">
            <span className="section-title">How It Works</span>
            <div className="section-divider" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step, i) => (
              <div key={step.n} className="card-hover p-5 relative group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:shadow-blue-200 group-hover:shadow-md transition-shadow duration-200">
                    {step.icon}
                  </div>
                  <span className="text-xs font-bold text-slate-200 font-mono">{step.n}</span>
                </div>

                <p className="text-sm font-semibold text-slate-800 mb-1.5">{step.title}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>

                {i < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-4 h-4 bg-white border border-slate-200 rounded-full items-center justify-center shadow-sm">
                    <svg className="w-2.5 h-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-700">Orchestrated as a directed state graph</span> — each step runs as an independent agent node.
                The retrieval node automatically broadens its query when zero candidates are found.
                Eligibility checking uses <span className="font-semibold text-slate-700">structured output</span> with exponential backoff and model fallback to ensure reliable results.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
