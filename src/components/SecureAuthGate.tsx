import React, { useState } from "react";
import { getCurrentUserRole, supabase } from "../lib/supabase";

interface SecureAuthGateProps {
  onAuthenticated: (params: {
    userId: string;
    email: string;
    role: "passenger" | "rider" | "seller" | "admin" | "super_admin";
  }) => void;
}

export const SecureAuthGate: React.FC<SecureAuthGateProps> = ({
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes("@") || password.length < 8) {
        throw new Error("Ilagay ang valid email at password (kahit 8 characters).");
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim() || "Ebyahetap User" },
          },
        });
        if (error) throw error;
        if (!data.session || !data.user) {
          setInfoMsg("I-check ang email mo para i-confirm ang account bago mag-login.");
          return;
        }

        const dbRole = (await getCurrentUserRole()) ?? "passenger";
        onAuthenticated({
          userId: data.user.id,
          email: data.user.email || cleanEmail,
          role: dbRole,
        });
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.session || !data.user) {
        throw new Error(error?.message || "Hindi nahanap ang valid session.");
      }

      const dbRole = await getCurrentUserRole();
      if (!dbRole) {
        await supabase.auth.signOut();
        throw new Error("Walang naka-assign na role sa profile mo.");
      }

      onAuthenticated({
        userId: data.user.id,
        email: data.user.email || cleanEmail,
        role: dbRole,
      });
    } catch (err: unknown) {
      await supabase.auth.signOut();
      setErrorMsg(err instanceof Error ? err.message : "Nabigo ang login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md space-y-3 rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-5 text-white"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-[#D4AF37]">
          {mode === "login" ? "Ebyahetap (E-TAP) Sign In" : "Gumawa ng Account"}
        </h2>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setErrorMsg("");
            setInfoMsg("");
          }}
          className="text-xs font-bold text-amber-300 underline"
        >
          {mode === "login" ? "Sign Up" : "Log In"}
        </button>
      </div>

      {mode === "signup" && (
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Buong Pangalan"
          className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
        />
      )}

      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
      />

      <input
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {infoMsg && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-200">
          {infoMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-[#F5D061] to-[#C89B2B] py-2.5 text-sm font-black text-[#060B1A] disabled:opacity-50"
      >
        {loading ? "Nagve-verify..." : mode === "login" ? "Mag-login" : "Mag-register"}
      </button>
    </form>
  );
};

export default SecureAuthGate;
