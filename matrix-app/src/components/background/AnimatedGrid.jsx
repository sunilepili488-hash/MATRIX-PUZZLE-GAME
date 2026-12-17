/**
 * Soft animated backdrop used behind every screen: a pale grid with a few drifting
 * coloured bubbles. Purely decorative and pointer-transparent.
 * `veil` adds a light wash on top so foreground panels read more clearly.
 */
const DOTS = [
  { x: "8%", y: "14%", s: 54, c: "var(--matrix-pink)", d: "0s" },
  { x: "82%", y: "10%", s: 38, c: "var(--matrix-blue)", d: "1.2s" },
  { x: "70%", y: "42%", s: 64, c: "var(--matrix-purple)", d: "2.4s" },
  { x: "14%", y: "58%", s: 46, c: "var(--matrix-green)", d: "0.6s" },
  { x: "46%", y: "78%", s: 58, c: "var(--matrix-yellow)", d: "1.8s" },
  { x: "90%", y: "82%", s: 40, c: "var(--matrix-pink)", d: "3s" },
];

export default function AnimatedGrid({ veil = false }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0 overflow-hidden bg-[#F3EFE6]">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,92,246,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.10) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      {DOTS.map((dot, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: dot.x,
            top: dot.y,
            width: dot.s,
            height: dot.s,
            background: dot.c,
            opacity: 0.35,
            animation: `drift ${9 + i}s ease-in-out ${dot.d} infinite`,
          }}
        />
      ))}
      {veil ? <div className="absolute inset-0 bg-white/50" /> : null}
    </div>
  );
}
