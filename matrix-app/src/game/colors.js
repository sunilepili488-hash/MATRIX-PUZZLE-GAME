export const COLORS = [
  { id: "red", name: "Red", hex: "#EF4444", short: "RD" },
  { id: "blue", name: "Blue", hex: "#3B82F6", short: "BL" },
  { id: "green", name: "Green", hex: "#22C55E", short: "GR" },
  { id: "yellow", name: "Yellow", hex: "#FACC15", short: "YL" },
  { id: "purple", name: "Purple", hex: "#A855F7", short: "PU" },
  { id: "orange", name: "Orange", hex: "#FB923C", short: "OR" },
  { id: "pink", name: "Pink", hex: "#F472B6", short: "PK" },
  { id: "cyan", name: "Cyan", hex: "#22D3EE", short: "CY" },
  { id: "brown", name: "Brown", hex: "#92400E", short: "BR" },
  { id: "white", name: "White", hex: "#F8FAFC", short: "WH" },
  { id: "grey", name: "Grey", hex: "#94A3B8", short: "GY" },
  { id: "magenta", name: "Magenta", hex: "#DB2777", short: "MG" },
  { id: "lime", name: "Lime", hex: "#A3E635", short: "LM" },
  { id: "teal", name: "Teal", hex: "#14B8A6", short: "TE" },
];

export const COLOR_IDS = COLORS.map((c) => c.id);

export const COLOR_MAP = COLORS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

/** Colours that need a ring to stay visible on a pale surface. */
export const LIGHT_COLORS = ["white", "yellow", "lime", "cyan", "pink", "grey"];

export function colorHex(id) {
  return COLOR_MAP[id]?.hex ?? "#E3DDF2";
}

export function colorName(id) {
  return COLOR_MAP[id]?.name ?? "Hidden";
}

export function randomColorId() {
  return COLOR_IDS[Math.floor(Math.random() * COLOR_IDS.length)];
}

function toRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Mix a hex colour towards another hex colour (t = 0..1). Used for bubble shading. */
export function mix(hex, target, t) {
  const a = toRgb(hex);
  const b = toRgb(target);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function lighten(hex, t) {
  return mix(hex, "#ffffff", t);
}

export function darken(hex, t) {
  return mix(hex, "#2a1140", t);
}
