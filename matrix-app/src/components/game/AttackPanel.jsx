import { useEffect, useRef, useState } from "react";
import { Lock, Minus, Plus, Swords, Zap } from "lucide-react";
import { COLORS } from "@/game/colors";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/audio";

function Label({ children }) {
  return (
    <p className="text-[7.5px] font-extrabold uppercase leading-none tracking-[0.14em] text-[#A08FBE]">
      {children}
    </p>
  );
}

/**
 * Attack controls. Deliberately non-scrolling: every row is sized so the whole
 * panel fits its allocated band on any viewport, with the colours in one line.
 */
export default function AttackPanel({
  mode,
  selectedColor,
  onColor,
  columnCounts,
  selectedColumn,
  onColumn,
  riskMode,
  onToggleRisk,
  position,
  onPosition,
  onAttack,
  onRisk,
  disabled,
  status,
  thinking,
  opponents,
  targetId,
  onTarget,
  targeting,
  className,
}) {
  const maxPos = selectedColumn !== null ? columnCounts[selectedColumn] || 1 : 1;
  const singular = targeting === "singular";

  const panelRef = useRef(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const update = () => setDims({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // TALL AND NARROW → colours stack vertically. WIDE AND SHORT → one horizontal line.
  const vertical = dims.h > dims.w * 0.95;
  const colorCols = vertical ? 3 : COLORS.length;

  return (
    <div
      ref={panelRef}
      className={cn(
        "matrix-card flex flex-col gap-1 overflow-hidden rounded-[20px] border-2 border-[#E3DED2] p-1.5",
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#EFEADD] px-1.5 py-1">
        <span
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            thinking ? "animate-pulse bg-[#F2549B]" : disabled ? "bg-[#C9BCE0]" : "bg-[#3FC79A]",
          )}
        />
        <p className="min-w-0 flex-1 truncate text-[8px] font-extrabold uppercase leading-tight tracking-[0.08em] text-[#6B5A8E]">
          {status}
        </p>
      </div>

      {singular && opponents?.[0] ? (
        <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#EDE4FA] px-1.5 py-[3px]">
          <Lock className="h-2.5 w-2.5 shrink-0 text-[#8B5CF6]" strokeWidth={3} />
          <span className="truncate text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#6B5A8E]">
            LOCKED · {opponents[0].name}
          </span>
        </div>
      ) : null}

      {!singular && opponents?.length > 1 ? (
        <div className="flex shrink-0 gap-1">
          {opponents.map((o) => (
            <button
              key={o.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                playSound("click");
                onTarget(o.id);
              }}
              aria-pressed={targetId === o.id}
              className={cn(
                "h-[22px] min-w-0 flex-1 truncate rounded-md px-1 text-[8.5px] font-extrabold uppercase tracking-[0.04em] transition active:scale-95 disabled:opacity-40",
                targetId === o.id ? "bg-[#8B5CF6] text-white" : "bg-[#E9E3D6] text-[#6B5A8E]",
              )}
            >
              {o.name}
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-1">
        <div>
          <Label>Colour</Label>
          <div
            className="mt-[3px] grid justify-items-center gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${colorCols}, minmax(0, 1fr))` }}
          >
            {COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.name}
                aria-pressed={selectedColor === c.id}
                disabled={disabled}
                onClick={() => {
                  playSound("select");
                  onColor(c.id);
                }}
                className={cn(
                  "grid aspect-square w-full max-w-[38px] place-items-center rounded-full transition active:scale-90 disabled:opacity-40",
                  selectedColor === c.id
                    ? "ring-2 ring-[#8B5CF6] ring-offset-1 ring-offset-[#F7F5EF]"
                    : "ring-1 ring-black/10",
                )}
              >
                <span
                  className="h-full w-full rounded-full"
                  style={{
                    backgroundColor: c.hex,
                    boxShadow:
                      "inset 0 1px 2px rgba(255,255,255,0.7), inset 0 -2px 3px rgba(40,10,60,0.28)",
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {mode === "stair" ? (
          <div>
            <Label>Column</Label>
            <div
              className="mt-[3px] grid gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, columnCounts.length)}, minmax(0, 1fr))`,
              }}
            >
              {columnCounts.map((n, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Column ${i + 1}`}
                  disabled={disabled || n === 0}
                  onClick={() => {
                    playSound("click");
                    onColumn(i);
                  }}
                  className={cn(
                    "flex h-[22px] items-center justify-center gap-[2px] rounded-md text-[8.5px] font-extrabold transition active:scale-95 disabled:opacity-35",
                    selectedColumn === i ? "bg-[#8B5CF6] text-white" : "bg-[#E9E3D6] text-[#6B5A8E]",
                  )}
                >
                  <span>{i + 1}</span>
                  <span className={selectedColumn === i ? "text-white/70" : "text-[#B4A5CE]"}>
                    {n}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {riskMode && mode === "stair" ? (
          <div className="flex items-center justify-between gap-1 rounded-lg bg-[#EFEADD] px-1.5 py-[3px]">
            <span className="truncate text-[7.5px] font-extrabold uppercase leading-tight tracking-[0.1em] text-[#6B5A8E]">
              POSITION FROM TOP
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Lower position"
                disabled={disabled || position <= 1}
                onClick={() => onPosition(Math.max(1, position - 1))}
                className="grid h-5 w-5 place-items-center rounded-md bg-white text-[#6B5A8E] shadow-sm disabled:opacity-40"
              >
                <Minus className="h-2.5 w-2.5" strokeWidth={3.4} />
              </button>
              <span className="w-3 text-center font-display text-[11px] text-[#3B2A63]">
                {position}
              </span>
              <button
                type="button"
                aria-label="Raise position"
                disabled={disabled || position >= maxPos}
                onClick={() => onPosition(Math.min(maxPos, position + 1))}
                className="grid h-5 w-5 place-items-center rounded-md bg-white text-[#6B5A8E] shadow-sm disabled:opacity-40"
              >
                <Plus className="h-2.5 w-2.5" strokeWidth={3.4} />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          disabled={disabled}
          onClick={riskMode ? onRisk : onAttack}
          className={cn(
            "flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl font-display text-[15px] tracking-wide text-white transition active:translate-y-[2px] disabled:opacity-40",
            riskMode
              ? "bg-gradient-to-b from-[#AE8BFF] to-[#7C4DF0] shadow-[0_3px_0_#5E34C4] active:shadow-[0_1px_0_#5E34C4]"
              : "bg-gradient-to-b from-[#FF7CB6] to-[#E22C7D] shadow-[0_3px_0_#B21C61] active:shadow-[0_1px_0_#B21C61]",
          )}
        >
          {riskMode ? (
            <Zap className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <Swords className="h-3.5 w-3.5" strokeWidth={3} />
          )}
          {riskMode ? "RISK" : "ATTACK"}
        </button>
        {mode === "stair" ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onToggleRisk}
            aria-pressed={riskMode}
            className={cn(
              "flex h-11 shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 font-display text-[11px] tracking-wide transition active:translate-y-[2px] disabled:opacity-40",
              riskMode
                ? "bg-[#E9E3D6] text-[#6B5A8E] shadow-[0_3px_0_#CFC8B8]"
                : "bg-gradient-to-b from-[#C9B3FF] to-[#9A76F5] text-white shadow-[0_3px_0_#6E4ACB]",
            )}
          >
            <Zap className="h-3 w-3" strokeWidth={3} />
            {riskMode ? "CANCEL" : "RISK"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
