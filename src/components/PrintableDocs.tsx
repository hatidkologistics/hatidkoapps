import React, { useState } from "react";

export interface PayslipRecord {
  cutoffLabel: "15th Cutoff" | "Last-of-Month Cutoff";
  periodCovered: string;
  payDate: string;
  employeeName: string;
  userId: string;
  walletId: string;
  roleTitle: string;
  grossEarnings: number;
  commissionOrFees: number;
  adjustmentsOrPenalties: number;
  netPay: number;
}

export interface BankStatementEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  category: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

interface PrintableDocsProps {
  payslip: PayslipRecord;
  statementEntries: BankStatementEntry[];
  logoUrl?: string;
}

const formatPeso = (amount: number) =>
  `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const PrintableDocs: React.FC<PrintableDocsProps> = ({
  payslip,
  statementEntries,
  logoUrl,
}) => {
  const [activeDoc, setActiveDoc] = useState<"payslip" | "statement">("payslip");

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-5 text-white">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-3 print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-[#D4AF37]">
            E-byahe Tap Official Documents
          </h2>
          <p className="text-xs text-slate-300">
            Your Everyday Biyahe Companion • 15th / Last-of-Month Payslip & Bank Statement
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveDoc("payslip")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeDoc === "payslip"
                ? "bg-[#D4AF37] text-[#0B132B]"
                : "border border-[#D4AF37]/40 bg-[#121D38] text-slate-200"
            }`}
          >
            Payslip (15th / End of Month)
          </button>

          <button
            type="button"
            onClick={() => setActiveDoc("statement")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeDoc === "statement"
                ? "bg-[#D4AF37] text-[#0B132B]"
                : "border border-[#D4AF37]/40 bg-[#121D38] text-slate-200"
            }`}
          >
            Bank Statement
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-[#D4AF37] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B132B]"
          >
            Print Document
          </button>
        </div>
      </div>

      {/* PAYSLIP VIEW */}
      {activeDoc === "payslip" ? (
        <div className="rounded-xl border-2 border-[#D4AF37] bg-white p-5 text-[#0B132B] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="E-byahe Tap Logo"
                  className="h-10 w-10 rounded-full object-contain"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B132B] text-xs font-extrabold text-[#D4AF37]">
                  ET
                </div>
              )}
              <div>
                <h3 className="text-base font-extrabold tracking-wide text-[#0B132B]">
                  E-BYAHE TAP
                </h3>
                <p className="text-[11px] font-semibold text-slate-600">
                  Your Everyday Biyahe Companion • Official Payslip
                </p>
              </div>
            </div>

            <div className="text-right text-xs">
              <span className="inline-block rounded bg-[#0B132B] px-2.5 py-1 font-bold text-[#D4AF37]">
                {payslip.cutoffLabel}
              </span>
              <p className="mt-1 text-slate-600">Pay Date: {payslip.payDate}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 rounded-lg bg-slate-50 p-3 text-xs sm:grid-cols-2">
            <p>
              <strong>Name:</strong> {payslip.employeeName}
            </p>
            <p>
              <strong>Role / Position:</strong> {payslip.roleTitle}
            </p>
            <p>
              <strong>User ID:</strong> {payslip.userId}
            </p>
            <p>
              <strong>Wallet ID:</strong> {payslip.walletId}
            </p>
            <p className="sm:col-span-2">
              <strong>Period Covered:</strong> {payslip.periodCovered}
            </p>
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs">
            <div className="flex justify-between">
              <span>Gross Earnings</span>
              <strong className="text-emerald-700">
                {formatPeso(payslip.grossEarnings)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Platform / Commission / Fees</span>
              <strong className="text-rose-700">
                -{formatPeso(Math.abs(payslip.commissionOrFees))}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Adjustments / Penalties</span>
              <strong className="text-rose-700">
                -{formatPeso(Math.abs(payslip.adjustmentsOrPenalties))}
              </strong>
            </div>
            <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-extrabold text-[#0B132B]">
              <span>NET PAY</span>
              <span>{formatPeso(payslip.netPay)}</span>
            </div>
          </div>
        </div>
      ) : (
        /* BANK STATEMENT VIEW */
        <div className="rounded-xl border-2 border-[#D4AF37] bg-white p-5 text-[#0B132B] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#0B132B]">
                E-BYAHE TAP — WALLET & BANK STATEMENT
              </h3>
              <p className="text-xs text-slate-600">
                Account: <strong>{payslip.employeeName}</strong> ({payslip.walletId})
              </p>
            </div>
            <span className="rounded bg-[#0B132B] px-2.5 py-1 text-[11px] font-bold text-[#D4AF37]">
              VERIFIED LEDGER
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[#0B132B]">
                  <th className="p-2">Date</th>
                  <th className="p-2">Ref #</th>
                  <th className="p-2">Details</th>
                  <th className="p-2 text-right">Debit</th>
                  <th className="p-2 text-right">Credit</th>
                  <th className="p-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {statementEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-slate-500">
                      No statement entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  statementEntries.map((row) => (
                    <tr key={row.id} className="border-b border-slate-200">
                      <td className="p-2 whitespace-nowrap">{row.date}</td>
                      <td className="p-2 whitespace-nowrap font-mono text-[11px]">
                        {row.reference}
                      </td>
                      <td className="p-2">
                        <p className="font-semibold">{row.description}</p>
                        <p className="text-[10px] text-slate-500">{row.category}</p>
                      </td>
                      <td className="p-2 text-right text-rose-700 whitespace-nowrap">
                        {row.debit > 0 ? formatPeso(row.debit) : "—"}
                      </td>
                      <td className="p-2 text-right text-emerald-700 whitespace-nowrap">
                        {row.credit > 0 ? formatPeso(row.credit) : "—"}
                      </td>
                      <td className="p-2 text-right font-bold whitespace-nowrap">
                        {formatPeso(row.runningBalance)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
              
