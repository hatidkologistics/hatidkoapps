import { createFileRoute } from "@tanstack/react-router";
import { KycRoleOnboarding } from "@/components/kyc-role-onboarding";

export const Route = createFileRoute("/auth")({
  component: AuthRoutePage,
});

function AuthRoutePage() {
  return (
    <main className="page-container space-y-4 p-4">
      <section className="card">
        <KycRoleOnboarding />
      </section>
    </main>
  );
}
