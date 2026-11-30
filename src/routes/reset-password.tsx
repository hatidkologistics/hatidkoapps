import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/reset-password")({
  head: () => pageMeta("Reset password", "Securely reset your HATID KO APPS account password."),
  component: Reset,
});
function Reset() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8 || password !== confirm) {
      setMessage("Passwords must match and contain at least 8 characters.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(
      error ? error.message : "Password updated. You can now sign in with your new password.",
    );
    setBusy(false);
  }
  return (
    <AppShell>
      <div className="max-w-md mx-auto">
        <PageHeading
          title="Reset your password"
          subtitle="A fresh start for your secure account."
        />
        {!recovery ? (
          <div className="notice">
            Open the recovery link from your password reset email to continue.
          </div>
        ) : (
          <form className="form-stack" onSubmit={(e) => void submit(e)}>
            <input
              className="form-control"
              aria-label="New password"
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              className="form-control"
              aria-label="Confirm new password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
            <Button type="submit" disabled={busy}>
              Update password
            </Button>
          </form>
        )}
        {message && (
          <p role="status" className="notice mt-4">
            {message}
          </p>
        )}
      </div>
    </AppShell>
  );
}
