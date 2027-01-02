const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function loadBrowserScript(file, globals = {}) {
  const contextObject = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Math,
    Date,
    localStorage: null,
    addEventListener() {},
    mqtt: null,
    ...globals
  };
  const context = vm.createContext(contextObject);
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  return context;
}

test('starter decks contain 20 faction-correct cards', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  assert.equal(Object.keys(Data.DECKS).length, 8);
  assert.equal(Data.getDecksByFaction('dinos').length, 4);
  assert.equal(Data.getDecksByFaction('dragons').length, 4);
  for (const deck of Object.values(Data.DECKS)) {
    assert.equal(deck.cards.length, 20);
    assert.ok(deck.cards.every((id) => Data.getCardDef(id)?.faction === deck.faction));
  }
});

test('resolve bonus increases fresh units and caps at +3', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  assert.equal(Data.getResolveBonus({ maxHp: 18, hp: 18 }), 0);
  assert.equal(Data.getResolveBonus({ maxHp: 18, hp: 13 }), 1);
  assert.equal(Data.getResolveBonus({ maxHp: 18, hp: 8 }), 2);
  assert.equal(Data.getResolveBonus({ maxHp: 18, hp: 3 }), 3);
});

test('AI spell simulation applies evolution and damage correctly', () => {
  const context = loadBrowserScript('js/data.js');
  context.DDData = context.DDData;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const Data = context.DDData;
  const AI = context.DDAI;

  const state = {
    round: 3,
    ai: { hp: 18, maxHp: 18, hand: ['apex_rex'], unit: null },
    player: { hp: 18, maxHp: 18, unit: null }
  };
  const summon = AI.simulatePlay(state, 'apex_rex');
  assert.equal(summon.aiUnit.level, 1);
  assert.equal(summon.aiUnit.atk, 4);
  assert.equal(summon.aiUnit.hp, 6);

  state.ai.unit = { lineId: 'apex_rex', level: 1, atk: 4, hp: 6, atkDebuff: 0, tempSwift: false };
  const evolve = AI.simulatePlay(state, 'apex_rex');
  assert.equal(evolve.aiUnit.level, 2);
  assert.equal(evolve.aiUnit.atk, 6);
  assert.equal(evolve.aiUnit.hp, 9);

  const scorchState = {
    ai: { hp: 18, maxHp: 18, unit: null, hand: [] },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'thorn_ankylo', level: 1, atk: 0, hp: 6, atkDebuff: 0, tempSwift: false } }
  };
  const burn = AI.simulatePlay(scorchState, 'pyrelord');
  assert.equal(burn.plUnit.hp, 5);
});

test('all unit stages and ability values are valid', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  for (const line of Object.values(Data.UNIT_LINES)) {
    assert.equal(line.stages.length, 3);
    line.stages.forEach((stage, index) => {
      assert.equal(stage.level, index + 1);
      assert.ok(stage.hp > 0);
      assert.ok(stage.atk >= 0);
      assert.ok(stage.abilityVal > 0);
    });
  }
});

test('balanced starter copy counts remain 20-card decks', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  const expectedUnitCounts = {
    dragons_defense: 12,
    dragons_tide: 12,
    dinos_defense: 12,
    dinos_speed: 12
  };
  for (const deck of Object.values(Data.DECKS)) {
    assert.equal(deck.cards.length, 20);
    assert.ok(deck.cards.every((id) => Data.getCardDef(id)?.faction === deck.faction));
  }
  for (const [deckId, unitCount] of Object.entries(expectedUnitCounts)) {
    const units = Data.DECKS[deckId].cards.filter((id) => Data.getCardDef(id)?.type === 'unit');
    assert.equal(units.length, unitCount);
  }
});

test('Ryujin final stage is correctly toned down', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  assert.equal(Data.getUnitStage('ryujin', 3).hp, 8);
  assert.equal(Data.getUnitStage('ryujin', 3).abilityVal, 2);
});

test('custom deck copy limits and starter legality are enforced', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/collection.js'), 'utf8'), context);
  const Data = context.DDData;
  const Col = context.DDCollection;

  // Every starter deck must pass custom deck validation (max 6/unit, max 3/spell)
  for (const deck of Object.values(Data.DECKS)) {
    const res = Col.validateDeckPayload(deck.faction, deck.cards);
    assert.equal(res.ok, true, `${deck.id} failed validation: ${res.error}`);
  }

  // Reject 7+ copies of a unit
  const tooManyUnits = [...Array(7).fill('apex_rex'), ...Array(6).fill('thorn_ankylo'), ...Array(7).fill('horned_bastion')].slice(0, 20);
  tooManyUnits[19] = 'raptors_fury';
  const badUnit = Col.validateDeckPayload('dinos', tooManyUnits);
  assert.equal(badUnit.ok, false);
  assert.match(badUnit.error, /Max 6/i);

  // Reject 4+ copies of a spell
  const badSpellCards = [
    ...Array(6).fill('apex_rex'),
    ...Array(6).fill('thorn_ankylo'),
    ...Array(4).fill('raptors_fury'),
    ...Array(4).fill('primeval_bark')
  ];
  const badSpell = Col.validateDeckPayload('dinos', badSpellCards);
  assert.equal(badSpell.ok, false);
  assert.match(badSpell.error, /Max 3/i);
});

