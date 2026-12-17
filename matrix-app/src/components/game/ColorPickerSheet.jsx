import { X } from "lucide-react";
import { COLORS } from "@/game/colors";
import { cn } from "@/lib/utils";
import { playSound } from "@/lib/audio";

export default function ColorPickerSheet({ open, title = "PICK A COLOUR", selected, onPick, onClose, hint }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-[#2A1B47]/45" onClick={onClose} />
      <div className="animate-pop-in relative w-full max-w-lg rounded-t-[26px] bg-white px-4 pb-6 pt-4 shadow-[0_-10px_40px_-10px_rgba(40,20,70,0.4)] sm:rounded-[26px] sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg tracking-wide text-[#3B2A63]">{title}</h3>
            {hint ? (
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A08FBE]">{hint}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full bg-[#F4EEFB] text-[#5C4A7C] transition active:scale-95 hover:bg-[#EBE2F7]"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2 sm:gap-2.5">
          {COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playSound("select");
                onPick(c.id);
              }}
              aria-label={c.name}
              className={cn(
                "group flex flex-col items-center gap-1 rounded-xl p-1 transition active:scale-95",
                selected === c.id ? "bg-[#F1EBFA]" : "hover:bg-[#F8F4FE]",
              )}
            >
              <span
                className={cn(
                  "aspect-square w-full rounded-full ring-1 ring-inset ring-black/10 transition",
                  selected === c.id && "ring-2 ring-[#8B5CF6] ring-offset-2 ring-offset-white",
                )}
                style={{ backgroundColor: c.hex }}
              />
              <span className="w-full truncate text-center text-[8px] font-extrabold uppercase tracking-tight text-[#8B7AA9]">
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
