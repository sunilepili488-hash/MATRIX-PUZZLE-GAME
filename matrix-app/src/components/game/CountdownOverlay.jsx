import { cn } from "@/lib/utils";

export default function CountdownOverlay({ value }) {
  if (!value) return null;
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-[#2A1B47]/55 backdrop-blur-[2px]">
      <div key={value} className="animate-pop-in text-center">
        <p className="font-display text-[110px] leading-none text-white drop-shadow-[0_10px_0_rgba(0,0,0,0.15)] sm:text-[150px]">
          {value}
        </p>
        <p
          className={cn(
            "mt-2 font-display text-lg tracking-[0.3em] text-white/80",
            value === "GO!" && "text-[#FFD84D]",
          )}
        >
          {value === "GO!" ? "" : "GET READY"}
        </p>
      </div>
    </div>
  );
}
