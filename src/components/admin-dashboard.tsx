import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Gauge, History, Landmark, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { money, roundMoney } from "@/lib/hatid-rules";
import {
  configureBudgetStockMonitoring,
  getBudgetStockStatus,
  setSuperAdminBudget,
  transferBudgetToUser,
} from "@/lib/hatid.functions";

type StockStatus = Awaited<ReturnType<typeof getBudgetStockStatus>>;
type Recipient = { id: string; full_name: string; wallet_code: string; kyc_status: string };

const MAX_TRANSFER = 10000000;
const statusLabels: Record<StockStatus["status"], string> = {
  healthy: "Healthy",
  low_stock: "Low stock",
  critical: "Critical",
  disabled: "Monitoring off",
};
const statusHints: Record<StockStatus["status"], string> = {
  healthy: "The budget is above your low-stock level.",
  low_stock: "The budget is at or below your low-stock level. Plan a top-up.",
  critical: "The budget is at or below your critical level. Top up before sending more transfers.",
  disabled: "Stock monitoring is switched off, so no level warnings are shown.",
};
const failureText = (failure: unknown, fallback: string) =>
  failure instanceof Error && failure.message ? failure.message : fallback;
const newReference = () =>
  `TRF-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
const dateTime = (value: string) =>
  new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(new Date(value));

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const fetchStatus = useServerFn(getBudgetStockStatus);
  const status = useQuery({ queryKey: ["admin", "budget-status"], queryFn: () => fetchStatus() });
  const reload = () => queryClient.invalidateQueries({ queryKey: ["admin"] });

  if (status.isPending)
    return (
      <div className="admin-card" aria-busy="true">
        <p className="text-sm text-muted-foreground">Loading budget…</p>
      </div>
    );
  if (status.isError)
    return (
      <div className="admin-card">
        <p role="alert" className="text-sm text-destructive">
          {failureText(status.error, "Unable to load the budget.")}
        </p>
        <Button variant="outline" className="mt-3" onClick={() => void status.refetch()}>
          Try again
        </Button>
      </div>
    );
  const data = status.data;
  return (
    <div className="admin-grid">
      <BudgetCard status={data} onSaved={reload} />
      <MonitoringCard key={data.updated_at} status={data} onSaved={reload} />
      <TransferCard balance={Number(data.balance)} onSaved={reload} />
      <TransferHistory />
    </div>
  );
}

function BudgetCard({ status, onSaved }: { status: StockStatus; onSaved: () => Promise<void> }) {
  const balance = Number(status.balance);
  const target = Number(status.target_stock);
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const save = useServerFn(setSuperAdminBudget);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await onSaved();
      setAmount("");
      setNotes("");
      toast.success("Budget updated and recorded in the ledger.");
    },
    onError: (failure) => setError(failureText(failure, "Unable to update the budget.")),
  });
  const next = amount === "" ? null : roundMoney(Number(amount));
  const change = next === null ? 0 : roundMoney(next - balance);
  const fill = target > 0 ? Math.min(100, Math.round((balance / target) * 100)) : 0;
  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (next === null || !Number.isFinite(next) || next < 0) {
      setError("Enter a budget amount of ₱0.00 or more.");
      return;
    }
    if (change === 0) {
      setError("That is already the current budget.");
      return;
    }
    mutation.mutate({ data: { newBudget: next, notes } });
  }
  return (
    <section className="admin-card" aria-labelledby="budget-heading">
      <div className="admin-card-head">
        <h2 id="budget-heading">
          <Landmark size={17} />
          Management budget
        </h2>
        <span className={`status-pill ${status.status}`}>{statusLabels[status.status]}</span>
      </div>
      <p className="admin-balance" data-testid="budget-balance">
        {money(balance)}
      </p>
      <p className="text-xs text-muted-foreground">{statusHints[status.status]}</p>
      <div
        className="stock-meter"
        role="img"
        aria-label={`Budget is at ${fill}% of the target stock`}
      >
        <span style={{ width: `${fill}%` }} className={status.status} />
      </div>
      <div className="admin-stats">
        <div>
          <small>Target stock</small>
          <strong>{money(target)}</strong>
        </div>
        <div>
          <small>Low-stock level</small>
          <strong>{money(Number(status.low_stock_threshold))}</strong>
        </div>
        <div>
          <small>Critical level</small>
          <strong>{money(Number(status.critical_threshold))}</strong>
        </div>
      </div>
      <form className="form-stack mt-5" onSubmit={submit}>
        <label>
          <span className="form-label">Set budget to (₱)</span>
          <input
            className="form-control"
            type="number"
            inputMode="decimal"
            step=".01"
            min={0}
            max={99999999999.99}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label>
          <span className="form-label">Reason for the change (optional)</span>
          <input
            className="form-control"
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Monthly top-up"
          />
        </label>
        {next !== null && change !== 0 && Number.isFinite(change) && (
          <div className="quote-line">
            <span>Change to the budget</span>
            <strong className={change < 0 ? "text-destructive" : "text-success"}>
              {change > 0 ? "+" : "−"}
              {money(Math.abs(change))}
            </strong>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Update budget"}
        </Button>
      </form>
    </section>
  );
}

function MonitoringCard({
  status,
  onSaved,
}: {
  status: StockStatus;
  onSaved: () => Promise<void>;
}) {
  const [target, setTarget] = useState(String(status.target_stock));
  const [low, setLow] = useState(String(status.low_stock_threshold));
  const [critical, setCritical] = useState(String(status.critical_threshold));
  const [enabled, setEnabled] = useState(status.monitoring_enabled);
  const [error, setError] = useState("");
  const save = useServerFn(configureBudgetStockMonitoring);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await onSaved();
      toast.success("Stock monitoring settings saved.");
    },
    onError: (failure) => setError(failureText(failure, "Unable to save the settings.")),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const values = [target, low, critical].map((value) => roundMoney(Number(value)));
    const [targetStock = NaN, lowStockThreshold = NaN, criticalThreshold = NaN] = values;
    if (values.some((value) => !Number.isFinite(value) || value < 0)) {
      setError("Enter amounts of ₱0.00 or more.");
      return;
    }
    if (criticalThreshold > lowStockThreshold) {
      setError("The critical level cannot be higher than the low-stock level.");
      return;
    }
    mutation.mutate({
      data: { targetStock, lowStockThreshold, criticalThreshold, monitoringEnabled: enabled },
    });
  }
  return (
    <section className="admin-card" aria-labelledby="monitoring-heading">
      <div className="admin-card-head">
        <h2 id="monitoring-heading">
          <Gauge size={17} />
          Stock monitoring
        </h2>
      </div>
      <p className="text-xs text-muted-foreground">
        Choose when the budget should be flagged as running low.
      </p>
      <form className="form-stack mt-5" onSubmit={submit}>
        <label className="switch-row">
          <span>
            <strong>Monitor budget levels</strong>
            <small>Show low-stock and critical warnings on this page.</small>
          </span>
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            aria-label="Monitor budget levels"
          />
        </label>
        <label>
          <span className="form-label">Target stock (₱)</span>
          <input
            className="form-control"
            type="number"
            inputMode="decimal"
            step=".01"
            min={0}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            required
          />
        </label>
        <label>
          <span className="form-label">Low-stock level (₱)</span>
          <input
            className="form-control"
            type="number"
            inputMode="decimal"
            step=".01"
            min={0}
            value={low}
            onChange={(e) => setLow(e.target.value)}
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
