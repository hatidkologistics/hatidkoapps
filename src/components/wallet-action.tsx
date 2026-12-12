import { useState } from "react";
import { Button } from "./ui/button";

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
  const [cashInAmount, setCashInAmount] = useState<number>(100);
  const [cashInChannel, setCashInChannel] = useState("GCash");
  const [cashInRef, setCashInRef] = useState("");

  const [channel, setChannel] = useState("GCash");
  const [gcashNumber, setGcashNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [reference, setReference] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const totalCashInWithFee = cashInAmount + CASH_IN_FEE;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (type === "deposit") {
        if (cashInAmount < 50 || cashInAmount > 1000) {
          throw new Error("Ang Cash In ay mula ₱50 hanggang ₱1,000 lamang.");
        }
      } else {
        const amt = Number(withdrawAmount);
        if (!gcashNumber.trim()) {
          throw new Error("Pakilagay ang GCash #.");
        }
        if (!Number.isFinite(amt) || amt <= 0) {
          throw new Error("Pakilagay ang tamang amount na ika-cash out.");
        }
      }

      if (onSuccess) onSuccess();
      if (onClose) onClose();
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
        className="my-3 flex flex-col items-center gap-3 rounded-xl border bg-white p-4 text-center"
      >
        <p className="text-sm font-semibold text-gray-900">
          Scan QR PH to Cash In
        </p>
        <img
          src="/IMG_20261212_001056.jpg"
          alt="QR PH Cash In Code"
          className="h-56 w-56 rounded-lg object-contain"
        />
        <p className="text-xs text-gray-600">
          I-scan ang QR PH code gamit ang GCash, Maya, o kahit anong banking app.
        </p>

        <div className="w-full text-left">
          <span className="mb-1 block text-xs font-medium text-gray-700">
            Piliin ang Cash In Amount (₱50 – ₱1,000) • +₱10 transaction fee
          </span>
          <div className="grid grid-cols-3 gap-2">
            {CASH_IN_OPTIONS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setCashInAmount(amt)}
                className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                  cashInAmount === amt
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 bg-gray-50 text-gray-800"
                }`}
              >
                ₱{amt} (+₱10)
              </button>
            ))}
          </div>
        </div>

        <div className="w-full rounded-lg bg-blue-50 p-2.5 text-left text-xs text-blue-950">
          <div>Cash In Amount: <strong>₱{cashInAmount.toFixed(2)}</strong></div>
          <div>Transaction Fee: <strong>+₱{CASH_IN_FEE.toFixed(2)}</strong></div>
          <div>Total na Babayaran: <strong>₱{totalCashInWithFee.toFixed(2)}</strong></div>
        </div>

        <label className="block w-full text-left">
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

        <label className="block w-full text-left">
          <span className="form-label">Reference No. (optional)</span>
          <input
            className="form-control"
            value={cashInRef}
            onChange={(e) => setCashInRef(e.target.value)}
            placeholder="Ilagay ang reference number"
          />
        </label>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex w-full gap-2">
          <Button type="submit" className="flex-1" disabled={busy}>
            {busy ? "Submitting..." : `Confirm Cash In (₱${totalCashInWithFee})`}
          </Button>
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="block">
        <span className="form-label">Wallet / Payout Channel</span>
        <select
          className="form-control"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        >
          <option value="GCash">GCash</option>
          <option value="Maya">Maya</option>
          <option value="AUB">AUB</option>
        </select>
      </label>

      <label className="block">
        <span className="form-label">GCash #</span>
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

      <label className="block">
        <span className="form-label">Reference / Note (optional)</span>
        <input
          className="form-control"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Ilagay ang reference o pangalan sa GCash"
        />
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={busy}>
        {busy ? "Submitting..." : "Submit Cash Out"}
      </Button>
    </form>
  );
      }
          
