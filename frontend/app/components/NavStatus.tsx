"use client";

import { useEffect, useState, useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type ConnectionState = "loading" | "online" | "offline";

interface HealthData {
  groq_key_set: boolean;
  chroma_collection_count: number;
}

export default function NavStatus() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [conn, setConn] = useState<ConnectionState>("loading");
  const [refreshing, setRefreshing] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      const [h, cfg] = await Promise.all([
        fetch(`${API_URL}/health`).then(r => r.json()).catch(() => null),
        fetch(`${API_URL}/admin/config`).then(r => r.json()).catch(() => null),
      ]);
      if (h) {
        setHealth({
          groq_key_set: cfg?.groq_api_key_set ?? false,
          chroma_collection_count: h.chroma_collection_count ?? 0,
        });
        setConn("online");
      } else {
        setConn("offline");
      }
    } catch {
      setConn("offline");
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchHealth();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchHealth();
    const id = setInterval(fetchHealth, 30_000);
    return () => clearInterval(id);
  }, [fetchHealth]);

  if (conn === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
          <div className="w-3 h-3 border-2 border-slate-200 border-t-slate-400 rounded-full animate-spin" />
          <span>Connecting to backend...</span>
        </div>
      </div>
    );
  }

  if (conn === "offline") {
    return (
      <div className="flex-1 flex items-center justify-center gap-2">
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-600 ring-1 ring-red-200">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          Backend Offline
        </div>
        <button
          onClick={handleRefresh}
          className="hidden sm:flex w-6 h-6 items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-all"
          title="Retry connection"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    );
  }

  const chunksOk = (health?.chroma_collection_count ?? 0) > 0;

  return (
    <div className="flex items-center gap-2 flex-1 justify-center">
      {/* Groq API key status */}
      <div className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
        health?.groq_key_set
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
          : "bg-red-50 text-red-600 ring-1 ring-red-200"
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full ${health?.groq_key_set ? "bg-emerald-500 animate-pulse-dot" : "bg-red-400"}`} />
        {health?.groq_key_set ? "Groq Active" : "Key Missing"}
      </div>

      {/* DB status */}
      <div className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
        chunksOk
          ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
          : "bg-amber-50 text-amber-600 ring-1 ring-amber-200"
      }`}>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7M4 7c0-2 1-3 3-3h10c2 0 3 1 3 3M4 7h16" />
        </svg>
        {chunksOk
          ? `${(health!.chroma_collection_count).toLocaleString()} chunks`
          : "DB Empty"}
      </div>

      {/* Refresh */}
      <button
        onClick={handleRefresh}
        disabled={refreshing}
        className="hidden sm:flex w-6 h-6 items-center justify-center text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded-md transition-all disabled:opacity-50"
        title="Refresh status"
      >
        <svg className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
  );
}