test('foil variants sanitize by faction and persist in custom decks', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/collection.js'), 'utf8'), context);
  const Data = context.DDData;
  const Col = context.DDCollection;

  const cleaned = Col.sanitizeFoils('dinos', ['apex_rex', 'apex_rex', 'pyrelord', 'unknown_card', 'raptors_fury']);
  assert.deepEqual(Array.from(cleaned), ['apex_rex', 'raptors_fury']);

  const saved = Col.saveCustomDeck({
    name: 'Shiny Dinos',
    faction: 'dinos',
    style: 'Counter',
    cards: Data.DECKS.dinos_counter.cards.slice(),
    foils: ['spike_stego', 'pyrelord', 'tailwind']
  });
  assert.equal(saved.ok, true);
  assert.deepEqual(Array.from(saved.deck.foils), ['spike_stego', 'tailwind']);
  assert.equal(Col.getCustomDeck(saved.deck.id).foils.length, 2);
});

test('new abilities evade, thorns, chill, and cleave simulate accurately', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const AI = context.DDAI;

  // Evade dodges first hit (Scorch / spell) and re-arms on evolve
  const pteroState = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['sky_ptero'], unit: null },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'sky_ptero', level: 1, atk: 2, hp: 4, atkDebuff: 0, tempSwift: false, evadeReady: true } }
  };
  const scorchedPtero = AI.simulatePlay(pteroState, 'pyrelord');
  assert.equal(scorchedPtero.plUnit.hp, 4);
  assert.equal(scorchedPtero.plUnit.evadeReady, false);

  const evolvePteroState = {
    round: 3,
    ai: { hp: 18, maxHp: 18, hand: ['sky_ptero'], unit: { lineId: 'sky_ptero', level: 1, atk: 2, hp: 4, atkDebuff: 0, tempSwift: false, evadeReady: false } },
    player: { hp: 18, maxHp: 18, unit: null }
  };
  const evolvedPtero = AI.simulatePlay(evolvePteroState, 'sky_ptero');
  assert.equal(evolvedPtero.aiUnit.level, 2);
  assert.equal(evolvedPtero.aiUnit.evadeReady, true);

  // Chill cancels opposing unit's evade & Scorch
  const chillBlocksEvade = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['cinder_burst'], unit: { lineId: 'frost_wyrm', level: 1, atk: 3, hp: 5, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'sky_ptero', level: 1, atk: 2, hp: 4, atkDebuff: 0, tempSwift: false, evadeReady: true } }
  };
  const chilledHit = AI.simulatePlay(chillBlocksEvade, 'cinder_burst');
  assert.equal(chilledHit.plUnit.hp, 2);

  // Thorns vs Cleave evaluation doesn't throw and prefers evolving/living
  const thornsVsHydra = {
    round: 3,
    ai: { hp: 18, maxHp: 18, hand: ['twin_hydra'], unit: { lineId: 'twin_hydra', level: 1, atk: 2, hp: 5, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'spike_stego', level: 2, atk: 4, hp: 8, atkDebuff: 0, tempSwift: false } }
  };
  const idx = AI.chooseCardIndex(thornsVsHydra);
  assert.equal(idx, 0);
});

test('multiplayer helpers sanitize codes and expose quick emotes', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/collection.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/multiplayer.js'), 'utf8'), context);
  const MP = context.DDMultiplayer;

  assert.equal(MP.sanitizeCode('ab-c 12!34567890'), 'ABC123456789');
  assert.ok(MP.genCode().length === 5);
  assert.ok(Array.isArray(MP.QUICK_EMOTES) && MP.QUICK_EMOTES.length >= 4);
  assert.equal(MP.getTransportInfo().kind, 'mqtt-wss');
});

test('all unit art asset files referenced in data.js exist on disk', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  for (const line of Object.values(Data.UNIT_LINES)) {
    for (const stage of line.stages) {
      const fullPath = path.join(__dirname, '..', stage.art);
      assert.ok(fs.existsSync(fullPath), `Missing unit art: ${stage.art}`);
    }
  }
});

test('chill cancels opposing armor and swift during combat evaluation', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const AI = context.DDAI;

  // Chill cancels opposing Armor on direct spell damage
  const chillVsArmor = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['cinder_burst'], unit: { lineId: 'frost_wyrm', level: 1, atk: 3, hp: 5, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'horned_bastion', level: 1, atk: 3, hp: 7, atkDebuff: 0, tempSwift: false } }
  };
  const armorHit = AI.simulatePlay(chillVsArmor, 'cinder_burst');
  // Without chill Armor 1 reduces 2 -> 1 DMG; with chill full 2 DMG lands (7 -> 5)
  assert.equal(armorHit.plUnit.hp, 5);

  // Chill cancels opposing Scorch on play
  const scorchIntoChill = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['pyrelord'], unit: null },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'frost_wyrm', level: 1, atk: 3, hp: 5, atkDebuff: 0, tempSwift: false } }
  };
  const scorchSim = AI.simulatePlay(scorchIntoChill, 'pyrelord');
  assert.equal(scorchSim.plUnit.hp, 5);
});

