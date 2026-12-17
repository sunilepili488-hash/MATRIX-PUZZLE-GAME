# MATRIX — hidden-information bubble strategy game

React 19 + TanStack Start, running on **Cloudflare Workers**. Online multiplayer uses
**Durable Objects** (WebSockets) as the game server.

## Layout

- `src/server.js` — Worker entry. Routes `/ws/*` and `/api/*`, everything else goes to the web app.
- `src/worker/MatchRoom.js` — Durable Object: one online match / private room (authoritative game logic).
- `src/worker/QueueRoom.js` — Durable Object: matchmaking queue per preset (pairs 2 players).
- `src/worker/shared.js` — helpers (room codes, presets, socket helpers).
- `src/lib/online.js` — browser side: WebSocket client + `createPrivateRoom` / `joinPrivateRoom`.
- `wrangler.jsonc` — Worker config, Durable Object bindings and migration.

### Endpoints

| Path | What |
| --- | --- |
| `POST /api/rooms` | create a private room → `{ roomId, code }` |
| `POST /api/rooms/join` | `{ code }` → `{ roomId, code }` or `{ error }` |
| `GET /ws/queue/:preset` (WebSocket) | matchmaking, preset `g1` / `g2` / `g3` |
| `GET /ws/room/:roomId` (WebSocket) | live room / match |

## Run locally

```bash
npm install
npm run dev        # Vite + local workerd, Durable Objects included
```

## Deploy to Cloudflare

```bash
npx wrangler login     # one time
npm run deploy         # = vite build && wrangler deploy
```

The first deploy applies the `v1` Durable Object migration automatically
(SQLite-backed, works on the free plan). Your game is then live at
`https://matrix-game.<your-subdomain>.workers.dev`. Change `name` in `wrangler.jsonc` to rename it.

### Auto-deploy from GitHub

Cloudflare dashboard → Workers & Pages → Create → Import a repository. Build command
`npm run build`, deploy command `npx wrangler deploy`.

### Frontend and server on different hosts (optional)

By default the page and the WebSocket server share one origin. If you host the frontend
elsewhere, set `VITE_WS_URL=wss://your-worker.workers.dev` at build time and point `/api/*`
calls at the Worker as well.
