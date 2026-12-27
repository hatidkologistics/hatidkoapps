import React, { useEffect, useMemo, useState } from "react";
import { Printer, IdCard, Receipt, FileSpreadsheet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

type DocTab = "id" | "payslip" | "statement";

type WalletRequestItem = {
  id: string;
  request_type: "cash_in" | "cash_out";
  amount: number;
  channel: string;
  reference_no: string | null;
  gcash_number: string | null;
  status: string;
  created_at: string;
};

export const PrintableDocsHub: React.FC = () => {
  const { user, account } = useAccount();
  const [docTab, setDocTab] = useState<DocTab>("id");
  const [rows, setRows] = useState<WalletRequestItem[]>([]);

  const profile = account?.profile as
    | {
        full_name?: string;
        wallet_code?: string;
        role?: string;
        address?: string;
      }
    | null
    | undefined;

  const fullName = profile?.full_name?.trim() || user?.email || "Ebyahetap Member";
  const walletCode = profile?.wallet_code?.trim() || "ET-PENDING";
  const roleLabel = (profile?.role || account?.roles?.[0] || "passenger").toUpperCase();
  const balance = Number(account?.wallet?.balance ?? 0) || 0;

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    async function loadStatement() {
      const { data } = await supabase
        .from("wallet_requests")
        .select("id,request_type,amount,channel,reference_no,gcash_number,status,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(25);

      if (active && data) {
        setRows(data as WalletRequestItem[]);
      }
    }

    void loadStatement();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const payslipSummary = useMemo(() => {
    const approvedCashIns = rows
      .filter((r) => r.request_type === "cash_in" && r.status === "approved")
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const approvedCashOuts = rows
      .filter((r) => r.request_type === "cash_out" && r.status === "approved")
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const estimatedPlatformFee = approvedCashIns * 0.01;
    const netDisbursement = Math.max(0, approvedCashOuts - estimatedPlatformFee);

    return {
      approvedCashIns,
      approvedCashOuts,
      estimatedPlatformFee,
      netDisbursement,
    };
  }, [rows]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #ebyahetap-printable-sheet, #ebyahetap-printable-sheet * { visibility: visible; }
          #ebyahetap-printable-sheet {
            position: fixed;
            inset: 0;
            background: #ffffff !important;
            color: #060B1A !important;
            padding: 24px;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setDocTab("id")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              docTab === "id" ? "bg-[#D4AF37] text-[#060B1A]" : "text-slate-300"
            }`}
          >
            <IdCard size={14} /> User ID
          </button>
          <button
            type="button"
            onClick={() => setDocTab("payslip")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              docTab === "payslip" ? "bg-[#D4AF37] text-[#060B1A]" : "text-slate-300"
            }`}
          >
            <Receipt size={14} /> Rider Payslip
          </button>
          <button
            type="button"
            onClick={() => setDocTab("statement")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              docTab === "statement" ? "bg-[#D4AF37] text-[#060B1A]" : "text-slate-300"
            }`}
          >
            <FileSpreadsheet size={14} /> Bank Statement
          </button>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3.5 py-2 text-xs font-black text-[#060B1A]"
        >
          <Printer size={14} /> Print / Save PDF
        </button>
      </div>

      <div
        id="ebyahetap-printable-sheet"
        className="rounded-2xl border border-[#D4AF37]/40 bg-[#060B1A] p-5"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <div className="text-base font-black tracking-wide text-[#D4AF37]">
              Ebyahetap (E-TAP)
            </div>
            <div className="text-[11px] text-slate-400">
              Official Document • Generated {new Date().toLocaleDateString()}
            </div>
          </div>
          <span className="rounded-full border border-[#D4AF37]/50 px-3 py-1 text-[11px] font-bold text-[#D4AF37]">
            {roleLabel}
          </span>
        </div>

        {docTab === "id" && (
          <div className="mx-auto max-w-md rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#121D38] to-[#060B1A] p-5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
              Verified Member & Partner ID
            </div>
            <div className="mt-3 text-lg font-black text-white">{fullName}</div>
            <div className="text-xs text-slate-300">{user?.email || "-"}</div>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-black/30 p-3 text-xs">
              <div>
                <div className="text-[10px] text-slate-400">Wallet Code</div>
                <div className="font-mono font-bold text-[#D4AF37]">{walletCode}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Role</div>
                <div className="font-bold">{roleLabel}</div>
              </div>
              <div className="col-span-2">
                <div className="text-[10px] text-slate-400">User ID</div>
                <div className="break-all font-mono text-[11px] text-slate-200">
                  {user?.id || "-"}
                </div>
              </div>
            </div>
          </div>
        )}

        {docTab === "payslip" && (
          <div className="space-y-3 text-xs">
            <div className="font-bold text-[#D4AF37]">Rider Earnings & Payout Summary</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/10 p-3">
                <div className="text-slate-400">Rider Name</div>
                <div className="font-bold">{fullName}</div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="text-slate-400">Wallet Code</div>
                <div className="font-mono font-bold text-[#D4AF37]">{walletCode}</div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="text-slate-400">Approved Cash-Ins</div>
                <div className="font-bold text-emerald-400">
                  {money(payslipSummary.approvedCashIns)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 p-3">
                <div className="text-slate-400">Approved Withdrawals</div>
                <div className="font-bold">{money(payslipSummary.approvedCashOuts)}</div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#D4AF37]/40 bg-[#0B132B] p-3">
              <span className="font-bold">Current Wallet Balance</span>
              <span className="text-base font-black text-[#D4AF37]">{money(balance)}</span>
            </div>
          </div>
        )}

        {docTab === "statement" && (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#D4AF37]">Wallet / Bank Statement</span>
              <span className="text-slate-300">Balance: {money(balance)}</span>
            </div>

            {rows.length === 0 ? (
              <div className="rounded-xl border border-white/10 p-3 text-slate-400">
                Wala pang naitalang wallet requests para sa statement.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-white/15 text-slate-400">
                      <th className="py-2 pr-2">Date</th>
                      <th className="py-2 pr-2">Type</th>
                      <th className="py-2 pr-2">Ref / GCash</th>
                      <th className="py-2 pr-2">Status</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} className="border-b border-white/10">
                        <td className="py-2 pr-2">
                          {new Date(r.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-2 pr-2 uppercase">{r.request_type}</td>
                        <td className="py-2 pr-2">
                          {r.reference_no || r.gcash_number || r.channel}
                        </td>
                        <td className="py-2 pr-2 capitalize">{r.status}</td>
                        <td className="py-2 text-right font-bold">
                          {money(Number(r.amount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