test('evade only blocks the first hit, and second strike hits normally', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const AI = context.DDAI;

  const firstHit = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['cinder_burst'], unit: null },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'sky_ptero', level: 1, atk: 3, hp: 4, atkDebuff: 0, tempSwift: false, evadeReady: true } }
  };
  const s1 = AI.simulatePlay(firstHit, 'cinder_burst');
  assert.equal(s1.plUnit.hp, 4);
  assert.equal(s1.plUnit.evadeReady, false);

  const secondHit = {
    round: 2,
    ai: { hp: 18, maxHp: 18, hand: ['cinder_burst'], unit: null },
    player: { hp: 18, maxHp: 18, unit: s1.plUnit }
  };
  const s2 = AI.simulatePlay(secondHit, 'cinder_burst');
  assert.equal(s2.plUnit.hp, 2);
});

test('all core assets in sw.js exist on disk (ignoring query strings)', () => {
  const swText = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const match = swText.match(/CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'CORE_ASSETS list missing from sw.js');
  const entries = Array.from(match[1].matchAll(/'([^']+)'/g), (m) => m[1]);
  assert.ok(entries.length > 20);
  for (const entry of entries) {
    if (entry === './') continue;
    const clean = entry.replace(/^\.\//, '').split('?')[0];
    const full = path.join(__dirname, '..', clean);
    assert.ok(fs.existsSync(full), `Missing sw.js precache asset: ${clean}`);
  }
});

test('game.js enforces matchEpoch cancellation and consistent guest matchId/deckId', () => {
  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');
  assert.match(gameSrc, /let matchEpoch = 0;/);
  assert.match(gameSrc, /if \(mpMyDeckId && state\.player\) state\.player\.deckId = mpMyDeckId;/);
  assert.match(gameSrc, /matchId: currentMatchId, seq: guestSeq, view: buildGuestView\(\)/);
  assert.match(gameSrc, /renderLane\(side === 'player' \? 'rival' : 'player'\);/);
});

test('Swift lethal prevents dead defender from triggering Double Bite or Crush in AI eval', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const AI = context.DDAI;

  // Swift Lv.3 Raptor (7/6) kills Lv.1 Hydra (3/5, Double Bite 1) cleanly on first strike ->
  // Hydra must NOT deal its 1 DMG Double Bite or 3 DMG counterattack back!
  const state = {
    round: 3,
    ai: { hp: 18, maxHp: 18, hand: ['gale_raptor'], unit: { lineId: 'gale_raptor', level: 2, atk: 5, hp: 5, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'twin_hydra', level: 1, atk: 3, hp: 5, atkDebuff: 0, tempSwift: false } }
  };
  // Use a direct lethal clash comparison: Swift AI kills Hydra -> AI HP stays 18 (even vs Double Bite 3)
  const sim = {
    aiUnit: { lineId: 'gale_raptor', level: 3, atk: 7, hp: 6, atkDebuff: 0, tempSwift: false },
    plUnit: { lineId: 'twin_hydra', level: 3, atk: 6, hp: 5, atkDebuff: 0, tempSwift: false },
    aiHp: 18,
    plHp: 18,
    replacedOld: false,
    oldUnit: null
  };
  const scoreWithSwift = AI.evaluateOutcome(sim, state, 'gale_raptor');
  // Without Swift, Raptor dies and takes 3 cleave + 1 excess to AI HP; with Swift it stays 18 HP and kills Hydra cleanly
  const nonSwiftSim = { ...sim, aiUnit: { ...sim.aiUnit, lineId: 'sky_ptero', evadeReady: false } };
  const scoreWithoutSwift = AI.evaluateOutcome(nonSwiftSim, state, 'sky_ptero');
  assert.ok(scoreWithSwift > scoreWithoutSwift + 40, `Expected Swift lethal (${scoreWithSwift}) >> non-Swift (${scoreWithoutSwift})`);
});

test('multiplayer ignores spoofed in-match packets from wrong peerId', () => {
  const mpSrc = fs.readFileSync(path.join(__dirname, '..', 'js/multiplayer.js'), 'utf8');
  assert.match(mpSrc, /if \(peerId && senderId !== peerId\) return;/);
  assert.match(mpSrc, /safeUnsubscribe\(roomTopic\(code, 'presence'\)\);/);
});

