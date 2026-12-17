import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import Bubble from "@/components/game/Bubble";

const LABEL_H = 15;

/**
 * UNIVERSAL MATRIX RENDERER.
 *
 * Rules enforced here for every player card:
 *  - every column is one equal share of the FULL inner width (never a central strip)
 *  - horizontal scrolling is impossible: overflow-x is hidden and columns are 1fr
 *  - vertical scrolling lives inside this board only, one scroll position per card
 *  - columns are bottom-anchored, so a destroyed stack settles downward
 *  - bubble size comes from the column width (not the row count), capped by settings
 */
export default function StairBoard({
  columns = [],
  hidden = false,
  popping,
  hitIndex,
  hitColumn,
  onBubbleClick,
  showLabels = true,
  height = "100%",
  maxSize = 34,
  padX = 0,
  gap = 3,
  className,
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

  const gapPx = Math.max(0, Number(gap) || 0);
  const pad = Math.max(0, Number(padX) || 0);
  const cap = Math.max(6, Number(maxSize) || 34);

  const count = Math.max(1, columns.length);
  const innerW = Math.max(0, width - pad * 2);
  const cell = (innerW - (count - 1) * gapPx) / count;
  const size = Math.max(4, Math.min(cell, cap));

  const labelStyle = (ci) =>
    hitColumn === ci
      ? { backgroundColor: "#F2549B", color: "#FFFFFF" }
      : { backgroundColor: "#EDE6DA", color: "#6B5A8E" };

  if (!columns.length) {
    return (
      <div className={cn("grid place-items-center", className)} style={{ height: height || 120 }}>
        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B4A5CE]">
          NO BUBBLES LEFT
        </span>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={cn("flex w-full flex-col overflow-hidden", className)}
      style={{ height }}
    >
      {showLabels ? (
        <div
          className="flex shrink-0 items-center"
          style={{ height: LABEL_H, gap: gapPx, paddingLeft: pad, paddingRight: pad }}
        >
          {columns.map((_, ci) => (
            <span
              key={ci}
              className="grid min-w-0 flex-1 place-items-center overflow-hidden rounded-[3px] text-[8px] font-extrabold leading-none"
              style={{ height: LABEL_H, ...labelStyle(ci) }}
            >
              {ci + 1}
            </span>
          ))}
        </div>
      ) : null}

      <div
        onScroll={() => {
          scrolledAt.current = Date.now();
        }}
        className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
        style={{
          paddingLeft: pad,
          paddingRight: pad,
          paddingTop: 2,
          touchAction: "pan-y",
          overscrollBehavior: "contain",
        }}
      >
        <div
          className="grid min-h-full content-end"
          style={{
            gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
            columnGap: gapPx,
          }}
        >
          {columns.map((column, ci) => (
            <div
              key={ci}
              className="flex min-w-0 flex-col items-center justify-end"
              style={{ gap: gapPx }}
            >
              {column.length === 0 ? (
                <div
                  className="rounded-full border border-dashed border-[#C9BCE0]"
                  style={{ width: size, height: size }}
                />
              ) : (
                column.map((color, bi) => (
                  <Bubble
                    key={`${ci}-${bi}`}
                    color={color}
                    hidden={hidden}
                    size={size}
                    popping={popping?.has(`${ci}-${bi}`)}
                    popDelay={Math.min(9, column.length - 1 - bi) * 45}
                    hit={hitColumn === ci && hitIndex === bi}
                    onClick={
                      onBubbleClick
                        ? () => {
                            // a scroll gesture must never count as a tap
                            if (Date.now() - scrolledAt.current < 240) return;
                            onBubbleClick(ci, bi);
                          }
                        : undefined
                    }
                  />
                ))
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
