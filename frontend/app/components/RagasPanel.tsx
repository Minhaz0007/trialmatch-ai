"use client";

import { useState } from "react";

interface RagasScore {
  context_precision: number;
  faithfulness: number;
  answer_relevance: number;
  overall_score: number;
}

const METRICS = [
  {
    key: "context_precision" as const,
    label: "Context Precision",
    tooltip: "How much of the retrieved trial criteria was relevant to this eligibility decision.",
  },
  {
    key: "faithfulness" as const,
    label: "Faithfulness",
    tooltip: "Whether the AI reasoning is grounded in the actual trial criteria without hallucination.",
  },
  {
    key: "answer_relevance" as const,
    label: "Answer Relevance",
    tooltip: "How directly the eligibility summary answers 'Does this patient meet the criteria?'",
  },
];

function getTier(pct: number): { label: string; color: string; fill: string } {
  if (pct >= 80) return { label: "Excellent", color: "text-emerald-700", fill: "progress-fill-emerald" };
  if (pct >= 60) return { label: "Good", color: "text-amber-700", fill: "progress-fill-amber" };
  return { label: "Low", color: "text-red-600", fill: "progress-fill-red" };
}

function MetricBar({ label, value, tooltip }: { label: string; value: number; tooltip: string }) {
  const [show, setShow] = useState(false);
  const pct = Math.round(value * 100);
  const tier = getTier(pct);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 relative">
          <span className="text-xs text-slate-500">{label}</span>
          <button
            onMouseEnter={() => setShow(true)}
            onMouseLeave={() => setShow(false)}
            onFocus={() => setShow(true)}
            onBlur={() => setShow(false)}
            className="w-3.5 h-3.5 rounded-full bg-slate-200 text-slate-500 text-[9px] flex items-center justify-center hover:bg-slate-300 transition-colors"
            aria-label={`Info about ${label}`}
          >?</button>
          {show && (
            <div className="absolute bottom-6 left-0 z-20 w-56 p-2.5 bg-slate-800 text-white text-xs rounded-lg shadow-xl leading-relaxed">
              {tooltip}
              <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-800 rotate-45" />
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-[10px] font-semibold ${tier.color}`}>{tier.label}</span>
          <span className={`text-xs font-bold tabular-nums ${tier.color}`}>{pct}%</span>
        </div>
      </div>
      <div className="progress-track">
        <div className={`transition-all duration-700 ${tier.fill}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function RagasPanel({ ragas }: { ragas: RagasScore | null }) {
  if (!ragas) {
    return (
      <div className="mt-3 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-400 italic">
        RAGAS evaluation unavailable for this match
      </div>
    );
  }

  const overallPct = Math.round(ragas.overall_score * 100);
  const overallTier = getTier(overallPct);

  return (
    <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2.5">
      <div className="flex items-center justify-between mb-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">RAGAS Eval</span>
          <span className="text-[10px] text-slate-400 font-normal">· retrieval quality</span>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ring-1 ${
          overallPct >= 80 ? "text-emerald-700 bg-emerald-50 ring-emerald-200"
          : overallPct >= 60 ? "text-amber-700 bg-amber-50 ring-amber-200"
          : "text-red-700 bg-red-50 ring-red-200"
        }`}>
          {overallTier.label} · {overallPct}%
        </span>
      </div>
      {METRICS.map((m) => (
        <MetricBar key={m.key} label={m.label} value={ragas[m.key]} tooltip={m.tooltip} />
      ))}
    </div>
  );
}
