import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import EbyaheTapHub from "../components/EbyaheTapHub";

export const Route = createFileRoute("/")({
  component: IndexRoute,
});

function IndexRoute() {
  const [activeTab, setActiveTab] = useState<"hub" | "game">("hub");

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white select-none">
      {/* Layered Ambient Background (Smooth Casino/Arcade Depth) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.08),transparent_55%)]" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 font-black text-slate-950 shadow-lg shadow-amber-500/20">
              ET
            </span>
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-amber-300 sm:text-base">
                E-BYAHE TAP
              </h1>
              <p className="text-[11px] text-slate-400">
                Logistics • Marketplace • Smooth Arcade
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/90 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("hub")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                activeTab === "hub"
                  ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/25"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Tap Hub
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("game")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                activeTab === "game"
                  ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/25"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              Scatter Spin
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-5">
        <EbyaheTapHub mode={activeTab} onSwitchMode={setActiveTab} />
      </main>
    </div>
  );
}
