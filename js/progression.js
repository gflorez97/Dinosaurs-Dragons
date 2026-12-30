/* Dinosaurs & Dragons — Player Profile, Rewards, Inventory, Packs, Quests & Achievements
 * Local-first progression stored in localStorage (`dd_profile_v1`), zero DOM deps.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'dd_profile_v1';
  const PACK_COSTS = { dual: 90, dinos: 100, dragons: 100 };

  const RARITIES = {
    common: { key: 'common', label: 'Common', color: '#868e96', craftCost: 40, dustValue: 15, weight: 58 },
    rare: { key: 'rare', label: 'Rare', color: '#228be6', craftCost: 90, dustValue: 35, weight: 30 },
    epic: { key: 'epic', label: 'Epic', color: '#ae3ec9', craftCost: 180, dustValue: 80, weight: 12 }
  };
  const FOIL_CRAFT_COST = 220;
  const FOIL_DUST_VALUE = 120;
  const DAILY_GIFT_AMBER = 45;
  const FIRST_WIN_BONUS_AMBER = 35;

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

  const ACHIEVEMENTS = [
    { id: 'first_win', name: 'First Blood', desc: 'Win 1 battle.', title: 'Duelist', rewardAmber: 40, check: (p) => p.stats.wins >= 1 },
    { id: 'streak_3', name: 'Hot Streak', desc: 'Reach a 3-win streak.', title: 'Unstoppable', rewardAmber: 70, check: (p) => p.stats.bestStreak >= 3 },
    { id: 'evo_10', name: 'Master Breeder', desc: 'Trigger 10 evolutions.', title: 'Evolutionist', rewardAmber: 60, check: (p) => p.stats.evolutions >= 10 },
    { id: 'dragon_5', name: 'Flame Sovereign', desc: 'Win 5 battles as Dragons.', title: 'Dragon Tamer', rewardAmber: 80, check: (p) => p.stats.winsDragons >= 5 },
    { id: 'dino_5', name: 'Emerald Alpha', desc: 'Win 5 battles as Dinosaurs.', title: 'Dino Wrangler', rewardAmber: 80, check: (p) => p.stats.winsDinos >= 5 },
    { id: 'foil_3', name: 'Shiny Hunter', desc: 'Unlock 4 Foil variants.', title: 'Foil Collector', rewardAmber: 75, check: (p) => (p.foils || []).length >= 4 },
    { id: 'online_1', name: 'Sky Duelist', desc: 'Win 1 online duel.', title: 'Sky Duelist', rewardAmber: 100, check: (p) => p.stats.onlineWins >= 1 },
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
  function getTodayKey(now) {
    const d = now ? new Date(now) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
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

  function createDefaultProfile(name) {
    const dateKey = getTodayKey();
    return {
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
      stats: {
        games: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        onlineWins: 0,
        winsDinos: 0,
        winsDragons: 0,
        streak: 0,
        bestStreak: 0,
        evolutions: 0,
        dmgDealt: 0,
        packsOpened: 0,
        deckWins: {}
      },
      achievements: [],
      questsDate: dateKey,
      quests: pickDailyQuests(dateKey),
      dailyGiftDate: '',
      firstWinDate: '',
      backfilledFromHistory: false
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
    p.stats = Object.assign({}, base.stats, raw.stats || {});
    p.stats.deckWins = raw.stats && raw.stats.deckWins && typeof raw.stats.deckWins === 'object' ? Object.assign({}, raw.stats.deckWins) : {};
    p.achievements = Array.isArray(raw.achievements) ? Array.from(new Set(raw.achievements)) : [];
    p.dailyGiftDate = typeof raw.dailyGiftDate === 'string' ? raw.dailyGiftDate : '';
    p.firstWinDate = typeof raw.firstWinDate === 'string' ? raw.firstWinDate : '';
    p.backfilledFromHistory = Boolean(raw.backfilledFromHistory);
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
        cache = normalizeProfile(JSON.parse(raw));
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
    if (opts.minRarity === 'rare') {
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

  function isDailyGiftReady() {
    return getProfile().dailyGiftDate !== getTodayKey();
  }

  function claimDailyGift(rng) {
    const p = getProfile();
    const today = getTodayKey();
    if (p.dailyGiftDate === today) return { ok: false, error: 'Already claimed today!' };
    p.dailyGiftDate = today;
    p.amber += DAILY_GIFT_AMBER;
    const cardId = rollCardId({ rng, preferMissing: true });
    const isFoil = (rng ? rng() : Math.random()) < 0.1;
    const cardDrop = grantCardDrop(cardId, isFoil);
    const newAchievements = checkAchievements();
    save();
    return { ok: true, amber: DAILY_GIFT_AMBER, cardDrop, newAchievements };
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

    const drops = [];
    for (let i = 0; i < 3; i++) {
      const minRarity = i === 2 ? 'rare' : null;
      const cardId = rollCardId({ faction, minRarity, rng });
      const isFoil = (rng ? rng() : Math.random()) < foilChance;
      drops.push(grantCardDrop(cardId, isFoil));
    }
    const newAchievements = checkAchievements();
    save();
    return { ok: true, drops, cost, remainingAmber: p.amber, newAchievements };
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
    const unlockedCount = allIds.filter((id) => p.sandboxAll || (p.owned[id] || 0) > 0).length;
    const foilCount = p.sandboxAll ? allIds.length : p.foils.filter((id) => allIds.includes(id)).length;
    return { totalCards: allIds.length, unlockedCount, foilCount };
  }

  function getUnclaimedQuestCount() {
    const p = getProfile();
    const qReady = p.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
    return qReady + (p.dailyGiftDate !== getTodayKey() ? 1 : 0);
  }

  global.DDProgression = {
    PACK_COSTS,
    RARITIES,
    FOIL_CRAFT_COST,
    FOIL_DUST_VALUE,
    DAILY_GIFT_AMBER,
    FIRST_WIN_BONUS_AMBER,
    ACHIEVEMENTS,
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
    isDailyGiftReady,
    claimDailyGift,
    getFavoriteFaction,
    getTopDeckId,
    recordMatchResult,
    claimQuest,
    openPack,
    craftCard,
    getCollectionProgress,
    getUnclaimedQuestCount,
    resetCache
  };
})(window);
