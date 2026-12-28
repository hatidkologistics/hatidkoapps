import React, { useMemo, useState } from "react";
import {
  money,
  sellerActivationRules,
  vehicleOnboardingTiers,
  type Vehicle,
} from "../lib/hatid-rules";
import type { SessionUser } from "./AuthGate";
import { WalletAction } from "./wallet-action";
import { WalletRequestsPanel } from "./WalletRequestsPanel";
import { SuperAdminApprovalDock } from "./SuperAdminApprovalDock";
import { FreelancerIdCard, type FreelancerIdData } from "./FreelancerIdCard";
import {
  PrintableDocs,
  type BankStatementEntry,
  type PayslipRecord,
} from "./PrintableDocs";
import { supabase } from "../lib/supabase";

type FourPageTab = "home" | "wallet" | "history" | "profile";
type HomeSubView = "overview" | "mart" | "ride" | "padala" | "pasabay";
type WalletSubTab = "cashin" | "cashout" | "transfer";
type ProfileSubTab = "account" | "id" | "docs";

interface HistoryEntry {
  id: string;
  group: string;
  category: "ride" | "wallet";
  title: string;
  time: string;
  delta: number;
  status: string;
}

interface GoldenEagleShellProps {
  user: SessionUser | null;
  isGuest?: boolean;
  logoUrl?: string;
  creditBalance?: number;
  historyEntries?: HistoryEntry[];
  idData?: FreelancerIdData;
  payslip?: PayslipRecord;
  statementEntries?: BankStatementEntry[];
  onOpenArcade: () => void;
  onLogout: () => void;
  onRefreshWallet?: () => void;
  renderMart?: () => React.ReactNode;
  renderRide?: () => React.ReactNode;
  renderPadala?: () => React.ReactNode;
  renderPasabay?: () => React.ReactNode;
}

interface BonusCreditState {
  amount: number;
  daysLeft: number;
  usedAmount: number;
  activated: boolean;
}

const WALLET_CODE_REGEX = /^[A-Z0-9-]{4,32}$/;

