export const PRESETS = {
  g1: { id: "g1", label: "GAME 1", bubbles: 20, columns: 3, variant: "green" },
  g2: { id: "g2", label: "GAME 2", bubbles: 50, columns: 5, variant: "yellow" },
  g3: { id: "g3", label: "GAME 3", bubbles: 100, columns: 7, variant: "pink" },
};

export const PRESET_LIST = [PRESETS.g1, PRESETS.g2, PRESETS.g3];

const NAME_KEY = "matrix.player.name";
const CONN_KEY = "matrix.conn.id";

/** One connection id per TAB, so a reload reclaims the same seat. */
export function connId() {
  if (typeof window === "undefined") return "server";
  let id = window.sessionStorage.getItem(CONN_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.sessionStorage.setItem(CONN_KEY, id);
  }
  return id;
}

export function readName() {
  if (typeof window === "undefined") return "PLAYER";
  return window.localStorage.getItem(NAME_KEY) || "";
}

export function writeName(name) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NAME_KEY, String(name || "").slice(0, 14));
}

export function playerName() {
  const stored = readName().trim();
  if (stored) return stored;
  const generated = `P${Math.floor(100 + Math.random() * 900)}`;
  writeName(generated);
  return generated;
}

export function shareLink(roomId) {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/room/${roomId}`;
}

/**
 * Tiny WebSocket wrapper with the same surface the game screens already use:
 * send(msg), subscribe(fn) -> { unsubscribe }, close().
 * Messages sent before the socket opens are queued.
 */
function openSocket(path) {
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  const base = import.meta.env.VITE_WS_URL || `${proto}://${window.location.host}`;
  const ws = new WebSocket(`${base}${path}?id=${encodeURIComponent(connId())}`);
  const listeners = new Set();
  const queue = [];
  let closed = false;

  ws.addEventListener("open", () => {
    while (queue.length) ws.send(queue.shift());
  });
  ws.addEventListener("message", (event) => {
    let msg;
    try {
      msg = JSON.parse(event.data);
    } catch {
      return;
    }
    listeners.forEach((fn) => fn(msg));
  });
  ws.addEventListener("close", (event) => {
    if (closed) return;
    const message = event.reason === "room full" ? "This room is full." : "Connection lost.";
    listeners.forEach((fn) => fn({ type: "error", message }));
  });

  return {
    send(msg) {
      const data = JSON.stringify(msg);
      if (ws.readyState === WebSocket.OPEN) ws.send(data);
      else queue.push(data);
    },
    subscribe(fn) {
      listeners.add(fn);
      return { unsubscribe: () => listeners.delete(fn) };
    },
    close() {
      closed = true;
      listeners.clear();
      try {
        ws.close();
      } catch {
        /* already closed */
      }
    },
  };
}

export function connectQueue(preset) {
  return openSocket(`/ws/queue/${preset}`);
}

export function connectMatch(roomId) {
  return openSocket(`/ws/room/${encodeURIComponent(roomId)}`);
}

async function postJson(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export const createPrivateRoom = (data) => postJson("/api/rooms", data);
export const joinPrivateRoom = (data) => postJson("/api/rooms/join", data);
