import React, { useEffect, useState } from "react";
import { Check, X, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

type PendingRequest = {
  id: string;
  user_id: string;
  request_type: "cash_in" | "cash_out";
  amount: number;
  channel: string;
  reference_no: string | null;
  gcash_name: string | null;
  gcash_number: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export const SuperAdminApprovalDock: React.FC = () => {
  const { isAdmin, isSuperAdmin, refresh } = useAccount();
  const [rows, setRows] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function loadPending() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("wallet_requests")
        .select(
          "id,user_id,request_type,amount,channel,reference_no,gcash_name,gcash_number,status,created_at",
        )
        .eq("status", "pending")
        .order("created_at", { ascending: true });

      if (error) throw error;
      setRows((data ?? []) as PendingRequest[]);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Hindi ma-load ang pending requests.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin || isSuperAdmin) {
      void loadPending();
    }
  }, [isAdmin, isSuperAdmin]);

  if (!isAdmin && !isSuperAdmin) {
    return null;
  }

  async function handleReview(id: string, decision: "approved" | "rejected") {
    if (busyId) return;
    setBusyId(id);
    try {
      const { error } = await supabase.rpc("review_wallet_request", {
        p_request_id: id,
        p_decision: decision,
        p_admin_note: (notes[id] ?? "").trim() || null,
      });
      if (error) throw error;

      toast.success(
        decision === "approved"
          ? "Na-approve at na-update na ang wallet."
          : "Na-reject ang request.",
      );
      await loadPending();
      await refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Nabigo ang pag-review ng request.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-4 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-[#D4AF37]" size={18} />
          <div>
            <h3 className="text-sm font-black text-[#D4AF37]">
              Super Admin Approval Dock
            </h3>
            <p className="text-[11px] text-slate-300">
              Cash-In (QR) & GCash Withdraw Queue ({rows.length} pending)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadPending()}
          disabled={loading}
          className="flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#060B1A] px-2.5 py-1.5 text-xs font-bold text-[#D4AF37]"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#060B1A] p-3 text-xs text-slate-400">
          Walang pending Cash-In o Withdraw request sa ngayon.
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((r) => (
            <div
              key={r.id}
              className="space-y-2 rounded-xl border border-white/10 bg-[#060B1A] p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-black text-[#D4AF37]">
                    {r.request_type === "cash_in" ? "CASH-IN" : "WITHDRAW GCASH"}
                  </span>{" "}
                  • <span className="font-extrabold">{money(Number(r.amount))}</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {new Date(r.created_at).toLocaleString()}
                </span>
              </div>

              <div className="text-[11px] text-slate-300">
                {r.request_type === "cash_in"
                  ? `Channel: ${r.channel.toUpperCase()} • Ref: ${r.reference_no ?? "-"}`
                  : `GCash: ${r.gcash_number ?? "-"} (${r.gcash_name ?? "-"})`}
              </div>

              <input
                type="text"
                value={notes[r.id] ?? ""}
                onChange={(e) =>
                  setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                }
                placeholder="Admin note (optional)"
                className="w-full rounded-lg border border-white/15 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#D4AF37]"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void handleReview(r.id, "approved")}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500 py-2 text-xs font-black text-[#060B1A] disabled:opacity-50"
                >
                  <Check size={14} /> Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void handleReview(r.id, "rejected")}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-600 py-2 text-xs font-black text-white disabled:opacity-50"
                >
                  <X size={14} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
