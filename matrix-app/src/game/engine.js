import { COLOR_IDS } from "./colors";

export const BUBBLE_LIMITS = [10, 20, 30, 50, 100, 200, 500];
export const COLUMN_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * Normal attack resolution.
 * A column is stored top -> bottom. The search starts at the BOTTOM and walks up
 * until the first bubble of the chosen colour is found. Everything from that
 * bubble to the bottom is destroyed, plus every directly adjacent bubble above
 * it that shares the same colour.
 */
export function resolveNormalAttack(column, colorId) {
  for (let i = column.length - 1; i >= 0; i -= 1) {
    if (column[i] === colorId) {
      let start = i;
      while (start > 0 && column[start - 1] === colorId) start -= 1;
      const indices = [];
      for (let k = start; k < column.length; k += 1) indices.push(k);
      return { hit: i, start, indices, remaining: column.slice(0, start) };
    }
  }
  return null;
}

/** Risk attack: exact colour at an exact position counted from the top clears the column. */
export function resolveRiskAttack(column, colorId, position) {
  const pos = Number(position);
  if (!Number.isInteger(pos) || pos < 1 || pos > column.length) return false;
  return column[pos - 1] === colorId;
}

export function playerTotal(player) {
  if (player.columns) return player.columns.reduce((sum, c) => sum + c.length, 0);
  return player.sequence ? player.sequence.length : 0;
}

export function playerColumns(player) {
  return player.columns ? player.columns.map((c) => c.length) : [];
}

export function currentPlayer(match) {
  return match?.players?.[match.turnIndex] ?? null;
}

export function alivePlayers(match) {
  return match ? match.players.filter((p) => p.alive) : [];
}

/**
 * SINGULAR targeting: every living player is assigned exactly one opponent in a
 * closed circle (A → B → C → D → A). Re-run whenever the living set changes.
 */
export function assignSingularTargets(players) {
  const alive = players.filter((p) => p.alive);
  return players.map((p) => {
    if (!p.alive || alive.length < 2) return { ...p, targetId: null };
    const i = alive.findIndex((a) => a.id === p.id);
    return { ...p, targetId: alive[(i + 1) % alive.length].id };
  });
}

function nextAliveIndex(players, fromIndex) {
  for (let step = 1; step <= players.length; step += 1) {
    const idx = (fromIndex + step) % players.length;
    if (players[idx].alive) return idx;
  }
  return fromIndex;
}

export function buildPublicState(match) {
  return {
    mode: match.mode,
    targeting: match.targeting || "random",
    players: match.players.map((p) => ({
      id: p.id,
      name: p.name,
      alive: p.alive,
      total: playerTotal(p),
      columns: p.columns ? p.columns.map((c) => c.length) : null,
      memory: p.memory || {},
      targetId: p.targetId ?? null,
    })),
  };
}

/**
 * Applies one attack to a match and returns a brand new match object.
 * Pure: never mutates the incoming match.
 */
