import React, { useEffect, useMemo, useRef, useState } from "react";

type ModeType = "hub" | "game";

interface EbyaheTapHubProps {
  mode: ModeType;
  onSwitchMode: (mode: ModeType) => void;
}

interface SymbolItem {
  id: string;
  label: string;
  glyph: string;
  payout: number;
  isScatter?: boolean;
  accent: string;
}

const SYMBOLS: SymbolItem[] = [
  {
    id: "scatter",
    label: "SCATTER EAGLE",
    glyph: "🦅",
    payout: 50,
    isScatter: true,
    accent: "from-amber-300 via-yellow-400 to-orange-500 text-slate-950",
  },
  {
    id: "parcel",
    label: "EXPRESS BOX",
    glyph: "📦",
    payout: 25,
    accent: "from-sky-400/25 to-indigo-500/25 text-sky-200",
  },
  {
    id: "moto",
    label: "BYAHE MOTO",
    glyph: "🏍️",
    payout: 20,
    accent: "from-emerald-400/25 to-teal-600/25 text-emerald-200",
  },
  {
    id: "gem",
    label: "GOLD TOKEN",
    glyph: "🪙",
    payout: 15,
    accent: "from-yellow-400/25 to-amber-600/25 text-yellow-200",
  },
  {
    id: "bolt",
    label: "FAST BOOST",
    glyph: "⚡",
    payout: 10,
    accent: "from-purple-400/25 to-fuchsia-600/25 text-purple-200",
  },
];

const REEL_COUNT = 3;