test('progression awards Amber/XP/card on win, converts max dupes to Shards, and supports packs/crafting/quests', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/collection.js'), 'utf8'), context);
  const Data = context.DDData;
  const Prog = context.DDProgression;
  const Col = context.DDCollection;

  // Every unit line and spell has a valid rarity entry
  for (const id of Object.keys(Data.UNIT_LINES).concat(Object.keys(Data.SPELLS))) {
    assert.ok(['common', 'rare', 'epic'].includes(Prog.getCardRarity(id)), `Missing rarity for ${id}`);
  }

  const start = Prog.getProfile();
  assert.equal(start.level, 1);
  assert.equal(start.amber, 120);
  assert.equal(Col.getOwnedCount('apex_rex'), 4);
  assert.equal(Col.isFoilUnlocked('apex_rex'), true);
  assert.equal(Col.isFoilUnlocked('spike_stego'), false);

  // Win grants Amber, XP, card reward, and unlocks First Blood achievement (+40 Amber & Duelist title)
  const winRes = Prog.recordMatchResult({
    outcome: 'win', mode: 'ai', difficulty: 'hard', round: 6, faction: 'dinos',
    deckId: 'dinos_counter', evolutions: 2, dmgDealt: 20, rng: () => 0.99
  });
  assert.ok(winRes.amberEarned > 50);
  assert.ok(winRes.cardReward && winRes.cardReward.cardId);
  assert.ok(winRes.newAchievements.some((a) => a.id === 'first_win'));
  assert.ok(Prog.getProfile().unlockedTitles.includes('Duelist'));

  // Booster pack deducts Amber, returns 3 cards with last card guaranteed Rare+, and unlocks Pack Ripper (+25 Amber)
  const beforeAmber = Prog.getProfile().amber;
  const packRes = Prog.openPack('dinos', () => 0.95);
  assert.equal(packRes.ok, true);
  assert.equal(packRes.drops.length, 3);
  assert.ok(['rare', 'epic'].includes(packRes.drops[2].rarity));
  assert.ok(packRes.newAchievements.some((a) => a.id === 'pack_1'));
  assert.equal(Prog.getProfile().amber, beforeAmber - Prog.PACK_COSTS.dinos + 25);

  // Crafting consumes Shards & unlocks copy / Foil
  Prog.getProfile().shards = 400;
  const craftReg = Prog.craftCard('sky_ptero', false);
  assert.equal(craftReg.ok, true);
  assert.equal(Prog.getOwnedCount('sky_ptero'), 2);
  const craftFoil = Prog.craftCard('sky_ptero', true);
  assert.equal(craftFoil.ok, true);
  assert.equal(Prog.isFoilUnlocked('sky_ptero'), true);

  // Sandbox mode flips ownership to Infinity and restores real counts when disabled
  Prog.setSandboxMode(true);
  assert.equal(Col.getOwnedCount('sky_ptero'), Infinity);
  assert.equal(Col.isFoilUnlocked('frost_wyrm'), true);
  Prog.setSandboxMode(false);
  assert.equal(Col.getOwnedCount('sky_ptero'), 2);

  // Duplicate beyond max copies converts cleanly into Shards
  Prog.getProfile().owned.pyrelord = 6;
  const prevShards = Prog.getProfile().shards;
  const dupeWin = Prog.recordMatchResult({
    outcome: 'win', mode: 'ai', difficulty: 'normal', round: 5, faction: 'dragons',
    deckId: 'dragons_aggro', evolutions: 1, dmgDealt: 10, rng: () => 0.99
  });
  assert.ok(dupeWin.cardReward);
  assert.ok(Prog.getProfile().shards >= prevShards);
});

test('progression backfills history once, supports daily gift, first-win bonus, and clamps corrupt quests', () => {
  const store = {
    dd_match_history_v1: JSON.stringify([
      { outcome: 'win', mode: 'online', deckFaction: 'dragons', deckId: 'dragons_tide', stats: { evolutions: 2, dmgDealt: 18 } },
      { outcome: 'lose', mode: 'ai', deckFaction: 'dinos', deckId: 'dinos_aggro', stats: { evolutions: 0, dmgDealt: 7 } },
      { outcome: 'win', mode: 'ai', deckFaction: 'dinos', deckId: 'dinos_aggro', stats: { evolutions: 1, dmgDealt: 15 } }
    ])
  };
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  const Prog = context.DDProgression;

  const p = Prog.getProfile();
  assert.equal(p.stats.games, 3);
  assert.equal(p.stats.wins, 2);
  assert.equal(p.stats.losses, 1);
  assert.equal(p.stats.onlineWins, 1);
  assert.equal(p.stats.evolutions, 3);
  assert.equal(p.stats.bestStreak, 1);
  assert.equal(Prog.getTopDeckId().wins, 1);

  // Reloading cache must NOT double-count history
  Prog.resetCache();
  assert.equal(Prog.getProfile().stats.games, 3);

  // Daily gift grants +45 Amber + 1 card once per day
  assert.equal(Prog.isDailyGiftReady(), true);
  const beforeBadge = Prog.getUnclaimedQuestCount();
  const amberBefore = Prog.getProfile().amber;
  const g1 = Prog.claimDailyGift(() => 0.99);
  assert.equal(g1.ok, true);
  assert.equal(Prog.getProfile().amber, amberBefore + Prog.DAILY_GIFT_AMBER);
  assert.equal(Prog.isDailyGiftReady(), false);
  assert.equal(Prog.getUnclaimedQuestCount(), beforeBadge - 1);
  assert.equal(Prog.claimDailyGift().ok, false);

  // First win of day bonus applies once, not on second win
  const w1 = Prog.recordMatchResult({ outcome: 'win', mode: 'ai', difficulty: 'normal', round: 4, faction: 'dinos', deckId: 'dinos_aggro', evolutions: 1, dmgDealt: 12, rng: () => 0.99 });
  assert.equal(w1.firstWinBonus, Prog.FIRST_WIN_BONUS_AMBER);
  const w2 = Prog.recordMatchResult({ outcome: 'win', mode: 'ai', difficulty: 'normal', round: 4, faction: 'dinos', deckId: 'dinos_aggro', evolutions: 1, dmgDealt: 12, rng: () => 0.99 });
  assert.equal(w2.firstWinBonus, 0);

  // Corrupted negative/overflowing quest progress clamps cleanly on load
  const parsed = JSON.parse(store.dd_profile_v1);
  parsed.quests[0].progress = 9999;
  parsed.quests[1].progress = -5;
  store.dd_profile_v1 = JSON.stringify(parsed);
  Prog.resetCache();
  const reloaded = Prog.getProfile();
  assert.equal(reloaded.quests[0].progress, reloaded.quests[0].target);
  assert.equal(reloaded.quests[1].progress, 0);
});

