import { Link } from "@tanstack/react-router";
import { Wallet, Plus, ArrowUpRight, Eye, EyeOff, Send, Gift } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";
import { WalletAction } from "./wallet-action";
import { WalletTransfer } from "./wallet-transfer";

export function WalletPanel() {
  const [visible, setVisible] = useState(true);
  const { user, account } = useAccount();
  const [action, setAction] = useState<"deposit" | "withdrawal" | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);

  const creditBalance = Number(account?.wallet?.balance ?? 0);
  const rewardBalance = Number(account?.wallet?.reward_balance ?? 0);

  return (
    <>
      <div className="wallet-panel">
        <div className="wallet-label">
          <span className="flex items-center gap-2">
            <Wallet size={17} />
            My Pitaka
          </span>
          <Button
            type="button"
            variant="wallet"
            size="icon"
            aria-label="Toggle balance visibility"
            onClick={() => setVisible((value) => !value)}
          >
            {visible ? <Eye /> : <EyeOff />}
          </Button>
        </div>
        <div className="balance">{visible ? money(creditBalance) : "₱ ••••••"}</div>
        <p className="wallet-id">
          {user
            ? (account?.profile.wallet_code ?? "Loading wallet…")
            : "Sign in to access your wallet"}
        </p>
        {user && (
          <p className="wallet-reward">
            <Gift size={14} />
            Reward Wallet: <strong>{visible ? money(rewardBalance) : "₱ ••••"}</strong>
            <span>· hindi naita-transfer</span>
          </p>
        )}
        <div className="wallet-actions">
          {user ? (
            <>
              <Button type="button" variant="gold" onClick={() => setAction("deposit")}>
                <Plus />
                Cash In
              </Button>
              <Button type="button" variant="wallet" onClick={() => setAction("withdrawal")}>
                <ArrowUpRight />
                Cash Out
              </Button>
              <Button
                type="button"
                variant="wallet"
                className="col-span-2"
                onClick={() => setTransferOpen(true)}
              >
                <Send />
                Transfer to Pitaka
              </Button>
            </>
          ) : (
            <>
              <Button variant="gold" asChild>
                <Link to="/auth">
                  <Plus />
                  Cash In
                </Link>
              </Button>
              <Button variant="wallet" asChild>
                <Link to="/auth">
                  <ArrowUpRight />
                  Cash Out
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>

      {user && action && (
        <WalletAction
          key={action}
          type={action}
          open
          onOpenChange={(open) => {
            if (!open) setAction(null);
          }}
        />
      )}
      {user && <WalletTransfer open={transferOpen} onOpenChange={setTransferOpen} />}
    </>
  );
}
