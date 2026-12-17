// Cloudflare Worker entry.
//  - /ws/queue/:preset  -> QueueRoom Durable Object (matchmaking)
//  - /ws/room/:roomId   -> MatchRoom Durable Object (one match / private room)
//  - /api/rooms*        -> create / join private rooms
//  - everything else    -> the TanStack Start app (pages + static assets)
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { PRESETS, cleanName, json, makeCode } from "./worker/shared.js";

export { MatchRoom } from "./worker/MatchRoom.js";
export { QueueRoom } from "./worker/QueueRoom.js";

const startHandler = createStartHandler(defaultStreamHandler);

const ROOM_ID = /^[A-Za-z0-9-]{3,64}$/;

const matchRoom = (env, roomId) => env.MATCH_ROOM.get(env.MATCH_ROOM.idFromName(roomId));

async function readBody(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}

async function createRoom(request, env) {
  const body = await readBody(request);
  const preset = PRESETS[body.preset] ? body.preset : "g2";
  const hostName = cleanName(body.name);

  // The room code doubles as the room id, so retry until we hit a free one.
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = makeCode();
    const result = await matchRoom(env, code).seed({
      kind: "private",
      code,
      preset,
      roomId: code,
      players: [{ name: hostName }],
    });
    if (!result.existing) return json({ roomId: code, code });
  }
  return json({ error: "Could not create a room. Try again." }, 503);
}

async function joinRoom(request, env) {
  const body = await readBody(request);
  const code = String(body.code || "").trim().toUpperCase();
  if (!ROOM_ID.test(code)) return json({ error: "No open room with that code." });

  const info = await matchRoom(env, code).info();
  if (!info.exists) return json({ error: "No open room with that code." });
  return json({ roomId: code, code });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/ws/")) {
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("Expected WebSocket", { status: 426 });
      }
      const [, , kind, id] = pathname.split("/");

      if (kind === "queue" && PRESETS[id]) {
        return env.QUEUE_ROOM.get(env.QUEUE_ROOM.idFromName(`queue-${id}`)).fetch(request);
      }
      if (kind === "room" && id && ROOM_ID.test(id)) return matchRoom(env, id).fetch(request);
      return new Response("Not found", { status: 404 });
    }

    if (pathname === "/api/rooms" && request.method === "POST") return createRoom(request, env);
    if (pathname === "/api/rooms/join" && request.method === "POST") return joinRoom(request, env);
    if (pathname === "/api/health") return json({ ok: true });

    return startHandler(request);
  },
};
