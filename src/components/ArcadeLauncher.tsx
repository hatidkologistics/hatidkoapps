import React, { useEffect, useMemo, useState } from "react";
import { AiGamesBoard } from "./AiGamesBoard";
import { money, roundMoney } from "../lib/hatid-rules";

export type GameId = "scatter" | "color" | "tongits" | "pusoy";

interface ArcadeLauncherProps {
  creditBalance?: number;
  logoUrl?: string;
}

interface GameConfig {
  id: GameId;
  title: string;
  tag: string;
  seats: number;
  minBet: number;
  rakePercent: number;
  summary: string;
}

interface SeatState {
  seat: number;
  name: string;
  isBot: boolean;
  cardsLeft: number;
  status: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  isBot: boolean;
  text: string;
  time: string;
}

const GAMES: Record<GameId, GameConfig> = {
  scatter: {
    id: "scatter",
    title: "Golden Eagle Scatter Spin",
    tag: "SOLO ARCADE",
    seats: 1,
    minBet: 10,
    rakePercent: 5,
    summary: "Full-screen reels, gold bonus multipliers, at instant round log.",
  },
  color: {
    id: "color",
    title: "Royal Color Game",
    tag: "QUICK TABLE",
    seats: 1,
    minBet: 10,
    rakePercent: 5,
    summary: "3-dice gold stage na may malinaw na bet, win, at history strip.",
  },
  tongits: {
    id: "tongits",
    title: "Tong-its Multiplayer",
    tag: "3-SEAT TABLE",
    seats: 3,
    minBet: 50,
    rakePercent: 5,
    summary: "Multiplayer lobby, sapaw/meld tracker, companion seats & table chat.",
  },
  pusoy: {
    id: "pusoy",
    title: "Pusoy 13-Card Table",
    tag: "4-SEAT TABLE",
    seats: 4,
    minBet: 50,
    rakePercent: 5,
    summary: "4-seat table, hand-sort controls, companion seats & live chat.",
  },
};

const BOT_NAMES = ["Kuya Jun", "Ate Mia", "Boss Carlo", "Tito Rey"];

const BOT_BANTER = [
  "Sige, draw na! Wag mo itago yung pares.",
  "Grabe yung bato mo, muntik na akong ma-burn.",
  "Kalma lang, may pang-sapaw pa ako sa kamay.",
  "Bilisan natin para makapag-revenge agad!",
];

