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

const ROLE_LABELS: Record<
  Exclude<UserRole, "admin">,
  { title: string; hint: string }
> = {
  passenger: {
    title: "Passenger",
    hint: "Biyahe, Hatid Mart, at Pocket Wallet",
  },
  rider: {
    title: "Rider",
    hint: "May bond tier & 7-day biyahe bonus guide",
  },
  seller: {
    title: "Seller",
    hint: "₱0 activation fee • KYC required",
  },
};

export const AuthGate: React.FC<AuthGateProps> = ({
  logoUrl = "/icon-512.png",
  onAuthenticated,
  onGuestPreview,
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<Exclude<UserRole, "admin">>("passenger");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showAdminUnlock, setShowAdminUnlock] = useState(false);
  const [adminCode, setAdminCode] = useState("");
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

    if (mode === "login" && showAdminUnlock) {
      const expectedCode = import.meta.env.VITE_SUPER_ADMIN_CODE;
      if (!expectedCode || adminCode.trim() !== expectedCode) {
        setError(
          "Hindi beripikado ang Super Admin code. Naka-lock ang admin login.",
        );
        return;
      }
      setError("");
      onAuthenticated({
        name: "Super Admin",
        contact: contact.trim(),
        role: "admin",
      });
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
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-3 py-6">
      <div className="w-full space-y-5 rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#121D38] via-[#0B132B] to-[#060B1A] p-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
        <div className="flex flex-col items-center text-center">
          <img
            src={logoUrl}
            alt="E-Byahe Tap"
            className="h-16 w-16 rounded-2xl border-2 border-[#D4AF37]/70 object-cover shadow-lg"
          />
          <h1 className="mt-3 text-xl font-black tracking-wide text-[#D4AF37]">
            E-BYAHE TAP
          </h1>
          <p className="text-xs text-slate-300">
            Mag-sign in o gumawa ng bagong account bago pumasok sa Hub
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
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
              setShowAdminUnlock(false);
              setError("");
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
                placeholder="Hal. Juan Dela Cruz"
                className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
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
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          {mode === "register" ? (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">
                Piliin ang Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["passenger", "rider", "seller"] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRole(id)}
                    className={`rounded-xl border p-2 text-left transition ${
                      role === id
                        ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]"
                        : "border-white/10 bg-[#060B1A] text-slate-300"
                    }`}
                  >
                    <div className="text-xs font-extrabold">{ROLE_LABELS[id].title}</div>
                    <div className="mt-0.5 text-[10px] leading-tight text-slate-300">
                      {ROLE_LABELS[id].hint}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-[#D4AF37]/20 bg-[#060B1A]/80 px-3 py-2 text-[11px]">
              <span className="text-slate-300">Account Type</span>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as Exclude<UserRole, "admin">)
                }
                className="rounded-lg border border-[#D4AF37]/40 bg-[#121D38] px-2 py-1 font-bold text-[#D4AF37] outline-none"
              >
                <option value="passenger">Passenger</option>
                <option value="rider">Rider</option>
                <option value="seller">Seller</option>
              </select>
            </div>
          )}

          {mode === "login" && (
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#060B1A]/60 p-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowAdminUnlock((prev) => !prev);
                  setError("");
                }}
                className="text-[11px] font-bold text-amber-200/90 underline-offset-4 hover:underline"
              >
                {showAdminUnlock
                  ? "Isara ang Super Admin Access Code"
                  : "Super Admin Access (Protected)"}
              </button>
              {showAdminUnlock && (
                <input
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="Ilagay ang Super Admin access code"
                  className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#0B132B] px-3 py-2 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
              )}
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-rose-400/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 py-3 text-sm font-black text-[#060B1A] shadow-lg transition hover:brightness-105 active:scale-[0.99]"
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
            Preview as Guest (Admin panels hidden)
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthGate;
