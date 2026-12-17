import { useEffect, useState } from "react";
import { LogOut, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import GameButton from "@/components/ui-kit/GameButton";
import PlayerBoard from "@/components/game/PlayerBoard";
import AttackPanel from "@/components/game/AttackPanel";
import useVisualSettings from "@/hooks/useVisualSettings";
import { playSound } from "@/lib/audio";
import { cn } from "@/lib/utils";

/** Live online match: the server owns every result, this only renders it. */
export default function OnlineMatch({ state, lastAttack, onAttack, onRematch, onLeave }) {
  const { active: visual } = useVisualSettings();
  const [color, setColor] = useState(null);
  const [column, setColumn] = useState(null);
  const [targetSeat, setTargetSeat] = useState(null);
  const [riskMode, setRiskMode] = useState(false);
  const [position, setPosition] = useState(1);

  const me = state.you;
  const raw = state.players;
  const myTurn = state.turnIndex === me && state.phase === "playing";
  const active = raw[state.turnIndex];

  const living = raw.filter((p) => p.alive && p.seat !== me);
  const target =
    raw.find((p) => p.seat === targetSeat && p.alive && p.seat !== me) || living[0] || null;

  useEffect(() => {
    setColumn(null);
    setPosition(1);
    setRiskMode(false);
  }, [state.turnIndex]);

  const players = raw.map((p) => ({
    id: p.seat,
    name: p.name,
    alive: p.alive,
    columns: p.columns ?? (p.counts || []).map((n) => Array(n).fill("unknown")),
  }));

  const counts = target
    ? target.counts || (target.columns || []).map((c) => c.length)
    : Array.from({ length: state.columnCount }, () => 0);

  const submit = (risk) => {
    if (!myTurn) return;
    if (!target) return toast("No opponent left to attack.");
    if (!color) return toast("Pick a colour first.");
    if (column === null) return toast("Pick a column first.");
    playSound("click");
    onAttack({
      targetSeat: target.seat,
      color,
      columnIndex: column,
      position,
      risk,
    });
    setRiskMode(false);
  };

  const badgeFor = (seat) => {
    if (!lastAttack || lastAttack.targetSeat !== seat) return null;
    if (lastAttack.risk) {
      return lastAttack.success
        ? { text: "COLUMN CLEARED", tone: "bg-[#8B5CF6]" }
        : { text: "RISK FAILED", tone: "bg-[#EF4444]" };
    }
    return lastAttack.success
      ? { text: `${lastAttack.removed} POPPED`, tone: "bg-[#3FC79A]" }
      : { text: "MISS · 0 POPPED", tone: "bg-[#9AA0B4]" };
  };

  const capacity = raw.length <= 2 ? 2 : 4;
  const rowsTemplate = capacity === 2 ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))";

  const statusText =
    state.phase === "finished"
      ? "MATCH OVER"
      : myTurn
        ? "YOUR TURN · PICK TARGET, COLUMN AND COLOUR"
        : `${active?.name?.toUpperCase() ?? ""} IS PLAYING…`;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden">
      <AnimatedGrid />

      <div className="relative z-10 flex shrink-0 items-center gap-2 px-2 pb-1 pt-[max(4px,env(safe-area-inset-top))] sm:px-3">
        <button
          type="button"
          onClick={onLeave}
          aria-label="Leave match"
          className="grid h-8 w-8 place-items-center rounded-xl bg-white text-[#3B2A63] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)] transition active:scale-95"
        >
          <LogOut className="h-4 w-4" strokeWidth={3} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate font-display text-[13px] tracking-[0.08em] text-[#3B2A63] sm:text-[15px]">
            {myTurn ? "YOUR TURN" : `${active?.name?.toUpperCase() ?? ""}`}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.1em] text-[#8B5CF6] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)]">
          ONLINE
        </span>
      </div>

      <div className="relative mx-auto flex min-h-0 w-full max-w-[1700px] flex-1 flex-col gap-1.5 px-1.5 pb-[max(6px,env(safe-area-inset-bottom))] sm:gap-2 sm:px-2.5 [@media(orientation:landscape)]:grid [@media(orientation:landscape)]:grid-cols-[minmax(0,72fr)_minmax(0,28fr)] [@media(orientation:landscape)]:items-stretch [@media(orientation:landscape)]:gap-2">
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto [@media(orientation:landscape)]:overflow-hidden">
          <div
            className="grid min-h-full grid-cols-2 gap-1.5 sm:gap-2"
            style={{ gridTemplateRows: rowsTemplate }}
          >
            {players.map((player) => {
              const own = player.id === me;
              const isTarget = !own && target?.seat === player.id;
              return (
                <PlayerBoard
                  key={player.id}
                  player={player}
                  own={own}
                  mode="stair"
                  isTarget={isTarget}
                  isTurn={active?.seat === player.id}
                  locked={!own && !player.alive}
                  onSelect={
                    own || !player.alive
                      ? undefined
                      : () => {
                          playSound("click");
                          setTargetSeat(player.id);
                        }
                  }
                  visual={visual}
                  badge={badgeFor(player.id)}
                />
              );
            })}
            {Array.from({ length: Math.max(0, capacity - players.length) }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="grid min-h-[70px] place-items-center rounded-[20px] border-2 border-dashed border-[#E4DCF5] bg-white/45"
              >
                <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#C0B2D8]">
                  EMPTY SEAT
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="shrink-0 [@media(orientation:landscape)]:h-full [@media(orientation:landscape)]:min-h-0">
          <AttackPanel
            className="[@media(orientation:landscape)]:h-full [@media(orientation:landscape)]:min-h-0"
            mode="stair"
            targeting="random"
            selectedColor={color}
            onColor={setColor}
            columnCounts={counts}
            selectedColumn={column}
            onColumn={(i) => {
              setColumn(i);
              setPosition(1);
            }}
            riskMode={riskMode}
            onToggleRisk={() => setRiskMode((v) => !v)}
            position={position}
            onPosition={setPosition}
            opponents={living.map((p) => ({ id: p.seat, name: p.name }))}
            targetId={target?.seat}
            onTarget={setTargetSeat}
            onAttack={() => submit(false)}
            onRisk={() => submit(true)}
            disabled={!myTurn}
            thinking={!myTurn && state.phase === "playing"}
            status={statusText}
          />
        </div>
      </div>

      {state.phase === "finished" ? (
        <div className="absolute inset-0 z-30 grid place-items-center bg-[#3B2A63]/45 px-5">
          <div className="matrix-card w-full max-w-sm rounded-3xl border-2 border-[#E3DED2] p-5 text-center">
            <Trophy className="mx-auto h-8 w-8 text-[#FFC61E]" strokeWidth={2.8} />
            <p className="mt-2 font-display text-[22px] leading-none tracking-wide text-[#3B2A63]">
              {state.winnerId ? `${state.winnerId.toUpperCase()} WINS` : "NO WINNER"}
            </p>
            <p className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
              MATCH COMPLETE
            </p>
            <div className="mt-4 space-y-2">
              {raw[me]?.isHost ? (
                <GameButton variant="green" icon={RotateCcw} onClick={onRematch}>
                  REMATCH
                </GameButton>
              ) : null}
              <GameButton variant="soft" size="md" onClick={onLeave}>
                LEAVE ROOM
              </GameButton>
            </div>
          </div>
        </div>
      ) : null}

      {!myTurn && state.phase === "playing" ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-2 z-20 text-center",
            "[@media(orientation:landscape)]:hidden",
          )}
        >
          <span className="rounded-full bg-white/90 px-3 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-[#8B5CF6]">
            WAITING FOR {active?.name?.toUpperCase() ?? "OPPONENT"}
          </span>
        </div>
      ) : null}
    </div>
  );
}