test('save export/import round-trips all progress keys, rejects bad codes, and supports reset', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS, btoa, atob, TextEncoder, TextDecoder });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/prefs.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/collection.js'), 'utf8'), context);
  const Data = context.DDData;
  const Prog = context.DDProgression;
  const Col = context.DDCollection;
  const Prefs = context.DDPrefs;

  assert.equal(Prog.isStorageAvailable(), true);
  Prog.setName('RexMaster');
  Prog.getProfile().amber = 555;
  Prog.getProfile().foils.push('sky_ptero');
  Prefs.set({ aiDifficulty: 'hard', reducedMotion: true });
  const savedDeck = Col.saveCustomDeck({
    name: 'Backup Dinos',
    faction: 'dinos',
    style: 'Aggro',
    cards: Data.DECKS.dinos_aggro.cards.slice(),
    foils: ['apex_rex']
  });
  assert.equal(savedDeck.ok, true);
  mockLS.setItem('dd_match_history_v1', JSON.stringify([{ id: 'm1', outcome: 'win' }]));
  mockLS.setItem('dd_tips_dismissed_v1', '1');

  const code = Prog.exportSaveString();
  assert.ok(code.startsWith('DD2:'));

  // Reject garbage payloads
  assert.equal(Prog.importSaveString('').ok, false);
  assert.equal(Prog.importSaveString('DD2:not-base64!!!').ok, false);
  assert.equal(Prog.importSaveString('{"app":"OtherGame"}').ok, false);

  // Reset clears everything back to default fresh profile
  const fresh = Prog.resetAllProgress();
  assert.equal(fresh.name, 'Duelist');
  assert.equal(fresh.amber, 120);
  assert.equal(Col.getCustomDecks().length, 0);
  assert.equal(Prefs.get().aiDifficulty, 'normal');

  // Importing DD2 save code restores profile, foils, prefs, history & custom deck
  const imp = Prog.importSaveString(code);
  assert.equal(imp.ok, true);
  assert.equal(imp.name, 'RexMaster');
  assert.equal(imp.decksCount, 1);
  assert.equal(Prog.getProfile().amber, 555);
  assert.equal(Prog.isFoilUnlocked('sky_ptero'), true);
  assert.equal(Col.getCustomDecks().length, 1);
  assert.equal(Prefs.get().aiDifficulty, 'hard');
  assert.equal(Prefs.get().reducedMotion, true);
  assert.equal(mockLS.getItem('dd_tips_dismissed_v1'), '1');

  // Also accepts raw JSON backup text
  const jsonBackup = JSON.stringify(Prog.exportSaveData());
  Prog.resetAllProgress();
  const impJson = Prog.importSaveString(jsonBackup);
  assert.equal(impJson.ok, true);
  assert.equal(Prog.getProfile().name, 'RexMaster');
});

test('7-day login streak advances consecutively, grants Day 7 foil, and resets forgivingly on missed day', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  const Prog = context.DDProgression;

  const day = (n) => new Date(2026, 11, n, 12, 0, 0);
  let lastRes = null;
  for (let d = 1; d <= 7; d++) {
    const info = Prog.getLoginStreakInfo(day(d));
    assert.equal(info.ready, true);
    assert.equal(info.nextDay, d);
    lastRes = Prog.claimDailyGift(() => 0.99, day(d));
    assert.equal(lastRes.ok, true);
    assert.equal(lastRes.streakDay, d);
    assert.equal(Prog.claimDailyGift(() => 0.99, day(d)).ok, false);
  }
  // Day 7 guarantees +120 Amber and a Foil card drop
  assert.equal(lastRes.amber, 120);
  assert.ok(lastRes.cardDrop && lastRes.cardDrop.isFoil === true);

  // Skip a day (jump from Dec 7 -> Dec 9): forgiving reset to Day 1 without losing owned items
  const ownedBefore = JSON.stringify(Prog.getProfile().owned);
  const missed = Prog.getLoginStreakInfo(day(9));
  assert.equal(missed.ready, true);
  assert.equal(missed.nextDay, 1);
  assert.equal(missed.missedReset, true);
  assert.equal(JSON.stringify(Prog.getProfile().owned), ownedBefore);
});

