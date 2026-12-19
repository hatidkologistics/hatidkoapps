import React, { useMemo, useState } from "react";
import {
  money,
  sellerActivationRules,
  vehicleOnboardingTiers,
  type Vehicle,
} from "../lib/hatid-rules";
import type { SessionUser } from "./AuthGate";

type FourPageTab = "home" | "wallet" | "history" | "profile";
type HomeSubView = "overview" | "mart" | "ride" | "padala";

interface GoldenEagleShellProps {
  user: SessionUser | null;
  isGuest?: boolean;
  logoUrl?: string;
  onOpenArcade: () => void;
  onLogout: () => void;
  renderMart?: () => React.ReactNode;
  renderRide?: () => React.ReactNode;
  renderPadala?: () => React.ReactNode;
}

interface BonusCreditState {
  amount: number;
  daysLeft: number;
  usedAmount: number;
  activated: boolean;
}

interface PendingCashIn {
  id: string;
  amount: number;
  channel: "GCash" | "Maya QR" | "Bank";
  ref: string;
  status: "Pending Approval";
}

const SAMPLE_HISTORY = [
  {
    id: "ORD-9142",
    group: "Ngayong Araw (Today)",
    category: "ride" as const,
    title: "E-BYAHE Delivery - Order #9142",
    time: "10:45 AM",
    delta: -185,
    status: "Kumpleto",
  },
  {
    id: "TX-8821",
    group: "Ngayong Araw (Today)",
    category: "wallet" as const,
    title: "Cash In - Wallet Top-Up",
    time: "8:30 AM",
    delta: 1000,
    status: "Kumpleto",
  },
  {
    id: "MRT-8920",
    group: "Kahapon (Yesterday)",
    category: "ride" as const,
    title: "Hatid Mart - Order #8920",
    time: "6:15 PM",
    delta: -742,
    status: "Kumpleto",
  },
];

