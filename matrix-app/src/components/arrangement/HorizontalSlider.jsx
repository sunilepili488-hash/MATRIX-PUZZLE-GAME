/**
 * A slim slider that mirrors a horizontally scrolling container. Only rendered
 * when the container actually overflows, so desktop never sees it.
 */
export default function HorizontalSlider({ value, max, onChange }) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-2xl border-2 border-[#E4DCF5] bg-white px-3 py-2 shadow-[0_14px_28px_-26px_rgba(60,30,90,0.9)]">
      <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
        SCROLL
      </span>
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.round(max))}
        value={Math.min(Math.round(value), Math.max(1, Math.round(max)))}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Scroll the arrangement"
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#EDE4FA] accent-[#8B5CF6]"
      />
    </div>
  );
}