test('Epic pity guarantees an Epic on the 5th pack and resets on Epic hit', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  const Prog = context.DDProgression;
  Prog.getProfile().amber = 2000;

  // rng 0.99 always rolls Common/Rare (never natural Epic)
  for (let i = 1; i <= 4; i++) {
    const r = Prog.openPack('dual', () => 0.99);
    assert.equal(r.ok, true);
    assert.equal(r.epicHit, false);
    assert.equal(r.epicPityHit, false);
    assert.equal(r.epicPity, i);
  }
  // 5th pack MUST trigger Epic pity and reset counter to 0
  const fifth = Prog.openPack('dual', () => 0.99);
  assert.equal(fifth.ok, true);
  assert.equal(fifth.epicPityHit, true);
  assert.equal(fifth.epicHit, true);
  assert.equal(fifth.drops[2].rarity, 'epic');
  assert.equal(fifth.epicPity, 0);

  // Natural Epic pull also resets counter immediately
  Prog.getProfile().epicPity = 3;
  const naturalEpic = Prog.openPack('dual', () => 0.01);
  assert.equal(naturalEpic.epicHit, true);
  assert.equal(naturalEpic.epicPityHit, false);
  assert.equal(naturalEpic.epicPity, 0);
});

test('new achievements, next goal helper, maxedCount, and game.js history cap work properly', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  const Prog = context.DDProgression;

  assert.equal(Prog.ACHIEVEMENTS.length, 13);
  assert.equal(Prog.getNextGoal().kind, 'gift');

  // Sandbox ON must NOT falsely unlock cards_28
  Prog.setSandboxMode(true);
  const sbRes = Prog.recordMatchResult({ outcome: 'lose', mode: 'ai', difficulty: 'easy', round: 3, faction: 'dinos', deckId: 'dinos_aggro', evolutions: 0, dmgDealt: 5, rng: () => 0.99 });
  assert.ok(!sbRes.newAchievements.some((a) => a.id === 'cards_28'));
  Prog.setSandboxMode(false);

  // Pack Ripper (pack_1)
  const pk = Prog.openPack('dual', () => 0.99);
  assert.ok(pk.newAchievements.some((a) => a.id === 'pack_1'));

  // Decksmith (custom_1)
  const ds = Prog.recordCustomDeckSaved();
  assert.ok(ds.newAchievements.some((a) => a.id === 'custom_1'));

  // Hardcore Tamer (hard_1)
  const hw = Prog.recordMatchResult({ outcome: 'win', mode: 'ai', difficulty: 'hard', round: 6, faction: 'dinos', deckId: 'dinos_aggro', evolutions: 1, dmgDealt: 18, rng: () => 0.99 });
  assert.ok(hw.newAchievements.some((a) => a.id === 'hard_1'));

  // Binder Builder (cards_28) once 28 real cards owned
  const p = Prog.getProfile();
  const Data = context.DDData;
  const allIds = Object.keys(Data.UNIT_LINES).concat(Object.keys(Data.SPELLS));
  for (const id of allIds) {
    if (Prog.getCollectionProgress().unlockedCount >= 28) break;
    if (!p.owned[id]) p.owned[id] = 1;
  }
  p.owned.apex_rex = 6;
  const cp = Prog.getCollectionProgress();
  assert.equal(cp.unlockedCount, 28);
  assert.ok(cp.maxedCount >= 1);
  const bRes = Prog.recordMatchResult({ outcome: 'lose', mode: 'ai', difficulty: 'normal', round: 4, faction: 'dinos', deckId: 'dinos_aggro', evolutions: 0, dmgDealt: 6, rng: () => 0.99 });
  assert.ok(bRes.newAchievements.some((a) => a.id === 'cards_28'));

  // Verify game.js caps match history at 100 & supports clickable reward card drop
  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');
  assert.match(gameSrc, /history\.slice\(0,\s*100\)/);
  assert.match(gameSrc, /end-card-drop--clickable/);
});

