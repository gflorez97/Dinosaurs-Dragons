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
  const RECONNECT_KEY = 'dd_reconnect_v1';
  const QUICK_EMOTES = [
    { id: 'gl', label: 'Good luck!' },
    { id: 'nice', label: 'Nice evolve!' },
    { id: 'whoa', label: 'Whoa!' },
    { id: 'gg', label: 'Good game!' }
  ];

  function getCustomServerUrl() {
    try {
      const fromWin = global.DD_SERVER_URL;
      if (fromWin && /^wss?:\/\//i.test(fromWin)) return String(fromWin).replace(/\/+$/, '');
      if (global.location && global.location.search) {
        const params = new URLSearchParams(global.location.search);
        const srv = params.get('server');
        if (srv && /^wss?:\/\//i.test(srv)) return srv.replace(/\/+$/, '');
      }
    } catch (_e) { /* ignore */ }
    return null;
  }

  function saveReconnectMeta(data) {
    try {
      if (global.sessionStorage) {
        if (data) global.sessionStorage.setItem(RECONNECT_KEY, JSON.stringify(data));
        else global.sessionStorage.removeItem(RECONNECT_KEY);
      }
    } catch (_e) { /* ignore */ }
  }

  function getReconnectMeta() {
    try {
      const raw = global.sessionStorage ? global.sessionStorage.getItem(RECONNECT_KEY) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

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
  let reconnectAttempts = 0;
  let activeBrokerName = '';
  let presenceTimer = null;
  let roomTakenTimer = null;
  let manualClosing = false;
  let reliableSeq = 0;
  let reliableRetryTimer = null;
  const pendingReliable = new Map();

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
    if (presenceTimer) { clearInterval(presenceTimer); presenceTimer = null; }
    if (roomTakenTimer) { clearTimeout(roomTakenTimer); roomTakenTimer = null; }
    if (reliableRetryTimer) { clearInterval(reliableRetryTimer); reliableRetryTimer = null; }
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

  function connectBroker(onReady, startIdx) {
    if (!global.mqtt || typeof global.mqtt.connect !== 'function') {
      emitStatus('Online library failed to load. Check internet or disable adblock.', 'error');
      return;
    }
    if (client && client.connected) {
      onReady();
      return;
    }
    disconnectClientOnly();
    manualClosing = false;

    const tryConnect = (idx) => {
      if (idx >= BROKERS.length) {
        emitStatus('Could not reach online relay servers. Check network and retry.', 'error');
        if (typeof activeHandlers.onError === 'function') {
          activeHandlers.onError('Could not connect to relay servers.');
        }
        return;
      }
      brokerIdx = idx;
      const b = BROKERS[idx];
      activeBrokerName = b.name;
      emitStatus(`Connecting to ${b.name}…`, 'info');
      let settled = false;

      const c = global.mqtt.connect(b.url, {
        clientId: `dd_${genToken(10)}_${Date.now().toString(36).slice(-4)}`,
        clean: true,
        connectTimeout: 5500,
        reconnectPeriod: 0,
        keepalive: 25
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
        reconnectAttempts = 0;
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
        if (manualClosing || client !== c || !sessionMode) return;
        if (sessionMode === 'in_match') {
          emitStatus('Connection to relay dropped.', 'error');
          if (typeof activeHandlers.onDisconnect === 'function') {
            activeHandlers.onDisconnect('Connection to online relay dropped.', true);
          }
          clearTimers();
          sessionMode = null;
        } else if (reconnectAttempts < 3) {
          // Auto-reconnect if public relay drops while waiting in a room or queue
          reconnectAttempts += 1;
          emitStatus(`Relay dropped — reconnecting (${reconnectAttempts}/3)…`, 'info');
          setTimeout(() => {
            if (!sessionMode || manualClosing) return;
            resubscribeActiveSession();
          }, 900);
        } else {
          emitStatus('Relay disconnected. Please tap CREATE/JOIN again.', 'error');
          clearTimers();
          sessionMode = null;
        }
      });
    };

    tryConnect(typeof startIdx === 'number' ? startIdx : 0);
  }

  function resubscribeActiveSession() {
    if (sessionMode === 'host_wait' && roomCode) {
      connectBroker(() => {
        safeSubscribe(roomTopic(roomCode, 'presence'));
        safeSubscribe(roomTopic(roomCode, 'to_host'), (err) => {
          if (err) { emitStatus('Failed to reopen room topic.', 'error'); return; }
          const opp = myProfile.faction === 'dinos' ? 'Dragons' : 'Dinosaurs';
          emitStatus(`Room ${roomCode} ready [${activeBrokerName}]! Waiting for ${opp}…`, 'ready');
        });
      }, 0);
    } else if (sessionMode === 'guest_join' && roomCode) {
      connectBroker(() => {
        safeSubscribe(roomTopic(roomCode, 'to_guest'), () => {
          publishJson(roomTopic(roomCode, 'to_host'), buildJoinPacket('JOIN'));
        });
      }, 0);
    } else if (sessionMode === 'matchmaking') {
      connectBroker(() => {
        safeSubscribe(`${TOPIC_NS}/mm/direct/${myId}`);
        safeSubscribe(`${TOPIC_NS}/mm/offer/+`, () => {
          const opp = myProfile.faction === 'dinos' ? 'Dragons' : 'Dinosaurs';
          emitStatus(`Searching for a random ${opp} player [${activeBrokerName}]…`, 'ready');
        });
      }, 0);
    }
  }

  function disconnectClientOnly() {
    manualClosing = true;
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
    pendingReliable.clear();
    saveReconnectMeta(null);
    disconnectClientOnly();
  }

  function validateOpponentProfile(msg) {
    if (!msg || !msg.playerId || !msg.faction || !Array.isArray(msg.deckCards)) {
      return { ok: false, error: 'Malformed player profile.' };
    }
    const check = global.DDCollection.validateDeckPayload(msg.faction, msg.deckCards);
    if (!check.ok) return check;
    const foils = global.DDCollection.sanitizeFoils ? global.DDCollection.sanitizeFoils(msg.faction, msg.deckFoils) : [];
    return {
      ok: true,
      profile: {
        playerId: String(msg.playerId),
        name: sanitizePlayerName(msg.name, msg.faction === 'dragons' ? 'Dragon Rival' : 'Dino Rival'),
        faction: msg.faction,
        deckName: String(msg.deckName || 'Custom Deck').slice(0, 22),
        deckStyle: String(msg.deckStyle || 'Custom').slice(0, 12),
        deckCards: msg.deckCards.slice(),
        deckFoils: foils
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
        if (typeof cb === 'function') cb('Opponent stopped responding.', false);
      }
    }, 4000);
  }

  function enterMatch(matchRole, code, oppProfile) {
    clearTimers();
    safeUnsubscribe(`${TOPIC_NS}/mm/offer/+`);
    safeUnsubscribe(`${TOPIC_NS}/mm/direct/${myId}`);
    safeUnsubscribe(roomTopic(code, 'presence'));
    sessionMode = 'in_match';
    role = matchRole;
    roomCode = code;
    peerId = oppProfile.playerId;
    peerProfile = oppProfile;
    lastPeerSeen = Date.now();
    saveReconnectMeta({ roomCode: code, role: matchRole, myId, faction: myProfile.faction, name: myProfile.name, ts: Date.now() });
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
      v: 2,
      playerId: myId,
      name: myProfile.name,
      faction: myProfile.faction,
      deckName: myProfile.deckName,
      deckStyle: myProfile.deckStyle,
      deckCards: myProfile.deckCards,
      deckFoils: myProfile.deckFoils || []
    };
  }

  function handleIncomingMessage(topic, data) {
    if (data.from === myId || data.playerId === myId) return;

    // 0) Presence ping: reply if another host pings same room code
    if (sessionMode === 'host_wait' && roomCode && topic === roomTopic(roomCode, 'presence') && data.type === 'HOST_ALIVE') {
      if (data.from && data.from !== myId) {
        emitStatus(`Note: another player may also be using code ${roomCode} — try tapping New!`, 'error');
      }
      return;
    }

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
      // Ignore stray traffic from third parties sharing a public room code
      const senderId = data.from || data.playerId || '';
      if (peerId && senderId !== peerId) return;
      lastPeerSeen = Date.now();

      if (data.requestId && data.type !== 'ACK') {
        const replyTopic = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
        publishJson(replyTopic, { type: 'ACK', ackId: data.requestId, from: myId });
      }

      if (data.type === 'ACK') {
        if (data.ackId) pendingReliable.delete(data.ackId);
        if (typeof activeHandlers.onAck === 'function') activeHandlers.onAck(data.ackId);
        return;
      }

      if (data.type === 'PING') {
        const replyTopic = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
        publishJson(replyTopic, { type: 'PONG', from: myId, ts: data.ts });
        return;
      }
      if (data.type === 'PONG') return;
      if (data.type === 'LEAVE') {
        const cb = activeHandlers.onDisconnect;
        resetSession(false);
        if (typeof cb === 'function') cb('Opponent left the match.', false);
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
      deckCards: profile.deckCards.slice(),
      deckFoils: (global.DDCollection && global.DDCollection.sanitizeFoils)
        ? global.DDCollection.sanitizeFoils(profile.faction, profile.deckFoils)
        : []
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

    // Always start on primary broker (idx 0) so both friends land on the same relay!
    connectBroker(() => {
      const opp = myProfile.faction === 'dinos' ? 'Dragons' : 'Dinosaurs';
      safeSubscribe(roomTopic(code, 'presence'));
      safeSubscribe(roomTopic(code, 'to_host'), (err) => {
        if (err) {
          emitStatus('Failed to open room. Please try again.', 'error');
          return;
        }
        publishJson(roomTopic(code, 'presence'), { type: 'HOST_ALIVE', from: myId, faction: myProfile.faction, ts: Date.now() });
        if (presenceTimer) clearInterval(presenceTimer);
        presenceTimer = setInterval(() => {
          if (sessionMode !== 'host_wait' || !roomCode) return;
          publishJson(roomTopic(roomCode, 'presence'), { type: 'HOST_ALIVE', from: myId, faction: myProfile.faction, ts: Date.now() });
        }, 4000);
        emitStatus(`Room ${code} ready [${activeBrokerName}]! Waiting for ${opp}…`, 'ready');
        if (typeof activeHandlers.onRoomOpen === 'function') {
          activeHandlers.onRoomOpen(code, activeBrokerName);
        }
      });
    }, 0);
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
        emitStatus(`Looking for room ${code} [${activeBrokerName}]…`, 'info');
        let attempts = 0;
        const sendJoin = () => {
          if (sessionMode !== 'guest_join') return;
          attempts += 1;
          publishJson(roomTopic(code, 'to_host'), buildJoinPacket('JOIN'));
          if (attempts >= 10) {
            clearTimers();
            emitStatus(`No room responded for "${code}" on ${activeBrokerName}. Make sure your friend tapped CREATE ROOM first!`, 'error');
            if (typeof activeHandlers.onJoinError === 'function') {
              activeHandlers.onJoinError({ reason: 'TIMEOUT' });
            }
            resetSession(false);
          }
        };
        sendJoin();
        retryTimer = setInterval(sendJoin, 1500);
      });
    }, 0);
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
        emitStatus(`Searching for a random ${opp} player [${activeBrokerName}]…`, 'ready');
        const sendOffer = () => {
          if (sessionMode !== 'matchmaking' || mmLocked) return;
          publishJson(`${TOPIC_NS}/mm/offer/${myId}`, Object.assign(buildJoinPacket('OFFER'), { ts: Date.now() }));
        };
        sendOffer();
        offerTimer = setInterval(sendOffer, 1800);
      });
    }, 0);
  }

  function sendPacket(payload) {
    if (sessionMode !== 'in_match' || !roomCode || !role) return false;
    const target = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
    return publishJson(target, Object.assign({}, payload, { from: myId }));
  }

  function sendReliable(payload) {
    if (sessionMode !== 'in_match' || !roomCode || !role) return false;
    reliableSeq += 1;
    const requestId = `r${reliableSeq}_${Date.now().toString(36)}`;
    const packet = Object.assign({}, payload, { requestId });
    pendingReliable.set(requestId, { packet, attempts: 0, createdAt: Date.now() });

    const target = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
    publishJson(target, Object.assign({}, packet, { from: myId }));

    if (!reliableRetryTimer) {
      reliableRetryTimer = setInterval(() => {
        if (sessionMode !== 'in_match' || pendingReliable.size === 0) {
          if (reliableRetryTimer) clearInterval(reliableRetryTimer);
          reliableRetryTimer = null;
          return;
        }
        const now = Date.now();
        pendingReliable.forEach((entry, id) => {
          if (now - entry.createdAt > 12000) {
            pendingReliable.delete(id);
            return;
          }
          entry.attempts += 1;
          const retryTarget = role === 'host' ? roomTopic(roomCode, 'to_guest') : roomTopic(roomCode, 'to_host');
          publishJson(retryTarget, Object.assign({}, entry.packet, { from: myId }));
        });
      }, 700);
    }
    return requestId;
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

  function sendEmote(emoteId) {
    const emote = QUICK_EMOTES.find((e) => e.id === emoteId);
    if (!emote) return false;
    return sendPacket({ type: 'EMOTE', emoteId: emote.id, text: emote.label });
  }

  function getTransportInfo() {
    const customUrl = getCustomServerUrl();
    return customUrl
      ? { kind: 'worker-ws', name: 'Dedicated Worker', url: customUrl }
      : { kind: 'mqtt-wss', name: activeBrokerName || BROKERS[0].name, url: BROKERS[brokerIdx].url };
  }

  global.DDMultiplayer = {
    QUICK_EMOTES,
    genCode: () => genToken(5),
    sanitizeCode,
    getSavedName,
    saveName,
    getCustomServerUrl,
    getReconnectMeta,
    getTransportInfo,
    createRoom,
    joinRoom,
    findRandomMatch,
    sendPacket,
    sendReliable,
    sendEmote,
    setHandlers,
    leave: () => resetSession(true),
    isActive,
    getSession
  };
})(window);
