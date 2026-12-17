import { Crosshair, Lock } from "lucide-react";
import StairBoard from "@/components/game/StairBoard";
import SnakeBoard from "@/components/game/SnakeBoard";
import { cn } from "@/lib/utils";
import { playerTotal } from "@/game/engine";

/**
 * One player's matrix card. Always fills its grid cell, so every card in a match
 * has identical dimensions no matter how many players joined.
 */
export default function PlayerBoard({
  player,
  own = false,
  mode,
  isTarget = false,
  isTurn = false,
  locked = false,
  onSelect,
  popping,
  hitIndex,
  hitColumn,
  badge,
  visual = {},
  className,
}) {
  if (!player) return null;

  const total = playerTotal(player);
  const interactive = !!onSelect && !own;
  const showBoard = own || mode === "stair";

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? onSelect : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      className={cn(
        "matrix-card relative flex h-full min-h-0 flex-col overflow-hidden rounded-[20px] border-2 p-1.5 transition sm:p-2",
        isTarget && !own
          ? "border-[#F2549B]"
          : isTurn
            ? "border-[#3FC79A]"
            : "border-[#E3DED2]",
        interactive && "cursor-pointer hover:border-[#C9BCE0]",
        locked && "opacity-60",
        className,
      )}
    >
      <div className="mb-1 flex shrink-0 items-center gap-1.5 px-0.5">
        <span
          className={cn(
            "grid h-5 w-5 shrink-0 place-items-center rounded-full font-display text-[10px] text-white sm:h-6 sm:w-6 sm:text-[11px]",
            isTurn ? "bg-[#3FC79A]" : "bg-[#C9BCE0]",
          )}
        >
          {(own ? "Y" : player.name.charAt(0)).toUpperCase()}
        </span>
        <span className="truncate font-display text-[12px] tracking-[0.05em] text-[#3B2A63] sm:text-[13px]">
          {own ? "YOU" : player.name.toUpperCase()}
        </span>
        {isTurn ? (
          <span className="shrink-0 rounded-full bg-[#3FC79A] px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-white">
            TURN
          </span>
        ) : null}
        {isTarget && !own ? (
          <Crosshair className="h-3.5 w-3.5 shrink-0 text-[#F2549B]" strokeWidth={3} />
        ) : null}
        {locked && !own ? (
          <Lock className="h-3 w-3 shrink-0 text-[#A08FBE]" strokeWidth={3} />
        ) : null}
        <span className="ml-auto shrink-0 rounded-full bg-[#F1EBFA] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#6B5A8E] sm:text-[10px]">
          {total}
        </span>
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
        {showBoard ? (
          mode === "stair" ? (
            <StairBoard
              columns={player.columns || []}
              hidden={!own}
              height="100%"
              showLabels
              popping={popping}
              hitIndex={hitIndex}
              hitColumn={hitColumn}
              maxSize={visual.bubbleSize ?? 34}
              padX={visual.padX ?? 0}
              gap={visual.gap ?? 3}
            />
          ) : (
            <SnakeBoard
              sequence={player.sequence || []}
              maxBubble={visual.bubbleSize ?? 30}
              padX={visual.padX ?? 0}
              gap={visual.gap ?? 4}
              height="100%"
              hidden={!own}
            />
          )
        ) : (
          <div className="grid h-full place-items-center rounded-xl bg-[#F1EDE3]">
            <div className="text-center">
              <p className="font-display text-[clamp(20px,4vw,34px)] leading-none text-[#3B2A63]">
                {total}
              </p>
              <p className="mt-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
                BUBBLES HIDDEN
              </p>
            </div>
          </div>
        )}
        </div>
      </div>

      {badge ? (
        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
          <span
            className={cn(
              "animate-pop-in rounded-full px-3 py-1.5 font-display text-[13px] tracking-[0.1em] text-white shadow-lg sm:text-[15px]",
              badge.tone,
            )}
          >
            {badge.text}
          </span>
        </div>
      ) : null}
    </div>
  );
}
