# Dinosaurs & Dragons — Dedicated Multiplayer Worker (Optional)

By default, **Dinosaurs & Dragons** uses free public MQTT-over-WSS relays so GitHub Pages works out-of-the-box with zero backend setup.

When you're ready for private rooms, persistent matchmaking queues, and reconnect tokens on your own Cloudflare account:

## Deploy

```bash
cd server/worker
npx wrangler deploy
```

Note the deployed URL, e.g.:
`https://dinosaurs-dragons-server.<your-subdomain>.workers.dev`

## Connect the Frontend

Open the game with the query parameter:

```
https://gflorez97.github.io/Dinosaurs-Dragons/?server=wss://dinosaurs-dragons-server.<your-subdomain>.workers.dev
```

Or set `window.DD_SERVER_URL = "wss://..."` before `js/multiplayer.js` loads.
When no server URL is configured, `js/multiplayer.js` seamlessly falls back to the public MQTT WSS relays.

## Endpoints

- `GET /health` — health check JSON
- `WS /ws/room/:code` — Durable Object room (enforces max 2 players, Dinosaurs vs Dragons, reconnect token, quick emotes & reliable packet relay)
- `WS /ws/matchmake` — Global Dinosaurs-vs-Dragons FIFO matchmaking queue
