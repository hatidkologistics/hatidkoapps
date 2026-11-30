import { createFileRoute, Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/deliveries")({
  head: () =>
    pageMeta(
      "My deliveries",
      "Track your active deliveries, multi-stop bookings and completed trips.",
    ),
  component: Deliveries,
});
function Deliveries() {
  return (
    <AppShell>
      <PageHeading title="Your deliveries" subtitle="Every pickup. Every stop. All in one place." />
      <div className="page-empty">
        <Package size={48} />
        <h2>Keep an eye on your hatid</h2>
        <p>Sign in to see live booking updates and delivery history.</p>
        <Button asChild>
          <Link to="/auth">Sign in to view deliveries</Link>
        </Button>
      </div>
    </AppShell>
  );
}
