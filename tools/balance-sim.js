const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const runsArg = Number(process.argv.find((arg) => /^--runs=\d+$/.test(arg))?.split('=')[1]);
const RUNS = Number.isFinite(runsArg) ? runsArg : 50;

function load(file) {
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
    mqtt: null
  };
  const context = vm.createContext(contextObject);
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  return context;
}

const context = load('js/data.js');
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ai.js'), 'utf8'), context);
const Data = context.DDData;
const AI = context.DDAI;

function shuffle(cards) {
  const out = cards.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createFighter(deck) {
  return {
    deckId: deck.id,
    faction: deck.faction,
    hp: Data.STARTING_HP,
    maxHp: Data.STARTING_HP,
    deck: shuffle(deck.cards),
    discard: [],
    hand: [],
    unit: null,
    apexBurstUsed: false
  };
}

function draw(fighter) {
  if (!fighter.deck.length) {
    if (!fighter.discard.length) return null;
    fighter.deck = shuffle(fighter.discard);
    fighter.discard = [];
  }
  const cardId = fighter.deck.pop();
  fighter.hand.push(cardId);
  return cardId;
}

function isChilled(fighter, opponent) {
  if (!fighter?.unit || !opponent?.unit) return false;
  return Data.getCardDef(opponent.unit.lineId)?.ability === 'chill';
}

function damageUnit(fighter, rawDamage, chilled) {
  if (!fighter.unit || rawDamage <= 0) return { dealt: 0, evaded: false };
  if (fighter.unit.evadeReady && !chilled) {
    fighter.unit.evadeReady = false;
    return { dealt: 0, evaded: true };
  }
  const def = Data.getCardDef(fighter.unit.lineId);
  const stage = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
  const armor = (!chilled && def?.ability === 'armor') ? stage.abilityVal : 0;
  const dealt = armor ? Math.max(1, rawDamage - armor) : rawDamage;
  fighter.unit.hp -= dealt;
  return { dealt, evaded: false };
}

function applyCard(fighter, opponent, cardId) {
  const def = Data.getCardDef(cardId);
  if (!def) return;
  if (def.type === 'unit') {
    if (fighter.unit?.lineId === cardId) {
      if (fighter.unit.level < 3) {
        const current = Data.getUnitStage(cardId, fighter.unit.level);
        const next = Data.getUnitStage(cardId, fighter.unit.level + 1);
        fighter.unit.level += 1;
        fighter.unit.atk += next.atk - current.atk;
        fighter.unit.hp += next.hp - current.hp + Data.EVO_HEAL;
        if (fighter.unit.level === 3 && !fighter.apexBurstUsed) {
          fighter.apexBurstUsed = true;
          if (fighter.faction === 'dinos') {
            fighter.unit.atk += Data.APEX_BURST_DINO_ATK ?? 0;
            fighter.unit.tempSwift = true;
          } else {
            const uDmg = Data.APEX_BURST_DRG_UNIT_DMG ?? 2;
            const fDmg = Data.APEX_BURST_DRG_FACE_DMG ?? 2;
            if (opponent.unit) {
              damageUnit(opponent, uDmg, isChilled(opponent, fighter));
              if (opponent.unit.hp <= 0) {
                opponent.discard.push(opponent.unit.lineId);
                opponent.unit = null;
              }
            }
            opponent.hp = Math.max(0, opponent.hp - fDmg);
          }
        }
      } else {
        fighter.unit.atk += Data.OVERCHARGE_ATK;
        fighter.unit.hp += Data.OVERCHARGE_HP + Data.EVO_HEAL;
      }
      if (def.ability === 'evade') fighter.unit.evadeReady = true;
    } else {
      const resolve = Data.getResolveBonus(fighter);
      const stage = Data.getUnitStage(cardId, 1);
      fighter.unit = {
        lineId: cardId,
        level: 1,
        atk: stage.atk + resolve,
        hp: stage.hp + resolve,
        atkDebuff: 0,
        tempSwift: false,
        evadeReady: def.ability === 'evade'
      };
    }
    if (def.ability === 'scorch' && opponent.unit && !isChilled(fighter, opponent)) {
      damageUnit(opponent, Data.getUnitStage(cardId, fighter.unit.level).abilityVal, isChilled(opponent, fighter));
    }
    fighter.discard.push(cardId);
    return;
  }

  fighter.discard.push(cardId);
  const oppChilled = isChilled(opponent, fighter);
  const effect = def.effectType;
  if (effect === 'buff_hp' && fighter.unit) fighter.unit.hp += def.value;
  else if (effect === 'buff_atk' && fighter.unit) fighter.unit.atk += def.value;
  else if (effect === 'atk_and_face' && fighter.unit) {
    fighter.unit.atk += def.value;
    opponent.hp = Math.max(0, opponent.hp - def.faceValue);
  } else if (effect === 'grant_swift' && fighter.unit) {
    fighter.unit.atk += def.value;
    fighter.unit.tempSwift = true;
  } else if (effect === 'shield_heal' && fighter.unit) {
    fighter.unit.hp += def.value;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.lifeValue);
  } else if (effect === 'cleanse_heal' && fighter.unit) {
    fighter.unit.hp += def.value;
    fighter.unit.atk += fighter.unit.atkDebuff || 0;
    fighter.unit.atkDebuff = 0;
  } else if (effect === 'buff_both_or_heal') {
    if (fighter.unit) {
      fighter.unit.atk += def.atkValue;
      fighter.unit.hp += def.hpValue;
    } else fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.lifeValue);
  } else if (effect === 'heal_player') fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.value);
  else if (effect === 'damage_enemy') {
    if (opponent.unit) {
      damageUnit(opponent, def.value, oppChilled);
      const drop = Math.min(opponent.unit.atk, def.weaken || 0);
      opponent.unit.atk -= drop;
      opponent.unit.atkDebuff = (opponent.unit.atkDebuff || 0) + drop;
    } else opponent.hp = Math.max(0, opponent.hp - (def.faceValue || def.value));
  } else if (effect === 'burn_both') {
    if (opponent.unit) damageUnit(opponent, def.value, oppChilled);
    opponent.hp = Math.max(0, opponent.hp - def.faceValue);
  } else if (effect === 'tide_strike') {
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + def.lifeValue);
    if (opponent.unit) {
      damageUnit(opponent, def.value, oppChilled);
      const drop = Math.min(opponent.unit.atk, def.weaken || 0);
      opponent.unit.atk -= drop;
      opponent.unit.atkDebuff = (opponent.unit.atkDebuff || 0) + drop;
    } else opponent.hp = Math.max(0, opponent.hp - def.faceValue);
  } else if (effect === 'dmg_and_buff') {
    if (opponent.unit) damageUnit(opponent, def.value, oppChilled);
    else opponent.hp = Math.max(0, opponent.hp - def.faceValue);
    if (fighter.unit) fighter.unit.atk += def.atkValue;
  }
}

