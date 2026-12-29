import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface WalletRequestRow {
  id: string;
  user_id: string;
  request_type: string;
  amount: number;
  channel: string | null;
  reference_no: string | null;
  gcash_number: string | null;
  status: string;
  created_at: string;
}

interface SuperAdminDockProps {
  onReviewed?: () => Promise<void> | void;
}

export const SuperAdminDock: React.FC<SuperAdminDockProps> = ({ onReviewed }) => {
  const [rows, setRows] = useState<WalletRequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("wallet_requests")
        .select(
          "id, user_id, request_type, amount, channel, reference_no, gcash_number, status, created_at"
        )
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setRows(data as WalletRequestRow[]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPending();
  }, [loadPending]);

  const handleReview = async (
    requestId: string,
    decision: "approved" | "rejected"
  ) => {
    setBusyId(requestId);
    setNote(null);
    try {
      const { error } = await supabase.rpc("review_wallet_request", {
        p_request_id: requestId,
        p_decision: decision,
        p_admin_note: decision === "approved" ? "Approved via Admin Dock" : "Rejected via Admin Dock",
      });

      if (error) {
        setNote(`Error: ${error.message}`);
        return;
      }

      setNote(
        decision === "approved"
          ? "Na-approve at na-update na ang wallet."
          : "Na-reject ang request."
      );
      await loadPending();
      if (onReviewed) await onReviewed();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-black uppercase text-[#D4AF37]">
            Super Admin Approval Dock
          </div>
          <div className="text-[11px] text-slate-400">
            Pending Requests ({rows.length})
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadPending()}
          className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-slate-200"
        >
          {loading ? "..." : "Refresh"}
        </button>
      </div>

      {note && (
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-2 text-xs text-amber-200">
          {note}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-xl bg-[#060B1A] p-3 text-xs text-slate-400">
          Walang pending Cash-In o Cash-Out request sa ngayon.
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <div
              key={r.id}
              className="space-y-2 rounded-xl border border-white/10 bg-[#060B1A] p-3 text-xs"
            >
              <div className="flex items-center justify-between font-bold">
                <span className="uppercase text-[#D4AF37]">
                  {r.request_type} • ₱{Number(r.amount).toFixed(2)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {(r.channel || "N/A").toUpperCase()}
                </span>
              </div>
              <div className="text-[11px] text-slate-300">
                Ref/GCash: {r.reference_no || r.gcash_number || "-"}
              </div>
              <div className="truncate text-[10px] text-slate-500">
                UID: {r.user_id}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void handleReview(r.id, "approved")}
                  className="rounded-lg bg-emerald-500 py-1.5 font-black text-[#060B1A] disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void handleReview(r.id, "rejected")}
                  className="rounded-lg bg-rose-500/80 py-1.5 font-black text-white disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default SuperAdminDock;
