import { useMemo, useState } from "react";
import { ArrowUpDown, Layers, Send, Sparkles } from "lucide-react";

export type Suit = "♠" | "♥" | "♦" | "♣";

export interface CardItem {
  id: string;
  rank: number; // 1 = A, 11 = J, 12 = Q, 13 = K
  label: string;
  suit: Suit;
}

export interface OpponentDiscard {
  seat: string;
  cards: CardItem[];
}

interface TongitsBoardProps {
  hand?: CardItem[];
  opponentDiscards?: OpponentDiscard[];
  deckCount?: number;
  potPhp?: number;
  turnLabel?: string;
  onDiscard?: (cardId: string) => void;
  onMeld?: (cardIds: string[]) => void;
}

const RANK_ORDER: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  10: 10,
  11: 11,
  12: 12,
  13: 13,
};

const SAMPLE_HAND: CardItem[] = [
  { id: "t1", rank: 1, label: "A", suit: "♦" },
  { id: "t2", rank: 2, label: "2", suit: "♠" },
  { id: "t3", rank: 4, label: "4", suit: "♣" },
  { id: "t4", rank: 5, label: "5", suit: "♣" },
  { id: "t5", rank: 6, label: "6", suit: "♦" },
  { id: "t6", rank: 7, label: "7", suit: "♥" },
  { id: "t7", rank: 8, label: "8", suit: "♥" },
  { id: "t8", rank: 9, label: "9", suit: "♠" },
  { id: "t9", rank: 9, label: "9", suit: "♣" },
  { id: "t10", rank: 9, label: "9", suit: "♥" },
  { id: "t11", rank: 11, label: "J", suit: "♠" },
  { id: "t12", rank: 12, label: "Q", suit: "♦" },
];

export default function TongitsBoard({
  hand = SAMPLE_HAND,
  opponentDiscards = [
    { seat: "Seat 2 · Kuya Jun", cards: [{ id: "o2-1", rank: 3, label: "3", suit: "♣" }] },
    { seat: "Seat 3 · Ate Mia", cards: [{ id: "o3-1", rank: 10, label: "10", suit: "♥" }] },
  ],
  deckCount = 40,
  potPhp = 0,
  turnLabel = "Your Turn",
  onDiscard,
  onMeld,
}: TongitsBoardProps) {
  const [sortMode, setSortMode] = useState<"rank" | "suit">("rank");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [infoNote, setInfoNote] = useState("Tap cards to meld/sapal, or drag/tap 1 card to discard.");

  const sortedHand = useMemo(() => {
    const copy = [...hand];
    if (sortMode === "rank") {
      copy.sort((a, b) => (RANK_ORDER[a.rank] ?? a.rank) - (RANK_ORDER[b.rank] ?? b.rank));
    } else {
      copy.sort((a, b) => a.suit.localeCompare(b.suit) || a.rank - b.rank);
    }
    return copy;
  }, [hand, sortMode]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleDiscardCard(id: string) {
    onDiscard?.(id);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setInfoNote("Na-submit ang discard sa table.");
  }

  function handleMeldSelected() {
    if (selectedIds.length < 3) {
      setInfoNote("Pumili ng kahit 3 magkakaparehong rank o sequence para sa Meld/Sapal.");
      return;
    }
    onMeld?.(selectedIds);
    setInfoNote(`Na-queue ang meld para sa ${selectedIds.length} cards.`);
    setSelectedIds([]);
  }

  return (
    <section className="etap-card space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#F5DF8A]">Tong-its Table</h2>
          <p className="text-xs text-slate-300">
            Turn: <strong className="text-white">{turnLabel}</strong> · Deck: {deckCount} · Pot: ₱
            {potPhp.toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSortMode((m) => (m === "rank" ? "suit" : "rank"))}
            className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-1.5 text-xs font-bold text-[#F5DF8A]"
          >
            <ArrowUpDown size={14} />
            Auto Sort ({sortMode === "rank" ? "Rank" : "Suit"})
          </button>
          <button
            type="button"
            onClick={handleMeldSelected}
            className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
          >
            <Layers size={14} />
            Meld / Sapal
          </button>
          <button
            type="button"
            disabled={selectedIds.length !== 1}
            onClick={() => handleDiscardCard(selectedIds[0])}
            className="etap-gold-btn flex items-center gap-1 px-3 py-1.5 text-xs disabled:opacity-40"
          >
            <Send size={14} />
            Discard
          </button>
        </div>
      </div>

      {/* Opponent Discard History */}
      <div className="grid gap-2 sm:grid-cols-2">
        {opponentDiscards.map((opp) => (
          <div
            key={opp.seat}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (draggedId) handleDiscardCard(draggedId);
              setDraggedId(null);
            }}
            className="rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-3"
          >
            <div className="mb-1.5 text-xs font-bold text-[#F5DF8A]">{opp.seat} · Discards</div>
            <div className="flex flex-wrap gap-1.5">
              {opp.cards.length === 0 ? (
                <span className="text-xs text-slate-400">Wala pang tapon</span>
              ) : (
                opp.cards.map((c) => (
                  <span
                    key={c.id}
                    className={`rounded-md bg-white px-2 py-0.5 text-xs font-black ${
                      c.suit === "♥" || c.suit === "♦" ? "text-rose-600" : "text-slate-900"
                    }`}
                  >
                    {c.label}
                    {c.suit}
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Player Hand */}
      <div className="flex flex-wrap gap-2">
        {sortedHand.map((card) => {
          const active = selectedIds.includes(card.id);
          const isRed = card.suit === "♥" || card.suit === "♦";
          return (
            <button
              key={card.id}
              type="button"
              draggable
              onDragStart={() => setDraggedId(card.id)}
              onClick={() => toggleSelect(card.id)}
              className={`flex h-16 w-12 flex-col items-center justify-center rounded-xl bg-white text-sm font-black shadow transition ${
                isRed ? "text-rose-600" : "text-slate-900"
              } ${active ? "-translate-y-2 ring-4 ring-[#D4AF37]" : "border border-slate-300"}`}
            >
              <span>{card.label}</span>
              <span className="text-base leading-none">{card.suit}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-slate-200">
        <Sparkles size={14} className="text-[#D4AF37]" />
        <span>{infoNote}</span>
      </div>
    </section>
  );
}