test('combat stats avoid excess double-count, local disconnect cancels match, and thorns blocks dead cleave', () => {
  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');
  const mpSrc = fs.readFileSync(path.join(__dirname, '..', 'js/multiplayer.js'), 'utf8');
  const aiSrc = fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8');

  // Excess damage must NOT be added twice on top of hit.dealt
  assert.doesNotMatch(gameSrc, /dmgDealt\s*\+=\s*(?:plHit|aiHit|hit|rHit)\.dealt\s*\+\s*(?:ex|rEx|exAi|exPl)/);

  // Summoning/swapping refreshes opposing lane so CHILLED! badge updates immediately
  assert.match(gameSrc, /renderLane\(side === 'player' \? 'player' : 'rival'\);\s*\n\s*renderLane\(oppSide === 'player' \? 'player' : 'rival'\);/);

  // Local relay drop must trigger draw/cancelled instead of unearned online win
  assert.match(mpSrc, /activeHandlers\.onDisconnect\('Connection to online relay dropped\.', true\);/);
  assert.match(gameSrc, /onDisconnect:\s*\(reason,\s*isLocalDrop\)\s*=>\s*\{\s*\n\s*if \(isLocalDrop\) showEndScreen\('draw'/);

  // First striker killed by Thorns must NOT fire Double Bite (cleave)
  assert.match(gameSrc, /if \(plCleave > 0 && plUnit\.hp > 0\) await triggerCleave/);
  assert.match(gameSrc, /if \(aiCleave > 0 && aiUnit\.hp > 0\) await triggerCleave/);
  assert.match(aiSrc, /if \(ai\.hp > 0\) applyCleave\(pl, aiCleave/);
  assert.match(aiSrc, /if \(pl\.hp > 0\) applyCleave\(ai, plCleave/);
});

test('v23 audio SFX, QoL filters, clash outcome pill, shortcuts, and arena effects are wired', () => {
  const audioCtx = loadBrowserScript('js/audio.js');
  for (const name of ['thorns', 'chill', 'block', 'packFlip']) {
    assert.equal(typeof audioCtx.DDAudio.SFX[name], 'function', `Missing Audio.SFX.${name}`);
  }
  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');
  const colUiSrc = fs.readFileSync(path.join(__dirname, '..', 'js/collection-ui.js'), 'utf8');
  assert.match(gameSrc, /function populateArenaParticles/);
  assert.match(gameSrc, /function spawnVictoryConfetti/);
  assert.match(gameSrc, /function spawnFrostRing/);
  assert.match(gameSrc, /can-evolve/);
  assert.match(gameSrc, /clash-outcome-pill/);
  assert.match(gameSrc, /dd_last_deck_v1/);
  assert.match(gameSrc, /btnSettingsRestart/);
  assert.match(gameSrc, /global\.addEventListener\('keydown'/);
  assert.match(colUiSrc, /col-search-input/);
  assert.match(colUiSrc, /deck-record-pill/);
  assert.match(colUiSrc, /cardRarityFilter/);
});

test('all 36 unit art files are precached in sw.js with resilient caching and SVG/fallback safeguards', () => {
  const context = loadBrowserScript('js/data.js');
  const Data = context.DDData;
  const swSrc = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const artSrc = fs.readFileSync(path.join(__dirname, '..', 'js/art.js'), 'utf8');
  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');

  let unitArtCount = 0;
  for (const line of Object.values(Data.UNIT_LINES)) {
    for (const stage of line.stages) {
      unitArtCount += 1;
      assert.ok(swSrc.includes(stage.art), `sw.js missing unit art: ${stage.art}`);
    }
  }
  assert.equal(unitArtCount, 36);
  assert.match(swSrc, /Promise\.allSettled/);
  assert.match(artSrc, /uniquifySvgIds/);
  assert.match(artSrc, /card-art-fallback/);
  assert.match(gameSrc, /function preloadDeckArt/);
  assert.match(gameSrc, /discardCount:\s*state\.ai\.discard\.length/);
});

test('v25 biomes affect AI simulation accurately and 3-boss gauntlet rewards/badges persist', () => {
  const store = {};
  const mockLS = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const context = loadBrowserScript('js/data.js', { localStorage: mockLS });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/progression.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const Data = context.DDData;
  const Prog = context.DDProgression;
  const AI = context.DDAI;

  // All 6 biomes defined & random picker never picks classic
  assert.equal(Object.keys(Data.BIOMES).length, 6);
  for (const r of [0, 0.25, 0.5, 0.75, 0.99]) {
    const bid = Data.pickRandomBiome(() => r);
    assert.ok(Data.ACTIVE_BIOME_IDS.includes(bid));
  }

  // Canopy grants +1 HP on fresh Lv.1 summon
  const canopySim = AI.simulatePlay({ round: 1, biome: 'canopy', ai: { hp: 18, maxHp: 18, unit: null, hand: ['apex_rex'] }, player: { hp: 18, maxHp: 18, unit: null } }, 'apex_rex');
  assert.equal(canopySim.aiUnit.hp, 7);

  // Caldera adds +1 Scorch DMG
  const calderaSim = AI.simulatePlay({ round: 2, biome: 'caldera', ai: { hp: 18, maxHp: 18, unit: null, hand: ['pyrelord'] }, player: { hp: 18, maxHp: 18, unit: { lineId: 'apex_rex', level: 1, atk: 4, hp: 6, atkDebuff: 0, tempSwift: false } } }, 'pyrelord');
  assert.equal(calderaSim.plUnit.hp, 4);

  // Swamp adds +1 extra HP on heal spells
  const swampSim = AI.simulatePlay({ round: 3, biome: 'swamp', ai: { hp: 10, maxHp: 18, unit: null, hand: ['phoenix_tonic'] }, player: { hp: 18, maxHp: 18, unit: null } }, 'phoenix_tonic');
  assert.equal(swampSim.aiHp, 15);

  // 3-Boss Gauntlet progression (both factions have 3 opposite-faction bosses)
  assert.equal(Data.getGauntletBosses('dinos').length, 3);
  assert.equal(Data.getGauntletBosses('dragons').length, 3);
  assert.ok(Data.getGauntletBosses('dinos').every((b) => Data.getDeck(b.deckId).faction === 'dragons'));
  assert.ok(Data.getGauntletBosses('dragons').every((b) => Data.getDeck(b.deckId).faction === 'dinos'));

  Prog.startGauntlet('dinos_aggro');
  const s1 = Prog.advanceGauntletWin(1, () => 0.99);
  assert.equal(s1.cleared, false);
  assert.equal(s1.nextStage, 2);
  assert.equal(Prog.getGauntletState().stage, 1);

  const amberBefore2 = Prog.getProfile().amber;
  const s2 = Prog.advanceGauntletWin(2, () => 0.99);
  assert.equal(s2.bonusAmber, 40);
  assert.equal(Prog.getProfile().amber, amberBefore2 + 40);

  const s3 = Prog.advanceGauntletWin(3, () => 0.99);
  assert.equal(s3.cleared, true);
  assert.equal(s3.bonusAmber, 120);
  assert.ok(s3.bonusCard && s3.bonusCard.isFoil === true);
  assert.equal(Prog.getGauntletState().clears, 1);
  assert.ok(s3.newAchievements.some((a) => a.id === 'gauntlet_1'));

  // Failure resets active run without wiping career clears
  Prog.startGauntlet('dragons_aggro');
  Prog.failGauntlet();
  assert.equal(Prog.getGauntletState().active, false);
  assert.equal(Prog.getGauntletState().clears, 1);
});

test('Option C Lv.3 milestone bursts (Stampede/Cataclysm) fire once in AI & game.js, plus v26 polish', () => {
  const context = loadBrowserScript('js/data.js');
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
  const AI = context.DDAI;

  // Dino Lv.3 Stampede grants Swift! (0 bonus ATK) when apexBurstUsed is false
  const dinoEvo = AI.simulatePlay({
    round: 4, biome: 'classic',
    ai: { hp: 18, maxHp: 18, apexBurstUsed: false, hand: ['apex_rex'], unit: { lineId: 'apex_rex', level: 2, atk: 6, hp: 8, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: null }
  }, 'apex_rex');
  assert.equal(dinoEvo.aiUnit.level, 3);
  assert.equal(dinoEvo.aiUnit.atk, 9); // 6 + (9-6), no bonus ATK
  assert.equal(dinoEvo.aiUnit.tempSwift, true);

  // Already used -> no extra burst
  const dinoNoBurst = AI.simulatePlay({
    round: 5, biome: 'classic',
    ai: { hp: 18, maxHp: 18, apexBurstUsed: true, hand: ['apex_rex'], unit: { lineId: 'apex_rex', level: 2, atk: 6, hp: 8, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: null }
  }, 'apex_rex');
  assert.equal(dinoNoBurst.aiUnit.atk, 9);
  assert.equal(dinoNoBurst.aiUnit.tempSwift, false);

  // Dragon Lv.3 Cataclysm deals 2 DMG to enemy unit AND 2 DMG to rival
  const drgEvo = AI.simulatePlay({
    round: 4, biome: 'classic',
    ai: { hp: 18, maxHp: 18, apexBurstUsed: false, hand: ['imperial_lung'], unit: { lineId: 'imperial_lung', level: 2, atk: 4, hp: 9, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: { lineId: 'apex_rex', level: 1, atk: 4, hp: 6, atkDebuff: 0, tempSwift: false } }
  }, 'imperial_lung');
  assert.equal(drgEvo.plUnit.hp, 4);
  assert.equal(drgEvo.plHp, 16);

  // Empty lane still deals 2 DMG to rival
  const drgEmpty = AI.simulatePlay({
    round: 4, biome: 'classic',
    ai: { hp: 18, maxHp: 18, apexBurstUsed: false, hand: ['imperial_lung'], unit: { lineId: 'imperial_lung', level: 2, atk: 4, hp: 9, atkDebuff: 0, tempSwift: false } },
    player: { hp: 18, maxHp: 18, unit: null }
  }, 'imperial_lung');
  assert.equal(drgEmpty.plHp, 16);

  const gameSrc = fs.readFileSync(path.join(__dirname, '..', 'js/game.js'), 'utf8');
  const colUiSrc = fs.readFileSync(path.join(__dirname, '..', 'js/collection-ui.js'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
  assert.match(gameSrc, /STAMPEDE!/);
  assert.match(gameSrc, /CATACLYSM!/);
  assert.match(gameSrc, /is-dmg-pop/);
  assert.match(gameSrc, /is-heal-pop/);
  assert.match(colUiSrc, /RARITY_GLYPH/);
  assert.match(cssSrc, /border-style:\s*dashed/);
  assert.match(cssSrc, /max-width:\s*350px/);
});
