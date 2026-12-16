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
  Sparkles,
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
    { to: "/" as const, title: "Biyahe Express", icon: Bike },
    { to: "/ebyahetap" as const, title: "E-byahe Hub", icon: Sparkles },
    { to: "/mart" as const, title: "E-byahe Mart", icon: ShoppingBag },
    { to: "/profile" as const, title: "Pitaka & Profile", icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#0B132B] text-white">
      <header className="app-header border-b border-[#D4AF37]/30 bg-[#0B132B]/95 text-white backdrop-blur">
        <div className="header-inner">
          <Link to="/" aria-label="E-byahe Tap home" className="flex items-center gap-2">
            <Brand />
            <span className="hidden rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[#D4AF37] sm:inline-block">
              E-BYAHE TAP
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    isActive
                      ? "active !border-[#D4AF37] !bg-[#D4AF37]/15 !text-[#D4AF37]"
                      : "!text-slate-200 hover:!text-[#D4AF37]"
                  }
                >
                  <item.icon size={17} />
                  {item.title}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="How to Use / Gabay"
              title="How to Use / Gabay"
              className="text-[#D4AF37] hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
              onClick={() => setGuideOpen(true)}
            >
              <BookOpen size={19} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="text-[#D4AF37] hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
              onClick={() => setPanel("notifications")}
            >
              <Bell size={19} />
            </Button>

            <Button
              variant="outline"
              className="desktop-signin border-[#D4AF37]/60 bg-[#131E3A] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B132B]"
              onClick={() => setPanel("role")}
            >
              <UserRound />{" "}
              {user
                ? activeRole === "super_admin"
                  ? "Super Admin"
                  : activeRole.charAt(0).toUpperCase() + activeRole.slice(1)
                : "Sign in"}{" "}
              <ChevronDown />
            </Button>

            {user && (
              <Button
                variant="ghost"
                size="icon"
                className="text-[#D4AF37] hover:bg-[#D4AF37]/15 md:hidden"
                aria-label="Account menu"
                onClick={() => setPanel("role")}
              >
                <UserRound />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="app-main bg-[#0B132B] text-white">
        {children}

        <footer className="app-footer border-t border-[#D4AF37]/25 bg-[#091024] text-slate-300">
          <span className="font-semibold text-[#D4AF37]">
            © 2026 E-byahe Tap · Your Everyday Biyahe Companion
          </span>
          <div>
            <Button
              variant="link"
              className="h-auto p-0 text-xs text-[#D4AF37]"
              onClick={() => setGuideOpen(true)}
            >
              <BookOpen size={14} />
              How to Use / Gabay
            </Button>
            <Link to="/ebyahetap" className="text-[#D4AF37] hover:underline">
              E-byahe Tap Hub
            </Link>
            <Link to="/privacy" className="hover:text-[#D4AF37]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#D4AF37]">
              Terms of Service
            </Link>
            <Link to="/pocket-wallet" className="hover:text-[#D4AF37]">
              Pocket Wallet
            </Link>
          </div>
        </footer>
      </main>

      <nav
        className="bottom-nav border-t border-[#D4AF37]/30 bg-[#0B132B]/95 text-slate-300 backdrop-blur"
        aria-label="Bottom navigation"
      >
        {links.map((item) => {
          const isActive = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={
                isActive
                  ? "active !text-[#D4AF37]"
                  : "!text-slate-300 hover:!text-[#D4AF37]"
              }
            >
              <item.icon />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <Button
        className="help-float border border-[#D4AF37] bg-[#D4AF37] font-bold text-[#0B132B] shadow-lg hover:bg-[#e3c14d]"
        onClick={() => setPanel("help")}
        aria-label="E-byahe Tap support"
      >
        <CircleHelp />
        <span>Need a hand?</span>
      </Button>

      <Dialog
        open={panel !== null}
        onOpenChange={(open) => {
          if (!open) setPanel(null);
        }}
      >
        <DialogContent className="modal-content border border-[#D4AF37]/40 bg-[#0B132B] text-white">
          <DialogTitle className="text-[#D4AF37]">
            {panel === "notifications"
              ? "Your notifications"
              : panel === "role"
                ? "Choose your account"
                : "E-byahe Tap Support"}
          </DialogTitle>
          <DialogDescription className="text-slate-300">
            {panel === "notifications"
              ? "Booking, wallet and account updates."
              : panel === "role"
                ? "One account for everything you need."
                : "Your everyday biyahe companion, whenever you need a hand."}
          </DialogDescription>

          {panel === "notifications" ? (
            <div className="page-empty !py-8 text-slate-200">
              <Bell size={36} className="text-[#D4AF37]" />
              <h2>All caught up</h2>
              <p className="text-slate-300">
                {user
                  ? "Your account and delivery updates appear here."
                  : "Sign in to receive delivery and account updates."}
              </p>
              <Button asChild className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]">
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
                      className={
                        activeRole === role
                          ? "bg-[#D4AF37] font-bold text-[#0B132B]"
                          : "border-[#D4AF37]/50 bg-[#131E3A] text-white"
                      }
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
                    <Button
                      variant="outline"
                      className="border-[#D4AF37]/50 bg-[#131E3A] text-[#D4AF37]"
                      asChild
                    >
                      <Link to="/admin">Open management dashboard</Link>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="border-[#D4AF37]/50 bg-[#131E3A] text-[#D4AF37]"
                    asChild
                  >
                    <Link to="/ebyahetap">Open E-byahe Tap Hub</Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-[#D4AF37]/50 bg-[#131E3A] text-white"
                    asChild
                  >
                    <Link to="/recruitment">Apply as rider or seller</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-slate-300 hover:text-white"
                    onClick={() => {
                      setPanel(null);
                      void signOut();
                    }}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <Button asChild className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]">
                  <Link to="/auth">Sign in or create an account</Link>
                </Button>
              )}
              <p className="text-xs text-slate-400">
                Seller and rider access requires verification. Management access is restricted.
              </p>
            </div>
          ) : (
            <SupportChat />
          )}
        </DialogContent>
      </Dialog>

      <HowToUse open={guideOpen} onOpenChange={setGuideOpen} />
    </div>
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
        <h1 className="text-[#D4AF37]">{title}</h1>
        <p className="text-slate-300">{subtitle}</p>
      </div>
      {location && (
        <span className="location flex items-center gap-1.5 text-xs text-slate-300">
          <MapPin size={14} className="text-[#D4AF37]" />
          Philippines <ChevronDown size={12} />
        </span>
      )}
    </div>
  );
                }
