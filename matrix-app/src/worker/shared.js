/** Helpers shared by the Worker and its Durable Objects. */

export const PRESETS = {
  g1: { bubbles: 20, columns: 3 },
  g2: { bubbles: 50, columns: 5 },
  g3: { bubbles: 100, columns: 7 },
};

/** Codes avoid look-alike characters (0/O, 1/I) so they can be read aloud. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeCode(length = 5) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (let i = 0; i < length; i += 1) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export const cleanName = (raw, fallback = "PLAYER") =>
  String(raw || "").trim().slice(0, 14) || fallback;

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });

/** Sockets accepted with the Hibernation API carry their connection id as an attachment. */
export function acceptSocket(ctx, request) {
  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").slice(0, 64) || crypto.randomUUID();
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.serializeAttachment({ id });
  ctx.acceptWebSocket(server);
  return { id, client, server };
}

export const connIdOf = (ws) => ws.deserializeAttachment()?.id ?? null;

export const sendTo = (ws, msg) => {
  try {
    ws.send(JSON.stringify(msg));
  } catch {
    /* socket already closed */
  }
};

export function parseMessage(raw) {
  if (typeof raw !== "string") return null;
  try {
    const msg = JSON.parse(raw);
    return msg && typeof msg === "object" ? msg : null;
  } catch {
    return null;
  }
}
