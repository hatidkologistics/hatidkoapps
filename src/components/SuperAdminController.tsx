import { useState } from "react";
import { ShieldCheck, Wallet, Megaphone, FileSpreadsheet, AlertTriangle } from "lucide-react";

type AdminTab = "approvals" | "ads" | "liquidation" | "reports";

interface SuperAdminControllerProps {
  adminEmail: string;
  treasuryBudget9Digit?: number;
}

const formatPhp9Digit = (amount: number) =>
  `₱${Math.max(0, amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SuperAdminController({
  adminEmail,
  treasuryBudget9Digit = 100000000, // 9-digit treasury placeholder until RPC ledger is wired
}: SuperAdminControllerProps) {
  const [tab, setTab] = useState<AdminTab>("approvals");
  const [announcementTitle, setAnnouncementTitle] = useState("Ebyahetap (E-TAP) Live Advisory");
  const [announcementBody, setAnnouncementBody] = useState(
    "1 Account · 1 Device · 1 KYC active. Cash-in/out requires Super Admin approval.",
  );
  const [savedNotice, setSavedNotice] = useState("");

  function handleSaveAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setSavedNotice("Na-save ang announcement draft (ikonekta sa Supabase RPC/table para sa live broadcast).");
  }

  return (
    <section className="etap-shell p-4 md:p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="etap-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-[#060B1A] text-[#D4AF37]">
              <ShieldCheck size={24} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#F5DF8A]">
                Ebyahetap · E-TAP Super Admin
              </p>
              <h1 className="text-xl font-black text-white">Admin Controller</h1>
              <p className="text-xs text-slate-300">{adminEmail}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#060B1A] px-5 py-3 text-right">
            <div className="flex items-center justify-end gap-1.5 text-xs text-[#F5DF8A]">
              <Wallet size={14} />
              <span>9-Digit Treasury Wallet</span>
            </div>
            <div className="text-2xl font-black text-white">
              {formatPhp9Digit(treasuryBudget9Digit)}
            </div>
          </div>
        </header>

        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setTab("approvals")}
            className={tab === "approvals" ? "etap-gold-btn px-3 py-2.5 text-sm" : "etap-card px-3 py-2.5 text-sm font-semibold"}
          >
            Cash-In / Out
          </button>
          <button
            type="button"
            onClick={() => setTab("ads")}
            className={tab === "ads" ? "etap-gold-btn px-3 py-2.5 text-sm" : "etap-card px-3 py-2.5 text-sm font-semibold"}
          >
            Ads & Broadcast
          </button>
          <button
            type="button"
            onClick={() => setTab("liquidation")}
            className={tab === "liquidation" ? "etap-gold-btn px-3 py-2.5 text-sm" : "etap-card px-3 py-2.5 text-sm font-semibold"}
          >
            Liquidation
          </button>
          <button
            type="button"
            onClick={() => setTab("reports")}
            className={tab === "reports" ? "etap-gold-btn px-3 py-2.5 text-sm" : "etap-card px-3 py-2.5 text-sm font-semibold"}
          >
            Reports & Concerns
          </button>
        </nav>

        {tab === "approvals" && (
          <div className="etap-card space-y-3 p-5">
            <h2 className="text-base font-bold text-[#F5DF8A]">Cash-In & Cash-Out Permissions</h2>
            <p className="text-sm text-slate-300">
              I-bind sa server RPC approvals (`approve_cash_in`, `approve_cash_out`) para walang manual client balance edit.
            </p>
          </div>
        )}

        {tab === "ads" && (
          <form onSubmit={handleSaveAnnouncement} className="etap-card space-y-3 p-5">
            <div className="flex items-center gap-2 text-[#F5DF8A]">
              <Megaphone size={18} />
              <h2 className="text-base font-bold">Deployment Ads & Announcements</h2>
            </div>
            <input
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] px-3 py-2 text-sm text-white"
              placeholder="Headline / Deployment Ad"
            />
            <textarea
              rows={3}
              value={announcementBody}
              onChange={(e) => setAnnouncementBody(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] px-3 py-2 text-sm text-white"
              placeholder="Announcement message"
            />
            <button type="submit" className="etap-gold-btn px-4 py-2 text-sm">
              Save Announcement
            </button>
            {savedNotice && <p className="text-xs text-emerald-300">{savedNotice}</p>}
          </form>
        )}

        {tab === "liquidation" && (
          <div className="etap-card space-y-2 p-5">
            <div className="flex items-center gap-2 text-[#F5DF8A]">
              <FileSpreadsheet size={18} />
              <h2 className="text-base font-bold">Liquidation & Ledger Audit</h2>
            </div>
            <p className="text-sm text-slate-300">
              I-display dito ang daily settlement, rider/seller payouts, at rake totals mula sa database.
            </p>
          </div>
        )}

        {tab === "reports" && (
          <div className="etap-card space-y-2 p-5">
            <div className="flex items-center gap-2 text-[#F5DF8A]">
              <AlertTriangle size={18} />
              <h2 className="text-base font-bold">User Reports & Concerns</h2>
            </div>
            <p className="text-sm text-slate-300">
              Queue para sa KYC disputes, device-lock resets, at game/order tickets.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
