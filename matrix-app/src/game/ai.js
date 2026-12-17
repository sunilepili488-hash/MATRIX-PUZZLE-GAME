import { COLOR_IDS, randomColorId } from "./colors";

/**
 * Robot strategy. Receives ONLY public state (counts, columns lengths, public
 * attack history) — never an opponent's colours or arrangement.
 */
export function chooseRobotAction(publicState, robotId) {
  const me = publicState.players.find((p) => p.id === robotId);
  const opponents = publicState.players.filter((p) => p.alive && p.id !== robotId);
  if (!opponents.length) return null;

  // Singular targeting locks the robot to its assigned opponent.
  const assigned =
    publicState.targeting === "singular" ? opponents.filter((o) => o.id === me?.targetId) : [];
  const legal = assigned.length ? assigned : opponents;

  // Prefer finishing off the weakest rival, but stay unpredictable.
  const byTotal = [...legal].sort((a, b) => a.total - b.total);
  const target =
    Math.random() < 0.72
      ? byTotal[0]
      : byTotal[Math.floor(Math.random() * byTotal.length)];

  if (publicState.mode === "snake") {
    return {
      targetId: target.id,
      type: "normal",
      columnIndex: null,
      color: pickColor(me, target, "snake"),
    };
  }

  const open = (target.columns || [])
    .map((n, i) => ({ n, i }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);

  if (!open.length) {
    return { targetId: target.id, type: "normal", columnIndex: 0, color: randomColorId() };
  }

  const column = Math.random() < 0.68 ? open[0] : open[Math.floor(Math.random() * open.length)];

  const riskChance = column.n <= 2 ? 0.34 : column.n <= 4 ? 0.12 : 0.05;
  if (Math.random() < riskChance) {
    return {
      targetId: target.id,
      type: "risk",
      columnIndex: column.i,
      color: randomColorId(),
      position: 1 + Math.floor(Math.random() * column.n),
    };
  }

  return {
    targetId: target.id,
    type: "normal",
    columnIndex: column.i,
    color: pickColor(me, target, String(column.i)),
  };
}

function pickColor(me, target, columnKey) {
  const missed = me?.memory?.[target.id]?.misses?.[columnKey] || [];
  const fresh = COLOR_IDS.filter((c) => !missed.includes(c));
  const pool = fresh.length ? fresh : COLOR_IDS;
  return pool[Math.floor(Math.random() * pool.length)];
}
