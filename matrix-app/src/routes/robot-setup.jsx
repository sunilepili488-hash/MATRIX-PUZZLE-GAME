import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GitBranch, Columns3, Users, Circle, Gamepad2, Target, ArrowRightLeft } from "lucide-react";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import SectionCard from "@/components/setup/SectionCard";
import OptionCard from "@/components/setup/OptionCard";
import GameButton from "@/components/ui-kit/GameButton";
import { BUBBLE_LIMITS, COLUMN_OPTIONS } from "@/game/engine";
import { loadConfig, saveConfig } from "@/lib/matchStore";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/robot-setup")({
  ssr: false,
  component: RobotSetup,
  head: () => ({ meta: [{ title: "Robot Match — MATRIX" }] }),
});

function RobotSetup() {
  const navigate = useNavigate();
  const [config, setConfig] = useState(() => loadConfig());

  const update = (patch) => setConfig((c) => ({ ...c, ...patch }));

  const start = () => {
    const next = { ...config, playType: "robot" };
    saveConfig(next);
    playSound("success");
    navigate({ to: "/arrangement" });
  };

  return (
    <ScreenShell>
      <ScreenHeader title="ROBOT MATCH" subtitle="MODE · BUBBLES · PLAYERS" backTo="/" />

      <div className="mt-5 space-y-3.5">
        <SectionCard icon={GitBranch} title="GAME MODE">
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard
              selected={config.mode === "snake"}
              label="SNAKE"
              sub="One connected chain"
              onClick={() => update({ mode: "snake" })}
            />
            <OptionCard
              selected={config.mode === "stair"}
              label="STAIR"
              sub="Independent columns"
              onClick={() => update({ mode: "stair" })}
            />
          </div>
        </SectionCard>

        <SectionCard icon={Circle} title="NUMBER OF BUBBLES">
          <div className="grid grid-cols-4 gap-2">
            {BUBBLE_LIMITS.map((n) => (
              <OptionCard
                key={n}
                selected={config.bubbles === n}
                label={n}
                sub={n === 500 ? "huge" : "bubbles"}
                onClick={() => update({ bubbles: n })}
              />
            ))}
          </div>
        </SectionCard>

        {config.mode === "stair" ? (
          <SectionCard icon={Columns3} title="NUMBER OF COLUMNS">
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
              {COLUMN_OPTIONS.map((n) => (
                <OptionCard
                  key={n}
                  selected={config.columns === n}
                  label={n}
                  onClick={() => update({ columns: n })}
                />
              ))}
            </div>
          </SectionCard>
        ) : null}

        <SectionCard icon={Users} title="PLAYERS">
          <div className="grid grid-cols-3 gap-2.5">
            <OptionCard
              selected={config.players === 2}
              label="2P"
              sub="1 you + 1 bot"
              onClick={() => update({ players: 2 })}
            />
            <OptionCard
              selected={config.players === 3}
              label="3P"
              sub="1 you + 2 bots"
              onClick={() => update({ players: 3 })}
            />
            <OptionCard
              selected={config.players === 4}
              label="4P"
              sub="1 you + 3 bots"
              onClick={() => update({ players: 4 })}
            />
          </div>
        </SectionCard>

        <SectionCard icon={Target} title="TARGETING">
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard
              selected={config.targeting !== "singular"}
              label="RANDOM"
              sub="Target anyone"
              icon={Target}
              onClick={() => update({ targeting: "random" })}
            />
            <OptionCard
              selected={config.targeting === "singular"}
              label="SINGULAR"
              sub="One locked rival"
              icon={ArrowRightLeft}
              onClick={() => update({ targeting: "singular" })}
            />
          </div>
          <p className="mt-2 text-[11px] font-bold leading-snug text-[#8B7AA9]">
            {config.targeting === "singular"
              ? "Each player is locked to one rival in a circle (A → B → C → D → A)."
              : "Every player can attack any living rival — several can gang up on one."}
          </p>
        </SectionCard>

        <div className="flex items-center justify-center gap-2 rounded-full bg-white/55 py-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5C4A7C]">
          <Gamepad2 className="h-4 w-4" strokeWidth={3} />
          {config.mode.toUpperCase()} · {config.bubbles} BUBBLES · {config.players} PLAYERS
          {config.mode === "stair" ? ` · ${config.columns} COLS` : ""} ·{" "}
          {(config.targeting || "random").toUpperCase()}
        </div>

        <GameButton variant="pink" onClick={start} icon={Gamepad2}>
          LET&apos;S PLAY
        </GameButton>
      </div>
    </ScreenShell>
  );
}
