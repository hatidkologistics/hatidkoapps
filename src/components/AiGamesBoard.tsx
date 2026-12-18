import React, { useEffect, useMemo, useRef, useState } from "react";

interface AiGamesBoardProps {
  creditBalance?: number;
  appLogoUrl?: string;
}

type GameMode = "scatter" | "color";

interface ScatterSymbol {
  id: string;
  label: string;
  glyph: string;
  isScatter?: boolean;
  multiplier: number;
}

type ColorOptionId = "red" | "gold" | "navy" | "emerald";

interface ColorOption {
  id: ColorOptionId;
  label: string;
  swatchClass: string;
  glowClass: string;
  payoutMult: number;
}

const SCATTER_SYMBOLS: ScatterSymbol[] = [
  { id: "eagle", label: "GOLDEN EAGLE", glyph: "🦅", isScatter: true, multiplier: 6 },
  { id: "crown", label: "ROYAL CROWN", glyph: "👑", multiplier: 3 },
  { id: "parcel", label: "E-BYAHE BOX", glyph: "📦", multiplier: 2.5 },
  { id: "moto", label: "TURBO MOTO", glyph: "🏍️", multiplier: 2 },
  { id: "coin", label: "GOLD COIN", glyph: "🪙", multiplier: 1.5 },
];

const COLOR_OPTIONS: ColorOption[] = [
  {
    id: "red",
    label: "CRIMSON",
    swatchClass: "from-rose-500 via-red-600 to-red-900 border-rose-300/60",
    glowClass: "shadow-[0_12px_28px_rgba(244,63,94,0.45)]",
    payoutMult: 2,
  },
  {
    id: "gold",
    label: "METALLIC GOLD",
    swatchClass: "from-amber-200 via-[#D4AF37] to-amber-700 border-amber-200/80 text-[#0B132B]",
    glowClass: "shadow-[0_12px_28px_rgba(212,175,55,0.5)]",
    payoutMult: 3,
  },
  {
    id: "navy",
    label: "DEEP NAVY",
    swatchClass: "from-sky-500 via-[#131E3A] to-[#0B132B] border-sky-300/50",
    glowClass: "shadow-[0_12px_28px_rgba(56,189,248,0.35)]",
    payoutMult: 2,
  },
  {
    id: "emerald",
    label: "JADE",
    swatchClass: "from-emerald-400 via-emerald-600 to-teal-900 border-emerald-200/60",
    glowClass: "shadow-[0_12px_28px_rgba(16,185,129,0.4)]",
    payoutMult: 2,
  },
];

const CANCEL_FEE_RATE = 0.01; // 1% cancellation deduction

