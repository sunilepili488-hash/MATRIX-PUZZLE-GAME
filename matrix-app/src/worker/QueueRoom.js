import { DurableObject } from "cloudflare:workers";
import { acceptSocket, cleanName, connIdOf, parseMessage, sendTo } from "./shared.js";

/** One matchmaking queue per preset. Pairs exactly two real players, never a robot. */

const PRESET_IDS = ["g1", "g2", "g3"];

export class QueueRoom extends DurableObject {
  waiting = [];

  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const saved = await ctx.storage.get("waiting");
      if (Array.isArray(saved)) this.waiting = saved;
      this.dropDisconnected();
    });
  }

  sockets() {
    return this.ctx.getWebSockets();
  }

  dropDisconnected() {
    const live = new Set(this.sockets().map(connIdOf));
    this.waiting = this.waiting.filter((w) => live.has(w.connId));
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const { client, server } = acceptSocket(this.ctx, request);
    sendTo(server, { type: "queue", waiting: this.waiting.length });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    const msg = parseMessage(raw);
    if (!msg) return;
    const connId = connIdOf(ws);

    if (msg.type === "join") {
      if (!PRESET_IDS.includes(msg.preset)) {
        sendTo(ws, { type: "error", message: "Unknown game preset." });
        return;
      }
      this.dropDisconnected();
      if (!this.waiting.some((w) => w.connId === connId)) {
        this.waiting.push({
          connId,
          name: cleanName(msg.name),
          preset: msg.preset,
          at: Date.now(),
        });
      }
      await this.ctx.storage.put("waiting", this.waiting);
      sendTo(ws, { type: "searching", waiting: this.waiting.length });
      await this.tryPair();
      return;
    }

    if (msg.type === "leave") {
      this.waiting = this.waiting.filter((w) => w.connId !== connId);
      await this.ctx.storage.put("waiting", this.waiting);
      sendTo(ws, { type: "left" });
    }
  }

  async webSocketClose(ws) {
    await this.removeSocket(ws);
  }

  async webSocketError(ws) {
    await this.removeSocket(ws);
  }

  async removeSocket(ws) {
    const connId = connIdOf(ws);
    // A reload reuses the id: keep the entry if a newer socket still carries it.
    const stillLive = this.sockets().some((s) => s !== ws && connIdOf(s) === connId);
    if (!stillLive) {
      this.waiting = this.waiting.filter((w) => w.connId !== connId);
      await this.ctx.storage.put("waiting", this.waiting);
    }
  }

  async tryPair() {
    if (this.waiting.length < 2) return;

    const first = this.waiting[0];
    const second = this.waiting.find(
      (w, i) => i > 0 && w.preset === first.preset && w.connId !== first.connId,
    );
    if (!second) return;

    this.waiting = this.waiting.filter(
      (w) => w.connId !== first.connId && w.connId !== second.connId,
    );
    await this.ctx.storage.put("waiting", this.waiting);

    const roomId = crypto.randomUUID();
    const sockets = this.sockets();
    const socketOf = (id) => sockets.find((s) => connIdOf(s) === id);

    try {
      const room = this.env.MATCH_ROOM.get(this.env.MATCH_ROOM.idFromName(roomId));
      await room.seed({
        kind: "matchmaking",
        preset: first.preset,
        roomId,
        players: [{ name: first.name }, { name: second.name }],
      });
    } catch {
      for (const id of [first.connId, second.connId]) {
        const ws = socketOf(id);
        if (ws) sendTo(ws, { type: "error", message: "Could not create the match. Try again." });
      }
      return;
    }

    for (const [entry, seat] of [[first, 0], [second, 1]]) {
      const ws = socketOf(entry.connId);
      if (ws) sendTo(ws, { type: "matched", roomId, seat });
    }
  }
}
