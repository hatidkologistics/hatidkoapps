import { Link, useLocation } from "@tanstack/react-router";
import {
  Bike,
  ShoppingBag,
  Wallet,
  Bell,
  MapPin,
  CircleHelp,
  ChevronDown,
  UserRound,
  BookOpen,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Brand } from "./brand";
import { useAccount } from "./account-provider";
import { SupportChat } from "./support-chat";
import { HowToUse } from "./how-to-use";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [panel, setPanel] = useState<"notifications" | "help" | "role" | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const { user, account, activeRole, setActiveRole, signOut } = useAccount();
  const links = [
    { to: "/" as const, title: "Hatid Express", icon: Bike },
    { to: "/mart" as const, title: "Hatid Mart", icon: ShoppingBag },
    { to: "/profile" as const, title: "Pitaka & Profile", icon: Wallet },
  ];
  return (
    <>
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" aria-label="HATID KO APPS home">
            <Brand />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((item) => (
              <Link key={item.to} to={item.to} className={pathname === item.to ? "active" : ""}>
                <item.icon size={17} />
                {item.title}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="How to Use / Gabay" title="How to Use / Gabay" onClick={() => setGuideOpen(true)}>
              <BookOpen size={19} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() => setPanel("notifications")}
            >
              <Bell size={19} />
            </Button>
            <Button variant="outline" className="desktop-signin" onClick={() => setPanel("role")}>
              <UserRound />{" "}
              {user
                ? activeRole === "super_admin"
                  ? "Management"
                  : activeRole.charAt(0).toUpperCase() + activeRole.slice(1)
                : "Sign in"}{" "}
              <ChevronDown />
            </Button>
            {user && (
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Account menu"
                onClick={() => setPanel("role")}
              >
                <UserRound />
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="app-main">
        {children}
        <footer className="app-footer">
          <span>© 2026 HATID KO APPS · Made for the Philippines</span>
          <div>
            <Button variant="link" className="h-auto p-0 text-xs" onClick={() => setGuideOpen(true)}><BookOpen size={14} />How to Use / Gabay</Button>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/pocket-wallet">Pocket Wallet preview</Link>
            <span className="hidden md:inline">Hatid Ko Platform Management</span>
          </div>
        </footer>
      </main>
      <nav className="bottom-nav" aria-label="Bottom navigation">
        {links.map((item) => (
          <Link key={item.to} to={item.to} className={pathname === item.to ? "active" : ""}>
            <item.icon />
            {item.title}
          </Link>
        ))}
      </nav>
      <Button className="help-float" onClick={() => setPanel("help")} aria-label="Customer support">
        <CircleHelp />
        <span>Need a hand?</span>
      </Button>
      <Dialog
        open={panel !== null}
        onOpenChange={(open) => {
          if (!open) setPanel(null);
        }}
      >
        <DialogContent className="modal-content">
          <DialogTitle>
            {panel === "notifications"
              ? "Your notifications"
              : panel === "role"
                ? "Choose your account"
                : "Hatid Ko Support"}
          </DialogTitle>
          <DialogDescription>
            {panel === "notifications"
              ? "Booking, wallet and account updates."
              : panel === "role"
                ? "One account for everything you need."
                : "Your everyday kasama, whenever you need a hand."}
          </DialogDescription>
          {panel === "notifications" ? (
            <div className="page-empty !py-8">
              <Bell size={36} />
              <h2>All caught up</h2>
              <p>
                {user
                  ? "Your account and delivery updates appear here."
                  : "Sign in to receive delivery and account updates."}
              </p>
              <Button asChild>
                <Link to={user ? "/deliveries" : "/auth"}>
                  {user ? "View deliveries" : "Sign in"}
                </Link>
              </Button>
            </div>
          ) : panel === "role" ? (
            <div className="form-stack">
              {user ? (
                <>
                  {account?.roles.map((role) => (
                    <Button
                      key={role}
                      variant={activeRole === role ? "default" : "outline"}
                      onClick={() => {
                        setActiveRole(role);
                        setPanel(null);
                      }}
                    >
                      {role === "super_admin"
                        ? "Platform management"
                        : role.charAt(0).toUpperCase() + role.slice(1)}
                    </Button>
                  ))}
                  {account?.roles.includes("super_admin") && (
                    <Button variant="outline" asChild>
                      <Link to="/admin">Open management dashboard</Link>
                    </Button>
                  )}
                  <Button variant="outline" asChild>
                    <Link to="/recruitment">Apply as rider or seller</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setPanel(null);
                      void signOut();
                    }}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <Button asChild>
                  <Link to="/auth">Sign in or create an account</Link>
                </Button>
              )}
              <p className="text-xs text-muted-foreground">
                Seller and rider access requires verification. Management access is restricted.
              </p>
            </div>
          ) : (
            <SupportChat />
          )}
        </DialogContent>
      </Dialog>
      <HowToUse open={guideOpen} onOpenChange={setGuideOpen} />
    </>
  );
}
export function PageHeading({
  title,
  subtitle,
  location = false,
}: {
  title: string;
  subtitle: string;
  location?: boolean;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {location && (
        <span className="location flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin size={14} className="text-primary" />
          Philippines <ChevronDown size={12} />
        </span>
      )}
    </div>
  );
}
