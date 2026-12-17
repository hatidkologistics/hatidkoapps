import React, { useEffect, useState } from "react";
import { Gamepad2, Sparkles, Upload, ArrowLeft, Dices, Zap, Trophy } from "lucide-react";
import { playAppSound } from "../lib/sound-manager";

interface AiGamesBoardProps {
  creditBalance?: number;
  appLogoUrl?: string;
}

interface CustomGamePack {
  id: string;
  name: string;
  tagline: string;
  type: "color" | "scatter" | "custom";
  symbols?: string[];
  accent?: string;
}

const CUSTOM_GAMES_KEY = "etap_gaming_custom_packs_v1";

const COLOR_TILES = [
  { name: "Gold", hex: "#D4AF37", glow: "shadow-[0_0_25px_rgba(212,175,55,0.65)]" },
  { name: "Crimson", hex: "#E11D48", glow: "shadow-[0_0_25px_rgba(225,29,72,0.65)]" },
  { name: "Emerald", hex: "#10B981", glow: "shadow-[0_0_25px_rgba(16,185,129,0.65)]" },
  { name: "Royal Blue", hex: "#2563EB", glow: "shadow-[0_0_25px_rgba(37,99,235,0.65)]" },
  { name: "Amethyst", hex: "#9333EA", glow: "shadow-[0_0_25px_rgba(147,51,234,0.65)]" },
  { name: "Ivory", hex: "#F8FAFC", glow: "shadow-[0_0_25px_rgba(248,250,252,0.55)]" },
];

const DEFAULT_SCATTER_SYMBOLS = ["👑", "🦅", "💎", "⚡", "🪙", "🔥"];