export function performAttack(match, action) {
  if (!match || match.status !== "playing") return { ok: false, error: "This match is over." };

  const attacker = match.players[match.turnIndex];
  if (!attacker || attacker.id !== action.attackerId) {
    return { ok: false, error: "It is not your turn." };
  }

  const targetIndex = match.players.findIndex((p) => p.id === action.targetId);
  const target = match.players[targetIndex];
  if (!target) return { ok: false, error: "Pick an opponent." };
  if (target.id === attacker.id) return { ok: false, error: "You cannot attack yourself." };
  if (!target.alive) return { ok: false, error: "That player is already out." };
  if (match.targeting === "singular" && attacker.targetId && attacker.targetId !== target.id) {
    const forced = match.players.find((p) => p.id === attacker.targetId);
    return {
      ok: false,
      error: `Singular targeting: you must attack ${forced?.name ?? "your assigned target"}.`,
    };
  }
  if (!COLOR_IDS.includes(action.color)) return { ok: false, error: "Pick a colour." };

  const players = match.players.map((p) => ({ ...p }));
  const victim = players[targetIndex];
  let result;

  if (match.mode === "stair") {
    const ci = action.columnIndex;
    if (ci === null || ci === undefined) return { ok: false, error: "Pick a column." };
    if (!victim.columns?.[ci]) return { ok: false, error: "That column does not exist." };
    const column = victim.columns[ci];
    if (!column.length) return { ok: false, error: "That column is empty." };

    if (action.type === "risk") {
      const pos = Number(action.position);
      if (!Number.isInteger(pos) || pos < 1 || pos > column.length) {
        return { ok: false, error: "Position is out of range." };
      }
      if (resolveRiskAttack(column, action.color, pos)) {
        victim.columns = victim.columns.map((c, i) => (i === ci ? [] : c));
        result = {
          success: true,
          type: "risk",
          indices: column.map((_, i) => i),
          removed: column.length,
          hitIndex: pos - 1,
          columnIndex: ci,
        };
      } else {
        result = { success: false, type: "risk", indices: [], removed: 0, hitIndex: null, columnIndex: ci };
      }
    } else {
      const res = resolveNormalAttack(column, action.color);
      if (res) {
        victim.columns = victim.columns.map((c, i) => (i === ci ? res.remaining : c));
        result = {
          success: true,
          type: "normal",
          indices: res.indices,
          removed: res.indices.length,
          hitIndex: res.hit,
          columnIndex: ci,
        };
      } else {
        result = { success: false, type: "normal", indices: [], removed: 0, hitIndex: null, columnIndex: ci };
      }
    }
  } else {
    const res = resolveNormalAttack(victim.sequence, action.color);
    if (res) {
      victim.sequence = res.remaining;
      result = {
        success: true,
        type: "normal",
        indices: res.indices,
        removed: res.indices.length,
        hitIndex: res.hit,
        columnIndex: null,
      };
    } else {
      result = { success: false, type: "normal", indices: [], removed: 0, hitIndex: null, columnIndex: null };
    }
  }

  if (playerTotal(victim) === 0) victim.alive = false;

  // Keep the circle valid: an elimination must never leave a survivor without a target.
  if (match.targeting === "singular") {
    assignSingularTargets(players).forEach((p, i) => {
      players[i] = p;
    });
  }

  if (!result.success) {
    const memory = { ...(attacker.memory || {}) };
    const key = target.id;
    const prev = memory[key] || { misses: {} };
    const colKey = String(action.columnIndex ?? "snake");
    const missed = new Set(prev.misses[colKey] || []);
    missed.add(action.color);
    memory[key] = { misses: { ...prev.misses, [colKey]: Array.from(missed) } };
    players[match.turnIndex] = { ...players[match.turnIndex], memory };
  }

  const logEntry = {
    attackerId: attacker.id,
    attackerName: attacker.name,
    targetId: target.id,
    targetName: target.name,
    type: result.type,
    success: result.success,
    removed: result.removed,
    color: action.color,
    columnIndex: result.columnIndex,
    position: action.position ?? null,
    at: Date.now(),
  };

  const aliveCount = players.filter((p) => p.alive).length;
  let status = match.status;
  let winnerId = null;
  if (aliveCount <= 1) {
    status = "finished";
    winnerId = players.find((p) => p.alive)?.id ?? null;
  }

  return {
    ok: true,
    result: { ...result, targetId: target.id, color: action.color, position: action.position ?? null },
    match: {
      ...match,
      players,
      log: [...match.log, logEntry],
      turnIndex: status === "finished" ? match.turnIndex : nextAliveIndex(players, match.turnIndex),
      status,
      winnerId,
    },
  };
}

export function matchSummary(match) {
  const ranked = [...match.players]
    .map((p) => ({
      id: p.id,
      name: p.name,
      isRobot: p.isRobot,
      alive: p.alive,
      total: playerTotal(p),
      hits: match.log.filter((l) => l.attackerId === p.id && l.success && l.type === "normal").length,
      misses: match.log.filter((l) => l.attackerId === p.id && !l.success).length,
      riskWins: match.log.filter((l) => l.attackerId === p.id && l.type === "risk" && l.success).length,
      riskFails: match.log.filter((l) => l.attackerId === p.id && l.type === "risk" && !l.success).length,
    }))
    .sort((a, b) => {
      if (a.id === match.winnerId) return -1;
      if (b.id === match.winnerId) return 1;
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      return b.total - a.total;
    });
  return ranked;
}
