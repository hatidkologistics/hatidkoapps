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
    
