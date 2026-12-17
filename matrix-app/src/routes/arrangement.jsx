import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Shuffle, Sparkles, Play } from "lucide-react";
import { toast } from "sonner";
import ScreenShell from "@/components/ui-kit/ScreenShell";
import ScreenHeader from "@/components/ui-kit/ScreenHeader";
import GameButton from "@/components/ui-kit/GameButton";
import StairEditor from "@/components/arrangement/StairEditor";
import SnakeEditor from "@/components/arrangement/SnakeEditor";
import IntroPopup from "@/components/arrangement/IntroPopup";
import ColorPickerSheet from "@/components/game/ColorPickerSheet";
import {
  randomColumns,
  randomSequence,
  transferInto,
  transferOut,
  uid,
} from "@/game/arrangement";
import { createRobotMatch, loadConfig, saveConfig, saveMatch } from "@/lib/matchStore";
import { readName } from "@/lib/online";
import { playSound } from "@/lib/audio";

export const Route = createFileRoute("/arrangement")({
  ssr: false,
  component: Arrangement,
  head: () => ({ meta: [{ title: "Create your secret matrix — MATRIX" }] }),
});

const buildColumns = (total, count) =>
  randomColumns(total, count).map((col) => col.map((color) => ({ id: uid(), color })));

function Arrangement() {
  const navigate = useNavigate();
  const [config] = useState(() => loadConfig());
  const [columns, setColumns] = useState(() => buildColumns(config.bubbles, config.columns));
  const [sequence, setSequence] = useState(() => randomSequence(config.bubbles));
  const [picker, setPicker] = useState(null);
  const [flashId, setFlashId] = useState(null);
  const [shuffleKey, setShuffleKey] = useState(0);
  const lastMove = useRef(0);
  const [intro, setIntro] = useState(() => {
    try {
      return !window.localStorage.getItem(`matrix.intro.${config.mode}`);
    } catch {
      return true;
    }
  });

  const isStair = config.mode === "stair";
  const allocated = isStair ? columns.reduce((sum, c) => sum + c.length, 0) : sequence.length;
  const remaining = config.bubbles - allocated;
  const ready = remaining === 0;

  const closeIntro = () => {
    try {
      window.localStorage.setItem(`matrix.intro.${config.mode}`, "1");
    } catch {
      /* ignore */
    }
    setIntro(false);
  };

  const reshuffleAll = () => {
    playSound("select");
    if (isStair) setColumns(buildColumns(config.bubbles, config.columns));
    else setSequence(randomSequence(config.bubbles));
    setShuffleKey((k) => k + 1);
  };

  /** Reshuffles the colours of ONE column: same ids, same count, nothing else moves. */
  const shuffleColumn = (ci) => {
    playSound("select");
    setColumns((prev) =>
      prev.map((col, i) => {
        if (i !== ci) return col;
        const colors = col.map((b) => b.color);
        for (let k = colors.length - 1; k > 0; k -= 1) {
          const j = Math.floor(Math.random() * (k + 1));
          [colors[k], colors[j]] = [colors[j], colors[k]];
        }
        return col.map((b, idx) => ({ ...b, color: colors[idx] }));
      }),
    );
  };

  /** PLUS moves a bubble in from the fullest column, MINUS pushes one to the emptiest. */
  const transfer = (ci, dir) => {
    const now = Date.now();
    if (now - lastMove.current < 140) return;
    lastMove.current = now;

    const res = dir === "in" ? transferInto(columns, ci) : transferOut(columns, ci);
    if (!res) return;

    playSound(dir === "in" ? "click" : "select");
    setColumns(res.columns);
    setFlashId(res.id);
    window.setTimeout(() => setFlashId(null), 420);
  };

  const handlePick = (color) => {
    if (!picker) return;
    if (picker.type === "stair") {
      setColumns((prev) =>
        prev.map((col, ci) =>
          ci === picker.ci ? col.map((b) => (b.id === picker.id ? { ...b, color } : b)) : col,
        ),
      );
    } else {
      setSequence((prev) => prev.map((c, i) => (i === picker.index ? color : c)));
    }
    setPicker(null);
  };

  const startMatch = () => {
    if (!ready) {
      toast(`${Math.max(0, remaining)} more bubble${remaining === 1 ? "" : "s"} to place.`);
      return;
    }
    const board = isStair ? columns.map((col) => col.map((b) => b.color)) : sequence;
    const name = readName().trim() || "You";
    saveConfig({ ...config, playType: "robot" });
    saveMatch(createRobotMatch(config, board, name));
    playSound("success");
    navigate({ to: "/game" });
  };

  return (
    <ScreenShell wide>
      <ScreenHeader
        title="CREATE YOUR SECRET MATRIX"
        subtitle="HIDE IT WELL"
        backTo="/robot-setup"
        right={
          <button
            type="button"
            onClick={() => setIntro(true)}
            aria-label="Show tips"
            className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-[#8B5CF6] shadow-[0_10px_22px_-16px_rgba(60,30,90,0.8)] transition active:scale-95 hover:bg-[#FBF6FF] sm:h-14 sm:w-14"
          >
            <Sparkles className="h-5 w-5" strokeWidth={3} />
          </button>
        }
      />

      <div className="mt-3 flex items-center justify-between gap-2 rounded-[22px] border-2 border-[#E4DCF5] bg-white px-3 py-2.5 shadow-[0_16px_32px_-28px_rgba(60,30,90,0.9)]">
        <div className="min-w-0">
          <p className="font-display text-[15px] leading-none tracking-wide text-[#3B2A63] sm:text-[17px]">
            {isStair ? "STAIR MODE" : "SNAKE MODE"}
          </p>
          <p className="mt-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE] sm:text-[10.5px]">
            {config.bubbles} BALLS{isStair ? ` · ${config.columns} COLUMNS` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={reshuffleAll}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#C9B3FF] to-[#9A76F5] px-3 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_3px_0_#6E4ACB] transition active:translate-y-[2px] active:shadow-[0_1px_0_#6E4ACB]"
        >
          <Shuffle className="h-3.5 w-3.5" strokeWidth={3} />
          <span className="hidden sm:inline">RESHUFFLE ALL</span>
          <span className="sm:hidden">SHUFFLE</span>
        </button>
      </div>

      <div key={shuffleKey} className="mt-2.5 animate-fade-up">
        {isStair ? (
          <StairEditor
            columns={columns}
            onTransfer={transfer}
            onShuffleColumn={shuffleColumn}
            flashId={flashId}
            onEditBubble={(ci, id) => setPicker({ type: "stair", ci, id })}
          />
        ) : (
          <SnakeEditor
            sequence={sequence}
            onEditBubble={(index) => setPicker({ type: "snake", index })}
          />
        )}
      </div>

      <div className="mt-4 space-y-2.5">
        <GameButton
          variant="green"
          icon={Play}
          onClick={startMatch}
          className={ready ? undefined : "opacity-60 saturate-50"}
        >
          {ready ? "START GAME" : `PLACE ${Math.max(0, remaining)} MORE`}
        </GameButton>
        <GameButton variant="soft" size="md" onClick={() => navigate({ to: "/robot-setup" })}>
          BACK TO SETUP
        </GameButton>
      </div>

      {intro ? <IntroPopup mode={config.mode} onClose={closeIntro} /> : null}

      <ColorPickerSheet
        open={!!picker}
        selected={
          picker?.type === "stair"
            ? columns[picker.ci]?.find((b) => b.id === picker.id)?.color
            : picker
              ? sequence[picker.index]
              : undefined
        }
        onPick={handlePick}
        onClose={() => setPicker(null)}
        hint={picker?.type === "stair" ? `COLUMN ${picker.ci + 1}` : "SNAKE BUBBLE"}
      />
    </ScreenShell>
  );
}
