import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Shuffle } from "lucide-react";
import Bubble from "@/components/game/Bubble";
import { canTransferInto, canTransferOut } from "@/game/arrangement";

const GAP = 3;
const BODY_H = "clamp(180px, 40vh, 380px)";

/**
 * Stair arrangement editor.
 *
 * Same layout law as the game boards: every column takes an equal share of the
 * card's full inner width, horizontal scrolling is impossible, and a tall matrix
 * scrolls vertically inside the card body.
 */
export default function StairEditor({
  columns,
  onTransfer,
  onShuffleColumn,
  onEditBubble,
  flashId,
}) {
  const wrapRef = useRef(null);
  const scrolledAt = useRef(0);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const count = Math.max(1, columns.length);
  const innerW = Math.max(0, width - 8);
  const cell = (innerW - (count - 1) * GAP) / count;
  const size = Math.max(8, Math.min(cell - 6, 40));

  const gridStyle = {
    gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
    columnGap: GAP,
  };

  return (
    <div
      ref={wrapRef}
      className="rounded-[26px] border-2 border-[#E4DCF5] bg-white p-2 shadow-[0_22px_44px_-34px_rgba(60,30,90,0.95)]"
    >
      <div className="grid" style={gridStyle}>
        {columns.map((column, ci) => (
          <div key={`h-${ci}`} className="flex min-w-0 flex-col items-center gap-1">
            <div className="flex w-full items-center justify-center gap-1">
              <span className="truncate font-display text-[9px] leading-none text-[#6B5A8E]">
                C{ci + 1}
                <span className="ml-1 font-body text-[8px] font-extrabold text-[#A08FBE]">
                  {column.length}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Shuffle column ${ci + 1}`}
                onClick={() => onShuffleColumn(ci)}
                className="grid h-[16px] w-[16px] shrink-0 place-items-center rounded-[4px] bg-[#EDE4FA] text-[#8B5CF6] transition hover:bg-[#E2D6F8] active:scale-90"
              >
                <Shuffle className="h-2 w-2" strokeWidth={3.4} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div
        onScroll={() => {
          scrolledAt.current = Date.now();
        }}
        className="no-scrollbar mt-1 overflow-y-auto overflow-x-hidden"
        style={{ height: BODY_H, touchAction: "pan-y", overscrollBehavior: "contain" }}
      >
        <div className="grid min-h-full content-end" style={gridStyle}>
          {columns.map((column, ci) => (
            <div
              key={`b-${ci}`}
              className="flex min-w-0 flex-col items-center justify-end"
              style={{ gap: GAP }}
            >
              {column.length === 0 ? (
                <div
                  className="rounded-full border border-dashed border-[#C9BCE0]"
                  style={{ width: size, height: size }}
                />
              ) : (
                column.map((bubble, bi) => (
                  <Bubble
                    key={bubble.id || `${ci}-${bi}`}
                    color={bubble.color}
                    size={size}
                    title={`Column ${ci + 1} · tap to recolour`}
                    className={flashId === bubble.id ? "ring-2 ring-[#8B5CF6] ring-offset-1" : undefined}
                    onClick={() => {
                      if (Date.now() - scrolledAt.current < 240) return;
                      onEditBubble(ci, bubble.id);
                    }}
                  />
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-1 grid" style={gridStyle}>
        {columns.map((_, ci) => (
          <div key={`t-${ci}`} className="flex min-w-0 flex-col items-stretch gap-[3px]">
            <button
              type="button"
              aria-label={`Move one bubble into column ${ci + 1}`}
              disabled={!canTransferInto(columns, ci)}
              onClick={() => onTransfer(ci, "in")}
              className="grid h-[26px] w-full place-items-center rounded-md bg-gradient-to-b from-[#FF7CB6] to-[#E22C7D] text-white shadow-[0_2px_0_#B21C61] transition active:translate-y-[1px] active:shadow-[0_1px_0_#B21C61] disabled:opacity-30 disabled:shadow-none"
            >
              <Plus className="h-3 w-3" strokeWidth={3.6} />
            </button>
            <button
              type="button"
              aria-label={`Move one bubble out of column ${ci + 1}`}
              disabled={!canTransferOut(columns, ci)}
              onClick={() => onTransfer(ci, "out")}
              className="grid h-[26px] w-full place-items-center rounded-md bg-gradient-to-b from-[#F7F6FA] to-[#E6E4EF] text-[#6B5A8E] shadow-[0_2px_0_#CBC7DA] transition active:translate-y-[1px] active:shadow-[0_1px_0_#CBC7DA] disabled:opacity-30 disabled:shadow-none"
            >
              <Minus className="h-3 w-3" strokeWidth={3.6} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
