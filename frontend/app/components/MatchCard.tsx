"use client";

import { useState } from "react";
import RagasPanel from "./RagasPanel";

interface CriterionResult {
  criterion: string;
  decision: "ELIGIBLE" | "EXCLUDED" | "UNCERTAIN";
  reasoning: string;
  criterion_type: "inclusion" | "exclusion";
}
interface EligibilityResult {
  nct_id: string;
  overall: "ELIGIBLE" | "EXCLUDED" | "UNCERTAIN";
  criteria_results: CriterionResult[];
  confidence: number;
  summary: string;
}
interface TrialCandidate {
  nct_id: string;
  title: string;
  phase: string | null;
  sponsor: string | null;
  conditions: string[];
  eligibility_criteria: string;
  locations: string[];
  similarity_score: number;
}
interface RagasScore {
  context_precision: number;
  faithfulness: number;
  answer_relevance: number;
  overall_score: number;
}
interface MatchResult {
  trial: TrialCandidate;
  eligibility: EligibilityResult;
  ragas: RagasScore | null;
  matched_at: string;
}

const VERDICT = {
  ELIGIBLE: {
    border: "border-l-emerald-500",
    headerBg: "bg-emerald-50",
    badge: "badge-eligible",
    rankBg: "bg-emerald-500 text-white",
    topBar: "bg-gradient-to-r from-emerald-400 to-emerald-600",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  EXCLUDED: {
    border: "border-l-red-500",
    headerBg: "bg-red-50",
    badge: "badge-excluded",
    rankBg: "bg-red-400 text-white",
    topBar: null,
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  },
  UNCERTAIN: {
    border: "border-l-amber-400",
    headerBg: "bg-amber-50",
    badge: "badge-uncertain",
    rankBg: "bg-amber-400 text-white",
    topBar: null,
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01" />
      </svg>
    ),
  },
};

