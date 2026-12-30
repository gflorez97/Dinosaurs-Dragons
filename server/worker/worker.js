/* Dinosaurs & Dragons — Cloudflare Workers + Durable Objects WebSocket Server Scaffold
 * Provides private room codes, global Dinosaurs-vs-Dragons matchmaking, reconnect tokens,
 * quick-emote relay, and turn-timer coordination. Pair with `?server=wss://<your-worker>` on the client.
 */

const DECK_SIZE = 20;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function sanitizeCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return json({ ok: true, service: 'dinosaurs-dragons-server' });
    }

    if (url.pathname.startsWith('/ws/room/')) {
      const code = sanitizeCode(url.pathname.split('/').pop());
      if (code.length < 3) return json({ ok: false, error: 'Invalid room code' }, 400);
      const id = env.GAME_ROOMS.idFromName(code);
      return env.GAME_ROOMS.get(id).fetch(request);
    }

    if (url.pathname === '/ws/matchmake') {
      const id = env.MATCHMAKER.idFromName('global-queue');
      return env.MATCHMAKER.get(id).fetch(request);
    }

    return json({ ok: false, error: 'Not found' }, 404);
  }
};

export class GameRoomDO {
  constructor(state) {
    this.state = state;
    this.peers = new Map(); // playerId -> { ws, profile, role, token, connected }
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    let playerId = null;
    const send = (ws, obj) => {
      try { ws.send(JSON.stringify(obj)); } catch (_e) { /* closed */ }
    };

    server.addEventListener('message', (evt) => {
      let msg = null;
      try { msg = JSON.parse(evt.data); } catch (_e) { return; }
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'HELLO') {
        if (!msg.playerId || !['dinos', 'dragons'].includes(msg.faction)) {
          send(server, { type: 'ERROR', message: 'Invalid player profile.' });
          return;
        }
        if (!Array.isArray(msg.deckCards) || msg.deckCards.length !== DECK_SIZE) {
          send(server, { type: 'ERROR', message: `Deck must contain ${DECK_SIZE} cards.` });
          return;
        }
        playerId = String(msg.playerId);
        const existing = this.peers.get(playerId);

        // Reconnect support via matching token
        if (existing && msg.reconnectToken && existing.token === msg.reconnectToken) {
          existing.ws = server;
          existing.connected = true;
          send(server, { type: 'RECONNECTED', role: existing.role, token: existing.token });
          this.broadcastExcept(playerId, { type: 'PEER_RECONNECTED' });
          return;
        }

        // Prune abandoned disconnected peers older than 60s so rooms don't stay permanently locked
        const now = Date.now();
        for (const [id, entry] of this.peers.entries()) {
          if (!entry.connected && entry.disconnectedAt && now - entry.disconnectedAt > 60000) {
            this.peers.delete(id);
          }
        }

        // Enforce max 2 active players, always Dinosaurs vs Dragons
        const activePeers = Array.from(this.peers.values());
        if (activePeers.length >= 2) {
          send(server, { type: 'ERROR', reason: 'ROOM_FULL', message: 'Room already has 2 players.' });
          return;
        }
        const host = activePeers[0];
        if (host && host.profile.faction === msg.faction) {
          send(server, {
            type: 'ERROR',
            reason: 'SAME_FACTION',
            hostFaction: host.profile.faction,
            requiredFaction: host.profile.faction === 'dinos' ? 'dragons' : 'dinos'
          });
          return;
        }

        const role = host ? 'guest' : 'host';
        const token = crypto.randomUUID();
        const profile = {
          playerId,
          name: String(msg.name || 'Player').slice(0, 16),
          faction: msg.faction,
          deckName: String(msg.deckName || 'Deck').slice(0, 22),
          deckStyle: String(msg.deckStyle || 'Custom').slice(0, 12),
          deckCards: msg.deckCards.slice(),
          deckFoils: Array.isArray(msg.deckFoils) ? msg.deckFoils.slice(0, 40) : []
        };
        this.peers.set(playerId, { ws: server, profile, role, token, connected: true, disconnectedAt: null });
        send(server, { type: 'JOINED', role, token });

        if (host) {
          send(host.ws, { type: 'MATCH_READY', role: 'host', me: host.profile, opponent: profile });
          send(server, { type: 'MATCH_READY', role: 'guest', me: profile, opponent: host.profile });
        }
        return;
      }

      if (!playerId) return;
      if (msg.type === 'PING') {
        send(server, { type: 'PONG', ts: msg.ts });
        return;
      }
      if (msg.type === 'LEAVE') {
        this.peers.delete(playerId);
        this.broadcastExcept(playerId, { type: 'LEAVE', from: playerId });
        return;
      }
      // Relay match packets (STATE, ACTION, FX, EMOTE, REMATCH_REQ, END, ACK)
      this.broadcastExcept(playerId, { ...msg, from: playerId });
    });

    server.addEventListener('close', () => {
      if (!playerId) return;
      const entry = this.peers.get(playerId);
      if (entry && entry.ws === server) {
        entry.connected = false;
        entry.disconnectedAt = Date.now();
        this.broadcastExcept(playerId, { type: 'PEER_DISCONNECTED' });
      }
    });

    return new Response(null, { status: 101, webSocket: client });
  }

  broadcastExcept(senderId, payload) {
    const raw = JSON.stringify(payload);
    for (const [id, entry] of this.peers.entries()) {
      if (id === senderId || !entry.connected) continue;
      try { entry.ws.send(raw); } catch (_e) { /* closed */ }
    }
  }
}

export class MatchmakerDO {
  constructor() {
    this.queues = { dinos: [], dragons: [] };
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    let entry = null;

    const removeSelf = () => {
      if (!entry) return;
      this.queues[entry.faction] = this.queues[entry.faction].filter((x) => x !== entry);
      entry = null;
    };

    server.addEventListener('message', (evt) => {
      let msg = null;
      try { msg = JSON.parse(evt.data); } catch (_e) { return; }
      if (msg.type !== 'QUEUE' || !['dinos', 'dragons'].includes(msg.faction)) return;
      removeSelf();
      const oppFac = msg.faction === 'dinos' ? 'dragons' : 'dinos';
      let opp = null;
      while (this.queues[oppFac].length) {
        const candidate = this.queues[oppFac].shift();
        if (candidate && candidate.ws && candidate.ws.readyState === 1) {
          opp = candidate;
          break;
        }
      }
      if (opp) {
        const roomCode = `CF${crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase()}`;
        opp.ws.send(JSON.stringify({ type: 'MATCHED', roomCode, role: 'host' }));
        server.send(JSON.stringify({ type: 'MATCHED', roomCode, role: 'guest' }));
      } else {
        entry = { ws: server, faction: msg.faction };
        this.queues[msg.faction].push(entry);
        server.send(JSON.stringify({ type: 'QUEUED', faction: msg.faction }));
      }
    });

    server.addEventListener('close', removeSelf);
    return new Response(null, { status: 101, webSocket: client });
  }
}
