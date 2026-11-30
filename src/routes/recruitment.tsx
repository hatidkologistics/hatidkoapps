import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/recruitment")({
  head: () =>
    pageMeta(
      "Become a partner",
      "Join HATID KO APPS as a verified rider, seller or customer with privacy-safe recruitment.",
    ),
  component: Recruitment,
});
const requirements: Record<string, string[]> = {
  "Motorcycle / Car": [
    "Valid driver’s license",
    "Updated OR/CR",
    "NBI, police or barangay clearance",
    "Vehicle photo",
    "Live face selfie",
    "Signed rider agreement",
  ],
  "Bicycle / E-Bike": [
    "One valid ID",
    "Barangay clearance or proof of residence",
    "Bicycle / E-Bike photo",
    "Live face selfie",
    "Signed rider agreement",
  ],
  Seller: [
    "One valid government ID",
    "Barangay clearance or store / DTI information",
    "Live face selfie",
  ],
  Customer: ["Verified mobile number", "Live face selfie", "One valid ID for COD bookings"],
};
function Recruitment() {
  const [role, setRole] = useState("Motorcycle / Car");
  const [consent, setConsent] = useState(false);
  return (
    <AppShell>
      <PageHeading title="Grow with Hatid Ko" subtitle="Your hustle deserves a trusted partner." />
      <div className="max-w-2xl">
        <div className="category-bar">
          {Object.keys(requirements).map((item) => (
            <Button
              key={item}
              variant={item === role ? "default" : "outline"}
              onClick={() => setRole(item)}
            >
              {item}
            </Button>
          ))}
        </div>
        <div className="section-heading">
          <h2>Your verification checklist</h2>
          <ShieldCheck className="text-success" size={22} />
        </div>
        <ul className="form-stack">
          {requirements[role]?.map((item) => (
            <li key={item} className="flex gap-3 items-center border-b border-border pb-3 text-sm">
              <ShieldCheck size={17} className="text-primary" />
              {item}
            </li>
          ))}
        </ul>
        <div className="notice mt-6">
          Documents are private and accessible only to authorized reviewers. ID numbers are masked.
          Automatic approval requires complete documents and a clear account status.
        </div>
        <label className="flex gap-3 text-xs leading-6 my-6">
          <input
            type="checkbox"
            className="mt-1 accent-primary"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>
            I consent to the use of necessary identity information for account verification, as
            described in the{" "}
            <Link to="/privacy" className="text-primary underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        <Button disabled={!consent} asChild>
          <Link to="/auth">
            Sign in to start verification <ArrowRight />
          </Link>
        </Button>
      </div>
    </AppShell>
  );
}
