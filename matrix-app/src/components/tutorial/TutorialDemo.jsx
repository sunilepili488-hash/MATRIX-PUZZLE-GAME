import { useEffect, useState } from "react";
import { Crosshair } from "lucide-react";
import { COLORS } from "@/game/colors";
import StairBoard from "@/components/game/StairBoard";
import SnakeBoard from "@/components/game/SnakeBoard";
import LogoMatrix from "@/components/home/LogoMatrix";
import AttackDemo, { RiskDemo } from "@/components/tutorial/AttackDemo";
import { cn } from "@/lib/utils";

const DEMO_STAIR = [
  ["red", "blue", "green", "blue", "yellow"],
  ["teal", "pink", "cyan", "lime"],
  ["purple", "orange", "magenta"],
  ["brown", "white", "grey", "red", "blue", "green"],
];
const DEMO_SNAKE = [
  "red", "red", "blue", "green", "green", "green", "yellow",
  "pink", "cyan", "teal", "purple", "orange", "lime", "grey",
  "blue", "pink", "red", "teal",
];

function Palette({ active }) {
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {COLORS.map((c) => (
        <span
          key={c.id}
          className={cn(
            "aspect-square rounded-full ring-1 ring-inset ring-black/10",
            active === c.id && "ring-2 ring-[#8B5CF6] ring-offset-2 ring-offset-white",
          )}
          style={{ backgroundColor: c.hex }}
        />
      ))}
    </div>
  );
}

function ShuffleDemo() {
  const [order, setOrder] = useState([0, 1, 2, 3, 4, 5, 6, 7]);
  useEffect(() => {
    const id = window.setInterval(() => {
      setOrder((prev) => [...prev].sort(() => Math.random() - 0.5));
    }, 1500);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex justify-center gap-2">
      {order.slice(0, 6).map((n, i) => (
        <span
          key={`${n}-${i}`}
          className="h-8 w-8 rounded-full ring-1 ring-inset ring-black/10 transition-all duration-500"
          style={{ backgroundColor: COLORS[(n * 2) % COLORS.length].hex }}
        />
      ))}
    </div>
  );
}

function TargetDemo() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setActive((v) => (v + 1) % 3), 1500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="w-full max-w-[240px] space-y-1.5">
      {["VEX", "NOVA", "ORION"].map((name, idx) => (
        <div
          key={name}
          className={cn(
            "flex items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 transition-all duration-300",
            idx === active ? "border-[#F2549B] bg-[#FFF0F7]" : "border-transparent bg-[#F5EFFD]",
          )}
        >
          <span
            className={cn(
              "h-5 w-5 rounded-full transition",
              idx === active ? "bg-[#F2549B]" : "bg-[#D8CFEA]",
            )}
          />
          <span
            className={cn(
              "font-display text-[12px] tracking-wide transition",
              idx === active ? "text-[#3B2A63]" : "text-[#8B7AA9]",
            )}
          >
            {name}
          </span>
          {idx === active ? (
            <Crosshair className="ml-auto h-3.5 w-3.5 text-[#F2549B]" strokeWidth={3} />
          ) : null}
        </div>
      ))}
      <p className="pt-0.5 text-center text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#8B5CF6]">
        TAP A RIVAL TO TARGET THEM
      </p>
    </div>
  );
}