const CRITERION_STYLE = {
  ELIGIBLE:  { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400" },
  EXCLUDED:  { bg: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-400" },
  UNCERTAIN: { bg: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-400" },
};

function CriterionRow({ c }: { c: CriterionResult }) {
  const style = CRITERION_STYLE[c.decision];
  return (
    <div className="flex gap-3 py-2.5 border-b border-slate-100 last:border-0">
      <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 h-fit mt-0.5 uppercase tracking-wide ${style.bg}`}>
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
        {c.decision}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-700 leading-relaxed">{c.criterion}</p>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{c.reasoning}</p>
      </div>
    </div>
  );
}

export default function MatchCard({ match, rank }: { match: MatchResult; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const { trial, eligibility, ragas } = match;
  const v = VERDICT[eligibility.overall];
  const confidencePct = Math.round(eligibility.confidence * 100);
  const similarityPct = Math.round(trial.similarity_score * 100);
  const inclusion = eligibility.criteria_results.filter(c => c.criterion_type === "inclusion");
  const exclusion = eligibility.criteria_results.filter(c => c.criterion_type === "exclusion");
  const metCount = eligibility.criteria_results.filter(c => c.decision === "ELIGIBLE").length;
  const failCount = eligibility.criteria_results.filter(c => c.decision === "EXCLUDED").length;
  const uncCount  = eligibility.criteria_results.filter(c => c.decision === "UNCERTAIN").length;

  const copyNctId = () => {
    navigator.clipboard.writeText(trial.nct_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm border-l-4 ${v.border} overflow-hidden animate-slide-up hover:shadow-md transition-shadow duration-200`}>

      {/* Top accent bar for eligible */}
      {v.topBar && <div className={`h-0.5 ${v.topBar}`} />}

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start gap-3">
          {/* Rank badge */}
          <span className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${v.rankBg}`}>
            {rank}
          </span>

          {/* Trial info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <a
                href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline font-mono"
              >
                {trial.nct_id}
              </a>
              <button
                onClick={copyNctId}
                className="text-slate-300 hover:text-slate-500 transition-colors"
                title="Copy NCT ID"
              >
                <svg className={`w-3.5 h-3.5 ${copied ? "text-emerald-500" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {copied
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  }
                </svg>
              </button>
              {trial.phase && <span className="badge-slate">{trial.phase}</span>}
            </div>
            <h3 className="text-sm font-semibold text-slate-800 leading-snug mb-1">
              {trial.title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {trial.sponsor && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {trial.sponsor}
                </p>
              )}
              {trial.conditions.length > 0 && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {trial.conditions.slice(0, 2).join(", ")}
                  {trial.conditions.length > 2 && ` +${trial.conditions.length - 2}`}
                </p>
              )}
            </div>
          </div>

          {/* Verdict badge */}
          <div className="shrink-0">
            <span className={`${v.badge} flex items-center gap-1.5`}>
              {v.icon}
              {eligibility.overall}
            </span>
          </div>
        </div>

        {/* Summary */}
        <p className="mt-3 text-sm text-slate-600 leading-relaxed pl-10">{eligibility.summary}</p>

        {/* Criteria count summary */}
        {eligibility.criteria_results.length > 0 && (
          <div className="mt-2 pl-10 flex items-center gap-3">
            {metCount > 0 && <span className="text-xs text-emerald-600 font-medium flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />{metCount} met</span>}
            {failCount > 0 && <span className="text-xs text-red-500 font-medium flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400" />{failCount} failed</span>}
            {uncCount > 0 && <span className="text-xs text-amber-600 font-medium flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />{uncCount} uncertain</span>}
          </div>
        )}

        {/* Metrics */}
        <div className="mt-4 pl-10 grid grid-cols-2 gap-x-6 gap-y-3 max-w-xs">
          <div>
            <div className="flex justify-between items-center mb-1">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">AI Confidence</p>
              <span className="text-xs font-bold text-slate-700">{confidencePct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill-blue transition-all duration-500" style={{ width: `${confidencePct}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Vector Match</p>
              <span className="text-xs font-bold text-slate-700">{similarityPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill-violet transition-all duration-500" style={{ width: `${similarityPct}%` }} />
            </div>
          </div>
        </div>

        {/* Locations */}
        {trial.locations.length > 0 && (
          <div className="mt-3 pl-10 flex flex-wrap gap-1.5">
            {trial.locations.slice(0, 3).map((loc, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                <svg className="w-2.5 h-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {loc}
              </span>
            ))}
            {trial.locations.length > 3 && (
              <span className="text-xs text-slate-400 self-center">+{trial.locations.length - 3} more</span>
            )}
          </div>
        )}

        {/* External link */}
        <div className="mt-3 pl-10">
          <a
            href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View on ClinicalTrials.gov
          </a>
        </div>

        {/* RAGAS panel */}
        <div className="pl-10">
          <RagasPanel ragas={ragas} />
        </div>
      </div>

      {/* Criteria toggle */}
      {eligibility.criteria_results.length > 0 && (
        <div className="border-t border-slate-100">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              {expanded ? "Hide" : "Show"} criteria breakdown
              <span className="text-slate-400 font-normal">
                ({inclusion.length} inclusion · {exclusion.length} exclusion)
              </span>
            </span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expanded && (
            <div className="px-5 pb-5 space-y-4 animate-fade-in">
              {inclusion.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Inclusion Criteria</span>
                    <div className="flex-1 h-px bg-emerald-100" />
                    <span className="text-[10px] text-slate-400">{inclusion.length} criteria</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-100 px-3 divide-y divide-slate-100">
                    {inclusion.map((c, i) => <CriterionRow key={i} c={c} />)}
                  </div>
                </div>
              )}
              {exclusion.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Exclusion Criteria</span>
                    <div className="flex-1 h-px bg-red-100" />
                    <span className="text-[10px] text-slate-400">{exclusion.length} criteria</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-100 px-3 divide-y divide-slate-100">
                    {exclusion.map((c, i) => <CriterionRow key={i} c={c} />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
