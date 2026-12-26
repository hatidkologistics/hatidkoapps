import { useEffect, useRef, useState } from "react";
import { RotateCcw, Dices } from "lucide-react";

type ColorKey = "red" | "blue" | "green" | "yellow" | "white" | "pink";

interface ColorOption {
  key: ColorKey;
  label: string;
  swatchClass: string;
}

interface BetEntry {
  color: ColorKey;
  amount: number;
}

const COLORS: ColorOption[] = [
  { key: "red", label: "Red", swatchClass: "bg-rose-600 text-white" },
  { key: "blue", label: "Blue", swatchClass: "bg-blue-600 text-white" },
  { key: "green", label: "Green", swatchClass: "bg-emerald-600 text-white" },
  { key: "yellow", label: "Yellow", swatchClass: "bg-amber-400 text-[#060B1A]" },
  { key: "white", label: "White", swatchClass: "bg-slate-100 text-[#060B1A]" },
  { key: "pink", label: "Pink", swatchClass: "bg-pink-500 text-white" },
];

const CHIP_AMOUNTS = [1, 5, 20, 50, 100];

interface ColorGameBoardProps {
  walletBalancePhp: number;
  /** Optional server/RPC roll resolver; kapag wala, 3.8s lock lang at walang fake credit. */
  onCommitRound?: (bets: BetEntry[]) => Promise<{ winningColors: ColorKey[]; payoutPhp: number } | void>;
}

export default function ColorGameBoard({
  walletBalancePhp,
  onCommitRound,
}: ColorGameBoardProps) {
  const [selectedChip, setSelectedChip] = useState<number>(5);
  const [betHistory, setBetHistory] = useState<BetEntry[]>([]);
  const [rolling, setRolling] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resultColors, setResultColors] = useState<ColorKey[] | null>(null);
  const [statusMsg, setStatusMsg] = useState("Pumili ng bet chip, tapos i-assign sa kulay.");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const totalsByColor = betHistory.reduce<Record<ColorKey, number>>(
    (acc, item) => {
      acc[item.color] += item.amount;
      return acc;
    },
    { red: 0, blue: 0, green: 0, yellow: 0, white: 0, pink: 0 },
  );

  const totalStake = betHistory.reduce((sum, item) => sum + item.amount, 0);

  function handleAssignColor(color: ColorKey) {
    if (rolling) return;
    if (totalStake + selectedChip > walletBalancePhp) {
      setStatusMsg("Hindi sapat ang real wallet balance para sa dagdag na taya.");
      return;
    }
    setBetHistory((prev) => [...prev, { color, amount: selectedChip }]);
    setStatusMsg(`Na-assign ang ₱${selectedChip} sa ${color.toUpperCase()}.`);
  }

  function handleUndo() {
    if (rolling || betHistory.length === 0) return;
    setBetHistory((prev) => prev.slice(0, -1));
    setStatusMsg("Na-undo ang huling assigned bet.");
  }

  async function handleRoll() {
    if (rolling || totalStake <= 0) return;

    // Mandatory 3s to 5s roll lock (4s default)
    const durationSec = 4;
    setRolling(true);
    setSecondsLeft(durationSec);
    setResultColors(null);
    setStatusMsg(`Nagro-roll ang dice (${durationSec}s)...`);

    const serverPromise = onCommitRound ? onCommitRound(betHistory) : Promise.resolve(undefined);

    await new Promise<void>((resolve) => {
      let remaining = durationSec;
      timerRef.current = window.setInterval(() => {
        remaining -= 1;
        setSecondsLeft(Math.max(0, remaining));
        if (remaining <= 0) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = null;
          resolve();
        }
      }, 1000);
    });

    try {
      const outcome = await serverPromise;
      if (outcome?.winningColors?.length) {
        setResultColors(outcome.winningColors);
        setStatusMsg(
          `Resulta: ${outcome.winningColors.join(", ").toUpperCase()} · Payout: ₱${outcome.payoutPhp.toFixed(2)}`,
        );
      } else {
        setStatusMsg("Tapos ang roll. I-wire sa server RPC ang payout settlement.");
      }
    } catch {
      setStatusMsg("Nagka-error sa roll verification; walang na-credit sa client.");
    } finally {
      setRolling(false);
      setBetHistory([]);
    }
  }

  return (
    <section className="etap-card space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#F5DF8A]">Color Game (6 Equal Colors)</h2>
          <p className="text-xs text-slate-300">
            Real Wallet · Multi-color bets · Undo · 3s–5s roll lock
          </p>
        </div>
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-1.5 text-xs font-bold text-white">
          Total Bet: ₱{totalStake.toFixed(2)}
        </div>
      </div>

      {/* Step 1: Click Bet Chip */}
      <div className="flex flex-wrap items-center gap-2">
        {CHIP_AMOUNTS.map((chip) => {
          const active = selectedChip === chip;
          return (
            <button
              key={chip}
              type="button"
              disabled={rolling}
              onClick={() => setSelectedChip(chip)}
              className={`rounded-xl px-3 py-1.5 text-xs font-black ${
                active
                  ? "etap-gold-btn"
                  : "border border-[#D4AF37]/30 bg-[#060B1A] text-slate-200"
              }`}
            >
              Bet ₱{chip}
            </button>
          );
        })}
        <button
          type="button"
          disabled={rolling || betHistory.length === 0}
          onClick={handleUndo}
          className="ml-auto flex items-center gap-1 rounded-xl border border-white/20 bg-[#060B1A] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
        >
          <RotateCcw size={14} />
          Undo
        </button>
      </div>

      {/* Step 2: 6 Equal Color Tiles */}
      <div className="etap-color-grid">
        {COLORS.map((c) => {
          const staked = totalsByColor[c.key];
          const isWinner = resultColors?.includes(c.key);
          return (
            <button
              key={c.key}
              type="button"
              disabled={rolling}
              onClick={() => handleAssignColor(c.key)}
              className={`etap-color-tile ${c.swatchClass} ${
                rolling ? "animate-pulse" : ""
              } ${isWinner ? "ring-4 ring-[#F5DF8A]" : ""}`}
            >
              <span className="text-sm font-black uppercase">{c.label}</span>
              <span className="mt-1 rounded-full bg-black/35 px-2 py-0.5 text-xs">
                ₱{staked}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-3">
        <p className="text-xs text-slate-200">
          {rolling ? `Rolling dice... ${secondsLeft}s remaining` : statusMsg}
        </p>
        <button
          type="button"
          disabled={rolling || totalStake <= 0}
          onClick={() => void handleRoll()}
          className="etap-gold-btn flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-40"
        >
          <Dices size={16} />
          {rolling ? `Rolling (${secondsLeft}s)` : "Roll Dice"}
        </button>
      </div>
    </section>
  );
}