export const GoldenEagleShell: React.FC<GoldenEagleShellProps> = ({
  user,
  isGuest = false,
  logoUrl = "/icon-512.png",
  onOpenArcade,
  onLogout,
  renderMart,
  renderRide,
  renderPadala,
}) => {
  const [tab, setTab] = useState<FourPageTab>("home");
  const [subView, setSubView] = useState<HomeSubView>("overview");
  const [cashBalance] = useState(5240);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle>("Motorcycle");
  const [historyFilter, setHistoryFilter] = useState<"all" | "ride" | "wallet">("all");
  const [search, setSearch] = useState("");

  const [cashInChannel, setCashInChannel] = useState<"GCash" | "Maya QR" | "Bank">("GCash");
  const [cashInRef, setCashInRef] = useState("");
  const [cashInNotice, setCashInNotice] = useState("");
  const [pendingCashIns, setPendingCashIns] = useState<PendingCashIn[]>([]);

  const [bonusCredit, setBonusCredit] = useState<BonusCreditState>({
    amount: 5000,
    daysLeft: 7,
    usedAmount: 0,
    activated: false,
  });

  const bonusStatusNote = useMemo(() => {
    if (bonusCredit.daysLeft <= 0) return "Expired — tapos na ang 7-day biyahe bonus window.";
    if (!bonusCredit.activated) {
      return "Hindi pa nagagamit / naka-standby — tapusin ang KYC & activation bond para magamit sa biyahe.";
    }
    if (bonusCredit.usedAmount >= bonusCredit.amount) {
      return "Consumed — naubos na ang 7-day biyahe credit bonus.";
    }
    return `Ginagamit na — ${money(bonusCredit.amount - bonusCredit.usedAmount)} natitira (${bonusCredit.daysLeft}d left).`;
  }, [bonusCredit]);

  const filteredHistory = useMemo(() => {
    return SAMPLE_HISTORY.filter((item) => {
      const matchesTab = historyFilter === "all" || item.category === historyFilter;
      const matchesQuery =
        !search.trim() ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [historyFilter, search]);

  const submitCashInRequest = (amount = 500) => {
    const cleanRef = cashInRef.trim();
    if (cleanRef.length < 4) {
      setCashInNotice("Ilagay muna ang reference/receipt code (kahit 4+ chars).");
      return;
    }
    const req: PendingCashIn = {
      id: `CI-${Date.now().toString().slice(-4)}`,
      amount,
      channel: cashInChannel,
      ref: cleanRef,
      status: "Pending Approval",
    };
    setPendingCashIns((prev) => [req, ...prev]);
    setCashInRef("");
    setCashInNotice(
      `Naisumite ang ${money(amount)} Cash-In request (${req.id}). Hindi ito auto-credit; maghihintay ng approval.`,
    );
  };

  const tier = vehicleOnboardingTiers[selectedVehicle];

  return (
    <div className="mx-auto max-w-md space-y-4 pb-24 text-white">
      <div className="flex items-center justify-between rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img
            src={logoUrl}
            alt="E-Byahe Tap"
            className="h-10 w-10 shrink-0 rounded-xl border border-[#D4AF37]/70 object-cover"
          />
          <div>
            <div className="text-sm font-black tracking-wide text-[#D4AF37]">
              E-byahe Tap
            </div>
            <div className="text-[11px] text-slate-300">
              Your Everyday Biyahe Companion
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenArcade}
          className="shrink-0 whitespace-nowrap rounded-xl border border-[#D4AF37]/60 bg-[#142246] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#060B1A]"
        >
          Arcade
        </button>
      </div>

      {tab === "home" && (
        <div className="space-y-4">
          {subView !== "overview" ? (
            <div className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4">
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
                <span className="text-sm font-black uppercase text-[#D4AF37]">
                  {subView === "mart"
                    ? "Hatid Mart"
                    : subView === "ride"
                      ? "Sulit Biyahe"
                      : "Sulit Padala"}
                </span>
                <button
                  type="button"
                  onClick={() => setSubView("overview")}
                  className="rounded-lg border border-[#D4AF37]/40 px-2.5 py-1 text-xs font-bold text-[#D4AF37]"
                >
                  ← Home
                </button>
              </div>
              {subView === "mart" &&
                (renderMart ? (
                  renderMart()
                ) : (
                  <p className="text-xs text-slate-300">
                    I-mount ang `mart.tsx` view dito.
                  </p>
                ))}
              {subView === "ride" &&
                (renderRide ? (
                  renderRide()
                ) : (
                  <p className="text-xs text-slate-300">
                    I-mount ang `deliveries.tsx` / booking view dito.
                  </p>
                ))}
              {subView === "padala" &&
                (renderPadala ? (
                  renderPadala()
                ) : (
                  <p className="text-xs text-slate-300">
                    I-mount ang Padala booking view dito.
                  </p>
                ))}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
                <div className="text-base font-black text-white">
                  Magandang Araw, {isGuest ? "Guest" : user?.name || "Member"}!
                </div>
                <div className="text-xs text-slate-300">
                  Phase 9, Bagong Silang • North Caloocan
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#E6C767] via-[#D4AF37] to-[#B08A24] px-4 py-3 text-[#060B1A]">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase">
                      Pocket Wallet
                    </div>
                    <div className="text-lg font-black">{money(cashBalance)}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("wallet")}
                      className="rounded-lg bg-[#060B1A] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37]"
                    >
                      Cash In Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("wallet")}
                      className="rounded-lg border border-[#060B1A]/40 bg-white/80 px-2.5 py-1.5 text-xs font-extrabold text-[#060B1A]"
                    >
                      Transfer
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "ride" as const, title: "E-BYAHE", sub: "Bilis Padala & Delivery" },
                  { id: "mart" as const, title: "HATID MART", sub: "Order sa Tindahan" },
                  { id: "ride" as const, title: "CAR / TAXI", sub: "Biyahe at Sakay" },
                  { id: "padala" as const, title: "PARCEL", sub: "Cargo & Bulk Padala" },
                ].map((tile) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => setSubView(tile.id)}
                    className="rounded-2xl border border-[#D4AF37]/45 bg-[#0D1733] p-4 text-center transition hover:border-[#D4AF37]"
                  >
                    <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/60 bg-[#060B1A] text-xs font-black text-[#D4AF37]">
                      ET
                    </div>
                    <div className="text-sm font-black text-white">{tile.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-300">{tile.sub}</div>
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#0D1733] p-4">
                <div className="text-sm font-black text-[#D4AF37]">
                  PUMILI. MAG-TAP. ARANGKADA!
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Mabilis na Delivery at Biyahe, araw-araw. Bonus credit note:{" "}
                  <span className="font-semibold text-amber-200">{bonusStatusNote}</span>
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "wallet" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#D4AF37] bg-gradient-to-br from-[#F3DC8B] via-[#D4AF37] to-[#9E7819] p-5 text-[#060B1A] shadow-xl">
            <div className="text-[11px] font-extrabold uppercase">
              Wallet Card • Pocket Wallet
            </div>
            <div className="mt-1 text-3xl font-black">{money(cashBalance)}</div>
            <div className="mt-1 text-xs font-semibold">
              Available Cash Balance • 1% cancellation deduction applies to Customer & Seller
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-[#D4AF37]/35 bg-[#0B132B] p-4">
            <div className="text-xs font-black uppercase text-[#D4AF37]">
              Cash-In Request (Manual / Admin Approval)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["GCash", "Maya QR", "Bank"] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setCashInChannel(ch)}
                  className={`rounded-xl py-2 text-xs font-extrabold ${
                    cashInChannel === ch
                      ? "bg-[#D4AF37] text-[#060B1A]"
                      : "border border-[#D4AF37]/30 bg-[#0D1733] text-slate-200"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={cashInRef}
                onChange={(e) => setCashInRef(e.target.value)}
                placeholder="Reference / Receipt No."
                className="flex-1 rounded-xl border border-[#D4AF37]/35 bg-[#060B1A] px-3 py-2 text-xs text-white outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={() => submitCashInRequest(500)}
                className="rounded-xl bg-[#D4AF37] px-3.5 py-2 text-xs font-black text-[#060B1A]"
              >
                Submit ₱500
              </button>
            </div>
            {cashInNotice && (
              <p className="text-[11px] text-amber-200">{cashInNotice}</p>
            )}
            {pendingCashIns.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {pendingCashIns.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-amber-400/30 bg-[#060B1A] px-3 py-2 text-[11px]"
                  >
                    <div>
                      <span className="font-bold text-white">{item.id}</span> •{" "}
                      {item.channel} ({item.ref})
                    </div>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-bold text-amber-200">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#0B132B] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-[#D4AF37]">
                7-Day Biyahe Credit Bonus
              </span>
              <span className="rounded-full bg-[#D4AF37]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#D4AF37]">
                Non-withdrawable
              </span>
            </div>
            <div className="mt-2 text-lg font-black text-white">
              {money(Math.max(0, bonusCredit.amount - bonusCredit.usedAmount))}
            </div>
            <p className="mt-1 text-xs text-slate-300">{bonusStatusNote}</p>
            {!bonusCredit.activated && (
              <button
                type="button"
                onClick={() =>
                  setBonusCredit((prev) => ({ ...prev, activated: true }))
                }
                className="mt-3 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-black text-[#060B1A]"
              >
                Mark Bonus as In-Use (Biyahe Only)
              </button>
            )}
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-3 rounded-2xl border border-[#D4AF37]/35 bg-[#0B132B] p-4">
          <div className="text-center">
            <div className="text-base font-black tracking-wide text-[#D4AF37]">
              KASAYSAYAN
            </div>
            <div className="text-[11px] text-slate-400">HISTORY</div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#060B1A] p-1">
            {(
              [
                ["all", "Lahat"],
                ["ride", "Biyahe & Padala"],
                ["wallet", "Pitaka"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setHistoryFilter(id)}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  historyFilter === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hanapin ang transaksyon..."
            className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] px-3 py-2 text-xs text-white outline-none focus:border-[#D4AF37]"
          />

          <div className="space-y-2">
            {filteredHistory.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1733] px-3 py-2.5"
              >
                <div>
                  <div className="text-xs font-bold text-white">{tx.title}</div>
                  <div className="text-[10px] text-slate-400">
                    {tx.group} • {tx.time}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-xs font-black ${
                      tx.delta >= 0 ? "text-emerald-300" : "text-[#D4AF37]"
                    }`}
                  >
                    {tx.delta >= 0
                      ? `+${money(tx.delta)}`
                      : `-${money(Math.abs(tx.delta))}`}
                  </div>
                  <div className="text-[10px] text-slate-400">{tx.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "profile" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#0B132B] p-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#142246] text-lg font-black text-[#D4AF37]">
              {(user?.name || "EB").slice(0, 2).toUpperCase()}
            </div>
            <div className="mt-2 text-base font-black text-white">
              {isGuest ? "Guest Preview" : user?.name || "E-Byahe Member"}
            </div>
            <div className="text-xs text-amber-200/90">
              Role: {(user?.role || "guest").toUpperCase()} • KYC Anti-Tamper Ready
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            <div className="text-xs font-black uppercase text-[#D4AF37]">
              Rider Bond & 7-Day Credit Bonus
            </div>
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value as Vehicle)}
              className="w-full rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-2 text-xs font-bold text-white"
            >
              {(Object.keys(vehicleOnboardingTiers) as Vehicle[]).map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#0D1733] p-2.5">
                <div className="text-[10px] text-slate-400">Activation Bond</div>
                <div className="font-black text-[#D4AF37]">{money(tier.bondFee)}</div>
              </div>
              <div className="rounded-xl bg-[#0D1733] p-2.5">
                <div className="text-[10px] text-slate-400">7-Day Bonus</div>
                <div className="font-black text-emerald-300">
                  {money(tier.creditBonus)}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-300">
              Seller Activation: {sellerActivationRules.note}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-xl border border-rose-400/40 bg-rose-950/50 py-3 text-xs font-extrabold text-rose-200"
          >
            Mag-log Out
          </button>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D4AF37]/35 bg-[#060B1A]/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {(
            [
              ["home", "Home"],
              ["wallet", "Wallet"],
              ["history", "History"],
              ["profile", "Profile"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-3 text-xs font-extrabold transition ${
                tab === id
                  ? "bg-[#D4AF37] text-[#060B1A]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default GoldenEagleShell;
