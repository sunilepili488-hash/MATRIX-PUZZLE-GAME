import { Layers, MousePointerClick, ShieldQuestion } from "lucide-react";
import GameButton from "@/components/ui-kit/GameButton";

const COPY = {
  stair: {
    title: "HOW THE MATRIX WORKS",
    points: [
      {
        icon: Layers,
        text: "Every column is its own stack. Add, remove or drag bubbles until the full count is placed.",
      },
      {
        icon: MousePointerClick,
        text: "Tap any bubble to change its colour. Use the shuffle arrows to randomise a column.",
      },
      {
        icon: ShieldQuestion,
        text: "Rivals only ever see how many bubbles a column holds — never the colours inside.",
      },
    ],
  },
  snake: {
    title: "HOW THE SNAKE WORKS",
    points: [
      {
        icon: Layers,
        text: "Your bubbles form one connected snake from head to tail, wrapped into rows.",
      },
      {
        icon: MousePointerClick,
        text: "Tap any bubble to change its colour, or reshuffle the whole snake for a fresh start.",
      },
      {
        icon: ShieldQuestion,
        text: "Rivals only see how many bubbles you have left — never your colours.",
      },
    ],
  },
};

export default function IntroPopup({ mode, onClose }) {
  const copy = COPY[mode] ?? COPY.stair;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-[#2A1B47]/55" onClick={onClose} />
      <div className="animate-pop-in relative w-full max-w-sm rounded-[26px] bg-white p-5 shadow-2xl">
        <h3 className="font-display text-xl tracking-wide text-[#3B2A63]">{copy.title}</h3>
        <ul className="mt-3 space-y-3">
          {copy.points.map((p, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F1EBFA] text-[#8B5CF6]">
                <p.icon className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <p className="text-[13px] font-semibold leading-snug text-[#5C4A7C]">{p.text}</p>
            </li>
          ))}
        </ul>
        <GameButton variant="purple" size="md" className="mt-5" onClick={onClose}>
          GOT IT
        </GameButton>
      </div>
    </div>
  );
}
