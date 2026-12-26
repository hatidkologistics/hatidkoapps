import { useMemo } from "react";

interface ScatterMatrixBoardProps {
  /** 100 items (5 blocks of 20). Kung kulang, pupunuin ng neutral placeholder. */
  cells?: string[];
  spinning?: boolean;
  lastPayoutPhp?: number;
}

const DEFAULT_SYMBOLS = ["🦅", "👑", "📦", "⚡", "💎"];

export default function ScatterMatrixBoard({
  cells,
  spinning = false,
  lastPayoutPhp = 0,
}: ScatterMatrixBoardProps) {
  const blocks = useMemo(() => {
    const total = 100;
    const list = Array.from({ length: total }, (_, idx) => {
      if (cells && cells[idx]) return cells[idx];
      return DEFAULT_SYMBOLS[(idx * 7) % DEFAULT_SYMBOLS.length];
    });
    return Array.from({ length: 5 }, (_, blockIdx) => ({
      blockNumber: blockIdx + 1,
      items: list.slice(blockIdx * 20, blockIdx * 20 + 20),
    }));
  }, [cells]);

  return (
    <section className="etap-card space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#F5DF8A]">Scatter Grid (5 × 20 Blocks)</h2>
          <p className="text-xs text-slate-300">
            100 blocks total · Server-seeded outcome only (no unlimited-win mode)
          </p>
        </div>
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-1.5 text-right text-xs">
          <span className="text-slate-400">Last Payout: </span>
          <strong className="text-emerald-300">
            ₱{Math.max(0, lastPayoutPhp).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </strong>
        </div>
      </div>

      <div className="etap-scatter-matrix">
        {blocks.map((block) => (
          <div key={block.blockNumber} className="etap-scatter-block space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#F5DF8A]">
              <span>BLK {block.blockNumber}</span>
              <span>20</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {block.items.map((symbol, idx) => (
                <div
                  key={`${block.blockNumber}-${idx}`}
                  className={`flex h-6 items-center justify-center rounded bg-[#060B1A] text-xs ${
                    spinning ? "animate-pulse border border-[#D4AF37]/40" : "border border-white/10"
                  }`}
                >
                  {symbol}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
