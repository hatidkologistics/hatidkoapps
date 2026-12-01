import { useState } from "react";
import { Send, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

type WalletTransferProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function WalletTransfer({ open, onOpenChange }: WalletTransferProps) {
  const { account, refresh } = useAccount();
  const [recipientCode, setRecipientCode] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Tanging wallet credit (`balance`) ang puwedeng i-transfer; hindi ang reward balance
  const availableCredit = Number(account?.wallet?.balance ?? 0);

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = recipientCode.trim().toUpperCase();
    const num = Number(amount);

    if (!cleanCode) {
      toast.error("Ilagay ang wallet code ng pagpapadalhan.");
      return;
    }

    if (!Number.isFinite(num) || num <= 0) {
      toast.error("Maglagay ng valid na halaga.");
      return;
    }

    if (num > availableCredit) {
      toast.error(
        "Kulang ang iyong Wallet Credit. Hindi puwedeng i-transfer ang reward points/balance.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.rpc("transfer_user_pitaka", {
        p_recipient_wallet_code: cleanCode,
        p_amount: num,
        p_note: note.trim() || "User wallet credit transfer",
      });

      if (error) {
        throw new Error(error.message);
      }

      setRecipientCode("");
      setAmount("");
      setNote("");
      await refresh();
      onOpenChange(false);
      toast.success(`Naipadala ang ${money(num)} wallet credit sa ${cleanCode}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Hindi natuloy ang wallet credit transfer.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send size={17} />
            Transfer Wallet Credit
          </DialogTitle>
          <DialogDescription>
            Magpadala ng sarili mong <strong>Wallet Credit</strong> sa kapwa user (customer, rider,
            o seller) gamit ang kanilang Wallet Code.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleTransfer(e)} className="form-stack">
          <div className="notice text-xs flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>
              Available Wallet Credit: <strong>{money(availableCredit)}</strong>. Ang rewards ay
              hindi puwedeng i-transfer sa ibang user.
            </span>
          </div>

          <div>
            <label className="form-label" htmlFor="transfer-recipient-code">
              Recipient Wallet Code
            </label>
            <Input
              id="transfer-recipient-code"
              value={recipientCode}
              onChange={(e) => setRecipientCode(e.target.value.toUpperCase())}
              placeholder="Halimbawa: HK-654321"
              required
            />
          </div>

          <div>
            <label className="form-label" htmlFor="transfer-credit-amount">
              Amount (₱)
            </label>
            <Input
              id="transfer-credit-amount"
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Halimbawa: 100"
              required
            />
          </div>

          <div>
            <label className="form-label" htmlFor="transfer-credit-note">
              Message / Note (optional)
            </label>
            <Input
              id="transfer-credit-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Halimbawa: Bayad sa hatid o pabili"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gold" disabled={submitting}>
              {submitting ? "Transferring…" : "Send Wallet Credit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

