import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AuthGate, type SessionUser } from "../components/AuthGate";
import { SuperAdminDock } from "../components/SuperAdminDock";
import { GoldenEagleShell } from "../components/GoldenEagleShell";
import { ArcadeLauncher } from "../components/ArcadeLauncher";
import { KycPhotoGuard } from "../components/KycPhotoGuard";
import { supabase } from "../lib/supabase";

export const Route = createFileRoute("/")({
  component: IndexRoute,
});

function IndexRoute() {
  const [activeTab, setActiveTab] = useState<"hub" | "game">("hub");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (!session?.user) {
        setUser(null);
        setCheckingSession(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (!profile?.role) {
        await supabase.auth.signOut();
        setUser(null);
        setCheckingSession(false);
        return;
      }

      setUser({
        userId: session.user.id,
        email: session.user.email ?? "",
        role: profile.role as SessionUser["role"],
      });
      setCheckingSession(false);
    }

    void loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
        setActiveTab("hub");
        return;
      }
      void loadSession();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const isAuthenticated = Boolean(user?.userId);
  const isSuperAdmin =
    isAuthenticated && (user?.role === "super_admin" || user?.role === "admin");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setActiveTab("hub");
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060B1A] text-sm font-bold text-[#D4AF37]">
        Vine-verify ang session...
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#060B1A] text-white select-none">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0A1329_0%,#060B1A_60%,#040712_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />
      </div>

      <header className="relative z-10 border-b border-[#D4AF37]/20 bg-[#070D1F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-512.png"
              alt="Ebyahetap (E-TAP)"
              className="h-9 w-9 rounded-xl border border-[#D4AF37]/50 object-cover shadow-md"
            />
            <div>
              <h1 className="text-sm font-black tracking-wide text-[#D4AF37] sm:text-base">
                Ebyahetap (E-TAP)
              </h1>
              <p className="text-[11px] text-slate-400">
                Logistics • Marketplace • Arcade
              </p>
            </div>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <nav className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/25 bg-[#0C152E] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("hub")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    activeTab === "hub"
                      ? "bg-[#D4AF37] text-[#060B1A]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  4-Page Hub
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("game")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    activeTab === "game"
                      ? "bg-[#D4AF37] text-[#060B1A]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Arcade
                </button>
              </nav>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg border border-white/15 bg-[#0C152E] px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:border-[#D4AF37]/50 hover:text-white"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-3 py-4 sm:px-4">
        {!isAuthenticated ? (
          <AuthGate
            onAuthenticated={(sessionUser) => {
              setUser(sessionUser);
              setActiveTab("hub");
            }}
          />
        ) : (
          <div className="space-y-4">
            {isSuperAdmin && (
              <SuperAdminDock onOpenWalletTab={() => setActiveTab("hub")} />
            )}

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
                <ArcadeLauncher creditBalance={0} logoUrl="/icon-512.png" />
              </div>
            ) : (
              <GoldenEagleShell
                user={user}
                isGuest={false}
                logoUrl="/icon-512.png"
                onOpenArcade={() => setActiveTab("game")}
                onLogout={() => void handleLogout()}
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
