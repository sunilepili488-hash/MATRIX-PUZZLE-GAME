import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Volume2, VolumeX, X } from "lucide-react";
import { toast } from "sonner";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import GameButton from "@/components/ui-kit/GameButton";
import PlayerBoard from "@/components/game/PlayerBoard";
import AttackPanel from "@/components/game/AttackPanel";
import CountdownOverlay from "@/components/game/CountdownOverlay";
import { buildPublicState, currentPlayer, performAttack } from "@/game/engine";
import { chooseRobotAction } from "@/game/ai";
import { loadMatch, saveMatch, saveResult } from "@/lib/matchStore";
import { recordResult } from "@/lib/stats";
import { playSound, readSoundOn, toggleSound } from "@/lib/audio";
import useVisualSettings from "@/hooks/useVisualSettings";

export const Route = createFileRoute("/game")({
  ssr: false,
  component: Game,
  head: () => ({ meta: [{ title: "Match — MATRIX" }] }),
});

function Game() {
  const navigate = useNavigate();
  const [match, setMatch] = useState(() => loadMatch());
  const [phase, setPhase] = useState("countdown");
  const [count, setCount] = useState(3);
  const [anim, setAnim] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [targetId, setTargetId] = useState(null);
  const [color, setColor] = useState(null);
  const [column, setColumn] = useState(null);
  const [riskMode, setRiskMode] = useState(false);
  const [position, setPosition] = useState(1);
  const { active: visual } = useVisualSettings();

  const matchRef = useRef(match);
  matchRef.current = match;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const busyRef = useRef(false);
  const robotKeyRef = useRef("");
  const finishedRef = useRef(false);

  useEffect(() => {
    setSoundOn(readSoundOn());
  }, []);

  // 3 · 2 · 1 · GO
  useEffect(() => {
    if (!matchRef.current) return;
    let n = 3;
    setCount(3);
    playSound("countdown");
    const id = window.setInterval(() => {
      n -= 1;
      if (n === 0) {
        setCount("GO!");
        playSound("go");
      } else if (n < 0) {
        window.clearInterval(id);
        setCount(null);
        setPhase("playing");
      } else {
        setCount(n);
        playSound("countdown");
      }
    }, 780);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const me = match?.players.find((p) => !p.isRobot) ?? null;
  const active = match ? currentPlayer(match) : null;
  const singular = match?.targeting === "singular";
  const opponents = match && me ? match.players.filter((p) => p.alive && p.id !== me.id) : [];
  const attackable = singular ? opponents.filter((o) => o.id === me?.targetId) : opponents;
  const target = attackable.find((o) => o.id === targetId) ?? attackable[0] ?? null;
  const isMyTurn = !!me && active?.id === me.id && phase === "playing" && !anim;
  const columnCounts = target?.columns?.map((c) => c.length) ?? [];
  const maxPos = column !== null ? columnCounts[column] || 1 : 1;

  useEffect(() => {
    setColumn(null);
    setPosition(1);
  }, [target?.id]);

  function finish(nextMatch) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    saveMatch(nextMatch);
    saveResult({ matchId: nextMatch.id });
    const human = nextMatch.players.find((p) => !p.isRobot);
    const won = nextMatch.winnerId === human?.id;
    recordResult(won);
    playSound(won ? "victory" : "defeat");
    window.setTimeout(() => navigate({ to: "/results" }), 1100);
  }

  function doAttack(action) {
    const m = matchRef.current;
    if (!m || m.status !== "playing" || busyRef.current || phaseRef.current !== "playing") return;

    const res = performAttack(m, action);
    if (!res.ok) {
      toast(res.error);
      return;
    }

    busyRef.current = true;
    const r = res.result;
    const popping = new Set(
      r.indices.map((i) => (m.mode === "stair" ? `${r.columnIndex}-${i}` : `snake-${i}`)),
    );
    setAnim({
      targetId: r.targetId,
      popping,
      hitIndex: r.hitIndex,
      hitColumn: r.columnIndex,
      removed: r.removed,
      success: r.success,
      type: r.type,
    });

    if (r.type === "risk") {
      playSound(r.success ? "riskSuccess" : "riskFail");
    } else if (r.success) {
      playSound("success");
    } else {
      playSound("miss");
    }

    if (r.success && r.removed > 0) {
      const pops = Math.min(6, r.removed);
      for (let i = 0; i < pops; i += 1) {
        window.setTimeout(() => playSound("pop"), 80 + i * 90);
      }
    }

    const duration = r.indices.length ? Math.min(260 + r.indices.length * 90, 1150) : 780;

    window.setTimeout(() => {
      setAnim(null);
      setMatch(res.match);
      matchRef.current = res.match;
      busyRef.current = false;
      setRiskMode(false);
      setPosition(1);
      const victim = res.match.players.find((p) => p.id === r.targetId);
      if (victim && !victim.alive) playSound("eliminated");
      if (res.match.status === "finished") finish(res.match);
    }, duration);
  }

  // Robot turn
  useEffect(() => {
    if (!match || phase !== "playing" || anim) return;
    const p = match.players[match.turnIndex];
    if (!p?.isRobot || !p.alive) {
      setThinking(false);
      return;
    }
    setThinking(true);
    const key = `${match.turnIndex}:${match.log.length}`;
    if (robotKeyRef.current === key) return;
    robotKeyRef.current = key;

    const delay = 1800 + Math.random() * 2200;
    const id = window.setTimeout(() => {
      const current = matchRef.current;
      const action = chooseRobotAction(buildPublicState(current), p.id);
      setThinking(false);
      if (action) doAttack({ ...action, attackerId: p.id });
    }, delay);

    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match, phase, anim]);

  if (!match) {
    return (
      <div className="relative min-h-screen">
        <AnimatedGrid />
        <div className="relative mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-display text-2xl text-[#3B2A63]">NO MATCH IN PROGRESS</p>
          <GameButton variant="pink" size="md" onClick={() => navigate({ to: "/robot-setup" })}>
            START A MATCH
          </GameButton>
        </div>
      </div>
    );
  }

  const statusText =
    phase !== "playing"
      ? "GET READY…"
      : anim
        ? "POPPING…"
        : isMyTurn
          ? match.mode === "stair"
            ? "YOUR TURN · PICK COLUMN AND COLOUR"
            : "YOUR TURN · PICK A COLOUR"
          : active?.isRobot
            ? `${active.name.toUpperCase()} IS THINKING…`
            : `${active?.name?.toUpperCase() ?? ""}'S TURN`;

  const poppingFor = (id) => (anim?.targetId === id ? anim.popping : undefined);

  const badgeFor = (id) => {
    if (!anim || anim.targetId !== id) return null;
    if (anim.type === "risk") {
      return anim.success
        ? { text: "COLUMN CLEARED", tone: "bg-[#8B5CF6]" }
        : { text: "RISK FAILED", tone: "bg-[#EF4444]" };
    }
    return anim.success
      ? { text: `${anim.removed} POPPED`, tone: "bg-[#3FC79A]" }
      : { text: "MISS · 0 POPPED", tone: "bg-[#9AA0B4]" };
  };

  // Equal cells for every player: 2 players share one row, 3–4 fill a 2×2 grid.
  // Eliminated players keep their seat so the grid never resizes mid-match.
  const others = match.players.filter((p) => p.id !== me?.id);
  const slots = [];
  if (me) slots.push({ player: me, own: true });
  others.forEach((o) => slots.push({ player: o, own: false }));
  const capacity = slots.length <= 2 ? 2 : 4;
  const rowsTemplate = capacity === 2 ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))";

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden">
      <AnimatedGrid />

      <div className="relative z-10 flex shrink-0 items-center gap-2 px-2 pb-1 pt-[max(4px,env(safe-area-inset-top))] sm:px-3">
        <button
          type="button"
          onClick={() => setExitOpen(true)}
          aria-label="Exit match"
          className="grid h-8 w-8 place-items-center rounded-xl bg-white text-[#3B2A63] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)] transition active:scale-95"
        >
          <X className="h-4 w-4" strokeWidth={3} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate font-display text-[13px] tracking-[0.08em] text-[#3B2A63] sm:text-[15px]">
            {isMyTurn ? "YOUR TURN" : `${active?.name?.toUpperCase() ?? ""}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSoundOn(toggleSound())}
          aria-label="Toggle sound"
          className="grid h-8 w-8 place-items-center rounded-xl bg-white text-[#3B2A63] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)] transition active:scale-95"
        >
          {soundOn ? (
            <Volume2 className="h-4 w-4" strokeWidth={3} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={3} />
          )}
        </button>
      </div>

      <div className="relative mx-auto flex min-h-0 w-full max-w-[1700px] flex-1 flex-col gap-1.5 px-1.5 pb-[max(6px,env(safe-area-inset-bottom))] sm:gap-2 sm:px-2.5 [@media(orientation:landscape)]:grid [@media(orientation:landscape)]:grid-cols-[minmax(0,72fr)_minmax(0,28fr)] [@media(orientation:landscape)]:items-stretch [@media(orientation:landscape)]:gap-2">
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto [@media(orientation:landscape)]:overflow-hidden">
          <div
            className="grid min-h-full grid-cols-2 gap-1.5 sm:gap-2"
            style={{ gridTemplateRows: rowsTemplate }}
          >
            {slots.map(({ player, own }) => {
              const locked = !own && (singular ? player.id !== me?.targetId : !player.alive);
              return (
                <PlayerBoard
                  key={player.id}
                  player={player}
                  own={own}
                  mode={match.mode}
                  isTarget={!own && target?.id === player.id}
                  isTurn={active?.id === player.id}
                  locked={locked}
                  onSelect={
                    own || locked || !player.alive
                      ? undefined
                      : () => {
                          playSound("click");
                          setTargetId(player.id);
                        }
                  }
                  visual={visual}
                  badge={badgeFor(player.id)}
                  popping={poppingFor(player.id)}
                  hitIndex={anim?.targetId === player.id ? anim.hitIndex : undefined}
                  hitColumn={anim?.targetId === player.id ? anim.hitColumn : undefined}
                />
              );
            })}
            {Array.from({ length: Math.max(0, capacity - slots.length) }).map((_, i) => (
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
            mode={match.mode}
            targeting={match.targeting || "random"}
            selectedColor={color}
            onColor={(c) => setColor(c)}
            columnCounts={columnCounts}
            selectedColumn={column}
            onColumn={(i) => {
              setColumn(i);
              setPosition(1);
            }}
            riskMode={riskMode}
            onToggleRisk={() => setRiskMode((v) => !v)}
            position={position}
            onPosition={setPosition}
            opponents={attackable}
            targetId={target?.id}
            onTarget={setTargetId}
            onAttack={() => {
              if (!target) return;
              if (column === null && match.mode === "stair") {
                toast("Pick a column first.");
                return;
              }
              if (!color) {
                toast("Pick a colour first.");
                return;
              }
              doAttack({
                attackerId: me.id,
                targetId: target.id,
                type: "normal",
                columnIndex: match.mode === "stair" ? column : null,
                color,
              });
            }}
            onRisk={() => {
              if (!target) return;
              if (column === null) {
                toast("Pick a column first.");
                return;
              }
              if (!color) {
                toast("Pick a colour first.");
                return;
              }
              if (position > maxPos) {
                toast("Position is out of range.");
                return;
              }
              doAttack({
                attackerId: me.id,
                targetId: target.id,
                type: "risk",
                columnIndex: column,
                color,
                position,
              });
            }}
            disabled={!isMyTurn}
            status={statusText}
            thinking={thinking}
          />
        </div>
      </div>

      {phase === "countdown" && count !== null ? <CountdownOverlay value={count} /> : null}

      {exitOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-[#2A1B47]/60" onClick={() => setExitOpen(false)} />
          <div className="animate-pop-in relative w-full max-w-sm rounded-[26px] bg-white p-5">
            <h3 className="font-display text-xl text-[#3B2A63]">LEAVE THIS MATCH?</h3>
            <p className="mt-2 text-[13px] font-semibold leading-snug text-[#5C4A7C]">
              The match will end and your progress in it is lost.
            </p>
            <div className="mt-4 flex gap-2">
              <GameButton variant="soft" size="md" onClick={() => setExitOpen(false)}>
                CANCEL
              </GameButton>
              <GameButton variant="pink" size="md" onClick={() => navigate({ to: "/" })}>
                EXIT
              </GameButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
