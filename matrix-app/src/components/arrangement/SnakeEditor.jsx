import SnakeBoard from "@/components/game/SnakeBoard";

export default function SnakeEditor({ sequence, onEditBubble }) {
  return (
    <div className="rounded-[26px] border-2 border-[#E4DCF5] bg-white p-2.5 shadow-[0_22px_44px_-34px_rgba(60,30,90,0.95)] sm:p-3">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <span className="rounded-md bg-[#3FC79A] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white">
          HEAD
        </span>
        <span className="truncate text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
          TAP A BUBBLE TO RECOLOUR
        </span>
        <span className="rounded-md bg-[#8B5CF6] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white">
          TAIL
        </span>
      </div>
      <SnakeBoard sequence={sequence} onBubbleClick={onEditBubble} maxBubble={30} />
    </div>
  );
}
