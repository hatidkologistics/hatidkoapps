import { Link } from "@tanstack/react-router";
import { Wallet, Plus, ArrowUpRight, Eye, Send } from "lucide-react";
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

  return (
    <>
      <div className="wallet-panel">
        <div className="wallet-label">
          <span className="flex items-center gap-2">
            <Wallet size={17} />
            My Pitaka
          </span>
          <Button
            variant="wallet"
            size="icon"
            aria-label="Toggle balance visibility"
            onClick={() => setVisible((value) => !value)}
          >
            <Eye />
          </Button>
        </div>
        <div className="balance">
          {visible ? money(Number(account?.wallet?.balance ?? 0)) : "₱ ••••••"}
        </div>
        <p className="wallet-id">
          {user
            ? (account?.profile.wallet_code ?? "Loading wallet…")
            : "Sign in to access your wallet"}
        </p>
        <div className="wallet-actions">
          {user ? (
            <>
              <Button variant="gold" onClick={() => setAction("deposit")}>
                <Plus />
                Cash In
              </Button>
              <Button variant="wallet" onClick={() => setAction("withdrawal")}>
                <ArrowUpRight />
                Cash Out
              </Button>
              <Button
                variant="wallet"
                className="col-span-2"
                onClick={() => setTransferOpen(true)}
              >
                <Send size={15} />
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
      {action && (
        <WalletAction
          key={action}
          type={action}
          open
          onOpenChange={(open) => {
            if (!open) setAction(null);
          }}
        />
      )}
      {user && (
        <WalletTransfer
          open={transferOpen}
          onOpenChange={(open) => setTransferOpen(open)}
        />
      )}
    </>
  );
      }