function pickRandomSymbol(forceScatter = false): SymbolItem {
  if (forceScatter) {
    return SYMBOLS[0];
  }
  const pool = [
    SYMBOLS[0],
    SYMBOLS[1],
    SYMBOLS[1],
    SYMBOLS[2],
    SYMBOLS[2],
    SYMBOLS[3],
    SYMBOLS[3],
    SYMBOLS[4],
    SYMBOLS[4],
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function EbyaheTapHub({
  mode,
  onSwitchMode,
}: EbyaheTapHubProps) {
  const [balance, setBalance] = useState<number>(1250);
  const [displayedBalance, setDisplayedBalance] = useState<number>(1250);
  const [betAmount, setBetAmount] = useState<number>(25);
  const [freeSpins, setFreeSpins] = useState<number>(0);

  const [reels, setReels] = useState<SymbolItem[]>([
    SYMBOLS[1],
    SYMBOLS[2],
    SYMBOLS[3],
  ]);
  const [spinningReels, setSpinningReels] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [anticipationReel, setAnticipationReel] = useState<number | null>(null);
  const [lastWin, setLastWin] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>(
    "Handa na! I-tap ang SPIN para sa smooth scatter action."
  );

  const timersRef = useRef<number[]>([]);

  const isAnySpinning = useMemo(
    () => spinningReels.some(Boolean),
    [spinningReels]
  );

  useEffect(() => {
    if (displayedBalance === balance) return;
    const diff = balance - displayedBalance;
    const step = Math.max(1, Math.ceil(Math.abs(diff) / 10)) * Math.sign(diff);
    const id = window.setTimeout(() => {
      setDisplayedBalance((prev) => {
        const next = prev + step;
        if ((diff > 0 && next >= balance) || (diff < 0 && next <= balance)) {
          return balance;
        }
        return next;
      });
    }, 24);
    return () => window.clearTimeout(id);
  }, [balance, displayedBalance]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  const handleSpin = () => {
    if (isAnySpinning) return;

    const usingFreeSpin = freeSpins > 0;
    if (!usingFreeSpin && balance < betAmount) {
      setStatusText("Kulang ang balance para sa napiling bet. I-tap ang Refill!");
      return;
    }

    clearTimers();
    setLastWin(0);
    setAnticipationReel(null);

    if (usingFreeSpin) {
      setFreeSpins((prev) => Math.max(0, prev - 1));
      setStatusText("FREE SPIN ACTIVE! Smooth scatter hunt...");
    } else {
      setBalance((prev) => prev - betAmount);
      setStatusText("Umiikot ang reels...");
    }

    setSpinningReels([true, true, true]);

    // Determine outcome cleanly
    const scatterRoll = Math.random();
    const finalResults: SymbolItem[] = [
      pickRandomSymbol(scatterRoll < 0.28),
      pickRandomSymbol(scatterRoll < 0.28),
      pickRandomSymbol(scatterRoll < 0.14),
    ];

    // Shuffle randomly when not forcing scatter
    if (scatterRoll >= 0.28) {
      finalResults[0] = pickRandomSymbol(false);
      finalResults[1] = pickRandomSymbol(false);
      finalResults[2] = pickRandomSymbol(false);
    }

    // Stop Reel 1
    const t1 = window.setTimeout(() => {
      setReels((prev) => [finalResults[0], prev[1], prev[2]]);
      setSpinningReels([false, true, true]);
    }, 450);

    // Stop Reel 2 + check for 2 scatters anticipation
    const t2 = window.setTimeout(() => {
      setReels((prev) => [prev[0], finalResults[1], prev[2]]);
      setSpinningReels([false, false, true]);

      const twoScattersSoFar =
        Boolean(finalResults[0]?.isScatter) &&
        Boolean(finalResults[1]?.isScatter);

      if (twoScattersSoFar) {
        setAnticipationReel(2);
        setStatusText("2 SCATTERS! Bumagal ang huling reel para sa bonus!");
      }
    }, 900);

    // Stop Reel 3 (extra anticipation delay if 2 scatters appeared)
    const twoScatters =
      Boolean(finalResults[0]?.isScatter) &&
      Boolean(finalResults[1]?.isScatter);
    const reel3Delay = twoScatters ? 1650 : 1250;

    const t3 = window.setTimeout(() => {
      setReels(finalResults);
      setSpinningReels([false, false, false]);
      setAnticipationReel(null);

      const scatterCount = finalResults.filter((s) => s.isScatter).length;
      const allSame =
        finalResults[0].id === finalResults[1].id &&
        finalResults[1].id === finalResults[2].id;
      const twoMatching =
        finalResults[0].id === finalResults[1].id ||
        finalResults[1].id === finalResults[2].id ||
        finalResults[0].id === finalResults[2].id;

      let totalWin = 0;

      if (scatterCount >= 3) {
        totalWin = betAmount * 6;
        setFreeSpins((prev) => prev + 5);
        setStatusText(
          `SCATTER TRIGGER! +${totalWin} PTS at +5 FREE SPINS!`
        );
      } else if (scatterCount === 2) {
        totalWin = Math.round(betAmount * 1.5);
        setStatusText(`2 Scatter Bonus! Panalo ka ng +${totalWin} PTS!`);
      } else if (allSame) {
        totalWin = finalResults[0].payout * Math.max(1, Math.round(betAmount / 10));
        setStatusText(
          `TRIPLE ${finalResults[0].label}! Panalo ng +${totalWin} PTS!`
        );
      } else if (twoMatching) {
        totalWin = Math.round(betAmount * 0.8);
        setStatusText(`Nice Pair! Panalo ng +${totalWin} PTS!`);
      } else {
        setStatusText("Walang tumama ngayong ikot—i-tap ulit ang SPIN!");
      }

      if (totalWin > 0) {
        setLastWin(totalWin);
        setBalance((prev) => prev + totalWin);
      }
    }, reel3Delay);

    timersRef.current.push(t1, t2, t3);
  };
    
  const handleRefill = () => {
    if (isAnySpinning) return;
    setBalance((prev) => prev + 500);
    setStatusText("Nadagdagan ng +500 PTS ang balance mo!");
  };

  const handleQuickDispatch = (label: string, reward: number) => {
    setBalance((prev) => prev + reward);
    setLastWin(reward);
    setStatusText(`${label} completed! +${reward} PTS added to balance.`);
  };

  if (mode === "hub") {
    return (
      <div className="space-y-5">
        {/* Balance & Quick Status Banner */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-400/25 bg-slate-900/85 p-4 shadow-lg">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tap & Spin Balance
            </p>
            <p className="mt-1 text-2xl font-black text-amber-300">
              {displayedBalance.toLocaleString()} <span className="text-xs font-bold">PTS</span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/85 p-4 shadow-lg">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Free Spins Ready
            </p>
            <p className="mt-1 text-2xl font-black text-emerald-300">
              {freeSpins}
            </p>
          </div>

          <div className="col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/85 p-4 shadow-lg sm:col-span-1">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Arcade Mode
              </p>
              <p className="mt-1 text-sm font-bold text-white">
                Smooth Scatter Ready
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchMode("game")}
              className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-md transition-all duration-200 hover:brightness-110 active:scale-95"
            >
              Play Spin
            </button>
          </div>
        </div>

        {/* Dispatch / Tap Tasks */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-white">
                E-Byahe Quick Tap Tasks
              </h2>
              <p className="text-xs text-slate-400">
                Mangolekta ng bonus points at subukan ang smooth scatter reels.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefill}
              className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-400/20 active:scale-95"
            >
              +500 Refill
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => handleQuickDispatch("Caloocan Express Tap", 75)}
              className="group rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-left transition-all duration-200 hover:border-amber-400/40 hover:bg-slate-900 active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">🏍️</span>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                  +75 PTS
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-white group-hover:text-amber-200">
                Caloocan Express Tap
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Mabilis na rider dispatch check-in.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDispatch("Parcel Hub Scan", 100)}
              className="group rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-left transition-all duration-200 hover:border-amber-400/40 hover:bg-slate-900 active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">📦</span>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                  +100 PTS
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-white group-hover:text-amber-200">
                Parcel Hub Scan
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                I-tap para sa instant hub bonus points.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDispatch("Eagle Boost Claim", 150)}
              className="group rounded-xl border border-white/10 bg-slate-950/70 p-3.5 text-left transition-all duration-200 hover:border-amber-400/40 hover:bg-slate-900 active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">🦅</span>
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                  +150 PTS
                </span>
              </div>
              <p className="mt-2 text-sm font-bold text-white group-hover:text-amber-200">
                Eagle Boost Claim
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Extra points para sa scatter spin rounds.
              </p>
            </button>
          </div>
        </div>

        {/* Live Feedback Bar */}
        <div className="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
          {statusText}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Wallet & Scatter Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/25 bg-slate-900/85 px-4 py-3 shadow-xl backdrop-blur-md">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Balance
          </p>
          <p className="text-xl font-black text-amber-300">
            {displayedBalance.toLocaleString()}{" "}
            <span className="text-xs font-bold text-amber-200/80">PTS</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {freeSpins > 0 && (
            <span className="animate-pulse rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
              {freeSpins} FREE SPINS
            </span>
          )}
          {lastWin > 0 && (
            <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-200">
              WIN +{lastWin}
            </span>
          )}
          <button
            type="button"
            onClick={handleRefill}
            disabled={isAnySpinning}
            className="rounded-xl border border-white/15 bg-slate-800/90 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-40 active:scale-95"
          >
            +500 Refill
          </button>
        </div>
      </div>

      {/* Smooth Scatter Reel Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-b from-slate-900 via-slate-950 to-indigo-950/70 p-4 shadow-2xl sm:p-6">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-20 bg-amber-400/10 blur-2xl" />

        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-bold tracking-wide text-amber-300">
            🦅 SCATTER EAGLE BONUS: 3 SCATTERS = 6x + 5 FREE SPINS
          </span>
          <span className="text-slate-400">60fps Smooth Reel</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {Array.from({ length: REEL_COUNT }).map((_, idx) => {
            const sym = reels[idx] ?? SYMBOLS[1];
            const isSpinning = spinningReels[idx];
            const isAnticipating = anticipationReel === idx && isSpinning;
            const highlightScatter = !isSpinning && Boolean(sym.isScatter);

            return (
              <div
                key={idx}
                className={`relative flex h-36 flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all duration-300 sm:h-44 ${
                  isAnticipating
                    ? "border-amber-300 bg-gradient-to-b from-amber-500/25 via-purple-900/50 to-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.45)] ring-2 ring-amber-300/60"
                    : highlightScatter
                    ? "border-amber-300 bg-gradient-to-b from-amber-400/25 to-slate-900 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
                    : "border-white/10 bg-slate-900/90 shadow-inner"
                }`}
              >
                {isAnticipating && (
                  <span className="absolute top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                    Scatter!
                  </span>
                )}

                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${
                    sym.accent
                  } text-4xl transition-transform duration-300 sm:h-20 sm:w-20 sm:text-5xl ${
                    isSpinning
                      ? "animate-bounce scale-105 blur-[0.4px]"
                      : highlightScatter
                      ? "scale-110"
                      : "scale-100"
                  }`}
                >
                  {isSpinning ? "✨" : sym.glyph}
                </div>

                <p className="mt-2.5 text-[11px] font-extrabold tracking-wide text-slate-200 sm:text-xs">
                  {isSpinning ? "SPINNING..." : sym.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Status Bar */}
        <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2.5 text-center text-xs font-semibold text-amber-100">
          {statusText}
        </div>
      </div>

      {/* Bet Selector & Big Smooth Spin Button */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/85 p-3 sm:col-span-6">
          <span className="text-xs font-bold text-slate-400">BET / SPIN</span>
          <div className="flex items-center gap-1.5">
            {[10, 25, 50, 100].map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={isAnySpinning}
                onClick={() => setBetAmount(amt)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 active:scale-95 ${
                  betAmount === amt
                    ? "bg-amber-400 text-slate-950 shadow-sm"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                } disabled:opacity-40`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={isAnySpinning}
          className="flex h-14 items-center justify-center rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 px-6 text-base font-black tracking-wider text-slate-950 shadow-lg shadow-amber-500/25 transition-all duration-200 hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-6"
        >
          {isAnySpinning
            ? "SMOOTH SPINNING..."
            : freeSpins > 0
            ? `FREE SPIN (${freeSpins})`
            : `SPIN NOW (${betAmount} PTS)`}
        </button>
      </div>
    </div>
  );
                                   }
