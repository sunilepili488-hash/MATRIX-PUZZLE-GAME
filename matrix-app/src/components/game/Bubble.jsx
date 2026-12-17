import { cn } from "@/lib/utils";
import { COLOR_MAP, LIGHT_COLORS, colorHex, darken, lighten } from "@/game/colors";

/**
 * A glossy bubble. The highlight is part of the same radial gradient stack as the
 * body colour, so light reads as a reflection on the bubble rather than a white
 * sticker sitting on top of it.
 */
export default function Bubble({
  color,
  hidden = false,
  popping = false,
  hit = false,
  onClick,
  className,
  disabled = false,
  title,
  size,
  popDelay = 0,
}) {
  const base = hidden ? "#DDD6EC" : colorHex(color);
  const isLight = !hidden && LIGHT_COLORS.includes(color);
  const interactive = !!onClick && !disabled;

  const body = hidden
    ? `radial-gradient(circle at 32% 26%, ${lighten(base, 0.5)} 0%, ${lighten(base, 0.2)} 30%, ${base} 64%, ${darken(base, 0.12)} 100%)`
    : `radial-gradient(circle at 32% 26%, ${lighten(base, 0.55)} 0%, ${lighten(base, 0.18)} 30%, ${base} 63%, ${darken(base, 0.26)} 100%)`;

  const specular = hidden
    ? "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.2) 9%, rgba(255,255,255,0) 26%)"
    : "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.42) 9%, rgba(255,255,255,0) 27%)";

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      title={title || (hidden ? "Hidden bubble" : COLOR_MAP[color]?.name)}
      onClick={interactive ? onClick : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        "relative shrink-0 rounded-full transition-transform duration-150",
        size ? "" : "aspect-square w-full",
        isLight && "ring-1 ring-inset ring-[#3B2A63]/15",
        hit && "bubble-hit z-10",
        popping && "bubble-pop",
        interactive && "cursor-pointer hover:scale-110 active:scale-95",
        className,
      )}
      style={{
        background: `${specular}, ${body}`,
        boxShadow: hidden
          ? "inset 0 1px 2px rgba(255,255,255,0.7), inset 0 -2px 4px rgba(90,60,130,0.18), 0 1px 2px rgba(60,30,90,0.12)"
          : `inset 0 1px 2px rgba(255,255,255,0.5), inset 0 -3px 6px ${darken(base, 0.32)}66, 0 2px 3px rgba(60,30,90,0.22)`,
        ...(size ? { width: size, height: size } : null),
        ...(popping && popDelay ? { animationDelay: `${popDelay}ms` } : null),
      }}
    />
  );
}
