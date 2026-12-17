import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import AnimatedGrid from "@/components/background/AnimatedGrid";
import RoomLobby from "@/components/online/RoomLobby";
import OnlineArrangement from "@/components/online/OnlineArrangement";
import OnlineMatch from "@/components/online/OnlineMatch";
import { connectMatch, playerName, readName } from "@/lib/online";

export const Route = createFileRoute("/room/$roomId")({
  ssr: false,
  component: Room,
  head: () => ({ meta: [{ title: "Room — MATRIX" }] }),
});

function Room() {
  const { roomId } = Route.useParams();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [lastAttack, setLastAttack] = useState(null);
  const roomRef = useRef(null);
  const helloSent = useRef(false);

  useEffect(() => {
    helloSent.current = false;
    const room = connectMatch(roomId);
    roomRef.current = room;

    const sayHello = () => {
      if (helloSent.current) return;
      helloSent.current = true;
      room.send({ type: "hello", name: readName() || playerName() });
    };

    const sub = room.subscribe((msg) => {
      if (!msg) return;
      if (msg.type === "room") {
        sayHello();
        return;
      }
      if (msg.type === "state") {
        setState(msg);
        return;
      }
      if (msg.type === "attack") setLastAttack({ ...msg, at: Date.now() });
      if (msg.type === "error") {
        toast(msg.message || "Something went wrong.");
        if (/full/i.test(msg.message || "")) navigate({ to: "/rooms" });
      }
    });

    const fallback = window.setTimeout(sayHello, 500);

    return () => {
      window.clearTimeout(fallback);
      sub.unsubscribe();
      room.close();
      roomRef.current = null;
    };
  }, [roomId]);

  useEffect(() => {
    if (!lastAttack) return;
    const timer = window.setTimeout(() => setLastAttack(null), 1400);
    return () => window.clearTimeout(timer);
  }, [lastAttack]);

  const send = (payload) => roomRef.current?.send(payload);
  const leave = () => navigate({ to: "/online" });

  if (!state) {
    return (
      <div className="relative grid min-h-screen place-items-center">
        <AnimatedGrid />
        <div className="relative flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#8B5CF6]" strokeWidth={3} />
          <p className="font-display text-[13px] tracking-[0.14em] text-[#3B2A63]">
            CONNECTING TO ROOM…
          </p>
        </div>
      </div>
    );
  }

  if (state.phase === "lobby") {
    return (
      <RoomLobby
        state={state}
        roomId={roomId}
        onStart={() => send({ type: "start" })}
        onLeave={leave}
      />
    );
  }

  if (state.phase === "arranging") {
    return (
      <OnlineArrangement
        state={state}
        onShuffle={() => send({ type: "shuffle" })}
        onReady={() => send({ type: "ready" })}
        onLeave={leave}
      />
    );
  }

  return (
    <OnlineMatch
      state={state}
      lastAttack={lastAttack}
      onAttack={(payload) => send({ type: "attack", ...payload })}
      onRematch={() => send({ type: "rematch" })}
      onLeave={leave}
    />
  );
}
