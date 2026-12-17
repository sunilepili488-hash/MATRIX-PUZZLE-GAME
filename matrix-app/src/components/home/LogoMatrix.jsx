const RING = (w) =>
[
`${w}px 0 0 #fff`,
`-${w}px 0 0 #fff`,
`0 ${w}px 0 #fff`,
`0 -${w}px 0 #fff`,
`${w}px ${w}px 0 #fff`,
`-${w}px ${w}px 0 #fff`,
`${w}px -${w}px 0 #fff`,
`-${w}px -${w}px 0 #fff`].
join(", ");

/** One colour per letter, each tilted and lifted a little so the word feels hand-placed. */
const LETTERS = [
{ ch: "M", color: "#F2549B", deep: "#B81E63", r: -7, y: 3 },
{ ch: "A", color: "#8B5CF6", deep: "#5E34C4", r: 5, y: -2 },
{ ch: "T", color: "#4B7BF5", deep: "#2A4EB0", r: -4, y: 4 },
{ ch: "R", color: "#3FC79A", deep: "#1C8E6B", r: 6, y: 0 },
{ ch: "I", color: "#F59E0B", deep: "#B87300", r: -5, y: 3 },
{ ch: "X", color: "#D946EF", deep: "#9C1FB0", r: 7, y: -1 }];


export default function LogoMatrix({ compact = false }) {
  const size = compact ? "clamp(1.6rem, 7vw, 2.3rem)" : "clamp(2.6rem, 11.5vw, 5.8rem)";
  const ring = compact ? 2 : 4;
  const depth = compact ? 3 : 6;

  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute -left-5 top-0 h-3.5 w-3.5 rounded-full bg-[#F2549B] opacity-70 animate-floaty sm:-left-9 sm:h-5 sm:w-5" />
      
      <div
        aria-hidden="true"
        className="absolute -right-4 bottom-1 h-3 w-3 rounded-full bg-[#4B7BF5] opacity-70 animate-floaty sm:-right-8 sm:h-5 sm:w-5"
        style={{ animationDelay: "1.4s" }} />
      
      <div
        aria-hidden="true"
        className="absolute -right-1 -top-2 h-2 w-2 rounded-full bg-[#FFD84D] animate-floaty sm:h-4 sm:w-4"
        style={{ animationDelay: "2.6s" }} />
      

      <h1
        className="flex select-none items-baseline justify-center font-display leading-[0.92] tracking-[0.01em]"
        style={{ fontSize: size }}>
        
        {LETTERS.map((letter, i) =>
        <span
          key={letter.ch}
          className="inline-block"
          style={{ animation: `letterDrop 620ms cubic-bezier(0.18, 1.5, 0.4, 1) ${i * 75}ms both` }}>
          
            <span
            className="inline-block [font-family:'Bungee',_system-ui]"
            style={{
              color: letter.color,
              transform: `rotate(${letter.r}deg) translateY(${letter.y}px)`,
              textShadow: `${RING(ring)}, 0 ${depth}px 0 ${letter.deep}, 0 ${depth + 4}px 10px rgba(74, 44, 110, 0.35)`
            }}>
            
              {letter.ch}
            </span>
          </span>
        )}
      </h1>
    </div>);

}