function rollScatterSymbol(forceScatter = false): ScatterSymbol {
  if (forceScatter) return SCATTER_SYMBOLS[0];
  const weighted = [
    SCATTER_SYMBOLS[0],
    SCATTER_SYMBOLS[1],
    SCATTER_SYMBOLS[1],
    SCATTER_SYMBOLS[2],
    SCATTER_SYMBOLS[2],
    SCATTER_SYMBOLS[3],
    SCATTER_SYMBOLS[3],
    SCATTER_SYMBOLS[4],
    SCATTER_SYMBOLS[4],
  ];
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export const AiGamesBoard: React.FC<AiGamesBoardProps> = ({
  creditBalance = 2450,
  appLogoUrl = "/icon-512.png",
}) => {
  const [gameMode, setGameMode] = useState<GameMode>("scatter");
  const [wallet, setWallet] = useState<number>(creditBalance);
  const [displayWallet, setDisplayWallet] = useState<number>(creditBalance);
  const [bet, setBet] = useState<number>(50);
  const [freeSpins, setFreeSpins] = useState<number>(0);

  const [reels, setReels] = useState<ScatterSymbol[]>([
    SCATTER_SYMBOLS[1],
    SCATTER_SYMBOLS[0],
    SCATTER_SYMBOLS[2],
  ]);
  const [spinning, setSpinning] = useState<boolean[]>([false, false, false]);
  const [anticipationIdx, setAnticipationIdx] = useState<number | null>(null);

  const [selectedColor, setSelectedColor] = useState<ColorOptionId>("gold");
  const [dice, setDice] = useState<ColorOptionId[]>(["red", "gold", "navy"]);
  const [rollingColor, setRollingColor] = useState<boolean>(false);

  const [lastWin, setLastWin] = useState<number>(0);
  const [lastFee, setLastFee] = useState<number>(0);
  const [banner, setBanner] = useState<string>(
    "Handa na! Piliin ang Scatter Spin o 3D Color Game."
  );

  const timersRef = useRef<number[]>([]);
  const isBusy = useMemo(
    () => spinning.some(Boolean) || rollingColor,
    [spinning, rollingColor]
  );

  useEffect(() => {
    if (displayWallet === wallet) return;
    const diff = wallet - displayWallet;
    const step = Math.max(1, Math.ceil(Math.abs(diff) / 12)) * Math.sign(diff);
    const id = window.setTimeout(() => {
      setDisplayWallet((prev) => {
        const next = prev + step;
        if ((diff > 0 && next >= wallet) || (diff < 0 && next <= wallet)) {
          return wallet;
        }
        return next;
      });
    }, 22);
    return () => window.clearTimeout(id);
  }, [wallet, displayWallet]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleCancelRound = () => {
    if (!isBusy) {
      setBanner("Walang aktibong ikot na naka-lock.");
      return;
    }
    clearTimers();
    setSpinning([false, false, false]);
    setRollingColor(false);
    setAnticipationIdx(null);

    const deduction = Math.max(1, Math.round(bet * CANCEL_FEE_RATE));
    setWallet((prev) => Math.max(0, prev - deduction));
    setLastFee(deduction);
    setBanner(`Round kinansela — may 1% deduction na -${deduction} PTS.`);
  };

  const handleScatterSpin = () => {
    if (isBusy) return;
    const isFree = freeSpins > 0;
    if (!isFree && wallet < bet) {
      setBanner("Kulang ang balance. Mag-top up ng +500 PTS sa ibaba.");
      return;
    }

    clearTimers();
    setLastWin(0);
    setLastFee(0);
    setAnticipationIdx(null);

    if (isFree) {
      setFreeSpins((prev) => Math.max(0, prev - 1));
      setBanner("FREE SPIN ACTIVE! Hinahabol ang Golden Eagle scatter...");
    } else {
      setWallet((prev) => prev - bet);
      setBanner("Umiikot ang 3D Scatter Reels...");
    }

    setSpinning([true, true, true]);

    const forceBonus = Math.random() < 0.25;
    const outcome: ScatterSymbol[] = [
      rollScatterSymbol(forceBonus),
      rollScatterSymbol(forceBonus),
      rollScatterSymbol(forceBonus && Math.random() < 0.65),
    ];

    const t1 = window.setTimeout(() => {
      setReels((prev) => [outcome[0], prev[1], prev[2]]);
      setSpinning([false, true, true]);
    }, 460);

    const t2 = window.setTimeout(() => {
      setReels((prev) => [prev[0], outcome[1], prev[2]]);
      setSpinning([false, false, true]);

      if (outcome[0].isScatter && outcome[1].isScatter) {
        setAnticipationIdx(2);
        setBanner("2 SCATTERS! Bumagal ang 3rd reel para sa bonus!");
      }
    }, 920);

    const delay3 = outcome[0].isScatter && outcome[1].isScatter ? 1720 : 1320;
    const t3 = window.setTimeout(() => {
      setReels(outcome);
      setSpinning([false, false, false]);
      setAnticipationIdx(null);

      const scatters = outcome.filter((s) => s.isScatter).length;
      const sameAll =
        outcome[0].id === outcome[1].id && outcome[1].id === outcome[2].id;

      let win = 0;
      if (scatters >= 3) {
        win = bet * 6;
        setFreeSpins((prev) => prev + 5);
        setBanner(`MEGA SCATTER! +${win} PTS at +5 FREE SPINS!`);
      } else if (scatters === 2) {
        win = Math.round(bet * 1.5);
        setBanner(`2 Scatter Bonus! Panalo ka ng +${win} PTS.`);
      } else if (sameAll) {
        win = Math.round(bet * outcome[0].multiplier);
        setBanner(`TRIPLE ${outcome[0].label}! +${win} PTS!`);
      } else {
        setBanner("Walang tumama ngayong ikot — i-spin ulit!");
      }

      if (win > 0) {
        setLastWin(win);
        setWallet((prev) => prev + win);
      }
    }, delay3);

    timersRef.current.push(t1, t2, t3);
  };

  const handleColorRoll = () => {
    if (isBusy) return;
    if (wallet < bet) {
      setBanner("Kulang ang balance para sa Color Game bet.");
      return;
    }

    clearTimers();
    setLastWin(0);
    setLastFee(0);
    setWallet((prev) => prev - bet);
    setRollingColor(true);
    setBanner("Gumugulong ang 3D Color Cubes...");

    const t = window.setTimeout(() => {
      const nextDice: ColorOptionId[] = [
        COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].id,
        COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].id,
        COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].id,
      ];
      setDice(nextDice);
      setRollingColor(false);

      const hits = nextDice.filter((d) => d === selectedColor).length;
      const chosen = COLOR_OPTIONS.find((c) => c.id === selectedColor);
      const mult = chosen?.payoutMult ?? 2;

      if (hits > 0) {
        const win = Math.round(bet * hits * (hits >= 2 ? mult * 0.75 : 1));
        setLastWin(win);
        setWallet((prev) => prev + win);
        setBanner(`${hits}x ${chosen?.label} HIT! Panalo ka ng +${win} PTS!`);
      } else {
        setBanner("Hindi tumama ang kulay — subukan ulit!");
      }
    }, 950);

    timersRef.current.push(t);
  };
    
  const handleTopUp = () => {
    if (isBusy) return;
    setWallet((prev) => prev + 500);
    setBanner("Nadagdagan ng +500 PTS ang wallet mo!");
  };

  const activeColorMeta = useMemo(
    () => COLOR_OPTIONS.find((c) => c.id === selectedColor) ?? COLOR_OPTIONS[1],
    [selectedColor]
  );

  return (
    <div className="space-y-4 rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#0B132B] via-[#101B38] to-[#080E1F] p-4 text-white shadow-2xl sm:p-6">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-3">
        <div className="flex items-center gap-3">
          <img
            src={appLogoUrl}
            alt="E-Byahe Tap"
            className="h-10 w-10 rounded-xl border border-[#D4AF37]/50 object-cover shadow-md"
          />
          <div>
            <h2 className="text-lg font-black tracking-wide text-[#D4AF37]">
              E-BYAHE 3D ARCADE
            </h2>
            <p className="text-[11px] text-slate-300">
              1% cancel fee • Smooth Scatter & Color Board
            </p>
          </div>
        </div>

        <div className="flex rounded-xl border border-[#D4AF37]/30 bg-[#080E1F] p-1">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setGameMode("scatter")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
              gameMode === "scatter"
                ? "bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 text-[#0B132B] shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Scatter Spin
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => setGameMode("color")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
              gameMode === "color"
                ? "bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 text-[#0B132B] shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Color Game
          </button>
        </div>
      </div>

      {/* Wallet Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#131E3A]/90 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Balance
          </p>
          <p className="mt-0.5 text-lg font-black text-[#D4AF37]">
            {displayWallet.toLocaleString()}{" "}
            <span className="text-[11px] font-bold">PTS</span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#131E3A]/90 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Free Spins
          </p>
          <p className="mt-0.5 text-lg font-black text-emerald-300">
            {freeSpins}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#131E3A]/90 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Last Win / Fee
          </p>
          <p className="mt-0.5 text-sm font-black text-amber-200">
            +{lastWin}{" "}
            <span className="text-[11px] text-rose-300">
              {lastFee > 0 ? `(-${lastFee})` : ""}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={handleTopUp}
          className="rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 p-3 text-left transition hover:bg-[#D4AF37]/25 disabled:opacity-40 active:scale-95"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
            Quick Refill
          </p>
          <p className="mt-0.5 text-sm font-black text-[#D4AF37]">+500 PTS</p>
        </button>
      </div>

      {/* Stage */}
      {gameMode === "scatter" ? (
        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#131E3A] to-[#070C1B] p-4 shadow-inner">
          <div className="mb-3 flex items-center justify-between text-[11px]">
            <span className="font-extrabold tracking-wide text-[#D4AF37]">
              🦅 3 SCATTERS = 6x + 5 FREE SPINS
            </span>
            <span className="text-slate-400">3D Anticipation</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {reels.map((sym, idx) => {
              const isSpinningReel = spinning[idx];
              const isAnt = anticipationIdx === idx && isSpinningReel;
              const isScatterHit = !isSpinningReel && Boolean(sym.isScatter);

              return (
                <div
                  key={idx}
                  className={`relative flex h-36 flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all duration-300 sm:h-44 ${
                    isAnt
                      ? "border-amber-300 bg-gradient-to-b from-amber-500/30 to-[#0B132B] ring-2 ring-amber-300/70 shadow-[0_0_28px_rgba(212,175,55,0.5)]"
                      : isScatterHit
                      ? "border-[#D4AF37] bg-gradient-to-b from-[#D4AF37]/25 to-[#0B132B] shadow-[0_0_22px_rgba(212,175,55,0.35)]"
                      : "border-white/10 bg-[#0B132B]/90"
                  }`}
                >
                  {isAnt && (
                    <span className="absolute top-2 rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-black text-[#0B132B]">
                      SCATTER!
                    </span>
                  )}

                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#1B2A52] to-[#080E1F] text-4xl shadow-[0_10px_20px_rgba(0,0,0,0.55)] transition-transform duration-300 sm:h-20 sm:w-20 sm:text-5xl ${
                      isSpinningReel
                        ? "animate-bounce scale-105"
                        : isScatterHit
                        ? "scale-110"
                        : "scale-100"
                    }`}
                  >
                    {isSpinningReel ? "✨" : sym.glyph}
                  </div>

                  <p className="mt-2.5 text-[10px] font-extrabold tracking-wider text-slate-200 sm:text-xs">
                    {isSpinningReel ? "SPINNING..." : sym.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#131E3A] to-[#070C1B] p-4 shadow-inner">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {dice.map((id, idx) => {
              const meta =
                COLOR_OPTIONS.find((c) => c.id === id) ?? COLOR_OPTIONS[1];
              return (
                <div
                  key={idx}
                  className={`flex h-28 flex-col items-center justify-center rounded-2xl border bg-gradient-to-br ${
                    meta.swatchClass
                  } ${meta.glowClass} transition-all duration-300 ${
                    rollingColor ? "animate-pulse scale-95" : "scale-100"
                  }`}
                >
                  <span className="text-xs font-black tracking-widest">
                    {rollingColor ? "ROLLING" : meta.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COLOR_OPTIONS.map((opt) => {
              const active = selectedColor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setSelectedColor(opt.id)}
                  className={`rounded-xl border bg-gradient-to-br ${
                    opt.swatchClass
                  } px-3 py-2.5 text-xs font-black tracking-wide transition active:scale-95 ${
                    active ? "ring-2 ring-[#D4AF37] scale-[1.02]" : "opacity-75"
                  }`}
                >
                  {opt.label} ({opt.payoutMult}x)
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Banner */}
      <div className="rounded-xl border border-[#D4AF37]/25 bg-[#080E1F] px-4 py-2.5 text-center text-xs font-semibold text-amber-100">
        {banner}
      </div>

      {/* Bet & Action Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#131E3A]/90 px-3 py-2.5 sm:col-span-5">
          <span className="text-[11px] font-bold text-slate-300">BET</span>
          <div className="flex gap-1.5">
            {[25, 50, 100, 250].map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={isBusy}
                onClick={() => setBet(amt)}
                className={`rounded-lg px-2.5 py-1 text-xs font-black transition ${
                  bet === amt
                    ? "bg-[#D4AF37] text-[#0B132B]"
                    : "bg-[#080E1F] text-slate-300 hover:bg-slate-800"
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={gameMode === "scatter" ? handleScatterSpin : handleColorRoll}
          className="flex h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 px-5 text-sm font-black tracking-wider text-[#0B132B] shadow-lg transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50 sm:col-span-5"
        >
          {isBusy
            ? "PROCESSING..."
            : gameMode === "scatter"
            ? freeSpins > 0
              ? `FREE SPIN (${freeSpins})`
              : `SPIN (${bet})`
            : `ROLL ${activeColorMeta.label} (${bet})`}
        </button>

        <button
          type="button"
          onClick={handleCancelRound}
          className="flex h-12 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-950/50 px-3 text-xs font-extrabold text-rose-200 transition hover:bg-rose-900/60 active:scale-95 sm:col-span-2"
        >
          Cancel 1%
        </button>
      </div>
    </div>
  );
};

export default AiGamesBoard;
                  