export const AiGamesBoard: React.FC<AiGamesBoardProps> = ({
  creditBalance = 2450,
  appLogoUrl,
}) => {
  const [balance, setBalance] = useState(creditBalance);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [customGames, setCustomGames] = useState<CustomGamePack[]>([]);
  const [deployMessage, setDeployMessage] = useState("");

  // Color Game state
  const [pickedColor, setPickedColor] = useState("Gold");
  const [rolledColors, setRolledColors] = useState<string[]>(["Gold", "Emerald", "Royal Blue"]);
  const [rolling, setRolling] = useState(false);
  const [colorResult, setColorResult] = useState("");

  // Scatter state
  const [bet, setBet] = useState(10);
  const [reels, setReels] = useState<string[]>(["🦅", "👑", "💎", "⚡", "🪙", "🔥", "💎", "🦅", "👑"]);
  const [spinning, setSpinning] = useState(false);
  const [scatterResult, setScatterResult] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_GAMES_KEY);
      if (saved) setCustomGames(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const openGameWithSplash = (gameId: string) => {
    setIsLoadingGame(true);
    setLoadProgress(15);
    setActiveGameId(gameId);

    const t1 = window.setTimeout(() => setLoadProgress(55), 250);
    const t2 = window.setTimeout(() => setLoadProgress(92), 550);
    const t3 = window.setTimeout(() => {
      setLoadProgress(100);
      setIsLoadingGame(false);
    }, 850);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  };

  const handleDeployGameFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CustomGamePack>;
        if (!parsed.name) {
          setDeployMessage("Kailangan ng 'name' field sa iyong .json game file.");
          return;
        }
        const pack: CustomGamePack = {
          id: parsed.id || `custom-${Date.now()}`,
          name: parsed.name,
          tagline: parsed.tagline || "Custom deployed E-Tap Gaming module",
          type: parsed.type === "color" || parsed.type === "scatter" ? parsed.type : "custom",
          symbols: Array.isArray(parsed.symbols) ? parsed.symbols : DEFAULT_SCATTER_SYMBOLS,
          accent: parsed.accent || "#D4AF37",
        };
        const next = [pack, ...customGames];
        setCustomGames(next);
        localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
        setDeployMessage(`Na-deploy na ang bagong laro: "${pack.name}"!`);
        playAppSound("notification");
      } catch {
        setDeployMessage("Hindi mabasa ang file. Siguraduhing valid .json format ito.");
      }
    };
    reader.readAsText(file);
  };

  const handleRollColorGame = () => {
    if (rolling || balance < bet) return;
    setRolling(true);
    setColorResult("");
    setBalance((b) => Number((b - bet).toFixed(2)));
    playAppSound("game_spin");

    window.setTimeout(() => {
      const outcome = Array.from({ length: 3 }, () =>
        COLOR_TILES[Math.floor(Math.random() * COLOR_TILES.length)].name,
      );
      setRolledColors(outcome);
      const hits = outcome.filter((c) => c === pickedColor).length;
      if (hits > 0) {
        const win = bet * (hits + 1);
        setBalance((b) => Number((b + win).toFixed(2)));
        setColorResult(`PANALO! ${hits}x ${pickedColor} • +₱${win.toFixed(2)}`);
        playAppSound("game_win");
      } else {
        setColorResult(`Walang tama sa "${pickedColor}". Subukan ulit!`);
      }
      setRolling(false);
    }, 650);
  };

  const handleSpinScatter = (symbols: string[] = DEFAULT_SCATTER_SYMBOLS) => {
    if (spinning || balance < bet) return;
    setSpinning(true);
    setScatterResult("");
    setBalance((b) => Number((b - bet).toFixed(2)));
    playAppSound("game_spin");

    window.setTimeout(() => {
      const nextReels = Array.from({ length: 9 }, () =>
        symbols[Math.floor(Math.random() * symbols.length)],
      );
      setReels(nextReels);
      const crownCount = nextReels.filter((s) => s === symbols[0] || s === symbols[1]).length;
      if (crownCount >= 4) {
        const win = bet * 3;
        setBalance((b) => Number((b + win).toFixed(2)));
        setScatterResult(`JACKPOT SCATTER! ${crownCount}x Hits • +₱${win.toFixed(2)}`);
        playAppSound("game_win");
      } else if (crownCount === 3) {
        const win = bet * 1.5;
        setBalance((b) => Number((b + win).toFixed(2)));
        setScatterResult(`BONUS WIN! 3x Hits • +₱${win.toFixed(2)}`);
        playAppSound("game_win");
      } else {
        setScatterResult("Next spin! Malapit na ang Scatter bonus.");
      }
      setSpinning(false);
    }, 700);
  };

  const activeCustom = customGames.find((g) => g.id === activeGameId);

  return (
    <section className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#D4AF37]">
            <Gamepad2 size={20} /> E-Tap Gaming (3D Arcade Lobby)
          </h2>
          <p className="text-xs text-slate-300">
            Credits: <strong className="text-[#D4AF37]">₱{balance.toFixed(2)}</strong> • Pumili ng laro o mag-deploy ng bagong game file.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4AF37] px-3 py-2 text-xs font-extrabold text-[#0B132B] hover:bg-[#e3c14d]">
          <Upload size={14} /> Deploy Game File (.json)
          <input
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleDeployGameFile(e.target.files?.[0])}
          />
        </label>
      </div>

      {deployMessage && (
        <div className="rounded-lg border border-emerald-400/40 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">
          {deployMessage}
        </div>
      )}

      {/* Closed Lobby by default */}
      {!activeGameId ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* 3D Color Game Card */}
          <button
            type="button"
            onClick={() => openGameWithSplash("color-game")}
            className="group rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#131E3A] via-[#0B132B] to-[#1a274c] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:border-[#D4AF37]"
          >
            <div className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#b38b22] text-[#0B132B] shadow-[0_6px_20px_rgba(212,175,55,0.45)]">
              <Dices size={24} />
            </div>
            <h3 className="text-base font-extrabold text-white">3D Color Game</h3>
            <p className="mt-1 text-xs text-slate-300">
              Buhay na buhay na 3D dice glow effects at instant reward feedback.
            </p>
            <span className="mt-3 inline-block rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-extrabold text-[#0B132B]">
              TAP TO PLAY →
            </span>
          </button>

          {/* 3D Scatter Card */}
          <button
            type="button"
            onClick={() => openGameWithSplash("scatter")}
            className="group rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1338] via-[#0B132B] to-[#131E3A] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:border-[#D4AF37]"
          >
            <div className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] text-[#0B132B] shadow-[0_6px_20px_rgba(245,158,11,0.45)]">
              <Zap size={24} />
            </div>
            <h3 className="text-base font-extrabold text-white">3D Golden Scatter</h3>
            <p className="mt-1 text-xs text-slate-300">
              Neon gold reels na may crown at eagle multipliers.
            </p>
            <span className="mt-3 inline-block rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-extrabold text-[#0B132B]">
              TAP TO PLAY →
            </span>
          </button>

          {/* Dynamically Deployed Games */}
          {customGames.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => openGameWithSplash(g.id)}
              className="group rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-5 text-left shadow-lg transition hover:-translate-y-1 hover:border-[#D4AF37]"
            >
              <div className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
                <Trophy size={24} />
              </div>
              <h3 className="text-base font-extrabold text-white">{g.name}</h3>
              <p className="mt-1 text-xs text-slate-300">{g.tagline}</p>
              <span className="mt-3 inline-block rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-extrabold text-[#0B132B]">
                LAUNCH DEPLOYED →
              </span>
            </button>
          ))}
        </div>
      ) : isLoadingGame ? (
        /* Splash / Loading Screen before game opens */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-b from-[#0B132B] via-[#131E3A] to-[#0B132B] px-6 py-14 text-center">
          {appLogoUrl ? (
            <img src={appLogoUrl} alt="E-Tap Gaming" className="mb-4 size-20 rounded-2xl border border-[#D4AF37]/60 object-cover shadow-lg" />
          ) : (
            <div className="mb-4 flex size-20 items-center justify-center rounded-2xl border-2 border-[#D4AF37] bg-[#0B132B] text-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.45)]">
              <Sparkles size={36} />
            </div>
          )}
          <h3 className="text-xl font-black tracking-wider text-[#D4AF37]">E-TAP GAMING</h3>
          <p className="mt-1 text-xs text-slate-300">Powered by E-byahe Tap • Loading 3D Stage...</p>
          <div className="mt-5 h-3 w-full max-w-xs overflow-hidden rounded-full border border-[#D4AF37]/50 bg-[#0B132B]">
            <div
              className="h-full bg-gradient-to-r from-[#b38b22] via-[#D4AF37] to-[#fde68a] transition-all duration-300"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-bold text-[#D4AF37]">{loadProgress}% Loading...</p>
        </div>
      ) : (
        /* Active Game Screen */
        <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveGameId(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#0B132B] px-3 py-1.5 text-xs font-bold text-[#D4AF37]"
            >
              <ArrowLeft size={14} /> Balik sa Lobby
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-300">Bet:</span>
              {[10, 20, 50].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setBet(v)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    bet === v ? "bg-[#D4AF37] text-[#0B132B]" : "border border-[#D4AF37]/30 bg-[#0B132B] text-white"
                  }`}
                >
                  ₱{v}
                </button>
              ))}
            </div>
          </div>

          {activeGameId === "color-game" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {COLOR_TILES.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setPickedColor(c.name)}
                    className={`rounded-xl border-2 p-3 text-center text-xs font-extrabold transition ${
                      pickedColor === c.name
                        ? `scale-105 border-white ${c.glow}`
                        : "border-white/20 opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c.hex, color: c.name === "Ivory" || c.name === "Gold" ? "#0B132B" : "#FFFFFF" }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center gap-4 rounded-2xl border border-[#D4AF37]/30 bg-[#0B132B] py-6">
                {rolledColors.map((colorName, idx) => {
                  const tile = COLOR_TILES.find((t) => t.name === colorName) || COLOR_TILES[0];
                  return (
                    <div
                      key={`${colorName}-${idx}`}
                      className={`flex size-16 items-center justify-center rounded-2xl border-2 border-white/80 text-[10px] font-black shadow-xl transition-transform ${
                        rolling ? "animate-bounce" : ""
                      } ${tile.glow}`}
                      style={{
                        backgroundColor: tile.hex,
                        color: tile.name === "Ivory" || tile.name === "Gold" ? "#0B132B" : "#FFFFFF",
                      }}
                    >
                      {colorName}
                    </div>
                  );
                })}
              </div>

              {colorResult && (
                <p className="text-center text-sm font-extrabold text-[#D4AF37]">{colorResult}</p>
              )}

              <button
                type="button"
                onClick={handleRollColorGame}
                disabled={rolling}
                className="w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-black text-[#0B132B] shadow-lg hover:bg-[#e3c14d]"
              >
                {rolling ? "ROLLING 3D DICE..." : `ROLL 3D COLOR GAME (₱${bet})`}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl border-2 border-[#D4AF37]/50 bg-[#0B132B] p-4 shadow-inner">
                {reels.map((sym, idx) => (
                  <div
                    key={idx}
                    className={`flex h-20 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#1a274c] to-[#0B132B] text-3xl shadow-lg transition-transform ${
                      spinning ? "animate-pulse scale-95" : "hover:scale-105"
                    }`}
                  >
                    {sym}
                  </div>
                ))}
              </div>

              {scatterResult && (
                <p className="text-center text-sm font-extrabold text-[#D4AF37]">{scatterResult}</p>
              )}

              <button
                type="button"
                onClick={() => handleSpinScatter(activeCustom?.symbols || DEFAULT_SCATTER_SYMBOLS)}
                disabled={spinning}
                className="w-full rounded-xl bg-gradient-to-r from-[#b38b22] via-[#D4AF37] to-[#f3d46b] py-3 text-sm font-black text-[#0B132B] shadow-lg"
              >
                {spinning
                  ? "SPINNING 3D SCATTER..."
                  : `SPIN ${activeCustom ? activeCustom.name.toUpperCase() : "GOLDEN SCATTER"} (₱${bet})`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