function removeDeadUnits(left, right) {
  if (left.unit?.hp <= 0) {
    left.discard.push(left.unit.lineId);
    left.unit = null;
  }
  if (right.unit?.hp <= 0) {
    right.discard.push(right.unit.lineId);
    right.unit = null;
  }
}

function hasSwift(unit, chilled) {
  if (!unit) return false;
  if (unit.tempSwift) return true;
  if (chilled) return false;
  return Data.getCardDef(unit.lineId)?.ability === 'swift';
}

function applyCleave(attacker, defender, cleaveVal, defChilled) {
  if (cleaveVal <= 0) return;
  if (defender.unit && defender.unit.hp > 0) {
    const hpB = defender.unit.hp;
    const hit = damageUnit(defender, cleaveVal, defChilled);
    if (!hit.evaded && hit.dealt > hpB) defender.hp = Math.max(0, defender.hp - (hit.dealt - hpB));
  } else {
    defender.hp = Math.max(0, defender.hp - cleaveVal);
  }
}

function clash(left, right) {
  if (!left.unit && !right.unit) return;
  if (left.unit && right.unit) {
    const leftDef = Data.getCardDef(left.unit.lineId);
    const rightDef = Data.getCardDef(right.unit.lineId);
    const leftStage = Data.getUnitStage(left.unit.lineId, left.unit.level);
    const rightStage = Data.getUnitStage(right.unit.lineId, right.unit.level);
    const leftChilled = isChilled(left, right);
    const rightChilled = isChilled(right, left);

    if (!leftChilled && leftDef.ability === 'riptide') {
      const drop = Math.min(right.unit.atk, leftStage.abilityVal);
      right.unit.atk -= drop;
      right.unit.atkDebuff = (right.unit.atkDebuff || 0) + drop;
      left.unit.hp += leftStage.abilityVal;
    }
    if (!rightChilled && rightDef.ability === 'riptide') {
      const drop = Math.min(left.unit.atk, rightStage.abilityVal);
      left.unit.atk -= drop;
      left.unit.atkDebuff = (left.unit.atkDebuff || 0) + drop;
      right.unit.hp += rightStage.abilityVal;
    }

    const leftSwift = hasSwift(left.unit, leftChilled);
    const rightSwift = hasSwift(right.unit, rightChilled);
    const leftThorns = (!leftChilled && leftDef.ability === 'thorns') ? leftStage.abilityVal : 0;
    const rightThorns = (!rightChilled && rightDef.ability === 'thorns') ? rightStage.abilityVal : 0;
    const leftCleave = (!leftChilled && leftDef.ability === 'cleave') ? leftStage.abilityVal : 0;
    const rightCleave = (!rightChilled && rightDef.ability === 'cleave') ? rightStage.abilityVal : 0;
    const leftCrush = (!leftChilled && leftDef.ability === 'crush') ? leftStage.abilityVal : 0;
    const rightCrush = (!rightChilled && rightDef.ability === 'crush') ? rightStage.abilityVal : 0;

    if (leftSwift && !rightSwift) {
      const rightHpBefore = right.unit.hp;
      const hit = damageUnit(right, left.unit.atk, rightChilled);
      if (!hit.evaded) {
        if (hit.dealt > rightHpBefore) right.hp = Math.max(0, right.hp - (hit.dealt - rightHpBefore));
        if (rightThorns > 0) damageUnit(left, rightThorns, leftChilled);
      }
      if (left.unit.hp > 0) applyCleave(left, right, leftCleave, rightChilled);
      if (leftCrush > 0) right.hp = Math.max(0, right.hp - leftCrush);
      if (right.unit.hp > 0 && left.unit.hp > 0) {
        const leftHpBefore = left.unit.hp;
        const rHit = damageUnit(left, right.unit.atk, leftChilled);
        if (!rHit.evaded) {
          if (rHit.dealt > leftHpBefore) left.hp = Math.max(0, left.hp - (rHit.dealt - leftHpBefore));
          if (leftThorns > 0) damageUnit(right, leftThorns, rightChilled);
        }
        if (right.unit.hp > 0) applyCleave(right, left, rightCleave, leftChilled);
        if (rightCrush > 0) left.hp = Math.max(0, left.hp - rightCrush);
      }
    } else if (rightSwift && !leftSwift) {
      const leftHpBefore = left.unit.hp;
      const hit = damageUnit(left, right.unit.atk, leftChilled);
      if (!hit.evaded) {
        if (hit.dealt > leftHpBefore) left.hp = Math.max(0, left.hp - (hit.dealt - leftHpBefore));
        if (leftThorns > 0) damageUnit(right, leftThorns, rightChilled);
      }
      if (right.unit.hp > 0) applyCleave(right, left, rightCleave, leftChilled);
      if (rightCrush > 0) left.hp = Math.max(0, left.hp - rightCrush);
      if (left.unit.hp > 0 && right.unit.hp > 0) {
        const rightHpBefore = right.unit.hp;
        const rHit = damageUnit(right, left.unit.atk, rightChilled);
        if (!rHit.evaded) {
          if (rHit.dealt > rightHpBefore) right.hp = Math.max(0, right.hp - (rHit.dealt - rightHpBefore));
          if (rightThorns > 0) damageUnit(left, rightThorns, leftChilled);
        }
        if (left.unit.hp > 0) applyCleave(left, right, leftCleave, rightChilled);
        if (leftCrush > 0) right.hp = Math.max(0, right.hp - leftCrush);
      }
    } else {
      const leftHpBefore = left.unit.hp;
      const rightHpBefore = right.unit.hp;
      const leftHit = damageUnit(right, left.unit.atk, rightChilled);
      const rightHit = damageUnit(left, right.unit.atk, leftChilled);
      if (!leftHit.evaded && leftHit.dealt > rightHpBefore) right.hp = Math.max(0, right.hp - (leftHit.dealt - rightHpBefore));
      if (!rightHit.evaded && rightHit.dealt > leftHpBefore) left.hp = Math.max(0, left.hp - (rightHit.dealt - leftHpBefore));
      if (!leftHit.evaded && rightThorns > 0) damageUnit(left, rightThorns, leftChilled);
      if (!rightHit.evaded && leftThorns > 0) damageUnit(right, leftThorns, rightChilled);
      applyCleave(left, right, leftCleave, rightChilled);
      applyCleave(right, left, rightCleave, leftChilled);
      if (leftCrush > 0) right.hp = Math.max(0, right.hp - leftCrush);
      if (rightCrush > 0) left.hp = Math.max(0, left.hp - rightCrush);
    }
  } else if (left.unit) {
    const leftCleave = Data.getCardDef(left.unit.lineId)?.ability === 'cleave' ? Data.getUnitStage(left.unit.lineId, left.unit.level).abilityVal : 0;
    right.hp = Math.max(0, right.hp - left.unit.atk - leftCleave);
  } else if (right.unit) {
    const rightCleave = Data.getCardDef(right.unit.lineId)?.ability === 'cleave' ? Data.getUnitStage(right.unit.lineId, right.unit.level).abilityVal : 0;
    left.hp = Math.max(0, left.hp - right.unit.atk - rightCleave);
  }

  removeDeadUnits(left, right);
  left.unit?.tempSwift && (left.unit.tempSwift = false);
  right.unit?.tempSwift && (right.unit.tempSwift = false);
  const leftEndChilled = isChilled(left, right);
  const rightEndChilled = isChilled(right, left);
  if (left.unit && !leftEndChilled && Data.getCardDef(left.unit.lineId).ability === 'mend') {
    left.hp = Math.min(left.maxHp, left.hp + Data.getUnitStage(left.unit.lineId, left.unit.level).abilityVal);
  }
  if (right.unit && !rightEndChilled && Data.getCardDef(right.unit.lineId).ability === 'mend') {
    right.hp = Math.min(right.maxHp, right.hp + Data.getUnitStage(right.unit.lineId, right.unit.level).abilityVal);
  }
  if (left.unit && !leftEndChilled && Data.getCardDef(left.unit.lineId).ability === 'grow') {
    left.unit.atk += Data.getUnitStage(left.unit.lineId, left.unit.level).abilityVal;
  }
  if (right.unit && !rightEndChilled && Data.getCardDef(right.unit.lineId).ability === 'grow') {
    right.unit.atk += Data.getUnitStage(right.unit.lineId, right.unit.level).abilityVal;
  }
}

