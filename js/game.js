/* Dinosaurs & Dragons — Core Loop, 8 Deep 20-Card Decks, 11 Abilities, Foils, Zoom & Online Polish */
(function (global) {
  'use strict';

  const Data = global.DDData;
  const Col = global.DDCollection;
  const MP = global.DDMultiplayer;
  const ColUI = global.DDCollectionUI;
  const Art = global.DDArt;
  const Audio = global.DDAudio;
  const Prefs = global.DDPrefs;
  const Zoom = global.DDZoom;
  const Prog = global.DDProgression;
  const ProfUI = global.DDProfileUI;
  const AI = global.DDAI;

  const dom = {
    shell: document.getElementById('gameShell'),
    arenaTopBg: document.getElementById('arenaTopBg'),
    arenaBottomBg: document.getElementById('arenaBottomBg'),
    arenaParticlesTop: document.getElementById('arenaParticlesTop'),
    arenaParticlesBottom: document.getElementById('arenaParticlesBottom'),
    clashDivider: document.getElementById('clashDivider'),
    settingsMatchCard: document.getElementById('settingsMatchCard'),
    btnSettingsRestart: document.getElementById('btnSettingsRestart'),
    btnSettingsLeave: document.getElementById('btnSettingsLeave'),
    fxLayer: document.getElementById('fxLayer'),
    rivalAvatar: document.getElementById('rivalAvatar'),
    rivalName: document.getElementById('rivalName'),
    rivalResolveChip: document.getElementById('rivalResolveChip'),
    rivalDeckIcon: document.getElementById('rivalDeckIcon'),
    rivalDeckCount: document.getElementById('rivalDeckCount'),
    rivalHpFill: document.getElementById('rivalHpFill'),
    rivalHpBadge: document.getElementById('rivalHpBadge'),
    rivalHpNum: document.getElementById('rivalHpNum'),
    rivalHandStrip: document.getElementById('rivalHandStrip'),
    rivalSlot: document.getElementById('rivalSlot'),
    playerAvatar: document.getElementById('playerAvatar'),
    playerName: document.getElementById('playerName'),
    playerResolveChip: document.getElementById('playerResolveChip'),
    playerDeckIcon: document.getElementById('playerDeckIcon'),
    playerDeckCount: document.getElementById('playerDeckCount'),
    playerHpFill: document.getElementById('playerHpFill'),
    playerHpBadge: document.getElementById('playerHpBadge'),
    playerHpNum: document.getElementById('playerHpNum'),
    playerSlot: document.getElementById('playerSlot'),
    turnPill: document.getElementById('turnPill'),
    roundLabel: document.getElementById('roundLabel'),
    turnText: document.getElementById('turnText'),
    selectionText: document.getElementById('selectionText'),
    handFan: document.getElementById('handFan'),
    centerCallout: document.getElementById('centerCallout'),
    btnDeck: document.getElementById('btnDeck'),
    deckBtnIcon: document.getElementById('deckBtnIcon'),
    actionFeed: document.getElementById('actionFeed'),
    actionFeedText: document.getElementById('actionFeedText'),
    coachTipBar: document.getElementById('coachTipBar'),
    coachTipText: document.getElementById('coachTipText'),
    btnDismissCoach: document.getElementById('btnDismissCoach'),
    titleDiffRow: document.getElementById('titleDiffRow'),
    btnMute: document.getElementById('btnMute'),
    btnSettings: document.getElementById('btnSettings'),
    btnTitleSettings: document.getElementById('btnTitleSettings'),
    btnEmote: document.getElementById('btnEmote'),
    emotePopover: document.getElementById('emotePopover'),
    emoteBubbleRival: document.getElementById('emoteBubbleRival'),
    emoteBubblePlayer: document.getElementById('emoteBubblePlayer'),
    turnTimer: document.getElementById('turnTimer'),
    btnHome: document.getElementById('btnHome'),
    settingsOverlay: document.getElementById('settingsOverlay'),
    btnCloseSettings: document.getElementById('btnCloseSettings'),
    btnCloseZoom: document.getElementById('btnCloseZoom'),
    prefSound: document.getElementById('prefSound'),
    prefReducedMotion: document.getElementById('prefReducedMotion'),
    prefHaptics: document.getElementById('prefHaptics'),
    btnCloseDeck: document.getElementById('btnCloseDeck'),
    tabDeck: document.getElementById('tabDeck'),
    tabLog: document.getElementById('tabLog'),
    tabRules: document.getElementById('tabRules'),
    titleOverlay: document.getElementById('titleOverlay'),
    deckPicker: document.getElementById('deckPicker'),
    btnPlay: document.getElementById('btnPlay'),
    btnGauntlet: document.getElementById('btnGauntlet'),
    btnTitleBiome: document.getElementById('btnTitleBiome'),
    biomePill: document.getElementById('biomePill'),
    gauntletOverlay: document.getElementById('gauntletOverlay'),
    btnCloseGauntlet: document.getElementById('btnCloseGauntlet'),
    gauntletSub: document.getElementById('gauntletSub'),
    gauntletBody: document.getElementById('gauntletBody'),
    btnOnline: document.getElementById('btnOnline'),
    btnCollection: document.getElementById('btnCollection'),
    iconPlayBtn: document.getElementById('iconPlayBtn'),
    iconOnlineBtn: document.getElementById('iconOnlineBtn'),
    iconCollectionBtn: document.getElementById('iconCollectionBtn'),
    subOnlineBtn: document.getElementById('subOnlineBtn'),
    fcDescDinos: document.getElementById('fcDescDinos'),
    fcDescDragons: document.getElementById('fcDescDragons'),
    multiplayerOverlay: document.getElementById('multiplayerOverlay'),
    btnCloseMp: document.getElementById('btnCloseMp'),
    mpNameInput: document.getElementById('mpNameInput'),
    mpDeckSummary: document.getElementById('mpDeckSummary'),
    btnMpSwitchFaction: document.getElementById('btnMpSwitchFaction'),
    tabMpFriend: document.getElementById('tabMpFriend'),
    tabMpRandom: document.getElementById('tabMpRandom'),
    mpFriendBody: document.getElementById('mpFriendBody'),
    mpRandomBody: document.getElementById('mpRandomBody'),
    mpCodeInput: document.getElementById('mpCodeInput'),
    btnMpGenCode: document.getElementById('btnMpGenCode'),
    btnMpCreate: document.getElementById('btnMpCreate'),
    btnMpJoin: document.getElementById('btnMpJoin'),
    mpWaitCard: document.getElementById('mpWaitCard'),
    mpRoomCodeDisplay: document.getElementById('mpRoomCodeDisplay'),
    btnMpCopyCode: document.getElementById('btnMpCopyCode'),
    btnMpCopyLink: document.getElementById('btnMpCopyLink'),
    btnMpFindRandom: document.getElementById('btnMpFindRandom'),
    mpStatusBar: document.getElementById('mpStatusBar'),
    mpStatusDot: document.getElementById('mpStatusDot'),
    mpStatusText: document.getElementById('mpStatusText'),
    btnMpSwapJoin: document.getElementById('btnMpSwapJoin'),
    btnMpCancel: document.getElementById('btnMpCancel'),
    collectionOverlay: document.getElementById('collectionOverlay'),
    btnCloseCol: document.getElementById('btnCloseCol'),
    tabColCards: document.getElementById('tabColCards'),
    tabColDecks: document.getElementById('tabColDecks'),
    tabColBuilder: document.getElementById('tabColBuilder'),
    colCardsBody: document.getElementById('colCardsBody'),
    colDecksBody: document.getElementById('colDecksBody'),
    colBuilderBody: document.getElementById('colBuilderBody'),
    endOverlay: document.getElementById('endOverlay'),
    endCrest: document.getElementById('endCrest'),
    endTitle: document.getElementById('endTitle'),
    endSubtitle: document.getElementById('endSubtitle'),
    endStats: document.getElementById('endStats'),
    endRewards: document.getElementById('endRewards'),
    btnRematch: document.getElementById('btnRematch'),
    btnSwitchSide: document.getElementById('btnSwitchSide'),
    btnProfileBar: document.getElementById('btnProfileBar'),
    profBarAvatar: document.getElementById('profBarAvatar'),
    profBarName: document.getElementById('profBarName'),
    profBarTitle: document.getElementById('profBarTitle'),
    profBarAmber: document.getElementById('profBarAmber'),
    profBarShards: document.getElementById('profBarShards'),
    profQuestDot: document.getElementById('profQuestDot'),
    subCollectionBtn: document.getElementById('subCollectionBtn'),
    profileOverlay: document.getElementById('profileOverlay'),
    btnCloseProfile: document.getElementById('btnCloseProfile'),
    profLevelBadge: document.getElementById('profLevelBadge'),
    profAmberNum: document.getElementById('profAmberNum'),
    profShardsNum: document.getElementById('profShardsNum'),
    tabProfHome: document.getElementById('tabProfHome'),
    tabProfPacks: document.getElementById('tabProfPacks'),
    tabProfQuests: document.getElementById('tabProfQuests'),
    tabProfBadges: document.getElementById('tabProfBadges'),
    profHomeBody: document.getElementById('profHomeBody'),
    profPacksBody: document.getElementById('profPacksBody'),
    profQuestsBody: document.getElementById('profQuestsBody'),
    profBadgesBody: document.getElementById('profBadgesBody'),
    aiDiffRow: document.getElementById('aiDiffRow'),
    deckOverlay: document.getElementById('deckOverlay'),
    deckModalTitle: document.getElementById('deckModalTitle'),
    deckModalSub: document.getElementById('deckModalSub'),
    deckModalBody: document.getElementById('deckModalBody'),
    logModalBody: document.getElementById('logModalBody'),
    rulesModalBody: document.getElementById('rulesModalBody'),
    dragGhostLayer: document.getElementById('dragGhostLayer')
  };

  let chosenFaction = 'dinos';
  let chosenDeckId = 'dinos_aggro';
  let state = null;
  let dragState = null;
  let newlyDrawnSlot = -1;
  let calloutTimer = null;
  let matchMode = 'ai'; // 'ai' | 'online_host' | 'online_guest'
  let guestSyncQueued = false;
  let guestSeq = 0;
  let guestStateSeq = 0;
  const processedGuestActionIds = new Set();
  let localRematchReady = false;
  let remoteRematchReady = false;
  let mpLastJoinCode = '';
  let mpRequiredFaction = null;
  let mpOpponentProfile = null;
  let mpMyName = '';
  let mpMyDeckId = '';
  let battleLog = [];
  const MATCH_HISTORY_KEY = 'dd_match_history_v1';
  const COACH_KEY = 'dd_tips_dismissed_v1';
  const LAST_DECK_KEY = 'dd_last_deck_v1';
  const BIOME_PREF_KEY = 'dd_biome_pref_v1';
  const BIOME_CYCLE = ['random', 'classic', 'caldera', 'swamp', 'canopy', 'eclipse', 'shrine'];
  let chosenBiomeMode = 'random';
  try {
    const savedB = global.localStorage ? global.localStorage.getItem(BIOME_PREF_KEY) : '';
    if (savedB && BIOME_CYCLE.includes(savedB)) chosenBiomeMode = savedB;
  } catch (_e) { /* ignore */ }
  function saveBiomePref(mode) {
    chosenBiomeMode = BIOME_CYCLE.includes(mode) ? mode : 'random';
    try { if (global.localStorage) global.localStorage.setItem(BIOME_PREF_KEY, chosenBiomeMode); } catch (_e) { /* ignore */ }
    updateTitleBiomeBtn();
  }
  function updateTitleBiomeBtn() {
    if (!dom.btnTitleBiome) return;
    if (chosenBiomeMode === 'random') dom.btnTitleBiome.textContent = '🎲 Random';
    else {
      const b = Data.getBiome(chosenBiomeMode);
      dom.btnTitleBiome.textContent = `${b.icon} ${b.short}`;
    }
  }
  function pickMatchBiome() {
    return chosenBiomeMode === 'random' ? Data.pickRandomBiome() : chosenBiomeMode;
  }
  function getActiveBiomeId() {
    return (state && state.biome) ? state.biome : 'classic';
  }
  function getHealBonus() { return getActiveBiomeId() === 'swamp' ? 1 : 0; }
  function getBurnBonus() { return getActiveBiomeId() === 'caldera' ? 1 : 0; }
  function getLv1HpBonus() { return getActiveBiomeId() === 'canopy' ? 1 : 0; }
  function getExcessMult() { return (getActiveBiomeId() === 'eclipse' && state && state.round >= 6) ? 2 : 1; }
  function triggerShrineHeal(side) {
    if (getActiveBiomeId() !== 'shrine' || !state || !state[side]) return;
    const f = state[side];
    if (f.hp >= f.maxHp) return;
    f.hp = Math.min(f.maxHp, f.hp + 1);
    const sBadge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
    pulseAnim(sBadge, 'is-heal-pop', 240);
    spawnFloatNumber(sBadge, 'SHRINE +1 HP', 'heal', 8);
    logAction(`Tidal Shrine healed ${side === 'player' ? 'you' : 'rival'} +1 HP`, 'green');
  }
  function applyBiomeUI() {
    const b = Data.getBiome(getActiveBiomeId());
    if (dom.shell) dom.shell.setAttribute('data-biome', b.id);
    if (dom.biomePill) {
      const hotEclipse = b.id === 'eclipse' && state && state.round >= 6;
      dom.biomePill.textContent = hotEclipse ? `${b.icon} ×2!` : `${b.icon} ${b.short}`;
      dom.biomePill.className = `biome-pill is-${b.id}${hotEclipse ? ' is-hot' : ''}`;
      dom.biomePill.title = `${b.name}: ${b.desc} (tap for info)`;
    }
  }
  let lastGauntletOutcome = null;
  function saveLastDeck(deckId) {
    try { if (global.localStorage && deckId) global.localStorage.setItem(LAST_DECK_KEY, String(deckId)); } catch (_e) { /* ignore */ }
  }
  function loadLastDeck() {
    try {
      const id = global.localStorage ? global.localStorage.getItem(LAST_DECK_KEY) : '';
      const d = id ? getDeckObj(id) : null;
      if (d) { chosenFaction = d.faction; chosenDeckId = d.id; }
    } catch (_e) { /* ignore */ }
  }
  let coachDismissed = false;
  try { coachDismissed = Boolean(global.localStorage && global.localStorage.getItem(COACH_KEY) === '1'); } catch (_e) { /* ignore */ }
  function updateCoachTip() {
    if (!dom.coachTipBar || !dom.coachTipText) return;
    if (coachDismissed || !state || isOnline() || state.phase === 'game_over') {
      dom.coachTipBar.classList.add('hidden');
      return;
    }
    const p = Prog ? Prog.getProfile() : null;
    if (p && p.stats.games >= 2) {
      dom.coachTipBar.classList.add('hidden');
      return;
    }
    const hasDup = state.player.unit && state.player.hand.some((id) => id === state.player.unit.lineId);
    if (hasDup) {
      dom.coachTipText.textContent = 'Tip: Same unit in hand! Play it to EVOLVE (+1 HP & stronger frame).';
    } else if (state.round === 1) {
      dom.coachTipText.textContent = 'Tip: Tap a card twice (or drag up) to play & end your turn!';
    } else {
      dom.coachTipText.textContent = 'Tip: Highest HP after R9 wins! Hold or tap a board unit to zoom.';
    }
    dom.coachTipBar.classList.remove('hidden');
  }
  let matchRecorded = false;
  let currentMatchId = '';
  let matchEpoch = 0;
  let endOverlayTimer = null;
  let terminalPacket = null;
  let terminalAck = false;
  let terminalRetryTimer = null;
  let turnTimerInterval = null;
  let turnTimerLeft = 30;
  let turnTimerPhaseKey = '';
  let emoteTimers = { player: null, rival: null };
  let laneLongPressTimer = null;
  let laneZoomOpened = false;
  const TURN_LIMIT_SEC = 30;

  function haptic(pattern) {
    if (Prefs && typeof Prefs.haptic === 'function') Prefs.haptic(pattern);
  }
  function isSideChilled(side) {
    if (!state) return false;
    const mine = state[side];
    if (!mine || !mine.unit) return false;
    if (mine.bossChilledRound && mine.bossChilledRound === state.round) return true;
    const opp = state[side === 'player' ? 'ai' : 'player']?.unit;
    if (!opp) return false;
    const oppDef = Data.getCardDef(opp.lineId);
    return Boolean(oppDef && oppDef.ability === 'chill');
  }
  function isFoilCard(fighter, cardId) {
    return Boolean(fighter && Array.isArray(fighter.foils) && fighter.foils.includes(cardId));
  }
  function showEmoteBubble(side, text) {
    const el = side === 'player' ? dom.emoteBubblePlayer : dom.emoteBubbleRival;
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(emoteTimers[side]);
    emoteTimers[side] = setTimeout(() => el.classList.add('hidden'), 2600);
  }
  function stopTurnTimer() {
    if (turnTimerInterval) { clearInterval(turnTimerInterval); turnTimerInterval = null; }
    turnTimerPhaseKey = '';
    if (dom.turnTimer) {
      dom.turnTimer.classList.add('hidden');
      dom.turnTimer.classList.remove('is-urgent');
    }
  }
  function syncTurnTimer() {
    if (!dom.turnTimer) return;
    if (!isOnline() || !state || (state.phase !== 'player_turn' && state.phase !== 'ai_turn')) {
      stopTurnTimer();
      return;
    }
    const key = `${state.round}_${state.phase}_${state.actedThisRound.player}_${state.actedThisRound.ai}`;
    if (key === turnTimerPhaseKey) return;
    stopTurnTimer();
    turnTimerPhaseKey = key;
    turnTimerLeft = TURN_LIMIT_SEC;
    dom.turnTimer.textContent = `${turnTimerLeft}s`;
    dom.turnTimer.classList.remove('hidden');
    turnTimerInterval = setInterval(() => {
      if (!isOnline() || !state || (state.phase !== 'player_turn' && state.phase !== 'ai_turn')) {
        stopTurnTimer();
        return;
      }
      turnTimerLeft = Math.max(0, turnTimerLeft - 1);
      dom.turnTimer.textContent = `${turnTimerLeft}s`;
      dom.turnTimer.classList.toggle('is-urgent', turnTimerLeft <= 8);
      if (turnTimerLeft <= 0) {
        stopTurnTimer();
        if (state.phase === 'player_turn') {
          const playIdx = state.player.hand.findIndex((id) => isCardPlayable(state.player, id));
          if (playIdx >= 0) {
            showCallout('TIME UP — AUTO PLAY!', 'red');
            playPlayerCard(playIdx);
          } else {
            handleCyclePass();
          }
        }
      }
    }, 1000);
  }
  function syncSettingsUI() {
    if (!Prefs) return;
    const p = Prefs.get();
    if (dom.prefSound) dom.prefSound.checked = !p.muted;
    if (dom.prefReducedMotion) dom.prefReducedMotion.checked = Boolean(p.reducedMotion);
    if (dom.prefHaptics) dom.prefHaptics.checked = Boolean(p.haptics);
    if (dom.aiDiffRow) {
      dom.aiDiffRow.querySelectorAll('[data-diff]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.diff === p.aiDifficulty);
      });
    }
    if (dom.titleDiffRow) {
      dom.titleDiffRow.querySelectorAll('[data-diff]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.diff === p.aiDifficulty);
      });
    }
  }
  function updateProfileBar() {
    if (!Prog) return;
    const p = Prog.getProfile();
    if (dom.profBarName) dom.profBarName.textContent = p.name;
    if (dom.profBarTitle) {
      const warn = typeof Prog.isStorageAvailable === 'function' && !Prog.isStorageAvailable() ? ' • ⚠ Unsaved' : '';
      dom.profBarTitle.textContent = `${p.title} • Lv.${p.level}${warn}`;
    }
    if (dom.profBarAmber) dom.profBarAmber.textContent = p.amber;
    if (dom.profBarShards) dom.profBarShards.textContent = p.shards;
    if (dom.profBarAvatar) {
      dom.profBarAvatar.className = `profile-bar-avatar avatar-ring theme-${p.avatarFaction}`;
      dom.profBarAvatar.innerHTML = p.avatarFaction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    }
    if (dom.profQuestDot) {
      dom.profQuestDot.classList.toggle('hidden', Prog.getUnclaimedQuestCount() === 0);
    }
    if (dom.subCollectionBtn) {
      const cp = Prog.getCollectionProgress();
      dom.subCollectionBtn.textContent = p.sandboxAll ? 'Sandbox (∞ All)' : `${cp.unlockedCount}/${cp.totalCards} Found`;
    }
    if (dom.mpNameInput) dom.mpNameInput.value = p.name;
    if (ProfUI && typeof ProfUI.updateWalletHeader === 'function') ProfUI.updateWalletHeader();
  }
  function openSettingsModal() {
    Audio.unlock(); Audio.SFX.select();
    syncSettingsUI();
    if (dom.settingsMatchCard) {
      const inActive = Boolean(state && state.phase !== 'game_over');
      dom.settingsMatchCard.classList.toggle('hidden', !inActive);
      if (dom.btnSettingsRestart) dom.btnSettingsRestart.classList.toggle('hidden', isOnline());
    }
    if (dom.settingsOverlay) dom.settingsOverlay.classList.remove('hidden');
  }

  function resetBattleLog(startMsg, color) {
    battleLog = [];
    logAction(startMsg, color || 'gold', true);
  }
  function logAction(text, color, skipRemote) {
    if (!text) return;
    const round = state ? state.round : 1;
    battleLog.unshift({ round, text, color: color || 'gold' });
    if (battleLog.length > 36) battleLog.pop();
    if (dom.actionFeedText) {
      dom.actionFeedText.textContent = `R${round} • ${text}`;
      dom.actionFeed.className = `action-feed is-${color || 'gold'}`;
      void dom.actionFeed.offsetWidth;
      dom.actionFeed.classList.add('is-flash');
    }
    if (!skipRemote) emitGuestFx({ kind: 'log', text, color: color || 'gold' });
  }
  function renderLogTab() {
    if (!dom.logModalBody) return;
    if (battleLog.length === 0) {
      dom.logModalBody.innerHTML = `<div class="rules-card"><p>No moves yet — play a card to start the match log!</p></div>`;
      return;
    }
    const list = document.createElement('div');
    list.className = 'log-list';
    battleLog.forEach((entry) => {
      const row = document.createElement('div');
      row.className = `log-entry log-entry--${entry.color}`;
      const pill = document.createElement('span');
      pill.className = 'log-round-pill';
      pill.textContent = `R${entry.round}`;
      const txt = document.createElement('span');
      txt.textContent = entry.text;
      row.appendChild(pill);
      row.appendChild(txt);
      list.appendChild(row);
    });
    dom.logModalBody.innerHTML = '';
    dom.logModalBody.appendChild(list);
  }

  function getDeckObj(deckId) { return Col.getAnyDeck(deckId) || Data.getDeck(deckId); }
  function isOnline() { return matchMode === 'online_host' || matchMode === 'online_guest'; }
  function isHost() { return matchMode === 'online_host'; }
  function isGuest() { return matchMode === 'online_guest'; }

  function makeMatchId() {
    return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function clearTerminalRetry() {
    if (terminalRetryTimer) {
      clearInterval(terminalRetryTimer);
      terminalRetryTimer = null;
    }
  }

  function beginMatchRecord(overrideMatchId) {
    matchEpoch += 1;
    if (endOverlayTimer) { clearTimeout(endOverlayTimer); endOverlayTimer = null; }
    matchRecorded = false;
    terminalAck = false;
    terminalPacket = null;
    currentMatchId = overrideMatchId || makeMatchId();
    guestStateSeq = 0;
    guestSeq = 0;
    processedGuestActionIds.clear();
    clearTerminalRetry();
  }

  function getMatchHistory() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(MATCH_HISTORY_KEY) : null;
      const history = raw ? JSON.parse(raw) : [];
      return Array.isArray(history) ? history : [];
    } catch (_err) {
      return [];
    }
  }

  function recordMatch(outcome) {
    if (matchRecorded || !state) return false;
    matchRecorded = true;
    const own = state.player;
    const rival = state.ai;
    const unitCounts = {};
    (own.rawCards || []).forEach((cardId) => {
      const def = Data.getCardDef(cardId);
      if (def && def.type === 'unit') unitCounts[cardId] = (unitCounts[cardId] || 0) + 1;
    });
    const record = {
      id: currentMatchId || makeMatchId(),
      endedAt: new Date().toISOString(),
      mode: isOnline() ? 'online' : 'ai',
      outcome,
      round: state.round,
      playerName: own.ownerName || mpMyName || 'Player',
      deckId: own.deckId,
      deckName: own.deckName,
      deckFaction: own.faction,
      unitCounts,
      opponentName: rival.ownerName || 'Rival',
      opponentDeckId: rival.deckId,
      opponentDeckName: rival.deckName,
      opponentFaction: rival.faction,
      stats: Object.assign({}, state.stats || { evolutions: 0, dmgDealt: 0 }),
      finalHp: own.hp,
      opponentFinalHp: rival.hp
    };
    try {
      if (global.localStorage) {
        const history = getMatchHistory();
        history.unshift(record);
        global.localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
      }
    } catch (_err) {
      // Match completion should still succeed when browser storage is unavailable.
    }
    return true;
  }

  function sendTerminalPacket(outcome, subtitle, stats) {
    if (!isHost()) return;
    terminalAck = false;
    terminalPacket = {
      type: 'END',
      matchId: currentMatchId,
      outcome,
      subtitle,
      stats: Object.assign({}, stats || {})
    };
    MP.sendPacket(terminalPacket);
    clearTerminalRetry();
    terminalRetryTimer = setInterval(() => {
      if (terminalAck || !terminalPacket) {
        clearTerminalRetry();
        return;
      }
      MP.sendPacket(terminalPacket);
    }, 1000);
  }

  function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function hasSwift(u, side) {
    if (!u) return false;
    if (u.tempSwift) return true;
    if (side && isSideChilled(side)) return false;
    const def = Data.getCardDef(u.lineId);
    return Boolean(def && def.ability === 'swift');
  }

  function initStaticIcons() {
    dom.rivalDeckIcon.innerHTML = Art.ICONS.deck;
    dom.playerDeckIcon.innerHTML = Art.ICONS.deck;
    dom.deckBtnIcon.innerHTML = Art.ICONS.deck;
    dom.iconPlayBtn.innerHTML = Art.ICONS.sword;
    dom.iconOnlineBtn.innerHTML = Art.ICONS.globe;
    dom.iconCollectionBtn.innerHTML = Art.ICONS.deck;
    dom.btnHome.innerHTML = Art.ICONS.home;
    if (dom.btnSettings) dom.btnSettings.innerHTML = Art.ICONS.settings;
    if (dom.btnEmote) dom.btnEmote.innerHTML = Art.ICONS.emote;
    if (dom.btnCloseSettings) dom.btnCloseSettings.innerHTML = Art.ICONS.close;
    if (dom.btnCloseZoom) dom.btnCloseZoom.innerHTML = Art.ICONS.close;
    if (dom.emotePopover && MP.QUICK_EMOTES) {
      dom.emotePopover.innerHTML = '';
      MP.QUICK_EMOTES.forEach((em) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'emote-option';
        b.textContent = em.label;
        b.addEventListener('click', () => {
          Audio.unlock(); Audio.SFX.select();
          MP.sendEmote(em.id);
          showEmoteBubble('player', em.label);
          dom.emotePopover.classList.add('hidden');
        });
        dom.emotePopover.appendChild(b);
      });
    }
    dom.btnCloseDeck.innerHTML = Art.ICONS.close;
    dom.btnCloseMp.innerHTML = Art.ICONS.close;
    dom.btnCloseCol.innerHTML = Art.ICONS.close;
    if (dom.btnCloseProfile) dom.btnCloseProfile.innerHTML = Art.ICONS.close;
    if (dom.btnCloseGauntlet) dom.btnCloseGauntlet.innerHTML = Art.ICONS.close;
    updateTitleBiomeBtn();
    dom.mpNameInput.value = MP.getSavedName() || (Prog ? Prog.getProfile().name : '');
    dom.mpCodeInput.value = MP.genCode();
    syncSettingsUI();
    loadLastDeck();
    updateMuteIcon();
    updateFactionCounts();
    setFactionUI(chosenFaction);
    renderDeckPicker();
    updateProfileBar();
    if (ProfUI && dom.profileOverlay) {
      ProfUI.init(
        {
          overlay: dom.profileOverlay,
          btnClose: dom.btnCloseProfile,
          amberNum: dom.profAmberNum,
          shardsNum: dom.profShardsNum,
          levelBadge: dom.profLevelBadge,
          tabProfile: dom.tabProfHome,
          tabPacks: dom.tabProfPacks,
          tabQuests: dom.tabProfQuests,
          tabBadges: dom.tabProfBadges,
          profileBody: dom.profHomeBody,
          packsBody: dom.profPacksBody,
          questsBody: dom.profQuestsBody,
          badgesBody: dom.profBadgesBody
        },
        {
          onProfileChanged: updateProfileBar,
          onProgressRestored: () => {
            syncSettingsUI();
            updateMuteIcon();
            updateFactionCounts();
            if (!getDeckObj(chosenDeckId)) {
              const fallback = Data.getDecksByFaction(chosenFaction)[0];
              if (fallback) chosenDeckId = fallback.id;
            }
            renderDeckPicker();
            updateMpProfileSummary();
            updateProfileBar();
          }
        }
      );
    }
    ColUI.init(
      {
        overlay: dom.collectionOverlay,
        btnClose: dom.btnCloseCol,
        tabCards: dom.tabColCards,
        tabDecks: dom.tabColDecks,
        tabBuilder: dom.tabColBuilder,
        cardsBody: dom.colCardsBody,
        decksBody: dom.colDecksBody,
        builderBody: dom.colBuilderBody
      },
      {
        onUseDeck: (deck) => {
          setFactionUI(deck.faction);
          chosenDeckId = deck.id;
          saveLastDeck(deck.id);
          renderDeckPicker();
          updateMpProfileSummary();
        },
        onDecksChanged: () => {
          updateFactionCounts();
          renderDeckPicker();
          updateMpProfileSummary();
        },
        onProfileChanged: updateProfileBar,
        onOpenPacks: () => { if (ProfUI) ProfUI.open('packs'); }
      }
    );
    // Support ?room=CODE invite links automatically
    try {
      const params = new URLSearchParams(global.location.search);
      const code = MP.sanitizeCode(params.get('room'));
      if (code && code.length >= 3) {
        openMultiplayerModal('friend', code);
      }
    } catch (_e) { /* ignore */ }
  }
  function updateMuteIcon() {
    dom.btnMute.innerHTML = Audio.isMuted() ? Art.ICONS.soundOff : Art.ICONS.soundOn;
  }
  function updateFactionCounts() {
    const dinoAll = Col.getAllDecksByFaction('dinos');
    const drgAll = Col.getAllDecksByFaction('dragons');
    const dStart = dinoAll.filter((d) => !d.isCustom).length;
    const gStart = drgAll.filter((d) => !d.isCustom).length;
    const dCust = dinoAll.filter((d) => d.isCustom).length;
    const gCust = drgAll.filter((d) => d.isCustom).length;
    dom.fcDescDinos.textContent = dCust > 0 ? `${dStart} Starters + ${dCust} Custom` : `${dStart} Starter Decks`;
    dom.fcDescDragons.textContent = gCust > 0 ? `${gStart} Starters + ${gCust} Custom` : `${gStart} Starter Decks`;
  }
  function setFactionUI(fac) {
    chosenFaction = fac;
    document.querySelectorAll('.faction-choice').forEach((b) => {
      const a = b.dataset.faction === fac;
      b.classList.toggle('is-picked', a);
      b.setAttribute('aria-pressed', String(a));
    });
    if (dom.btnOnline) {
      dom.btnOnline.classList.toggle('is-dinos', fac === 'dinos');
      dom.btnOnline.classList.toggle('is-dragons', fac === 'dragons');
    }
    if (dom.subOnlineBtn) {
      dom.subOnlineBtn.textContent = fac === 'dinos' ? 'Play as Dinosaurs' : 'Play as Dragons';
    }
  }

  function renderDeckPicker() {
    const decks = Col.getAllDecksByFaction(chosenFaction);
    if (!decks.some((d) => d.id === chosenDeckId)) chosenDeckId = decks[0].id;
    dom.deckPicker.innerHTML = '';
    decks.forEach((deck) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `deck-option deck-option--${deck.faction} ${deck.id === chosenDeckId ? 'is-picked' : ''}`;
      btn.setAttribute('aria-pressed', String(deck.id === chosenDeckId));
      btn.innerHTML = `
        <div class="deck-opt-top-row">
          <span class="deck-opt-style deck-opt-style--${deck.style.toLowerCase()}">${deck.style}</span>
          ${deck.isCustom ? '<span class="deck-opt-custom">MY</span>' : ''}
        </div>
        <strong class="deck-opt-name">${deck.name}</strong>
        <span class="deck-opt-tag">${deck.tagline}</span>
      `;
      btn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        chosenDeckId = deck.id;
        saveLastDeck(deck.id);
        renderDeckPicker();
        updateMpProfileSummary();
      });
      dom.deckPicker.appendChild(btn);
    });
  }

  function createFighter(deckObj, ownerName) {
    return {
      deckId: deckObj.id, deckName: deckObj.name, deckStyle: deckObj.style, faction: deckObj.faction,
      ownerName: ownerName || '',
      hp: Data.STARTING_HP, maxHp: Data.STARTING_HP,
      deck: shuffle(deckObj.cards), discard: [], hand: [], unit: null,
      rawCards: deckObj.cards.slice(),
      foils: Array.isArray(deckObj.foils) ? deckObj.foils.slice() : [],
      apexBurstUsed: false
    };
  }
  function drawCard(fighter) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) return null;
      fighter.deck = shuffle(fighter.discard); fighter.discard = [];
    }
    const cardId = fighter.deck.pop();
    fighter.hand.push(cardId);
    return cardId;
  }
  function drawOpeningHand(fighter) {
    for (let i = 0; i < Data.HAND_SIZE; i++) drawCard(fighter);
    if (!fighter.hand.some((id) => Data.getCardDef(id).type === 'unit')) {
      const idx = fighter.deck.findIndex((id) => Data.getCardDef(id).type === 'unit');
      if (idx >= 0) {
        const sw = fighter.hand[0]; fighter.hand[0] = fighter.deck[idx]; fighter.deck[idx] = sw;
      }
    }
  }

  const preloadedArtUrls = new Set();
  function preloadDeckArt(cards) {
    if (typeof Image !== 'function' || !Array.isArray(cards)) return;
    cards.forEach((id) => {
      const def = Data.getCardDef(id);
      if (!def || def.type !== 'unit') return;
      def.stages.forEach((st) => {
        if (!st || !st.art || preloadedArtUrls.has(st.art)) return;
        preloadedArtUrls.add(st.art);
        const im = new Image();
        im.src = st.art;
      });
    });
  }

  function startMatch(playerDeckId) {
    beginMatchRecord();
    if (isOnline()) MP.leave();
    matchMode = 'ai';
    localRematchReady = false; remoteRematchReady = false;
    mpOpponentProfile = null;
    Audio.unlock();
    const pDeck = getDeckObj(playerDeckId);
    if (!pDeck) return;
    chosenFaction = pDeck.faction; chosenDeckId = pDeck.id;
    saveLastDeck(pDeck.id);
    const aiOptions = Data.getDecksByFaction(pDeck.faction === 'dinos' ? 'dragons' : 'dinos');
    const aDeck = aiOptions[Math.floor(Math.random() * aiOptions.length)];
    preloadDeckArt(pDeck.cards.concat(aDeck.cards));

    state = {
      round: 1, firstActor: 'player', actedThisRound: { player: false, ai: false },
      phase: 'player_turn', selectedIdx: -1,
      biome: pickMatchBiome(), boss: null,
      player: createFighter(pDeck, 'You'), ai: createFighter(aDeck, 'AI'),
      stats: { evolutions: 0, dmgDealt: 0 },
      rivalStats: { evolutions: 0, dmgDealt: 0 }
    };
    drawOpeningHand(state.player);
    drawOpeningHand(state.ai);
    applyFactionTheme(state.player, state.ai);
    applyBiomeUI();
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');
    dom.multiplayerOverlay.classList.add('hidden');
    dom.collectionOverlay.classList.add('hidden');
    if (dom.gauntletOverlay) dom.gauntletOverlay.classList.add('hidden');
    renderAll();
    const bObj = Data.getBiome(state.biome);
    resetBattleLog(`Match start vs ${aDeck.name} in ${bObj.icon} ${bObj.name}! (${bObj.tagline})`, 'gold');
    showCallout(bObj.id === 'classic' ? `R1/${Data.MAX_ROUNDS} • YOU FIRST` : `${bObj.icon} ${bObj.name.toUpperCase()}`, pDeck.faction === 'dinos' ? 'green' : 'red');
    Audio.SFX.draw();
  }

  function startGauntletMatch(deckId, stageIndex) {
    beginMatchRecord();
    if (isOnline()) MP.leave();
    matchMode = 'gauntlet';
    lastGauntletOutcome = null;
    localRematchReady = false; remoteRematchReady = false;
    mpOpponentProfile = null;
    Audio.unlock();
    const pDeck = getDeckObj(deckId || chosenDeckId);
    if (!pDeck) return;
    chosenFaction = pDeck.faction; chosenDeckId = pDeck.id;
    saveLastDeck(pDeck.id);
    const bosses = Data.getGauntletBosses(pDeck.faction);
    const idx = Math.max(0, Math.min(bosses.length - 1, Number(stageIndex) || 0));
    const boss = bosses[idx];
    const bDeckBase = Data.getDeck(boss.deckId);
    const aDeck = Object.assign({}, bDeckBase, { name: boss.name });
    preloadDeckArt(pDeck.cards.concat(aDeck.cards));
    const aiFighter = createFighter(aDeck, boss.name);
    aiFighter.hp = boss.hp; aiFighter.maxHp = boss.hp;
    if (boss.passiveId === 'start_unit' && boss.startUnitLineId) {
      const s1 = Data.getUnitStage(boss.startUnitLineId, 1);
      if (s1) aiFighter.unit = { lineId: boss.startUnitLineId, level: 1, atk: s1.atk, hp: s1.hp, atkDebuff: 0, tempSwift: false, evadeReady: false };
    }
    state = {
      round: 1, firstActor: 'player', actedThisRound: { player: false, ai: false },
      phase: 'player_turn', selectedIdx: -1,
      biome: boss.biomeId || 'classic', boss: Object.assign({}, boss),
      player: createFighter(pDeck, 'You'), ai: aiFighter,
      stats: { evolutions: 0, dmgDealt: 0 },
      rivalStats: { evolutions: 0, dmgDealt: 0 }
    };
    drawOpeningHand(state.player);
    drawOpeningHand(state.ai);
    applyFactionTheme(state.player, state.ai);
    applyBiomeUI();
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');
    dom.multiplayerOverlay.classList.add('hidden');
    dom.collectionOverlay.classList.add('hidden');
    if (dom.gauntletOverlay) dom.gauntletOverlay.classList.add('hidden');
    renderAll();
    const bObj = Data.getBiome(state.biome);
    resetBattleLog(`Gauntlet ${boss.stage}/3 vs ${boss.name} (${boss.hp} HP) • ${boss.passiveName}: ${boss.passiveDesc} • ${bObj.icon} ${bObj.short}`, 'gold');
    showCallout(`BOSS ${boss.stage}/3: ${boss.name.toUpperCase()}!`, aiFighter.faction === 'dragons' ? 'red' : 'green');
    Audio.SFX.evolve(2);
  }

  function openGauntletModal() {
    if (!dom.gauntletOverlay || !dom.gauntletBody) return;
    Audio.unlock(); Audio.SFX.select();
    const gState = Prog ? Prog.getGauntletState() : { active: false, stage: 0, deckId: chosenDeckId, clears: 0, bestStage: 0 };
    const runDeck = (gState.active && gState.deckId && getDeckObj(gState.deckId)) ? getDeckObj(gState.deckId) : getDeckObj(chosenDeckId);
    const bosses = Data.getGauntletBosses(runDeck ? runDeck.faction : chosenFaction);
    const nextIdx = gState.active ? Math.max(0, Math.min(2, gState.stage)) : 0;

    if (dom.gauntletSub) {
      dom.gauntletSub.textContent = `Deck: ${runDeck ? runDeck.name : 'Starter'} • Clears: ${gState.clears || 0}`;
    }
    dom.gauntletBody.innerHTML = '';
    bosses.forEach((boss, idx) => {
      const bObj = Data.getBiome(boss.biomeId);
      const isCleared = gState.active && idx < nextIdx;
      const isNext = idx === nextIdx;
      const card = document.createElement('div');
      card.className = `gauntlet-card ${isCleared ? 'is-cleared' : isNext ? 'is-next' : 'is-locked'}`;
      const rwTxt = boss.stage === 3 ? '+120◆ + ✦ Foil!' : boss.stage === 2 ? '+40◆ bonus' : 'Standard reward';
      card.innerHTML = `
        <div class="gauntlet-stage-num">${isCleared ? '✓' : boss.stage}</div>
        <div class="gauntlet-meta">
          <strong>${boss.name} (${boss.hp} HP)</strong>
          <span>${boss.passiveName}: ${boss.passiveDesc}</span>
          <div class="gauntlet-tags">
            <span class="sum-pill">${bObj.icon} ${bObj.short}</span>
            <span class="sum-pill">${boss.difficulty.toUpperCase()}</span>
            <span class="sum-pill sum-pill--custom">${rwTxt}</span>
          </div>
        </div>
      `;
      dom.gauntletBody.appendChild(card);
    });

    const footer = document.createElement('div');
    footer.className = 'gauntlet-footer';
    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = 'arcade-btn arcade-btn--gauntlet arcade-btn--sm';
    goBtn.textContent = gState.active ? `CONTINUE: STAGE ${nextIdx + 1}/3` : 'START GAUNTLET (STAGE 1)';
    goBtn.addEventListener('click', () => {
      if (!gState.active && Prog) Prog.startGauntlet(runDeck.id);
      startGauntletMatch(runDeck.id, nextIdx);
    });
    footer.appendChild(goBtn);
    if (gState.active) {
      const rstBtn = document.createElement('button');
      rstBtn.type = 'button';
      rstBtn.className = 'mini-pill-btn';
      rstBtn.textContent = 'Restart Run with Current Deck';
      rstBtn.addEventListener('click', () => {
        if (Prog) Prog.startGauntlet(chosenDeckId);
        startGauntletMatch(chosenDeckId, 0);
      });
      footer.appendChild(rstBtn);
    }
    dom.gauntletBody.appendChild(footer);
    dom.gauntletOverlay.classList.remove('hidden');
  }

  function startOnlineHostMatch(info, swapFirst) {
    beginMatchRecord();
    matchMode = 'online_host';
    localRematchReady = false; remoteRematchReady = false;
    guestSeq = 0;
    const me = info.me; const opp = info.opponent;
    mpMyName = me.name; mpOpponentProfile = opp;
    const pDeck = { id: chosenDeckId, name: me.deckName, style: me.deckStyle, faction: me.faction, cards: me.deckCards, foils: me.deckFoils || [] };
    const oDeck = { id: 'online_opp', name: opp.deckName, style: opp.deckStyle, faction: opp.faction, cards: opp.deckCards, foils: opp.deckFoils || [] };
    preloadDeckArt(pDeck.cards.concat(oDeck.cards));
    const hostFirst = swapFirst ? (state && state.firstActor !== 'player') : (Math.random() < 0.5);

    state = {
      round: 1, firstActor: hostFirst ? 'player' : 'ai', actedThisRound: { player: false, ai: false },
      phase: hostFirst ? 'player_turn' : 'ai_turn', selectedIdx: -1,
      biome: Data.pickRandomBiome(), boss: null,
      player: createFighter(pDeck, me.name), ai: createFighter(oDeck, opp.name),
      stats: { evolutions: 0, dmgDealt: 0 },
      rivalStats: { evolutions: 0, dmgDealt: 0 }
    };
    drawOpeningHand(state.player);
    drawOpeningHand(state.ai);
    applyFactionTheme(state.player, state.ai);
    applyBiomeUI();
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');
    dom.multiplayerOverlay.classList.add('hidden');
    dom.collectionOverlay.classList.add('hidden');
    dom.btnRematch.textContent = 'REMATCH'; dom.btnRematch.disabled = false;
    renderAll();
    resetBattleLog(`Online duel vs ${opp.name} (${opp.deckName})!`, 'gold');
    if (swapFirst) MP.sendPacket({ type: 'REMATCH_START', matchId: currentMatchId, firstPlayer: hostFirst ? 'rival' : 'you' });
    sendGuestStateNow();
    showCallout(hostFirst ? `R1/${Data.MAX_ROUNDS} • YOU FIRST` : `R1/${Data.MAX_ROUNDS} • ${opp.name.toUpperCase()} FIRST`, hostFirst ? (me.faction === 'dinos' ? 'green' : 'red') : (opp.faction === 'dinos' ? 'green' : 'red'));
    Audio.SFX.draw();
  }

  function startOnlineGuestShell(info) {
    beginMatchRecord();
    matchMode = 'online_guest';
    localRematchReady = false; remoteRematchReady = false;
    mpMyName = info.me.name; mpOpponentProfile = info.opponent;
    mpMyDeckId = chosenDeckId;
    preloadDeckArt((info.me.deckCards || []).concat(info.opponent.deckCards || []));
    state = null;
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');
    dom.multiplayerOverlay.classList.add('hidden');
    dom.collectionOverlay.classList.add('hidden');
    dom.btnRematch.textContent = 'REMATCH'; dom.btnRematch.disabled = false;
    MP.sendReliable({ type: 'STATE_REQ' });
    resetBattleLog(`Online duel vs ${info.opponent.name} (${info.opponent.deckName})!`, 'gold');
    showCallout('MATCH FOUND!', info.me.faction === 'dinos' ? 'green' : 'red');
    Audio.SFX.draw();
  }

  function buildGuestView() {
    if (!state) return null;
    const mappedPhase = state.phase === 'player_turn' ? 'ai_turn' : state.phase === 'ai_turn' ? 'player_turn' : state.phase;
    return {
      round: state.round,
      biome: state.biome || 'classic',
      firstActor: state.firstActor === 'player' ? 'ai' : 'player',
      actedThisRound: { player: state.actedThisRound.ai, ai: state.actedThisRound.player },
      phase: mappedPhase,
      selectedIdx: -1,
      player: {
        deckId: chosenDeckId, deckName: state.ai.deckName, deckStyle: state.ai.deckStyle,
        faction: state.ai.faction, ownerName: state.ai.ownerName,
        hp: state.ai.hp, maxHp: state.ai.maxHp,
        rawCards: (state.ai.rawCards || []).slice(),
        foils: (state.ai.foils || []).slice(),
        deckCount: state.ai.deck.length, discardCount: state.ai.discard.length, deck: Array(state.ai.deck.length).fill(null),
        hand: state.ai.hand.slice(), unit: state.ai.unit ? Object.assign({}, state.ai.unit) : null
      },
      ai: {
        deckId: 'online_opp', deckName: state.player.deckName, deckStyle: state.player.deckStyle,
        faction: state.player.faction, ownerName: state.player.ownerName,
        hp: state.player.hp, maxHp: state.player.maxHp,
        rawCards: (state.player.rawCards || []).slice(),
        foils: (state.player.foils || []).slice(),
        deckCount: state.player.deck.length, discardCount: state.player.discard.length, deck: Array(state.player.deck.length).fill(null),
        hand: Array(state.player.hand.length).fill(null), unit: state.player.unit ? Object.assign({}, state.player.unit) : null
      },
      stats: Object.assign({}, state.rivalStats)
    };
  }

  function sendGuestStateNow() {
    if (!isHost() || !state) return;
    guestSeq += 1;
    MP.sendReliable({ type: 'STATE', matchId: currentMatchId, seq: guestSeq, view: buildGuestView() });
  }

  function scheduleGuestSync() {
    if (!isHost() || guestSyncQueued || !state) return;
    guestSyncQueued = true;
    Promise.resolve().then(() => {
      guestSyncQueued = false;
      sendGuestStateNow();
    });
  }

  function targetToKey(el) {
    if (el === dom.playerSlot) return 'playerSlot';
    if (el === dom.rivalSlot) return 'rivalSlot';
    if (el === dom.playerHpBadge) return 'playerHp';
    if (el === dom.rivalHpBadge) return 'rivalHp';
    if (el === dom.playerAvatar) return 'playerAvatar';
    if (el === dom.rivalAvatar) return 'rivalAvatar';
    return null;
  }
  function flipTargetKey(key) {
    if (key === 'playerSlot') return 'rivalSlot';
    if (key === 'rivalSlot') return 'playerSlot';
    if (key === 'playerHp') return 'rivalHp';
    if (key === 'rivalHp') return 'playerHp';
    if (key === 'playerAvatar') return 'rivalAvatar';
    if (key === 'rivalAvatar') return 'playerAvatar';
    return key;
  }
  function keyToTarget(key) {
    if (key === 'playerSlot') return dom.playerSlot;
    if (key === 'rivalSlot') return dom.rivalSlot;
    if (key === 'playerHp') return dom.playerHpBadge;
    if (key === 'rivalHp') return dom.rivalHpBadge;
    if (key === 'playerAvatar') return dom.playerAvatar;
    if (key === 'rivalAvatar') return dom.rivalAvatar;
    return dom.playerSlot;
  }
  function emitGuestFx(fx) {
    if (isHost()) MP.sendPacket({ type: 'FX', fx });
  }
  function handleRemoteFx(fx) {
    if (!fx) return;
    if (fx.kind === 'callout') showCallout(fx.text, fx.color, true);
    else if (fx.kind === 'log') logAction(flipLogPerspective(fx.text), fx.color, true);
    else if (fx.kind === 'flash') spawnScreenFlash(fx.color, Boolean(fx.strong), true);
    else if (fx.kind === 'ring') spawnShockwave(keyToTarget(fx.target), fx.color, Boolean(fx.epic), true);
    else if (fx.kind === 'rays') spawnGodRays(keyToTarget(fx.target), fx.color, true);
    else if (fx.kind === 'slash') spawnSlashFX(keyToTarget(fx.target), fx.color, true, Boolean(fx.altAngle));
    else if (fx.kind === 'frost') spawnFrostRing(keyToTarget(fx.target), true);
    else if (fx.kind === 'float') spawnFloatNumber(keyToTarget(fx.target), fx.text, fx.fkind, fx.offsetY || 0, true);
    else if (fx.kind === 'sparks') spawnSparks(keyToTarget(fx.target), fx.colors || ['#fff'], fx.count || 12, true, Boolean(fx.diamond));
    else if (fx.kind === 'pulse') pulseAnim(keyToTarget(fx.target), fx.cls, fx.ms || 500, true);
    else if (fx.kind === 'shake') shakeScreen(Boolean(fx.big), true);
    else if (fx.kind === 'sfx') {
      if (fx.name === 'clash') Audio.SFX.clash();
      else if (fx.name === 'swiftStrike') Audio.SFX.swiftStrike();
      else if (fx.name === 'riptide') Audio.SFX.riptide();
      else if (fx.name === 'thorns' && Audio.SFX.thorns) Audio.SFX.thorns();
      else if (fx.name === 'chill' && Audio.SFX.chill) Audio.SFX.chill();
      else if (fx.name === 'block' && Audio.SFX.block) Audio.SFX.block();
      else if (fx.name === 'death') Audio.SFX.death();
      else if (fx.name === 'excessHit') Audio.SFX.excessHit();
      else if (fx.name === 'spellBuff') Audio.SFX.spellBuff();
      else if (fx.name === 'draw') Audio.SFX.draw();
      else if (fx.name === 'summon') Audio.SFX.summon(fx.arg);
      else if (fx.name === 'evolve') Audio.SFX.evolve(fx.arg);
      else if (fx.name === 'spellDamage') Audio.SFX.spellDamage(fx.arg);
    }
  }

  function flipLogPerspective(text) {
    if (!text) return text;
    const opp = (mpOpponentProfile && mpOpponentProfile.name) ? mpOpponentProfile.name : 'Rival';
    const hostSelf = (state && state.ai && state.ai.ownerName) ? state.ai.ownerName : opp;
    const myName = mpMyName || 'You';
    let s = String(text);
    // Use placeholders to swap first/third person cleanly without double-swapping
    s = s.replace(/\bYou played\b/g, '@@OPP@@ played')
         .replace(/\bYou cast\b/g, '@@OPP@@ cast')
         .replace(/\bYou evolved\b/g, '@@OPP@@ evolved')
         .replace(/\bYou triggered\b/g, '@@OPP@@ triggered')
         .replace(/\bYou took\b/g, '@@OPP@@ took')
         .replace(/\bYou dealt\b/g, '@@OPP@@ dealt')
         .replace(/\bYour unit\b/g, '@@OPP@@ unit')
         .replace(/\bYour Mend\b/g, '@@OPP@@ Mend')
         .replace(/\bYour Grow\b/g, '@@OPP@@ Grow')
         .replace(/\bRival dealt\b/g, 'You dealt')
         .replace(/\bRival played\b/g, 'You played')
         .replace(/\bRival cast\b/g, 'You cast')
         .replace(/\bRival evolved\b/g, 'You evolved')
         .replace(/\bRival triggered\b/g, 'You triggered')
         .replace(/\bRival took\b/g, 'You took')
         .replace(/\bRival unit\b/g, 'Your unit')
         .replace(/\bRival fell\b/g, 'You fell')
         .replace(/\bRival Mend\b/g, 'Your Mend')
         .replace(/\bRival Grow\b/g, 'Your Grow')
         .replace(/\bRival Riptide\b/g, 'Your Riptide')
         .replace(/\bRival FIRST STRIKE hit you\b/g, 'Your FIRST STRIKE hit rival')
         .replace(/\bFIRST STRIKE hit rival\b/g, 'Rival FIRST STRIKE hit you')
         .replace(/\bRival defeated before hitting back!\b/g, 'Your unit fell before hitting back!')
         .replace(/\bYour unit fell before hitting back!\b/g, 'Rival defeated before hitting back!')
         .replace(/\bYour unit evaded\b/g, '@@OPP@@ unit evaded')
         .replace(/\bRival unit evaded\b/g, 'Your unit evaded')
         .replace(/\bChill silenced your unit ability!/g, `Chill silenced @@OPP@@ unit's ability!`)
         .replace(/\bChill silenced rival unit ability!/g, 'Chill silenced your unit ability!')
         .replace(/\breflected (\d+) DMG back to your unit!/g, 'reflected $1 DMG back to @@OPP@@ unit!')
         .replace(/\breflected (\d+) DMG back to rival unit!/g, 'reflected $1 DMG back to your unit!')
         .replace(/\bDouble Bite struck your unit\b/g, 'Double Bite struck @@OPP@@ unit')
         .replace(/\bDouble Bite struck rival unit\b/g, 'Double Bite struck your unit')
         .replace(/\bScorch burned rival unit\b/g, 'Scorch burned your unit')
         .replace(new RegExp(`\\b${myName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), 'You')
         .replace(/@@OPP@@/g, hostSelf);
    return s;
  }

  function populateArenaParticles(container, faction) {
    if (!container) return;
    container.innerHTML = '';
    const count = 10;
    for (let i = 0; i < count; i++) {
      const m = document.createElement('span');
      const sz = 4 + (i % 4) * 2.2;
      m.className = `arena-mote arena-mote--${faction}`;
      m.style.width = `${sz}px`;
      m.style.height = `${sz}px`;
      m.style.left = `${6 + ((i * 19 + (i % 3) * 7) % 88)}%`;
      m.style.bottom = `${-8 + (i % 4) * 24}%`;
      m.style.setProperty('--dur', `${5.6 + (i % 5) * 1.4}s`);
      m.style.setProperty('--delay', `${-(i * 0.85).toFixed(2)}s`);
      m.style.setProperty('--drift', `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8)}px`);
      m.style.setProperty('--peak', `${0.42 + (i % 3) * 0.16}`);
      container.appendChild(m);
    }
  }

  function applyFactionTheme(pl, ai) {
    dom.shell.setAttribute('data-player-faction', pl.faction);
    dom.arenaTopBg.className = `arena-half arena-half--top theme-${ai.faction}`;
    dom.arenaBottomBg.className = `arena-half arena-half--bottom theme-${pl.faction}`;
    populateArenaParticles(dom.arenaParticlesTop, ai.faction);
    populateArenaParticles(dom.arenaParticlesBottom, pl.faction);
    dom.rivalAvatar.className = `avatar-ring theme-${ai.faction}`;
    dom.rivalAvatar.innerHTML = ai.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.rivalName.textContent = isOnline() && ai.ownerName ? `${ai.ownerName} • ${ai.deckName}` : ai.deckName;
    dom.rivalHpFill.className = `hp-bar-fill theme-${ai.faction}`;
    dom.rivalHpBadge.classList.toggle('is-green', ai.faction === 'dinos');
    dom.playerAvatar.className = `avatar-ring theme-${pl.faction}`;
    dom.playerAvatar.innerHTML = pl.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.playerName.textContent = isOnline() && pl.ownerName ? `${pl.ownerName} • ${pl.deckName}` : pl.deckName;
    dom.playerHpFill.className = `hp-bar-fill theme-${pl.faction}`;
    dom.playerHpBadge.classList.toggle('is-green', pl.faction === 'dinos');
  }

  function isCardPlayable(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return false;
    if (def.type === 'unit') return true;
    if (def.target === 'ally_unit') return Boolean(fighter.unit);
    return true;
  }

  function getHandCardPreviewMeta(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return { previewLevel: 1, tagText: null, tagKind: null, playable: false };
    if (def.type === 'spell') {
      const playable = isCardPlayable(fighter, cardId);
      if (!playable) return { previewLevel: 1, tagText: 'Need Unit', tagKind: 'blocked', playable };
      let tagText = def.shortEffect || def.name;
      if (def.effectType === 'heal_player') tagText = `+${def.value} LIFE`;
      else if (def.effectType === 'buff_hp') tagText = `+${def.value} HP`;
      else if (def.effectType === 'buff_atk') tagText = `+${def.value} ATK`;
      else if (def.effectType === 'atk_and_face') tagText = `+${def.value} ATK • ${def.faceValue} FACE`;
      else if (def.effectType === 'grant_swift') tagText = `+${def.value} ATK • SWIFT`;
      else if (def.effectType === 'shield_heal') tagText = `+${def.value} HP • +${def.lifeValue} LIFE`;
      else if (def.effectType === 'cleanse_heal') tagText = `+${def.value} HP • CLEANSE`;
      else if (def.effectType === 'buff_both_or_heal') tagText = fighter.unit ? `+${def.atkValue}/+${def.hpValue}` : `+${def.lifeValue} LIFE`;
      else if (def.effectType === 'dmg_and_buff') tagText = `${def.value} DMG • +${def.atkValue} ATK`;
      return { previewLevel: 1, tagText, tagKind: def.target === 'enemy_or_player' ? 'replace' : 'evolve', playable };
    }
    const resolve = Data.getResolveBonus(fighter);
    const canopyBonus = getLv1HpBonus();
    if (!fighter.unit) {
      const stage = Data.getUnitStage(def.id, 1);
      return { previewLevel: 1, tagText: `Summon ${stage.atk + resolve}/${stage.hp + resolve + canopyBonus}`, tagKind: 'evolve', playable: true };
    }
    if (fighter.unit.lineId === def.id) {
      if (fighter.unit.level < 3) {
        const cur = Data.getUnitStage(def.id, fighter.unit.level);
        const nxt = Data.getUnitStage(def.id, fighter.unit.level + 1);
        return { previewLevel: fighter.unit.level + 1, tagText: `Lv.${fighter.unit.level + 1} ${nxt.atk}/${nxt.hp} • +${nxt.atk - cur.atk}/${nxt.hp - cur.hp + Data.EVO_HEAL}`, tagKind: 'evolve', playable: true };
      }
      return { previewLevel: 3, tagText: `Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, tagKind: 'apex', playable: true };
    }
    const stage = Data.getUnitStage(def.id, 1);
    return { previewLevel: 1, tagText: `Swap ${fighter.unit.atk}/${fighter.unit.hp} → ${stage.atk + resolve}/${stage.hp + resolve + canopyBonus}`, tagKind: 'replace', playable: true };
  }

  function getSlotEl(side) { return side === 'player' ? dom.playerSlot : dom.rivalSlot; }
  function getAvatarEl(side) { return side === 'player' ? dom.playerAvatar : dom.rivalAvatar; }
  function getCenterInLayer(el) {
    const sr = dom.fxLayer.getBoundingClientRect(); const r = el.getBoundingClientRect();
    return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2 };
  }
  function showCallout(text, colorClass, fromRemote) {
    clearTimeout(calloutTimer);
    dom.centerCallout.className = 'center-callout'; dom.centerCallout.textContent = text;
    void dom.centerCallout.offsetWidth;
    dom.centerCallout.classList.add('is-visible');
    if (colorClass === 'red') dom.centerCallout.classList.add('is-red');
    if (colorClass === 'green') dom.centerCallout.classList.add('is-green');
    calloutTimer = setTimeout(() => dom.centerCallout.classList.remove('is-visible'), 950);
    if (!fromRemote) emitGuestFx({ kind: 'callout', text, color: colorClass });
  }
  function spawnFloatNumber(targetEl, text, kind, offsetY = 0, fromRemote) {
    if (!dom.fxLayer || !targetEl) return;
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = `float-num float-num--${kind}`; el.textContent = text;
    el.style.left = `${pos.x}px`; el.style.top = `${pos.y + offsetY}px`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'float', target: flipTargetKey(k), text, fkind: kind, offsetY });
    }
  }
  function spawnSparks(targetEl, colors, count = 14, fromRemote, diamond = false) {
    if (!dom.fxLayer || !targetEl) return;
    const pos = getCenterInLayer(targetEl);
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span'); sp.className = diamond ? 'burst-spark burst-spark--diamond' : 'burst-spark';
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const d = diamond ? (52 + Math.random() * 88) : (36 + Math.random() * 58);
      const sz = diamond ? (6 + Math.random() * 9) : (5 + Math.random() * 7);
      sp.style.width = `${sz}px`; sp.style.height = `${sz}px`;
      sp.style.left = `${pos.x - sz / 2}px`; sp.style.top = `${pos.y - sz / 2}px`;
      sp.style.background = colors[i % colors.length];
      sp.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      sp.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      dom.fxLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'sparks', target: flipTargetKey(k), colors, count, diamond });
    }
  }
  function spawnScreenFlash(color, strong = false, fromRemote) {
    const el = document.createElement('div');
    el.className = strong ? 'fx-screen-flash fx-screen-flash--strong' : 'fx-screen-flash';
    el.style.background = `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 74%)`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1000);
    if (!fromRemote) emitGuestFx({ kind: 'flash', color, strong });
  }
  function spawnShockwave(targetEl, color, epic = false, fromRemote) {
    if (!dom.fxLayer || !targetEl) return;
    const pos = getCenterInLayer(targetEl);
    const makeRing = (delay, size) => {
      setTimeout(() => {
        if (!dom.fxLayer || !state) return;
        const ring = document.createElement('div');
        ring.className = 'fx-shockwave';
        ring.style.width = `${size}px`; ring.style.height = `${size}px`;
        ring.style.left = `${pos.x}px`; ring.style.top = `${pos.y}px`;
        ring.style.borderColor = color; ring.style.color = color;
        dom.fxLayer.appendChild(ring);
        setTimeout(() => ring.remove(), 860);
      }, delay);
    };
    makeRing(0, 96);
    if (epic) makeRing(140, 128);
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'ring', target: flipTargetKey(k), color, epic });
    }
  }
  function spawnGodRays(targetEl, color, fromRemote) {
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = 'fx-god-rays';
    el.style.left = `${pos.x}px`; el.style.top = `${pos.y}px`;
    if (color) el.style.filter = `drop-shadow(0 0 18px ${color})`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1200);
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'rays', target: flipTargetKey(k), color });
    }
  }
  function spawnFrostRing(targetEl, fromRemote) {
    if (!dom.fxLayer || !targetEl) return;
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = 'fx-frost-ring';
    el.style.left = `${pos.x}px`; el.style.top = `${pos.y}px`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 680);
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'frost', target: flipTargetKey(k) });
    }
  }
  function spawnVictoryConfetti(faction) {
    if (!dom.fxLayer) return;
    const palette = faction === 'dragons'
      ? ['#ffd43b', '#ff922b', '#ff4d4f', '#fff3bf']
      : ['#51cf66', '#a9e34b', '#ffd43b', '#e9fac8'];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement('span');
      p.className = 'fx-confetti';
      const w = 6 + Math.random() * 6;
      const h = 8 + Math.random() * 8;
      p.style.width = `${w}px`; p.style.height = `${h}px`;
      p.style.left = `${6 + Math.random() * 88}%`;
      p.style.background = palette[i % palette.length];
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      p.style.setProperty('--dy', `${420 + Math.random() * 340}px`);
      p.style.setProperty('--rot', `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540)}deg`);
      p.style.setProperty('--dur', `${1.3 + Math.random() * 1.1}s`);
      p.style.setProperty('--delay', `${(Math.random() * 0.35).toFixed(2)}s`);
      dom.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 2900);
    }
  }
  function spawnSlashFX(targetEl, color, fromRemote, altAngle = false) {
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = altAngle ? 'fx-slash fx-slash--alt' : 'fx-slash';
    el.style.left = `${pos.x}px`; el.style.top = `${pos.y}px`;
    if (color) el.style.background = `linear-gradient(90deg, transparent, #fffce0 30%, ${color} 70%, transparent)`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 480);
    if (!fromRemote) {
      const k = targetToKey(targetEl);
      if (k) emitGuestFx({ kind: 'slash', target: flipTargetKey(k), color, altAngle });
    }
  }
  function shakeScreen(big = false, fromRemote) {
    dom.shell.classList.remove('is-shaking', 'is-shaking-big');
    void dom.shell.offsetWidth;
    dom.shell.classList.add(big ? 'is-shaking-big' : 'is-shaking');
    setTimeout(() => dom.shell.classList.remove('is-shaking', 'is-shaking-big'), 500);
    if (!fromRemote) emitGuestFx({ kind: 'shake', big });
  }
  function pulseAnim(el, cls, ms = 600, fromRemote) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
    if (!fromRemote) {
      const k = targetToKey(el);
      if (k) {
        const flippedCls = cls === 'anim-lunge-up' ? 'anim-lunge-down' : cls === 'anim-lunge-down' ? 'anim-lunge-up' : cls;
        emitGuestFx({ kind: 'pulse', target: flipTargetKey(k), cls: flippedCls, ms });
      }
    }
  }

  function damageUnit(side, rawDmg) {
    const fighter = state[side];
    if (!fighter.unit || rawDmg <= 0) return { dealt: 0, blocked: 0, evaded: false };
    const chilled = isSideChilled(side);
    if (fighter.unit.evadeReady && !chilled) {
      fighter.unit.evadeReady = false;
      const slot = getSlotEl(side === 'player' ? 'player' : 'rival');
      spawnSparks(slot, ['#e8ffad', '#ffffff', '#63e6be'], 12, false, true);
      spawnFloatNumber(slot, 'EVADED!', 'buff', -22);
      Audio.SFX.swiftStrike(); emitGuestFx({ kind: 'sfx', name: 'swiftStrike' });
      logAction(`${side === 'player' ? 'Your' : 'Rival'} unit evaded ${rawDmg} DMG!`, 'green');
      triggerShrineHeal(side);
      renderLane(side === 'player' ? 'player' : 'rival');
      return { dealt: 0, blocked: 0, evaded: true };
    }
    const def = Data.getCardDef(fighter.unit.lineId);
    const stage = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
    const armor = (!chilled && def && def.ability === 'armor') ? stage.abilityVal : 0;
    const dealt = armor > 0 ? Math.max(1, rawDmg - armor) : rawDmg;
    fighter.unit.hp -= dealt;
    return { dealt, blocked: rawDmg - dealt, evaded: false };
  }

  function renderAll() {
    if (!state) return;
    applyBiomeUI();
    renderHud(); renderLane('rival'); renderLane('player'); renderHand(); renderSelectionBar();
    if (dom.btnEmote) dom.btnEmote.classList.toggle('hidden', !isOnline());
    if (!isOnline() && dom.emotePopover) dom.emotePopover.classList.add('hidden');
    syncTurnTimer();
    updateCoachTip();
    scheduleGuestSync();
  }

  function renderHud() {
    const pl = state.player; const ai = state.ai;
    const plDeckLen = typeof pl.deckCount === 'number' ? pl.deckCount : pl.deck.length;
    const aiDeckLen = typeof ai.deckCount === 'number' ? ai.deckCount : ai.deck.length;
    dom.playerHpNum.textContent = Math.max(0, pl.hp);
    dom.playerHpFill.style.width = `${Math.max(0, (pl.hp / pl.maxHp) * 100)}%`;
    dom.playerHpFill.classList.toggle('is-low', pl.hp <= 6);
    if (dom.shell) dom.shell.classList.toggle('is-player-low', pl.hp > 0 && pl.hp <= 6 && state.phase !== 'game_over');
    dom.playerDeckCount.textContent = plDeckLen;
    const plRes = Data.getResolveBonus(pl);
    dom.playerResolveChip.classList.toggle('hidden', plRes <= 0);
    dom.playerResolveChip.textContent = `★+${plRes}`;

    dom.rivalHpNum.textContent = Math.max(0, ai.hp);
    dom.rivalHpFill.style.width = `${Math.max(0, (ai.hp / ai.maxHp) * 100)}%`;
    dom.rivalHpFill.classList.toggle('is-low', ai.hp <= 6);
    dom.rivalDeckCount.textContent = aiDeckLen;
    const aiRes = Data.getResolveBonus(ai);
    dom.rivalResolveChip.classList.toggle('hidden', aiRes <= 0);
    dom.rivalResolveChip.textContent = `★+${aiRes}`;

    dom.rivalHandStrip.innerHTML = '';
    for (let i = 0; i < ai.hand.length; i++) dom.rivalHandStrip.appendChild(Art.createCardBack(ai.faction));

    const isFinal = state.round >= Data.MAX_ROUNDS;
    dom.roundLabel.textContent = isFinal ? `FINAL ${state.round}/${Data.MAX_ROUNDS}` : `R${state.round}/${Data.MAX_ROUNDS}`;
    if (dom.clashDivider) dom.clashDivider.classList.toggle('is-final', isFinal);
    dom.turnPill.classList.remove('is-player', 'is-rival', 'is-clash', 'is-final');
    if (isFinal) dom.turnPill.classList.add('is-final');
    if (state.phase === 'player_turn') { dom.turnPill.classList.add('is-player'); dom.turnText.textContent = 'YOUR TURN'; }
    else if (state.phase === 'ai_turn') { dom.turnPill.classList.add('is-rival'); dom.turnText.textContent = isOnline() ? 'OPPONENT' : 'RIVAL TURN'; }
    else if (state.phase === 'combat') { dom.turnPill.classList.add('is-clash'); dom.turnText.textContent = 'CLASH!'; }
    else if (state.phase === 'game_over') { dom.turnText.textContent = 'FINISH'; }
    else { dom.turnText.textContent = 'PLAYING'; }
  }

  function renderLane(side) {
    const fighter = state[side === 'rival' ? 'ai' : side];
    if (!fighter) return;
    const slot = getSlotEl(side);
    slot.classList.remove('is-target-summon', 'is-target-evolve', 'is-target-damage');
    if (fighter.unit) {
      slot.innerHTML = '';
      slot.appendChild(Art.createCardElement({
        cardId: fighter.unit.lineId,
        mode: 'board',
        unitState: fighter.unit,
        isFoil: isFoilCard(fighter, fighter.unit.lineId),
        isChilled: isSideChilled(side === 'rival' ? 'ai' : side)
      }));
    } else {
      const crest = fighter.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
      slot.innerHTML = `<div class="slot-empty-ring"><span class="slot-crest">${crest}</span><span class="slot-label">${side === 'player' ? 'Your Lane' : 'Rival Lane'}</span></div>`;
    }
    if (state.phase === 'player_turn' && state.selectedIdx >= 0) {
      const def = Data.getCardDef(state.player.hand[state.selectedIdx]);
      if (def) {
        let pillText = null; let isDanger = false;
        if (side === 'player' && def.type === 'unit') {
          if (state.player.unit && state.player.unit.lineId === def.id) {
            slot.classList.add('is-target-evolve');
            pillText = state.player.unit.level < 3 ? `▲ EVOLVE LV.${state.player.unit.level + 1}` : `▲ APEX +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`;
          } else {
            slot.classList.add('is-target-summon');
            pillText = state.player.unit ? '▲ SWAP UNIT' : '▲ SUMMON HERE';
          }
        } else if (side === 'player' && def.type === 'spell' && (def.target === 'ally_unit' || def.target === 'self_player')) {
          if (state.player.unit || def.target === 'self_player') {
            slot.classList.add('is-target-summon');
            pillText = def.effectType === 'heal_player' ? `▲ HEAL +${def.value} LIFE` : '▲ CAST HERE';
          }
        } else if (side === 'rival' && def.type === 'spell' && def.target === 'enemy_or_player') {
          slot.classList.add('is-target-damage'); isDanger = true;
          pillText = fighter.unit ? '▲ HIT ENEMY' : '▲ HIT RIVAL';
        }
        if (pillText) {
          const pill = document.createElement('div');
          pill.className = isDanger ? 'slot-target-pill slot-target-pill--danger' : 'slot-target-pill';
          pill.textContent = pillText;
          slot.appendChild(pill);
        }
      }
    }
  }

  function renderHand() {
    dom.handFan.innerHTML = '';
    const locked = state.phase !== 'player_turn';
    state.player.hand.forEach((cardId, idx) => {
      const meta = getHandCardPreviewMeta(state.player, cardId);
      const wrap = document.createElement('div');
      wrap.className = 'hand-slot';
      if (locked) wrap.classList.add('is-locked');
      if (!meta.playable) wrap.classList.add('is-disabled');
      if (state.selectedIdx === idx) wrap.classList.add('is-selected');
      if (newlyDrawnSlot === idx) wrap.classList.add('is-entering');
      if (!locked && state.player.unit && state.player.unit.lineId === cardId) wrap.classList.add('can-evolve');
      wrap.appendChild(Art.createCardElement({
        cardId, mode: 'hand', previewLevel: meta.previewLevel, tagText: meta.tagText, tagKind: meta.tagKind,
        disabled: !meta.playable, selected: state.selectedIdx === idx,
        isFoil: isFoilCard(state.player, cardId)
      }));
      attachCardPointerHandlers(wrap, idx, cardId, meta.playable);
      dom.handFan.appendChild(wrap);
    });
    newlyDrawnSlot = -1;
  }

  function renderSelectionBar() {
    dom.selectionText.className = 'selection-text'; dom.selectionText.innerHTML = '';
    if (state.phase === 'game_over') { dom.selectionText.textContent = 'Match complete'; return; }
    if (state.phase === 'ai_turn') { dom.selectionText.textContent = isOnline() ? 'Waiting for opponent to play…' : 'Rival is choosing a card…'; return; }
    if (state.phase === 'combat') { dom.selectionText.classList.add('is-action'); dom.selectionText.textContent = `Clash! Higher HP after R${Data.MAX_ROUNDS} wins.`; return; }
    if (state.phase !== 'player_turn') { dom.selectionText.textContent = 'Resolving action…'; return; }

    if (!state.player.hand.some((id) => isCardPlayable(state.player, id))) {
      dom.selectionText.classList.add('is-warn'); dom.selectionText.textContent = 'Need a unit.';
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'deck-cycle-btn'; btn.textContent = 'Cycle Hand';
      btn.addEventListener('click', handleCyclePass); dom.selectionText.appendChild(btn); return;
    }
    if (state.selectedIdx < 0) {
      dom.selectionText.textContent = state.round === Data.MAX_ROUNDS ? 'FINAL ROUND! Highest HP wins' : state.actedThisRound.ai ? 'Counter rival! Tap or drag a card' : 'Tap or drag a card to play';
      return;
    }
    const def = Data.getCardDef(state.player.hand[state.selectedIdx]);
    if (!def) return;
    dom.selectionText.classList.add('is-action');
    const resolve = Data.getResolveBonus(state.player);
    if (def.type === 'unit') {
      const u = state.player.unit;
      if (!u) dom.selectionText.textContent = `${Data.getUnitAbilityDesc(def.id, 1)}${resolve > 0 ? ` (+${resolve}/+${resolve} Resolve!)` : ''}`;
      else if (u.lineId === def.id && u.level < 3) dom.selectionText.textContent = `Evolve Lv.${u.level + 1}: ${Data.getUnitAbilityDesc(def.id, u.level + 1)}`;
      else if (u.lineId === def.id) dom.selectionText.textContent = `Apex Surge: +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`;
      else { dom.selectionText.classList.remove('is-action'); dom.selectionText.classList.add('is-warn'); dom.selectionText.textContent = `Swap Lv.${u.level} unit for ${Data.getUnitStage(def.id, 1).name}`; }
      if (state.ai.unit) {
        let previewAtk = 0;
        let previewHp = 0;
        if (!u) {
          const stage = Data.getUnitStage(def.id, 1);
          previewAtk = stage.atk + resolve; previewHp = stage.hp + resolve + getLv1HpBonus();
        } else if (u.lineId === def.id && u.level < 3) {
          const stage = Data.getUnitStage(def.id, u.level + 1);
          previewAtk = u.atk + (stage.atk - Data.getUnitStage(def.id, u.level).atk);
          previewHp = u.hp + (stage.hp - Data.getUnitStage(def.id, u.level).hp) + Data.EVO_HEAL;
        } else if (u.lineId === def.id) {
          previewAtk = u.atk + Data.OVERCHARGE_ATK; previewHp = u.hp + Data.OVERCHARGE_HP + Data.EVO_HEAL;
        } else {
          const stage = Data.getUnitStage(def.id, 1);
          previewAtk = stage.atk + resolve; previewHp = stage.hp + resolve + getLv1HpBonus();
        }
        const rival = state.ai.unit;
        const rivalDef = Data.getCardDef(rival.lineId);
        const rivalStage = Data.getUnitStage(rival.lineId, rival.level);
        const ourDef = Data.getCardDef(def.id);
        const ourAbility = ourDef && ourDef.ability;
        const rivalAbility = rivalDef && rivalDef.ability;
        const rivalChilled = ourAbility === 'chill';
        const weChilled = rivalAbility === 'chill';
        const rivalArmor = (!rivalChilled && rivalAbility === 'armor') ? rivalStage.abilityVal : 0;
        const ourLv = u && u.lineId === def.id ? Math.min(3, u.level + 1) : 1;
        const ourSt = Data.getUnitStage(def.id, ourLv);
        const ourArmor = (!weChilled && ourAbility === 'armor') ? ourSt.abilityVal : 0;
        const rivalEvades = !rivalChilled && Boolean(rival.evadeReady);
        const weEvade = !weChilled && (ourAbility === 'evade');
        const rivalHit = rivalEvades ? 0 : (rivalArmor > 0 ? Math.max(1, previewAtk - rivalArmor) : previewAtk);
        const expectedRivalHit = weEvade ? 0 : (ourArmor > 0 ? Math.max(1, rival.atk - ourArmor) : rival.atk);
        const flags = [];
        if (ourAbility === 'chill') flags.push('CHILLS RIVAL');
        if (rivalAbility === 'chill') flags.push('CHILLED!');
        if (!weChilled && ourAbility === 'swift') flags.push('YOU FIRST');
        else if (!rivalChilled && rivalAbility === 'swift') flags.push('RIVAL FIRST');
        if (!weChilled && ourAbility === 'riptide') flags.push('WEAKEN ENEMY');
        if (!rivalChilled && rivalAbility === 'riptide') flags.push('RIVAL WEAKENS');
        if (!weChilled && ourAbility === 'thorns') flags.push(`THORNS ${ourSt.abilityVal}`);
        if (!rivalChilled && rivalAbility === 'thorns') flags.push(`RIVAL THORNS ${rivalStage.abilityVal}`);
        if (!weChilled && ourAbility === 'cleave') flags.push(`2ND BITE ${ourSt.abilityVal}`);
        if (!rivalChilled && rivalAbility === 'cleave') flags.push(`RIVAL 2ND BITE ${rivalStage.abilityVal}`);
        if (!weChilled && ourAbility === 'crush') flags.push('CRUSH');
        if (!rivalChilled && rivalAbility === 'crush') flags.push('RIVAL CRUSH');
        if (rivalEvades) flags.push('RIVAL EVADES');
        const flagsText = flags.length ? ` • ${flags.join(' • ')}` : '';
        dom.selectionText.textContent += ` • Clash: ${previewAtk}/${previewHp} vs ${rival.atk}/${rival.hp} (hit ${rivalHit}, take ${expectedRivalHit})${flagsText}`;
        // Scannable clash outcome chip (factors Swift, Thorns & Double Bite)
        const weKill = rivalHit >= rival.hp;
        const ourFirstStrike = !weChilled && ourAbility === 'swift' && !(!rivalChilled && rivalAbility === 'swift');
        const rivalThornsDmg = (!rivalChilled && rivalAbility === 'thorns' && rivalHit > 0) ? rivalStage.abilityVal : 0;
        const rivalCleaveDmg = (!rivalChilled && rivalAbility === 'cleave') ? rivalStage.abilityVal : 0;
        const weTakeIfHit = expectedRivalHit + rivalCleaveDmg;
        const theyKill = ourFirstStrike
          ? (rivalThornsDmg >= previewHp || (!weKill && weTakeIfHit + rivalThornsDmg >= previewHp))
          : (weTakeIfHit + rivalThornsDmg >= previewHp);
        const pill = document.createElement('span');
        if (weKill && !theyKill) {
          pill.className = 'clash-outcome-pill clash-outcome-pill--win';
          pill.textContent = '★ KILL!';
        } else if (weKill && theyKill) {
          pill.className = 'clash-outcome-pill clash-outcome-pill--trade';
          pill.textContent = '⇄ TRADE';
        } else if (!weKill && theyKill) {
          pill.className = 'clash-outcome-pill clash-outcome-pill--lose';
          pill.textContent = '⚠ KO RISK';
        } else {
          pill.className = 'clash-outcome-pill clash-outcome-pill--win';
          pill.textContent = '🛡 LIVE';
        }
        dom.selectionText.appendChild(pill);
      }
    } else {
      let preview = `${def.name}: ${def.desc}`;
      if (state.ai.unit && (def.effectType === 'damage_enemy' || def.effectType === 'tide_strike' || def.effectType === 'burn_both' || def.effectType === 'dmg_and_buff')) {
        const enemy = state.ai.unit;
        const enemyDef = Data.getCardDef(enemy.lineId);
        const enemyStage = Data.getUnitStage(enemy.lineId, enemy.level);
        const enemyChilled = isSideChilled('ai');
        const weaken = def.weaken ? ` • weaken -${def.weaken}` : '';
        if (!enemyChilled && enemy.evadeReady) {
          preview = `${def.name}: EVADED (0 DMG) by ${enemyDef.stages[enemy.level - 1].name}${weaken}`;
        } else {
          const armor = (!enemyChilled && enemyDef && enemyDef.ability === 'armor') ? enemyStage.abilityVal : 0;
          const dealt = armor > 0 ? Math.max(1, def.value - armor) : def.value;
          preview = `${def.name}: ${dealt} DMG to ${enemyDef.stages[enemy.level - 1].name}${weaken}`;
        }
      } else if (!state.ai.unit && def.target === 'enemy_or_player') {
        preview = `${def.name}: deal ${def.faceValue || def.value} to rival`;
      } else if (def.effectType === 'heal_player') {
        const gain = Math.min(state.player.maxHp - state.player.hp, def.value + getHealBonus());
        preview = `${def.name}: restore ${gain} LIFE`;
      }
      dom.selectionText.textContent = preview;
    }
  }

  function attachCardPointerHandlers(wrap, idx, cardId, playable) {
    let longPressTimer = null;
    let lpStartX = 0;
    let lpStartY = 0;
    const clearLP = () => { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } };

    wrap.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      clearLP();
      if (Zoom && state) {
        const meta = getHandCardPreviewMeta(state.player, cardId);
        Zoom.open({ cardId, level: meta.previewLevel, isFoil: isFoilCard(state.player, cardId) });
      }
    });
    wrap.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      lpStartX = e.clientX; lpStartY = e.clientY;
      Audio.unlock();
      if (Zoom) {
        longPressTimer = setTimeout(() => {
          longPressTimer = null;
          if (!state || (dragState && dragState.moved)) return;
          if (dragState) { dragState.zoomed = true; }
          const meta = getHandCardPreviewMeta(state.player, cardId);
          Zoom.open({ cardId, level: meta.previewLevel, isFoil: isFoilCard(state.player, cardId) });
        }, 430);
      }
      if (!state || state.phase !== 'player_turn') return;
      if (!playable) { Audio.SFX.error(); showCallout('SUMMON A UNIT FIRST', 'red'); return; }
      e.preventDefault(); wrap.setPointerCapture(e.pointerId);
      dragState = { pointerId: e.pointerId, idx, cardId, startX: e.clientX, startY: e.clientY, moved: false, zoomed: false, ghost: null, wrapEl: wrap };
    });
    wrap.addEventListener('pointermove', (e) => {
      if (longPressTimer && Math.hypot(e.clientX - lpStartX, e.clientY - lpStartY) > 10) clearLP();
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      if (dragState.zoomed) return;
      if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 12) {
        dragState.moved = true; state.selectedIdx = idx; renderLane('player'); renderLane('rival'); renderSelectionBar();
        wrap.classList.add('is-dragging');
        const meta = getHandCardPreviewMeta(state.player, cardId);
        const ghost = Art.createCardElement({ cardId, mode: 'hand', previewLevel: meta.previewLevel, tagText: meta.tagText, tagKind: meta.tagKind, isFoil: isFoilCard(state.player, cardId) });
        ghost.classList.add('drag-ghost'); dom.dragGhostLayer.appendChild(ghost); dragState.ghost = ghost;
      }
      if (dragState.moved && dragState.ghost) {
        dragState.ghost.style.left = `${e.clientX}px`; dragState.ghost.style.top = `${e.clientY}px`;
        const sr = dom.shell.getBoundingClientRect(); const isOver = e.clientY < sr.top + sr.height * 0.68;
        const d = Data.getCardDef(dragState.cardId);
        dom.playerSlot.classList.toggle('is-drop-hover', Boolean(isOver && d && d.target !== 'enemy_or_player'));
        dom.rivalSlot.classList.toggle('is-drop-hover', Boolean(isOver && d && d.target === 'enemy_or_player'));
      }
    });
    const endDrag = (e) => {
      clearLP();
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const info = dragState; dragState = null;
      dom.playerSlot.classList.remove('is-drop-hover'); dom.rivalSlot.classList.remove('is-drop-hover');
      if (info.ghost) info.ghost.remove(); info.wrapEl.classList.remove('is-dragging');
      if (info.zoomed) return;
      const sr = dom.shell.getBoundingClientRect();
      if (info.moved) { if (e.clientY < sr.top + sr.height * 0.68) playPlayerCard(info.idx); else renderAll(); }
      else { if (state.selectedIdx === info.idx) playPlayerCard(info.idx); else { Audio.SFX.select(); state.selectedIdx = info.idx; renderAll(); } }
    };
    wrap.addEventListener('pointerup', endDrag); wrap.addEventListener('pointercancel', endDrag);
  }

  function handleLaneClick(side) {
    if (!state || state.phase !== 'player_turn' || state.selectedIdx < 0) return;
    const def = Data.getCardDef(state.player.hand[state.selectedIdx]); if (!def) return;
    if (side === 'player' && def.target !== 'enemy_or_player') playPlayerCard(state.selectedIdx);
    else if (side === 'rival' && def.target === 'enemy_or_player') playPlayerCard(state.selectedIdx);
  }

  async function handleCyclePass() {
    if (!state || state.phase !== 'player_turn') return;
    if (isGuest()) {
      state.phase = 'animating'; renderHud(); renderHand(); renderSelectionBar();
      MP.sendReliable({ type: 'ACTION', action: 'cycle_hand' });
      return;
    }
    const myEpoch = matchEpoch;
    state.phase = 'animating';
    state.player.discard.push(state.player.hand.splice(0, 1)[0]);
    drawCard(state.player); newlyDrawnSlot = state.player.hand.length - 1;
    state.actedThisRound.player = true;
    showCallout('CARD CYCLED', 'green'); Audio.SFX.draw(); renderAll();
    await wait(300); if (myEpoch !== matchEpoch || !state) return;
    await advanceAfterAction();
  }
  async function playPlayerCard(handIdx) {
    if (!state || state.phase !== 'player_turn') return;
    const cardId = state.player.hand[handIdx];
    if (!cardId || !isCardPlayable(state.player, cardId)) return;
    if (isGuest()) {
      state.phase = 'animating'; state.selectedIdx = -1;
      renderHud(); renderHand(); renderSelectionBar();
      MP.sendReliable({ type: 'ACTION', action: 'play_card', handIdx });
      return;
    }
    const myEpoch = matchEpoch;
    state.phase = 'animating'; state.selectedIdx = -1;
    state.player.hand.splice(handIdx, 1); state.actedThisRound.player = true; renderAll();
    await resolveCardPlay('player', cardId);
    if (myEpoch !== matchEpoch || !state || checkGameOver()) return;
    await wait(160);
    if (myEpoch !== matchEpoch || !state) return;
    await advanceAfterAction();
  }
  async function runRemoteGuestAction(action, handIdx) {
    if (!isHost() || !state || state.phase !== 'ai_turn' || state.actedThisRound.ai) return;
    const myEpoch = matchEpoch;
    if (action === 'cycle_hand') {
      state.phase = 'animating';
      if (state.ai.hand.length > 0) state.ai.discard.push(state.ai.hand.splice(0, 1)[0]);
      drawCard(state.ai); state.actedThisRound.ai = true;
      showCallout('OPPONENT CYCLED', state.ai.faction === 'dragons' ? 'red' : 'green');
      emitGuestFx({ kind: 'sfx', name: 'draw' }); renderAll();
      await wait(280); if (myEpoch !== matchEpoch || !state) return;
      await advanceAfterAction();
      return;
    }
    if (action === 'play_card' && Number.isInteger(handIdx) && handIdx >= 0 && handIdx < state.ai.hand.length) {
      const cardId = state.ai.hand[handIdx];
      if (!cardId || !isCardPlayable(state.ai, cardId)) { sendGuestStateNow(); return; }
      state.phase = 'animating'; state.ai.hand.splice(handIdx, 1); state.actedThisRound.ai = true;
      renderAll();
      await resolveCardPlay('ai', cardId);
      if (myEpoch !== matchEpoch || !state || checkGameOver()) return;
      await wait(160); if (myEpoch !== matchEpoch || !state) return;
      await advanceAfterAction();
    }
  }
  async function runAiAction() {
    if (!state) return;
    if (isHost()) {
      state.phase = 'ai_turn'; renderAll();
      return;
    }
    const myEpoch = matchEpoch;
    state.phase = 'ai_turn'; renderHud(); renderHand(); renderSelectionBar();
    await wait(340); if (myEpoch !== matchEpoch || !state) return;
    const aiIdx = AI.chooseCardIndex(state, (state.boss && state.boss.difficulty) || (Prefs ? Prefs.get().aiDifficulty : 'normal')); state.actedThisRound.ai = true;
    if (aiIdx >= 0 && state.ai.hand[aiIdx]) {
      const cardId = state.ai.hand.splice(aiIdx, 1)[0];
      if (isCardPlayable(state.ai, cardId)) {
        await resolveCardPlay('ai', cardId);
        if (myEpoch !== matchEpoch || !state || checkGameOver()) return;
      } else state.ai.discard.push(cardId);
    }
    await wait(190); if (myEpoch !== matchEpoch || !state) return;
    await advanceAfterAction();
  }
  async function advanceAfterAction() {
    if (!state) return;
    const myEpoch = matchEpoch;
    if (state.actedThisRound.player && !state.actedThisRound.ai) { await runAiAction(); return; }
    if (state.actedThisRound.ai && !state.actedThisRound.player) { state.phase = 'player_turn'; renderAll(); return; }
    await resolveCombatPhase(); if (myEpoch !== matchEpoch || !state || checkGameOver()) return;
    await resolveEndOfRoundAbilities(); if (myEpoch !== matchEpoch || !state || checkGameOver()) return;
    if (state.round >= Data.MAX_ROUNDS) { finishByDecision(); return; }
    await wait(150); if (myEpoch !== matchEpoch || !state) return;
    state.round += 1; state.actedThisRound = { player: false, ai: false };
    state.firstActor = state.firstActor === 'player' ? 'ai' : 'player';
    if (drawCard(state.player)) newlyDrawnSlot = state.player.hand.length - 1;
    drawCard(state.ai); Audio.SFX.draw(); emitGuestFx({ kind: 'sfx', name: 'draw' });
    // Biome & Boss round-start events
    if (state.biome === 'eclipse' && state.round === 6) {
      spawnScreenFlash('rgba(160,70,255,0.6)', true);
      showCallout('🌑 BLOOD ECLIPSE: EXCESS ×2!', 'red');
      logAction('Blood Eclipse intensified! Excess combat DMG is now DOUBLED (×2)!', 'gold');
    }
    if (state.boss && (state.round === 3 || state.round === 6)) {
      if (state.boss.passiveId === 'chill_pulse' && state.player.unit) {
        state.player.bossChilledRound = state.round;
        if (Audio.SFX.chill) Audio.SFX.chill();
        spawnFrostRing(dom.playerSlot);
        spawnFloatNumber(dom.playerSlot, 'FROST PULSE!', 'note', -32);
        logAction(`${state.boss.name} triggered Frost Pulse — your unit is Chilled this round!`, 'red');
      } else if (state.boss.passiveId === 'swift_pulse' && state.ai.unit) {
        state.ai.unit.tempSwift = true;
        spawnFloatNumber(dom.rivalSlot, 'TAILWIND SWIFT!', 'buff', -30);
        logAction(`${state.boss.name} triggered Tailwind Ambush — rival unit has Swift!`, 'green');
      }
    }
    const isFinal = state.round === Data.MAX_ROUNDS;
    if (state.firstActor === 'ai') {
      state.phase = 'ai_turn';
      showCallout(isFinal ? 'FINAL ROUND • RIVAL FIRST' : `R${state.round}/${Data.MAX_ROUNDS} • RIVAL FIRST`, state.ai.faction === 'dragons' ? 'red' : 'green');
      renderAll(); await wait(260); if (myEpoch !== matchEpoch || !state) return;
      await runAiAction();
    } else {
      state.phase = 'player_turn';
      showCallout(isFinal ? 'FINAL ROUND • YOU FIRST' : `R${state.round}/${Data.MAX_ROUNDS} • YOU FIRST`, state.player.faction === 'dinos' ? 'green' : 'red');
      renderAll();
    }
  }

  async function triggerScorchIfPresent(side, lineId, level) {
    const def = Data.getCardDef(lineId); if (!def || def.ability !== 'scorch') return;
    if (isSideChilled(side)) {
      logAction('Scorch was silenced by Chill!', 'gold');
      return;
    }
    const oppSide = side === 'player' ? 'ai' : 'player';
    if (!state[oppSide].unit) return;
    const burnBonus = getBurnBonus();
    const rawScorch = Data.getUnitStage(lineId, level).abilityVal + burnBonus;
    const hit = damageUnit(oppSide, rawScorch);
    if (hit.evaded) { await wait(210); return; }
    const { dealt, blocked } = hit;
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    Audio.SFX.spellDamage('dragons');
    spawnSparks(oppSlot, ['#ffd24d', '#ff5a1f', '#cc141c'], 16);
    spawnShockwave(oppSlot, '#ff6e2b', false);
    spawnFloatNumber(oppSlot, blocked > 0 ? `SCORCH -${dealt} (🛡${blocked})` : `SCORCH -${dealt}${burnBonus ? ' 🔥' : ''}`, 'dmg', -24);
    logAction(`Scorch burned rival unit for ${dealt} DMG${burnBonus ? ' (Caldera +1)' : ''}${blocked > 0 ? ` (${blocked} blocked)` : ''}`, 'red');
    pulseAnim(oppSlot, dealt >= 5 ? 'anim-hit-heavy' : 'anim-hit', 240); renderLane(oppSide === 'player' ? 'player' : 'rival');
    if (side === 'player') state.stats.dmgDealt += dealt;
    else if (state.rivalStats) state.rivalStats.dmgDealt += dealt;
    emitGuestFx({ kind: 'sfx', name: 'spellDamage', arg: 'dragons' });
    await wait(220);
    if (state[oppSide].unit && state[oppSide].unit.hp <= 0) await destroyUnit(oppSide);
  }

  async function resolveCardPlay(side, cardId) {
    const actor = state[side]; const oppSide = side === 'player' ? 'ai' : 'player';
    const opponent = state[oppSide];
    const actorSlot = getSlotEl(side === 'player' ? 'player' : 'rival');
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    const def = Data.getCardDef(cardId);
    const colors = actor.faction === 'dragons' ? ['#ffd466', '#ff6e2b', '#ff2e2e'] : ['#e8ff99', '#49e075', '#1fa64b'];

    const actorLabel = side === 'player' ? 'You' : (isOnline() ? (actor.ownerName || 'Rival') : 'Rival');
    const logCol = actor.faction === 'dragons' ? 'red' : 'green';
    if (def.type === 'unit') {
      if (actor.unit && actor.unit.lineId === def.id) {
        if (actor.unit.level < 3) {
          const cur = Data.getUnitStage(def.id, actor.unit.level);
          const nxt = Data.getUnitStage(def.id, actor.unit.level + 1);
          actor.unit.level += 1;
          actor.unit.atk = Math.max(0, actor.unit.atk + (nxt.atk - cur.atk));
          actor.unit.hp += (nxt.hp - cur.hp) + Data.EVO_HEAL;
          if (def.ability === 'evade') actor.unit.evadeReady = true;
          if (side === 'player') state.stats.evolutions += 1;
          else if (state.rivalStats) state.rivalStats.evolutions += 1;
          const isLv3 = actor.unit.level >= 3;
          renderLane(side === 'player' ? 'player' : 'rival'); scheduleGuestSync();
          Audio.SFX.evolve(actor.unit.level); emitGuestFx({ kind: 'sfx', name: 'evolve', arg: actor.unit.level });
          if (isLv3) {
            haptic([35, 40, 75]);
            pulseAnim(actorSlot, 'anim-evolve-epic', 640);
            shakeScreen(true);
            spawnScreenFlash(actor.faction === 'dragons' ? 'rgba(255,190,60,0.85)' : 'rgba(220,255,120,0.82)', true);
            spawnGodRays(actorSlot, actor.faction === 'dragons' ? '#ff9d1c' : '#96f25c');
            spawnShockwave(actorSlot, '#ffe45e', true);
            spawnSparks(actorSlot, ['#fff8b8', '#ffd43b', ...colors], 30, false, true);
            showCallout(`★ LV.3 ${nxt.name.toUpperCase()}! ★`, actor.faction === 'dragons' ? 'red' : 'green');
          } else {
            pulseAnim(actorSlot, 'anim-evolve', 460);
            spawnScreenFlash('rgba(255,232,120,0.45)', false);
            spawnShockwave(actorSlot, '#ffe45e', false);
            spawnSparks(actorSlot, ['#fff4b0', '#ffc93b', ...colors], 20, false, true);
            showCallout(`EVOLVE: ${nxt.name}!`, actor.faction === 'dragons' ? 'red' : 'green');
          }
          spawnFloatNumber(actorSlot, `+${nxt.atk - cur.atk}/+${nxt.hp - cur.hp} • +${Data.EVO_HEAL} HP`, 'buff', -24);
          logAction(`${actorLabel} evolved ${nxt.name} to Lv.${actor.unit.level}! (+${Data.EVO_HEAL} HP)`, isLv3 ? 'gold' : logCol);
          // Option C: Once-per-match Lv.3 Evolution Milestone Burst!
          let burstEnemyDied = false;
          if (isLv3 && !actor.apexBurstUsed) {
            actor.apexBurstUsed = true;
            if (actor.faction === 'dinos') {
              const boost = Data.APEX_BURST_DINO_ATK ?? 0;
              if (boost > 0) actor.unit.atk += boost;
              actor.unit.tempSwift = true;
              renderLane(side === 'player' ? 'player' : 'rival');
              spawnFloatNumber(actorSlot, boost > 0 ? `STAMPEDE! +${boost} & SWIFT` : 'STAMPEDE! SWIFT!', 'buff', -44);
              logAction(`★ STAMPEDE! First Lv.3 granted ${boost > 0 ? `+${boost} ATK & ` : ''}Swift!`, 'gold');
            } else {
              const uDmg = Data.APEX_BURST_DRG_UNIT_DMG ?? 2;
              const fDmg = Data.APEX_BURST_DRG_FACE_DMG ?? 2;
              if (opponent.unit) {
                const bHit = damageUnit(oppSide, uDmg);
                if (!bHit.evaded) {
                  spawnShockwave(oppSlot, '#ff6b2b', false);
                  spawnFloatNumber(oppSlot, `CATACLYSM -${bHit.dealt}`, 'dmg', -38);
                  pulseAnim(oppSlot, bHit.dealt >= 5 ? 'anim-hit-heavy' : 'anim-hit', 240);
                  if (side === 'player') state.stats.dmgDealt += bHit.dealt;
                  else if (state.rivalStats) state.rivalStats.dmgDealt += bHit.dealt;
                  renderLane(oppSide === 'player' ? 'player' : 'rival');
                  if (opponent.unit.hp <= 0) burstEnemyDied = true;
                }
                logAction(`★ CATACLYSM! First Lv.3 blasted enemy unit (${bHit.evaded ? 'EVADED' : `${bHit.dealt} DMG`}) & rival for ${fDmg} DMG!`, 'gold');
              } else {
                logAction(`★ CATACLYSM! First Lv.3 hit rival for ${fDmg} DMG!`, 'gold');
              }
              applyPlayerDamage(oppSide, fDmg, 'spell');
              if (side === 'player') state.stats.dmgDealt += fDmg;
              else if (state.rivalStats) state.rivalStats.dmgDealt += fDmg;
            }
          }
          actor.discard.push(cardId); renderHud(); await wait(isLv3 ? 620 : 420);
          if (burstEnemyDied && state[oppSide].unit && state[oppSide].unit.hp <= 0) await destroyUnit(oppSide);
          await triggerScorchIfPresent(side, def.id, actor.unit.level);
          return;
        }
        actor.unit.atk += Data.OVERCHARGE_ATK;
        actor.unit.hp += Data.OVERCHARGE_HP + Data.EVO_HEAL;
        if (def.ability === 'evade') actor.unit.evadeReady = true;
        renderLane(side === 'player' ? 'player' : 'rival'); scheduleGuestSync();
        Audio.SFX.evolve(3); emitGuestFx({ kind: 'sfx', name: 'evolve', arg: 3 });
        pulseAnim(actorSlot, 'anim-evolve-epic', 580);
        shakeScreen(true);
        spawnScreenFlash('rgba(255,214,82,0.78)', true);
        spawnGodRays(actorSlot, '#ffd43b');
        spawnShockwave(actorSlot, '#ffe45e', true);
        spawnSparks(actorSlot, ['#fff8c4', '#ffae33', '#ffffff'], 26, false, true);
        spawnFloatNumber(actorSlot, `APEX +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, 'buff', -18);
        showCallout('★ APEX SURGE! ★', actor.faction === 'dragons' ? 'red' : 'green');
        logAction(`${actorLabel} triggered Apex Surge (+${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP} & +${Data.EVO_HEAL} HP)!`, 'gold');
        actor.discard.push(cardId); renderHud(); await wait(540);
        await triggerScorchIfPresent(side, def.id, 3);
        return;
      }
      if (actor.unit) actor.discard.push(actor.unit.lineId);
      const s1 = Data.getUnitStage(def.id, 1); const resolve = Data.getResolveBonus(actor);
      const canopyBonus = getLv1HpBonus();
      actor.unit = { lineId: def.id, level: 1, atk: s1.atk + resolve, hp: s1.hp + resolve + canopyBonus, atkDebuff: 0, tempSwift: false, evadeReady: def.ability === 'evade' };
      renderLane(side === 'player' ? 'player' : 'rival');
      renderLane(oppSide === 'player' ? 'player' : 'rival');
      Audio.SFX.summon(actor.faction); emitGuestFx({ kind: 'sfx', name: 'summon', arg: actor.faction }); pulseAnim(actorSlot, 'anim-enter', 240);
      spawnSparks(actorSlot, resolve > 0 ? ['#fff5b0', '#ffcf3d', ...colors] : colors, resolve > 0 ? 18 : 12);
      if (resolve > 0) spawnFloatNumber(actorSlot, `RESOLVE +${resolve}/+${resolve}`, 'buff', -22);
      if (canopyBonus > 0) spawnFloatNumber(actorSlot, 'CANOPY +1 HP', 'heal', -8);
      if (side === 'ai') showCallout(resolve > 0 ? `${s1.name} (+${resolve})` : s1.name, actor.faction === 'dragons' ? 'red' : 'green');
      logAction(`${actorLabel} played ${s1.name} (${actor.unit.atk}/${actor.unit.hp}, ${Data.getUnitAbilityLabel(def.id, 1)})${resolve > 0 ? ` • Resolve +${resolve}` : ''}${canopyBonus ? ' • Canopy +1 HP' : ''}`, logCol);
      renderHud(); await wait(290);
      await triggerScorchIfPresent(side, def.id, 1);
      return;
    }

    // Spells
    actor.discard.push(cardId);
    const ef = def.effectType;
    showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
    logAction(`${actorLabel} cast ${def.name} (${def.shortEffect})`, logCol);
    const healBonus = getHealBonus();
    if (ef === 'heal_player') {
      const gained = Math.min(actor.maxHp - actor.hp, def.value + healBonus); actor.hp += gained;
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(getAvatarEl(side === 'player' ? 'player' : 'rival'), ['#a8ffbd', '#ffe57a', '#fff'], 14);
      const hpBadge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
      if (gained > 0) pulseAnim(hpBadge, 'is-heal-pop', 240);
      spawnFloatNumber(hpBadge, gained > 0 ? `+${gained} LIFE${healBonus ? ' 🌿' : ''}` : 'FULL HP', 'heal', 8);
    } else if (ef === 'buff_hp' && actor.unit) {
      actor.unit.hp += def.value;
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(actorSlot, ['#a8ffbd', '#3be073', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
    } else if (ef === 'buff_atk' && actor.unit) {
      actor.unit.atk += def.value;
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(actorSlot, ['#ffe673', '#ff9933', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} ATK`, 'buff', -14);
    } else if (ef === 'atk_and_face' && actor.unit) {
      actor.unit.atk += def.value;
      Audio.SFX.spellDamage(actor.faction); emitGuestFx({ kind: 'sfx', name: 'spellDamage', arg: actor.faction });
      spawnFloatNumber(actorSlot, `+${def.value} ATK`, 'buff', -14);
      applyPlayerDamage(oppSide, def.faceValue, 'spell');
      if (side === 'player') state.stats.dmgDealt += def.faceValue;
      else if (state.rivalStats) state.rivalStats.dmgDealt += def.faceValue;
    } else if (ef === 'grant_swift' && actor.unit) {
      actor.unit.atk += def.value; actor.unit.tempSwift = true;
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(actorSlot, ['#ffffb3', '#49e075', '#fff'], 18);
      spawnFloatNumber(actorSlot, `+${def.value} • SWIFT!`, 'buff', -16);
    } else if (ef === 'shield_heal' && actor.unit) {
      actor.unit.hp += def.value;
      const g = Math.min(actor.maxHp - actor.hp, def.lifeValue + healBonus); actor.hp += g;
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(actorSlot, ['#a8ffbd', '#ffe57a', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
      if (g > 0) { const hb = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge; pulseAnim(hb, 'is-heal-pop', 240); spawnFloatNumber(hb, `+${g} LIFE`, 'heal', 8); }
    } else if (ef === 'cleanse_heal' && actor.unit) {
      actor.unit.hp += def.value;
      const restored = actor.unit.atkDebuff || 0;
      if (restored > 0) { actor.unit.atk += restored; actor.unit.atkDebuff = 0; }
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); spawnSparks(actorSlot, ['#fff5b0', '#ff6e45', '#fff'], 18);
      spawnFloatNumber(actorSlot, restored > 0 ? `+${def.value} HP / +${restored} ATK` : `+${def.value} HP`, 'heal', -14);
    } else if (ef === 'buff_both_or_heal') {
      Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' });
      if (actor.unit) {
        actor.unit.atk += def.atkValue; actor.unit.hp += def.hpValue;
        spawnSparks(actorSlot, ['#ffe673', ...colors], 16);
        spawnFloatNumber(actorSlot, `+${def.atkValue}/+${def.hpValue}`, 'buff', -14);
      } else {
        const g = Math.min(actor.maxHp - actor.hp, def.lifeValue + healBonus); actor.hp += g;
        const hb = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
        if (g > 0) pulseAnim(hb, 'is-heal-pop', 240);
        spawnFloatNumber(hb, `+${g} LIFE`, 'heal', 8);
      }
    } else if (ef === 'damage_enemy' || ef === 'tide_strike' || ef === 'burn_both' || ef === 'dmg_and_buff') {
      Audio.SFX.spellDamage(actor.faction); emitGuestFx({ kind: 'sfx', name: 'spellDamage', arg: actor.faction });
      if (ef === 'tide_strike') {
        const g = Math.min(actor.maxHp - actor.hp, def.lifeValue + healBonus); actor.hp += g;
        if (g > 0) { const hb = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge; pulseAnim(hb, 'is-heal-pop', 240); spawnFloatNumber(hb, `+${g} LIFE`, 'heal', 8); }
      }
      if (opponent.unit) {
        const hit = damageUnit(oppSide, def.value);
        const { dealt, blocked, evaded } = hit;
        const wk = def.weaken || 0;
        if (wk > 0) {
          const drop = Math.min(opponent.unit.atk, wk);
          opponent.unit.atk -= drop; opponent.unit.atkDebuff = (opponent.unit.atkDebuff || 0) + drop;
        }
        if (!evaded) {
          spawnSparks(oppSlot, colors, 18);
          spawnFloatNumber(oppSlot, `-${dealt}${wk > 0 ? ` / -${wk} ATK` : ''}${blocked > 0 ? ` (🛡${blocked})` : ''}`, 'dmg', -12);
          pulseAnim(oppSlot, dealt >= 5 ? 'anim-hit-heavy' : 'anim-hit', 240); shakeScreen(false);
        } else if (wk > 0) {
          spawnFloatNumber(oppSlot, `EVADED • -${wk} ATK`, 'note', 4);
        }
        if (side === 'player') state.stats.dmgDealt += dealt;
        else if (state.rivalStats) state.rivalStats.dmgDealt += dealt;
        if (ef === 'burn_both') { applyPlayerDamage(oppSide, def.faceValue, 'spell'); if (side === 'player') state.stats.dmgDealt += def.faceValue; else if (state.rivalStats) state.rivalStats.dmgDealt += def.faceValue; }
        renderLane(oppSide === 'player' ? 'player' : 'rival');
        if (ef === 'dmg_and_buff' && actor.unit) { actor.unit.atk += def.atkValue; spawnFloatNumber(actorSlot, `+${def.atkValue} ATK`, 'buff', -14); }
        renderAll(); await wait(260);
        if (opponent.unit && opponent.unit.hp <= 0) await destroyUnit(oppSide);
        return;
      } else {
        const face = def.faceValue || def.value;
        applyPlayerDamage(oppSide, face, 'spell');
        if (side === 'player') state.stats.dmgDealt += face;
        else if (state.rivalStats) state.rivalStats.dmgDealt += face;
        if (ef === 'dmg_and_buff' && actor.unit) { actor.unit.atk += def.atkValue; spawnFloatNumber(actorSlot, `+${def.atkValue} ATK`, 'buff', -14); }
      }
    }
    renderAll(); await wait(310);
  }

  async function destroyUnit(side) {
    const myEpoch = matchEpoch;
    const fighter = state && state[side]; if (!fighter || !fighter.unit) return;
    const slot = getSlotEl(side === 'player' ? 'player' : 'rival');
    Audio.SFX.death(); emitGuestFx({ kind: 'sfx', name: 'death' }); pulseAnim(slot, 'anim-death', 310);
    spawnSparks(slot, fighter.faction === 'dragons' ? ['#ff5522', '#ffaa44'] : ['#54e37c', '#d8f078'], 20);
    await wait(270);
    if (myEpoch !== matchEpoch || !state || !state[side].unit) return;
    fighter.discard.push(fighter.unit.lineId); fighter.unit = null;
    renderLane(side === 'player' ? 'player' : 'rival');
    // Re-render opposing lane so CHILLED! badge clears immediately if a Chill unit died
    renderLane(side === 'player' ? 'rival' : 'player');
    scheduleGuestSync();
  }
  function applyPlayerDamage(side, amount, reason) {
    if (amount <= 0) return;
    state[side].hp = Math.max(0, state[side].hp - amount);
    const badge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
    pulseAnim(getAvatarEl(side === 'player' ? 'player' : 'rival'), 'is-hit', 260);
    pulseAnim(badge, 'is-dmg-pop', 240);
    const lbl = reason === 'excess' ? `-${amount} EXCESS` : reason === 'eclipse' ? `-${amount} 🌑×2!` : reason === 'crush' ? `-${amount} CRUSH` : reason === 'cleave' ? `-${amount} 2ND BITE` : `-${amount}`;
    spawnFloatNumber(badge, lbl, reason === 'excess' || reason === 'eclipse' || reason === 'crush' || reason === 'cleave' ? 'excess' : 'dmg', 8);
    spawnSparks(getAvatarEl(side === 'player' ? 'player' : 'rival'), ['#ff4733', '#ffd266', '#fff'], 12);
    const who = side === 'player' ? 'You' : (isOnline() ? (state.ai.ownerName || 'Rival') : 'Rival');
    logAction(`${who} took ${amount} ${reason || ''} DMG (${state[side].hp} HP left)`, side === 'player' ? 'red' : 'green');
    Audio.SFX.excessHit(); emitGuestFx({ kind: 'sfx', name: 'excessHit' }); shakeScreen(amount >= 5);
    haptic(amount >= 5 ? [28, 20, 40] : 20);
  }

  async function triggerThorns(attackerSide, defenderSide, thornsVal) {
    if (thornsVal <= 0 || !state[attackerSide].unit) return;
    const hit = damageUnit(attackerSide, thornsVal);
    if (!hit.evaded && hit.dealt > 0) {
      const slot = getSlotEl(attackerSide === 'player' ? 'player' : 'rival');
      spawnFloatNumber(slot, `THORNS -${hit.dealt}`, 'dmg', -28);
      spawnSparks(slot, ['#fff099', '#54e37c', '#ffffff'], 10, false, true);
      if (Audio.SFX.thorns) Audio.SFX.thorns();
      emitGuestFx({ kind: 'sfx', name: 'thorns' });
      logAction(`Thorns reflected ${hit.dealt} DMG back to ${attackerSide === 'player' ? 'your unit' : 'rival unit'}!`, 'green');
      if (defenderSide === 'player') state.stats.dmgDealt += hit.dealt;
      else if (state.rivalStats) state.rivalStats.dmgDealt += hit.dealt;
      renderLane(attackerSide === 'player' ? 'player' : 'rival');
    }
  }

  async function triggerCleave(attackerSide, defenderSide, cleaveVal) {
    if (cleaveVal <= 0) return;
    const defUnit = state[defenderSide].unit;
    const defSlot = getSlotEl(defenderSide === 'player' ? 'player' : 'rival');
    if (defUnit && defUnit.hp > 0) {
      const hpB = defUnit.hp;
      const hit = damageUnit(defenderSide, cleaveVal);
      if (!hit.evaded) {
        const exMult = getExcessMult();
        const ex = Math.max(0, hit.dealt - hpB) * exMult;
        spawnSlashFX(defSlot, '#ff9933', false, true);
        spawnFloatNumber(defSlot, `2ND BITE -${hit.dealt}`, 'dmg', -30);
        logAction(`Double Bite struck ${defenderSide === 'player' ? 'your unit' : 'rival unit'} for ${hit.dealt} DMG!`, 'red');
        if (attackerSide === 'player') state.stats.dmgDealt += hit.dealt;
        else if (state.rivalStats) state.rivalStats.dmgDealt += hit.dealt;
        renderLane(defenderSide === 'player' ? 'player' : 'rival');
        if (ex > 0) applyPlayerDamage(defenderSide, ex, exMult > 1 ? 'eclipse' : 'excess');
      }
    } else {
      applyPlayerDamage(defenderSide, cleaveVal, 'cleave');
      if (attackerSide === 'player') state.stats.dmgDealt += cleaveVal;
      else if (state.rivalStats) state.rivalStats.dmgDealt += cleaveVal;
    }
  }

  async function resolveCombatPhase() {
    if (!state) return;
    const myEpoch = matchEpoch;
    const plUnit = state.player.unit; const aiUnit = state.ai.unit;
    if (!plUnit && !aiUnit) return;
    state.phase = 'combat'; renderHud(); renderSelectionBar();
    showCallout('CLASH!', 'red'); await wait(160);
    if (myEpoch !== matchEpoch || !state) return;

    if (plUnit && aiUnit) {
      const plDef = Data.getCardDef(plUnit.lineId); const aiDef = Data.getCardDef(aiUnit.lineId);
      const plSt = Data.getUnitStage(plUnit.lineId, plUnit.level);
      const aiSt = Data.getUnitStage(aiUnit.lineId, aiUnit.level);
      const plChilled = isSideChilled('player');
      const aiChilled = isSideChilled('ai');

      if (plChilled || aiChilled) {
        if (Audio.SFX.chill) Audio.SFX.chill();
        emitGuestFx({ kind: 'sfx', name: 'chill' });
        if (plChilled) { spawnFrostRing(dom.playerSlot); spawnFloatNumber(dom.playerSlot, 'CHILLED!', 'note', -32); logAction('Chill silenced your unit ability!', 'red'); triggerShrineHeal('ai'); }
        if (aiChilled) { spawnFrostRing(dom.rivalSlot); spawnFloatNumber(dom.rivalSlot, 'CHILLED!', 'note', -32); logAction('Chill silenced rival unit ability!', 'red'); triggerShrineHeal('player'); }
        await wait(160);
      }

      // Riptide triggers on clash: weakens enemy ATK & heals self (unless chilled)!
      let tideFired = false;
      if (!plChilled && plDef.ability === 'riptide') {
        const drop = Math.min(aiUnit.atk, plSt.abilityVal);
        aiUnit.atk -= drop; aiUnit.atkDebuff = (aiUnit.atkDebuff || 0) + drop;
        plUnit.hp += plSt.abilityVal;
        Audio.SFX.riptide(); emitGuestFx({ kind: 'sfx', name: 'riptide' });
        spawnShockwave(dom.rivalSlot, '#ff6e54', false);
        spawnFloatNumber(dom.rivalSlot, `RIPTIDE -${drop} ATK`, 'note', -28);
        logAction(`Riptide weakened rival -${drop} ATK & gave self +${plSt.abilityVal} HP`, 'red');
        triggerShrineHeal('player');
        tideFired = true;
      }
      if (!aiChilled && aiDef.ability === 'riptide') {
        const drop = Math.min(plUnit.atk, aiSt.abilityVal);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        aiUnit.hp += aiSt.abilityVal;
        Audio.SFX.riptide(); emitGuestFx({ kind: 'sfx', name: 'riptide' });
        spawnShockwave(dom.playerSlot, '#ff6e54', false);
        spawnFloatNumber(dom.playerSlot, `RIPTIDE -${drop} ATK`, 'note', -28);
        logAction(`Rival Riptide weakened you -${drop} ATK & gained +${aiSt.abilityVal} HP`, 'red');
        triggerShrineHeal('ai');
        tideFired = true;
      }
      if (tideFired) { renderLane('player'); renderLane('rival'); await wait(210); }

      const plSwift = hasSwift(plUnit, 'player'); const aiSwift = hasSwift(aiUnit, 'ai');
      const burnBonus = getBurnBonus();
      const exMult = getExcessMult();
      const exReason = exMult > 1 ? 'eclipse' : 'excess';
      const plCrush = (!plChilled && plDef.ability === 'crush') ? plSt.abilityVal + burnBonus : 0;
      const aiCrush = (!aiChilled && aiDef.ability === 'crush') ? aiSt.abilityVal + burnBonus : 0;
      const plThorns = (!plChilled && plDef.ability === 'thorns') ? plSt.abilityVal : 0;
      const aiThorns = (!aiChilled && aiDef.ability === 'thorns') ? aiSt.abilityVal : 0;
      const plCleave = (!plChilled && plDef.ability === 'cleave') ? plSt.abilityVal + burnBonus : 0;
      const aiCleave = (!aiChilled && aiDef.ability === 'cleave') ? aiSt.abilityVal + burnBonus : 0;

      if (plSwift && !aiSwift) {
        showCallout('FIRST STRIKE!', 'green');
        Audio.SFX.swiftStrike(); emitGuestFx({ kind: 'sfx', name: 'swiftStrike' });
        pulseAnim(dom.playerSlot, 'anim-lunge-up', 380); await wait(160);
        spawnSlashFX(dom.rivalSlot, '#7ef051');
        Audio.SFX.clash(); emitGuestFx({ kind: 'sfx', name: 'clash' }); shakeScreen(false); haptic(24);
        const aiHpB = aiUnit.hp; const hit = damageUnit('ai', plUnit.atk);
        const ex = hit.evaded ? 0 : Math.max(0, hit.dealt - aiHpB) * exMult;
        if (!hit.evaded) {
          spawnSparks(dom.rivalSlot, ['#e8ff99', '#49e075', '#fff'], 16, false, true);
          spawnFloatNumber(dom.rivalSlot, `-${hit.dealt}`, 'dmg', -12);
          logAction(`FIRST STRIKE hit rival for ${hit.dealt} DMG!`, 'green');
          state.stats.dmgDealt += hit.dealt;
          await triggerThorns('player', 'ai', aiThorns);
        }
        renderLane('rival');
        if (ex > 0) applyPlayerDamage('ai', ex, exReason);
        if (plCleave > 0 && plUnit.hp > 0) await triggerCleave('player', 'ai', plCleave);
        if (plCrush > 0) { applyPlayerDamage('ai', plCrush, 'crush'); state.stats.dmgDealt += plCrush; }
        renderHud(); await wait(200); if (myEpoch !== matchEpoch || !state) return;
        if (aiUnit.hp <= 0) {
          logAction(`Rival defeated before hitting back!`, 'gold');
          const swiftDeaths = [destroyUnit('ai')];
          if (plUnit.hp <= 0) swiftDeaths.push(destroyUnit('player'));
          await Promise.all(swiftDeaths);
        } else if (plUnit.hp > 0) {
          pulseAnim(dom.rivalSlot, 'anim-lunge-down', 380); await wait(180); if (myEpoch !== matchEpoch || !state) return;
          Audio.SFX.clash(); emitGuestFx({ kind: 'sfx', name: 'clash' });
          const plHpB = plUnit.hp; const rHit = damageUnit('player', aiUnit.atk);
          const rEx = rHit.evaded ? 0 : Math.max(0, rHit.dealt - plHpB) * exMult;
          if (!rHit.evaded) {
            spawnFloatNumber(dom.playerSlot, `-${rHit.dealt}`, 'dmg', -12);
            if (state.rivalStats) state.rivalStats.dmgDealt += rHit.dealt;
            await triggerThorns('ai', 'player', plThorns);
          }
          renderLane('player');
          if (rEx > 0) applyPlayerDamage('player', rEx, exReason);
          if (aiCleave > 0 && aiUnit.hp > 0) await triggerCleave('ai', 'player', aiCleave);
          if (aiCrush > 0) { applyPlayerDamage('player', aiCrush, 'crush'); if (state.rivalStats) state.rivalStats.dmgDealt += aiCrush; }
          renderHud(); await wait(180); if (myEpoch !== matchEpoch || !state) return;
          const deaths = [];
          if (state.player.unit && state.player.unit.hp <= 0) deaths.push(destroyUnit('player'));
          if (state.ai.unit && state.ai.unit.hp <= 0) deaths.push(destroyUnit('ai'));
          if (deaths.length) await Promise.all(deaths);
        } else {
          await destroyUnit('player');
        }
      } else if (aiSwift && !plSwift) {
        showCallout('FIRST STRIKE!', 'red');
        Audio.SFX.swiftStrike(); emitGuestFx({ kind: 'sfx', name: 'swiftStrike' });
        pulseAnim(dom.rivalSlot, 'anim-lunge-down', 380); await wait(160); if (myEpoch !== matchEpoch || !state) return;
        spawnSlashFX(dom.playerSlot, '#ff9c33');
        Audio.SFX.clash(); emitGuestFx({ kind: 'sfx', name: 'clash' }); shakeScreen(false); haptic(24);
        const plHpB = plUnit.hp; const hit = damageUnit('player', aiUnit.atk);
        const ex = hit.evaded ? 0 : Math.max(0, hit.dealt - plHpB) * exMult;
        if (!hit.evaded) {
          spawnSparks(dom.playerSlot, ['#ffe07d', '#ff5722', '#fff'], 16, false, true);
          spawnFloatNumber(dom.playerSlot, `-${hit.dealt}`, 'dmg', -12);
          logAction(`Rival FIRST STRIKE hit you for ${hit.dealt} DMG!`, 'red');
          if (state.rivalStats) state.rivalStats.dmgDealt += hit.dealt;
          await triggerThorns('ai', 'player', plThorns);
        }
        renderLane('player');
        if (ex > 0) applyPlayerDamage('player', ex, exReason);
        if (aiCleave > 0 && aiUnit.hp > 0) await triggerCleave('ai', 'player', aiCleave);
        if (aiCrush > 0) { applyPlayerDamage('player', aiCrush, 'crush'); if (state.rivalStats) state.rivalStats.dmgDealt += aiCrush; }
        renderHud(); await wait(200); if (myEpoch !== matchEpoch || !state) return;
        if (plUnit.hp <= 0) {
          logAction(`Your unit fell before hitting back!`, 'red');
          const swiftDeaths = [destroyUnit('player')];
          if (aiUnit.hp <= 0) swiftDeaths.push(destroyUnit('ai'));
          await Promise.all(swiftDeaths);
        } else if (aiUnit.hp > 0) {
          pulseAnim(dom.playerSlot, 'anim-lunge-up', 380); await wait(180); if (myEpoch !== matchEpoch || !state) return;
          Audio.SFX.clash(); emitGuestFx({ kind: 'sfx', name: 'clash' });
          const aiHpB = aiUnit.hp; const rHit = damageUnit('ai', plUnit.atk);
          const rEx = rHit.evaded ? 0 : Math.max(0, rHit.dealt - aiHpB) * exMult;
          if (!rHit.evaded) {
            spawnFloatNumber(dom.rivalSlot, `-${rHit.dealt}`, 'dmg', -12);
            state.stats.dmgDealt += rHit.dealt;
            await triggerThorns('player', 'ai', aiThorns);
          }
          renderLane('rival');
          if (rEx > 0) applyPlayerDamage('ai', rEx, exReason);
          if (plCleave > 0 && plUnit.hp > 0) await triggerCleave('player', 'ai', plCleave);
          if (plCrush > 0) { applyPlayerDamage('ai', plCrush, 'crush'); state.stats.dmgDealt += plCrush; }
          renderHud(); await wait(180); if (myEpoch !== matchEpoch || !state) return;
          const deaths = [];
          if (state.player.unit && state.player.unit.hp <= 0) deaths.push(destroyUnit('player'));
          if (state.ai.unit && state.ai.unit.hp <= 0) deaths.push(destroyUnit('ai'));
          if (deaths.length) await Promise.all(deaths);
        } else {
          await destroyUnit('ai');
        }
      } else {
        pulseAnim(dom.playerSlot, 'anim-lunge-up', 420);
        pulseAnim(dom.rivalSlot, 'anim-lunge-down', 420);
        await wait(190); Audio.SFX.clash(); emitGuestFx({ kind: 'sfx', name: 'clash' }); shakeScreen(true); haptic(28);
        const aiHpB = aiUnit.hp; const plHpB = plUnit.hp;
        const plHit = damageUnit('ai', plUnit.atk); const aiHit = damageUnit('player', aiUnit.atk);
        const exAi = plHit.evaded ? 0 : Math.max(0, plHit.dealt - aiHpB) * exMult;
        const exPl = aiHit.evaded ? 0 : Math.max(0, aiHit.dealt - plHpB) * exMult;
        if (!plHit.evaded) {
          spawnSparks(dom.rivalSlot, ['#ffe07d', '#ff5722', '#fff'], 14);
          spawnFloatNumber(dom.rivalSlot, plHit.blocked > 0 ? `-${plHit.dealt} (🛡${plHit.blocked})` : `-${plHit.dealt}`, 'dmg', -12);
          state.stats.dmgDealt += plHit.dealt;
        }
        if (!aiHit.evaded) {
          spawnSparks(dom.playerSlot, ['#ffe07d', '#4ce07a', '#fff'], 14);
          spawnFloatNumber(dom.playerSlot, aiHit.blocked > 0 ? `-${aiHit.dealt} (🛡${aiHit.blocked})` : `-${aiHit.dealt}`, 'dmg', -12);
          if (state.rivalStats) state.rivalStats.dmgDealt += aiHit.dealt;
        }
        logAction(`Clash! You dealt ${plHit.evaded ? '0 (EVADE)' : plHit.dealt}${plHit.blocked > 0 ? ` (${plHit.blocked} blk)` : ''} • Rival dealt ${aiHit.evaded ? '0 (EVADE)' : aiHit.dealt}${aiHit.blocked > 0 ? ` (${aiHit.blocked} blk)` : ''}`, 'gold');
        if (!plHit.evaded && aiThorns > 0) await triggerThorns('player', 'ai', aiThorns);
        if (!aiHit.evaded && plThorns > 0) await triggerThorns('ai', 'player', plThorns);
        renderLane('rival'); renderLane('player'); await wait(200);
        if (exAi > 0) applyPlayerDamage('ai', exAi, exReason);
        if (exPl > 0) applyPlayerDamage('player', exPl, exReason);
        if (plCleave > 0) await triggerCleave('player', 'ai', plCleave);
        if (aiCleave > 0) await triggerCleave('ai', 'player', aiCleave);
        if (plCrush > 0) { applyPlayerDamage('ai', plCrush, 'crush'); state.stats.dmgDealt += plCrush; }
        if (aiCrush > 0) { applyPlayerDamage('player', aiCrush, 'crush'); if (state.rivalStats) state.rivalStats.dmgDealt += aiCrush; }
        renderHud();
        const deaths = [];
        if (state.ai.unit && state.ai.unit.hp <= 0) deaths.push(destroyUnit('ai'));
        if (state.player.unit && state.player.unit.hp <= 0) deaths.push(destroyUnit('player'));
        if (deaths.length) await Promise.all(deaths); else await wait(240);
      }
      if (state.player.unit) state.player.unit.tempSwift = false;
      if (state.ai.unit) state.ai.unit.tempSwift = false;
    } else if (plUnit && !aiUnit && plUnit.atk > 0) {
      const plDef = Data.getCardDef(plUnit.lineId);
      const plCleave = plDef && plDef.ability === 'cleave' ? Data.getUnitStage(plUnit.lineId, plUnit.level).abilityVal + getBurnBonus() : 0;
      pulseAnim(dom.playerSlot, 'anim-lunge-up', 420); await wait(180);
      state.stats.dmgDealt += plUnit.atk + plCleave; showCallout('DIRECT HIT!', 'green');
      applyPlayerDamage('ai', plUnit.atk, 'direct');
      if (plCleave > 0) applyPlayerDamage('ai', plCleave, 'cleave');
      renderHud();
      plUnit.tempSwift = false; await wait(260);
    } else if (aiUnit && !plUnit && aiUnit.atk > 0) {
      const aiDef = Data.getCardDef(aiUnit.lineId);
      const aiCleave = aiDef && aiDef.ability === 'cleave' ? Data.getUnitStage(aiUnit.lineId, aiUnit.level).abilityVal + getBurnBonus() : 0;
      pulseAnim(dom.rivalSlot, 'anim-lunge-down', 420); await wait(180);
      if (state.rivalStats) state.rivalStats.dmgDealt += aiUnit.atk + aiCleave;
      showCallout('DIRECT HIT!', 'red'); applyPlayerDamage('player', aiUnit.atk, 'direct');
      if (aiCleave > 0) applyPlayerDamage('player', aiCleave, 'cleave');
      renderHud();
      aiUnit.tempSwift = false; await wait(260);
    }
  }

  async function resolveEndOfRoundAbilities() {
    let triggered = false;
    for (const side of ['player', 'ai']) {
      const fighter = state[side]; if (!fighter.unit) continue;
      if (isSideChilled(side)) continue;
      const def = Data.getCardDef(fighter.unit.lineId);
      const st = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
      if (def.ability === 'mend') {
        const g = Math.min(fighter.maxHp - fighter.hp, st.abilityVal + getHealBonus());
        if (g > 0) {
          fighter.hp += g;
          const hBadge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
          pulseAnim(hBadge, 'is-heal-pop', 240);
          spawnFloatNumber(hBadge, `MEND +${g}`, 'heal', 8);
          logAction(`${side === 'player' ? 'Your' : 'Rival'} Mend healed +${g} HP`, 'green');
          triggered = true;
        }
      } else if (def.ability === 'grow') {
        fighter.unit.atk += st.abilityVal;
        spawnFloatNumber(getSlotEl(side === 'player' ? 'player' : 'rival'), `+${st.abilityVal} ATK`, 'buff', -22);
        logAction(`${side === 'player' ? 'Your' : 'Rival'} Grow gave +${st.abilityVal} ATK`, 'gold');
        renderLane(side === 'player' ? 'player' : 'rival'); triggered = true;
      }
    }
    if (triggered) { Audio.SFX.spellBuff(); emitGuestFx({ kind: 'sfx', name: 'spellBuff' }); renderHud(); await wait(240); }
  }

  function finishByDecision() {
    const out = state.player.hp > state.ai.hp ? 'win' : state.player.hp < state.ai.hp ? 'lose' : 'draw';
    const sub = `Round ${Data.MAX_ROUNDS} Complete! Final HP: ${state.player.hp} vs ${state.ai.hp}`;
    if (isHost()) {
      const gOut = out === 'win' ? 'lose' : out === 'lose' ? 'win' : 'draw';
      sendGuestStateNow();
      sendTerminalPacket(gOut, `Round ${Data.MAX_ROUNDS} Complete! Final HP: ${state.ai.hp} vs ${state.player.hp}`, state.rivalStats);
    }
    showEndScreen(out, sub);
  }
  function checkGameOver() {
    const pD = state.player.hp <= 0; const aD = state.ai.hp <= 0;
    if (!pD && !aD) return false;
    const out = aD && !pD ? 'win' : pD && !aD ? 'lose' : 'draw';
    const sub = aD && !pD ? 'Knockout victory!' : pD && !aD ? 'Your life dropped to zero.' : 'Double knockout!';
    if (isHost()) {
      const gOut = out === 'win' ? 'lose' : out === 'lose' ? 'win' : 'draw';
      const gSub = gOut === 'win' ? 'Knockout victory!' : gOut === 'lose' ? 'Your life dropped to zero.' : 'Double knockout!';
      sendGuestStateNow();
      sendTerminalPacket(gOut, gSub, state.rivalStats);
    }
    showEndScreen(out, sub);
    return true;
  }
  function renderEndRewards(rew) {
    if (!dom.endRewards) return;
    if (!rew) { dom.endRewards.classList.add('hidden'); dom.endRewards.innerHTML = ''; return; }
    dom.endRewards.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'end-reward-pills';
    head.innerHTML = `
      <span class="sum-pill sum-pill--custom">+${rew.amberEarned} ◆ Amber</span>
      <span class="sum-pill">+${rew.xpEarned} XP</span>
      ${rew.firstWinBonus > 0 ? `<span class="sum-pill end-firstwin-pill">★ Daily 1st Win (+${rew.firstWinBonus} ◆)</span>` : ''}
      ${rew.levelsGained > 0 ? `<span class="sum-pill end-lvlup-pill">★ LEVEL UP (+${rew.levelsGained * 50} ◆)</span>` : ''}
    `;
    dom.endRewards.appendChild(head);

    if (rew.cardReward) {
      const cr = rew.cardReward;
      const def = Data.getCardDef(cr.cardId);
      const wrap = document.createElement('div');
      wrap.className = `end-card-drop end-card-drop--clickable pack-rarity--${cr.rarity}`;
      wrap.setAttribute('role', 'button');
      wrap.setAttribute('tabindex', '0');
      wrap.setAttribute('title', 'Tap to inspect card');
      wrap.appendChild(Art.createCardElement({ cardId: cr.cardId, mode: 'preview', previewLevel: 1, isFoil: cr.isFoil }));
      const txt = document.createElement('div');
      txt.className = 'end-drop-copy';
      const title = def ? (def.type === 'unit' ? def.origin : def.name) : cr.cardId;
      const status = cr.convertedShards > 0
        ? `Duplicate → +${cr.convertedShards} ✧ Shards`
        : cr.isNewFoil ? 'NEW ✦ FOIL UNLOCKED!' : cr.isNew ? 'NEW CARD ADDED!' : '+1 Copy Added to Collection';
      txt.innerHTML = `<strong>Win Reward: ${title}</strong><span class="rarity-lbl rarity-lbl--${cr.rarity}">${cr.rarity}${cr.isFoil ? ' • ✦ FOIL' : ''}</span><small>${status}</small><em class="end-drop-tap">Tap to inspect ▸</em>`;
      const openDropZoom = () => {
        if (Zoom) Zoom.open({ cardId: cr.cardId, level: 1, isFoil: cr.isFoil });
      };
      wrap.addEventListener('click', openDropZoom);
      wrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDropZoom(); }
      });
      wrap.appendChild(txt);
      dom.endRewards.appendChild(wrap);
    }

    const extras = [];
    if (rew.questUpdates && rew.questUpdates.length) extras.push(`Quest ready: ${rew.questUpdates.map((q) => q.label).join(', ')}`);
    if (rew.newAchievements && rew.newAchievements.length) extras.push(`Badge unlocked: ${rew.newAchievements.map((a) => `${a.name} (+${a.rewardAmber} ◆)`).join(', ')}`);
    if (extras.length) {
      const note = document.createElement('div');
      note.className = 'end-extra-note';
      note.textContent = extras.join(' • ');
      dom.endRewards.appendChild(note);
    }
    dom.endRewards.classList.remove('hidden');
  }

  function showEndScreen(outcome, subtitle, overrideStats) {
    stopTurnTimer();
    if (state) state.phase = 'game_over';
    const newlyRecorded = recordMatch(outcome);
    let rewards = null;
    let gauntletRes = null;
    if (newlyRecorded && Prog && state) {
      const isGauntlet = matchMode === 'gauntlet' && state.boss;
      rewards = Prog.recordMatchResult({
        outcome,
        mode: isOnline() ? 'online' : 'ai',
        difficulty: isGauntlet ? state.boss.difficulty : (Prefs ? Prefs.get().aiDifficulty : 'normal'),
        round: state.round,
        faction: state.player.faction,
        deckId: state.player.deckId,
        evolutions: (overrideStats || state.stats || {}).evolutions || 0,
        dmgDealt: (overrideStats || state.stats || {}).dmgDealt || 0
      });
      if (isGauntlet) {
        if (outcome === 'win') {
          gauntletRes = Prog.advanceGauntletWin(state.boss.stage);
          if (gauntletRes.bonusAmber > 0) rewards.amberEarned += gauntletRes.bonusAmber;
          if (gauntletRes.bonusCard) rewards.cardReward = gauntletRes.bonusCard;
          if (gauntletRes.newAchievements && gauntletRes.newAchievements.length) {
            rewards.newAchievements = (rewards.newAchievements || []).concat(gauntletRes.newAchievements);
          }
          lastGauntletOutcome = gauntletRes.cleared ? { action: 'cleared' } : { action: 'next', stageIdx: gauntletRes.nextStage - 1, deckId: state.player.deckId };
        } else {
          Prog.failGauntlet();
          lastGauntletOutcome = { action: 'retry', deckId: state.player.deckId };
        }
      } else {
        lastGauntletOutcome = null;
      }
      updateProfileBar();
    }
    if (outcome === 'win') haptic([30, 40, 60]);
    renderHud(); renderSelectionBar();
    const isWin = outcome === 'win'; const isDraw = outcome === 'draw';
    const plFac = state ? state.player.faction : chosenFaction;
    const aiFac = state ? state.ai.faction : (plFac === 'dinos' ? 'dragons' : 'dinos');
    const st = overrideStats || (state ? state.stats : { evolutions: 0, dmgDealt: 0 });
    dom.endCrest.innerHTML = isWin ? (plFac === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest) : (aiFac === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest);
    dom.endTitle.className = `end-title ${isWin ? 'is-win' : isDraw ? 'is-draw' : 'is-lose'}`;
    const isGauntletClear = Boolean(gauntletRes && gauntletRes.cleared);
    dom.endTitle.textContent = isGauntletClear ? 'GAUNTLET CLEARED!' : (isWin ? 'VICTORY!' : isDraw ? 'DRAW!' : 'DEFEAT');
    dom.endSubtitle.textContent = isGauntletClear
      ? `All 3 bosses defeated! Bonus +120 ◆ & guaranteed ✦ Foil!`
      : (gauntletRes && !gauntletRes.cleared ? `Boss defeated! Next up: Stage ${gauntletRes.nextStage}/3!` : subtitle);
    dom.endStats.innerHTML = `<div class="stat-tile"><strong>${state ? state.round : 0}/${Data.MAX_ROUNDS}</strong><span>Rounds</span></div><div class="stat-tile"><strong>${st.evolutions}</strong><span>Evolutions</span></div><div class="stat-tile"><strong>${st.dmgDealt}</strong><span>Dmg Dealt</span></div>`;
    renderEndRewards(rewards);
    if (lastGauntletOutcome && lastGauntletOutcome.action === 'next') {
      dom.btnRematch.textContent = `NEXT BOSS (${lastGauntletOutcome.stageIdx + 1}/3)`;
    } else if (lastGauntletOutcome && lastGauntletOutcome.action === 'retry') {
      dom.btnRematch.textContent = 'RETRY GAUNTLET';
    } else if (lastGauntletOutcome && lastGauntletOutcome.action === 'cleared') {
      dom.btnRematch.textContent = 'NEW GAUNTLET';
    } else {
      dom.btnRematch.textContent = (isOnline() && remoteRematchReady) ? 'ACCEPT REMATCH!' : 'REMATCH';
    }
    dom.btnRematch.disabled = false;
    if (endOverlayTimer) clearTimeout(endOverlayTimer);
    const myEpoch = matchEpoch;
    endOverlayTimer = setTimeout(() => {
      endOverlayTimer = null;
      if (myEpoch !== matchEpoch) return;
      dom.endOverlay.classList.remove('hidden');
      if (isWin) { Audio.SFX.victory(); spawnVictoryConfetti(plFac); }
      else if (isDraw) Audio.SFX.draw();
      else Audio.SFX.defeat();
    }, 220);
  }

  function setModalTab(tab) {
    const isDeck = tab === 'deck'; const isLog = tab === 'log'; const isRules = tab === 'rules';
    dom.tabDeck.classList.toggle('is-active', isDeck);
    dom.tabLog.classList.toggle('is-active', isLog);
    dom.tabRules.classList.toggle('is-active', isRules);
    dom.tabDeck.setAttribute('aria-selected', String(isDeck));
    dom.tabLog.setAttribute('aria-selected', String(isLog));
    dom.tabRules.setAttribute('aria-selected', String(isRules));
    dom.deckModalBody.classList.toggle('hidden', !isDeck);
    dom.logModalBody.classList.toggle('hidden', !isLog);
    dom.rulesModalBody.classList.toggle('hidden', !isRules);
    if (isLog) renderLogTab();
  }
  function renderRulesTab() {
    const activeB = Data.getBiome(getActiveBiomeId());
    const bossHtml = state && state.boss
      ? `<div class="rules-card boss-badge-chip"><h4>👑 Boss ${state.boss.stage}/3: ${state.boss.name}</h4><p>${state.boss.passiveName}: ${state.boss.passiveDesc}</p></div>`
      : '';
    dom.rulesModalBody.innerHTML = `
      ${bossHtml}
      <div class="rules-card">
        <h4>${activeB.icon} Active Biome: ${activeB.name}</h4>
        <p>${activeB.desc}</p>
      </div>
      <div class="rules-card">
        <h4>Turn Order &amp; ${Data.MAX_ROUNDS}-Round Clock</h4>
        <p>Play <strong>1 of 3 cards</strong> to end your turn; first player alternates each round. Highest HP after <strong>Round ${Data.MAX_ROUNDS}</strong> wins!</p>
      </div>
      <div class="rules-card">
        <h4>Evolution, Lv.3 Milestone &amp; Resolve</h4>
        <p>Duplicate units evolve with Gothic-Baroque frames + <strong>+${Data.EVO_HEAL} bonus HP</strong> (no Max HP cap!). <strong>First Lv.3 each match</strong> triggers a faction burst — Dinos: <strong>Stampede (Swift!)</strong> • Dragons: <strong>Cataclysm (${Data.APEX_BURST_DRG_UNIT_DMG} DMG unit &amp; ${Data.APEX_BURST_DRG_FACE_DMG} rival)</strong>. Lv.3 duplicates trigger <strong>Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}</strong>. Every <strong>${Data.RESOLVE_STEP_HP} player HP lost</strong> grants fresh units <strong>+1/+1 Resolve</strong>.</p>
      </div>
      <div class="rules-card">
        <h4>Unit Abilities</h4>
        <div class="abil-glossary">
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--swift"><span class="ability-icon">${Art.ICONS.wind}</span>Swift</span><span>Strikes FIRST in combat; kills before rival hits back.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--riptide"><span class="ability-icon">${Art.ICONS.wave}</span>Riptide</span><span>On clash vs unit: weakens enemy ATK &amp; adds HP to self (no cap).</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--scorch"><span class="ability-icon">${Art.ICONS.flame}</span>Scorch</span><span>On play/evolve, deals damage to enemy unit.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--crush"><span class="ability-icon">${Art.ICONS.bolt}</span>Crush</span><span>Clashing into a unit deals bonus damage to rival HP.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--armor"><span class="ability-icon">${Art.ICONS.shield}</span>Armor</span><span>Reduces hit damage from combat &amp; spells (min 1).</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--mend"><span class="ability-icon">${Art.ICONS.heart}</span>Mend</span><span>Heals player HP after surviving each round.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--grow"><span class="ability-icon">${Art.ICONS.upArrow}</span>Grow</span><span>Starts low ATK, gains Attack every round in play.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--evade"><span class="ability-icon">${Art.ICONS.feather}</span>Evade</span><span>Dodges the 1st hit after summon or evolve (0 DMG).</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--thorns"><span class="ability-icon">${Art.ICONS.spikes}</span>Thorns</span><span>When struck in combat, reflects damage back to attacker.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--chill"><span class="ability-icon">${Art.ICONS.snowflake}</span>Chill</span><span>While in play, cancels opposing unit's printed ability.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--cleave"><span class="ability-icon">${Art.ICONS.twinFang}</span>Double Bite</span><span>Strikes a 2nd time in combat for extra DMG.</span></div>
        </div>
      </div>
    `;
  }
  function openDeckModal() {
    const deckId = state ? state.player.deckId : chosenDeckId;
    const deck = getDeckObj(deckId);
    if (!deck) return;
    const meta = Data.FACTIONS[deck.faction];
    const br = Col.getDeckBreakdown(deck);
    dom.deckModalTitle.textContent = deck.name;
    dom.deckModalSub.textContent = `${meta.name} • ${deck.style} • ${deck.tagline}`;
    const discCount = state ? (typeof state.player.discardCount === 'number' ? state.player.discardCount : (Array.isArray(state.player.discard) ? state.player.discard.length : 0)) : 0;
    const deckCountPill = state ? `<span class="sum-pill">Deck ${typeof state.player.deckCount === 'number' ? state.player.deckCount : state.player.deck.length}</span><span class="sum-pill">Discard ${discCount}</span>` : '';
    dom.deckModalBody.innerHTML = `<div class="deck-summary-pills"><span class="sum-pill">${br.total} Cards</span><span class="sum-pill">${br.unitTotal} Units</span><span class="sum-pill">${br.spellTotal} Spells</span>${deckCountPill}<span class="sum-pill">${Data.MAX_ROUNDS} Rounds</span></div>`;
    const deckFoilSet = new Set(Array.isArray(deck.foils) ? deck.foils : []);
    br.units.forEach(({ def: line, count }) => {
      const s = document.createElement('div');
      const v = `${line.stages[0].abilityVal}/${line.stages[1].abilityVal}/${line.stages[2].abilityVal}`;
      s.innerHTML = `<h4 class="evo-group-title"><span>${line.origin} • ${line.archetype}</span><span>×${count} in deck</span></h4><p class="evo-abil-note">${Data.ABILITIES[line.ability].desc(v)}</p>`;
      const row = document.createElement('div'); row.className = 'evo-row';
      [1, 2, 3].forEach((lv, i) => {
        row.appendChild(Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: lv, isFoil: deckFoilSet.has(line.id) }));
        if (i < 2) { const ar = document.createElement('span'); ar.className = 'evo-arrow'; ar.textContent = '▶'; row.appendChild(ar); }
      });
      s.appendChild(row); dom.deckModalBody.appendChild(s);
    });
    const spSec = document.createElement('div');
    spSec.innerHTML = `<h4 class="evo-group-title"><span>Spells (${br.spells.length} unique)</span><span>${br.spellTotal} total</span></h4>`;
    const spRow = document.createElement('div'); spRow.className = 'spell-row spell-row--4';
    br.spells.forEach(({ def: sp, count }) => {
      const c = document.createElement('div');
      c.appendChild(Art.createCardElement({ cardId: sp.id, mode: 'preview', isFoil: deckFoilSet.has(sp.id) }));
      const cap = document.createElement('div'); cap.className = 'spell-caption'; cap.textContent = `×${count} • ${sp.desc}`;
      c.appendChild(cap); spRow.appendChild(c);
    });
    spSec.appendChild(spRow); dom.deckModalBody.appendChild(spSec);
    if (dom.deckModalBody) dom.deckModalBody.scrollTop = 0;
    renderRulesTab(); setModalTab('deck'); dom.deckOverlay.classList.remove('hidden');
  }

  /* ==================== Online Multiplayer Modal & Handlers ==================== */
  function setMpTab(tab) {
    const isFriend = tab === 'friend';
    dom.tabMpFriend.classList.toggle('is-active', isFriend);
    dom.tabMpRandom.classList.toggle('is-active', !isFriend);
    dom.tabMpFriend.setAttribute('aria-selected', String(isFriend));
    dom.tabMpRandom.setAttribute('aria-selected', String(!isFriend));
    dom.mpFriendBody.classList.toggle('hidden', !isFriend);
    dom.mpRandomBody.classList.toggle('hidden', isFriend);
  }
  function updateMpProfileSummary() {
    const deck = getDeckObj(chosenDeckId);
    if (!deck) return;
    dom.mpDeckSummary.textContent = `${Data.FACTIONS[deck.faction].name} • ${deck.name}`;
  }
  function setMpStatus(text, kind, showCancel, showSwap) {
    dom.mpStatusBar.classList.remove('hidden', 'is-ready', 'is-error');
    if (kind === 'ready') dom.mpStatusBar.classList.add('is-ready');
    if (kind === 'error') dom.mpStatusBar.classList.add('is-error');
    dom.mpStatusText.textContent = text;
    dom.btnMpCancel.classList.toggle('hidden', !showCancel);
    dom.btnMpSwapJoin.classList.toggle('hidden', !showSwap);
  }
  function getLocalMpProfile() {
    const deck = getDeckObj(chosenDeckId);
    const fallbackName = deck.faction === 'dragons' ? 'Dragon Lord' : 'Dino Trainer';
    const cleanName = (dom.mpNameInput.value || '').trim() || fallbackName;
    if (Prog && (dom.mpNameInput.value || '').trim()) {
      Prog.setName(cleanName);
      updateProfileBar();
    }
    return {
      name: cleanName,
      faction: deck.faction,
      deckName: deck.name,
      deckStyle: deck.style,
      deckCards: deck.cards.slice(),
      deckFoils: Array.isArray(deck.foils) ? deck.foils.slice() : []
    };
  }
  function openMultiplayerModal(tab, prefillCode) {
    Audio.unlock();
    updateMpProfileSummary();
    if (prefillCode) dom.mpCodeInput.value = prefillCode;
    dom.mpWaitCard.classList.add('hidden');
    dom.mpStatusBar.classList.add('hidden');
    mpRequiredFaction = null;
    setMpTab(tab || 'friend');
    dom.multiplayerOverlay.classList.remove('hidden');
  }
  function makeMpHandlers() {
    return {
      onStatus: (text, kind) => setMpStatus(text, kind, kind !== 'error', false),
      onRoomOpen: (code) => {
        dom.mpRoomCodeDisplay.textContent = code;
        dom.mpWaitCard.classList.remove('hidden');
        try { dom.mpWaitCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_e) { /* ignore */ }
      },
      onJoinError: (err) => {
        dom.mpWaitCard.classList.add('hidden');
        if (err && err.reason === 'SAME_FACTION' && err.requiredFaction) {
          mpRequiredFaction = err.requiredFaction;
          setMpStatus(`Host plays ${err.hostFaction === 'dinos' ? 'Dinosaurs' : 'Dragons'}. Switch to ${err.requiredFaction === 'dinos' ? 'Dinosaurs' : 'Dragons'} to join!`, 'error', false, true);
        }
      },
      onMatchReady: (info) => {
        dom.mpWaitCard.classList.add('hidden');
        if (info.role === 'host') startOnlineHostMatch(info, false);
        else startOnlineGuestShell(info);
      },
      onPacket: (pkt) => handleOnlinePacket(pkt),
      onDisconnect: (reason, isLocalDrop) => {
        if (isLocalDrop) showEndScreen('draw', `${reason} Match cancelled.`);
        else showEndScreen('win', `${reason} Match ended.`);
        matchMode = 'ai';
        localRematchReady = false; remoteRematchReady = false;
        dom.btnRematch.textContent = 'PLAY VS AI';
        dom.btnRematch.disabled = false;
      }
    };
  }
  function handleOnlinePacket(pkt) {
    if (!pkt || !pkt.type) return;
    if (pkt.type === 'STATE_REQ' && isHost()) {
      sendGuestStateNow();
    } else if (pkt.type === 'ACTION' && isHost()) {
      const actionId = pkt.requestId || '';
      if (actionId && processedGuestActionIds.has(actionId)) return;
      if (actionId) processedGuestActionIds.add(actionId);
      if (processedGuestActionIds.size > 64) {
        const oldest = processedGuestActionIds.values().next().value;
        if (oldest) processedGuestActionIds.delete(oldest);
      }
      runRemoteGuestAction(pkt.action, pkt.handIdx);
    } else if (pkt.type === 'REMATCH_START' && isGuest()) {
      if (!pkt.matchId || pkt.matchId !== currentMatchId) {
        beginMatchRecord(pkt.matchId || undefined);
      }
      localRematchReady = false; remoteRematchReady = false;
      dom.endOverlay.classList.add('hidden');
      dom.btnRematch.textContent = 'REMATCH'; dom.btnRematch.disabled = false;
      const oppName = mpOpponentProfile ? mpOpponentProfile.name : 'Rival';
      resetBattleLog(`Rematch started vs ${oppName}!`, 'gold');
      showCallout(pkt.firstPlayer === 'you' ? 'REMATCH • YOU FIRST!' : `REMATCH • ${oppName.toUpperCase()} FIRST`, chosenFaction === 'dinos' ? 'green' : 'red');
      Audio.SFX.draw();
    } else if (pkt.type === 'STATE' && isGuest() && pkt.view) {
      const isNewMatch = Boolean(pkt.matchId && pkt.matchId !== currentMatchId);
      if (isNewMatch) {
        beginMatchRecord(pkt.matchId);
        localRematchReady = false; remoteRematchReady = false;
        dom.endOverlay.classList.add('hidden');
        dom.btnRematch.textContent = 'REMATCH'; dom.btnRematch.disabled = false;
      }
      if (!isNewMatch && Number.isInteger(pkt.seq) && pkt.seq <= guestStateSeq) return;
      if (Number.isInteger(pkt.seq)) guestStateSeq = pkt.seq;
      const firstInit = !state || isNewMatch;
      if (pkt.seq === 1 && !dom.endOverlay.classList.contains('hidden')) {
        localRematchReady = false; remoteRematchReady = false;
        dom.endOverlay.classList.add('hidden');
        dom.btnRematch.textContent = 'REMATCH'; dom.btnRematch.disabled = false;
      }
      state = pkt.view;
      if (mpMyDeckId && state.player) state.player.deckId = mpMyDeckId;
      if (firstInit) applyFactionTheme(state.player, state.ai);
      renderAll();
    } else if (pkt.type === 'FX' && isGuest()) {
      handleRemoteFx(pkt.fx);
    } else if (pkt.type === 'EMOTE') {
      if (pkt.text) showEmoteBubble('rival', String(pkt.text).slice(0, 24));
    } else if (pkt.type === 'END' && isGuest()) {
      MP.sendPacket({ type: 'END_ACK', matchId: pkt.matchId });
      showEndScreen(pkt.outcome, pkt.subtitle, pkt.stats);
    } else if (pkt.type === 'END_ACK' && isHost()) {
      if (!pkt.matchId || pkt.matchId === currentMatchId) {
        terminalAck = true;
        clearTerminalRetry();
      }
    } else if (pkt.type === 'REMATCH_REQ') {
      remoteRematchReady = true;
      if (localRematchReady && isHost()) {
        startOnlineHostMatch(MP.getSession(), true);
      } else if (dom.endOverlay && !dom.endOverlay.classList.contains('hidden')) {
        dom.btnRematch.textContent = 'ACCEPT REMATCH!';
      }
    }
  }
  function leaveToMenu() {
    matchEpoch += 1;
    if (endOverlayTimer) { clearTimeout(endOverlayTimer); endOverlayTimer = null; }
    if (laneLongPressTimer) { clearTimeout(laneLongPressTimer); laneLongPressTimer = null; }
    if (dragState) {
      if (dragState.ghost) dragState.ghost.remove();
      dragState = null;
    }
    if (dom.dragGhostLayer) dom.dragGhostLayer.innerHTML = '';
    if (Zoom) Zoom.close();
    stopTurnTimer();
    MP.leave();
    matchMode = 'ai';
    state = null;
    localRematchReady = false; remoteRematchReady = false;
    if (dom.btnEmote) dom.btnEmote.classList.add('hidden');
    if (dom.emotePopover) dom.emotePopover.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.multiplayerOverlay.classList.add('hidden');
    dom.collectionOverlay.classList.add('hidden');
    if (dom.profileOverlay) dom.profileOverlay.classList.add('hidden');
    if (dom.gauntletOverlay) dom.gauntletOverlay.classList.add('hidden');
    if (dom.settingsOverlay) dom.settingsOverlay.classList.add('hidden');
    lastGauntletOutcome = null;
    if (dom.shell) { dom.shell.classList.remove('is-player-low'); dom.shell.removeAttribute('data-biome'); }
    if (dom.clashDivider) dom.clashDivider.classList.remove('is-final');
    updateProfileBar();
    dom.titleOverlay.classList.remove('hidden');
  }

  function bindEvents() {
    document.querySelectorAll('.faction-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        setFactionUI(btn.dataset.faction);
        renderDeckPicker();
        updateMpProfileSummary();
      });
    });
    dom.btnPlay.addEventListener('click', () => startMatch(chosenDeckId));
    if (dom.btnGauntlet) dom.btnGauntlet.addEventListener('click', openGauntletModal);
    if (dom.btnCloseGauntlet) dom.btnCloseGauntlet.addEventListener('click', () => dom.gauntletOverlay.classList.add('hidden'));
    if (dom.gauntletOverlay) dom.gauntletOverlay.addEventListener('click', (e) => { if (e.target === dom.gauntletOverlay) dom.gauntletOverlay.classList.add('hidden'); });
    if (dom.btnTitleBiome) dom.btnTitleBiome.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      const idx = BIOME_CYCLE.indexOf(chosenBiomeMode);
      saveBiomePref(BIOME_CYCLE[(idx + 1) % BIOME_CYCLE.length]);
    });
    if (dom.biomePill) dom.biomePill.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      openDeckModal();
      setModalTab('rules');
    });
    dom.btnOnline.addEventListener('click', () => openMultiplayerModal('friend'));
    dom.btnCollection.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); ColUI.open(chosenFaction, 'cards'); });
    if (dom.btnProfileBar && ProfUI) dom.btnProfileBar.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); ProfUI.open('profile'); });
    dom.btnRematch.addEventListener('click', () => {
      if (isOnline()) {
        localRematchReady = true;
        dom.btnRematch.textContent = 'WAITING FOR RIVAL…'; dom.btnRematch.disabled = true;
        MP.sendPacket({ type: 'REMATCH_REQ' });
        if (remoteRematchReady && isHost()) startOnlineHostMatch(MP.getSession(), true);
      } else if (lastGauntletOutcome && lastGauntletOutcome.action === 'next') {
        startGauntletMatch(lastGauntletOutcome.deckId, lastGauntletOutcome.stageIdx);
      } else if (lastGauntletOutcome && (lastGauntletOutcome.action === 'retry' || lastGauntletOutcome.action === 'cleared')) {
        openGauntletModal();
      } else {
        startMatch(state ? state.player.deckId : chosenDeckId);
      }
    });
    dom.btnSwitchSide.addEventListener('click', leaveToMenu);
    dom.btnHome.addEventListener('click', leaveToMenu);
    dom.btnMute.addEventListener('click', () => {
      const next = !Audio.isMuted();
      if (Prefs) Prefs.set({ muted: next });
      else Audio.setMuted(next);
      syncSettingsUI();
      updateMuteIcon();
      if (!Audio.isMuted()) Audio.SFX.select();
    });
    if (dom.btnSettings) dom.btnSettings.addEventListener('click', openSettingsModal);
    if (dom.btnTitleSettings) dom.btnTitleSettings.addEventListener('click', openSettingsModal);
    if (dom.btnCloseSettings) dom.btnCloseSettings.addEventListener('click', () => dom.settingsOverlay.classList.add('hidden'));
    if (dom.settingsOverlay) dom.settingsOverlay.addEventListener('click', (e) => { if (e.target === dom.settingsOverlay) dom.settingsOverlay.classList.add('hidden'); });
    if (dom.prefSound) dom.prefSound.addEventListener('change', () => {
      if (Prefs) Prefs.set({ muted: !dom.prefSound.checked });
      updateMuteIcon();
      if (dom.prefSound.checked) Audio.SFX.select();
    });
    if (dom.prefReducedMotion) dom.prefReducedMotion.addEventListener('change', () => {
      if (Prefs) Prefs.set({ reducedMotion: dom.prefReducedMotion.checked });
      Audio.SFX.select();
    });
    if (dom.prefHaptics) dom.prefHaptics.addEventListener('change', () => {
      if (Prefs) Prefs.set({ haptics: dom.prefHaptics.checked });
      haptic(18);
    });
    if (dom.aiDiffRow) {
      dom.aiDiffRow.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Audio.unlock(); Audio.SFX.select();
          if (Prefs) Prefs.set({ aiDifficulty: btn.dataset.diff });
          syncSettingsUI();
        });
      });
    }
    if (dom.btnSettingsRestart) dom.btnSettingsRestart.addEventListener('click', () => {
      if (isOnline()) return;
      dom.settingsOverlay.classList.add('hidden');
      if (matchMode === 'gauntlet' && state && state.boss) startGauntletMatch(state.player.deckId, state.boss.stage - 1);
      else startMatch(state ? state.player.deckId : chosenDeckId);
    });
    if (dom.btnSettingsLeave) dom.btnSettingsLeave.addEventListener('click', leaveToMenu);
    // Desktop keyboard shortcuts (never hijack text inputs)
    global.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key ? e.key.toLowerCase() : '';
      const anyModalOpen = [dom.deckOverlay, dom.multiplayerOverlay, dom.collectionOverlay, dom.profileOverlay, dom.settingsOverlay, dom.gauntletOverlay]
        .some((ov) => ov && !ov.classList.contains('hidden')) || (Zoom && Zoom.isOpen());
      if (k === 'm') {
        dom.btnMute.click();
        return;
      }
      if (k === 'escape') {
        if (Zoom && Zoom.isOpen()) { Zoom.close(); return; }
        if (dom.deckOverlay && !dom.deckOverlay.classList.contains('hidden')) { dom.deckOverlay.classList.add('hidden'); return; }
        if (dom.settingsOverlay && !dom.settingsOverlay.classList.contains('hidden')) { dom.settingsOverlay.classList.add('hidden'); return; }
        if (dom.gauntletOverlay && !dom.gauntletOverlay.classList.contains('hidden')) { dom.gauntletOverlay.classList.add('hidden'); return; }
        if (dom.profileOverlay && !dom.profileOverlay.classList.contains('hidden')) { dom.profileOverlay.classList.add('hidden'); return; }
        if (dom.collectionOverlay && !dom.collectionOverlay.classList.contains('hidden')) { dom.collectionOverlay.classList.add('hidden'); return; }
        if (state && state.phase === 'player_turn' && state.selectedIdx >= 0) {
          state.selectedIdx = -1; renderAll();
        }
        return;
      }
      if (anyModalOpen) return;
      if (!state || !dom.titleOverlay.classList.contains('hidden')) {
        if (k === 'c') dom.btnCollection.click();
        return;
      }
      if (k === 'd') { openDeckModal(); setModalTab('deck'); return; }
      if (k === 'l') { openDeckModal(); setModalTab('log'); return; }
      if (state.phase !== 'player_turn') return;
      if (k === '1' || k === '2' || k === '3') {
        const idx = Number(k) - 1;
        if (idx < state.player.hand.length && isCardPlayable(state.player, state.player.hand[idx])) {
          if (state.selectedIdx === idx) playPlayerCard(idx);
          else { Audio.unlock(); Audio.SFX.select(); state.selectedIdx = idx; renderAll(); }
        }
      } else if ((k === ' ' || k === 'enter') && state.selectedIdx >= 0) {
        e.preventDefault();
        playPlayerCard(state.selectedIdx);
      }
    });
    if (dom.btnEmote) dom.btnEmote.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      if (dom.emotePopover) dom.emotePopover.classList.toggle('hidden');
    });
    if (dom.btnDismissCoach) dom.btnDismissCoach.addEventListener('click', () => {
      coachDismissed = true;
      try { if (global.localStorage) global.localStorage.setItem(COACH_KEY, '1'); } catch (_e) { /* ignore */ }
      if (dom.coachTipBar) dom.coachTipBar.classList.add('hidden');
    });
    if (dom.titleDiffRow) {
      dom.titleDiffRow.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Audio.unlock(); Audio.SFX.select();
          if (Prefs) Prefs.set({ aiDifficulty: btn.dataset.diff });
          syncSettingsUI();
        });
      });
    }
    dom.btnDeck.addEventListener('click', openDeckModal);
    dom.actionFeed.addEventListener('click', () => { openDeckModal(); setModalTab('log'); });
    dom.tabDeck.addEventListener('click', () => setModalTab('deck'));
    dom.tabLog.addEventListener('click', () => setModalTab('log'));
    dom.tabRules.addEventListener('click', () => setModalTab('rules'));
    dom.btnCloseDeck.addEventListener('click', () => dom.deckOverlay.classList.add('hidden'));
    dom.deckOverlay.addEventListener('click', (e) => { if (e.target === dom.deckOverlay) dom.deckOverlay.classList.add('hidden'); });
    const attachLaneInspect = (slotEl, side) => {
      const openUnit = () => {
        if (!state) return;
        const f = state[side === 'rival' ? 'ai' : 'player'];
        if (!f || !f.unit || !Zoom) return;
        Zoom.open({
          cardId: f.unit.lineId,
          unitState: f.unit,
          isFoil: isFoilCard(f, f.unit.lineId),
          isChilled: isSideChilled(side === 'rival' ? 'ai' : 'player')
        });
      };
      slotEl.addEventListener('contextmenu', (e) => {
        const f = state && state[side === 'rival' ? 'ai' : 'player'];
        if (f && f.unit) { e.preventDefault(); openUnit(); }
      });
      slotEl.addEventListener('pointerdown', () => {
        laneZoomOpened = false;
        if (laneLongPressTimer) clearTimeout(laneLongPressTimer);
        laneLongPressTimer = setTimeout(() => {
          laneLongPressTimer = null;
          const f = state && state[side === 'rival' ? 'ai' : 'player'];
          if (f && f.unit) { laneZoomOpened = true; openUnit(); }
        }, 430);
      });
      const cancelLP = () => { if (laneLongPressTimer) { clearTimeout(laneLongPressTimer); laneLongPressTimer = null; } };
      slotEl.addEventListener('pointerup', cancelLP);
      slotEl.addEventListener('pointercancel', cancelLP);
      slotEl.addEventListener('pointerleave', cancelLP);
      slotEl.addEventListener('click', () => {
        if (laneZoomOpened) { laneZoomOpened = false; return; }
        if (state && state.phase === 'player_turn' && state.selectedIdx < 0) {
          const f = state[side === 'rival' ? 'ai' : 'player'];
          if (f && f.unit) { openUnit(); return; }
        }
        handleLaneClick(side);
      });
    };
    attachLaneInspect(dom.playerSlot, 'player');
    attachLaneInspect(dom.rivalSlot, 'rival');

    // Online Modal events
    dom.btnCloseMp.addEventListener('click', () => { MP.leave(); dom.multiplayerOverlay.classList.add('hidden'); });
    dom.multiplayerOverlay.addEventListener('click', (e) => { if (e.target === dom.multiplayerOverlay) { MP.leave(); dom.multiplayerOverlay.classList.add('hidden'); } });
    dom.tabMpFriend.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); MP.leave(); dom.mpWaitCard.classList.add('hidden'); dom.mpStatusBar.classList.add('hidden'); setMpTab('friend'); });
    dom.tabMpRandom.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); MP.leave(); dom.mpWaitCard.classList.add('hidden'); dom.mpStatusBar.classList.add('hidden'); setMpTab('random'); });
    dom.mpCodeInput.addEventListener('input', () => {
      const clean = MP.sanitizeCode(dom.mpCodeInput.value);
      if (dom.mpCodeInput.value !== clean) dom.mpCodeInput.value = clean;
    });
    dom.btnMpSwitchFaction.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      const wasActive = Boolean(MP.getSession().mode);
      if (wasActive) {
        MP.leave();
        dom.mpWaitCard.classList.add('hidden');
      }
      setFactionUI(chosenFaction === 'dinos' ? 'dragons' : 'dinos');
      renderDeckPicker(); updateMpProfileSummary();
      if (wasActive) {
        setMpStatus(`Switched to ${chosenFaction === 'dinos' ? 'Dinosaurs' : 'Dragons'} — tap CREATE or JOIN again.`, 'info', false, false);
      }
    });
    dom.btnMpGenCode.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); dom.mpCodeInput.value = MP.genCode(); });
    dom.btnMpCreate.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      const code = MP.createRoom(dom.mpCodeInput.value, getLocalMpProfile(), makeMpHandlers());
      if (code) dom.mpCodeInput.value = code;
    });
    dom.btnMpJoin.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      dom.mpWaitCard.classList.add('hidden');
      mpLastJoinCode = MP.sanitizeCode(dom.mpCodeInput.value);
      dom.mpCodeInput.value = mpLastJoinCode;
      MP.joinRoom(mpLastJoinCode, getLocalMpProfile(), makeMpHandlers());
    });
    dom.btnMpSwapJoin.addEventListener('click', () => {
      if (!mpRequiredFaction || !mpLastJoinCode) return;
      setFactionUI(mpRequiredFaction);
      renderDeckPicker(); updateMpProfileSummary();
      mpRequiredFaction = null;
      MP.joinRoom(mpLastJoinCode, getLocalMpProfile(), makeMpHandlers());
    });
    dom.btnMpFindRandom.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      MP.findRandomMatch(getLocalMpProfile(), makeMpHandlers());
    });
    dom.btnMpCancel.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      MP.leave();
      dom.mpWaitCard.classList.add('hidden');
      setMpStatus('Cancelled.', 'info', false, false);
    });
    dom.btnMpCopyCode.addEventListener('click', () => {
      const code = dom.mpRoomCodeDisplay.textContent;
      if (global.navigator && global.navigator.clipboard) global.navigator.clipboard.writeText(code).catch(() => {});
      setMpStatus(`Copied code ${code}! Share it with your friend.`, 'ready', true, false);
    });
    dom.btnMpCopyLink.addEventListener('click', () => {
      const code = dom.mpRoomCodeDisplay.textContent;
      const url = `${global.location.origin}${global.location.pathname}?room=${encodeURIComponent(code)}`;
      if (global.navigator && global.navigator.clipboard) global.navigator.clipboard.writeText(url).catch(() => {});
      setMpStatus(`Invite link copied for room ${code}!`, 'ready', true, false);
    });
  }

  global.DDMatchHistory = {
    getAll: getMatchHistory,
    clear: () => {
      try {
        if (global.localStorage) global.localStorage.removeItem(MATCH_HISTORY_KEY);
        return true;
      } catch (_err) {
        return false;
      }
    }
  };

  initStaticIcons(); bindEvents();
})(window);
