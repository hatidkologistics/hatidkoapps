export function BrandEmblem({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="54"
      height="54"
      viewBox="0 0 100 100"
      fill="none"
      role="img"
      aria-label="HATID KO eagle and globe shield"
    >
      <g fill="currentColor" className="text-gold">
        <path d="M48 29C34 29 17 16 5 9L12 31 29 43 8 30 17 47 34 51 15 47 24 61 42 60 48 46Z" />
        <path d="M52 29C66 29 83 16 95 9L88 31 71 43 92 30 83 47 66 51 85 47 76 61 58 60 52 46Z" />
        <path d="M41 31 43 19 53 13 64 19 59 24 51 24 57 34Z" />
        <path d="M43 74 37 88 50 83 63 88 57 74Z" />
      </g>
      <path
        d="M27 34 50 27 73 34 71 60Q67 77 50 86Q33 77 29 60Z"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M27 34 50 27 73 34 71 60Q67 77 50 86Q33 77 29 60Z"
        stroke="currentColor"
        strokeWidth="3"
        className="text-silver"
      />
      <g stroke="currentColor" className="text-primary-foreground" strokeWidth="1.8">
        <circle cx="50" cy="54" r="18" />
        <ellipse cx="50" cy="54" rx="9" ry="18" />
        <path d="M32 54H68M35 45H65M35 63H65M50 36V72" />
      </g>
      <path
        d="M34 68Q55 61 66 43L58 43 71 36 71 50 67 46Q58 65 36 73Z"
        fill="currentColor"
        className="text-gold"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="header-brand flex items-center gap-2">
      <BrandEmblem />
      <div>
        <div className="brand-title">
          HATID KO <span className="text-gold">APPS</span>
        </div>
        <div className="brand-caption">YOUR EVERYDAY KASAMA</div>
      </div>
    </div>
  );
}