function chooseCard(fighter, opponent, state) {
  const mirror = {
    round: state.round,
    ai: { ...fighter, hand: fighter.hand },
    player: { ...opponent, hand: opponent.hand }
  };
  const index = AI.chooseCardIndex(mirror);
  if (index < 0) return null;
  const cardId = fighter.hand[index];
  fighter.hand.splice(index, 1);
  return cardId;
}

function runMatch(leftDeck, rightDeck, startSide = 'left') {
  const left = createFighter(leftDeck);
  const right = createFighter(rightDeck);
  for (let i = 0; i < Data.HAND_SIZE; i++) {
    draw(left);
    draw(right);
  }
  if (!left.hand.some((id) => Data.getCardDef(id).type === 'unit')) {
    const index = left.deck.findIndex((id) => Data.getCardDef(id).type === 'unit');
    if (index >= 0) [left.hand[0], left.deck[index]] = [left.deck[index], left.hand[0]];
  }
  if (!right.hand.some((id) => Data.getCardDef(id).type === 'unit')) {
    const index = right.deck.findIndex((id) => Data.getCardDef(id).type === 'unit');
    if (index >= 0) [right.hand[0], right.deck[index]] = [right.deck[index], right.hand[0]];
  }

  let first = startSide;
  let roundsPlayed = 0;
  for (let round = 1; round <= Data.MAX_ROUNDS; round++) {
    roundsPlayed = round;
    const acted = { left: false, right: false };
    const state = { round, ai: left, player: right };
    for (let action = 0; action < 2; action++) {
      if (left.hp <= 0 || right.hp <= 0) break;
      const side = action === 0 ? first : (first === 'left' ? 'right' : 'left');
      const fighter = side === 'left' ? left : right;
      const opponent = side === 'left' ? right : left;
      const cardId = chooseCard(fighter, opponent, state);
      if (cardId) applyCard(fighter, opponent, cardId);
      else {
        if (fighter.hand.length) {
          fighter.discard.push(fighter.hand.shift());
          draw(fighter);
        }
      }
      acted[side] = true;
    }
    if (left.hp <= 0 || right.hp <= 0) break;
    clash(left, right);
    if (left.hp <= 0 || right.hp <= 0) break;
    if (round === Data.MAX_ROUNDS) break;
    draw(left);
    draw(right);
    first = first === 'left' ? 'right' : 'left';
  }

  if (left.hp > right.hp) return { winner: 'left', rounds: roundsPlayed };
  if (right.hp > left.hp) return { winner: 'right', rounds: roundsPlayed };
  return { winner: 'draw', rounds: roundsPlayed };
}

