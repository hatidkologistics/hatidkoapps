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
}

const DEFAULT_ID_DATA: FreelancerIdData = {
  fullName: "E-byahe Partner",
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
  employeeName: "E-byahe Partner",
  userId: "USR-1001",
  walletId: "ET-WALLET-001",
  roleTitle: "Freelancer",
  grossEarnings: 4500,
  commissionOrFees: 360,
  adjustmentsOrPenalties: 0,
  netPay: 4140,
};

const DEFAULT_STATEMENT: BankStatementEntry[] = [
  {
    id: "TX-001",
    date: "2026-12-14",
    reference: "EBT-REF-001",
    description: "Completed Biyahe & Delivery Payout",
    category: "Earnings",
    debit: 0,
    credit: 1250,
    runningBalance: 2450,
  },
];

export const EbyaheTapHub: React.FC<EbyaheTapHubProps> = ({
  creditBalance = 2450,
  logoUrl = "/icon-512.png",
  goldenEagleBgUrl,
  idData = DEFAULT_ID_DATA,
  payslip = DEFAULT_PAYSLIP,
  statementEntries = DEFAULT_STATEMENT,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>("workspace");

  const tabs: { id: HubTab; label: string }[] = [
    { id: "workspace", label: "4-Page Board" },
    { id: "games", label: "AI Games" },
    { id: "id", label: "Freelancer ID" },
    { id: "docs", label: "Payslip & Statement" },
    { id: "admin", label: "Super Admin Wallet" },
    { id: "studio", label: "Agent Studio" },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-wide text-[#D4AF37]">
            E-BYAHE TAP
          </h1>
          <p className="text-xs text-slate-300">
            Your Everyday Biyahe Companion • https://ebyahetap.vercel.app
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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
      {activeTab === "admin" && (
        <div className="space-y-4">
          <SuperAdminWalletPanel />
          <WalletSoundAdminPanel />
          <AgentStudioPanel />
        </div>
      )}
      {activeTab === "studio" && <AgentStudioPanel />}
    </div>
  );
};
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
}

const DEFAULT_ID_DATA: FreelancerIdData = {
  fullName: "E-byahe Partner",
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
  employeeName: "E-byahe Partner",
  userId: "USR-1001",
  walletId: "ET-WALLET-001",
  roleTitle: "Freelancer",
  grossEarnings: 4500,
  commissionOrFees: 360,
  adjustmentsOrPenalties: 0,
  netPay: 4140,
};

const DEFAULT_STATEMENT: BankStatementEntry[] = [
  {
    id: "TX-001",
    date: "2026-12-14",
    reference: "EBT-REF-001",
    description: "Completed Biyahe & Delivery Payout",
    category: "Earnings",
    debit: 0,
    credit: 1250,
    runningBalance: 2450,
  },
];

export const EbyaheTapHub: React.FC<EbyaheTapHubProps> = ({
  creditBalance = 2450,
  logoUrl = "/icon-512.png",
  goldenEagleBgUrl,
  idData = DEFAULT_ID_DATA,
  payslip = DEFAULT_PAYSLIP,
  statementEntries = DEFAULT_STATEMENT,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>("workspace");

  const tabs: { id: HubTab; label: string }[] = [
    { id: "workspace", label: "4-Page Board" },
    { id: "games", label: "AI Games" },
    { id: "id", label: "Freelancer ID" },
    { id: "docs", label: "Payslip & Statement" },
    { id: "admin", label: "Super Admin Wallet" },
    { id: "studio", label: "Agent Studio" },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-wide text-[#D4AF37]">
            E-BYAHE TAP
          </h1>
          <p className="text-xs text-slate-300">
            Your Everyday Biyahe Companion • https://ebyahetap.vercel.app
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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
      {activeTab === "admin" && (
        <div className="space-y-4">
          <SuperAdminWalletPanel />
          <WalletSoundAdminPanel />
          <AgentStudioPanel />
        </div>
      )}
      {activeTab === "studio" && <AgentStudioPanel />}
    </div>
  );
};

export default EbyaheTapHub;
