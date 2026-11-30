import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeading } from "@/components/app-shell";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta(
      "Terms of Service",
      "HATID KO APPS delivery, marketplace, wallet, verification and account review terms.",
    ),
  component: Terms,
});
function Terms() {
  return (
    <AppShell>
      <div className="legal-copy">
        <PageHeading
          title="Terms of Service"
          subtitle="Effective November 28, 2026 · Hatid Ko Platform Management"
        />
        <p>
          By using HATID KO APPS, you agree to provide accurate information and use delivery,
          marketplace and wallet services lawfully. These terms require review and approval by
          platform management and Philippine legal counsel before public operations.
        </p>
        <h2>Bookings and marketplace orders</h2>
        <p>
          Review addresses, recipients, items, vehicle capacity and the quoted fare before booking.
          Do not send prohibited, unsafe or illegally obtained goods. Multi-stop bookings share one
          pickup and have separate recipient addresses. An estimate is not a guaranteed delivery
          time or distance-based final fare.
        </p>
        <h2>Wallet and payments</h2>
        <p>
          Amounts are shown in Philippine pesos (₱). Cash-in and cash-out requests require
          verification; submitting a request is not proof that money has transferred. The minimum
          cash-out is ₱100.00. COD requires an approved customer verification status. Riders need at
          least ₱50.00 in their wallet to accept COD jobs.
        </p>
        <h2>Rates and cancellation</h2>
        <p>
          When Holiday Mode is active, a 3% fare adjustment is disclosed before confirmation. Rider
          deductions are 8% for direct partners and 9% for referred partners on normal days, rising
          to 11% and 12% on holidays. Cancellation is free while searching; after acceptance the fee
          is 1% of fare, split equally between the affected rider and platform.
        </p>
        <h2>Partner verification and agreement</h2>
        <p>
          Riders and sellers must submit their required identity and supporting documents with
          consent. Riders must sign the digital agreement before going online. Document completeness
          checks are not a guarantee of authenticity. Fraud, estafa, qualified theft, and
          falsification may be investigated and referred to the PNP or NBI when appropriate, with
          due process.
        </p>
        <h2>Passenger services and credit</h2>
        <p>
          Passenger rides and credit loans are disabled unless required permits and accreditations
          are active. If credit is authorized, both short-term (15 days by default) and long-term
          (45 days by default) loans disclose 10% interest before a request. A ₱1,000 principal has
          ₱100 interest and ₱1,100 total repayable. Loans require owner approval and eligibility; no
          abusive, threatening or humiliating debt collection is permitted.
        </p>
        <h2>Account restrictions and investigations</h2>
        <p>
          Restrictions must show their exact reason and any hold end date. You may submit an
          explanation and supporting details for review. Only authorized management may restore or
          uphold a restriction. Do not disclose personal owner information; platform communications
          use Hatid Ko Platform Management.
        </p>
        <h2>Support and account closure</h2>
        <p>
          The AI assistant provides guidance, not binding legal, lending, financial or identity
          decisions. Account deletion requests are reviewed for remaining balances, outstanding
          deliveries, disputes and legally required records. Contact account support for assistance.
        </p>
      </div>
    </AppShell>
  );
}
