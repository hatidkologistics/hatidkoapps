import React, { useState } from "react";

export type UserRole = "passenger" | "rider" | "seller" | "admin";

export interface SessionUser {
  name: string;
  contact: string;
  role: UserRole;
}

interface AuthGateProps {
  logoUrl?: string;
  onAuthenticated: (user: SessionUser) => void;
  onGuestPreview: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  logoUrl = "/icon-512.png",
  onAuthenticated,
  onGuestPreview,
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<UserRole>("passenger");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim() || !password.trim()) {
      setError("Ilagay ang mobile/email at password.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Ilagay ang buong pangalan para sa registration.");
      return;
    }
    setError("");
    onAuthenticated({
      name: mode === "register" ? name.trim() : "E-Byahe Member",
      contact: contact.trim(),
      role,
    });
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-8">
      <div className="w-full space-y-5 rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#121D38] to-[#0B132B] p-6 text-white shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <img
            src={logoUrl}
            alt="E-Byahe Tap"
            className="h-16 w-16 rounded-2xl border border-[#D4AF37]/60 object-cover shadow-lg"
          />
          <h1 className="mt-3 text-xl font-black tracking-wide text-[#D4AF37]">
            E-BYAHE TAP
          </h1>
          <p className="text-xs text-slate-300">
            Mag-sign in o gumawa ng bagong account bago pumasok sa Hub
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-[#D4AF37]/30 bg-[#080E1F] p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 text-xs font-extrabold transition ${
              mode === "login"
                ? "bg-[#D4AF37] text-[#0B132B]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg py-2 text-xs font-extrabold transition ${
              mode === "register"
                ? "bg-[#D4AF37] text-[#0B132B]"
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
                placeholder="Hal. Juan Dela Cruz"
                className="w-full rounded-xl border border-white/15 bg-[#080E1F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-300">
              Mobile Number o Email
            </label>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="09xx-xxx-xxxx o email@domain.com"
              className="w-full rounded-xl border border-white/15 bg-[#080E1F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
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
              className="w-full rounded-xl border border-white/15 bg-[#080E1F] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">
                Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["passenger", "Passenger"],
                    ["rider", "Rider"],
                    ["seller", "Seller"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRole(id)}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      role === id
                        ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]"
                        : "border-white/10 bg-[#080E1F] text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 py-3 text-sm font-black text-[#0B132B] shadow-lg transition hover:brightness-105 active:scale-[0.99]"
          >
            {mode === "login" ? "Continue to E-Byahe Tap" : "Create Account"}
          </button>
        </form>

        <div className="border-t border-white/10 pt-3 text-center">
          <button
            type="button"
            onClick={onGuestPreview}
            className="text-xs font-semibold text-amber-200/90 underline-offset-4 hover:underline"
          >
            Preview Market & Booking as Guest (Admin hidden)
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthGate;
