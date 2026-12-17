import { cn } from "@/lib/utils";

export default function Panel({ children, className, tone = "white" }) {
  return (
    <div
      className={cn(
        "rounded-[22px] border shadow-[0_18px_40px_-30px_rgba(70,40,110,0.6)]",
        tone === "white" && "border-white/70 bg-white/95",
        tone === "soft" && "border-white/50 bg-white/60",
        tone === "deep" && "border-white/25 bg-[#3B2A63]/90 text-white",
        className,
      )}
    >
      {children}
    </div>
  );
}
