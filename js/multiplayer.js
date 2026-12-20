/* Dinosaurs & Dragons — Online Multiplayer Transport (MQTT over Secure WebSockets)
 * Uses free public brokers (EMQX primary, HiveMQ fallback) so GitHub Pages works
 * directly in the browser across phones/desktops with zero backend setup.
 * Supports:
 *   1) Friend Rooms (create / join using a custom Room Code)
 *   2) Random Matchmaking (always pairs Dinosaurs vs Dragons)
 */
(function (global) {
  'use strict';

  const BROKERS = [
    { name: 'EMQX Relay', url: 'wss://broker.emqx.io:8084/mqtt' },
    { name: 'HiveMQ Relay', url: 'wss://broker.hivemq.com:8884/mqtt' }
  ];
  const TOPIC_NS = 'dd-gflorez97-v1';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  const NAME_KEY = 'dd_player_name_v1';

  let client = null;
  let brokerIdx = 0;
  let sessionMode = null; // 'host_wait' | 'guest_join' | 'matchmaking' | 'in_match'
  let roomCode = null;
  let role = null; // 'host' | 'guest'
  let myId = null;
  let peerId = null;
  let myProfile = null;
  let peerProfile = null;
  let lastPeerSeen = 0;
  let heartbeatTimer = null;
  let retryTimer = null;
  let offerTimer = null;
  let inviteTimeout = null;
  let declinedIds = new Set();
  let mmLocked = false;
  let activeHandlers = {};
  let subscribedTopics = new Set();

  function genToken(len) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
  }

  function sanitizeCode(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  }

  function sanitizePlayerName(raw, fallback) {
    const clean = String(raw || '').replace(/[<>"'`]/g, '').trim().slice(0, 16);
    return clean || fallback;
  }

  function getSavedName() {
    try {
      return global.localStorage ? (global.localStorage.getItem(NAME_KEY) || '') : '';
    } catch (_e) {
      return '';
    }
  }

  function saveName(name) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(NAME_KEY, sanitizePlayerName(name, ''));
      }
    } catch (_e) { /* ignore */ }
  }

  function emitStatus(text, kind) {
    if (typeof activeHandlers.onStatus === 'function') {
      activeHandlers.onStatus(text, kind || 'info');
    }
  }

  function clearTimers() {
    if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
    if (retryTimer) { clearInterval(retryTimer); retryTimer = null; }
    if (offerTimer) { clearInterval(offerTimer); offerTimer = null; }
    if (inviteTimeout) { clearTimeout(inviteTimeout); inviteTimeout = null; }
  }

  function safeUnsubscribe(topic) {
    if (client && client.connected && subscribedTopics.has(topic)) {
      try { client.unsubscribe(topic); } catch (_e) { /* ignore */ }
      subscribedTopics.delete(topic);
    }
  }

  function safeSubscribe(topic, cb) {
    if (!client) return;
    subscribedTopics.add(topic);
    client.subscribe(topic, { qos: 0 }, (err) => {
      if (typeof cb === 'function') cb(err);
    });
  }

  function publishJson(topic, payload) {
    if (!client || !client.connected) return false;
    try {
      client.publish(topic, JSON.stringify(payload), { qos: 0, retain: false });
      return true;
    } catch (_err) {
      return false;
    }
  }

  function roomTopic(code, dir) {
    return `${TOPIC_NS}/room/${code}/${dir}`;
  }

  function connectBroker(onReady) {
    if (!global.mqtt || typeof global.mqtt.connect !== 'function') {
      emitStatus('Online library failed to load. Check internet connection.', 'error');
      return;
    }
    if (client && client.connected) {
      onReady();
      return;
    }
    disconnectClientOnly();

    const tryConnect = (idx) => {
      if (idx >= BROKERS.length) {
        emitStatus('Could not reach online relay servers. Please try again.', 'error');
        if (typeof activeHandlers.onError === 'function') {
          activeHandlers.onError('Could not connect to relay servers.');
        }
        return;
      }
      brokerIdx = idx;
      const b = BROKERS[idx];
      emitStatus(`Connecting to ${b.name}…`, 'info');
      let settled = false;

      const c = global.mqtt.connect(b.url, {
        clientId: `dd_${genToken(10)}_${Date.now().toString(36).slice(-4)}`,
        clean: true,
        connectTimeout: 5500,
        reconnectPeriod: 0,
        keepalive: 30
      });
      client = c;

      const fallbackTimer = setTimeout(() => {
        if (settled || !sessionMode) return;
        settled = true;
        try { c.end(true); } catch (_e) { /* ignore */ }
        if (client === c) client = null;
        tryConnect(idx + 1);
      }, 6000);

      c.on('connect', () => {
        if (settled || !sessionMode) {
          try { c.end(true); } catch (_e) { /* ignore */ }
          return;
        }
        settled = true;
        clearTimeout(fallbackTimer);
        subscribedTopics.clear();
        onReady();
      });

      c.on('message', (topic, message) => {
        let data = null;
        try {
          data = JSON.parse(message.toString());
        } catch (_err) {
          return;
        }
        if (!data || typeof data !== 'object') return;
        handleIncomingMessage(topic, data);
      });

      c.on('error', () => {
        if (!settled && sessionMode) {
          settled = true;
          clearTimeout(fallbackTimer);
          try { c.end(true); } catch (_e) { /* ignore */ }
          if (client === c) client = null;
          tryConnect(idx + 1);
        }
      });

      c.on('close', () => {
        if (sessionMode === 'in_match' && client === c) {
          emitStatus('Connection to relay dropped.', 'error');
          if (typeof activeHandlers.onDisconnect === 'function') {
            activeHandlers.onDisconnect('Connection to online relay dropped.');
          }
          clearTimers();
          sessionMode = null;
        }
      });
    };

    tryConnect(brokerIdx);
  }

  function disconnectClientOnly() {
    clearTimers();
    subscribedTopics.clear();
    if (client) {
      try { client.end(true); } catch (_e) { /* ignore */ }
      client = null;
    }
  }

  function resetSession(sendLeave) {
    if (sendLeave && roomCode && role && client && client.connected) {
      const target = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
      publishJson(target, { type: 'LEAVE', from: myId });
    }
    clearTimers();
    sessionMode = null;
    roomCode = null;
    role = null;
    peerId = null;
    peerProfile = null;
    mmLocked = false;
    declinedIds = new Set();
    disconnectClientOnly();
  }

  function validateOpponentProfile(msg) {
    if (!msg || !msg.playerId || !msg.faction || !Array.isArray(msg.deckCards)) {
      return { ok: false, error: 'Malformed player profile.' };
    }
    const check = global.DDCollection.validateDeckPayload(msg.faction, msg.deckCards);
    if (!check.ok) return check;
    return {
      ok: true,
      profile: {
        playerId: String(msg.playerId),
        name: sanitizePlayerName(msg.name, msg.faction === 'dragons' ? 'Dragon Rival' : 'Dino Rival'),
        faction: msg.faction,
        deckName: String(msg.deckName || 'Custom Deck').slice(0, 22),
        deckStyle: String(msg.deckStyle || 'Custom').slice(0, 12),
        deckCards: msg.deckCards.slice()
      }
    };
  }

  function startHeartbeat() {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    lastPeerSeen = Date.now();
    heartbeatTimer = setInterval(() => {
      if (sessionMode !== 'in_match' || !roomCode || !role) return;
      const target = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
      publishJson(target, { type: 'PING', from: myId, ts: Date.now() });
      if (Date.now() - lastPeerSeen > 18000) {
        const cb = activeHandlers.onDisconnect;
        resetSession(false);
        if (typeof cb === 'function') cb('Opponent stopped responding.');
      }
    }, 4000);
  }

  function enterMatch(matchRole, code, oppProfile) {
    clearTimers();
    safeUnsubscribe(`${TOPIC_NS}/mm/offer/+`);
    safeUnsubscribe(`${TOPIC_NS}/mm/direct/${myId}`);
    sessionMode = 'in_match';
    role = matchRole;
    roomCode = code;
    peerId = oppProfile.playerId;
    peerProfile = oppProfile;
    lastPeerSeen = Date.now();
    startHeartbeat();
    if (typeof activeHandlers.onMatchReady === 'function') {
      activeHandlers.onMatchReady({
        role: matchRole,
        roomCode: code,
        me: myProfile,
        opponent: oppProfile
      });
    }
  }

  function buildJoinPacket(type) {
    return {
      type,
      v: 1,
      playerId: myId,
      name: myProfile.name,
      faction: myProfile.faction,
      deckName: myProfile.deckName,
      deckStyle: myProfile.deckStyle,
      deckCards: myProfile.deckCards
    };
  }

  function handleIncomingMessage(topic, data) {
    if (data.from === myId || data.playerId === myId) return;

    // 1) Random matchmaking offers
    if (sessionMode === 'matchmaking' && topic.startsWith(`${TOPIC_NS}/mm/offer/`)) {
      if (mmLocked || myProfile.faction !== 'dragons') return;
      if (data.faction !== 'dinos') return;
      if (typeof data.ts !== 'number' || Math.abs(Date.now() - data.ts) > 7000) return;
      if (!data.playerId || declinedIds.has(data.playerId)) return;

      const check = validateOpponentProfile(data);
      if (!check.ok) return;

      mmLocked = true;
      const code = `MM${genToken(6)}`;
      roomCode = code;
      role = 'host';
      emitStatus('Found a Dinosaurs opponent! Locking match…', 'info');

      safeSubscribe(roomTopic(code, 'to_host'), () => {
        publishJson(`${TOPIC_NS}/mm/direct/${data.playerId}`, Object.assign(buildJoinPacket('INVITE'), { matchCode: code }));
      });

      if (inviteTimeout) clearTimeout(inviteTimeout);
      inviteTimeout = setTimeout(() => {
        if (sessionMode === 'matchmaking') {
          safeUnsubscribe(roomTopic(code, 'to_host'));
          declinedIds.add(data.playerId);
          roomCode = null;
          role = null;
          mmLocked = false;
          emitStatus('Searching for a Dinosaurs player…', 'info');
        }
      }, 4500);
      return;
    }

    // 2) Random matchmaking direct handshake
    if (sessionMode === 'matchmaking' && topic === `${TOPIC_NS}/mm/direct/${myId}`) {
      if (data.type === 'INVITE' && myProfile.faction === 'dinos') {
        if (mmLocked) {
          if (data.playerId) publishJson(`${TOPIC_NS}/mm/direct/${data.playerId}`, { type: 'DECLINE', from: myId });
          return;
        }
        const check = validateOpponentProfile(data);
        const code = sanitizeCode(data.matchCode);
        if (!check.ok || !code) return;

        mmLocked = true;
        roomCode = code;
        role = 'guest';
        emitStatus('Matched with a Dragons opponent! Joining…', 'info');

        safeSubscribe(roomTopic(code, 'to_guest'), () => {
          publishJson(`${TOPIC_NS}/mm/direct/${check.profile.playerId}`, buildJoinPacket('ACCEPT'));
          publishJson(roomTopic(code, 'to_host'), buildJoinPacket('JOIN'));
        });

        if (inviteTimeout) clearTimeout(inviteTimeout);
        inviteTimeout = setTimeout(() => {
          if (sessionMode === 'matchmaking') {
            safeUnsubscribe(roomTopic(code, 'to_guest'));
            roomCode = null;
            role = null;
            mmLocked = false;
            emitStatus('Searching for a Dragons player…', 'info');
          }
        }, 4500);
        return;
      }

      if (data.type === 'DECLINE' && myProfile.faction === 'dragons') {
        if (roomCode) safeUnsubscribe(roomTopic(roomCode, 'to_host'));
        if (data.from) declinedIds.add(data.from);
        if (inviteTimeout) { clearTimeout(inviteTimeout); inviteTimeout = null; }
        roomCode = null;
        role = null;
        mmLocked = false;
        emitStatus('Searching for a Dinosaurs player…', 'info');
        return;
      }
      return;
    }

    // 3) Room join handshake (host side)
    if ((sessionMode === 'host_wait' || (sessionMode === 'matchmaking' && role === 'host')) && roomCode && topic === roomTopic(roomCode, 'to_host')) {
      if (data.type !== 'JOIN') return;
      const check = validateOpponentProfile(data);
      if (!check.ok) {
        publishJson(roomTopic(roomCode, 'to_guest'), { type: 'ERROR', reason: 'INVALID_DECK', message: check.error, to: data.playerId });
        return;
      }
      if (check.profile.faction === myProfile.faction) {
        const req = myProfile.faction === 'dinos' ? 'dragons' : 'dinos';
        publishJson(roomTopic(roomCode, 'to_guest'), {
          type: 'ERROR',
          reason: 'SAME_FACTION',
          requiredFaction: req,
          hostFaction: myProfile.faction,
          hostName: myProfile.name,
          to: data.playerId
        });
        return;
      }
      publishJson(roomTopic(roomCode, 'to_guest'), Object.assign(buildJoinPacket('WELCOME'), { to: check.profile.playerId }));
      enterMatch('host', roomCode, check.profile);
      return;
    }

    // 4) Room join handshake (guest side)
    if ((sessionMode === 'guest_join' || (sessionMode === 'matchmaking' && role === 'guest')) && roomCode && topic === roomTopic(roomCode, 'to_guest')) {
      if (data.to && data.to !== myId) return;
      if (data.type === 'ERROR') {
        if (sessionMode === 'guest_join') {
          clearTimers();
          if (data.reason === 'SAME_FACTION') {
            emitStatus(`Host plays ${data.hostFaction === 'dinos' ? 'Dinosaurs' : 'Dragons'} — switch to ${data.requiredFaction === 'dinos' ? 'Dinosaurs' : 'Dragons'} to join!`, 'error');
          } else {
            emitStatus(data.message || 'Could not join room.', 'error');
          }
          if (typeof activeHandlers.onJoinError === 'function') {
            activeHandlers.onJoinError(data);
          }
          resetSession(false);
        }
        return;
      }
      if (data.type === 'WELCOME') {
        const check = validateOpponentProfile(data);
        if (!check.ok || check.profile.faction === myProfile.faction) return;
        enterMatch('guest', roomCode, check.profile);
        return;
      }
      return;
    }

    // 5) Active match traffic
    if (sessionMode === 'in_match' && roomCode) {
      const expectTopic = role === 'host' ? roomTopic(roomCode, 'to_host') : roomTopic(roomCode, 'to_guest');
      if (topic !== expectTopic) return;
      lastPeerSeen = Date.now();

      if (data.type === 'PING') {
        const replyTopic = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
        publishJson(replyTopic, { type: 'PONG', from: myId, ts: data.ts });
        return;
      }
      if (data.type === 'PONG') return;
      if (data.type === 'LEAVE') {
        const cb = activeHandlers.onDisconnect;
        resetSession(false);
        if (typeof cb === 'function') cb('Opponent left the match.');
        return;
      }
      if (data.type === 'JOIN' && role === 'host' && data.playerId === peerId) {
        // Resend welcome if guest missed it
        publishJson(roomTopic(roomCode, 'to_guest'), Object.assign(buildJoinPacket('WELCOME'), { to: peerId }));
        return;
      }
      if (typeof activeHandlers.onPacket === 'function') {
        activeHandlers.onPacket(data);
      }
    }
  }

  function makeProfile(profile) {
    myId = `p_${genToken(8)}_${Date.now().toString(36).slice(-4)}`;
    const cleanName = sanitizePlayerName(profile.name, profile.faction === 'dragons' ? 'Dragon Lord' : 'Dino Trainer');
    saveName(cleanName);
    myProfile = {
      playerId: myId,
      name: cleanName,
      faction: profile.faction,
      deckName: String(profile.deckName || 'Deck').slice(0, 22),
      deckStyle: String(profile.deckStyle || 'Custom').slice(0, 12),
      deckCards: profile.deckCards.slice()
    };
  }

  function createRoom(codeInput, profile, handlers) {
    resetSession(false);
    activeHandlers = handlers || {};
    const code = sanitizeCode(codeInput) || genToken(5);
    if (code.length < 3) {
      emitStatus('Room code must be at least 3 letters/numbers.', 'error');
      return null;
    }
    makeProfile(profile);
    sessionMode = 'host_wait';
    role = 'host';
    roomCode = code;

    connectBroker(() => {
      const opp = myProfile.faction === 'dinos' ? 'Dragons' : 'Dinosaurs';
      safeSubscribe(roomTopic(code, 'to_host'), (err) => {
        if (err) {
          emitStatus('Failed to open room topic.', 'error');
          return;
        }
        emitStatus(`Room ${code} ready! Waiting for a ${opp} player…`, 'ready');
        if (typeof activeHandlers.onRoomOpen === 'function') {
          activeHandlers.onRoomOpen(code);
        }
      });
    });
    return code;
  }

  function joinRoom(codeInput, profile, handlers) {
    resetSession(false);
    activeHandlers = handlers || {};
    const code = sanitizeCode(codeInput);
    if (code.length < 3) {
      emitStatus('Enter a valid room code (3+ letters/numbers).', 'error');
      return false;
    }
    makeProfile(profile);
    sessionMode = 'guest_join';
    role = 'guest';
    roomCode = code;

    connectBroker(() => {
      safeSubscribe(roomTopic(code, 'to_guest'), () => {
        emitStatus(`Looking for room ${code}…`, 'info');
        let attempts = 0;
        const sendJoin = () => {
          if (sessionMode !== 'guest_join') return;
          attempts += 1;
          publishJson(roomTopic(code, 'to_host'), buildJoinPacket('JOIN'));
          if (attempts >= 10) {
            clearTimers();
            emitStatus(`No room responded for "${code}". Ask your friend to create it first!`, 'error');
            if (typeof activeHandlers.onJoinError === 'function') {
              activeHandlers.onJoinError({ reason: 'TIMEOUT' });
            }
            resetSession(false);
          }
        };
        sendJoin();
        retryTimer = setInterval(sendJoin, 1500);
      });
    });
    return true;
  }

  function findRandomMatch(profile, handlers) {
    resetSession(false);
    activeHandlers = handlers || {};
    makeProfile(profile);
    sessionMode = 'matchmaking';
    mmLocked = false;
    declinedIds = new Set();

    connectBroker(() => {
      const opp = myProfile.faction === 'dinos' ? 'Dragons' : 'Dinosaurs';
      safeSubscribe(`${TOPIC_NS}/mm/direct/${myId}`);
      safeSubscribe(`${TOPIC_NS}/mm/offer/+`, () => {
        emitStatus(`Searching for a random ${opp} player…`, 'ready');
        const sendOffer = () => {
          if (sessionMode !== 'matchmaking' || mmLocked) return;
          publishJson(`${TOPIC_NS}/mm/offer/${myId}`, Object.assign(buildJoinPacket('OFFER'), { ts: Date.now() }));
        };
        sendOffer();
        offerTimer = setInterval(sendOffer, 1800);
      });
    });
  }

  function sendPacket(payload) {
    if (sessionMode !== 'in_match' || !roomCode || !role) return false;
    const target = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
    return publishJson(target, Object.assign({}, payload, { from: myId }));
  }

  function setHandlers(handlers) {
    activeHandlers = Object.assign({}, activeHandlers, handlers || {});
  }

  function isActive() {
    return sessionMode === 'in_match';
  }

  function getSession() {
    return { mode: sessionMode, role, roomCode, me: myProfile, opponent: peerProfile };
  }

  global.addEventListener('beforeunload', () => {
    resetSession(true);
  });

  global.DDMultiplayer = {
    genCode: () => genToken(5),
    sanitizeCode,
    getSavedName,
    saveName,
    createRoom,
    joinRoom,
    findRandomMatch,
    sendPacket,
    setHandlers,
    leave: () => resetSession(true),
    isActive,
    getSession
  };
})(window);
