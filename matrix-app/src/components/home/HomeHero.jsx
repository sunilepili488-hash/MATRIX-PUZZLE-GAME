import { Play, Users, BookOpen } from "lucide-react";
import GameButton from "@/components/ui-kit/GameButton";
import LogoMatrix from "@/components/home/LogoMatrix";

export default function HomeHero() {
  return (
    <div className="flex flex-col items-center text-center">
      <LogoMatrix />

      <div className="mt-6 rounded-full bg-white px-5 py-2 shadow-[0_8px_18px_-14px_rgba(80,50,120,0.9)] sm:mt-7">
        <p className="font-display text-[11px] tracking-[0.2em] text-[#4B3A6B] sm:text-[12px]">
          HIDE · GUESS · ATTACK · DESTROY
        </p>
      </div>

      <p className="mt-5 max-w-[330px] text-[14.5px] font-semibold leading-relaxed text-[#5C4A7C] sm:max-w-[380px] sm:text-[15px]">
        Build a secret matrix of colored bubbles. Guess your rivals&apos; colors, pop them from the
        bottom up, and be the last one standing.
      </p>

      <div className="mt-7 flex w-full max-w-[430px] flex-col gap-3">
        <GameButton variant="pink" icon={Play} to="/robot-setup">
          PLAY
        </GameButton>
        <GameButton variant="blue" icon={Users} to="/friends">
          PLAY WITH FRIENDS
        </GameButton>
        <GameButton variant="green" icon={BookOpen} to="/how-to-play">
          HOW TO PLAY
        </GameButton>
      </div>
    </div>
  );
}
