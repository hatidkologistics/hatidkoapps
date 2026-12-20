import React, { useCallback, useEffect, useState } from "react";
import {
  approveCashInAsAdmin,
  getCurrentUserRole,
  supabase,
} from "../lib/supabase";
import { money } from "../lib/hatid-rules";

interface CashInRow {
  id: string;
  user_id: string;
  amount: number;
  channel: "GCash" | "Maya QR" | "Bank";
  reference_no: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export const CashInApprovalDock: React.FC = () => {
  const [role, setRole] = useState<string | null>(null);
  const [checkingRole, setCheckingRole] = useState(true);
  const [requests, setRequests] = useState<CashInRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const loadPending = useCallback(async () => {
    setLoading(true);
    setNotice("");
    const { data, error } = await supabase
      .from("cash_in_requests")
      .select("id, user_id, amount, channel, reference_no, status, created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setNotice(error.message);
    } else {
      setRequests((data as CashInRow[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const currentRole = await getCurrentUserRole();
      if (!active) return;
      setRole(currentRole);
      setCheckingRole(false);
      if (currentRole === "admin") {
        await loadPending();
      }
    })();
    return () => {
      active = false;
    };
  }, [loadPending]);

  const handleApprove = async (id: string) => {
    setBusyId(id);
    setNotice("");
    try {
      await approveCashInAsAdmin(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
      setNotice("Na-approve na at na-credit sa wallet ng user.");
    } catch (err: unknown) {
      setNotice(err instanceof Error ? err.message : "Hindi na-approve.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    setBusyId(id);
    setNotice("");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("cash_in_requests")
      .update({
        status: "rejected",
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("status", "pending");

    if (error) {
      setNotice(error.message);
    } else {
      setRequests((prev) => prev.filter((r) => r.id !== id));
      setNotice("Na-reject ang Cash-In request.");
    }
    setBusyId(null);
  };

  if (checkingRole) {
    return (
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] p-4 text-xs text-slate-300">
        Sine-verify ang admin access...
      </div>
    );
  }

  if (role !== "admin") {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-4 text-white">
      <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-2">
        <div>
          <div className="text-xs font-black uppercase text-[#D4AF37]">
            Cash-In Approval Queue
          </div>
          <div className="text-[11px] text-slate-300">
            Admin-only manual verification
          </div>
        </div>
        <button
          type="button"
          onClick={loadPending}
          disabled={loading}
          className="rounded-lg border border-[#D4AF37]/40 px-2.5 py-1 text-xs font-bold text-[#D4AF37] disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] px-3 py-2 text-xs text-amber-200">
          {notice}
        </div>
      )}

      {requests.length === 0 ? (
        <p className="text-xs text-slate-400">Walang pending Cash-In request.</p>
      ) : (
        <div className="space-y-2">
          {requests.map((req) => (
            <div
              key={req.id}
              className="space-y-2 rounded-xl border border-white/10 bg-[#0D1733] p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-[#D4AF37]">
                  {money(req.amount)}
                </span>
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  {req.channel}
                </span>
              </div>
              <div className="text-[11px] text-slate-200">
                Ref: <span className="font-mono font-bold">{req.reference_no}</span>
              </div>
              <div className="truncate text-[10px] text-slate-400">
                User: {req.user_id}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => handleApprove(req.id)}
                  className="flex-1 rounded-lg bg-emerald-400 py-1.5 text-xs font-black text-[#060B1A] disabled:opacity-50"
                >
                  Approve & Credit
                </button>
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => handleReject(req.id)}
                  className="flex-1 rounded-lg border border-rose-400/50 bg-rose-950/60 py-1.5 text-xs font-extrabold text-rose-200 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CashInApprovalDock;