const dinoDecks = Data.getDecksByFaction('dinos');
const dragonDecks = Data.getDecksByFaction('dragons');
const matrix = [];
const perDeck = {};
for (const d of dinoDecks.concat(dragonDecks)) perDeck[d.name] = { faction: d.faction, wins: 0, losses: 0, draws: 0, games: 0 };
let totalRounds = 0;

for (const dino of dinoDecks) {
  for (const dragon of dragonDecks) {
    let leftWins = 0;
    let rightWins = 0;
    let draws = 0;
    for (let i = 0; i < RUNS; i++) {
      const res = runMatch(dino, dragon, i % 2 === 0 ? 'left' : 'right');
      totalRounds += res.rounds;
      if (res.winner === 'left') { leftWins++; perDeck[dino.name].wins++; perDeck[dragon.name].losses++; }
      else if (res.winner === 'right') { rightWins++; perDeck[dragon.name].wins++; perDeck[dino.name].losses++; }
      else { draws++; perDeck[dino.name].draws++; perDeck[dragon.name].draws++; }
      perDeck[dino.name].games++;
      perDeck[dragon.name].games++;
    }
    const row = {
      dino: dino.name,
      dragon: dragon.name,
      dinoWins: leftWins,
      dragonWins: rightWins,
      draws,
      dinoWinRate: `${((leftWins / RUNS) * 100).toFixed(1)}%`
    };
    matrix.push(row);
  }
}

