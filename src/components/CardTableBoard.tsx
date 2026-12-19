import React, { useMemo, useState } from "react";

type Suit = "♠" | "♥" | "♦" | "♣";
interface CardItem {
  id: string;
  rank: number; // 1 (A) .. 13 (K)
  label: string;
  suit: Suit;
}

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];

function makeDeck(): CardItem[] {
  const deck: CardItem[] = [];
  for (const suit of SUITS) {
    RANKS.forEach((label, idx) => {
      deck.push({ id: `${label}${suit}`, rank: idx + 1, label, suit });
    });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const CardTableBoard: React.FC<{ game: "tongits" | "pusoy" }> = ({ game }) => {
  const [deck, setDeck] = useState<CardItem[]>(() => makeDeck());
  const [hand, setHand] = useState<CardItem[]>(() =>
    makeDeck().slice(0, game === "pusoy" ? 13 : 12),
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [discardTop, setDiscardTop] = useState<CardItem | null>(null);
  const [melds, setMelds] = useState<string[]>([]);
  const [pusoyHands, setPusoyHands] = useState<{
    front: CardItem[];
    middle: CardItem[];
    back: CardItem[];
  }>({ front: [], middle: [], back: [] });
  const [status, setStatus] = useState("Handa na ang baraha.");

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const redeal = () => {
    const fresh = makeDeck();
    const count = game === "pusoy" ? 13 : 12;
    setHand(fresh.slice(0, count));
    setDeck(fresh.slice(count));
    setSelectedIds([]);
    setDiscardTop(null);
    setMelds([]);
    setPusoyHands({ front: [], middle: [], back: [] });
    setStatus(`Nag-bahig muli (${count} cards).`);
  };

  const sortHand = () => {
    setHand((prev) =>
      [...prev].sort((a, b) => a.rank - b.rank || a.suit.localeCompare(b.suit)),
    );
    setStatus("Na-sort ang kamay ayon sa rank at suit.");
  };

  const drawFromDeck = () => {
    if (deck.length === 0) return setStatus("Ubos na ang deck.");
    const [top, ...rest] = deck;
    setDeck(rest);
    setHand((prev) => [...prev, top]);
    setStatus(`Bumunot ng ${top.label}${top.suit}.`);
  };

  const discardSelected = () => {
    if (selectedIds.length !== 1) return setStatus("Pumili ng 1 card para i-discard.");
    const target = hand.find((c) => c.id === selectedIds[0]);
    if (!target) return;
    setHand((prev) => prev.filter((c) => c.id !== target.id));
    setDiscardTop(target);
    setSelectedIds([]);
    setStatus(`Na-discard ang ${target.label}${target.suit}.`);
  };

  const meldSelected = () => {
    if (selectedIds.length < 3) return setStatus("Pumili ng 3+ cards para mag-meld.");
    const picked = hand.filter((c) => selectedIds.includes(c.id));
    setMelds((prev) => [...prev, picked.map((c) => `${c.label}${c.suit}`).join(" ")]);
    setHand((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
    setSelectedIds([]);
    setStatus("Naibaba ang meld/bahay.");
  };

  const autoArrangePusoy = () => {
    const sorted = [...hand].sort((a, b) => b.rank - a.rank);
    setPusoyHands({
      back: sorted.slice(0, 5),
      middle: sorted.slice(5, 10),
      front: sorted.slice(10, 13),
    });
    setStatus("Na-ayos ang Pusoy hands (Back 5 • Middle 5 • Front 3).");
  };

  const cardTone = (suit: Suit) =>
    suit === "♥" || suit === "♦" ? "text-rose-600" : "text-slate-900";

  const remainingCount = useMemo(() => deck.length, [deck]);

  return (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#060B1A]/95 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-black text-[#D4AF37]">
          {game === "tongits" ? "Tong-its Table Board" : "Pusoy 13-Card Board"}
        </span>
        <span className="text-slate-300">
          Deck: {remainingCount} • Discard: {discardTop ? `${discardTop.label}${discardTop.suit}` : "—"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={redeal} className="rounded-lg bg-[#D4AF37] px-2.5 py-1.5 text-[11px] font-black text-[#060B1A]">
          Bahig / Deal
        </button>
        <button type="button" onClick={sortHand} className="rounded-lg border border-[#D4AF37]/40 bg-[#121D38] px-2.5 py-1.5 text-[11px] font-bold text-white">
          Sort
        </button>
        {game === "tongits" ? (
          <>
            <button type="button" onClick={drawFromDeck} className="rounded-lg border border-[#D4AF37]/40 bg-[#121D38] px-2.5 py-1.5 text-[11px] font-bold text-white">
              Draw
            </button>
            <button type="button" onClick={discardSelected} className="rounded-lg border border-[#D4AF37]/40 bg-[#121D38] px-2.5 py-1.5 text-[11px] font-bold text-white">
              Discard
            </button>
            <button type="button" onClick={meldSelected} className="rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200">
              Meld / Baba
            </button>
          </>
        ) : (
          <button type="button" onClick={autoArrangePusoy} className="rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200">
            Ayusin (3-5-5)
          </button>
        )}
      </div>

      <div className="text-[11px] text-amber-200">{status}</div>

      <div className="flex flex-wrap gap-1.5">
        {hand.map((c) => {
          const active = selectedIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleSelect(c.id)}
              className={`h-16 w-11 rounded-lg border bg-white text-center shadow transition ${cardTone(c.suit)} ${
                active ? "-translate-y-2 border-4 border-[#D4AF37]" : "border-slate-300"
              }`}
            >
              <div className="text-xs font-black leading-none pt-1.5">{c.label}</div>
              <div className="text-base leading-none mt-1">{c.suit}</div>
            </button>
          );
        })}
      </div>

      {game === "tongits" && melds.length > 0 && (
        <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0D1733] p-2 text-[11px]">
          <span className="font-bold text-[#D4AF37]">Melds: </span>
          {melds.join(" | ")}
        </div>
      )}

      {game === "pusoy" && (
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          {(["front", "middle", "back"] as const).map((tier) => (
            <div key={tier} className="rounded-xl border border-[#D4AF37]/25 bg-[#0D1733] p-2">
              <div className="font-bold uppercase text-[#D4AF37]">{tier}</div>
              <div className="mt-1 text-slate-200">
                {pusoyHands[tier].map((c) => `${c.label}${c.suit}`).join(" ") || "Wala pa"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