export const GoldenEagleShell: React.FC<GoldenEagleShellProps> = ({
  user,
  isGuest = false,
  logoUrl = "/icon-512.png",
  creditBalance = 0,
  historyEntries = [],
  idData,
  payslip,
  statementEntries = [],
  onOpenArcade,
  onLogout,
  onRefreshWallet,
  renderMart,
  renderRide,
  renderPadala,
  renderPasabay,
}) => {
  const [tab, setTab] = useState<FourPageTab>("home");
  const [subView, setSubView] = useState<HomeSubView>("overview");
  const [walletSubTab, setWalletSubTab] = useState<WalletSubTab>("cashin");
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>("account");

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle>("Motorcycle");
  const [historyFilter, setHistoryFilter] = useState<"all" | "ride" | "wallet">("all");
  const [search, setSearch] = useState("");

  // User-to-User Transfer State (aligned with transfer_user_pitaka)
  const [transferRecipient, setTransferRecipient] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [transferRequestId, setTransferRequestId] = useState(() => crypto.randomUUID());
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferMsg, setTransferMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const [bonusCredit, setBonusCredit] = useState<BonusCreditState>({
    amount: 0,
    daysLeft: 7,
    usedAmount: 0,
    activated: false,
  });

  const displayName = isGuest
    ? "Guest"
    : user?.email?.split("@")[0] || "Ebyahetap Member";
  const displayRole = (user?.role || "passenger").toUpperCase();
  const isAdminOrSuperAdmin =
    user?.role === "admin" || user?.role === "super_admin";
  const isRiderOrAdmin = user?.role === "rider" || isAdminOrSuperAdmin;

  const resolvedIdData: FreelancerIdData = idData ?? {
    fullName: displayName,
    birthday: "—",
    address: "Phase 9, Bagong Silang, North Caloocan",
    emergencyContact: "Crispina Mediana",
    userId: user?.userId?.slice(0, 8).toUpperCase() || "USR-NEW",
    walletId: `ET-${user?.userId?.slice(0, 6).toUpperCase() || "WALLET"}`,
    logoUrl,
  };

  const resolvedPayslip: PayslipRecord = payslip ?? {
    cutoffLabel: "15th Cutoff",
    periodCovered: "Dec 2026",
    payDate: "—",
    employeeName: displayName,
    userId: resolvedIdData.userId,
    walletId: resolvedIdData.walletId,
    roleTitle: displayRole,
    grossEarnings: 0,
    commissionOrFees: 0,
    adjustmentsOrPenalties: 0,
    netPay: 0,
  };

  const bonusStatusNote = useMemo(() => {
    if (bonusCredit.amount <= 0) {
      return "Walang active na 7-day biyahe bonus sa account na ito.";
    }
    if (bonusCredit.daysLeft <= 0) {
      return "Expired — tapos na ang 7-day biyahe bonus window.";
    }
    if (!bonusCredit.activated) {
      return "Naka-standby — tapusin ang KYC & activation bond para magamit sa biyahe.";
    }
    if (bonusCredit.usedAmount >= bonusCredit.amount) {
      return "Consumed — naubos na ang 7-day biyahe credit bonus.";
    }
    return `Ginagamit na — ${money(bonusCredit.amount - bonusCredit.usedAmount)} natitira (${bonusCredit.daysLeft}d left).`;
  }, [bonusCredit]);

  const filteredHistory = useMemo(() => {
    return historyEntries.filter((item) => {
      const matchesTab = historyFilter === "all" || item.category === historyFilter;
      const matchesQuery =
        !search.trim() ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.group.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [historyEntries, historyFilter, search]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (transferBusy) return;
    setTransferMsg(null);

    const target = transferRecipient.trim().toUpperCase();
    const amt = Number(transferAmount);

    if (!target || !WALLET_CODE_REGEX.test(target)) {
      setTransferMsg({
        type: "err",
        text: "Ilagay ang valid na Wallet Code ng tatanggap (hal. ET-RIDER1).",
      });
      return;
    }
    if (target === resolvedIdData.walletId.toUpperCase()) {
      setTransferMsg({
        type: "err",
        text: "Hindi puwedeng mag-transfer sa sarili mong wallet.",
      });
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setTransferMsg({ type: "err", text: "Ilagay ang valid na amount." });
      return;
    }
    if (amt > creditBalance) {
      setTransferMsg({ type: "err", text: "Kulang ang available wallet balance." });
      return;
    }

    setTransferBusy(true);
    try {
      const { error } = await supabase.rpc("transfer_user_pitaka", {
        p_recipient_wallet_code: target,
        p_amount: amt,
        p_request: transferRequestId,
        p_notes: transferNote.trim().slice(0, 140) || "E-TAP User Transfer",
      });

      if (error) throw new Error(error.message);

      setTransferRequestId(crypto.randomUUID());
      setTransferMsg({
        type: "ok",
        text: `Naipadala na ang ${money(amt)} kay ${target}.`,
      });
      setTransferRecipient("");
      setTransferAmount("");
      setTransferNote("");
      onRefreshWallet?.();
    } catch (err) {
      setTransferMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Nabigo ang pag-transfer.",
      });
    } finally {
      setTransferBusy(false);
    }
  };

  const tier = vehicleOnboardingTiers[selectedVehicle];

  return (
    <div className="mx-auto max-w-md space-y-4 pb-24 text-white">
      {tab === "home" && (
        <div className="space-y-4">
          {subView !== "overview" ? (
            <div className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4">
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
                <span className="text-sm font-black uppercase text-[#D4AF37]">
                  {subView === "mart"
                    ? "E-TAP Mart"
                    : subView === "ride"
                      ? "Ebyahetap Biyahe"
                      : subView === "pasabay"
                        ? "Pasabay / Shared Route"
                        : "E-TAP Padala"}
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
                    Handa na ang slot para sa `mart.tsx` / Seller Storefront.
                  </p>
                ))}
              {subView === "ride" &&
                (renderRide ? (
                  renderRide()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Passenger / Rider booking view.
                  </p>
                ))}
              {subView === "padala" &&
                (renderPadala ? (
                  renderPadala()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Parcel / Bulk Padala booking view.
                  </p>
                ))}
              {subView === "pasabay" &&
                (renderPasabay ? (
                  renderPasabay()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Pasabay / Shared Route requests.
                  </p>
                ))}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-base font-black text-white">
                      Magandang Araw, {displayName}!
                    </div>
                    <div className="text-xs text-slate-300">
                      Role: {displayRole} • Ebyahetap (E-TAP)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenArcade}
                    className="shrink-0 rounded-xl border border-[#D4AF37]/60 bg-[#142246] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37]"
                  >
                    Arcade
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#E6C767] via-[#D4AF37] to-[#B08A24] px-4 py-3 text-[#060B1A]">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase">
                      Pocket Wallet
                    </div>
                    <div className="text-lg font-black">{money(creditBalance)}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("cashin");
                        setTab("wallet");
                      }}
                      className="rounded-lg bg-[#060B1A] px-2.5 py-1.5 text-[11px] font-extrabold text-[#D4AF37]"
                    >
                      Cash In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("cashout");
                        setTab("wallet");
                      }}
                      className="rounded-lg border border-[#060B1A]/30 bg-white/85 px-2.5 py-1.5 text-[11px] font-extrabold text-[#060B1A]"
                    >
                      Withdraw
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("transfer");
                        setTab("wallet");
                      }}
                      className="rounded-lg border border-[#060B1A]/30 bg-white/85 px-2.5 py-1.5 text-[11px] font-extrabold text-[#060B1A]"
                    >
                      Transfer
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "ride" as const, tag: "RIDE", title: "E-TAP BIYAHE", sub: "Passenger & Rider" },
                  { id: "mart" as const, tag: "MART", title: "E-TAP MART", sub: "Market & Sellers" },
                  { id: "padala" as const, tag: "SEND", title: "PARCEL / PADALA", sub: "Cargo & Delivery" },
                  { id: "pasabay" as const, tag: "POOL", title: "PASABAY", sub: "Shared Route Orders" },
                ].map((tile) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => setSubView(tile.id)}
                    className="rounded-2xl border border-[#D4AF37]/45 bg-[#0D1733] p-4 text-center transition hover:border-[#D4AF37]"
                  >
                    <div className="mx-auto mb-2 flex h-11 w-14 items-center justify-center rounded-xl border border-[#D4AF37]/60 bg-[#060B1A] text-[10px] font-black tracking-wider text-[#D4AF37]">
                      {tile.tag}
                    </div>
                    <div className="text-xs font-black text-white">{tile.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-300">{tile.sub}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === "wallet" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#D4AF37] bg-gradient-to-br from-[#F3DC8B] via-[#D4AF37] to-[#9E7819] p-5 text-[#060B1A] shadow-xl">
            <div className="text-[11px] font-extrabold uppercase">
              Pocket Wallet • Ebyahetap (E-TAP)
            </div>
            <div className="mt-1 text-3xl font-black">{money(creditBalance)}</div>
            <div className="mt-1 text-xs font-semibold">
              Available Cash Balance • Subject to Admin Verification
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1">
            {(
              [
                ["cashin", "Cash In"],
                ["cashout", "Cash Out"],
                ["transfer", "Transfer"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setWalletSubTab(id);
                  setTransferMsg(null);
                }}
                className={`rounded-lg py-2 text-xs font-extrabold transition ${
                  walletSubTab === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#0B132B] p-3 text-slate-900">
            {walletSubTab === "cashin" && (
              <WalletAction type="deposit" onSuccess={() => onRefreshWallet?.()} />
            )}
            {walletSubTab === "cashout" && (
              <WalletAction type="withdraw" onSuccess={() => onRefreshWallet?.()} />
            )}
            {walletSubTab === "transfer" && (
              <form onSubmit={(e) => void handleTransfer(e)} className="space-y-3 p-2 text-white">
                <div className="text-xs font-black uppercase text-[#D4AF37]">
                  User-to-User Credit Transfer
                </div>
                <input
                  value={transferRecipient}
                  onChange={(e) => setTransferRecipient(e.target.value.toUpperCase())}
                  placeholder="Recipient Wallet Code (hal. ET-RIDER1)"
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                  required
                />
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="Amount (₱)"
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                  required
                />
                <input
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="Note (optional)"
                  maxLength={140}
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
                {transferMsg && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      transferMsg.type === "ok"
                        ? "border border-emerald-400/40 bg-emerald-950/60 text-emerald-200"
                        : "border border-rose-400/40 bg-rose-950/60 text-rose-200"
                    }`}
                  >
                    {transferMsg.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={transferBusy}
                  className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black text-[#060B1A] disabled:opacity-50"
                >
                  {transferBusy ? "Nagta-transfer..." : "Send Credit"}
                </button>
              </form>
            )}
          </div>

          <WalletRequestsPanel />

          {isAdminOrSuperAdmin && <SuperAdminApprovalDock />}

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
            {bonusCredit.amount > 0 && !bonusCredit.activated && (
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
            import React, { useMemo, useState } from "react";
import {
  money,
  sellerActivationRules,
  vehicleOnboardingTiers,
  type Vehicle,
} from "../lib/hatid-rules";
import type { SessionUser } from "./AuthGate";
import { WalletAction } from "./wallet-action";
import { WalletRequestsPanel } from "./WalletRequestsPanel";
import { SuperAdminApprovalDock } from "./SuperAdminApprovalDock";
import { FreelancerIdCard, type FreelancerIdData } from "./FreelancerIdCard";
import {
  PrintableDocs,
  type BankStatementEntry,
  type PayslipRecord,
} from "./PrintableDocs";
import { supabase } from "../lib/supabase";

type FourPageTab = "home" | "wallet" | "history" | "profile";
type HomeSubView = "overview" | "mart" | "ride" | "padala" | "pasabay";
type WalletSubTab = "cashin" | "cashout" | "transfer";
type ProfileSubTab = "account" | "id" | "docs";

interface HistoryEntry {
  id: string;
  group: string;
  category: "ride" | "wallet";
  title: string;
  time: string;
  delta: number;
  status: string;
}

interface GoldenEagleShellProps {
  user: SessionUser | null;
  isGuest?: boolean;
  logoUrl?: string;
  creditBalance?: number;
  historyEntries?: HistoryEntry[];
  idData?: FreelancerIdData;
  payslip?: PayslipRecord;
  statementEntries?: BankStatementEntry[];
  onOpenArcade: () => void;
  onLogout: () => void;
  onRefreshWallet?: () => void;
  renderMart?: () => React.ReactNode;
  renderRide?: () => React.ReactNode;
  renderPadala?: () => React.ReactNode;
  renderPasabay?: () => React.ReactNode;
}

interface BonusCreditState {
  amount: number;
  daysLeft: number;
  usedAmount: number;
  activated: boolean;
}

const WALLET_CODE_REGEX = /^[A-Z0-9-]{4,32}$/;

export const GoldenEagleShell: React.FC<GoldenEagleShellProps> = ({
  user,
  isGuest = false,
  logoUrl = "/icon-512.png",
  creditBalance = 0,
  historyEntries = [],
  idData,
  payslip,
  statementEntries = [],
  onOpenArcade,
  onLogout,
  onRefreshWallet,
  renderMart,
  renderRide,
  renderPadala,
  renderPasabay,
}) => {
  const [tab, setTab] = useState<FourPageTab>("home");
  const [subView, setSubView] = useState<HomeSubView>("overview");
  const [walletSubTab, setWalletSubTab] = useState<WalletSubTab>("cashin");
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>("account");

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle>("Motorcycle");
  const [historyFilter, setHistoryFilter] = useState<"all" | "ride" | "wallet">("all");
  const [search, setSearch] = useState("");

  // User-to-User Transfer State (aligned with transfer_user_pitaka)
  const [transferRecipient, setTransferRecipient] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [transferRequestId, setTransferRequestId] = useState(() => crypto.randomUUID());
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferMsg, setTransferMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const [bonusCredit, setBonusCredit] = useState<BonusCreditState>({
    amount: 0,
    daysLeft: 7,
    usedAmount: 0,
    activated: false,
  });

  const displayName = isGuest
    ? "Guest"
    : user?.email?.split("@")[0] || "Ebyahetap Member";
  const displayRole = (user?.role || "passenger").toUpperCase();
  const isAdminOrSuperAdmin =
    user?.role === "admin" || user?.role === "super_admin";
  const isRiderOrAdmin = user?.role === "rider" || isAdminOrSuperAdmin;

  const resolvedIdData: FreelancerIdData = idData ?? {
    fullName: displayName,
    birthday: "—",
    address: "Phase 9, Bagong Silang, North Caloocan",
    emergencyContact: "Crispina Mediana",
    userId: user?.userId?.slice(0, 8).toUpperCase() || "USR-NEW",
    walletId: `ET-${user?.userId?.slice(0, 6).toUpperCase() || "WALLET"}`,
    logoUrl,
  };

  const resolvedPayslip: PayslipRecord = payslip ?? {
    cutoffLabel: "15th Cutoff",
    periodCovered: "Dec 2026",
    payDate: "—",
    employeeName: displayName,
    userId: resolvedIdData.userId,
    walletId: resolvedIdData.walletId,
    roleTitle: displayRole,
    grossEarnings: 0,
    commissionOrFees: 0,
    adjustmentsOrPenalties: 0,
    netPay: 0,
  };

  const bonusStatusNote = useMemo(() => {
    if (bonusCredit.amount <= 0) {
      return "Walang active na 7-day biyahe bonus sa account na ito.";
    }
    if (bonusCredit.daysLeft <= 0) {
      return "Expired — tapos na ang 7-day biyahe bonus window.";
    }
    if (!bonusCredit.activated) {
      return "Naka-standby — tapusin ang KYC & activation bond para magamit sa biyahe.";
    }
    if (bonusCredit.usedAmount >= bonusCredit.amount) {
      return "Consumed — naubos na ang 7-day biyahe credit bonus.";
    }
    return `Ginagamit na — ${money(bonusCredit.amount - bonusCredit.usedAmount)} natitira (${bonusCredit.daysLeft}d left).`;
  }, [bonusCredit]);

  const filteredHistory = useMemo(() => {
    return historyEntries.filter((item) => {
      const matchesTab = historyFilter === "all" || item.category === historyFilter;
      const matchesQuery =
        !search.trim() ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.group.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [historyEntries, historyFilter, search]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (transferBusy) return;
    setTransferMsg(null);

    const target = transferRecipient.trim().toUpperCase();
    const amt = Number(transferAmount);

    if (!target || !WALLET_CODE_REGEX.test(target)) {
      setTransferMsg({
        type: "err",
        text: "Ilagay ang valid na Wallet Code ng tatanggap (hal. ET-RIDER1).",
      });
      return;
    }
    if (target === resolvedIdData.walletId.toUpperCase()) {
      setTransferMsg({
        type: "err",
        text: "Hindi puwedeng mag-transfer sa sarili mong wallet.",
      });
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setTransferMsg({ type: "err", text: "Ilagay ang valid na amount." });
      return;
    }
    if (amt > creditBalance) {
      setTransferMsg({ type: "err", text: "Kulang ang available wallet balance." });
      return;
    }

    setTransferBusy(true);
    try {
      const { error } = await supabase.rpc("transfer_user_pitaka", {
        p_recipient_wallet_code: target,
        p_amount: amt,
        p_request: transferRequestId,
        p_notes: transferNote.trim().slice(0, 140) || "E-TAP User Transfer",
      });

      if (error) throw new Error(error.message);

      setTransferRequestId(crypto.randomUUID());
      setTransferMsg({
        type: "ok",
        text: `Naipadala na ang ${money(amt)} kay ${target}.`,
      });
      setTransferRecipient("");
      setTransferAmount("");
      setTransferNote("");
      onRefreshWallet?.();
    } catch (err) {
      setTransferMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Nabigo ang pag-transfer.",
      });
    } finally {
      setTransferBusy(false);
    }
  };

  const tier = vehicleOnboardingTiers[selectedVehicle];

  return (
    <div className="mx-auto max-w-md space-y-4 pb-24 text-white">
      {tab === "home" && (
        <div className="space-y-4">
          {subView !== "overview" ? (
            <div className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4">
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
                <span className="text-sm font-black uppercase text-[#D4AF37]">
                  {subView === "mart"
                    ? "E-TAP Mart"
                    : subView === "ride"
                      ? "Ebyahetap Biyahe"
                      : subView === "pasabay"
                        ? "Pasabay / Shared Route"
                        : "E-TAP Padala"}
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
                    Handa na ang slot para sa `mart.tsx` / Seller Storefront.
                  </p>
                ))}
              {subView === "ride" &&
                (renderRide ? (
                  renderRide()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Passenger / Rider booking view.
                  </p>
                ))}
              {subView === "padala" &&
                (renderPadala ? (
                  renderPadala()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Parcel / Bulk Padala booking view.
                  </p>
                ))}
              {subView === "pasabay" &&
                (renderPasabay ? (
                  renderPasabay()
                ) : (
                  <p className="text-xs text-slate-300">
                    Handa na ang slot para sa Pasabay / Shared Route requests.
                  </p>
                ))}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-base font-black text-white">
                      Magandang Araw, {displayName}!
                    </div>
                    <div className="text-xs text-slate-300">
                      Role: {displayRole} • Ebyahetap (E-TAP)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenArcade}
                    className="shrink-0 rounded-xl border border-[#D4AF37]/60 bg-[#142246] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37]"
                  >
                    Arcade
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#E6C767] via-[#D4AF37] to-[#B08A24] px-4 py-3 text-[#060B1A]">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase">
                      Pocket Wallet
                    </div>
                    <div className="text-lg font-black">{money(creditBalance)}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("cashin");
                        setTab("wallet");
                      }}
                      className="rounded-lg bg-[#060B1A] px-2.5 py-1.5 text-[11px] font-extrabold text-[#D4AF37]"
                    >
                      Cash In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("cashout");
                        setTab("wallet");
                      }}
                      className="rounded-lg border border-[#060B1A]/30 bg-white/85 px-2.5 py-1.5 text-[11px] font-extrabold text-[#060B1A]"
                    >
                      Withdraw
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab("transfer");
                        setTab("wallet");
                      }}
                      className="rounded-lg border border-[#060B1A]/30 bg-white/85 px-2.5 py-1.5 text-[11px] font-extrabold text-[#060B1A]"
                    >
                      Transfer
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "ride" as const, tag: "RIDE", title: "E-TAP BIYAHE", sub: "Passenger & Rider" },
                  { id: "mart" as const, tag: "MART", title: "E-TAP MART", sub: "Market & Sellers" },
                  { id: "padala" as const, tag: "SEND", title: "PARCEL / PADALA", sub: "Cargo & Delivery" },
                  { id: "pasabay" as const, tag: "POOL", title: "PASABAY", sub: "Shared Route Orders" },
                ].map((tile) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => setSubView(tile.id)}
                    className="rounded-2xl border border-[#D4AF37]/45 bg-[#0D1733] p-4 text-center transition hover:border-[#D4AF37]"
                  >
                    <div className="mx-auto mb-2 flex h-11 w-14 items-center justify-center rounded-xl border border-[#D4AF37]/60 bg-[#060B1A] text-[10px] font-black tracking-wider text-[#D4AF37]">
                      {tile.tag}
                    </div>
                    <div className="text-xs font-black text-white">{tile.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-300">{tile.sub}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === "wallet" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#D4AF37] bg-gradient-to-br from-[#F3DC8B] via-[#D4AF37] to-[#9E7819] p-5 text-[#060B1A] shadow-xl">
            <div className="text-[11px] font-extrabold uppercase">
              Pocket Wallet • Ebyahetap (E-TAP)
            </div>
            <div className="mt-1 text-3xl font-black">{money(creditBalance)}</div>
            <div className="mt-1 text-xs font-semibold">
              Available Cash Balance • Subject to Admin Verification
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1">
            {(
              [
                ["cashin", "Cash In"],
                ["cashout", "Cash Out"],
                ["transfer", "Transfer"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setWalletSubTab(id);
                  setTransferMsg(null);
                }}
                className={`rounded-lg py-2 text-xs font-extrabold transition ${
                  walletSubTab === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#0B132B] p-3 text-slate-900">
            {walletSubTab === "cashin" && (
              <WalletAction type="deposit" onSuccess={() => onRefreshWallet?.()} />
            )}
            {walletSubTab === "cashout" && (
              <WalletAction type="withdraw" onSuccess={() => onRefreshWallet?.()} />
            )}
            {walletSubTab === "transfer" && (
              <form onSubmit={(e) => void handleTransfer(e)} className="space-y-3 p-2 text-white">
                <div className="text-xs font-black uppercase text-[#D4AF37]">
                  User-to-User Credit Transfer
                </div>
                <input
                  value={transferRecipient}
                  onChange={(e) => setTransferRecipient(e.target.value.toUpperCase())}
                  placeholder="Recipient Wallet Code (hal. ET-RIDER1)"
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                  required
                />
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="Amount (₱)"
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                  required
                />
                <input
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="Note (optional)"
                  maxLength={140}
                  className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-xs text-white outline-none focus:border-[#D4AF37]"
                />
                {transferMsg && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs ${
                      transferMsg.type === "ok"
                        ? "border border-emerald-400/40 bg-emerald-950/60 text-emerald-200"
                        : "border border-rose-400/40 bg-rose-950/60 text-rose-200"
                    }`}
                  >
                    {transferMsg.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={transferBusy}
                  className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black text-[#060B1A] disabled:opacity-50"
                >
                  {transferBusy ? "Nagta-transfer..." : "Send Credit"}
                </button>
              </form>
            )}
          </div>

          <WalletRequestsPanel />

          {isAdminOrSuperAdmin && <SuperAdminApprovalDock />}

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
            {bonusCredit.amount > 0 && !bonusCredit.activated && (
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
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  historyFilter === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "text-slate-300 hover:text-white"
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
            {filteredHistory.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#0D1733] p-4 text-center text-xs text-slate-400">
                Wala pang naitalang transaksyon.
              </p>
            ) : (
              filteredHistory.map((tx) => (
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
              ))
            )}
          </div>
        </div>
      )}

      {tab === "profile" && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1">
            {(
              [
                ["account", "Account"],
                ["id", "Printable ID"],
                ["docs", "Payslip & SOA"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setProfileSubTab(id)}
                className={`rounded-lg py-2 text-xs font-extrabold ${
                  profileSubTab === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {profileSubTab === "account" && (
            <>
              <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#0B132B] p-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#142246] text-lg font-black text-[#D4AF37]">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="mt-2 text-base font-black text-white">
                  {displayName}
                </div>
                <div className="text-xs text-amber-200/90">
                  Role: {displayRole} • KYC Anti-Tamper Ready
                </div>
              </div>

              {isRiderOrAdmin && (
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
                      <div className="font-black text-[#D4AF37]">
                        {money(tier.bondFee)}
                      </div>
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
              )}

              <button
                type="button"
                onClick={onLogout}
                className="w-full rounded-xl border border-rose-400/40 bg-rose-950/50 py-3 text-xs font-extrabold text-rose-200"
              >
                Mag-log Out
              </button>
            </>
          )}

          {profileSubTab === "id" && <FreelancerIdCard data={resolvedIdData} />}

          {profileSubTab === "docs" && (
            <PrintableDocs
              payslip={resolvedPayslip}
              statementEntries={statementEntries}
              logoUrl={logoUrl}
            />
          )}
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