const totals = { dinos: 0, dragons: 0, draws: 0 };
for (const row of matrix) {
  totals.dinos += row.dinoWins;
  totals.dragons += row.dragonWins;
  totals.draws += row.draws;
}
const sampleCount = RUNS * matrix.length;
const deckRows = Object.entries(perDeck).map(([name, s]) => ({
  deck: name,
  faction: s.faction,
  winRate: `${((s.wins / s.games) * 100).toFixed(1)}%`,
  lossRate: `${((s.losses / s.games) * 100).toFixed(1)}%`,
  drawRate: `${((s.draws / s.games) * 100).toFixed(1)}%`,
  nonLossScore: `${(((s.wins + s.draws * 0.5) / s.games) * 100).toFixed(1)}%`
}));

console.table(matrix);
console.log('\nPer-deck averages (50/50 first-turn alternating)');
console.table(deckRows);
console.log('\nBalance summary');
console.log({
  runsPerMatchup: RUNS,
  matchups: matrix.length,
  games: sampleCount,
  avgRounds: (totalRounds / sampleCount).toFixed(2),
  dinoWinRate: `${((totals.dinos / sampleCount) * 100).toFixed(1)}%`,
  dragonWinRate: `${((totals.dragons / sampleCount) * 100).toFixed(1)}%`,
  drawRate: `${((totals.draws / sampleCount) * 100).toFixed(1)}%`
});
