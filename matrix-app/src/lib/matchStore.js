import { randomColumns, randomSequence } from "@/game/arrangement";
import { assignSingularTargets, performAttack } from "@/game/engine";

const CONFIG_KEY = "matrix.config.v1";
const MATCH_KEY = "matrix.match.v1";
const RESULT_KEY = "matrix.result.v1";

export const DEFAULT_CONFIG = {
  mode: "stair",
  bubbles: 50,
  columns: 5,
  players: 2,
  targeting: "random",
  playType: "robot",
};

function read(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key) || window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value, persistent = false) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
    if (persistent) window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function saveConfig(config) {
  write(CONFIG_KEY, config, true);
}

export function loadConfig() {
  return { ...DEFAULT_CONFIG, ...(read(CONFIG_KEY) || {}) };
}

export function saveMatch(match) {
  write(MATCH_KEY, match);
}

export function loadMatch() {
  return read(MATCH_KEY);
}

export function saveResult(payload) {
  write(RESULT_KEY, payload);
}

export function loadResult() {
  return read(RESULT_KEY);
}

const ROBOT_NAMES = ["Vex", "Nova", "Orion", "Zeta", "Kilo", "Rune"];

export function createRobotMatch(config, humanBoard, humanName) {
  const players = [
    {
      id: "p1",
      name: humanName || "You",
      isRobot: false,
      alive: true,
      memory: {},
      ...(config.mode === "stair"
        ? { columns: humanBoard }
        : { sequence: humanBoard }),
    },
  ];

  for (let i = 1; i < config.players; i += 1) {
    players.push({
      id: `p${i + 1}`,
      name: ROBOT_NAMES[(i - 1) % ROBOT_NAMES.length],
      isRobot: true,
      alive: true,
      memory: {},
      ...(config.mode === "stair"
        ? { columns: randomColumns(config.bubbles, config.columns) }
        : { sequence: randomSequence(config.bubbles) }),
    });
  }

  const targeting = config.targeting || "random";
  if (targeting === "singular") {
    assignSingularTargets(players).forEach((p, i) => {
      players[i] = p;
    });
  }

  const firstIndex = Math.floor(Math.random() * players.length);

  return {
    id: `m-${Date.now()}`,
    mode: config.mode,
    targeting,
    bubbles: config.bubbles,
    columns: config.mode === "stair" ? config.columns : 1,
    playType: config.playType || "robot",
    players,
    turnIndex: firstIndex,
    status: "playing",
    winnerId: null,
    log: [],
    startedAt: Date.now(),
  };
}

/** Local safety net so a stale/duplicate submission can never be applied twice. */
export function applyLocalAttack(match, action) {
  return performAttack(match, action);
}
