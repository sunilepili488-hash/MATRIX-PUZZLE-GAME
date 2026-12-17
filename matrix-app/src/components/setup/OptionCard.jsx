import { cn } from "@/lib/utils";
import { playSound } from "@/lib/audio";

const TONES = {
  purple: "bg-[#8B5CF6] text-white",
  pink: "bg-[#F2549B] text-white",
  blue: "bg-[#4B7BF5] text-white",
};

export default function OptionCard({
  selected,
  label,
  sub,
  onClick,
  tone = "purple",
  icon: Icon,
  className,
  disabled,
}) {
  return (
    <button
      type="button"
      aria-pressed={!!selected}
      disabled={disabled}
      onClick={() => {
        playSound("select");
        onClick?.();
      }}
      className={cn(
        "flex min-h-[54px] flex-col items-center justify-center rounded-2xl px-1.5 py-2.5 transition active:scale-[0.98] disabled:opacity-40",
        "ring-1 ring-inset ring-black/[0.04]",
        selected
          ? `${TONES[tone]} shadow-[0_4px_0_rgba(0,0,0,0.18)]`
          : "bg-[#F0F0F4] text-[#3B2A63] shadow-[0_4px_0_#DAD8E2] hover:bg-[#E7E7EE]",
        className,
      )}
    >
      {Icon ? (
        <Icon
          className={cn("mb-1 h-4 w-4", selected ? "text-white" : "text-[#A08FBE]")}
          strokeWidth={3}
        />
      ) : null}
      <span className="font-display text-[17px] leading-none tracking-wide sm:text-lg">{label}</span>
      {sub ? (
        <span
          className={cn(
            "mt-1 text-[10px] font-bold leading-tight",
            selected ? "text-white/85" : "text-[#A08FBE]",
          )}
        >
          {sub}
        </span>
      ) : null}
    </button>
  );
}
