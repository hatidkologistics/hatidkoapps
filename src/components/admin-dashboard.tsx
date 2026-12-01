import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Wallet,
  Send,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";
import { ControllerPanel } from "./controller-panel";

export function AdminDashboard() {
  const { user, account, refresh } = useAccount();
  const queryClient = useQueryClient();
  const [targetWalletCode, setTargetWalletCode] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const rolesList = account?.roles ?? [];
  const isSuperAdmin = rolesList.includes("super_admin");

  const walletQuery = useQuery({
    queryKey: ["admin", "wallet", user?.id],
    enabled: !!user && isSuperAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallets")
        .select("id,balance,reward_balance,updated_at")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data as {
        id: string;
        balance: number;
        reward_balance?: number;
        updated_at: string;
      } | null;
    },
  });

  async function handleSuperAdminTransfer() {
    const cleanCode = targetWalletCode.trim().toUpperCase();
    const num = Number(amount);

    if (!cleanCode) {
      toast.error("Ilagay ang wallet code ng pagpapadalhan (customer, rider, o seller).");
      return;
    }

    if (!Number.isFinite(num) || num <= 0) {
      toast.error("Maglagay ng valid na halagang mas mataas sa 0.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.rpc("super_admin_transfer_to_user", {
        p_recipient_wallet_code: cleanCode,
        p_amount: num,
        p_note: note.trim() || "Super Admin wallet credit transfer",
      });

      if (error) {
        throw new Error(error.message);
      }

      setTargetWalletCode("");
      setAmount("");
      setNote("");
      await Promise.all([
        walletQuery.refetch(),
        queryClient.invalidateQueries({ queryKey: ["controller"] }),
        refresh(),
      ]);
      toast.success(`Naipadala ang ${money(num)} credit sa wallet ${cleanCode}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Hindi naipadala ang transfer sa user wallet.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="notice">
        <ShieldAlert size={17} className="inline mr-2" />
        Mag-sign in muna para ma-access ang Admin Wallet at Controller.
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="form-stack">
        <div className="notice">
          <ShieldAlert size={17} className="inline mr-2" />
          Ang Super Admin Wallet Transfer ay para lamang sa <strong>super_admin</strong>. Puwede
          kang mag-transfer ng sarili mong <strong>wallet credit</strong> (hindi rewards) sa{" "}
          <strong>My Pitaka</strong>.
        </div>
        <ControllerPanel />
      </div>
    );
  }

  const currentCredit = Number(walletQuery.data?.balance ?? account?.wallet?.balance ?? 0);

  return (
    <div className="form-stack">
      <section className="admin-card" aria-label="Super Admin Wallet Transfer">
        <div className="admin-card-head">
          <h2>
            <Wallet size={17} />
            Super Admin Wallet Transfer
          </h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              void walletQuery.refetch();
              void refresh();
            }}
          >
            <RefreshCw size={14} className="mr-1" />
            Refresh
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-1">
          Magpadala ng wallet credit sa kahit sinong app user (customer, rider, o seller) gamit
          ang kanilang Wallet Code.
        </p>

        <div className="admin-stats mt-3">
          <div>
            <small>Admin Credit Balance</small>
            <strong>{money(currentCredit)}</strong>
          </div>
          <div>
            <small>Admin Wallet Code</small>
            <strong>{account?.profile?.wallet_code ?? "—"}</strong>
          </div>
          <div>
            <small>Role Access</small>
            <strong>super_admin</strong>
          </div>
        </div>

        <div className="form-stack mt-4">
          <div>
            <label className="form-label" htmlFor="target-wallet-code">
              Recipient Wallet Code (Customer / Rider / Seller)
            </label>
            <Input
              id="target-wallet-code"
              value={targetWalletCode}
              onChange={(e) => setTargetWalletCode(e.target.value.toUpperCase())}
              placeholder="Halimbawa: HK-123456"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="admin-transfer-amount">
              Credit Amount (₱)
            </label>
            <Input
              id="admin-transfer-amount"
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Halimbawa: 250"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="admin-transfer-note">
              Note (optional)
            </label>
            <Input
              id="admin-transfer-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Incentive, load credit, o support adjustment"
            />
          </div>

          <Button
            type="button"
            variant="gold"
            disabled={submitting}
            onClick={() => void handleSuperAdminTransfer()}
          >
            <Send size={15} className="mr-1" />
            {submitting ? "Sending credit…" : "Transfer Credit to User"}
          </Button>
        </div>
      </section>

      <ControllerPanel />
    </div>
  );
}

            required
          />
        </label>
        <label>
          <span className="form-label">Critical level (₱)</span>
          <input
            className="form-control"
            type="number"
            inputMode="decimal"
            step=".01"
            min={0}
            value={critical}
            onChange={(e) => setCritical(e.target.value)}
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save monitoring settings"}
        </Button>
        <p className="text-xs text-muted-foreground">Last updated {dateTime(status.updated_at)}</p>
      </form>
    </section>
  );
}

function TransferCard({ balance, onSaved }: { balance: number; onSaved: () => Promise<void> }) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState(newReference);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);
  const results = useQuery({
    queryKey: ["admin", "recipients", term],
    enabled: term.length >= 2,
    queryFn: async () => {
      const pattern = `%${term}%`;
      const { data, error: failure } = await supabase
        .from("profiles")
        .select("id,full_name,wallet_code,kyc_status")
        .or(
          `full_name.ilike.${pattern},wallet_code.ilike.${pattern},mobile_number.ilike.${pattern}`,
        )
        .order("full_name")
        .limit(8);
      if (failure) throw failure;
      return data;
    },
  });
  const send = useServerFn(transferBudgetToUser);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: async () => {
      await onSaved();
      toast.success("Transfer sent and recorded.");
      setReview(false);
      setRecipient(null);
      setAmount("");
      setNotes("");
      setReference(newReference());
    },
    onError: (failure) => setError(failureText(failure, "Transfer failed. No money was moved.")),
  });
  const value = roundMoney(Number(amount));
  const restricted =
    recipient !== null && (recipient.kyc_status === "frozen" || recipient.kyc_status === "banned");
  function find(event: FormEvent) {
    event.preventDefault();
    setTerm(search.replace(/[^\p{L}\p{N} -]/gu, "").trim());
  }
  function openReview(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!recipient) {
      setError("Choose who receives the transfer.");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than ₱0.00.");
      return;
    }
    if (value > MAX_TRANSFER) {
      setError(`A single transfer cannot exceed ${money(MAX_TRANSFER)}.`);
      return;
    }
    if (value > balance) {
      setError(`The budget only has ${money(balance)} available.`);
      return;
    }
    const code = reference.trim();
    if (code.length < 3 || code.length > 120) {
      setError("The reference code must be 3 to 120 characters.");
      return;
    }
    setReview(true);
  }
  return (
    <section className="admin-card" aria-labelledby="transfer-heading">
      <div className="admin-card-head">
        <h2 id="transfer-heading">
          <Send size={17} />
          Send from budget to a Pitaka
        </h2>
      </div>
      <p className="text-xs text-muted-foreground">
        Available to send: <strong>{money(balance)}</strong>
      </p>
      {recipient ? (
        <div className="recipient-chip mt-5">
          <span>
            <strong>{recipient.full_name || "Unnamed account"}</strong>
            <small>
              {recipient.wallet_code} · {recipient.kyc_status}
            </small>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Choose a different recipient"
            onClick={() => setRecipient(null)}
          >
            <X />
          </Button>
        </div>
      ) : (
        <>
          <form className="recipient-search mt-5" onSubmit={find} role="search">
            <input
              className="form-control"
              aria-label="Find an account"
              placeholder="Name, wallet code or mobile number"
              maxLength={60}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" variant="outline" disabled={search.trim().length < 2}>
              <Search />
              Find
            </Button>
          </form>
          {term.length >= 2 && (
            <div className="recipient-results" aria-live="polite">
              {results.isPending ? (
                <p className="text-xs text-muted-foreground">Searching…</p>
              ) : results.isError ? (
                <p role="alert" className="text-xs text-destructive">
                  Unable to search accounts.
                </p>
              ) : results.data.length === 0 ? (
                <p className="text-xs text-muted-foreground">No account matches “{term}”.</p>
              ) : (
                results.data.map((row) => (
                  <Button
                    key={row.id}
                    variant="ghost"
                    className="recipient-option"
                    onClick={() => setRecipient(row)}
                  >
                    <span>
                      <strong>{row.full_name || "Unnamed account"}</strong>
                      <small>
                        {row.wallet_code} · {row.kyc_status}
                      </small>
                    </span>
                    <ArrowRight />
                  </Button>
                ))
              )}
            </div>
          )}
        </>
      )}
      <form className="form-stack mt-5" onSubmit={openReview}>
        {restricted && (
          <div className="notice">
            This account is {recipient?.kyc_status}. Check the account review before sending money
            to it.
          </div>
        )}
        <label>
          <span className="form-label">Amount (₱)</span>
          <input
            className="form-control"
            type="number"
            inputMode="decimal"
            step=".01"
            min={0.01}
            max={MAX_TRANSFER}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label>
          <span className="form-label">Reference code</span>
          <input
            className="form-control"
            minLength={3}
            maxLength={120}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            required
          />
        </label>
        <label>
          <span className="form-label">Notes (optional)</span>
          <input
            className="form-control"
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Why is this being sent?"
          />
        </label>
        {error && !review && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit">
          Review transfer <ArrowRight />
        </Button>
      </form>
      <Dialog
        open={review}
        onOpenChange={(open) => {
          if (!mutation.isPending) setReview(open);
        }}
      >
        <DialogContent className="modal-content">
          <DialogTitle>Confirm transfer</DialogTitle>
          <DialogDescription>
            This moves money out of the management budget right away and cannot be undone from this
            page.
          </DialogDescription>
          <div className="form-stack">
            <div className="quote-line">
              <span>To</span>
              <strong>
                {recipient?.full_name || "Unnamed account"} · {recipient?.wallet_code}
              </strong>
            </div>
            <div className="quote-line">
              <span>Reference</span>
              <strong className="break-all text-right">{reference.trim()}</strong>
            </div>
            <div className="quote-line">
              <span>Budget after transfer</span>
              <strong>{money(roundMoney(balance - value))}</strong>
            </div>
            <div className="quote-line quote-total">
              <span>Amount</span>
              <span className="text-primary">{money(value)}</span>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button
              disabled={mutation.isPending || !recipient}
              onClick={() => {
                if (!recipient) return;
                setError("");
                mutation.mutate({
                  data: {
                    targetUserId: recipient.id,
                    amount: value,
                    referenceCode: reference.trim(),
                    notes,
                  },
                });
              }}
            >
              {mutation.isPending ? "Sending…" : `Send ${money(value)}`}
            </Button>
            <Button variant="ghost" disabled={mutation.isPending} onClick={() => setReview(false)}>
              Go back
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function TransferHistory() {
  const history = useQuery({
    queryKey: ["admin", "transfers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_transfers")
        .select(
          "id,amount,reference_code,notes,admin_balance_before,admin_balance_after,target_balance_after,created_at,target:profiles!wallet_transfers_target_user_id_fkey(full_name,wallet_code)",
        )
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });
  return (
    <section className="admin-card" aria-labelledby="history-heading">
      <div className="admin-card-head">
        <h2 id="history-heading">
          <History size={17} />
          Recent transfers
        </h2>
        <span className="text-xs text-muted-foreground">Latest 20</span>
      </div>
      {history.isPending ? (
        <p className="text-sm text-muted-foreground">Loading transfers…</p>
      ) : history.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Unable to load the transfer history.
        </p>
      ) : history.data.length === 0 ? (
        <div className="empty-trips">
          <History size={34} />
          <p>No transfers yet</p>
          <small>Every transfer you send is listed here with its reference and balances.</small>
        </div>
      ) : (
        <ul className="audit-list">
          {history.data.map((row) => (
            <li key={row.id}>
              <div className="audit-main">
                <span>
                  <strong>{row.target?.full_name || "Unnamed account"}</strong>
                  <small>
                    {row.target?.wallet_code} · {dateTime(row.created_at)}
                  </small>
                </span>
                <strong className="text-primary">{money(Number(row.amount))}</strong>
              </div>
              <p>
                Ref <span className="break-all font-semibold">{row.reference_code}</span>
                {row.notes ? ` · ${row.notes}` : ""}
              </p>
              <p>
                Budget {money(Number(row.admin_balance_before))} →{" "}
                {money(Number(row.admin_balance_after))} · Recipient balance after{" "}
                {money(Number(row.target_balance_after))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
