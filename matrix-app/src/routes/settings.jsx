import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, RotateCcw } from "lucide-react";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import Panel from "@/components/ui-kit/Panel";
import GameButton from "@/components/ui-kit/GameButton";
import {
  playSound,
  readAudioSettings,
  readMusicOn,
  setMusicOn,
  setSoundOn,
  setVolume,
} from "@/lib/audio";
import { readStats, resetStats } from "@/lib/stats";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  component: Settings,
  head: () => ({ meta: [{ title: "Settings — MATRIX" }] }),
});

function Toggle({ on, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
        on ? "bg-[#3FC79A]" : "bg-[#DCD3EC]",
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all",
          on ? "left-6" : "left-1",
        )}
      />
    </button>
  );
}

function Settings() {
  const navigate = useNavigate();
  const initial = readAudioSettings();
  const [sound, setSound] = useState(initial.sound);
  const [music, setMusic] = useState(readMusicOn());
  const [volume, setVol] = useState(Math.round(initial.volume * 100));
  const [stats, setStats] = useState(() => readStats());
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ScreenShell>
      <ScreenHeader title="SETTINGS" subtitle="AUDIO · RECORD" backTo="/" />

      <div className="mt-5 space-y-3.5">
        <Panel className="p-4">
          <h2 className="font-display text-base tracking-wide text-[#3B2A63]">AUDIO</h2>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-extrabold text-[#3B2A63]">Sound effects</p>
              <p className="text-[11px] font-semibold text-[#A08FBE]">Pops, attacks and results</p>
            </div>
            <Toggle
              on={sound}
              onChange={() => {
                const next = !sound;
                setSoundOn(next);
                setSound(next);
                if (next) playSound("select");
              }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#F1EBFA] pt-3">
            <div>
              <p className="text-[13px] font-extrabold text-[#3B2A63]">Background music</p>
              <p className="text-[11px] font-semibold text-[#A08FBE]">A slow ambient loop</p>
            </div>
            <Toggle
              on={music}
              onChange={() => {
                const next = !music;
                setMusicOn(next);
                setMusic(next);
              }}
            />
          </div>
          <div className="mt-3 border-t border-[#F1EBFA] pt-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-extrabold text-[#3B2A63]">Volume</p>
              <span className="font-display text-[13px] text-[#6B5A8E]">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVol(v);
                setVolume(v / 100);
              }}
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EDE4FA] accent-[#8B5CF6]"
            />
          </div>
        </Panel>

        <Panel className="p-4">
          <h2 className="font-display text-base tracking-wide text-[#3B2A63]">YOUR RECORD</h2>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="font-display text-xl text-[#3B2A63]">{stats.matches}</p>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#A08FBE]">MATCHES</p>
            </div>
            <div>
              <p className="font-display text-xl text-[#3B2A63]">{stats.wins}</p>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#A08FBE]">WINS</p>
            </div>
            <div>
              <p className="font-display text-xl text-[#3B2A63]">{stats.best}</p>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#A08FBE]">BEST STREAK</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              resetStats();
              setStats(readStats());
              setConfirmReset(false);
            }}
            className={cn(
              "mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] transition",
              confirmReset ? "bg-[#EF4444] text-white" : "bg-[#F5EFFD] text-[#6B5A8E]",
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={3} />
            {confirmReset ? "TAP AGAIN TO CLEAR" : "RESET RECORD"}
          </button>
        </Panel>

        <GameButton
          variant="soft"
          size="md"
          icon={BookOpen}
          onClick={() => navigate({ to: "/how-to-play" })}
        >
          HOW TO PLAY
        </GameButton>
      </div>
    </ScreenShell>
  );
}
