import React, { useState } from "react";
import { supabase } from "../lib/supabase";

export type UserRole = "passenger" | "rider" | "seller" | "admin" | "super_admin";

export interface SessionUser {
  userId: string;
  email: string;
  role: UserRole;
}

interface AuthGateProps {
  logoUrl?: string;
  onAuthenticated: (user: SessionUser) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  logoUrl = "/icon-512.png",
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@") || password.length < 8) {
      setError("Ilagay ang valid email address at password (kahit 8 characters).");
      return;
    }
    if (mode === "register" && name.trim().length < 2) {
      setError("Ilagay ang buong pangalan para sa registration.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: name.trim() },
          },
        });
        if (signUpError) throw signUpError;

        if (!data.session || !data.user) {
          setMessage("Naipadala ang confirmation link. I-verify muna ang email bago mag-login.");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();

        onAuthenticated({
          userId: data.user.id,
          email: data.user.email ?? cleanEmail,
          role: (profile?.role as UserRole) ?? "passenger",
        });
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError || !data.session || !data.user) {
        throw new Error(signInError?.message || "Maling email o password.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile?.role) {
        await supabase.auth.signOut();
        throw new Error("Walang beripikadong profile role ang account na ito.");
      }

      onAuthenticated({
        userId: data.user.id,
        email: data.user.email ?? cleanEmail,
        role: profile.role as UserRole,
      });
    } catch (err) {
      await supabase.auth.signOut();
      setError(err instanceof Error ? err.message : "Nabigo ang authentication.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-3 py-6">
      <div className="w-full space-y-5 rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#121D38] via-[#0B132B] to-[#060B1A] p-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
        <div className="flex flex-col items-center text-center">
          <img
            src={logoUrl}
            alt="Ebyahetap (E-TAP)"
            className="h-16 w-16 rounded-2xl border-2 border-[#D4AF37]/70 object-cover shadow-lg"
          />
          <h1 className="mt-3 text-xl font-black tracking-wide text-[#D4AF37]">
            Ebyahetap (E-TAP)
          </h1>
          <p className="text-xs text-slate-300">
            Verified account lang ang pinapayagan sa Hub.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setMessage("");
            }}
            className={`rounded-lg py-2 text-xs font-extrabold transition ${
              mode === "login"
                ? "bg-[#D4AF37] text-[#060B1A]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
              setMessage("");
            }}
            className={`rounded-lg py-2 text-xs font-extrabold transition ${
              mode === "register"
                ? "bg-[#D4AF37] text-[#060B1A]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">
                Buong Pangalan
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Buong pangalan"
                required
                className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-300">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={8}
              required
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-400/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          {message && (
            <p className="rounded-lg border border-emerald-400/40 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-200">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 py-3 text-sm font-black text-[#060B1A] shadow-lg transition hover:brightness-105 disabled:opacity-50"
          >
            {busy
              ? "Nagve-verify..."
              : mode === "login"
                ? "Sign In to Ebyahetap"
                : "Create Verified Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthGate;
