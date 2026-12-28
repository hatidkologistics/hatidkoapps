import React, { useEffect, useState } from "react";
import { getCurrentUserRole, supabase } from "./lib/supabase";
import SecureAuthGate from "./components/SecureAuthGate";
import { SuperAdminApprovalDock } from "./components/SuperAdminApprovalDock";

type AppRole = "passenger" | "rider" | "seller" | "admin" | "super_admin";

interface SessionUser {
  userId: string;
  email: string;
  role: AppRole;
}

export default function App() {
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let active = true;

    const syncSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setSessionUser(null);
        setBooting(false);
        return;
      }

      const role = ((await getCurrentUserRole()) as AppRole | null) ?? "passenger";
      if (!active) return;

      setSessionUser({
        userId: user.id,
        email: user.email || "",
        role,
      });
      setBooting(false);
    };

    void syncSession();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void syncSession();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSessionUser(null);
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060B1A] text-sm font-bold text-[#D4AF37]">
        Niloload ang Ebyahetap (E-TAP)...
      </div>
    );
  }

  if (!sessionUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060B1A] p-4">
        <SecureAuthGate
          onAuthenticated={(authUser) => setSessionUser(authUser as SessionUser)}
        />
      </div>
    );
  }

  const isAdmin =
    sessionUser.role === "admin" || sessionUser.role === "super_admin";

  return (
    <div className="min-h-screen space-y-4 bg-[#060B1A] p-4 text-white">
      <header className="flex items-center justify-between rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="/icon-512.png"
            alt="Ebyahetap (E-TAP)"
            className="h-10 w-10 rounded-xl border border-[#D4AF37]/50 object-cover"
          />
          <div>
            <div className="text-sm font-black text-[#D4AF37]">Ebyahetap (E-TAP)</div>
            <div className="text-[11px] text-slate-300">
              {sessionUser.email} • Role: {sessionUser.role}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-slate-200"
        >
          Logout
        </button>
      </header>

      {isAdmin && <SuperAdminApprovalDock />}

      <div className="rounded-2xl border border-white/10 bg-[#0B132B] p-4 text-xs text-slate-300">
        Handa na ang session at role guard. Minimum bets: ₱1 (Scatter Spin, Color Game) • ₱5 (Tong-its, Pusoy).
      </div>
    </div>
  );
}
