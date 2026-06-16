"use client";

import { useEffect, useState, useCallback } from "react";
import SettingsModal from "./SettingsModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type ConnState = "loading" | "online" | "offline";

interface SystemHealth {
  ready: boolean;
}

export default function NavStatus() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [conn, setConn] = useState<ConnState>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      const [h, cfg] = await Promise.all([
        fetch(`${API_URL}/health`).then(r => r.json()).catch(() => null),
        fetch(`${API_URL}/admin/config`).then(r => r.json()).catch(() => null),
      ]);
      if (h) {
        const dbReady = (h.chroma_collection_count ?? 0) > 0;
        const groqSet = cfg?.groq_api_key_set ?? false;
        setHealth({ ready: dbReady && groqSet });
        setConn("online");
      } else {
        setConn("offline");
      }
    } catch {
      setConn("offline");
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHealth();
    setRefreshing(false);
  }, [fetchHealth]);

  useEffect(() => {
    fetchHealth();
    const id = setInterval(fetchHealth, 30_000);
    return () => clearInterval(id);
  }, [fetchHealth]);

  return (
    <div className="flex items-center gap-1.5 flex-1 justify-center">
      {conn === "loading" && (
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
          <div className="w-3 h-3 border-2 border-slate-200 border-t-slate-400 rounded-full animate-spin" />
          <span>Connecting...</span>
        </div>
      )}

      {conn === "offline" && (
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-600 ring-1 ring-red-200">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          Backend Offline
        </div>
      )}

      {conn === "online" && health?.ready && (
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
          System Ready
        </div>
      )}

      {conn === "online" && !health?.ready && (
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 ring-1 ring-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          Setup Required
        </div>
      )}

      <button
        onClick={() => setSettingsOpen(true)}
        className="hidden sm:flex w-7 h-7 items-center justify-center text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
        title="Settings"
        aria-label="Open settings"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {conn !== "loading" && (
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="hidden sm:flex w-7 h-7 items-center justify-center text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded-lg transition-all disabled:opacity-40"
          title="Refresh status"
          aria-label="Refresh system status"
        >
          <svg className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => { setSettingsOpen(false); handleRefresh(); }}
      />
    </div>
  );
}