function nowLabel() {
  return new Date().toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const ArcadeLauncher: React.FC<ArcadeLauncherProps> = ({
  creditBalance = 2450,
  logoUrl = "/icon-512.png",
}) => {
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [progress, setProgress] = useState(0);

  const [wallet, setWallet] = useState(creditBalance);
  const [bet, setBet] = useState(50);
  const [lastWin, setLastWin] = useState(0);
  const [roundNote, setRoundNote] = useState("Handa na ang mesa.");

  // Multiplayer seat-fill & chat state for Tong-its / Pusoy
  const [waitSeconds, setWaitSeconds] = useState(12);
  const [seats, setSeats] = useState<SeatState[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const activeConfig = selectedGame ? GAMES[selectedGame] : null;
  const isCardTable = selectedGame === "tongits" || selectedGame === "pusoy";

  useEffect(() => {
    if (!selectedGame) return;

    const cfg = GAMES[selectedGame];
    setBet((prev) => (prev < cfg.minBet ? cfg.minBet : prev));
    setIsLoadingGame(true);
    setProgress(12);

    const t1 = setTimeout(() => setProgress(48), 320);
    const t2 = setTimeout(() => setProgress(82), 700);
    const t3 = setTimeout(() => {
      setProgress(100);
      setIsLoadingGame(false);
    }, 1150);

    // Initialize seats for multiplayer card tables
    const initialSeats: SeatState[] = Array.from({ length: cfg.seats }, (_, idx) => {
      if (idx === 0) {
        return {
          seat: 1,
          name: "Ikaw (Player)",
          isBot: false,
          cardsLeft: cfg.id === "pusoy" ? 13 : 12,
          status: "Ready",
        };
      }
      return {
        seat: idx + 1,
        name: `Seat ${idx + 1} (Waiting...)`,
        isBot: true,
        cardsLeft: cfg.id === "pusoy" ? 13 : 12,
        status: "Waiting",
      };
    });
    setSeats(initialSeats);
    setWaitSeconds(10);
    setMessages([
      {
        id: "sys-1",
        sender: "Table Host",
        isBot: false,
        text: `Pumasok sa ${cfg.title}. Transparent rake: ${cfg.rakePercent}% per pot.`,
        time: nowLabel(),
      },
    ]);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [selectedGame]);

  // Countdown to fill remaining seats with named companion players
  useEffect(() => {
    if (!selectedGame || isLoadingGame || !isCardTable) return;
    if (waitSeconds <= 0) return;

    const timer = setInterval(() => {
      setWaitSeconds((prev) => {
        if (prev <= 1) {
          setSeats((current) =>
            current.map((s, i) =>
              i === 0
                ? s
                : {
                    ...s,
                    name: BOT_NAMES[(i - 1) % BOT_NAMES.length],
                    isBot: true,
                    status: "Seated",
                  },
            ),
          );
          setMessages((msgs) => [
            ...msgs,
            {
              id: `fill-${Date.now()}`,
              sender: BOT_NAMES[0],
              isBot: true,
              text: "Kumpleto na tayo! Simulan na ang kamay.",
              time: nowLabel(),
            },
          ]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedGame, isLoadingGame, isCardTable, waitSeconds]);

  const rakePreview = useMemo(() => {
    if (!activeConfig) return 0;
    const pot = bet * activeConfig.seats;
    return roundMoney(pot * (activeConfig.rakePercent / 100));
  }, [activeConfig, bet]);

  const handlePlayRound = () => {
    if (!activeConfig) return;
    if (bet < activeConfig.minBet || bet > wallet) {
      setRoundNote(`Kailangan ng minimum ${money(activeConfig.minBet)} at sapat na balance.`);
      return;
    }

    const pot = bet * activeConfig.seats;
    const rake = roundMoney(pot * (activeConfig.rakePercent / 100));
    const netPot = roundMoney(pot - rake);

    // Fair RNG round resolution (no rigged 80% override)
    const winChance = isCardTable ? 1 / activeConfig.seats : 0.45;
    const won = Math.random() < winChance;

    if (won) {
      const payout = isCardTable ? netPot : roundMoney(bet * 1.9);
      const gain = roundMoney(payout - bet);
      setWallet((w) => roundMoney(w + gain));
      setLastWin(payout);
      setRoundNote(
        `PANALO! Payout ${money(payout)} (Rake: ${money(rake)}).`,
      );
    } else {
      setWallet((w) => roundMoney(w - bet));
      setLastWin(0);
      setRoundNote(
        `Talong kamay (-${money(bet)}). Table rake: ${money(rake)}.`,
      );
    }

    if (isCardTable) {
      const banter = BOT_BANTER[Math.floor(Math.random() * BOT_BANTER.length)];
      const speaker = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      setMessages((msgs) => [
        ...msgs.slice(-18),
        {
          id: `msg-${Date.now()}`,
          sender: speaker,
          isBot: true,
          text: banter,
          time: nowLabel(),
        },
      ]);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    setMessages((msgs) => [
      ...msgs.slice(-18),
      {
        id: `u-${Date.now()}`,
        sender: "Ikaw",
        isBot: false,
        text,
        time: nowLabel(),
      },
    ]);
    setChatInput("");

    // Companion reply in table chat
    setTimeout(() => {
      const reply = BOT_BANTER[Math.floor(Math.random() * BOT_BANTER.length)];
      const speaker = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      setMessages((msgs) => [
        ...msgs.slice(-18),
        {
          id: `b-${Date.now()}`,
          sender: speaker,
          isBot: true,
          text: reply,
          time: nowLabel(),
        },
      ]);
    }, 550);
  };

  // 1. LOBBY (1 card per game; walang naka-mount na laro sa likod)
  if (!selectedGame || !activeConfig) {
    return (
      <div className="space-y-4 rounded-3xl border border-[#D4AF37]/50 bg-[#070E21] p-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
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
            <div className="text-sm font-black text-[#D4AF37]">{money(wallet)}</div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(GAMES) as GameId[]).map((id) => {
            const g = GAMES[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedGame(id)}
                className="group rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#132040] via-[#0B132B] to-[#060B1A] p-4 text-left transition hover:border-[#D4AF37]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#D4AF37]">
                    {g.tag}
                  </span>
                  <span className="text-[11px] text-slate-300">
                    Min {money(g.minBet)}
                  </span>
                </div>
                <div className="mt-3 text-base font-black text-white group-hover:text-[#D4AF37]">
                  {g.title}
                </div>
                <p className="mt-1 text-xs text-slate-300">{g.summary}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. PER-GAME LOADING SCREEN (Golden Eagle theme)
  if (isLoadingGame) {
    return (
      <div className="flex min-h-[72vh] flex-col items-center justify-center rounded-3xl border border-[#D4AF37]/50 bg-[radial-gradient(circle_at_top,#1B2C55_0%,#0B132B_55%,#050914_100%)] p-6 text-center text-white">
        <img
          src={logoUrl}
          alt="Golden Eagle"
          className="h-24 w-24 rounded-3xl border-2 border-[#D4AF37] object-cover shadow-2xl"
        />
        <div className="mt-4 text-xs font-bold uppercase tracking-widest text-amber-200/80">
          Loading {activeConfig.tag}
        </div>
        <h3 className="mt-1 text-xl font-black text-[#D4AF37]">
          {activeConfig.title}
        </h3>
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
    <div className="space-y-4 rounded-3xl border border-[#D4AF37]/50 bg-[radial-gradient(circle_at_top,#17264B_0%,#0B132B_60%,#050914_100%)] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
            Single-Game Stage • {activeConfig.tag}
          </div>
          <h3 className="text-lg font-black text-[#D4AF37]">
            {activeConfig.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="rounded-xl border border-[#D4AF37]/50 bg-[#121D38] px-3 py-1.5 text-xs font-extrabold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#060B1A]"
        >
          ← Exit to Lobby
        </button>
      </div>

      {/* Bet / Win / Rake Strip */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#060B1A]/90 p-3 text-xs">
        <div>
          <div className="text-[10px] text-slate-400">BALANCE</div>
          <div className="font-black text-[#D4AF37]">{money(wallet)}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">LAST WIN</div>
          <div className="font-black text-emerald-300">{money(lastWin)}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">
            RAKE ({activeConfig.rakePercent}%)
          </div>
          <div className="font-black text-amber-200">{money(rakePreview)}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {[50, 100, 250, 500].map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => setBet(amt)}
            className={`rounded-xl px-3 py-2 text-xs font-extrabold ${
              bet === amt
                ? "bg-[#D4AF37] text-[#060B1A]"
                : "border border-[#D4AF37]/30 bg-[#121D38] text-slate-200"
            }`}
          >
            Bet {money(amt)}
          </button>
        ))}
        <button
          type="button"
          onClick={handlePlayRound}
          className="ml-auto rounded-xl bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500 px-4 py-2 text-xs font-black text-[#060B1A]"
        >
          {isCardTable ? "Deal / Play Hand" : "Spin / Roll"}
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#060B1A]/80 px-3 py-2 text-xs text-amber-100">
        {roundNote}
      </div>

      {/* Multiplayer Seats & Table Chat for Tong-its / Pusoy */}
      {isCardTable ? (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-[#D4AF37]/30 bg-[#060B1A]/90 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-[#D4AF37]">Table Seats</span>
              <span className="text-slate-300">
                {waitSeconds > 0
                  ? `Seat-fill in ${waitSeconds}s`
                  : "Table Full"}
              </span>
            </div>
            {seats.map((seat) => (
              <div
                key={seat.seat}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1733] px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-bold text-white">{seat.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {seat.cardsLeft} cards • {seat.status}
                  </div>
                </div>
                <span className="rounded-md bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-bold text-[#D4AF37]">
                  Seat {seat.seat}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-between space-y-2 rounded-2xl border border-[#D4AF37]/30 bg-[#060B1A]/90 p-3">
            <div className="text-xs font-black text-[#D4AF37]">Table Chat</div>
            <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-lg border border-white/10 bg-[#0D1733] px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-amber-200">{m.sender}</span>
                    <span className="text-slate-400">{m.time}</span>
                  </div>
                  <div className="text-slate-200">{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-1.5">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Mag-chat sa mesa..."
                className="flex-1 rounded-xl border border-[#D4AF37]/30 bg-[#0D1733] px-3 py-2 text-xs text-white outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#D4AF37] px-3 py-2 text-xs font-black text-[#060B1A]"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      ) : (
        <AiGamesBoard creditBalance={wallet} appLogoUrl={logoUrl} />
      )}
    </div>
  );
};

export default ArcadeLauncher;
