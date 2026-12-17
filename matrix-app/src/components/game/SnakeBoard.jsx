import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import Bubble from "@/components/game/Bubble";

/**
 * Snake board: one continuous serpentine path, bottom-anchored so the chain
 * settles downward as its head is destroyed. Index 0 is the head.
 */
export default function SnakeBoard({
  sequence = [],
  hidden = false,
  popping,
  hitIndex,
  onBubbleClick,
  maxBubble = 30,
  height,
  showEnds = false,
  padX = 0,
  gap = 4,
  className,
}) {
  const ref = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const gapPx = Math.max(0, Number(gap) || 0);
  const pad = Math.max(0, Number(padX) || 0);

  const count = sequence.length;
  const cols = Math.max(
    2,
    Math.min(Math.max(1, count), Math.max(3, Math.round(Math.sqrt(Math.max(1, count) * 1.7)))),
  );
  const rows = Math.max(1, Math.ceil(count / cols));

  const innerW = Math.max(0, (box.w || 320) - pad * 2);
  const sizeByW = (innerW - (cols - 1) * gapPx) / cols;
  // Only fit to height when the board has a fixed height — otherwise measuring
  // would feed its own content back in.
  const sizeByH = height && box.h ? (box.h - (rows - 1) * gapPx) / rows : Infinity;
  const size = Math.max(6, Math.min(maxBubble, sizeByW, sizeByH));

  const totalW = cols * size + (cols - 1) * gapPx;
  const totalH = rows * size + (rows - 1) * gapPx;

  const points = sequence.map((_, i) => {
    const row = Math.floor(i / cols);
    const offset = i % cols;
    const col = row % 2 === 0 ? offset : cols - 1 - offset;
    return { x: col * (size + gapPx) + size / 2, y: row * (size + gapPx) + size / 2 };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  if (!count) {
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
      ref={ref}
      className={cn(
        "no-scrollbar flex w-full items-end justify-center overflow-y-auto overflow-x-hidden",
        className,
      )}
      style={{ height, paddingLeft: pad, paddingRight: pad }}
    >
      <div
        className="relative shrink-0"
        style={{ width: totalW, height: totalH, marginTop: 2, marginBottom: 2 }}
      >
        {points.length > 1 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            width={totalW}
            height={totalH}
          >
            <polyline
              points={polyline}
              fill="none"
              stroke="#D9CEEB"
              strokeWidth={Math.max(2, size * 0.14)}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={hidden ? 0.3 : 0.5}
            />
          </svg>
        ) : null}

        {sequence.map((color, i) => (
          <div
            key={i}
            className="absolute"
            style={{ left: points[i].x - size / 2, top: points[i].y - size / 2 }}
          >
            <Bubble
              color={color}
              hidden={hidden}
              size={size}
              popping={popping?.has(`snake-${i}`)}
              popDelay={Math.min(9, count - 1 - i) * 40}
              hit={hitIndex === i}
              onClick={onBubbleClick ? () => onBubbleClick(i) : undefined}
            />
          </div>
        ))}

        {showEnds ? (
          <>
            <span
              className="absolute rounded-md bg-[#3FC79A] px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.12em] text-white"
              style={{ left: points[0].x - 18, top: Math.max(-2, points[0].y - size / 2 - 14) }}
            >
              HEAD
            </span>
            <span
              className="absolute rounded-md bg-[#8B5CF6] px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.12em] text-white"
              style={{
                left: points[count - 1].x - 16,
                top: points[count - 1].y + size / 2 + 2,
              }}
            >
              TAIL
            </span>
          </>
        ) : null}
      </div>
    </div>
  );
}
