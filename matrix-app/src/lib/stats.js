const KEY = "matrix.stats.v1";
const DEFAULTS = { matches: 0, wins: 0, streak: 0, best: 0 };

export function readStats() {
  if (typeof window === "undefined") return { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function recordResult(won) {
  const s = readStats();
  const streak = won ? s.streak + 1 : 0;
  const next = {
    matches: s.matches + 1,
    wins: s.wins + (won ? 1 : 0),
    streak,
    best: Math.max(s.best, streak),
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function resetStats() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
