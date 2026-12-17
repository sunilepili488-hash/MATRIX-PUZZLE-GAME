import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Radio, Search, Users, X } from "lucide-react";
import { toast } from "sonner";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import GameButton from "@/components/ui-kit/GameButton";
import { PRESET_LIST, connectQueue, playerName, readName, writeName } from "@/lib/online";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/online")({
  ssr: false,
  component: Online,
  head: () => ({ meta: [{ title: "Online match — MATRIX" }] }),
});

function Online() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [preset, setPreset] = useState("g2");
  const [status, setStatus] = useState("idle");
  const roomRef = useRef(null);
  const subRef = useRef(null);
  const joinedRef = useRef(false);

  useEffect(() => {
    setName(readName() || playerName());
    return () => {
      subRef.current?.unsubscribe();
      roomRef.current?.close();
    };
  }, []);

  const stop = () => {
    subRef.current?.unsubscribe();
    subRef.current = null;
    roomRef.current?.close();
    roomRef.current = null;
    joinedRef.current = false;
    setStatus("idle");
  };

  const find = () => {
    if (status !== "idle") return;
    writeName(name);
    playSound("click");
    setStatus("searching");
    const room = connectQueue(preset);
    roomRef.current = room;
    const join = () => {
      if (joinedRef.current) return;
      joinedRef.current = true;
      room.send({ type: "join", preset, name: name.trim() || playerName() });
    };
    joinedRef.current = false;
    subRef.current = room.subscribe((msg) => {
      if (msg?.type === "queue") {
        join();
        return;
      }
      if (msg?.type === "matched") {
        setStatus("matched");
        playSound("countdown");
        const id = msg.roomId;
        subRef.current?.unsubscribe();
        roomRef.current?.close();
        roomRef.current = null;
        navigate({ to: "/room/$roomId", params: { roomId: id } });
      }
      if (msg?.type === "error") {
        toast(msg.message || "Matchmaking failed.");
        stop();
      }
    });
    window.setTimeout(join, 450);
  };

  const selected = PRESET_LIST.find((p) => p.id === preset);

  return (
    <ScreenShell>
      <ScreenHeader title="ONLINE MATCH" subtitle="REAL PLAYERS ONLY · NO ROBOTS" backTo="/" />

      <div className="mt-4 rounded-2xl border-2 border-[#E3DED2] bg-[#F7F5EF] p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
          YOUR NAME
        </p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 14))}
          maxLength={14}
          placeholder="PLAYER"
          className="mt-1 w-full rounded-xl border-2 border-[#E3DED2] bg-white px-3 py-2 font-display text-[15px] tracking-wide text-[#3B2A63] outline-none focus:border-[#8B5CF6]"
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {PRESET_LIST.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={status !== "idle"}
            onClick={() => {
              playSound("select");
              setPreset(p.id);
            }}
            className={cn(
              "matrix-card rounded-2xl border-2 p-3 text-left transition active:scale-[0.99] disabled:opacity-60",
              preset === p.id ? "border-[#8B5CF6]" : "border-[#E3DED2]",
            )}
          >
            <p className="font-display text-[13px] tracking-[0.08em] text-[#3B2A63]">{p.label}</p>
            <p className="mt-0.5 font-display text-[22px] leading-none text-[#3B2A63]">
              {p.bubbles}
            </p>
            <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#A08FBE]">
              BUBBLES · {p.columns} COLUMNS
            </p>
          </button>
        ))}
      </div>

      <div className="mt-3">
        {status === "idle" ? (
          <GameButton variant="pink" icon={Search} onClick={find}>
            FIND MATCH
          </GameButton>
        ) : (
          <div className="matrix-card rounded-2xl border-2 border-[#8B5CF6] p-4 text-center">
            <div className="flex items-center justify-center gap-2">
              {status === "matched" ? (
                <Radio className="h-4 w-4 text-[#3FC79A]" strokeWidth={3} />
              ) : (
                <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" strokeWidth={3} />
              )}
              <p className="font-display text-[15px] tracking-[0.1em] text-[#3B2A63]">
                {status === "matched" ? "MATCH FOUND" : "SEARCHING FOR A PLAYER…"}
              </p>
            </div>
            <p className="mt-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
              {selected.bubbles} BUBBLES · {selected.columns} COLUMNS · 2 PLAYERS
            </p>
            {status === "searching" ? (
              <GameButton variant="soft" size="sm" icon={X} className="mt-3" onClick={stop}>
                CANCEL SEARCH
              </GameButton>
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-3">
        <GameButton variant="soft" size="md" icon={Users} onClick={() => navigate({ to: "/rooms" })}>
          PLAY WITH FRIENDS
        </GameButton>
      </div>
    </ScreenShell>
  );
}
