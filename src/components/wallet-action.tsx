import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { walletRequest } from "@/lib/hatid.functions";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";
export function WalletAction({
  type,
  open,
  onOpenChange,
}: {
  type: "deposit" | "withdrawal";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [amount, setAmount] = useState("");
  const [channel, setChannel] = useState<"AUB" | "GCash" | "Maya" | "Merchant QR">("AUB");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [request] = useState(() => crypto.randomUUID());
  const action = useServerFn(walletRequest);
  const { account, refresh } = useAccount();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await action({ data: { type, amount: Number(amount), channel, reference, request } });
      await refresh();
      setDone(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to submit request.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="modal-content">
        <DialogTitle>
          {type === "deposit" ? "Cash in to Pitaka" : "Cash out from Pitaka"}
        </DialogTitle>
        <DialogDescription>
          Current balance: {money(Number(account?.wallet?.balance ?? 0))}
        </DialogDescription>
        {done ? (
          <div className="notice">
            Your {channel} request has been submitted for super admin verification.{" "}
            {type === "withdrawal"
              ? "The amount is reserved until approved or returned."
              : "Your balance updates only after the transfer reference is verified."}
          </div>
        ) : (
          <form className="form-stack" onSubmit={(e) => void submit(e)}>
            <label>
              <span className="form-label">Amount (₱)</span>
              <input
                className="form-control"
                type="number"
                step=".01"
                min={type === "withdrawal" ? 100 : 1}
                max={100000}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label>
              <span className="form-label">Channel</span>
              <select
                className="form-control"
                value={channel}
                onChange={(e) => {
                  if (
                    e.target.value === "AUB" ||
                    e.target.value === "GCash" ||
                    e.target.value === "Maya" ||
                    e.target.value === "Merchant QR"
                  )
                    setChannel(e.target.value);
                }}
              >
                <option value="AUB">AUB (Asia United Bank)</option>
                <option value="GCash">GCash</option>
                <option value="Maya">Maya</option>
                {type === "deposit" && <option value="Merchant QR">Merchant QR</option>}
              </select>
            </label>
            <div className="notice">
              <strong>
                {channel === "AUB" ? "AUB Verified Transfer" : "HATID KO OFFICIAL MERCHANT"}
              </strong>
              <p>
                Balances are strictly server-verified. Enter your official transaction reference
                code; super admin verifies every request manually before crediting or releasing
                funds.
              </p>
            </div>
            {type === "deposit" && (
              <div className="notice">
                <span className="form-label">Cash In QR code ({channel})</span>
                <img
                  src="/cashin-qr.png"
                  alt={`Cash In QR code for ${channel}`}
                  className="mx-auto mt-2 size-48 object-contain"
                />
              </div>
            )}
            <label>
              <span className="form-label">
                {type === "deposit"
                  ? "Transaction reference code"
                  : "Payout account / AUB reference"}
              </span>
              <input
                className="form-control"
                minLength={3}
                maxLength={120}
                placeholder="e.g. AUB-20261129-12345"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                required
              />
            </label>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy}>
              {busy ? "Submitting…" : "Submit for verification"}
            </Button>
            <p className="text-xs text-muted-foreground">
              No auto-crediting or phone-notification scraping. Every request is verified
              server-side.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
