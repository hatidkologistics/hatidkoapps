import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Star,
  Gift,
  FileCheck,
  ChevronRight,
  UserRound,
  History,
  LockKeyhole,
} from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { WalletPanel } from "@/components/wallet-panel";
import { ControllerPanel } from "@/components/controller-panel";
import { KycRoleOnboarding } from "@/components/kyc-role-onboarding";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/profile")({
  head: () =>
    pageMeta(
      "Pitaka & Profile",
      "Manage your Hatid Ko wallet, account verification, ratings, referrals and delivery history.",
    ),
  component: Profile,
});

function Profile() {
  return (
    <AppShell>
      <PageHeading
        title="Pitaka & Profile"
        subtitle="Your wallet, your account, your everyday kasama."
      />
      <div className="profile-grid">
        <div>
          <WalletPanel />
          <section className="profile-section">
            <div className="section-heading">
              <h2>Recent transactions</h2>
              <History size={18} className="text-muted-foreground" />
            </div>
            <div className="page-empty !py-9">
              <History size={35} />
              <h2>No transactions yet</h2>
              <p>Your cash-ins, payments and earnings will appear here.</p>
            </div>
          </section>
          <div className="notice">
            <LockKeyhole size={17} className="inline mr-2" />
            Minimum cash-out: ₱100.00. Cash-in and cash-out requests are verified before any wallet
            balance changes.
          </div>
        </div>
        <div>
          <section className="info-panel !mt-0">
            <div className="flex gap-3 items-center">
              <div className="service-icon">
                <UserRound />
              </div>
              <div>
                <h3>Welcome to Hatid Ko</h3>
                <p className="text-xs text-muted-foreground mt-1">Sign in to make it yours</p>
              </div>
            </div>
            <Button asChild className="w-full mt-4">
              <Link to="/auth">Sign in or create an account</Link>
            </Button>
          </section>
          <section className="info-panel">
            <div className="flex items-center gap-2">
              <Star size={18} className="text-gold" />
              <h3>Bronze · Starter</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Your journey starts with your first completed delivery.
            </p>
            <div className="flex justify-between mt-4 text-xs">
              <span>0 completed trips</span>
              <span>No ratings yet</span>
            </div>
          </section>
          <section className="info-panel">
            <KycRoleOnboarding />
          </section>
          <div className="mt-4">
            <ControllerPanel />
          </div>
          <section className="profile-section">
            {[
              { to: "/recruitment" as const, icon: ShieldCheck, label: "Verify my account" },
              { to: "/recruitment" as const, icon: FileCheck, label: "Rider & seller recruitment" },
              { to: "/auth" as const, icon: Gift, label: "Invite friends & earn" },
              {
                to: "/investigation" as const,
                icon: LockKeyhole,
                label: "Account status & investigation",
              },
            ].map((item) => (
              <Button key={item.label} variant="ghost" className="list-item" asChild>
                <Link to={item.to}>
                  <span>
                    <item.icon size={18} className="text-primary" />
                    {item.label}
                  </span>
                  <ChevronRight size={16} />
                </Link>
              </Button>
            ))}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
