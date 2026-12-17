import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RotateCcw, Save, X } from "lucide-react";
import { toast } from "sonner";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import GameButton from "@/components/ui-kit/GameButton";
import VisualProfileCard from "@/components/settings/VisualProfileCard";
import {
  VISUAL_PROFILES,
  detectProfile,
  getVisualSettings,
  resetVisualSettings,
  updateVisualSetting,
} from "@/lib/visualSettings";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/visual-settings")({
  ssr: false,
  component: VisualSettings,
  head: () => ({ meta: [{ title: "MATRIX VISUAL SETTINGS" }] }),
});

function VisualSettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(() => getVisualSettings());
  const [profile, setProfile] = useState("desktop");

  useEffect(() => {
    setProfile(detectProfile());
  }, []);

  const change = (id, key, value) => {
    setSettings(updateVisualSetting(id, key, value));
  };

  return (
    <ScreenShell wide>
      <ScreenHeader
        title="MATRIX VISUAL SETTINGS"
        subtitle="CUSTOMIZE YOUR GAME DISPLAY"
        backTo="/"
      />

      <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8B7AA9]">
        Each device keeps its own values. The preview uses the real game board.
      </p>

      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {VISUAL_PROFILES.map((p) => (
          <VisualProfileCard
            key={p.id}
            profile={p}
            values={settings[p.id]}
            active={p.id === profile}
            onChange={change}
          />
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <GameButton
          variant="green"
          size="md"
          icon={Save}
          onClick={() => {
            playSound("success");
            toast("Visual settings saved.");
            navigate({ to: "/" });
          }}
        >
          SAVE SETTINGS
        </GameButton>
        <div className="flex gap-2">
          <GameButton
            variant="soft"
            size="md"
            icon={RotateCcw}
            onClick={() => {
              playSound("select");
              setSettings(resetVisualSettings());
              toast("Back to defaults.");
            }}
          >
            RESET TO DEFAULT
          </GameButton>
          <GameButton variant="white" size="md" icon={X} onClick={() => navigate({ to: "/" })}>
            CLOSE
          </GameButton>
        </div>
      </div>
    </ScreenShell>
  );
}