function ColumnDemo() {
  const [active, setActive] = useState(2);
  useEffect(() => {
    const id = window.setInterval(() => setActive((v) => (v + 1) % 5), 1200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end gap-1.5" style={{ height: 66 }}>
        {[3, 1, 4, 2, 3].map((h, idx) => (
          <div key={idx} className="flex flex-col justify-end gap-1">
            {Array.from({ length: h }).map((_, b) => (
              <span
                key={b}
                className={cn(
                  "h-3 w-3 rounded-full transition-all duration-300",
                  idx === active ? "bg-[#8B5CF6]" : "bg-[#C9BCE0]",
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n, idx) => (
          <span
            key={n}
            className={cn(
              "grid h-6 w-6 place-items-center rounded-md text-[10px] font-extrabold transition",
              idx === active ? "bg-[#8B5CF6] text-white" : "bg-[#F1EBFA] text-[#6B5A8E]",
            )}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

function MatrixDemo() {
  const [snake, setSnake] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => setSnake((v) => !v), 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="w-full max-w-[260px]">
      <div key={snake ? "snake" : "stair"} className="animate-pop-in">
        {snake ? (
          <SnakeBoard sequence={DEMO_SNAKE} maxBubble={20} />
        ) : (
          <StairBoard columns={DEMO_STAIR} showLabels={false} height="150px" />
        )}
      </div>
      <p className="mt-1 text-center text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#8B7AA9]">
        {snake ? "SNAKE · ONE CHAIN" : "STAIR · COLUMNS"}
      </p>
    </div>
  );
}

function ColourDemo() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % COLORS.length), 1100);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <span
        className="h-14 w-14 rounded-full transition-all duration-300"
        style={{
          backgroundColor: COLORS[i].hex,
          boxShadow:
            "inset 0 2px 4px rgba(255,255,255,0.7), inset 0 -5px 9px rgba(40,10,60,0.28), 0 3px 6px rgba(60,30,90,0.25)",
        }}
      />
      <div className="grid grid-cols-7 gap-1.5">
        {COLORS.map((c, idx) => (
          <span
            key={c.id}
            className={cn(
              "h-5 w-5 rounded-full transition-all duration-200",
              idx === i
                ? "scale-125 ring-2 ring-[#8B5CF6] ring-offset-2 ring-offset-white"
                : "ring-1 ring-inset ring-black/10",
            )}
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#8B5CF6]">
        {COLORS[i].name.toUpperCase()}
      </p>
    </div>
  );
}

function WinDemo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setN((v) => (v + 1) % 9), 380);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex gap-1.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-4 w-4 rounded-full transition-all duration-300",
              i >= n ? "scale-100 bg-[#C9BCE0]" : "scale-50 bg-transparent",
            )}
          />
        ))}
      </div>
      <p className="animate-pop-in font-display text-3xl tracking-wide text-[#F2549B]">VICTORY</p>
      <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#8B7AA9]">
        LAST MATRIX STANDING
      </p>
    </div>
  );
}

export default function TutorialDemo({ demo }) {
  switch (demo) {
    case "intro":
      return (
        <div className="flex flex-col items-center gap-2">
          <LogoMatrix compact />
          <p className="font-display text-[10px] tracking-[0.2em] text-[#8B7AA9]">
            HIDE · GUESS · ATTACK · DESTROY
          </p>
        </div>
      );
    case "colors":
      return <Palette />;
    case "arrangement":
      return (
        <div className="mx-auto max-w-[220px]">
          <StairBoard columns={DEMO_STAIR} showLabels={false} height="170px" />
        </div>
      );
    case "editing":
      return (
        <div className="space-y-3">
          <div className="flex justify-center">
            <span className="h-12 w-12 rounded-full bg-[#3B82F6] ring-4 ring-[#8B5CF6] ring-offset-2 ring-offset-white" />
          </div>
          <Palette active="blue" />
        </div>
      );
    case "reshuffle":
      return <ShuffleDemo />;
    case "snake":
      return (
        <div className="w-full">
          <SnakeBoard sequence={DEMO_SNAKE} maxBubble={22} showEnds />
        </div>
      );
    case "stair":
      return (
        <div className="mx-auto max-w-[240px]">
          <StairBoard columns={DEMO_STAIR} showLabels height="180px" />
        </div>
      );
    case "target":
      return <TargetDemo />;
    case "column":
      return <ColumnDemo />;
    case "matrix":
      return <MatrixDemo />;
    case "colour":
      return <ColourDemo />;
    case "turn":
      return (
        <div className="w-full space-y-2">
          {["Vex", "Nova", "Orion"].map((n, i) => (
            <div
              key={n}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 transition",
                i === 1 ? "bg-[#F2549B] text-white" : "bg-[#F5EFFD] text-[#6B5A8E]",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full font-display text-[10px]",
                  i === 1 ? "bg-white/25 text-white" : "bg-white text-[#6B5A8E]",
                )}
              >
                {n.charAt(0)}
              </span>
              <span className="font-display text-[13px] tracking-wide">{n.toUpperCase()}</span>
              <span className="ml-auto text-[9px] font-extrabold uppercase tracking-[0.12em]">
                {i === 1 ? "TURN" : "WAIT"}
              </span>
            </div>
          ))}
        </div>
      );
    case "attack":
      return (
        <AttackDemo
          column={["red", "blue", "green", "blue", "yellow", "pink"]}
          color="blue"
          caption="SEARCH CLIMBS FROM THE BOTTOM UP"
        />
      );
    case "win":
      return <WinDemo />;
    case "bottomup":
      return (
        <AttackDemo
          column={["red", "blue", "green", "blue", "yellow", "pink"]}
          color="blue"
          caption="SEARCH CLIMBS FROM THE BOTTOM UP"
        />
      );
    case "chain":
      return (
        <AttackDemo
          column={["red", "blue", "blue", "green", "pink"]}
          color="blue"
          caption="TOUCHING MATCHES JOIN THE POP"
        />
      );
    case "risk":
      return (
        <RiskDemo
          column={["red", "yellow", "green", "blue", "pink", "purple"]}
          color="blue"
          position={4}
        />
      );
    case "turns":
      return (
        <div className="w-full space-y-2">
          {["Vex", "Nova", "Orion"].map((n, i) => (
            <div
              key={n}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 transition",
                i === 1 ? "bg-[#F2549B] text-white" : "bg-[#F5EFFD] text-[#6B5A8E]",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full font-display text-[10px]",
                  i === 1 ? "bg-white/25 text-white" : "bg-white text-[#6B5A8E]",
                )}
              >
                {n.charAt(0)}
              </span>
              <span className="font-display text-[13px] tracking-wide">{n.toUpperCase()}</span>
              <span className="ml-auto text-[9px] font-extrabold uppercase tracking-[0.12em]">
                {i === 1 ? "TURN" : "WAIT"}
              </span>
            </div>
          ))}
        </div>
      );
    case "victory":
      return (
        <div className="text-center">
          <p className="font-display text-3xl text-[#F2549B]">VICTORY</p>
          <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#8B7AA9]">
            LAST MATRIX STANDING
          </p>
        </div>
      );
    default:
      return null;
  }
}
