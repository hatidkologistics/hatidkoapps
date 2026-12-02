import { Link, useLocation } from "@tanstack/react-router";
import { Home, Wallet, LoaderCircle, UserRound } from "lucide-react";
import { useId } from "react";

/** Gold globe-and-wing mark used on the dark silver screens. */
export function GoldEmblem({ size = 56, label }: { size?: number; label?: string }) {
  const id = useId();
  const gold = `url(#${id})`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold-300)" />
          <stop offset="0.5" stopColor="var(--gold-500)" />
          <stop offset="1" stopColor="var(--gold-700)" />
        </linearGradient>
      </defs>
      <g fill={gold}>
        <path d="M48 29C34 29 17 16 5 9L12 31 29 43 8 30 17 47 34 51 15 47 24 61 42 60 48 46Z" />
        <path d="M52 29C66 29 83 16 95 9L88 31 71 43 92 30 83 47 66 51 85 47 76 61 58 60 52 46Z" />
        <path d="M41 31 43 19 53 13 64 19 59 24 51 24 57 34Z" />
        <path d="M43 74 37 88 50 83 63 88 57 74Z" />
      </g>
      <path
        d="M27 34 50 27 73 34 71 60Q67 77 50 86Q33 77 29 60Z"
        fill="var(--metal-950)"
        stroke={gold}
        strokeWidth="3"
      />
      <g stroke={gold} strokeWidth="1.8">
        <circle cx="50" cy="54" r="18" />
        <ellipse cx="50" cy="54" rx="9" ry="18" />
        <path d="M32 54H68M35 45H65M35 63H65M50 36V72" />
      </g>
      <path
        d="M34 68Q55 61 66 43L58 43 71 36 71 50 67 46Q58 65 36 73Z"
        fill="var(--gold-300)"
        stroke="var(--metal-950)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function MetalNav() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const links = [
    { to: "/" as const, title: "Home", icon: Home },
    { to: "/pocket-wallet" as const, title: "Wallet", icon: Wallet },
    { to: "/loading-screen" as const, title: "Loading", icon: LoaderCircle },
    { to: "/profile" as const, title: "Profile", icon: UserRound },
  ];
  return (
    <nav className="metal-nav" aria-label="Preview navigation">
      {links.map((item) => (
        <Link key={item.to} to={item.to} className={pathname === item.to ? "active" : ""}>
          <item.icon size={20} />
          {item.title}
        </Link>
      ))}
    </nav>
  );
}
