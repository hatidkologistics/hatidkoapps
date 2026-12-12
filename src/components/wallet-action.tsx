import { useState } from "react";
import { Button } from "./ui/button";

interface WalletActionProps {
  type?: "deposit" | "withdraw" | string;
  onSuccess?: () => void;
  onClose?: () => void;
}

export function WalletAction({
  type = "deposit",
  onSuccess,
  onClose,
}: WalletActionProps) {
  const [channel, setChannel] = useState("GCash");
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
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
      <div className="my-3 flex flex-col items-center gap-3 rounded-xl border bg-white p-4 text-center">
        <p className="text-sm font-semibold text-gray-900">
          Scan QR PH to Cash In
        </p>
        <img
          src="/IMG_20261212_001056.jpg"
          alt="QR PH Cash In Code"
          className="h-64 w-64 rounded-lg object-contain"
        />
        <p className="text-xs text-gray-600">
          I-scan ang QR PH code gamit ang GCash, Maya, o kahit anong banking app.
        </p>
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="block">
        <span className="form-label">Channel</span>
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
        <span className="form-label">Payout account / reference</span>
        <input
          className="form-control"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Ilagay ang account details"
          required
        />
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={busy}>
        {busy ? "Submitting..." : "Submit Cash Out"}
      </Button>
    </form>
  );
}
