import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight, CircleCheck, Plus, Wallet } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GoldEmblem, MetalNav } from "@/components/metal-brand";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/pocket-wallet")({
  head: () =>
    pageMeta(
      "Pocket Wallet",
      "The HATID KO logistics corp. Pocket Wallet dashboard in dark silver and gold: balance, top-up, transfer and recent transactions.",
    ),
  component: PocketWallet,
});

// Sample figures for the design preview; no real wallet is read or changed here.
const SAMPLE_BALANCE = 5240;
const php = (value: number) =>
  `PHP ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Action = "top-up" | "transfer";

function PocketWallet() {
  const [action, setAction] = useState<Action | null>(null);
  return (
    <div className="metal">
      <main className="metal-inner">
        <h1 className="sr-only">Pocket Wallet dashboard</h1>
        <section className="metal-card" aria-labelledby="pocket-wallet-title">
          <div className="metal-company">
            <GoldEmblem size={52} label="HATID KO gold globe and wing emblem" />
            <p>HATID KO logistics corp.</p>
          </div>
          <div className="metal-rule" />
          <h2 id="pocket-wallet-title" className="metal-label">
            Pocket Wallet
          </h2>
          <p className="metal-balance">{php(SAMPLE_BALANCE)}</p>
          <div className="metal-actions">
            <button type="button" className="gold-button" onClick={() => setAction("top-up")}>
              <Plus size={18} />
              Top-up
            </button>
            <button type="button" className="gold-button" onClick={() => setAction("transfer")}>
              <ArrowLeftRight size={18} />
              Transfer
            </button>
          </div>
        </section>

        <h2 className="metal-section-title">Recent Transaction</h2>
        <div className="metal-row">
          <span className="metal-row-icon">
            <Wallet size={17} />
          </span>
          <div className="min-w-0">
            <strong>Pocket Wallet</strong>
            <small>January 15, 2024</small>
          </div>
          <span className="amount">{php(SAMPLE_BALANCE)}</span>
        </div>
        <p className="metal-note">
          Design preview with sample figures. Top-up and Transfer here do not move real money.
        </p>
      </main>
      <MetalNav />
      {action && <ActionDialog key={action} action={action} onClose={() => setAction(null)} />}
    </div>
  );
}

function ActionDialog({ action, onClose }: { action: Action; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const title = action === "top-up" ? "Top-up Pocket Wallet" : "Transfer from Pocket Wallet";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (action === "transfer" && value > SAMPLE_BALANCE) {
      setError(`You can transfer up to ${php(SAMPLE_BALANCE)}.`);
      return;
    }
    setError("");
    setDone(true);
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="metal-dialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Available balance: {php(SAMPLE_BALANCE)}</DialogDescription>
        {done ? (
          <div className="metal-success" role="status">
            <CircleCheck size={44} />
            <strong>
              {action === "top-up" ? "Top-up" : "Transfer"} of {php(Number(amount))} entered
            </strong>
            <p>
              {action === "transfer" && recipient ? `To ${recipient}. ` : ""}
              This is a preview, so no money was moved and the balance stays the same.
            </p>
            <button type="button" className="gold-button w-full" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="metal-form" onSubmit={submit} noValidate>
            <label>
              <span>Amount (PHP)</span>
              <input
                className="metal-field"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="1"
                placeholder="0.00"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setError("");
                }}
              />
            </label>
            {action === "transfer" && (
              <label>
                <span>Send to (wallet ID or mobile number)</span>
                <input
                  className="metal-field"
                  maxLength={60}
                  required
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                />
              </label>
            )}
            {error && (
              <p className="metal-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="gold-button">
              {action === "top-up" ? "Confirm top-up" : "Confirm transfer"}
            </button>
            <button type="button" className="gold-button ghost" onClick={onClose}>
              Cancel
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
