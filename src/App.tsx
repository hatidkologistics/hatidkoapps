import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { useSingleWallet } from "./hooks/useSingleWallet";
import { GoldTopWalletCard } from "./components/GoldTopWalletCard";
import { CashInQrPanel, type CashInChannel } from "./components/CashInQrPanel";

type PageKey = "home" | "wallet" | "bookings" | "arcade";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: Error) {
    return { error: err.message };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="m-4 rounded-2xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
          App Error: {this.state.error}
        </div>
      );
    }
    return this.props.children;
  }
}

function HubApp() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [page, setPage] = useState<PageKey>("wallet");
  const [showCashIn, setShowCashIn] = useState(false);
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const [gcashNo, setGcashNo] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
      setEmail(data.session?.user?.email ?? "");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null);
      setEmail(session?.user?.email ?? "");
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const wallet = useSingleWallet(userId ?? undefined);

  const handleCashInSubmit = async ({
    channel,
    amount,
    referenceNo,
  }: {
    channel: CashInChannel;
    amount: number;
    referenceNo: string;
    qrPayload: string;
  }) => {
    if (!userId) return;
    setNotice(null);
    const { error } = await supabase.from("wallet_requests").insert({
      user_id: userId,
      request_type: "cash_in",
      channel: channel.toLowerCase(),
      amount,
      reference_no: referenceNo,
      status: "pending",
    });
    if (error) {
      setNotice(`Cash-In failed: ${error.message}`);
      return;
    }
    setShowCashIn(false);
    setNotice(`Naisumite ang Cash-In na ₱${amount.toFixed(2)} (${channel}).`);
    await wallet.refreshWallet();
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const amt = Number(withdrawAmt);
    if (!Number.isFinite(amt) || amt <= 0) return;
    if (amt > wallet.balance) {
      setNotice("Kul ang ang Withdrawable Credit mo (hindi puwede Event Credit).");
      return;
    }
    const { error } = await supabase.from("wallet_requests").insert({
      user_id: userId,
      request_type: "cash_out",
      channel: "gcash",
      amount: amt,
      gcash_number: gcashNo.trim(),
      status: "pending",
    });
    if (error) {
      setNotice(`Withdraw failed: ${error.message}`);
      return;
    }
    setWithdrawAmt("");
    setGcashNo("");
    setNotice(`Naisumite ang Cash-Out na ₱${amt.toFixed(2)}.`);
  };

  return (
    <div className="min-h-screen bg-[#060B1A] text-white">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0B132B] px-3 py-2.5">
        <div>
          <div className="text-sm font-black text-[#D4AF37]">Ebyahetap (E-TAP)</div>
          <div className="text-[10px] text-slate-400">{email || "Not signed in"}</div>
        </div>
        <div className="flex gap-1.5">
          {(["home", "wallet", "bookings", "arcade"] as PageKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setPage(k)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
                page === k ? "bg-[#D4AF37] text-[#060B1A]" : "bg-white/10 text-slate-200"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-3 p-3">
        {notice && (
          <div className="rounded-xl border border-[#D4AF37]/40 bg-[#0B132B] px-3 py-2 text-xs text-amber-200">
            {notice}
          </div>
        )}

        {page === "wallet" && userId && (
          <>
            <GoldTopWalletCard
              balance={wallet.balance}
              eventCredit={wallet.eventCredit}
              riderBond={wallet.riderBond}
              riderRole={wallet.riderRole}
              bookingActivated={wallet.bookingActivated}
              loading={wallet.loading}
              onCashIn={() => setShowCashIn((s) => !s)}
            />

            {showCashIn && (
              <CashInQrPanel
                userId={userId}
                onClose={() => setShowCashIn(false)}
                onSubmitRequest={handleCashInSubmit}
              />
            )}

            <form
              onSubmit={(e) => void handleWithdrawSubmit(e)}
              className="space-y-2 rounded-2xl border border-white/10 bg-[#0B132B] p-4"
            >
              <div className="text-xs font-black uppercase text-[#D4AF37]">
                Cash-Out / Withdraw (GCash)
              </div>
              <input
                type="number"
                min={1}
                step="0.01"
                placeholder="Amount (max: Withdrawable Credit)"
                value={withdrawAmt}
                onChange={(e) => setWithdrawAmt(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="GCash Number (09xx...)"
                value={gcashNo}
                onChange={(e) => setGcashNo(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#D4AF37] py-2 text-xs font-black uppercase text-[#060B1A]"
              >
                Submit Cash-Out Request
              </button>
            </form>
          </>
        )}

        {page === "home" && (
          <div className="rounded-2xl border border-white/10 bg-[#0B132B] p-4 text-xs text-slate-300">
            4-Page Hub active. Pindutin ang <b>Wallet</b> para sa Single E-Tap Wallet at Cash-In/Out.
          </div>
        )}

        {page === "bookings" && (
          <div className="rounded-2xl border border-white/10 bg-[#0B132B] p-4 text-xs text-slate-300">
            Role: <b>{wallet.riderRole ?? "None"}</b> • Status:{" "}
            <b>{wallet.bookingActivated ? "Active" : "For Activation"}</b>
          </div>
        )}

        {page === "arcade" && (
          <div className="rounded-2xl border border-white/10 bg-[#0B132B] p-4 text-xs text-slate-300">
            Arcade & Events Hub — rewards sync to Supabase `wallets`.
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HubApp />
    </ErrorBoundary>
  );
}
