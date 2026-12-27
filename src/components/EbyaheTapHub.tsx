import React, { useState } from "react";
import { AgentStudioPanel } from "./AgentStudioPanel";
import { AiGamesBoard } from "./AiGamesBoard";
import { EbyaheFourColumnBoard } from "./EbyaheFourColumnBoard";
import { FreelancerIdCard, type FreelancerIdData } from "./FreelancerIdCard";
import {
  PrintableDocs,
  type BankStatementEntry,
  type PayslipRecord,
} from "./PrintableDocs";
import { SuperAdminWalletPanel } from "./SuperAdminWalletPanel";
import { WalletSoundAdminPanel } from "./WalletSoundAdminPanel";

type HubTab = "workspace" | "games" | "id" | "docs" | "admin" | "studio";

interface EbyaheTapHubProps {
  creditBalance?: number;
  logoUrl?: string;
  goldenEagleBgUrl?: string;
  idData?: FreelancerIdData;
  payslip?: PayslipRecord;
  statementEntries?: BankStatementEntry[];
  mode?: "hub" | "game";
  onSwitchMode?: (mode: "hub" | "game") => void;
  isAdmin?: boolean;
  isAuthenticated?: boolean;
}

const DEFAULT_ID_DATA: FreelancerIdData = {
  fullName: "Ebyahetap Partner",
  birthday: "1998-08-01",
  address: "Bagong Silang, North Caloocan",
  emergencyContact: "Emergency Contact — 0917-000-0000",
  userId: "USR-1001",
  walletId: "ET-WALLET-001",
};

const DEFAULT_PAYSLIP: PayslipRecord = {
  cutoffLabel: "15th Cutoff",
  periodCovered: "Dec 1 – Dec 15, 2026",
  payDate: "Dec 15, 2026",
  employeeName: "Ebyahetap Partner",
  userId: "USR-1001",
  walletId: "ET-WALLET-001",
  roleTitle: "Freelancer",
  grossEarnings: 0,
  commissionOrFees: 0,
  adjustmentsOrPenalties: 0,
  netPay: 0,
};

const DEFAULT_STATEMENT: BankStatementEntry[] = [];

export const EbyaheTapHub: React.FC<EbyaheTapHubProps> = ({
  creditBalance = 0,
  logoUrl = "/icon-512.png",
  goldenEagleBgUrl,
  idData = DEFAULT_ID_DATA,
  payslip = DEFAULT_PAYSLIP,
  statementEntries = DEFAULT_STATEMENT,
  mode,
  onSwitchMode,
  isAdmin = false,
  isAuthenticated = false,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>(
    mode === "game" ? "games" : "workspace",
  );

  React.useEffect(() => {
    if (!mode) return;
    setActiveTab(mode === "game" ? "games" : "workspace");
  }, [mode]);

  React.useEffect(() => {
    if (!isAdmin && (activeTab === "admin" || activeTab === "studio")) {
      setActiveTab("workspace");
    }
  }, [isAdmin, activeTab]);

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-6 text-center text-white">
        <h1 className="text-xl font-extrabold tracking-wide text-[#D4AF37]">
          Ebyahetap (E-TAP)
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Kailangan ng verified account login bago buksan ang Hub.
        </p>
      </div>
    );
  }

  const handleTabChange = (tab: HubTab) => {
    if (!isAdmin && (tab === "admin" || tab === "studio")) {
      return;
    }
    setActiveTab(tab);
    if (onSwitchMode) {
      onSwitchMode(tab === "games" ? "game" : "hub");
    }
  };

  const tabs: { id: HubTab; label: string; adminOnly?: boolean }[] = [
    { id: "workspace", label: "4-Page Board" },
    { id: "games", label: "AI Games" },
    { id: "id", label: "Freelancer ID" },
    { id: "docs", label: "Payslip & Statement" },
    { id: "admin", label: "Super Admin Wallet", adminOnly: true },
    { id: "studio", label: "Agent Studio", adminOnly: true },
  ];

  const visibleTabs = tabs.filter((tab) => !tab.adminOnly || isAdmin);

  return (
    <div className="etap-shell space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-wide text-[#D4AF37]">
            Ebyahetap (E-TAP)
          </h1>
          <p className="text-xs text-slate-300">
            Your Everyday Biyahe Companion • E-TAP
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-[#D4AF37] text-[#0B132B]"
                  : "border border-[#D4AF37]/30 bg-[#121D38] text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "workspace" && (
        <EbyaheFourColumnBoard creditBalance={creditBalance} />
      )}
      {activeTab === "games" && (
        <AiGamesBoard creditBalance={creditBalance} appLogoUrl={logoUrl} />
      )}
      {activeTab === "id" && (
        <FreelancerIdCard
          data={{
            ...idData,
            logoUrl: idData.logoUrl ?? logoUrl,
            goldenEagleBgUrl: idData.goldenEagleBgUrl ?? goldenEagleBgUrl,
          }}
        />
      )}
      {activeTab === "docs" && (
        <PrintableDocs
          payslip={payslip}
          statementEntries={statementEntries}
          logoUrl={logoUrl}
        />
      )}
      {isAdmin && activeTab === "admin" && (
        <div className="space-y-4">
          <SuperAdminWalletPanel />
          <WalletSoundAdminPanel />
          <AgentStudioPanel />
        </div>
      )}
      {isAdmin && activeTab === "studio" && <AgentStudioPanel />}
    </div>
  );
};

export default EbyaheTapHub;
