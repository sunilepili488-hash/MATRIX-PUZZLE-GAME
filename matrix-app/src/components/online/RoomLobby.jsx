import { Crown, LogOut, Play, UserRound, Wifi, WifiOff } from "lucide-react";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import GameButton from "@/components/ui-kit/GameButton";
import ShareRoom from "@/components/online/ShareRoom";
import { cn } from "@/lib/utils";

export default function RoomLobby({ state, roomId, onStart, onLeave }) {
  const me = state.players[state.you];
  const isHost = !!me?.isHost;
  const connected = state.players.filter((p) => p.connected).length;
  const slots = Array.from({ length: 4 });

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
              ROOM LOBBY
            </h1>
            <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
              {state.bubbles} BUBBLES · {state.columnCount} COLUMNS · {connected}/4 JOINED
            </p>
          </div>
        </div>

        <ShareRoom roomId={roomId} code={state.code} className="mt-3" />

        <div className="mt-3 space-y-2">
          {slots.map((_, i) => {
            const player = state.players[i];
            return (
              <div
                key={i}
                className={cn(
                  "matrix-card flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5",
                  player ? "border-[#E3DED2]" : "border-dashed border-[#D8CFEA]",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full",
                    player ? "bg-[#EDE4FA] text-[#8B5CF6]" : "bg-[#EFEADD] text-[#C0B2D8]",
                  )}
                >
                  {player?.isHost ? (
                    <Crown className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    <UserRound className="h-4 w-4" strokeWidth={3} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[14px] tracking-wide text-[#3B2A63]">
                    {player ? player.name : "EMPTY SLOT"}
                  </p>
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
                    {player
                      ? `${player.isHost ? "HOST · " : ""}${i === state.you ? "YOU" : "FRIEND"}`
                      : "WAITING"}
                  </p>
                </div>
                {player ? (
                  player.connected ? (
                    <Wifi className="h-4 w-4 shrink-0 text-[#3FC79A]" strokeWidth={3} />
                  ) : (
                    <WifiOff className="h-4 w-4 shrink-0 text-[#C9BCE0]" strokeWidth={3} />
                  )
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-3 space-y-2">
          {isHost ? (
            <GameButton
              variant="green"
              icon={Play}
              disabled={connected < 2}
              onClick={onStart}
            >
              {connected < 2 ? "WAITING FOR A FRIEND" : "START MATCH"}
            </GameButton>
          ) : (
            <p className="rounded-2xl bg-white/70 px-3 py-3 text-center text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
              WAITING FOR THE HOST TO START
            </p>
          )}
          <GameButton variant="soft" size="md" onClick={onLeave}>
            LEAVE ROOM
          </GameButton>
        </div>

        <p className="mt-3 text-center text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#B4A5CE]">
          {state.bubbles} BUBBLES · {state.columnCount} COLUMNS · 2–4 PLAYERS
        </p>
      </div>
    </div>
  );
}
