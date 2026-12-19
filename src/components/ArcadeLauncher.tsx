import React, { useEffect, useState } from "react";
import { AiGamesBoard } from "./AiGamesBoard";

export type GameId = "scatter" | "color" | "tongits" | "pusoy";

interface ArcadeLauncherProps {
  creditBalance: number;
  logoUrl?: string;
}

const GAME_META: Record<
  GameId,
  { title: string; subtitle: string; badge: string; minBet: number }
> = {
  scatter: {
    title: "Golden Eagle Scatter Spin",
    subtitle: "Full-screen reels • Gold bonus multipliers",
    badge: "SOLO / ARCADE",
    minBet: 10,
  },
  color: {
    title: "Royal Color Game",
    subtitle: "3-dice gold stage • Instant round result",
    badge: "QUICK ROUND",
    minBet: 10,
  },
  tongits: {
    title: "Tong-its Table (Multiplayer + Bots)",
    subtitle: "3-player table • Melds, sapaw, chat & table rake",
    badge: "MULTIPLAYER",
    minBet: 50,
  },
  pusoy: {
    title: "Pusoy Dos / 13-Card Table",
    subtitle: "4-seat table • Hand sorting, quick chat & fair lobby",
    badge: "MULTIPLAYER",
    minBet: 50,
  },
};

export const ArcadeLauncher: React.FC<ArcadeLauncherProps> = ({
  creditBalance,
  logoUrl = "/icon-512.png",
}) => {
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!selectedGame) return;
    setIsLoadingGame(true);
    setProgress(15);

    const t1 = setTimeout(() => setProgress(55), 350);
    const t2 = setTimeout(() => setProgress(88), 750);
    const t3 = setTimeout(() => {
      setProgress(100);
      setIsLoadingGame(false);
    }, 1150);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [selectedGame]);

  // 1. LOBBY (1 card per game, hindi sabay-sabay na naka-mount)
  if (!selectedGame) {
    return (
      <div className="space-y-4 rounded-3xl border border-[#D4AF37]/45 bg-[#070E21] p-4 text-white">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-3">
          <div>
            <h2 className="text-lg font-black tracking-wide text-[#D4AF37]">
              E-BYAHE ARCADE LOBBY
            </h2>
            <p className="text-xs text-slate-300">
              Pumili ng isang laro—may sariling loading screen bago pumasok.
            </p>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/40 bg-[#121E3A] px-3 py-1.5 text-right">
            <div className="text-[10px] text-amber-200/80">WALLET</div>
            <div className="text-sm font-black text-[#D4AF37]">
              ₱{creditBalance.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(GAME_META) as GameId[]).map((id) => {
            const g = GAME_META[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedGame(id)}
                className="group relative overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#132040] via-[#0B132B] to-[#060B1A] p-4 text-left transition hover:border-[#D4AF37]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#D4AF37]">
                    {g.badge}
                  </span>
                  <span className="text-[11px] text-slate-300">Min ₱{g.minBet}</span>
                </div>
                <div className="mt-3 text-base font-black text-white group-hover:text-[#D4AF37]">
                  {g.title}
                </div>
                <p className="mt-1 text-xs text-slate-300">{g.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. PER-GAME LOADING SCREEN (Golden Eagle theme)
  if (isLoadingGame) {
    const g = GAME_META[selectedGame];
    return (
      <div className="flex min-h-[72vh] flex-col items-center justify-center rounded-3xl border border-[#D4AF37]/50 bg-[radial-gradient(circle_at_top,#1B2C55_0%,#0B132B_55%,#050914_100%)] p-6 text-center text-white">
        <img
          src={logoUrl}
          alt="Golden Eagle"
          className="h-24 w-24 rounded-3xl border-2 border-[#D4AF37] object-cover shadow-2xl"
        />
        <div className="mt-4 text-xs font-bold tracking-widest text-amber-200/80">
          PREPARING TABLE
        </div>
        <h3 className="mt-1 text-xl font-black text-[#D4AF37]">{g.title}</h3>
        <div className="mt-5 h-3 w-full max-w-xs overflow-hidden rounded-full border border-[#D4AF37]/50 bg-[#060B1A]">
          <div
            className="h-full bg-gradient-to-r from-amber-300 via-[#D4AF37] to-amber-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-300">{progress}% Loading...</p>
      </div>
    );
  }

  // 3. SINGLE FULL-SCREEN GAME STAGE
  return (
    <div className="space-y-3 rounded-3xl border border-[#D4AF37]/50 bg-[radial-gradient(circle_at_top,#17264B_0%,#0B132B_60%,#050914_100%)] p-4 text-white">
      <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-2.5">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
            Active Stage
          </div>
          <h3 className="text-base font-black text-[#D4AF37]">
            {GAME_META[selectedGame].title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="rounded-xl border border-[#D4AF37]/50 bg-[#121D38] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B132B]"
        >
          ← Lobby
        </button>
      </div>

      {/* I-wire ang gameMode prop sa AiGamesBoard para iisang laro lang ang naka-render */}
      <AiGamesBoard creditBalance={creditBalance} appLogoUrl={logoUrl} />
    </div>
  );
};

export default ArcadeLauncher;
