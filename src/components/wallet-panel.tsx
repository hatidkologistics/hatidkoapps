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

  const creditBalance = Number(account?.wallet?.balance ?? 0);
  const rewardBalance = Number(account?.wallet?.reward_balance ?? 0);
  const walletCode = account?.profile?.wallet_code ?? "HK-PENDING";

  return (
    <>
      <div className="wallet-panel">
        <div className="wallet-head">
          <div>
            <small className="text-xs opacity-80">Hatid Pitaka · {walletCode}</small>
            <div className="flex items-center gap-2 mt-0.5">
              <Wallet size={17} />
              <strong>{visible ? money(creditBalance) : "₱••••••"}</strong>
            </div>
            <small className="text-xs opacity-80">
              Reward Wallet: {visible ? money(rewardBalance) : "₱••••"} (Non-transferable)
            </small>
          </div>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setVisible((prev) => !prev)}
            aria-label="Toggle balance visibility"
          >
            <Eye size={15} />
          </Button>
        </div>

        <div className="wallet-actions mt-3 grid grid-cols-2 gap-2">
          {user ? (
            <>
              <Button
                type="button"
                size="sm"
                className="bg-white text-slate-900 hover:bg-slate-100"
                onClick={() => setAction("deposit")}
              >
                <Plus size={15} className="mr-1" />
                Cash In
              </Button>

              <Button
                type="button"
                size="sm"
                className="bg-white text-slate-900 hover:bg-slate-100"
                onClick={() => setAction("withdrawal")}
              >
                <ArrowUpRight size={15} className="mr-1" />
                Cash Out
              </Button>

              <Button
                type="button"
                size="sm"
                className="col-span-2 bg-white text-slate-900 hover:bg-slate-100"
                onClick={() => setTransferOpen(true)}
              >
                <Send size={15} className="mr-1" />
                Transfer to Pitaka
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                className="bg-white text-slate-900 hover:bg-slate-100"
                asChild
              >
                <Link to="/auth">
                  <Plus size={15} className="mr-1" />
                  Cash In
                </Link>
              </Button>

              <Button
                type="button"
                size="sm"
                className="bg-white text-slate-900 hover:bg-slate-100"
                asChild
              >
                <Link to="/auth">
                  <ArrowUpRight size={15} className="mr-1" />
                  Cash Out
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="mt-2">
          <Link to="/profile" className="text-xs underline opacity-90">
            View profile & wallet details
          </Link>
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

      {user && (
        <WalletTransfer
          open={transferOpen}
          onOpenChange={(open) => setTransferOpen(open)}
        />
      )}
    </>
  );
                  }
