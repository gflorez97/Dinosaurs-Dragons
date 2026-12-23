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
  assert.equal(Object.keys(Data.DECKS).length, 6);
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
