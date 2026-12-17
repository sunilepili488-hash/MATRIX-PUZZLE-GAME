import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Radio, Users } from "lucide-react";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import GameButton from "@/components/ui-kit/GameButton";

export const Route = createFileRoute("/friends")({
  component: Friends,
  head: () => ({ meta: [{ title: "Play online — MATRIX" }] }),
});

function Friends() {
  const navigate = useNavigate();

  return (
    <ScreenShell>
      <ScreenHeader title="PLAY ONLINE" subtitle="REAL PLAYERS · NO ROBOTS" backTo="/" />

      <div className="mt-5 space-y-2.5">
        <GameButton variant="pink" icon={Radio} onClick={() => navigate({ to: "/online" })}>
          FIND A MATCH
        </GameButton>
        <GameButton variant="purple" icon={Users} onClick={() => navigate({ to: "/rooms" })}>
          PRIVATE ROOM
        </GameButton>
        <GameButton variant="soft" size="md" onClick={() => navigate({ to: "/" })}>
          BACK HOME
        </GameButton>
      </div>

      <p className="mt-4 rounded-2xl bg-white/70 px-3 py-3 text-center text-[10px] font-extrabold uppercase leading-relaxed tracking-[0.12em] text-[#A08FBE]">
        MATCHMAKING PAIRS TWO PLAYERS ON THE SAME PRESET · PRIVATE ROOMS HOLD UP TO FOUR
      </p>
    </ScreenShell>
  );
}
