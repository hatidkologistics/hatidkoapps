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

const WALLET_CODE_REGEX = /^[A-Z0-9-]{4,32}$/;

export function WalletTransfer({ open, onOpenChange }: WalletTransferProps) {
  const { account, refresh } = useAccount();
  const [recipientCode, setRecipientCode] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());

  const rawBalance = Number(account?.wallet?.balance ?? 0);
  const availableCredit =
    Number.isFinite(rawBalance) && rawBalance > 0 ? rawBalance : 0;

  const profileWithCode = account?.profile as { wallet_code?: string } | null | undefined;
  const ownWalletCode = (profileWithCode?.wallet_code ?? "")
    .trim()
    .toUpperCase();

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const cleanCode = recipientCode.trim().toUpperCase();
    const num = Number(amount);
    const cleanNote = note.trim().slice(0, 140);

    if (!cleanCode || !WALLET_CODE_REGEX.test(cleanCode)) {
      toast.error(
        "Maglagay ng valid na Recipient Wallet Code (hal. ET-RIDER1).",
      );
      return;
    }

    if (ownWalletCode && cleanCode === ownWalletCode) {
      toast.error("Hindi puwedeng mag-transfer ng credit sa sarili mong wallet.");
      return;
    }

    if (!Number.isFinite(num) || num <= 0) {
      toast.error("Maglagay ng valid na halagang mas mataas sa ₱0.");
      return;
    }

    if (num > availableCredit) {
      toast.error(
        "Kulang ang iyong Wallet Credit. Ang reward balance ay hindi puwedeng i-transfer.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.rpc("transfer_user_pitaka", {
        p_recipient_wallet_code: cleanCode,
        p_amount: num,
        p_request: requestId,
        p_notes: cleanNote || "Ebyahetap user wallet credit transfer",
      });

      if (error) {
        throw new Error(error.message);
      }

      setRequestId(crypto.randomUUID());
      setRecipientCode("");
      setAmount("");
      setNote("");
      await refresh();
      onOpenChange(false);
      toast.success(`Naipadala ang ${money(num)} wallet credit sa ${cleanCode}.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Hindi natuloy ang wallet credit transfer.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send size={17} />
            Transfer Wallet Credit
          </DialogTitle>
          <DialogDescription>
            Magpadala ng sarili mong <strong>Wallet Credit</strong> sa kapwa
            user (customer, rider, o seller) gamit ang kanilang Wallet Code.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleTransfer(e)} className="form-stack">
          <div className="notice flex items-start gap-2 text-xs">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              Available Wallet Credit: <strong>{money(availableCredit)}</strong>.
              Ang reward balance ay nakahiwalay at hindi puwedeng i-transfer.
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
              placeholder="Halimbawa: ET-RIDER1"
              maxLength={32}
              disabled={submitting}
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
              placeholder="Halimbawa: 50"
              disabled={submitting}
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
              maxLength={140}
              disabled={submitting}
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
            <Button type="submit" disabled={submitting}>
              {submitting ? "Transferring…" : "Send Wallet Credit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
