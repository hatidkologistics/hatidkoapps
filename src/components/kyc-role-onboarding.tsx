import { Link } from "@tanstack/react-router";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "./account-provider";

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  rider: "Rider",
  seller: "Seller",
};

const STATUS_LABELS: Record<string, string> = {
  unverified: "Hindi pa verified",
  pending: "Naghihintay ng review",
  approved: "Verified",
  rejected: "Hindi naaprubahan",
  frozen: "Naka-hold ang account",
  banned: "Naka-restrict ang account",
};

// Verification status comes from the account's protected profile and roles; this
// component only displays it and never decides who is exempt.
export function KycRoleOnboarding() {
  const { user, account } = useAccount();

  if (!user) {
    return (
      <div className="form-stack">
        <h3 className="flex items-center gap-2">
          <ShieldCheck size={17} className="text-primary" />
          Account Verification
        </h3>
        <p className="text-xs text-muted-foreground">
          Mag-sign in muna upang makita ang verification status mo bilang Customer, Rider, o Seller.
        </p>
        <Button asChild variant="outline">
          <Link to="/auth">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (!account) {
    return <p className="text-xs text-muted-foreground">Nilo-load ang verification status…</p>;
  }

  const roles = account.roles.filter((role) => role in ROLE_LABELS);
  const status = account.profile.kyc_status;

  if (account.profile.kyc_exempt && status === "approved") {
    return (
      <div className="form-stack">
        <h3 className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-success" />
          KYC Exempt &amp; Verified Account
        </h3>
        <p className="text-xs text-muted-foreground">
          Hindi na kailangan ng selfie o requirements upload para sa <strong>{user.email}</strong>.
          Active ang account na ito bilang:
        </p>
        <ul className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <li key={role} className="status-pill healthy">
              {ROLE_LABELS[role]}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild variant="outline">
            <Link to="/deliveries">Deliveries</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/seller">Hatid Mart store</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-stack">
      <h3 className="flex items-center gap-2">
        <ShieldCheck size={17} className="text-primary" />
        Account Verification
      </h3>
      <p className="text-xs text-muted-foreground">
        Status: <strong>{STATUS_LABELS[status] ?? status}</strong>
        {roles.length > 0 && <> · Roles: {roles.map((role) => ROLE_LABELS[role]).join(", ")}</>}
      </p>
      {status !== "approved" && (
        <Button asChild>
          <Link to="/recruitment">Tingnan ang verification requirements</Link>
        </Button>
      )}
    </div>
  );
}
