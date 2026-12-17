import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import { Home, RotateCcw, Trophy } from "lucide-react";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import Panel from "@/components/ui-kit/Panel";
import GameButton from "@/components/ui-kit/GameButton";
import { matchSummary } from "@/game/engine";
import { loadConfig, loadMatch } from "@/lib/matchStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/results")({
  ssr: false,
  component: Results,
  head: () => ({ meta: [{ title: "Results — MATRIX" }] }),
});

function Results() {
  const navigate = useNavigate();
  const [match] = useState(() => loadMatch());
  const human = match?.players.find((p) => !p.isRobot);
  const won = !!match && match.winnerId === human?.id;
  const winner = match?.players.find((p) => p.id === match.winnerId);
  const ranked = match ? matchSummary(match) : [];

  useEffect(() => {
    if (!won) return;
    confetti({ particleCount: 140, spread: 75, origin: { y: 0.35 }, scalar: 1.1 });
  }, [won]);

  if (!match) {
    return (
      <div className="relative min-h-screen">
        <AnimatedGrid />
        <div className="relative mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-display text-2xl text-white drop-shadow">NO RESULT YET</p>
          <GameButton variant="pink" size="md" onClick={() => navigate({ to: "/" })}>
            HOME
          </GameButton>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <AnimatedGrid />
      <div className="relative mx-auto w-full max-w-[720px] px-4 pb-10 pt-8 sm:pt-12">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white shadow-[0_14px_30px_-18px_rgba(60,30,90,0.8)]">
            <Trophy className={cn("h-7 w-7", won ? "text-[#F5A623]" : "text-[#A08FBE]")} strokeWidth={2.6} />
          </div>
          <h1
            className={cn(
              "mt-4 font-display text-[46px] leading-none tracking-wide drop-shadow-[0_4px_0_rgba(255,255,255,0.45)] sm:text-[62px]",
              won ? "text-[#F2549B]" : "text-[#5C4A7C]",
            )}
          >
            {won ? "VICTORY" : "DEFEAT"}
          </h1>
          <p className="mt-2 text-[13px] font-extrabold uppercase tracking-[0.18em] text-[#3B2A63]">
            {winner ? `${winner.id === human?.id ? "YOU WIN" : `${winner.name.toUpperCase()} WINS`} THE MATRIX` : "MATCH OVER"}
          </p>
        </div>

        <Panel className="mt-6 overflow-hidden">
          <div className="flex items-center justify-between bg-[#F8F3FF] px-4 py-2.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
            <span>RANK / PLAYER</span>
            <span>BUBBLES</span>
          </div>
          <ul>
            {ranked.map((p, i) => (
              <li
                key={p.id}
                className={cn(
                  "flex items-center gap-3 border-t border-[#F1EBFA] px-4 py-2.5",
                  p.id === human?.id && "bg-[#FFF6FB]",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[12px]",
                    i === 0 ? "bg-[#FFD84D] text-[#6B4A00]" : "bg-[#F1EBFA] text-[#6B5A8E]",
                  )}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[15px] text-[#3B2A63]">
                    {p.id === human?.id ? "YOU" : p.name}
                  </p>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#A08FBE]">
                    {p.hits} HITS · {p.misses} MISS
                    {match.mode === "stair" ? ` · RISK ${p.riskWins}/${p.riskWins + p.riskFails}` : ""}
                  </p>
                </div>
                <span className="font-display text-base text-[#3B2A63]">{p.total}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="mt-5 space-y-2.5">
          <GameButton variant="pink" icon={RotateCcw} onClick={() => navigate({ to: "/arrangement" })}>
            PLAY AGAIN
          </GameButton>
          <GameButton variant="soft" size="md" icon={Home} onClick={() => navigate({ to: "/" })}>
            HOME
          </GameButton>
        </div>

        <p className="mt-4 text-center text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/80">
          {loadConfig().mode.toUpperCase()} · {match.bubbles} BUBBLES · {match.players.length} PLAYERS
        </p>
      </div>
    </div>
  );
}
