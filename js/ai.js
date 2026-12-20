/* Dinosaurs & Dragons — Full Combat-Simulating AI (Swift, Riptide, Armor, Crush, Scorch, All 19 Spells) */
(function (global) {
  'use strict';

  function cloneUnit(u) { return u ? { ...u } : null; }

  function hasSwift(Data, u) {
    if (!u) return false;
    if (u.tempSwift) return true;
    const def = Data.getCardDef(u.lineId);
    return Boolean(def && def.ability === 'swift');
  }

  function applyDamageWithArmor(Data, unit, rawDmg) {
    if (!unit || rawDmg <= 0) return 0;
    const def = Data.getCardDef(unit.lineId);
    const stage = Data.getUnitStage(unit.lineId, unit.level);
    const armor = def && def.ability === 'armor' ? stage.abilityVal : 0;
    const dealt = armor > 0 ? Math.max(1, rawDmg - armor) : rawDmg;
    unit.hp -= dealt;
    return dealt;
  }

  function simulatePlay(state, cardId) {
    const Data = global.DDData;
    const def = Data.getCardDef(cardId);
    if (!def) return null;

    let aiUnit = cloneUnit(state.ai.unit);
    let plUnit = cloneUnit(state.player.unit);
    let aiHp = state.ai.hp;
    let plHp = state.player.hp;
    const resolve = Data.getResolveBonus(state.ai);
    let replacedOld = false;
    let oldUnit = null;

    if (def.type === 'unit') {
      if (aiUnit && aiUnit.lineId === def.id) {
        if (aiUnit.level < 3) {
          const cur = Data.getUnitStage(def.id, aiUnit.level);
          const nxt = Data.getUnitStage(def.id, aiUnit.level + 1);
          aiUnit.level += 1;
          aiUnit.atk = Math.max(0, aiUnit.atk + (nxt.atk - cur.atk));
          aiUnit.maxHp += (nxt.hp - cur.hp);
          aiUnit.hp = Math.min(aiUnit.maxHp, aiUnit.hp + (nxt.hp - cur.hp) + Data.EVO_HEAL);
        } else {
          aiUnit.atk += Data.OVERCHARGE_ATK;
          aiUnit.maxHp += Data.OVERCHARGE_HP;
          aiUnit.hp = Math.min(aiUnit.maxHp, aiUnit.hp + Data.OVERCHARGE_HP + Data.EVO_HEAL);
        }
      } else {
        replacedOld = Boolean(aiUnit);
        oldUnit = aiUnit;
        const s1 = Data.getUnitStage(def.id, 1);
        aiUnit = {
          lineId: def.id, level: 1,
          atk: s1.atk + resolve, hp: s1.hp + resolve, maxHp: s1.hp + resolve,
          atkDebuff: 0, tempSwift: false
        };
      }
      if (def.ability === 'scorch' && plUnit) {
        applyDamageWithArmor(Data, plUnit, Data.getUnitStage(def.id, aiUnit.level).abilityVal);
        if (plUnit.hp <= 0) plUnit = null;
      }
      return { aiUnit, plUnit, aiHp, plHp, replacedOld, oldUnit };
    }

    // Spells
    const ef = def.effectType;
    if (ef === 'buff_hp') {
      if (!aiUnit) return null;
      aiUnit.maxHp += def.value; aiUnit.hp += def.value;
    } else if (ef === 'buff_atk') {
      if (!aiUnit) return null;
      aiUnit.atk += def.value;
    } else if (ef === 'atk_and_face') {
      if (!aiUnit) return null;
      aiUnit.atk += def.value;
      plHp = Math.max(0, plHp - def.faceValue);
    } else if (ef === 'grant_swift') {
      if (!aiUnit) return null;
      aiUnit.atk += def.value;
      aiUnit.tempSwift = true;
    } else if (ef === 'shield_heal') {
      if (!aiUnit) return null;
      aiUnit.maxHp += def.value; aiUnit.hp += def.value;
      aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue);
    } else if (ef === 'cleanse_heal') {
      if (!aiUnit) return null;
      aiUnit.maxHp += def.value; aiUnit.hp += def.value;
      if (aiUnit.atkDebuff > 0) { aiUnit.atk += aiUnit.atkDebuff; aiUnit.atkDebuff = 0; }
    } else if (ef === 'buff_both_or_heal') {
      if (aiUnit) { aiUnit.atk += def.atkValue; aiUnit.maxHp += def.hpValue; aiUnit.hp += def.hpValue; }
      else { aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue); }
    } else if (ef === 'heal_player') {
      aiHp = Math.min(state.ai.maxHp, aiHp + def.value);
    } else if (ef === 'damage_enemy') {
      if (plUnit) {
        applyDamageWithArmor(Data, plUnit, def.value);
        const wk = def.weaken || 0;
        const drop = Math.min(plUnit.atk, wk);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - (def.faceValue || def.value));
      }
    } else if (ef === 'burn_both') {
      if (plUnit) {
        applyDamageWithArmor(Data, plUnit, def.value);
        if (plUnit.hp <= 0) plUnit = null;
      }
      plHp = Math.max(0, plHp - def.faceValue);
    } else if (ef === 'tide_strike') {
      aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue);
      if (plUnit) {
        applyDamageWithArmor(Data, plUnit, def.value);
        const drop = Math.min(plUnit.atk, def.weaken || 0);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - def.faceValue);
      }
    } else if (ef === 'dmg_and_buff') {
      if (plUnit) {
        applyDamageWithArmor(Data, plUnit, def.value);
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - def.faceValue);
      }
      if (aiUnit) aiUnit.atk += def.atkValue;
    }

    return { aiUnit, plUnit, aiHp, plHp, replacedOld: false, oldUnit: null };
  }

  function evaluateOutcome(sim, state, cardId) {
    const Data = global.DDData;
    const def = Data.getCardDef(cardId);
    const ai = sim.aiUnit ? { ...sim.aiUnit } : null;
    const pl = sim.plUnit ? { ...sim.plUnit } : null;
    let aiHp = sim.aiHp;
    let plHp = sim.plHp;
    const roundsLeft = Math.max(1, Data.MAX_ROUNDS - state.round + 1);
    const isFinalRound = state.round >= Data.MAX_ROUNDS;

    if (ai && pl) {
      const aiDef = Data.getCardDef(ai.lineId);
      const plDef = Data.getCardDef(pl.lineId);
      const aiSt = Data.getUnitStage(ai.lineId, ai.level);
      const plSt = Data.getUnitStage(pl.lineId, pl.level);

      // Riptide weakens enemy ATK on clash & heals self!
      if (aiDef && aiDef.ability === 'riptide') {
        pl.atk = Math.max(0, pl.atk - aiSt.abilityVal);
        ai.hp = Math.min(ai.maxHp, ai.hp + aiSt.abilityVal);
      }
      if (plDef && plDef.ability === 'riptide') {
        ai.atk = Math.max(0, ai.atk - plSt.abilityVal);
        pl.hp = Math.min(pl.maxHp, pl.hp + plSt.abilityVal);
      }

      const aiSwift = hasSwift(Data, ai);
      const plSwift = hasSwift(Data, pl);

      if (aiSwift && !plSwift) {
        const plHpB = pl.hp;
        const d1 = applyDamageWithArmor(Data, pl, ai.atk);
        plHp = Math.max(0, plHp - Math.max(0, d1 - plHpB));
        if (pl.hp > 0) {
          const aiHpB = ai.hp;
          const d2 = applyDamageWithArmor(Data, ai, pl.atk);
          aiHp = Math.max(0, aiHp - Math.max(0, d2 - aiHpB));
        }
      } else if (plSwift && !aiSwift) {
        const aiHpB = ai.hp;
        const d1 = applyDamageWithArmor(Data, ai, pl.atk);
        aiHp = Math.max(0, aiHp - Math.max(0, d1 - aiHpB));
        if (ai.hp > 0) {
          const plHpB = pl.hp;
          const d2 = applyDamageWithArmor(Data, pl, ai.atk);
          plHp = Math.max(0, plHp - Math.max(0, d2 - plHpB));
        }
      } else {
        const plHpB = pl.hp; const aiHpB = ai.hp;
        const d1 = applyDamageWithArmor(Data, pl, ai.atk);
        const d2 = applyDamageWithArmor(Data, ai, pl.atk);
        plHp = Math.max(0, plHp - Math.max(0, d1 - plHpB));
        aiHp = Math.max(0, aiHp - Math.max(0, d2 - aiHpB));
      }

      if (aiDef && aiDef.ability === 'crush') plHp = Math.max(0, plHp - aiSt.abilityVal);
      if (plDef && plDef.ability === 'crush') aiHp = Math.max(0, aiHp - plSt.abilityVal);
      if (ai.hp > 0 && aiDef && aiDef.ability === 'mend') aiHp = Math.min(state.ai.maxHp, aiHp + aiSt.abilityVal);
      if (pl.hp > 0 && plDef && plDef.ability === 'mend') plHp = Math.min(state.player.maxHp, plHp + plSt.abilityVal);
    } else if (ai && !pl) {
      plHp = Math.max(0, plHp - ai.atk);
      const aiDef = Data.getCardDef(ai.lineId);
      if (aiDef && aiDef.ability === 'mend') aiHp = Math.min(state.ai.maxHp, aiHp + Data.getUnitStage(ai.lineId, ai.level).abilityVal);
    } else if (pl && !ai) {
      aiHp = Math.max(0, aiHp - pl.atk);
      const plDef = Data.getCardDef(pl.lineId);
      if (plDef && plDef.ability === 'mend') plHp = Math.min(state.player.maxHp, plHp + Data.getUnitStage(pl.lineId, pl.level).abilityVal);
    }

    if (plHp <= 0 && aiHp > 0) return 10000;
    if (aiHp <= 0 && plHp > 0) return -10000;
    if (plHp <= 0 && aiHp <= 0) return -2000;
    if (isFinalRound) return (aiHp - plHp) * 100 + (aiHp > plHp ? 500 : -500);

    let score = (aiHp - state.ai.hp) * 7.2 + (state.player.hp - plHp) * 6.5;
    if (state.ai.hp <= 14 || roundsLeft <= 2) score += (aiHp - plHp) * 3.5;

    if (ai && ai.hp > 0) {
      const aiDef = Data.getCardDef(ai.lineId);
      const aiSt = Data.getUnitStage(ai.lineId, ai.level);
      const growVal = aiDef && (aiDef.ability === 'grow' || aiDef.ability === 'stoke') ? aiSt.abilityVal * Math.min(3, roundsLeft - 1) * 2.2 : 0;
      const mendVal = aiDef && aiDef.ability === 'mend' ? aiSt.abilityVal * 4.5 : 0;
      const swiftBonus = hasSwift(Data, ai) ? 5 : 0;
      score += ai.atk * 3.6 + ai.hp * 3.2 + ai.level * 5.0 + growVal + mendVal + swiftBonus;
      if (state.ai.hand.filter((id) => id === ai.lineId).length >= 2 && ai.level < 3) score += 8;
    } else {
      score -= 22;
    }

    if (pl && pl.hp > 0) {
      const plDef = Data.getCardDef(pl.lineId);
      const plSt = Data.getUnitStage(pl.lineId, pl.level);
      const threat = plDef && (plDef.ability === 'grow' || plDef.ability === 'stoke') ? plSt.abilityVal * 3.5 : 0;
      score -= (pl.atk * 3.8 + pl.hp * 3.0 + pl.level * 4.5 + threat);
    } else {
      score += 24;
    }

    if (sim.replacedOld && sim.oldUnit) score -= sim.oldUnit.level * 4.5;
    if (def.type === 'spell' && (def.effectType === 'heal_player') && state.ai.hp >= state.ai.maxHp - 1) score -= 40;
    if (def.type === 'spell' && (def.effectType === 'damage_enemy') && !state.player.unit && plHp > 8) score -= 14;
    return score;
  }

  function chooseCardIndex(state) {
    const hand = state.ai.hand;
    if (!hand.length) return -1;
    let bestIndex = -1;
    let bestScore = -Infinity;
    hand.forEach((cardId, idx) => {
      const sim = simulatePlay(state, cardId);
      if (!sim) return;
      const score = evaluateOutcome(sim, state, cardId) + Math.random() * 2.5;
      if (score > bestScore) { bestScore = score; bestIndex = idx; }
    });
    return bestIndex >= 0 ? bestIndex : 0;
  }

  global.DDAI = { chooseCardIndex };
})(window);
