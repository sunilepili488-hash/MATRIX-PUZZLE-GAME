import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DoorOpen, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import GameButton from "@/components/ui-kit/GameButton";
import { PRESET_LIST, createPrivateRoom, joinPrivateRoom, playerName, readName, writeName } from "@/lib/online";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/rooms")({
  ssr: false,
  component: Rooms,
  head: () => ({ meta: [{ title: "Private rooms — MATRIX" }] }),
});

function Rooms() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [preset, setPreset] = useState("g2");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    setName(readName() || playerName());
  }, []);

  const onCreate = async () => {
    if (busy) return;
    setBusy("create");
    writeName(name);
    playSound("click");
    try {
      const res = await createPrivateRoom({ name: name.trim() || playerName(), preset });
      navigate({ to: "/room/$roomId", params: { roomId: res.roomId } });
    } catch {
      toast("Could not create the room. Try again.");
      setBusy("");
    }
  };

  const onJoin = async () => {
    if (busy) return;
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      toast("Enter the room code.");
      return;
    }
    setBusy("join");
    writeName(name);
    playSound("click");
    try {
      const res = await joinPrivateRoom({ code: clean });
      if (res.error) {
        toast(res.error);
        setBusy("");
        return;
      }
      navigate({ to: "/room/$roomId", params: { roomId: res.roomId } });
    } catch {
      toast("Could not join that room.");
      setBusy("");
    }
  };

  return (
    <ScreenShell>
      <ScreenHeader title="PRIVATE ROOM" subtitle="UP TO 4 FRIENDS · ROOM CODE" backTo="/" />

      <div className="mt-4 rounded-2xl border-2 border-[#E3DED2] bg-[#F7F5EF] p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
          YOUR NAME
        </p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 14))}
          maxLength={14}
          className="mt-1 w-full rounded-xl border-2 border-[#E3DED2] bg-white px-3 py-2 font-display text-[15px] tracking-wide text-[#3B2A63] outline-none focus:border-[#8B5CF6]"
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {PRESET_LIST.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playSound("select");
              setPreset(p.id);
            }}
            className={cn(
              "matrix-card rounded-2xl border-2 p-2.5 text-left transition active:scale-[0.99]",
              preset === p.id ? "border-[#8B5CF6]" : "border-[#E3DED2]",
            )}
          >
            <p className="font-display text-[11px] tracking-[0.08em] text-[#3B2A63]">{p.label}</p>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#A08FBE]">
              {p.bubbles} · {p.columns} COL
            </p>
          </button>
        ))}
      </div>

      <div className="mt-3">
        <GameButton
          variant="pink"
          icon={busy === "create" ? Loader2 : Plus}
          disabled={!!busy}
          onClick={onCreate}
        >
          CREATE ROOM
        </GameButton>
      </div>

      <div className="mt-4 rounded-2xl border-2 border-[#E3DED2] bg-[#F7F5EF] p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
          JOIN WITH A CODE
        </p>
        <div className="mt-1 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            placeholder="CODE"
            className="min-w-0 flex-1 rounded-xl border-2 border-[#E3DED2] bg-white px-3 py-2 text-center font-display text-[18px] tracking-[0.2em] text-[#3B2A63] outline-none focus:border-[#8B5CF6]"
          />
          <GameButton
            variant="purple"
            size="md"
            icon={busy === "join" ? Loader2 : DoorOpen}
            disabled={!!busy}
            className="w-auto px-4"
            onClick={onJoin}
          >
            JOIN
          </GameButton>
        </div>
      </div>
    </ScreenShell>
  );
}
