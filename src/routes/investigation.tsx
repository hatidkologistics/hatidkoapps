import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/investigation")({
  head: () =>
    pageMeta(
      "Account investigation",
      "View account restriction reasons, hold dates and request a fair investigation.",
    ),
  component: Investigation,
});
function Investigation() {
  return (
    <AppShell>
      <PageHeading
        title="Account status & investigation"
        subtitle="Clear reasons. A fair review. A path forward."
      />
      <div className="page-empty">
        <ShieldCheck size={48} />
        <h2>Your account deserves clarity</h2>
        <p>
          Sign in to view any account restrictions, the exact reason, hold dates and your
          investigation requests.
        </p>
        <Button asChild>
          <Link to="/auth">Sign in to check account status</Link>
        </Button>
      </div>
    </AppShell>
  );
}
