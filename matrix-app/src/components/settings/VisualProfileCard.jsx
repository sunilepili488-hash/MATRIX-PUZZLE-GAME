import { Slider } from "@/components/ui/slider";
import StairBoard from "@/components/game/StairBoard";
import { VISUAL_KEYS, VISUAL_RANGES } from "@/lib/visualSettings";
import { cn } from "@/lib/utils";

const PREVIEW_COLUMNS = [
  ["red", "blue", "green", "yellow"],
  ["cyan", "pink", "teal"],
  ["blue", "red", "magenta", "green"],
  ["lime", "cyan"],
  ["purple", "pink", "blue"],
];

/** One device profile: three sliders plus a live preview drawn by the real board. */
export default function VisualProfileCard({ profile, values, active, onChange }) {
  return (
    <section className="matrix-card rounded-[22px] p-3">
      <header className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-[14px] leading-none tracking-wide text-[#3B2A63]">
            {profile.label}
          </h2>
          <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-[#A08FBE]">
            {profile.hint}
          </p>
        </div>
        {active ? (
          <span className="shrink-0 rounded-full bg-[#3FC79A] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-white">
            ACTIVE
          </span>
        ) : null}
      </header>

      <div className="mt-2.5 space-y-2.5">
        {VISUAL_KEYS.map((key) => {
          const range = VISUAL_RANGES[key];
          return (
            <div key={key}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[8.5px] font-extrabold uppercase tracking-[0.12em] text-[#6B5A8E]">
                  {range.label}
                </span>
                <span className="rounded-md bg-[#F1EBFA] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#6B5A8E]">
                  {values[key]}
                  {range.suffix}
                </span>
              </div>
              <Slider
                className="mt-1.5"
                value={[values[key]]}
                min={range.min}
                max={range.max}
                step={range.step}
                onValueChange={([v]) => onChange(profile.id, key, v)}
              />
            </div>
          );
        })}
      </div>

      <div className={cn("mt-2.5 rounded-xl border border-[#E6E1D5] bg-[#FBF9F4] p-1.5")}>
        <StairBoard
          columns={PREVIEW_COLUMNS}
          height={132}
          showLabels={false}
          maxSize={values.bubbleSize}
          padX={values.padX}
          gap={values.gap}
        />
      </div>
    </section>
  );
}
