"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import MatchCard from "../components/MatchCard";

interface MatchResult {
  trial: {
    nct_id: string; title: string; phase: string | null; sponsor: string | null;
    conditions: string[]; eligibility_criteria: string; locations: string[];
    similarity_score: number;
  };
  eligibility: {
    nct_id: string;
    overall: "ELIGIBLE" | "EXCLUDED" | "UNCERTAIN";
    criteria_results: Array<{
      criterion: string;
      decision: "ELIGIBLE" | "EXCLUDED" | "UNCERTAIN";
      reasoning: string;
      criterion_type: "inclusion" | "exclusion";
    }>;
    confidence: number;
    summary: string;
  };
  ragas: {
    context_precision: number;
    faithfulness: number;
    answer_relevance: number;
    overall_score: number;
  } | null;
  matched_at: string;
}

interface MatchResponse {
  patient_id: string;
  matches: MatchResult[];
  total_trials_searched: number;
  processing_time_seconds: number;
  trace_id: string;
}

type SortKey = "confidence" | "similarity" | "phase" | "sponsor";
type VerdictFilter = "all" | "ELIGIBLE" | "UNCERTAIN" | "EXCLUDED";

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<MatchResponse | null>(null);
  const [sort, setSort] = useState<SortKey>("confidence");
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("all");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("matchResults");
    if (!raw) { router.push("/"); return; }
    try { setData(JSON.parse(raw)); } catch { router.push("/"); }
  }, [router]);

  const availablePhases = useMemo(() => {
    if (!data) return [];
    const phaseSet = new Set(data.matches.map(m => m.trial.phase).filter(Boolean) as string[]);
    const phases = Array.from(phaseSet);
    return phases.sort();
  }, [data]);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading results...</p>
      </div>
    );
  }

  let matches = [...data.matches];
  if (verdictFilter !== "all") matches = matches.filter(m => m.eligibility.overall === verdictFilter);
  if (phaseFilter !== "all") matches = matches.filter(m => m.trial.phase === phaseFilter);
  matches.sort((a, b) => {
    if (sort === "confidence") return b.eligibility.confidence - a.eligibility.confidence;
    if (sort === "similarity") return b.trial.similarity_score - a.trial.similarity_score;
    if (sort === "phase")      return (a.trial.phase ?? "z").localeCompare(b.trial.phase ?? "z");
    if (sort === "sponsor")    return (a.trial.sponsor ?? "z").localeCompare(b.trial.sponsor ?? "z");
    return 0;
  });

  const eligible  = data.matches.filter(m => m.eligibility.overall === "ELIGIBLE").length;
  const uncertain = data.matches.filter(m => m.eligibility.overall === "UNCERTAIN").length;
  const excluded  = data.matches.filter(m => m.eligibility.overall === "EXCLUDED").length;
  const total = data.matches.length;
  const avgRagas = (() => {
    const scores = data.matches.map(m => m.ragas?.overall_score).filter((s): s is number => s != null);
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 100) : null;
  })();
  const topConfidence = Math.round(Math.max(...data.matches.map(m => m.eligibility.confidence)) * 100);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trialmatch-${data.patient_id}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(data.patient_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">

      {/* ── Header ── */}
      <div>
        <button
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-5 group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          New search
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Match Results</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs text-slate-500">Patient</span>
              <button
                onClick={handleCopyId}
                className="group inline-flex items-center gap-1 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md hover:bg-slate-200 transition-colors"
                title="Copy patient ID"
              >
                <code className="text-xs font-mono text-slate-700">{data.patient_id}</code>
                <svg className={`w-3 h-3 transition-colors ${copied ? "text-emerald-500" : "text-slate-400 group-hover:text-slate-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {copied
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  }
                </svg>
              </button>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500">{data.total_trials_searched} candidates searched</span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-500">{data.processing_time_seconds.toFixed(1)}s</span>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-slate-400 font-mono">trace: {data.trace_id.slice(0, 8)}</span>
            </div>
          </div>

          {/* Export button */}
          <button
            onClick={handleExport}
            className="btn-secondary text-xs gap-1.5 shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export JSON
          </button>
        </div>
      </div>

      {/* ── Visual summary bar ── */}
      {total > 0 && (
        <div className="card py-4 px-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Result Distribution</p>
            <span className="text-xs text-slate-400">{total} trials evaluated</span>
          </div>
          <div className="flex rounded-full overflow-hidden h-3 gap-0.5">
            {eligible > 0 && (
              <div
                className="bg-emerald-500 transition-all duration-700"
                style={{ width: `${(eligible / total) * 100}%` }}
                title={`${eligible} Eligible`}
              />
            )}
            {uncertain > 0 && (
              <div
                className="bg-amber-400 transition-all duration-700"
                style={{ width: `${(uncertain / total) * 100}%` }}
                title={`${uncertain} Uncertain`}
              />
            )}
            {excluded > 0 && (
              <div
                className="bg-red-400 transition-all duration-700"
                style={{ width: `${(excluded / total) * 100}%` }}
                title={`${excluded} Excluded`}
              />
            )}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />{eligible} Eligible</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" />{uncertain} Uncertain</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400" />{excluded} Excluded</span>
          </div>
        </div>
      )}

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { value: eligible, label: "Eligible", sub: "meets all criteria", track: "border-l-emerald-500", val: "text-emerald-600", bg: "bg-emerald-50" },
          { value: uncertain, label: "Uncertain", sub: "needs review", track: "border-l-amber-400", val: "text-amber-600", bg: "bg-amber-50" },
          { value: excluded, label: "Excluded", sub: "criteria not met", track: "border-l-red-500", val: "text-red-600", bg: "bg-red-50" },
          { value: avgRagas != null ? `${avgRagas}%` : "—", label: "Avg RAGAS", sub: "retrieval quality", track: "border-l-blue-500", val: "text-blue-600", bg: "bg-blue-50" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl border border-slate-200 border-l-4 ${s.track} shadow-sm px-4 py-3.5`}>
            <p className={`text-2xl font-extrabold tracking-tight animate-count-up ${s.val}`}>{s.value}</p>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">{s.label}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Top confidence notice */}
      {eligible > 0 && topConfidence >= 80 && (
        <div className="alert-success py-2.5">
          <svg className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-emerald-700 text-xs">
            <span className="font-semibold">{eligible} eligible trial{eligible !== 1 ? "s" : ""} found</span> — top confidence {topConfidence}%. Review the criteria breakdown for each match.
          </span>
        </div>
      )}

      {/* ── Controls ── */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Sort</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="text-sm border border-slate-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
              >
                <option value="confidence">Confidence</option>
                <option value="similarity">Similarity</option>
                <option value="phase">Phase</option>
                <option value="sponsor">Sponsor</option>
              </select>
            </div>

            {availablePhases.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-500">Phase</label>
                <select
                  value={phaseFilter}
                  onChange={(e) => setPhaseFilter(e.target.value)}
                  className="text-sm border border-slate-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
                >
                  <option value="all">All phases</option>
                  {availablePhases.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">{matches.length} of {data.matches.length} results</span>
            <div className="flex gap-1">
              {(["all", "ELIGIBLE", "UNCERTAIN", "EXCLUDED"] as VerdictFilter[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setVerdictFilter(v)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-lg border transition-all ${
                    verdictFilter === v
                      ? v === "all" ? "bg-slate-800 text-white border-slate-800"
                        : v === "ELIGIBLE" ? "bg-emerald-600 text-white border-emerald-600"
                        : v === "UNCERTAIN" ? "bg-amber-500 text-white border-amber-500"
                        : "bg-red-500 text-white border-red-500"
                      : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {v === "all" ? "All" : v === "ELIGIBLE" ? `✓ ${eligible}` : v === "UNCERTAIN" ? `? ${uncertain}` : `✗ ${excluded}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Match list ── */}
      {matches.length === 0 ? (
        <div className="card text-center py-16">
          <svg className="w-12 h-12 mx-auto mb-3 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-semibold text-slate-500 text-base">No matches with current filters</p>
          <p className="text-sm text-slate-400 mt-1">Try changing the verdict or phase filter.</p>
          <button
            onClick={() => { setVerdictFilter("all"); setPhaseFilter("all"); }}
            className="mt-4 btn-secondary text-sm"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m, i) => <MatchCard key={m.trial.nct_id} match={m} rank={i + 1} />)}
        </div>
      )}

      {/* Bottom actions */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button onClick={() => router.push("/")} className="btn-secondary text-sm gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          New search
        </button>
        <button onClick={handleExport} className="btn-secondary text-sm gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export results
        </button>
      </div>
    </div>
  );
}
