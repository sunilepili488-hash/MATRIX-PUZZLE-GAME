/**
 * Per-device matrix display settings. Three independent profiles, chosen from the
 * real viewport size (never user-agent sniffing) so a phone in landscape and a
 * laptop never share values.
 */
export const VISUAL_KEY = "matrix.visual.settings.v1";

export const VISUAL_PROFILES = [
  { id: "mobile", label: "MOBILE SETTINGS", hint: "Phones — portrait and landscape" },
  { id: "tablet", label: "TABLET SETTINGS", hint: "Tablets and small windows" },
  { id: "desktop", label: "LAPTOP / DESKTOP SETTINGS", hint: "Laptops and large screens" },
];

export const VISUAL_DEFAULTS = {
  mobile: { bubbleSize: 20, padX: 4, gap: 3 },
  tablet: { bubbleSize: 28, padX: 8, gap: 4 },
  desktop: { bubbleSize: 36, padX: 10, gap: 4 },
};

export const VISUAL_RANGES = {
  bubbleSize: { min: 4, max: 40, step: 1, label: "BUBBLE SIZE", suffix: "px" },
  padX: { min: 0, max: 24, step: 1, label: "CARD LEFT / RIGHT SPACING", suffix: "px" },
  gap: { min: 0, max: 10, step: 1, label: "BUBBLE GAP", suffix: "px" },
};

export const VISUAL_KEYS = Object.keys(VISUAL_RANGES);

/** Which profile the current viewport belongs to. */
export function detectProfile() {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  const short = Math.min(window.innerWidth, window.innerHeight);
  if (w >= 1200) return "desktop";
  if (short < 620) return "mobile";
  if (short < 820) return "tablet";
  return "desktop";
}

function clampNum(value, range, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(range.max, Math.max(range.min, Math.round(n)));
}

function normalize(raw) {
  const out = {};
  VISUAL_PROFILES.forEach(({ id }) => {
    const base = VISUAL_DEFAULTS[id];
    const src = raw && raw[id] ? raw[id] : {};
    out[id] = {};
    VISUAL_KEYS.forEach((key) => {
      out[id][key] = clampNum(src[key], VISUAL_RANGES[key], base[key]);
    });
  });
  return out;
}

const clone = (value) => JSON.parse(JSON.stringify(value));

let cache = null;
const listeners = new Set();

export function getVisualSettings() {
  if (cache) return cache;
  let raw = null;
  try {
    if (typeof window !== "undefined") {
      raw = JSON.parse(window.localStorage.getItem(VISUAL_KEY) || "null");
    }
  } catch {
    raw = null;
  }
  cache = normalize(raw);
  return cache;
}

export function saveVisualSettings(next) {
  cache = normalize(next);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VISUAL_KEY, JSON.stringify(cache));
    }
  } catch {
    /* storage unavailable — settings stay in memory for this session */
  }
  listeners.forEach((fn) => fn(cache));
  return cache;
}

export function updateVisualSetting(profile, key, value) {
  const next = clone(getVisualSettings());
  next[profile][key] = value;
  return saveVisualSettings(next);
}

export function resetVisualSettings() {
  return saveVisualSettings(VISUAL_DEFAULTS);
}

export function subscribeVisual(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
