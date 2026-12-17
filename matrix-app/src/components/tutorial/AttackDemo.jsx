import { useEffect, useRef, useState } from "react";
import Bubble from "@/components/game/Bubble";
import { resolveNormalAttack } from "@/game/engine";
import { cn } from "@/lib/utils";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Animated normal attack: the search climbs from the bottom of the column,
 * stops on the first match, then everything from there down pops.
 */
export default function AttackDemo({ column, color, caption }) {
  const [scan, setScan] = useState(-1);
  const [popping, setPopping] = useState(false);
  const alive = useRef(true);
  const res = resolveNormalAttack(column, color);

  useEffect(() => {
    alive.current = true;
    const stop = res ? res.hit : 0;

    const run = async () => {
      while (alive.current) {
        setPopping(false);
        setScan(-1);
        await sleep(420);
        for (let i = column.length - 1; i >= stop; i -= 1) {
          if (!alive.current) return;
          setScan(i);
          await sleep(280);
        }
        if (!alive.current) return;
        setPopping(true);
        await sleep(1150);
        if (!alive.current) return;
        setPopping(false);
        setScan(-1);
        await sleep(650);
      }
    };
    run();
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const popped = new Set(popping && res ? res.indices : []);

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col items-center gap-1.5">
        {column.map((c, i) => (
          <div
            key={i}
            className={cn(
              "rounded-full transition-all duration-200",
              scan === i && "ring-[3px] ring-[#3B2A63]/30 ring-offset-2 ring-offset-white",
            )}
          >
            <Bubble
              color={c}
              size={30}
              popping={popping && popped.has(i)}
              popDelay={(column.length - 1 - i) * 60}
            />
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-center text-[10px] font-extrabold uppercase leading-snug tracking-[0.14em] text-[#8B5CF6]">
        {caption}
      </p>
    </div>
  );
}

/**
 * Animated risk attack: position counted from the top, then a correct guess
 * (column clears) and a wrong guess (nothing pops).
 */
export function RiskDemo({ column, color, position }) {
  const [phase, setPhase] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const run = async () => {
      while (alive.current) {
        setPhase(0);
        await sleep(1300);
        if (!alive.current) return;
        setPhase(1);
        await sleep(1400);
        if (!alive.current) return;
        setPhase(2);
        await sleep(1300);
        if (!alive.current) return;
        setPhase(3);
        await sleep(1200);
      }
    };
    run();
    return () => {
      alive.current = false;
    };
  }, []);

  const index = position - 1;
  const correct = phase === 1;
  const wrong = phase === 2 || phase === 3;
  const clearing = phase === 1;

  const captions = [
    "POSITION " + position + " · COUNTED FROM THE TOP",
    "CORRECT — THE WHOLE COLUMN CLEARS",
    "WRONG COLOUR — NOTHING POPS",
    "A FAILED RISK ENDS YOUR TURN",
  ];
  const tones = ["text-[#8B5CF6]", "text-[#3FC79A]", "text-[#EF4444]", "text-[#EF4444]"];

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-start gap-2">
        <div className="flex flex-col gap-1.5 pt-0.5">
          {column.map((_, i) => (
            <span
              key={i}
              className={cn(
                "grid h-[30px] w-5 place-items-center rounded-md text-[9px] font-extrabold",
                i === index && (correct || phase === 0)
                  ? "bg-[#8B5CF6] text-white"
                  : "bg-[#F1EBFA] text-[#8B5CA6]",
              )}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <div className="flex flex-col items-center gap-1.5">
          {column.map((c, i) => (
            <div
              key={i}
              className={cn(
                "rounded-full transition-all duration-200",
                i === index && phase === 0 && "ring-[3px] ring-[#8B5CF6] ring-offset-2 ring-offset-white",
                i === index && wrong && "ring-[3px] ring-[#EF4444] ring-offset-2 ring-offset-white",
              )}
            >
              <Bubble color={c} size={30} popping={clearing} popDelay={(column.length - 1 - i) * 55} />
            </div>
          ))}
        </div>
      </div>
      <p
        className={cn(
          "mt-2.5 max-w-[240px] text-center text-[10px] font-extrabold uppercase leading-snug tracking-[0.14em]",
          tones[phase],
        )}
      >
        {captions[phase]}
      </p>
    </div>
  );
}
