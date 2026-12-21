import React, { useEffect, useState } from "react";
import { getCurrentUserRole, supabase } from "../lib/supabase";
import SecureAuthGate from "./SecureAuthGate";

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const [status, setStatus] = useState<
    "loading" | "guest" | "denied" | "admin"
  >("loading");

  useEffect(() => {
    let active = true;

    const verify = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        setStatus("guest");
        return;
      }

      const role = await getCurrentUserRole();
      if (!active) return;

      setStatus(role === "admin" ? "admin" : "denied");
    };

    verify();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      verify();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm font-bold text-[#D4AF37]">
        Vine-verify ang admin access...
      </div>
    );
  }

  if (status === "guest") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <SecureAuthGate onAuthenticated={() => setStatus("loading")} />
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="mx-auto my-8 max-w-md rounded-2xl border border-rose-400/40 bg-[#0B132B] p-5 text-center text-white">
        <div className="text-sm font-black text-rose-300">Access Denied</div>
        <p className="mt-1 text-xs text-slate-300">
          Admin account lang ang may access sa panel na ito.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
