import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Rich gradients with a solid bottom bevel — the button reads as a physical key. */
const VARIANTS = {
  pink: "bg-gradient-to-b from-[#FF7CB6] to-[#E22C7D] text-white shadow-[0_5px_0_#B21C61,0_14px_22px_-12px_rgba(60,30,90,0.7)] active:shadow-[0_1px_0_#B21C61,0_6px_10px_-8px_rgba(60,30,90,0.7)]",
  blue: "bg-gradient-to-b from-[#7FA5FF] to-[#3D6BE6] text-white shadow-[0_5px_0_#2A4EB0,0_14px_22px_-12px_rgba(60,30,90,0.7)] active:shadow-[0_1px_0_#2A4EB0,0_6px_10px_-8px_rgba(60,30,90,0.7)]",
  green:
  "bg-gradient-to-b from-[#6FE3BA] to-[#1FA87C] text-white shadow-[0_5px_0_#157C5A,0_14px_22px_-12px_rgba(60,30,90,0.7)] active:shadow-[0_1px_0_#157C5A,0_6px_10px_-8px_rgba(60,30,90,0.7)]",
  purple:
  "bg-gradient-to-b from-[#AE8BFF] to-[#7C4DF0] text-white shadow-[0_5px_0_#5E34C4,0_14px_22px_-12px_rgba(60,30,90,0.7)] active:shadow-[0_1px_0_#5E34C4,0_6px_10px_-8px_rgba(60,30,90,0.7)]",
  yellow:
  "bg-gradient-to-b from-[#FFE785] to-[#FFC61E] text-[#4B3A6B] shadow-[0_5px_0_#D19A00,0_14px_22px_-12px_rgba(60,30,90,0.7)] active:shadow-[0_1px_0_#D19A00,0_6px_10px_-8px_rgba(60,30,90,0.7)]",
  white:
  "bg-gradient-to-b from-white to-[#EFEAF9] text-[#4B3A6B] shadow-[0_5px_0_#D5CAE8,0_14px_22px_-14px_rgba(60,30,90,0.6)] active:shadow-[0_1px_0_#D5CAE8,0_6px_10px_-8px_rgba(60,30,90,0.5)]",
  soft: "bg-gradient-to-b from-[#F7F6FA] to-[#E6E4EF] text-[#4B3A6B] shadow-[0_5px_0_#CBC7DA,0_14px_22px_-14px_rgba(60,30,90,0.55)] active:shadow-[0_1px_0_#CBC7DA,0_6px_10px_-8px_rgba(60,30,90,0.45)]",
  ghost:
  "bg-gradient-to-b from-white/90 to-[#F3EEFB] text-[#3B2A63] shadow-[0_5px_0_#D8CFEA,0_14px_22px_-14px_rgba(60,30,90,0.5)] active:shadow-[0_1px_0_#D8CFEA]"
};

const SIZES = {
  sm: "h-10 px-4 text-sm rounded-xl",
  md: "h-12 px-5 text-base rounded-2xl",
  lg: "h-[60px] px-6 text-xl rounded-2xl"
};

export default function GameButton({
  variant = "pink",
  size = "lg",
  icon: Icon,
  children,
  className,
  to,
  href,
  ...props
}) {
  const classes = cn(
    "relative inline-flex w-full select-none items-center justify-center overflow-hidden font-display tracking-wide",
    "transition-[transform,box-shadow,filter] duration-100 hover:brightness-[1.04]",
    "active:translate-y-[4px] disabled:pointer-events-none disabled:opacity-40",
    VARIANTS[variant],
    SIZES[size],
    className
  );

  const inner =
  <>
      <span aria-hidden="true" className="btn-shine" />
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2.8} /> : null}
        <span className="truncate [font-family:'Lilita_One',_ui-sans-serif,_system-ui,_sans-serif]">{children}</span>
      </span>
    </>;


  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {inner}
      </Link>);

  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {inner}
      </a>);

  }
  return (
    <button type="button" className={classes} {...props}>
      {inner}
    </button>);

}
