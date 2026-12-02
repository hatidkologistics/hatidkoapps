import { createFileRoute } from "@tanstack/react-router";
import { WalletPanel } from "@/components/wallet-panel";
import { KycRoleOnboarding } from "@/components/kyc-role-onboarding";

export const Route = createFileRoute("/profile")({
  component: ProfileRoutePage,
});

function ProfileRoutePage() {
  return (
    <main className="page-container space-y-4 p-4">
      <section className="card">
        <WalletPanel />
      </section>

      <section className="card">
        <KycRoleOnboarding />
      </section>
    </main>
  );
}
