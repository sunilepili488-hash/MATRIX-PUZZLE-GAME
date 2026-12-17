import { Check, LogOut, Shuffle } from "lucide-react";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import GameButton from "@/components/ui-kit/GameButton";
import StairBoard from "@/components/game/StairBoard";
import useVisualSettings from "@/hooks/useVisualSettings";
import { cn } from "@/lib/utils";

/** Secret matrix step: only YOUR columns are ever rendered here. */
export default function OnlineArrangement({ state, onShuffle, onReady, onLeave }) {
  const { active: visual } = useVisualSettings();
  const me = state.players[state.you];
  const ready = !!me?.ready;

  return (
    <div className="relative min-h-screen w-full">
      <AnimatedGrid />
      <div className="relative mx-auto w-full max-w-[720px] px-4 pb-8 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLeave}
            aria-label="Leave room"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#3B2A63] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)] transition active:scale-95"
          >
            <LogOut className="h-4 w-4" strokeWidth={3} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[19px] leading-none tracking-wide text-[#3B2A63]">
              YOUR SECRET MATRIX
            </h1>
            <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
              ONLY YOU CAN SEE THESE COLOURS
            </p>
          </div>
        </div>

        <div className="matrix-card mt-3 rounded-2xl border-2 border-[#E3DED2] p-2">
          <StairBoard
            columns={me?.columns || []}
            showLabels
            height="clamp(240px, 46vh, 420px)"
            maxSize={visual.bubbleSize ?? 30}
            padX={visual.padX ?? 0}
            gap={visual.gap ?? 3}
          />
        </div>

        <div className="mt-3 space-y-2">
          {state.players.map((p) => (
            <div
              key={p.seat}
              className="flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2"
            >
              <span
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-full text-[9px] font-extrabold text-white",
                  p.ready ? "bg-[#3FC79A]" : "bg-[#C9BCE0]",
                )}
              >
                {p.ready ? <Check className="h-3 w-3" strokeWidth={3.4} /> : p.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1 truncate font-display text-[12px] tracking-wide text-[#3B2A63]">
                {p.name}
                {p.seat === state.you ? " (YOU)" : ""}
              </span>
              <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-[#A08FBE]">
                {p.connected ? (p.ready ? "READY" : "ARRANGING") : "AWAY"}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3 space-y-2">
          <GameButton variant="purple" icon={Shuffle} onClick={onShuffle}>
            SHUFFLE MY MATRIX
          </GameButton>
          <GameButton variant={ready ? "soft" : "green"} icon={Check} disabled={ready} onClick={onReady}>
            {ready ? "WAITING FOR OTHERS" : "READY"}
          </GameButton>
        </div>
      </div>
    </div>
  );
}
