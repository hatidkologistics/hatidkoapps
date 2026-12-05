import { createFileRoute, Link } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
import { useAccount } from "@/components/account-provider";
import { SellerProducts } from "@/components/seller-products";
export const Route = createFileRoute("/seller")({
  head: () =>
    pageMeta("Seller portal", "Manage your Hatid Mart products, inventory and incoming orders."),
  component: Seller,
});
function Seller() {
  const { user, account } = useAccount();
  const verifiedSeller =
    !!user && !!account?.roles.includes("seller") && account.profile.kyc_status === "approved";
  if (user && verifiedSeller)
    return (
      <AppShell>
        <PageHeading
          title="Your Hatid Mart store"
          subtitle="Add a product, let AI draft the description, then list it."
        />
        <SellerProducts userId={user.id} />
      </AppShell>
    );
  return (
    <AppShell>
      <PageHeading title="Your Hatid Mart store" subtitle="Small business. Big possibilities." />
      <div className="page-empty">
        <Store size={48} />
        <h2>Bring your business to Hatid Mart</h2>
        <p>Verified sellers can publish products and receive delivery-ready orders.</p>
        <Button asChild>
          <Link to="/recruitment">Register your store</Link>
        </Button>
      </div>
    </AppShell>
  );
}
