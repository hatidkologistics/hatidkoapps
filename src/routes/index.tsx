import React, { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AuthGate, type SessionUser } from "../components/AuthGate";
import { SuperAdminDock } from "../components/SuperAdminDock";
import { GoldenEagleShell } from "../components/GoldenEagleShell";
import { ArcadeLauncher } from "../components/ArcadeLauncher";
import { KycPhotoGuard } from "../components/KycPhotoGuard";

export const Route = createFileRoute("/")({
  component: IndexRoute,
});

function IndexRoute() {
  const [activeTab, setActiveTab] = useState<"hub" | "game">("hub");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  const showApp = Boolean(user || isGuest);
  const isSuperAdmin = !isGuest && user?.role === "admin";

  const handleLogout = () => {
    setUser(null);
    setIsGuest(false);
    setActiveTab("hub");
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#060B1A] text-white select-none">
      {/* Clean Deep Navy + Subtle Gold Grid Background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0A1329_0%,#060B1A_60%,#040712_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #D4AF37 1px, transparent 1px), linear-gradient(to bottom, #D4AF37 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Top Header */}
      <header className="relative z-10 border-b border-[#D4AF37]/20 bg-[#070D1F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-512.png"
              alt="E-Byahe Tap"
              className="h-9 w-9 rounded-xl border border-[#D4AF37]/50 object-cover shadow-md"
            />
            <div>
              <h1 className="text-sm font-black tracking-wide text-[#D4AF37] sm:text-base">
                E-BYAHE TAP
              </h1>
              <p className="text-[11px] text-slate-400">
                Logistics • Marketplace • Arcade
              </p>
            </div>
          </div>

          {showApp && (
            <div className="flex items-center gap-2">
              <nav className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/25 bg-[#0C152E] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("hub")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                    activeTab === "hub"
                      ? "bg-[#D4AF37] text-[#060B1A] shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  4-Page Hub
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("game")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                    activeTab === "game"
                      ? "bg-[#D4AF37] text-[#060B1A] shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Arcade
                </button>
              </nav>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-white/15 bg-[#0C152E] px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:border-[#D4AF37]/50 hover:text-white"
              >
                {user ? "Log Out" : "Sign In"}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-5xl px-3 py-4 sm:px-4">
        {!showApp ? (
          <AuthGate
            onAuthenticated={(u) => {
              setUser(u);
              setIsGuest(false);
              setActiveTab("hub");
            }}
            onGuestPreview={() => {
              setUser(null);
              setIsGuest(true);
              setActiveTab("hub");
            }}
          />
        ) : (
          <div className="space-y-4">
            {/* Auto-dock ONLY for verified Super Admin */}
            {isSuperAdmin && <SuperAdminDock />}

            {activeTab === "game" ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveTab("hub")}
                    className="rounded-xl border border-[#D4AF37]/45 bg-[#0C152E] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37]"
                  >
                    ← Back to 4-Page Hub
                  </button>
                </div>
                <ArcadeLauncher creditBalance={5240} logoUrl="/icon-512.png" />
              </div>
            ) : (
              <GoldenEagleShell
                user={user}
                isGuest={isGuest}
                logoUrl="/icon-512.png"
                onOpenArcade={() => setActiveTab("game")}
                onLogout={handleLogout}
                renderMart={() => <KycPhotoGuard roleLabel="Seller" />}
                renderRide={() => <KycPhotoGuard roleLabel="Rider" />}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
