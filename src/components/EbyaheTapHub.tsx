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
    
