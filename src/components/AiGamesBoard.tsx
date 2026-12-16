import React, { useState } from "react";

type ColorOption = "NAVY" | "GOLD" | "CRIMSON";

export interface PlayRoundResult {
  newBalance: number;
  won: boolean;
  payout: number;
  colorResults?: ColorOption[];
  scatterGrid?: string[];
  scatterTriggered?: boolean;
}

interface AiGamesBoardProps {
  creditBalance: number;
  appLogoUrl?: string;
  onPlayRound?: (params: {
    game: "color" | "scatter";
    stake: number;
    selectedColor?: ColorOption;
  }) => Promise<PlayRoundResult>;
}

const THREE_COLORS: ColorOption[] = ["NAVY", "GOLD", "CRIMSON"];
const LETTER_TILES = ["E", "B", "Y", "A", "H", "E", "T", "A", "P"];

export const AiGamesBoard: React.FC<AiGamesBoardProps> = ({
  creditBalance,
  appLogoUrl,
  onPlayRound,
}) => {
  const [stake, setStake] = useState<number>(20);
  const [selectedColor, setSelectedColor] = useState<ColorOption>("GOLD");
  const [colorResults, setColorResults] = useState<ColorOption[]>([
    "NAVY",
    "GOLD",
    "CRIMSON",
  ]);
  const [scatterGrid, setScatterGrid] = useState<string[]>([
    "E",
    "B",
    "Y",
    "A",
    "H",
    "E",
    "T",
    "A",
    "P",
  ]);
  const [scatterWinActive, setScatterWinActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Select stake from Credit Wallet to play."
  );
  const [busy, setBusy] = useState(false);

  const fallbackRound = async (params: {
    game: "color" | "scatter";
    stake: number;
    selectedColor?: ColorOption;
  }): Promise<PlayRoundResult> => {
    const nextBalance = Math.max(0, creditBalance - params.stake);
    if (params.game === "color") {
      const rolled: ColorOption[] = [0, 1, 2].map(
        () => THREE_COLORS[Math.floor(Math.random() * THREE_COLORS.length)]
      );
      return {
        newBalance: nextBalance,
        won: false,
        payout: 0,
        colorResults: rolled,
      };
    }

    const nextGrid = LETTER_TILES.map(
      () => LETTER_TILES[Math.floor(Math.random() * LETTER_TILES.length)]
    );
    return {
      newBalance: nextBalance,
      won: false,
      payout: 0,
      scatterGrid: nextGrid,
      scatterTriggered: false,
    };
  };

  const runColorGame = async () => {
    if (busy || stake <= 0 || stake > creditBalance) return;
    setBusy(true);
    try {
      const handler = onPlayRound ?? fallbackRound;
      const res = await handler({
        game: "color",
        stake,
        selectedColor,
      });
      if (res.colorResults && res.colorResults.length === 3) {
        setColorResults(res.colorResults);
      }
      setStatusMessage(
        res.won
          ? `Matched! Credited ₱${res.payout.toFixed(2)} to Credit Wallet.`
          : "Round settled. Try another roll."
      );
    } finally {
      setBusy(false);
    }
  };

  const runScatterGame = async () => {
    if (busy || stake <= 0 || stake > creditBalance) return;
    setBusy(true);
    try {
      const handler = onPlayRound ?? fallbackRound;
      const res = await handler({
        game: "scatter",
        stake,
      });
      if (res.scatterGrid && res.scatterGrid.length > 0) {
        setScatterGrid(res.scatterGrid);
      }
      const triggered = Boolean(res.won && res.scatterTriggered);
      setScatterWinActive(triggered);
      setStatusMessage(
        triggered
          ? `E-byahe Tap scatter logo triggered! Credited ₱${res.payout.toFixed(2)}.`
          : "Spin completed."
      );
    } finally {
      setBusy(false);
    }
  };

  const colorBadgeClass = (c: ColorOption) => {
    if (c === "NAVY") return "bg-[#162447] text-white border-[#D4AF37]";
    if (c === "GOLD") return "bg-[#D4AF37] text-[#0B132B] border-white";
    return "bg-[#8B1E24] text-white border-[#D4AF37]";
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#D4AF37]">
            E-byahe Tap AI Games
          </h2>
          <p className="text-xs text-slate-300">
            Credit Wallet Balance:{" "}
            <strong className="text-[#D4AF37]">
              ₱
              {creditBalance.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
              })}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-300">Stake (₱):</label>
          <input
            type="number"
            min={1}
            value={stake}
            onChange={(e) => setStake(Math.max(0, Number(e.target.value)))}
            className="w-24 rounded-lg border border-[#D4AF37]/50 bg-[#131E3A] px-2.5 py-1.5 text-sm font-bold text-white"
          />
        </div>
      </div>

      {/* 3-COLOR GAME */}
      <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#D4AF37]">
            AI Color Game (3 Colors)
          </h3>
          <div className="flex gap-1.5">
            {THREE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedColor(c)}
                className={`rounded-md border px-2.5 py-1 text-xs font-bold ${
                  selectedColor === c
                    ? "ring-2 ring-[#D4AF37] " + colorBadgeClass(c)
                    : "border-slate-700 bg-[#0B132B] text-slate-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {colorResults.map((col, idx) => (
            <div
              key={idx}
              className={`flex h-16 items-center justify-center rounded-lg border text-xs font-extrabold tracking-wider ${colorBadgeClass(
                col
              )}`}
            >
              {col}
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={runColorGame}
          className="w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-extrabold text-[#0B132B] disabled:opacity-50"
        >
          {busy ? "Processing..." : "Roll 3 Colors"}
        </button>
      </div>

      {/* SCATTER LETTER + APP LOGO GAME */}
      <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#D4AF37]">
            AI Scatter Game (Letters & App Logo)
          </h3>
          {scatterWinActive && (
            <span className="rounded bg-[#D4AF37] px-2 py-0.5 text-[11px] font-extrabold text-[#0B132B]">
              SCATTER WIN
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {scatterGrid.map((cell, idx) => {
            const isLogoCell = cell === "SCATTER_LOGO";
            return (
              <div
                key={idx}
                className={`flex h-16 items-center justify-center rounded-lg border text-base font-extrabold ${
                  isLogoCell && scatterWinActive
                    ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]"
                    : "border-slate-700 bg-[#0B132B] text-white"
                }`}
              >
                {isLogoCell ? (
                  appLogoUrl ? (
                    <img
                      src={appLogoUrl}
                      alt="E-byahe Tap Scatter Logo"
                      className="h-9 w-9 object-contain"
                    />
                  ) : (
                    <span className="text-xs font-extrabold text-[#D4AF37]">
                      E-BYAHE LOGO
                    </span>
                  )
                ) : (
                  <span>{LETTER_TILES.includes(cell) ? cell : "E"}</span>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={runScatterGame}
          className="w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-extrabold text-[#0B132B] disabled:opacity-50"
        >
          {busy ? "Spinning..." : "Spin Scatter Grid"}
        </button>
      </div>

      <p className="text-xs text-slate-300">{statusMessage}</p>
    </div>
  );
};
        
