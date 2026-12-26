import { useMemo, useState } from "react";
import { CheckCircle2, AlertOctagon, Wand2, RotateCcw } from "lucide-react";
import type { CardItem } from "./TongitsBoard";

type ZoneKey = "front" | "middle" | "back";

interface PusoyBoardProps {
  cards?: CardItem[];
  onConfirmArrangement?: (zones: Record<ZoneKey, CardItem[]>) => void;
}

const SAMPLE_13: CardItem[] = [
  { id: "p1", rank: 8, label: "8", suit: "♠" },
  { id: "p2", rank: 9, label: "9", suit: "♥" },
  { id: "p3", rank: 9, label: "9", suit: "♠" },
  { id: "p4", rank: 7, label: "7", suit: "♥" },
  { id: "p5", rank: 12, label: "Q", suit: "♥" },
  { id: "p6", rank: 6, label: "6", suit: "♥" },
  { id: "p7", rank: 1, label: "A", suit: "♦" },
  { id: "p8", rank: 13, label: "K", suit: "♠" },
  { id: "p9", rank: 12, label: "Q", suit: "♣" },
  { id: "p10", rank: 10, label: "10", suit: "♣" },
  { id: "p11", rank: 5, label: "5", suit: "♣" },
  { id: "p12", rank: 6, label: "6", suit: "♦" },
  { id: "p13", rank: 1, label: "A", suit: "♣" },
];

const ZONE_CAPS: Record<ZoneKey, number> = {
  front: 3,
  middle: 5,
  back: 5,
};

export default function PusoyBoard({ cards = SAMPLE_13, onConfirmArrangement }: PusoyBoardProps) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(cards[0]?.id ?? null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [zones, setZones] = useState<Record<ZoneKey, CardItem[]>>({
    front: [],
    middle: [],
    back: [],
  });

  const assignedIds = useMemo(() => {
    const set = new Set<string>();
    (["front", "middle", "back"] as ZoneKey[]).forEach((k) => {
      zones[k].forEach((c) => set.add(c.id));
    });
    return set;
  }, [zones]);

  const unassignedCards = useMemo(
    () => cards.filter((c) => !assignedIds.has(c.id)),
    [cards, assignedIds],
  );

  function assignCardToZone(cardId: string, targetZone: ZoneKey) {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    if (zones[targetZone].length >= ZONE_CAPS[targetZone]) return;

    setZones((prev) => {
      const cleaned: Record<ZoneKey, CardItem[]> = {
        front: prev.front.filter((c) => c.id !== cardId),
        middle: prev.middle.filter((c) => c.id !== cardId),
        back: prev.back.filter((c) => c.id !== cardId),
      };
      cleaned[targetZone] = [...cleaned[targetZone], card];
      return cleaned;
    });
    setSelectedCardId(null);
  }

  function handleAutoArrange() {
    const sorted = [...cards].sort((a, b) => b.rank - a.rank);
    setZones({
      back: sorted.slice(0, 5),
      middle: sorted.slice(5, 10),
      front: sorted.slice(10, 13),
    });
    setSelectedCardId(null);
  }

  function handleReset() {
    setZones({ front: [], middle: [], back: [] });
    setSelectedCardId(cards[0]?.id ?? null);
  }

  const isComplete =
    zones.front.length === 3 && zones.middle.length === 5 && zones.back.length === 5;

  const frontScore = zones.front.reduce((s, c) => s + c.rank, 0);
  const middleScore = zones.middle.reduce((s, c) => s + c.rank, 0);
  const backScore = zones.back.reduce((s, c) => s + c.rank, 0);
  const isPossibleFoul = isComplete && (frontScore > middleScore || middleScore > backScore);

  return (
    <section className="etap-card space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#F5DF8A]">Pusoy 13-Card Board (3-5-5)</h2>
          <p className="text-xs text-slate-300">
            Drag o tap card → tap Front/Middle/Back slot para mag-assign.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoArrange}
            className="flex items-center gap-1 rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-1.5 text-xs font-bold text-[#F5DF8A]"
          >
            <Wand2 size={14} />
            Auto (3-5-5)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 rounded-xl border border-white/20 bg-[#060B1A] px-3 py-1.5 text-xs font-bold text-white"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* Unassigned Pool */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#060B1A] p-3">
        {unassignedCards.length === 0 ? (
          <span className="text-xs text-emerald-300">Lahat ng 13 cards ay naka-assign na.</span>
        ) : (
          unassignedCards.map((card) => {
            const isRed = card.suit === "♥" || card.suit === "♦";
            const active = selectedCardId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                draggable
                onDragStart={() => setDraggedCardId(card.id)}
                onClick={() => setSelectedCardId(card.id)}
                className={`flex h-14 w-10 flex-col items-center justify-center rounded-lg bg-white text-xs font-black ${
                  isRed ? "text-rose-600" : "text-slate-900"
                } ${active ? "ring-4 ring-[#D4AF37]" : ""}`}
              >
                <span>{card.label}</span>
                <span>{card.suit}</span>
              </button>
            );
          })
        )}
      </div>

      {/* 3-5-5 Zones */}
      <div className="grid gap-3 md:grid-cols-3">
        {(["front", "middle", "back"] as ZoneKey[]).map((zoneKey) => {
          const cap = ZONE_CAPS[zoneKey];
          const items = zones[zoneKey];
          return (
            <div
              key={zoneKey}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedCardId) assignCardToZone(draggedCardId, zoneKey);
                setDraggedCardId(null);
              }}
              onClick={() => {
                if (selectedCardId) assignCardToZone(selectedCardId, zoneKey);
              }}
              className="min-h-28 cursor-pointer rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] p-3"
            >
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#F5DF8A]">
                <span className="uppercase">{zoneKey}</span>
                <span>
                  {items.length}/{cap}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {items.map((c) => (
                  <span
                    key={c.id}
                    className={`rounded-md bg-white px-2 py-1 text-xs font-black ${
                      c.suit === "♥" || c.suit === "♦" ? "text-rose-600" : "text-slate-900"
                    }`}
                  >
                    {c.label}
                    {c.suit}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          {isPossibleFoul ? (
            <span className="flex items-center gap-1 text-rose-400">
              <AlertOctagon size={15} />
              Posibleng Foul: i-check ang rank order ng Front / Middle / Back.
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-300">
              <CheckCircle2 size={15} />
              {isComplete ? "Hand ready (3-5-5)." : "Kumpletuhin ang 3-5-5 slots."}
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!isComplete}
          onClick={() => onConfirmArrangement?.(zones)}
          className="etap-gold-btn px-4 py-2 text-sm disabled:opacity-40"
        >
          Lock Hand
        </button>
      </div>
    </section>
  );
}
