import { createFileRoute, Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { AdminDashboard } from "@/components/admin-dashboard";
import { useAccount } from "@/components/account-provider";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/admin")({
  head: () => pageMeta("Platform management", "Restricted HATID KO platform management access."),
  component: Admin,
});
function Admin() {
  const { user, loading, account } = useAccount();
  const checking = loading || (!!user && !account);
  const allowed = !!account?.roles.includes("super_admin");
  return (
    <AppShell>
      <PageHeading
        title="Hatid Ko Platform Management"
        subtitle={
          allowed
            ? "Budget, stock levels and wallet transfers."
            : "Authorized management access only."
        }
      />
      {checking ? (
        <div className="page-empty" aria-busy="true">
          <p>Checking your access…</p>
        </div>
      ) : allowed ? (
        <AdminDashboard />
      ) : (
        <div className="page-empty">
          <LockKeyhole size={48} />
          <h2>Management access required</h2>
          <p>
            Owner wallets, account reviews and platform controls are restricted to authorized
            administrators.
          </p>
          {user ? (
            <Button asChild variant="outline">
              <Link to="/">Back to home</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/auth">Sign in to continue</Link>
            </Button>
          )}
        </div>
      )}
    </AppShell>
  );
}
