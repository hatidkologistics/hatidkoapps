import React, { useEffect, useMemo, useState } from "react";
import { QrCode, ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

type Channel = "gcash" | "maya_qr" | "bank";
type RequestRow = {
  id: string;
  request_type: "cash_in" | "cash_out";
  amount: number;
  channel: Channel;
  reference_no: string | null;
  gcash_name: string | null;
  gcash_number: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

const GCASH_REGEX = /^09\d{9}$/;

export const WalletRequestsPanel: React.FC = () => {
  const { user, account, refresh } = useAccount();
  const [tab, setTab] = useState<"cash_in" | "cash_out">("cash_in");

  // Cash-in state
  const [cashInAmount, setCashInAmount] = useState("500");
  const [channel, setChannel] = useState<Channel>("gcash");
  const [referenceNo, setReferenceNo] = useState("");

  // Cash-out state
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [gcashName, setGcashName] = useState("");
  const [gcashNumber, setGcashNumber] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<RequestRow[]>([]);

  const balance = useMemo(() => {
    const raw = Number(account?.wallet?.balance ?? 0);
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }, [account?.wallet?.balance]);

  const parsedCashIn = Number(cashInAmount);
  const qrPayload = useMemo(() => {
    const amt = Number.isFinite(parsedCashIn) && parsedCashIn > 0 ? parsedCashIn.toFixed(2) : "0.00";
    const uid = user?.id ?? "guest";
    return `EBYAHETAP|ETAP|${channel.toUpperCase()}|AMT:${amt}|UID:${uid}`;
  }, [parsedCashIn, channel, user?.id]);

  const qrImageUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrPayload)}`;
  }, [qrPayload]);

  async function loadRequests() {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from("wallet_requests")
      .select("id,request_type,amount,channel,reference_no,gcash_name,gcash_number,status,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(15);

    if (!error && data) {
      setRequests(data as RequestRow[]);
    }
  }

  useEffect(() => {
    void loadRequests();
  }, [user?.id]);

  async function handleCashInSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id || submitting) return;

    if (!Number.isFinite(parsedCashIn) || parsedCashIn < 50) {
      toast.error("Ilagay ang Cash-In amount (minimum ₱50).");
      return;
    }
    if (referenceNo.trim().length < 4) {
      toast.error("Ilagay ang Reference / Receipt No. (kahit 4 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("wallet_requests").insert({
        user_id: user.id,
        request_type: "cash_in",
        amount: parsedCashIn,
        channel,
        reference_no: referenceNo.trim(),
        status: "pending",
      });
      if (error) throw error;

      setReferenceNo("");
      await loadRequests();
      await refresh();
      toast.success(`Naisumite ang Cash-In request na ${money(parsedCashIn)} para sa admin approval.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi naisumite ang Cash-In request.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCashOutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id || submitting) return;

    const amt = Number(withdrawAmount);
    const cleanNum = gcashNumber.replace(/\D/g, "");

    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error("Ilagay ang valid na withdraw amount.");
      return;
    }
    if (amt > balance) {
      toast.error("Kulang ang available balance para sa withdraw request.");
      return;
    }
    if (gcashName.trim().length < 2) {
      toast.error("Ilagay ang GCash Account Name.");
      return;
    }
    if (!GCASH_REGEX.test(cleanNum)) {
      toast.error("Ilagay ang valid na 11-digit GCash number (09xxxxxxxxx).");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("wallet_requests").insert({
        user_id: user.id,
        request_type: "cash_out",
        amount: amt,
        channel: "gcash",
        gcash_name: gcashName.trim(),
        gcash_number: cleanNum,
        status: "pending",
      });
      if (error) throw error;

      setWithdrawAmount("");
      setGcashName("");
      setGcashNumber("");
      await loadRequests();
      await refresh();
      toast.success(`Naisumite ang GCash withdraw request na ${money(amt)} para sa admin confirmation.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi naisumite ang withdraw request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-[#D4AF37]">Ebyahetap (E-TAP) Wallet Requests</h3>
          <p className="text-xs text-slate-300">Available Balance: {money(balance)}</p>
        </div>
        <div className="flex rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab("cash_in")}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 ${
              tab === "cash_in" ? "bg-[#D4AF37] text-[#060B1A]" : "text-slate-300"
            }`}
          >
            <ArrowDownToLine size={14} /> Cash In + QR
          </button>
          <button
            type="button"
            onClick={() => setTab("cash_out")}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 ${
              tab === "cash_out" ? "bg-[#D4AF37] text-[#060B1A]" : "text-slate-300"
            }`}
          >
            <ArrowUpFromLine size={14} /> Withdraw GCash
          </button>
        </div>
      </div>

      {tab === "cash_in" ? (
        <form onSubmit={(e) => void handleCashInSubmit(e)} className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(["gcash", "maya_qr", "bank"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setChannel(item)}
                className={`rounded-xl border py-2 text-xs font-extrabold uppercase ${
                  channel === item
                    ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]"
                    : "border-white/15 bg-[#060B1A] text-slate-300"
                }`}
              >
                {item === "maya_qr" ? "Maya QR" : item}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Amount to Cash In (₱)
            </label>
            <input
              type="number"
              min="50"
              step="0.01"
              required
              value={cashInAmount}
              onChange={(e) => setCashInAmount(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#060B1A] p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D4AF37]">
              <QrCode size={15} /> QR para sa {money(Number.isFinite(parsedCashIn) ? parsedCashIn : 0)}
            </div>
            <img
              src={qrImageUrl}
              alt="Ebyahetap Cash-In QR"
              className="h-44 w-44 rounded-xl border border-white/15 bg-white p-2"
            />
            <p className="break-all text-center text-[10px] text-slate-400">{qrPayload}</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Reference / Receipt No.
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="Hal. GCASH-998877"
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-sm font-black text-[#060B1A] disabled:opacity-50"
          >
            {submitting ? "Nagsusumite..." : `Submit Cash-In Request (${money(Number.isFinite(parsedCashIn) ? parsedCashIn : 0)})`}
          </button>
        </form>
      ) : (
        <form onSubmit={(e) => void handleCashOutSubmit(e)} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Withdraw Amount (₱)
            </label>
            <input
              type="number"
              min="1"
              max={balance > 0 ? balance : undefined}
              step="0.01"
              required
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="Hal. 500"
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              GCash Account Name
            </label>
            <input
              type="text"
              required
              value={gcashName}
              onChange={(e) => setGcashName(e.target.value)}
              placeholder="Pangalan sa GCash"
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              GCash Account Number (09xxxxxxxxx)
            </label>
            <input
              type="tel"
              required
              maxLength={11}
              value={gcashNumber}
              onChange={(e) => setGcashNumber(e.target.value.replace(/\D/g, ""))}
              placeholder="09XXXXXXXXX"
              className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || balance <= 0}
            className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-sm font-black text-[#060B1A] disabled:opacity-50"
          >
            {submitting ? "Nagsusumite..." : "Submit GCash Withdraw Request"}
          </button>
        </form>
      )}

      <div className="space-y-2 border-t border-white/10 pt-3">
        <div className="text-xs font-bold text-slate-300">Mga Request Mo</div>
        {requests.length === 0 ? (
          <div className="text-xs text-slate-400">Wala pang naisumiteng Cash-In o Withdraw request.</div>
        ) : (
          requests.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs"
            >
              <div>
                <div className="font-bold text-white">
                  {r.request_type === "cash_in" ? "Cash In" : "Withdraw GCash"} • {money(Number(r.amount))}
                </div>
                <div className="text-[11px] text-slate-400">
                  {r.request_type === "cash_in"
                    ? `${r.channel.toUpperCase()} • Ref: ${r.reference_no ?? "-"}`
                    : `GCash: ${r.gcash_number ?? "-"} (${r.gcash_name ?? "-"})`}
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#D4AF37]">
                {r.status === "approved" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                {r.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
