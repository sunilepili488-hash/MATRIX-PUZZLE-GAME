import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import Panel from "@/components/ui-kit/Panel";
import GameButton from "@/components/ui-kit/GameButton";
import TutorialDemo from "@/components/tutorial/TutorialDemo";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/how-to-play")({
  component: HowToPlay,
  head: () => ({ meta: [{ title: "How to play — MATRIX" }] }),
});

const STEPS = [
  {
    demo: "intro",
    title: "WELCOME TO MATRIX",
    body: "Two to four players each hide a secret matrix of coloured bubbles. On your turn you name one colour in a rival's matrix — if a bubble of that colour is there, everything below it pops.",
  },
  {
    demo: "matrix",
    title: "BUILD YOUR SECRET MATRIX",
    body: "You start with a random matrix using the bubble count you picked. Tap any bubble to recolour it, and in Stair use + and − to move bubbles between columns. Rivals only ever see how many bubbles you have left.",
  },
  {
    demo: "turn",
    title: "YOUR TURN",
    body: "The first player is drawn at random, then turns rotate around the table. Tap a rival's card to target them. In Random targeting any living rival is fair game; in Singular you are locked to one opponent.",
  },
  {
    demo: "colour",
    title: "CHOOSE A COLOUR",
    body: "Pick the colour you believe sits low in the column. There are fourteen colours and every one is equally likely — remembering what already popped is the whole game.",
  },
  {
    demo: "attack",
    title: "ATTACK",
    body: "Stair: choose the column, then the colour. The search always starts at the BOTTOM and climbs until it matches. Snake: just choose a colour — the entire chain counts as one line.",
  },
  {
    demo: "win",
    title: "DESTROY AND WIN",
    body: "Everything below the hit pops, plus every touching bubble of the same colour above it. Reach zero bubbles and you are out. The last player still holding bubbles wins the matrix.",
  },
];

function HowToPlay() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  const go = (next) => {
    playSound("click");
    setIndex(Math.max(0, Math.min(STEPS.length - 1, next)));
  };

  return (
    <ScreenShell>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="flex h-10 items-center gap-1 rounded-xl bg-white px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6B5A8E] shadow-[0_8px_18px_-14px_rgba(60,30,90,0.9)] transition active:scale-95"
        >
          <X className="h-3.5 w-3.5" strokeWidth={3} />
          SKIP
        </button>
        <div className="mx-1 h-1.5 flex-1 overflow-hidden rounded-full bg-white/60">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F2549B] transition-all duration-300"
            style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <span className="font-display text-[12px] text-[#3B2A63]">
          {index + 1}/{STEPS.length}
        </span>
      </div>

      <Panel className="mt-4 p-4 sm:p-6">
        <div className="grid min-h-[210px] place-items-center rounded-2xl bg-[#FBF7FF] p-4">
          <TutorialDemo demo={step.demo} />
        </div>
        <h1 className="mt-4 font-display text-[22px] leading-tight tracking-wide text-[#3B2A63] sm:text-2xl">
          {step.title}
        </h1>
        <p className="mt-2 text-[14px] font-semibold leading-relaxed text-[#5C4A7C]">{step.body}</p>
      </Panel>

      <div className="mt-4 flex gap-2">
        <GameButton
          variant="soft"
          size="md"
          className="flex-1"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={3} />
          PREV
        </GameButton>
        <GameButton
          variant={isLast ? "green" : "pink"}
          size="md"
          className="flex-1"
          onClick={() => (isLast ? navigate({ to: "/" }) : go(index + 1))}
        >
          {isLast ? "FINISH" : "NEXT"}
          {!isLast ? <ChevronRight className="h-4 w-4" strokeWidth={3} /> : null}
        </GameButton>
      </div>
    </ScreenShell>
  );
}
