/* Dinosaurs & Dragons — Ability-Aware Combat-Simulating AI */
(function (global) {
  'use strict';

  function cloneUnit(u) {
    return u ? { ...u } : null;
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
          const curStage = Data.getUnitStage(def.id, aiUnit.level);
          const nextStage = Data.getUnitStage(def.id, aiUnit.level + 1);
          aiUnit.level += 1;
          aiUnit.atk = Math.max(0, aiUnit.atk + (nextStage.atk - curStage.atk));
          aiUnit.maxHp += (nextStage.hp - curStage.hp);
          aiUnit.hp = Math.min(aiUnit.maxHp, aiUnit.hp + (nextStage.hp - curStage.hp) + Data.EVO_HEAL);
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
          lineId: def.id,
          level: 1,
          atk: s1.atk + resolve,
          hp: s1.hp + resolve,
          maxHp: s1.hp + resolve
        };
      }

      // Scorch triggers on play / evolve!
      if (def.ability === 'scorch' && plUnit) {
        const st = Data.getUnitStage(def.id, aiUnit.level);
        applyDamageWithArmor(Data, plUnit, st.abilityVal);
        if (plUnit.hp <= 0) plUnit = null;
      }

      return { aiUnit, plUnit, aiHp, plHp, replacedOld, oldUnit };
    }

    // Spells
    if (def.effectType === 'buff_hp') {
      if (!aiUnit) return null;
      aiUnit.maxHp += def.value;
      aiUnit.hp += def.value;
    } else if (def.effectType === 'buff_atk') {
      if (!aiUnit) return null;
      aiUnit.atk += def.value;
    } else if (def.effectType === 'heal_player') {
      aiHp = Math.min(state.ai.maxHp, aiHp + def.value);
    } else if (def.effectType === 'damage_enemy') {
      if (plUnit) {
        applyDamageWithArmor(Data, plUnit, def.value);
        plUnit.atk = Math.max(0, plUnit.atk - (def.weaken || 0));
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - (def.faceValue || def.value));
      }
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

      const dmgToPlUnit = applyDamageWithArmor(Data, pl, ai.atk);
      const dmgToAiUnit = applyDamageWithArmor(Data, ai, pl.atk);
      const excessToPl = Math.max(0, dmgToPlUnit - (pl.hp + dmgToPlUnit));
      const excessToAi = Math.max(0, dmgToAiUnit - (ai.hp + dmgToAiUnit));
      plHp = Math.max(0, plHp - excessToPl);
      aiHp = Math.max(0, aiHp - excessToAi);

      // Crush bonus damage during unit vs unit clash
      if (aiDef && aiDef.ability === 'crush') plHp = Math.max(0, plHp - aiSt.abilityVal);
      if (plDef && plDef.ability === 'crush') aiHp = Math.max(0, aiHp - plSt.abilityVal);

      // End-of-round surviving Mend
      if (ai.hp > 0 && aiDef && aiDef.ability === 'mend') aiHp = Math.min(state.ai.maxHp, aiHp + aiSt.abilityVal);
      if (pl.hp > 0 && plDef && plDef.ability === 'mend') plHp = Math.min(state.player.maxHp, plHp + plSt.abilityVal);
    } else if (ai && !pl) {
      plHp = Math.max(0, plHp - ai.atk);
      const aiDef = Data.getCardDef(ai.lineId);
      if (aiDef && aiDef.ability === 'mend') {
        aiHp = Math.min(state.ai.maxHp, aiHp + Data.getUnitStage(ai.lineId, ai.level).abilityVal);
      }
    } else if (pl && !ai) {
      aiHp = Math.max(0, aiHp - pl.atk);
      const plDef = Data.getCardDef(pl.lineId);
      if (plDef && plDef.ability === 'mend') {
        plHp = Math.min(state.player.maxHp, plHp + Data.getUnitStage(pl.lineId, pl.level).abilityVal);
      }
    }

    if (plHp <= 0 && aiHp > 0) return 10000;
    if (aiHp <= 0 && plHp > 0) return -10000;
    if (plHp <= 0 && aiHp <= 0) return -2000;

    // On the final round, ONLY final HP difference matters!
    if (isFinalRound) {
      return (aiHp - plHp) * 100 + (aiHp > plHp ? 500 : -500);
    }

    let score = (aiHp - state.ai.hp) * 7.2 + (state.player.hp - plHp) * 6.5;
    if (state.ai.hp <= 14 || roundsLeft <= 2) {
      score += (aiHp - plHp) * 3.5;
    }

    if (ai && ai.hp > 0) {
      const aiDef = Data.getCardDef(ai.lineId);
      const aiSt = Data.getUnitStage(ai.lineId, ai.level);
      let growValue = 0;
      if (aiDef && (aiDef.ability === 'grow' || aiDef.ability === 'stoke')) {
        growValue = aiSt.abilityVal * Math.min(3, roundsLeft - 1) * 2.2;
      }
      const mendValue = aiDef && aiDef.ability === 'mend' ? aiSt.abilityVal * 4.5 : 0;
      score += ai.atk * 3.6 + ai.hp * 3.2 + ai.level * 5.0 + growValue + mendValue;

      const copies = state.ai.hand.filter((id) => id === ai.lineId).length;
      if (copies >= 2 && ai.level < 3) score += 8;
    } else {
      score -= 22;
    }

    if (pl && pl.hp > 0) {
      const plDef = Data.getCardDef(pl.lineId);
      const plSt = Data.getUnitStage(pl.lineId, pl.level);
      const plThreat = plDef && (plDef.ability === 'grow' || plDef.ability === 'stoke') ? plSt.abilityVal * 3.5 : 0;
      score -= (pl.atk * 3.8 + pl.hp * 3.0 + pl.level * 4.5 + plThreat);
    } else {
      score += 24;
    }

    if (sim.replacedOld && sim.oldUnit) {
      score -= sim.oldUnit.level * 4.5;
    }
    if (def.type === 'spell' && def.effectType === 'heal_player' && state.ai.hp >= state.ai.maxHp - 1) {
      score -= 40;
    }
    if (def.type === 'spell' && def.effectType === 'damage_enemy' && !state.player.unit && plHp > 8) {
      score -= 14;
    }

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
      if (score > bestScore) {
        bestScore = score;
        bestIndex = idx;
      }
    });

    return bestIndex >= 0 ? bestIndex : 0;
  }

  global.DDAI = { chooseCardIndex };
})(window);
