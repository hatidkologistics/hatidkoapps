import { useState } from "react";
import { Button } from "./ui/button";
import { supabase } from "@/integrations/supabase/client";

interface WalletActionProps {
  type?: "deposit" | "withdraw" | string;
  onSuccess?: () => void;
  onClose?: () => void;
}

const CASH_IN_OPTIONS = [50, 100, 200, 300, 500, 1000] as const;
const CASH_IN_FEE = 10;

export function WalletAction({
  type = "deposit",
  onSuccess,
  onClose,
}: WalletActionProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [qrZoomed, setQrZoomed] = useState(false);
  const [cashInChannel, setCashInChannel] = useState("GCash");
  const [cashInRef, setCashInRef] = useState("");

  const [channel, setChannel] = useState("GCash");
  const [gcashName, setGcashName] = useState("");
  const [gcashNumber, setGcashNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [submittedInfo, setSubmittedInfo] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const totalCashInWithFee =
    selectedAmount !== null ? selectedAmount + CASH_IN_FEE : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedInfo(null);
    setBusy(true);

    try {
      if (type === "deposit") {
        if (selectedAmount === null || selectedAmount < 50 || selectedAmount > 1000) {
          throw new Error("Piliin muna ang Cash In amount (₱50 hanggang ₱1,000).");
        }
        if (onSuccess) onSuccess();
        if (onClose) onClose();
        return;
      }

      const amt = Number(withdrawAmount);
      if (!gcashName.trim()) {
        throw new Error("Pakilagay ang GCash / Account Name.");
      }
      if (!gcashNumber.trim()) {
        throw new Error("Pakilagay ang GCash / Wallet Number.");
      }
      if (!Number.isFinite(amt) || amt <= 0) {
        throw new Error("Pakilagay ang tamang amount na ika-cash out.");
      }

      const { error: rpcError } = await supabase.rpc("submit_withdrawal_request", {
        p_channel: channel,
        p_account_name: gcashName.trim(),
        p_account_number: gcashNumber.trim(),
        p_amount: amt,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      setSubmittedInfo(
        `Pending verification: Nabawas na ang ₱${amt.toFixed(
          2,
        )} sa iyong Credit Wallet. Pakihintay ng 3 mins to 4 hrs para ma-verify ang account at ma-process ang ${channel} to ${channel} withdrawal.`
      );
      setWithdrawAmount("");
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setBusy(false);
    }
  };

  if (type === "deposit") {
    return (
      <form
        onSubmit={handleSubmit}
        className="my-3 flex flex-col gap-3 rounded-xl border bg-white p-4 text-left"
      >
        <div>
          <p className="text-sm font-semibold text-gray-900">
            1. Piliin Muna ang Cash In Amount (₱50 – ₱1,000)
          </p>
          <p className="text-xs text-gray-600">
            May karagdagang <strong>+₱10</strong> transaction fee sa bawat Cash In. Lalabas ang QR code pagkatapos mong piliin ang amount.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {CASH_IN_OPTIONS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                setSelectedAmount(amt);
                setError(null);
              }}
              className={`rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
                selectedAmount === amt
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-300 bg-gray-50 text-gray-800"
              }`}
            >
              ₱{amt} (+₱10)
            </button>
          ))}
        </div>

        {selectedAmount !== null && (
          <>
            <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-950">
              <div>Cash In Amount: <strong>₱{selectedAmount.toFixed(2)}</strong></div>
              <div>Transaction Fee: <strong>+₱{CASH_IN_FEE.toFixed(2)}</strong></div>
              <div>Total na Babayaran: <strong>₱{totalCashInWithFee.toFixed(2)}</strong></div>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-xl border bg-gray-50 p-3 text-center">
              <p className="text-xs font-semibold text-gray-900">
                2. Scan QR PH to Cash In (Tap QR para i-Zoom)
              </p>
              <button
                type="button"
                onClick={() => setQrZoomed(true)}
                className="group relative overflow-hidden rounded-lg border bg-white p-2"
                title="I-tap para i-zoom ang QR PH code"
              >
                <img
                  src="/IMG_20261212_001056.jpg"
                  alt="QR PH Cash In Code"
                  className="h-56 w-56 object-contain transition-transform group-active:scale-95"
                />
                <span className="mt-1 block text-[11px] font-medium text-blue-600 underline">
                  Tap para palakihin / i-zoom ang QR
                </span>
              </button>
              <p className="text-xs text-gray-600">
                I-scan ang QR PH code gamit ang GCash, Maya, o kahit anong banking app.
              </p>
            </div>

            <label className="block">
              <span className="form-label">Payment App / Channel</span>
              <select
                className="form-control"
                value={cashInChannel}
                onChange={(e) => setCashInChannel(e.target.value)}
              >
                <option value="GCash">GCash</option>
                <option value="Maya">Maya</option>
                <option value="QR Ph / Bank">QR Ph / Bank</option>
              </select>
            </label>

            <label className="block">
              <span className="form-label">Reference No. (optional)</span>
              <input
                className="form-control"
                value={cashInRef}
                onChange={(e) => setCashInRef(e.target.value)}
                placeholder="Ilagay ang reference number"
              />
            </label>
          </>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex gap-2">
          {selectedAmount !== null && (
            <Button type="submit" className="flex-1" disabled={busy}>
              {busy
                ? "Submitting..."
                : `Confirm Cash In (₱${totalCashInWithFee})`}
            </Button>
          )}
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </div>

        {qrZoomed && selectedAmount !== null && (
          <div
            onClick={() => setQrZoomed(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 text-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-w-sm flex-col items-center gap-3 rounded-2xl bg-white p-4"
            >
              <p className="text-sm font-bold text-gray-900">
                QR PH — ₱{selectedAmount} (+₱10 Fee = ₱{totalCashInWithFee})
              </p>
              <img
                src="/IMG_20261212_001056.jpg"
                alt="Zoomed QR PH Cash In Code"
                className="h-80 w-80 max-w-full rounded-lg object-contain"
              />
              <Button type="button" onClick={() => setQrZoomed(false)}>
                Isara ang Zoom
              </Button>
            </div>
          </div>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
        <strong>Paalala:</strong> Kapag na-submit ang withdrawal, awtomatikong mababawas sa Credit Wallet at mapupunta sa <strong>Pending</strong> verification (GCash to GCash / Maya to Maya). Ang paghihintay ay <strong>3 mins to 4 hrs</strong> para ma-verify ang account at ma-process ang withdrawal.
      </div>

      <label className="block">
        <span className="form-label">Payout Channel</span>
        <select
          className="form-control"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        >
          <option value="GCash">GCash (GCash to GCash)</option>
          <option value="Maya">Maya (Maya to Maya)</option>
        </select>
      </label>

      <label className="block">
        <span className="form-label">GCash Name / Account Name</span>
        <input
          type="text"
          className="form-control"
          value={gcashName}
          onChange={(e) => setGcashName(e.target.value)}
          placeholder="Pangalan sa GCash / Maya"
          required
        />
      </label>

      <label className="block">
        <span className="form-label">GCash # / Wallet Number</span>
        <input
          type="tel"
          className="form-control"
          value={gcashNumber}
          onChange={(e) => setGcashNumber(e.target.value)}
          placeholder="09XX XXX XXXX"
          required
        />
      </label>

      <label className="block">
        <span className="form-label">Amount (₱) — Magkano ang ika-cash out</span>
        <input
          type="number"
          min={1}
          step="any"
          className="form-control"
          value={withdrawAmount}
          onChange={(e) => setWithdrawAmount(e.target.value)}
          placeholder="Hal. 100"
          required
        />
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {submittedInfo && (
        <p className="rounded-lg bg-green-50 p-2.5 text-xs font-medium text-green-900">
          {submittedInfo}
        </p>
      )}

      <Button type="submit" disabled={busy}>
        {busy ? "Processing Withdrawal..." : "Withdraw"}
      </Button>
    </form>
  );
}
