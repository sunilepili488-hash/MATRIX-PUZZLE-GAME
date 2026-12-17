import { createFileRoute } from "@tanstack/react-router";
import HomeHero from "@/components/home/HomeHero";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import SecretSettingsButton from "@/components/home/SecretSettingsButton";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "MATRIX — Hide. Guess. Attack. Destroy." },
      {
        name: "description",
        content:
          "MATRIX is a turn-based hidden-information bubble strategy game. Build a secret matrix, guess your rivals' colors and pop them from the bottom up.",
      },
    ],
  }),
});

function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <AnimatedGrid />
      <div className="relative mx-auto flex w-full max-w-[780px] flex-1 flex-col px-4 pb-6 pt-3 sm:px-6 sm:pt-4">
        <div className="flex justify-end">
          <SecretSettingsButton className="grid h-11 w-11 place-items-center rounded-full bg-white text-[#3B2A63] shadow-[0_12px_26px_-22px_rgba(60,30,90,0.9)] transition active:scale-95 hover:bg-[#FBF6FF]" />
        </div>

        <div className="flex flex-1 items-center justify-center py-5">
          <HomeHero />
        </div>
      </div>
    </div>
  );
}
