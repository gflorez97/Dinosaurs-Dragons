/* Dinosaurs & Dragons — Player Profile, Rewards, Inventory, Packs, Quests & Achievements
 * Local-first progression stored in localStorage (`dd_profile_v1`, schema v2), zero DOM deps.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'dd_profile_v1';
  const SCHEMA_VERSION = 2;
  const SAVE_PREFIX = 'DD2:';
  const ALL_STORAGE_KEYS = [
    'dd_profile_v1',
    'dd_custom_decks_v1',
    'dd_match_history_v1',
    'dd_prefs_v1',
    'dd_player_name_v1',
    'dd_tips_dismissed_v1'
  ];
  const PACK_COSTS = { dual: 90, dinos: 100, dragons: 100 };
  const EPIC_PITY_LIMIT = 5;

  const RARITIES = {
    common: { key: 'common', label: 'Common', color: '#868e96', craftCost: 40, dustValue: 15, weight: 58 },
    rare: { key: 'rare', label: 'Rare', color: '#228be6', craftCost: 90, dustValue: 35, weight: 30 },
    epic: { key: 'epic', label: 'Epic', color: '#ae3ec9', craftCost: 180, dustValue: 80, weight: 12 }
  };
  const FOIL_CRAFT_COST = 220;
  const FOIL_DUST_VALUE = 120;
  const FIRST_WIN_BONUS_AMBER = 35;

  /* Forgiving 7-day login streak ladder (missing a day resets to Day 1; owned items are never lost). */
  const STREAK_REWARDS = [
    { day: 1, amber: 35, card: false, label: '+35◆' },
    { day: 2, amber: 45, card: false, label: '+45◆' },
    { day: 3, amber: 25, card: true, minRarity: null, forceFoil: false, label: '+25◆ + Card' },
    { day: 4, amber: 55, card: false, label: '+55◆' },
    { day: 5, amber: 65, card: false, label: '+65◆' },
    { day: 6, amber: 30, card: true, minRarity: 'rare', forceFoil: false, label: '+30◆ + Rare+' },
    { day: 7, amber: 120, card: true, minRarity: 'rare', forceFoil: true, label: '+120◆ + ✦ Foil' }
  ];
  const DAILY_GIFT_AMBER = STREAK_REWARDS[0].amber;

  /* Rarity mapping for all 12 unit lines and 20 action spells */
  const CARD_RARITY = {
    // Dragon units
    pyrelord: 'common',
    imperial_lung: 'common',
    magma_wyrm: 'rare',
    ryujin: 'epic',
    frost_wyrm: 'epic',
    twin_hydra: 'epic',
    // Dino units
    apex_rex: 'common',
    horned_bastion: 'common',
    thorn_ankylo: 'rare',
    gale_raptor: 'rare',
    sky_ptero: 'rare',
    spike_stego: 'rare',
    // Dragon spells
    magma_scales: 'common',
    ryus_fury: 'common',
    phoenix_tonic: 'common',
    cinder_burst: 'rare',
    searing_roar: 'rare',
    ember_aegis: 'rare',
    tidal_surge: 'rare',
    volcanic_breath: 'epic',
    crimson_maelstrom: 'epic',
    pearl_of_deep: 'epic',
    // Dino spells
    primeval_bark: 'common',
    raptors_fury: 'common',
    amber_nectar: 'common',
    tangle_vines: 'rare',
    stone_shell: 'rare',
    razor_wind: 'rare',
    tailwind: 'rare',
    earthshaker_stomp: 'epic',
    savage_charge: 'epic',
    ambush_dash: 'epic'
  };

  /* Welcome Kit: players immediately own starter cards + 1 foil per side & chase the rest! */
  const WELCOME_INVENTORY = {
    pyrelord: 4, imperial_lung: 4, magma_wyrm: 2, ryujin: 1, frost_wyrm: 1, twin_hydra: 1,
    magma_scales: 2, ryus_fury: 2, phoenix_tonic: 2, cinder_burst: 1, searing_roar: 1, ember_aegis: 1,
    apex_rex: 4, horned_bastion: 4, thorn_ankylo: 2, gale_raptor: 2, sky_ptero: 1, spike_stego: 1,
    primeval_bark: 2, raptors_fury: 2, amber_nectar: 2, tangle_vines: 1, stone_shell: 1, razor_wind: 1
  };
  const WELCOME_FOILS = ['apex_rex', 'pyrelord'];

  function getRawUnlockedCount(p) {
    const Data = getData();
    if (!Data || !p || !p.owned) return 0;
    const allIds = Object.keys(Data.UNIT_LINES).concat(Object.keys(Data.SPELLS));
    return allIds.filter((id) => (Number(p.owned[id]) || 0) > 0).length;
  }

  const ACHIEVEMENTS = [
    { id: 'first_win', name: 'First Blood', desc: 'Win 1 battle.', title: 'Duelist', rewardAmber: 40, check: (p) => p.stats.wins >= 1 },
    { id: 'pack_1', name: 'Pack Ripper', desc: 'Open 1 booster pack.', title: 'Collector', rewardAmber: 25, check: (p) => (p.stats.packsOpened || 0) >= 1 },
    { id: 'custom_1', name: 'Decksmith', desc: 'Save 1 custom deck.', title: 'Tactician', rewardAmber: 40, check: (p) => (p.stats.customDecksSaved || 0) >= 1 },
    { id: 'streak_3', name: 'Hot Streak', desc: 'Reach a 3-win streak.', title: 'Unstoppable', rewardAmber: 70, check: (p) => p.stats.bestStreak >= 3 },
    { id: 'evo_10', name: 'Master Breeder', desc: 'Trigger 10 evolutions.', title: 'Evolutionist', rewardAmber: 60, check: (p) => p.stats.evolutions >= 10 },
    { id: 'dragon_5', name: 'Flame Sovereign', desc: 'Win 5 battles as Dragons.', title: 'Dragon Tamer', rewardAmber: 80, check: (p) => p.stats.winsDragons >= 5 },
    { id: 'dino_5', name: 'Emerald Alpha', desc: 'Win 5 battles as Dinosaurs.', title: 'Dino Wrangler', rewardAmber: 80, check: (p) => p.stats.winsDinos >= 5 },
    { id: 'foil_3', name: 'Shiny Hunter', desc: 'Unlock 4 Foil variants.', title: 'Foil Collector', rewardAmber: 75, check: (p) => (p.foils || []).length >= 4 },
    { id: 'cards_28', name: 'Binder Builder', desc: 'Unlock 28/32 unique cards.', title: 'Archivist', rewardAmber: 80, check: (p) => getRawUnlockedCount(p) >= 28 },
    { id: 'online_1', name: 'Sky Duelist', desc: 'Win 1 online duel.', title: 'Sky Duelist', rewardAmber: 100, check: (p) => p.stats.onlineWins >= 1 },
    { id: 'hard_1', name: 'Hardcore Tamer', desc: 'Win 1 match vs Hard AI.', title: 'Apex Tamer', rewardAmber: 90, check: (p) => (p.stats.hardWins || 0) >= 1 },
    { id: 'gauntlet_1', name: 'Boss Slayer', desc: 'Clear the 3-Boss Gauntlet.', title: 'Gauntlet Champion', rewardAmber: 100, check: (p) => (p.gauntlet && p.gauntlet.clears >= 1) },
    { id: 'wins_10', name: 'Apex Veteran', desc: 'Win 10 total battles.', title: 'Apex Champion', rewardAmber: 120, check: (p) => p.stats.wins >= 10 }
  ];

  const QUEST_POOL = [
    { id: 'q_win_2', label: 'Win 2 battles', target: 2, rewardAmber: 60, rewardXp: 45, metric: 'wins' },
    { id: 'q_play_3', label: 'Play 3 battles', target: 3, rewardAmber: 45, rewardXp: 35, metric: 'games' },
    { id: 'q_evo_2', label: 'Evolve units 2 times', target: 2, rewardAmber: 50, rewardXp: 40, metric: 'evolutions' },
    { id: 'q_dmg_35', label: 'Deal 35 total damage', target: 35, rewardAmber: 50, rewardXp: 40, metric: 'dmgDealt' },
    { id: 'q_win_dino', label: 'Win 1 game as Dinosaurs', target: 1, rewardAmber: 45, rewardXp: 35, metric: 'winsDinos' },
    { id: 'q_win_drg', label: 'Win 1 game as Dragons', target: 1, rewardAmber: 45, rewardXp: 35, metric: 'winsDragons' }
  ];

  function getData() { return global.DDData; }

  function isStorageAvailable() {
    try {
      if (!global.localStorage) return false;
      const probe = '__dd_storage_probe__';
      global.localStorage.setItem(probe, '1');
      global.localStorage.removeItem(probe);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function getTodayKey(now) {
    const d = now ? new Date(now) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function getYesterdayKey(now) {
    const d = now ? new Date(now) : new Date();
    d.setDate(d.getDate() - 1);
    return getTodayKey(d);
  }
  function xpForNextLevel(level) {
    return 100 + Math.max(0, level - 1) * 50;
  }
  function getCardRarity(cardId) {
    return CARD_RARITY[cardId] || 'common';
  }
  function getRarityMeta(cardId) {
    return RARITIES[getCardRarity(cardId)] || RARITIES.common;
  }
  function pickDailyQuests(dateKey) {
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
    const pool = QUEST_POOL.slice();
    const out = [];
    for (let i = 0; i < 3 && pool.length; i++) {
      const idx = (hash + i * 7) % pool.length;
      const q = pool.splice(idx, 1)[0];
      out.push({ id: q.id, label: q.label, target: q.target, progress: 0, rewardAmber: q.rewardAmber, rewardXp: q.rewardXp, metric: q.metric, claimed: false });
    }
    return out;
  }

  function utf8ToBase64(str) {
    if (typeof global.btoa === 'function') {
      if (typeof TextEncoder === 'function') {
        const bytes = new TextEncoder().encode(str);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return global.btoa(bin);
      }
      return global.btoa(unescape(encodeURIComponent(str)));
    }
    if (typeof Buffer === 'function') {
      return Buffer.from(str, 'utf8').toString('base64');
    }
    throw new Error('Base64 encoding unavailable.');
  }

  function base64ToUtf8(b64) {
    if (typeof global.atob === 'function') {
      const bin = global.atob(b64);
      if (typeof TextDecoder === 'function') {
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
      }
      return decodeURIComponent(escape(bin));
    }
    if (typeof Buffer === 'function') {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
    throw new Error('Base64 decoding unavailable.');
  }

  function createDefaultProfile(name) {
    const dateKey = getTodayKey();
    return {
      schemaVersion: SCHEMA_VERSION,
      name: String(name || 'Duelist').trim().slice(0, 16) || 'Duelist',
      title: 'Hatchling',
      unlockedTitles: ['Hatchling'],
      avatarFaction: 'dinos',
      level: 1,
      xp: 0,
      amber: 120,
      shards: 40,
      owned: Object.assign({}, WELCOME_INVENTORY),
      foils: WELCOME_FOILS.slice(),
      sandboxAll: false,
      epicPity: 0,
      loginStreak: 0,
      lastGiftDay: '',
      stats: {
        games: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        onlineWins: 0,
        hardWins: 0,
        winsDinos: 0,
        winsDragons: 0,
        streak: 0,
        bestStreak: 0,
        evolutions: 0,
        dmgDealt: 0,
        packsOpened: 0,
        customDecksSaved: 0,
        deckWins: {}
      },
      achievements: [],
      questsDate: dateKey,
      quests: pickDailyQuests(dateKey),
      dailyGiftDate: '',
      firstWinDate: '',
      backfilledFromHistory: false,
      gauntlet: { active: false, stage: 0, deckId: '', clears: 0, bestStage: 0 }
    };
  }

  function backfillStatsFromHistory(p) {
    if (!p || p.backfilledFromHistory) return false;
    p.backfilledFromHistory = true;
    let history = [];
    try {
      const raw = global.localStorage ? global.localStorage.getItem('dd_match_history_v1') : null;
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) history = parsed;
    } catch (_e) { return false; }
    if (!history.length) return false;
    // Replay oldest -> newest so streaks compute accurately
    const chron = history.slice().reverse();
    let streak = 0;
    chron.forEach((m) => {
      if (!m || typeof m !== 'object') return;
      p.stats.games += 1;
      p.stats.evolutions += Math.max(0, Number(m.stats && m.stats.evolutions) || 0);
      p.stats.dmgDealt += Math.max(0, Number(m.stats && m.stats.dmgDealt) || 0);
      if (m.outcome === 'win') {
        p.stats.wins += 1;
        streak += 1;
        if (streak > p.stats.bestStreak) p.stats.bestStreak = streak;
        if (m.mode === 'online') p.stats.onlineWins += 1;
        if (m.deckFaction === 'dinos') p.stats.winsDinos += 1;
        if (m.deckFaction === 'dragons') p.stats.winsDragons += 1;
        if (m.deckId) p.stats.deckWins[m.deckId] = (p.stats.deckWins[m.deckId] || 0) + 1;
      } else if (m.outcome === 'draw') {
        p.stats.draws += 1;
        streak = 0;
      } else {
        p.stats.losses += 1;
        streak = 0;
      }
    });
    p.stats.streak = streak;
    return true;
  }

  function normalizeProfile(raw) {
    const base = createDefaultProfile();
    if (!raw || typeof raw !== 'object') return base;
    const p = Object.assign({}, base, raw);
    p.schemaVersion = SCHEMA_VERSION;
    p.name = String(raw.name || base.name).replace(/[<>"'`]/g, '').trim().slice(0, 16) || 'Duelist';
    p.level = Math.max(1, Number(raw.level) || 1);
    p.xp = Math.max(0, Number(raw.xp) || 0);
    p.amber = Math.max(0, Number(raw.amber) || 0);
    p.shards = Math.max(0, Number(raw.shards) || 0);
    p.sandboxAll = Boolean(raw.sandboxAll);
    p.avatarFaction = raw.avatarFaction === 'dragons' ? 'dragons' : 'dinos';
    p.unlockedTitles = Array.isArray(raw.unlockedTitles) && raw.unlockedTitles.length ? Array.from(new Set(raw.unlockedTitles)) : ['Hatchling'];
    p.title = p.unlockedTitles.includes(raw.title) ? raw.title : p.unlockedTitles[0];
    p.owned = raw.owned && typeof raw.owned === 'object' ? Object.assign({}, raw.owned) : Object.assign({}, WELCOME_INVENTORY);
    p.foils = Array.isArray(raw.foils) ? Array.from(new Set(raw.foils)) : WELCOME_FOILS.slice();
    p.epicPity = Math.max(0, Math.min(EPIC_PITY_LIMIT - 1, Math.floor(Number(raw.epicPity) || 0)));
    p.stats = Object.assign({}, base.stats, raw.stats || {});
    p.stats.hardWins = Math.max(0, Number(p.stats.hardWins) || 0);
    p.stats.customDecksSaved = Math.max(0, Number(p.stats.customDecksSaved) || 0);
    p.stats.deckWins = raw.stats && raw.stats.deckWins && typeof raw.stats.deckWins === 'object' ? Object.assign({}, raw.stats.deckWins) : {};
    p.achievements = Array.isArray(raw.achievements) ? Array.from(new Set(raw.achievements)) : [];
    const legacyGift = typeof raw.dailyGiftDate === 'string' ? raw.dailyGiftDate : '';
    const lastGift = typeof raw.lastGiftDay === 'string' && raw.lastGiftDay ? raw.lastGiftDay : legacyGift;
    p.lastGiftDay = lastGift;
    p.dailyGiftDate = lastGift;
    p.loginStreak = Math.max(0, Math.min(7, Math.floor(Number(raw.loginStreak) || (lastGift ? 1 : 0))));
    p.firstWinDate = typeof raw.firstWinDate === 'string' ? raw.firstWinDate : '';
    p.backfilledFromHistory = Boolean(raw.backfilledFromHistory);
    const rg = raw.gauntlet && typeof raw.gauntlet === 'object' ? raw.gauntlet : {};
    p.gauntlet = {
      active: Boolean(rg.active),
      stage: Math.max(0, Math.min(2, Math.floor(Number(rg.stage) || 0))),
      deckId: typeof rg.deckId === 'string' ? rg.deckId : '',
      clears: Math.max(0, Math.floor(Number(rg.clears) || 0)),
      bestStage: Math.max(0, Math.min(3, Math.floor(Number(rg.bestStage) || 0)))
    };
    const today = getTodayKey();
    if (raw.questsDate === today && Array.isArray(raw.quests) && raw.quests.length === 3) {
      p.questsDate = today;
      p.quests = raw.quests.map((q) => {
        const target = Math.max(1, Number(q && q.target) || 1);
        const progress = Math.max(0, Math.min(target, Number(q && q.progress) || 0));
        return Object.assign({}, q, { target, progress, claimed: Boolean(q && q.claimed) });
      });
    } else {
      p.questsDate = today;
      p.quests = pickDailyQuests(today);
    }
    return p;
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        const upgraded = !parsed || (Number(parsed.schemaVersion) || 1) < SCHEMA_VERSION;
        cache = normalizeProfile(parsed);
        if (upgraded) {
          checkAchievements();
          save();
        }
        return cache;
      }
    } catch (_e) { /* ignore */ }
    const savedName = (() => {
      try { return global.localStorage ? global.localStorage.getItem('dd_player_name_v1') : ''; } catch (_e) { return ''; }
    })();
    cache = createDefaultProfile(savedName || 'Duelist');
    if (backfillStatsFromHistory(cache)) {
      checkAchievements();
    }
    save();
    return cache;
  }

  function save() {
    try {
      if (global.localStorage && cache) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
      }
    } catch (_e) { /* ignore */ }
  }

  function resetCache() { cache = null; }

  function getProfile() {
    const p = load();
    // Refresh daily quests if clock rolled over to a new day while tab stayed open
    const today = getTodayKey();
    if (p.questsDate !== today) {
      p.questsDate = today;
      p.quests = pickDailyQuests(today);
      save();
    }
    return p;
  }

  function getOwnedCount(cardId) {
    const p = getProfile();
    if (p.sandboxAll) return Infinity;
    return Math.max(0, Number(p.owned[cardId]) || 0);
  }

  function isFoilUnlocked(cardId) {
    const p = getProfile();
    if (p.sandboxAll) return true;
    return p.foils.includes(cardId);
  }

  function setSandboxMode(enabled) {
    const p = getProfile();
    p.sandboxAll = Boolean(enabled);
    save();
    return p.sandboxAll;
  }

  function isSandboxMode() {
    return Boolean(getProfile().sandboxAll);
  }

  function setName(name) {
    const p = getProfile();
    const clean = String(name || '').replace(/[<>"'`]/g, '').trim().slice(0, 16);
    if (clean) p.name = clean;
    save();
    try { if (global.localStorage && clean) global.localStorage.setItem('dd_player_name_v1', clean); } catch (_e) { /* ignore */ }
    return p.name;
  }

  function setAvatarFaction(faction) {
    const p = getProfile();
    p.avatarFaction = faction === 'dragons' ? 'dragons' : 'dinos';
    save();
    return p.avatarFaction;
  }

  function setTitle(title) {
    const p = getProfile();
    if (p.unlockedTitles.includes(title)) {
      p.title = title;
      save();
    }
    return p.title;
  }

  function getMaxCopies(cardId) {
    const def = getData() && getData().getCardDef(cardId);
    if (!def) return 6;
    return def.type === 'unit' ? 6 : 3;
  }

  function grantCardDrop(cardId, forceFoil) {
    const p = getProfile();
    const def = getData().getCardDef(cardId);
    if (!def) return null;
    const rarity = getCardRarity(cardId);
    const meta = RARITIES[rarity];
    const maxCopies = getMaxCopies(cardId);
    const current = Math.max(0, Number(p.owned[cardId]) || 0);
    const wantFoil = Boolean(forceFoil);

    if (wantFoil && !p.foils.includes(cardId)) {
      p.foils.push(cardId);
      // Also grant 1 regular copy if the player didn't own any yet
      if (current === 0) p.owned[cardId] = 1;
      return { cardId, rarity, isFoil: true, isNew: current === 0, isNewFoil: true, convertedShards: 0 };
    }
    if (wantFoil && p.foils.includes(cardId)) {
      p.shards += FOIL_DUST_VALUE;
      return { cardId, rarity, isFoil: true, isNew: false, isNewFoil: false, convertedShards: FOIL_DUST_VALUE };
    }
    if (current < maxCopies) {
      p.owned[cardId] = current + 1;
      return { cardId, rarity, isFoil: false, isNew: current === 0, isNewFoil: false, convertedShards: 0 };
    }
    p.shards += meta.dustValue;
    return { cardId, rarity, isFoil: false, isNew: false, isNewFoil: false, convertedShards: meta.dustValue };
  }

  function rollCardId(options) {
    const opts = options || {};
    const Data = getData();
    const p = getProfile();
    const allIds = Object.keys(Data.UNIT_LINES).concat(Object.keys(Data.SPELLS))
      .filter((id) => !opts.faction || Data.getCardDef(id).faction === opts.faction);
    const r = opts.rng ? opts.rng() : Math.random();
    let targetRarity = 'common';
    if (opts.forceRarity) {
      targetRarity = opts.forceRarity;
    } else if (opts.minRarity === 'rare') {
      targetRarity = r < 0.28 ? 'epic' : 'rare';
    } else {
      targetRarity = r < 0.12 ? 'epic' : r < 0.42 ? 'rare' : 'common';
    }
    let pool = allIds.filter((id) => getCardRarity(id) === targetRarity);
    if (!pool.length) pool = allIds;
    // Soft duplicate protection: favor cards the player hasn't maxed out yet!
    if (opts.preferMissing) {
      const missing = pool.filter((id) => (Number(p.owned[id]) || 0) < getMaxCopies(id));
      if (missing.length) pool = missing;
    }
    const pickIdx = Math.floor((opts.rng ? opts.rng() : Math.random()) * pool.length);
    return pool[pickIdx];
  }

  function addXp(amount) {
    const p = getProfile();
    p.xp += Math.max(0, Math.round(amount));
    let leveledUp = 0;
    while (p.xp >= xpForNextLevel(p.level)) {
      p.xp -= xpForNextLevel(p.level);
      p.level += 1;
      p.amber += 50;
      leveledUp += 1;
    }
    return leveledUp;
  }

  function checkAchievements() {
    const p = getProfile();
    const unlocked = [];
    ACHIEVEMENTS.forEach((a) => {
      if (p.achievements.includes(a.id)) return;
      if (a.check(p)) {
        p.achievements.push(a.id);
        p.amber += a.rewardAmber;
        if (a.title && !p.unlockedTitles.includes(a.title)) p.unlockedTitles.push(a.title);
        unlocked.push(a);
      }
    });
    return unlocked;
  }

  function recordMatchResult(summary) {
    const p = getProfile();
    const {
      outcome = 'lose', mode = 'ai', difficulty = 'normal',
      round = 1, faction = 'dinos', deckId = '', evolutions = 0, dmgDealt = 0, rng = null
    } = summary || {};

    p.stats.games += 1;
    p.stats.evolutions += Math.max(0, evolutions);
    p.stats.dmgDealt += Math.max(0, dmgDealt);

    let amberBase = outcome === 'win' ? (mode === 'online' ? 60 : 40) : outcome === 'draw' ? 20 : 15;
    let xpGain = outcome === 'win' ? (mode === 'online' ? 65 : 45) : outcome === 'draw' ? 28 : 18;
    const diffMult = mode === 'online' ? 1.0 : (difficulty === 'hard' ? 1.3 : difficulty === 'easy' ? 0.8 : 1.0);
    let amberEarned = Math.round((amberBase + Math.min(9, round) * 2) * diffMult);

    const today = getTodayKey();
    let firstWinBonus = 0;
    if (outcome === 'win') {
      p.stats.wins += 1;
      p.stats.streak += 1;
      if (p.stats.streak > p.stats.bestStreak) p.stats.bestStreak = p.stats.streak;
      if (p.stats.streak >= 2) amberEarned += Math.min(25, p.stats.streak * 5);
      if (p.firstWinDate !== today) {
        p.firstWinDate = today;
        firstWinBonus = FIRST_WIN_BONUS_AMBER;
        amberEarned += firstWinBonus;
      }
      if (mode === 'online') p.stats.onlineWins += 1;
      if (mode === 'ai' && difficulty === 'hard') p.stats.hardWins = (p.stats.hardWins || 0) + 1;
      if (faction === 'dinos') p.stats.winsDinos += 1;
      if (faction === 'dragons') p.stats.winsDragons += 1;
      if (deckId) p.stats.deckWins[deckId] = (p.stats.deckWins[deckId] || 0) + 1;
    } else if (outcome === 'draw') {
      p.stats.draws += 1;
      p.stats.streak = 0;
    } else {
      p.stats.losses += 1;
      p.stats.streak = 0;
    }

    p.amber += amberEarned;
    const levelsGained = addXp(Math.round(xpGain * diffMult));

    // Update daily quests
    const questUpdates = [];
    p.quests.forEach((q) => {
      if (q.claimed) return;
      let delta = 0;
      if (q.metric === 'games') delta = 1;
      else if (q.metric === 'wins' && outcome === 'win') delta = 1;
      else if (q.metric === 'winsDinos' && outcome === 'win' && faction === 'dinos') delta = 1;
      else if (q.metric === 'winsDragons' && outcome === 'win' && faction === 'dragons') delta = 1;
      else if (q.metric === 'evolutions') delta = Math.max(0, evolutions);
      else if (q.metric === 'dmgDealt') delta = Math.max(0, dmgDealt);
      if (delta > 0) {
        const before = q.progress;
        q.progress = Math.min(q.target, q.progress + delta);
        if (q.progress >= q.target && before < q.target) questUpdates.push(q);
      }
    });

    // Random card reward on EVERY WIN (15% Foil, first win of day favors unmaxed cards!)
    let cardReward = null;
    if (outcome === 'win') {
      const cardId = rollCardId({ rng, preferMissing: firstWinBonus > 0 });
      const foilRoll = (rng ? rng() : Math.random()) < 0.15;
      cardReward = grantCardDrop(cardId, foilRoll);
    }

    const newAchievements = checkAchievements();
    save();

    return {
      amberEarned,
      firstWinBonus,
      xpEarned: Math.round(xpGain * diffMult),
      levelsGained,
      cardReward,
      questUpdates,
      newAchievements,
      profile: p
    };
  }

  function recordCustomDeckSaved() {
    const p = getProfile();
    p.stats.customDecksSaved = Math.max(0, Number(p.stats.customDecksSaved) || 0) + 1;
    const newAchievements = checkAchievements();
    save();
    return { newAchievements };
  }

  function getLoginStreakInfo(now) {
    const p = getProfile();
    const today = getTodayKey(now);
    const yesterday = getYesterdayKey(now);
    const lastDay = p.lastGiftDay || p.dailyGiftDate || '';
    const claimedToday = lastDay === today;
    if (claimedToday) {
      const streakDay = Math.max(1, Math.min(7, p.loginStreak || 1));
      return { streakDay, nextDay: (streakDay % 7) + 1, ready: false, claimedToday: true, missedReset: false, lastGiftDay: lastDay, rewards: STREAK_REWARDS };
    }
    if (lastDay === yesterday && (p.loginStreak || 0) >= 1) {
      const streakDay = Math.max(1, Math.min(7, p.loginStreak));
      return { streakDay, nextDay: (streakDay % 7) + 1, ready: true, claimedToday: false, missedReset: false, lastGiftDay: lastDay, rewards: STREAK_REWARDS };
    }
    return {
      streakDay: 0,
      nextDay: 1,
      ready: true,
      claimedToday: false,
      missedReset: Boolean(lastDay && (p.loginStreak || 0) > 0),
      lastGiftDay: lastDay,
      rewards: STREAK_REWARDS
    };
  }

  function isDailyGiftReady(now) {
    return getLoginStreakInfo(now).ready;
  }

  function claimDailyGift(rng, now) {
    const p = getProfile();
    const info = getLoginStreakInfo(now);
    if (!info.ready) return { ok: false, error: 'Already claimed today!' };
    const today = getTodayKey(now);
    const day = info.nextDay;
    const reward = STREAK_REWARDS[day - 1] || STREAK_REWARDS[0];
    p.lastGiftDay = today;
    p.dailyGiftDate = today;
    p.loginStreak = day;
    p.amber += reward.amber;
    let cardDrop = null;
    if (reward.card) {
      const cardId = rollCardId({ rng, minRarity: reward.minRarity || null, preferMissing: true });
      const isFoil = reward.forceFoil ? true : (rng ? rng() : Math.random()) < 0.12;
      cardDrop = grantCardDrop(cardId, isFoil);
    }
    const newAchievements = checkAchievements();
    save();
    return { ok: true, streakDay: day, amber: reward.amber, cardDrop, reward, newAchievements };
  }

  function getFavoriteFaction() {
    const p = getProfile();
    if (p.stats.winsDinos > p.stats.winsDragons) return 'Dinosaurs';
    if (p.stats.winsDragons > p.stats.winsDinos) return 'Dragons';
    return p.avatarFaction === 'dragons' ? 'Dragons' : 'Dinosaurs';
  }

  function getTopDeckId() {
    const dw = getProfile().stats.deckWins || {};
    let bestId = null; let bestCnt = 0;
    Object.keys(dw).forEach((id) => { if (dw[id] > bestCnt) { bestCnt = dw[id]; bestId = id; } });
    return bestId ? { id: bestId, wins: bestCnt } : null;
  }

  function claimQuest(questId) {
    const p = getProfile();
    const q = p.quests.find((x) => x.id === questId);
    if (!q || q.claimed || q.progress < q.target) return { ok: false, error: 'Quest not ready.' };
    q.claimed = true;
    p.amber += q.rewardAmber;
    const levelsGained = addXp(q.rewardXp);
    const newAchievements = checkAchievements();
    save();
    return { ok: true, amber: q.rewardAmber, xp: q.rewardXp, levelsGained, newAchievements };
  }

  function openPack(packType, rng) {
    const cost = PACK_COSTS[packType];
    if (!cost) return { ok: false, error: 'Unknown pack.' };
    const p = getProfile();
    if (p.amber < cost) return { ok: false, error: `Need ${cost} Amber (you have ${p.amber}).` };
    p.amber -= cost;
    p.stats.packsOpened += 1;
    const faction = packType === 'dinos' || packType === 'dragons' ? packType : null;
    const foilChance = packType === 'dual' ? 0.2 : 0.16;
    const pityArmed = (p.epicPity || 0) >= EPIC_PITY_LIMIT - 1;

    const drops = [];
    let epicHit = false;
    let epicPityHit = false;
    for (let i = 0; i < 3; i++) {
      let opts = { faction, rng };
      if (i === 2) {
        if (pityArmed && !epicHit) {
          opts = { faction, forceRarity: 'epic', rng };
          epicPityHit = true;
        } else {
          opts = { faction, minRarity: 'rare', rng };
        }
      }
      const cardId = rollCardId(opts);
      const isFoil = (rng ? rng() : Math.random()) < foilChance;
      const drop = grantCardDrop(cardId, isFoil);
      if (drop && drop.rarity === 'epic') epicHit = true;
      drops.push(drop);
    }
    p.epicPity = epicHit ? 0 : Math.min(EPIC_PITY_LIMIT - 1, (p.epicPity || 0) + 1);
    const newAchievements = checkAchievements();
    save();
    return { ok: true, drops, cost, remainingAmber: p.amber, epicHit, epicPityHit, epicPity: p.epicPity, newAchievements };
  }

  function craftCard(cardId, asFoil) {
    const p = getProfile();
    const def = getData().getCardDef(cardId);
    if (!def) return { ok: false, error: 'Unknown card.' };
    if (asFoil) {
      if (p.foils.includes(cardId)) return { ok: false, error: 'Foil already unlocked.' };
      if (p.shards < FOIL_CRAFT_COST) return { ok: false, error: `Need ${FOIL_CRAFT_COST} Shards.` };
      p.shards -= FOIL_CRAFT_COST;
      p.foils.push(cardId);
      if ((p.owned[cardId] || 0) === 0) p.owned[cardId] = 1;
      const newAchievements = checkAchievements();
      save();
      return { ok: true, cost: FOIL_CRAFT_COST, isFoil: true, newAchievements };
    }
    const maxCopies = getMaxCopies(cardId);
    const current = Math.max(0, Number(p.owned[cardId]) || 0);
    if (current >= maxCopies) return { ok: false, error: `Already own max ${maxCopies} copies.` };
    const meta = getRarityMeta(cardId);
    if (p.shards < meta.craftCost) return { ok: false, error: `Need ${meta.craftCost} Shards.` };
    p.shards -= meta.craftCost;
    p.owned[cardId] = current + 1;
    save();
    return { ok: true, cost: meta.craftCost, owned: p.owned[cardId] };
  }

  function getCollectionProgress() {
    const p = getProfile();
    const Data = getData();
    const allIds = Object.keys(Data.UNIT_LINES).concat(Object.keys(Data.SPELLS));
    const unlockedCount = allIds.filter((id) => p.sandboxAll || (Number(p.owned[id]) || 0) > 0).length;
    const foilCount = p.sandboxAll ? allIds.length : p.foils.filter((id) => allIds.includes(id)).length;
    const maxedCount = allIds.filter((id) => p.sandboxAll || (Number(p.owned[id]) || 0) >= getMaxCopies(id)).length;
    return { totalCards: allIds.length, unlockedCount, foilCount, maxedCount };
  }

  function getUnclaimedQuestCount(now) {
    const p = getProfile();
    const qReady = p.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
    return qReady + (getLoginStreakInfo(now).ready ? 1 : 0);
  }

  function getNextGoal(now) {
    const p = getProfile();
    const streak = getLoginStreakInfo(now);
    if (streak.ready) {
      const rw = STREAK_REWARDS[streak.nextDay - 1] || STREAK_REWARDS[0];
      return { kind: 'gift', label: `Day ${streak.nextDay} Gift Ready!`, sub: rw.label, pct: 100, tab: 'quests' };
    }
    const readyQuest = p.quests.find((q) => !q.claimed && q.progress >= q.target);
    if (readyQuest) {
      return { kind: 'quest', label: `Claim: ${readyQuest.label}`, sub: `+${readyQuest.rewardAmber}◆`, pct: 100, tab: 'quests' };
    }
    if (p.amber >= PACK_COSTS.dual) {
      return { kind: 'pack', label: 'Pack Ready to Open!', sub: `${p.amber}◆ available`, pct: 100, tab: 'packs' };
    }
    const need = Math.max(1, PACK_COSTS.dual - p.amber);
    return {
      kind: 'pack',
      label: `Next Pack in ${need}◆`,
      sub: `${p.amber}/${PACK_COSTS.dual}◆ for Dual Clash`,
      pct: Math.min(100, Math.round((p.amber / PACK_COSTS.dual) * 100)),
      tab: 'packs'
    };
  }

  function exportSaveData() {
    const p = getProfile();
    const keys = { dd_profile_v1: p };
    try {
      if (global.localStorage) {
        ALL_STORAGE_KEYS.forEach((k) => {
          if (k === 'dd_profile_v1') return;
          const raw = global.localStorage.getItem(k);
          if (raw === null || raw === undefined) return;
          if (k === 'dd_player_name_v1' || k === 'dd_tips_dismissed_v1') {
            keys[k] = String(raw);
          } else {
            try { keys[k] = JSON.parse(raw); } catch (_e) { /* skip corrupt key */ }
          }
        });
      }
    } catch (_e) { /* ignore */ }
    return {
      app: 'Dinosaurs&Dragons',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      keys
    };
  }

  function exportSaveString() {
    return SAVE_PREFIX + utf8ToBase64(JSON.stringify(exportSaveData()));
  }

  function importSaveString(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return { ok: false, error: 'Paste a save code or select a backup file.' };
    let jsonText = trimmed;
    if (trimmed.startsWith(SAVE_PREFIX)) {
      try {
        jsonText = base64ToUtf8(trimmed.slice(SAVE_PREFIX.length).trim());
      } catch (_e) {
        return { ok: false, error: 'Invalid save code (base64 decode failed).' };
      }
    }
    let obj = null;
    try {
      obj = JSON.parse(jsonText);
    } catch (_e) {
      return { ok: false, error: 'Invalid save data (corrupt JSON).' };
    }
    if (!obj || typeof obj !== 'object' || obj.app !== 'Dinosaurs&Dragons' || !obj.keys || typeof obj.keys !== 'object' || !obj.keys.dd_profile_v1) {
      return { ok: false, error: 'Not a valid Dinosaurs & Dragons save backup.' };
    }
    const normalized = normalizeProfile(obj.keys.dd_profile_v1);
    let decksCount = 0;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        if (Array.isArray(obj.keys.dd_custom_decks_v1)) {
          decksCount = obj.keys.dd_custom_decks_v1.length;
          global.localStorage.setItem('dd_custom_decks_v1', JSON.stringify(obj.keys.dd_custom_decks_v1));
        } else {
          global.localStorage.removeItem('dd_custom_decks_v1');
        }
        if (Array.isArray(obj.keys.dd_match_history_v1)) {
          global.localStorage.setItem('dd_match_history_v1', JSON.stringify(obj.keys.dd_match_history_v1.slice(0, 100)));
        } else {
          global.localStorage.removeItem('dd_match_history_v1');
        }
        if (obj.keys.dd_prefs_v1 && typeof obj.keys.dd_prefs_v1 === 'object') {
          global.localStorage.setItem('dd_prefs_v1', JSON.stringify(obj.keys.dd_prefs_v1));
        }
        const safeName = normalized.name;
        global.localStorage.setItem('dd_player_name_v1', safeName);
        if (obj.keys.dd_tips_dismissed_v1 === '1') {
          global.localStorage.setItem('dd_tips_dismissed_v1', '1');
        } else {
          global.localStorage.removeItem('dd_tips_dismissed_v1');
        }
      }
    } catch (_e) {
      return { ok: false, error: 'Browser blocked saving imported data.' };
    }
    cache = normalized;
    save();
    if (global.DDPrefs && typeof global.DDPrefs.reload === 'function') global.DDPrefs.reload();
    return { ok: true, name: normalized.name, level: normalized.level, amber: normalized.amber, decksCount };
  }

  function resetAllProgress() {
    try {
      if (global.localStorage) {
        ALL_STORAGE_KEYS.forEach((k) => global.localStorage.removeItem(k));
      }
    } catch (_e) { /* ignore */ }
    cache = null;
    const fresh = getProfile();
    if (global.DDPrefs && typeof global.DDPrefs.reload === 'function') global.DDPrefs.reload();
    return fresh;
  }

  function getGauntletState() {
    const p = getProfile();
    return Object.assign({}, p.gauntlet || { active: false, stage: 0, deckId: '', clears: 0, bestStage: 0 });
  }
  function startGauntlet(deckId) {
    const p = getProfile();
    p.gauntlet = Object.assign({}, p.gauntlet || {}, { active: true, stage: 0, deckId: String(deckId || '') });
    save();
    return getGauntletState();
  }
  function advanceGauntletWin(stageNum, rng) {
    const p = getProfile();
    const g = p.gauntlet || { active: true, stage: 0, deckId: '', clears: 0, bestStage: 0 };
    const st = Math.max(1, Math.min(3, Math.floor(Number(stageNum) || 1)));
    g.bestStage = Math.max(g.bestStage || 0, st);
    let bonusAmber = 0;
    let bonusCard = null;
    let cleared = false;
    if (st >= 3) {
      cleared = true;
      g.active = false;
      g.stage = 0;
      g.clears = (g.clears || 0) + 1;
      bonusAmber = 120;
      p.amber += bonusAmber;
      const cid = rollCardId({ rng, minRarity: 'rare', preferMissing: true });
      bonusCard = grantCardDrop(cid, true);
    } else {
      g.active = true;
      g.stage = st; // 0-indexed next boss index (1 for Stage 2, 2 for Stage 3)
      if (st === 2) { bonusAmber = 40; p.amber += bonusAmber; }
    }
    p.gauntlet = g;
    const newAchievements = checkAchievements();
    save();
    return { cleared, nextStage: st + 1, bonusAmber, bonusCard, newAchievements, gauntlet: Object.assign({}, g) };
  }
  function failGauntlet() {
    const p = getProfile();
    const g = p.gauntlet || { active: false, stage: 0, deckId: '', clears: 0, bestStage: 0 };
    g.active = false;
    g.stage = 0;
    p.gauntlet = g;
    save();
    return Object.assign({}, g);
  }

  global.DDProgression = {
    SCHEMA_VERSION,
    PACK_COSTS,
    EPIC_PITY_LIMIT,
    RARITIES,
    FOIL_CRAFT_COST,
    FOIL_DUST_VALUE,
    STREAK_REWARDS,
    DAILY_GIFT_AMBER,
    FIRST_WIN_BONUS_AMBER,
    ACHIEVEMENTS,
    isStorageAvailable,
    getCardRarity,
    getRarityMeta,
    xpForNextLevel,
    getProfile,
    getOwnedCount,
    isFoilUnlocked,
    isSandboxMode,
    setSandboxMode,
    setName,
    setAvatarFaction,
    setTitle,
    getLoginStreakInfo,
    isDailyGiftReady,
    claimDailyGift,
    getFavoriteFaction,
    getTopDeckId,
    recordMatchResult,
    recordCustomDeckSaved,
    claimQuest,
    openPack,
    craftCard,
    getCollectionProgress,
    getUnclaimedQuestCount,
    getNextGoal,
    exportSaveData,
    exportSaveString,
    importSaveString,
    resetAllProgress,
    getGauntletState,
    startGauntlet,
    advanceGauntletWin,
    failGauntlet,
    resetCache
  };
})(window);
