import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeading } from "@/components/app-shell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/help")({
  head: () =>
    pageMeta(
      "Help center",
      "Get help with bookings, multi-stop deliveries, wallets, verification and account investigations.",
    ),
  component: Help,
});
function Help() {
  const entries = [
    [
      "How do I book a delivery?",
      "Choose a delivery service, add the pickup and recipient details, select a vehicle, and review the fare before confirming. Sign in is required to place a booking.",
    ],
    [
      "Can I deliver to several addresses?",
      "Yes. Choose Multi-stop to share one pickup across multiple recipients. Each drop-off has its own address and notes.",
    ],
    [
      "What is the minimum wallet balance for COD riders?",
      "Riders need at least ₱50.00 in their Pitaka to accept COD jobs. If your balance is lower, the acceptance is blocked and the shortfall is shown.",
    ],
    [
      "How do I cash in or cash out?",
      "Cash-in requests support GCash and Maya. Cash-out starts at ₱100.00. A request must be verified before a balance changes; submitting a request is not a completed transfer.",
    ],
    [
      "How is my identity protected?",
      "Only necessary verification details are collected with your consent. Documents are private, and sensitive ID numbers are masked.",
    ],
    [
      "What if my account is frozen or banned?",
      "Your account status screen shows the exact reason and any hold end date. You can request an investigation with your explanation and supporting information.",
    ],
    [
      "Are loans and passenger rides available?",
      "No. Both services are disabled by default and remain unavailable until the necessary regulatory permissions are active.",
    ],
  ];
  return (
    <AppShell>
      <PageHeading title="How can we help?" subtitle="A little guidance for your everyday hatid." />
      <div className="max-w-3xl">
        <Accordion type="single" collapsible>
          {entries.map(([question, answer], i) => (
            <AccordionItem key={i} value={String(i)}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <Button className="mt-6" asChild>
          <Link to="/auth">Sign in for account support</Link>
        </Button>
      </div>
    </AppShell>
  );
}
