/* Dinosaurs & Dragons — Combat-Simulating Tactical AI */
(function (global) {
  'use strict';

  function cloneUnit(u) {
    return u ? { ...u } : null;
  }

  function simulatePlay(state, cardId) {
    const Data = global.DDData;
    const def = Data.getCardDef(cardId);
    if (!def) return null;

    const aiUnit = cloneUnit(state.ai.unit);
    const plUnit = cloneUnit(state.player.unit);
    let aiHp = state.ai.hp;
    let plHp = state.player.hp;
    const resolve = Data.getResolveBonus(state.ai);

    if (def.type === 'unit') {
      if (aiUnit && aiUnit.lineId === def.id) {
        if (aiUnit.level < 3) {
          const curStage = Data.getUnitStage(def.id, aiUnit.level);
          const nextStage = Data.getUnitStage(def.id, aiUnit.level + 1);
          const atkDelta = nextStage.atk - curStage.atk;
          const hpDelta = nextStage.hp - curStage.hp;
          aiUnit.level += 1;
          aiUnit.atk = Math.max(1, aiUnit.atk + atkDelta);
          aiUnit.maxHp += hpDelta;
          aiUnit.hp += hpDelta; // Wounds persist!
        } else {
          aiUnit.atk += Data.OVERCHARGE_ATK;
          aiUnit.maxHp += Data.OVERCHARGE_HP;
          aiUnit.hp += Data.OVERCHARGE_HP;
        }
      } else {
        // Fresh summon (gains comeback Resolve bonus!)
        const s1 = Data.getUnitStage(def.id, 1);
        const fresh = {
          lineId: def.id,
          level: 1,
          atk: s1.atk + resolve,
          hp: s1.hp + resolve,
          maxHp: s1.hp + resolve
        };
        return { aiUnit: fresh, plUnit, aiHp, plHp, replacedOld: Boolean(aiUnit), oldUnit: aiUnit };
      }
      return { aiUnit, plUnit, aiHp, plHp, replacedOld: false, oldUnit: null };
    }

    // Spells
    if (def.effectType === 'buff_hp') {
      if (!aiUnit) return null;
      aiUnit.maxHp += def.value;
      aiUnit.hp += def.value;
    } else if (def.effectType === 'buff_atk') {
      if (!aiUnit) return null;
      aiUnit.atk += def.value;
    } else if (def.effectType === 'damage_enemy') {
      if (plUnit) {
        plUnit.hp -= def.value;
        plUnit.atk = Math.max(1, plUnit.atk - (def.weaken || 0));
        if (plUnit.hp <= 0) {
          return { aiUnit, plUnit: null, aiHp, plHp, removedEnemy: true, oldUnit: plUnit };
        }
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

    // Simulate immediate combat clash
    if (ai && pl) {
      const dmgToPlUnit = ai.atk;
      const dmgToAiUnit = pl.atk;
      const excessToPl = Math.max(0, dmgToPlUnit - pl.hp);
      const excessToAi = Math.max(0, dmgToAiUnit - ai.hp);
      pl.hp -= dmgToPlUnit;
      ai.hp -= dmgToAiUnit;
      plHp = Math.max(0, plHp - excessToPl);
      aiHp = Math.max(0, aiHp - excessToAi);
    } else if (ai && !pl) {
      plHp = Math.max(0, plHp - ai.atk);
    } else if (pl && !ai) {
      aiHp = Math.max(0, aiHp - pl.atk);
    }

    // Check lethal & loss first!
    if (plHp <= 0 && aiHp > 0) return 10000;
    if (aiHp <= 0 && plHp > 0) return -10000;
    if (plHp <= 0 && aiHp <= 0) return -2000;

    // Score resulting board + HP swing
    let score = 0;
    const hpDeltaAi = aiHp - state.ai.hp;
    const hpDeltaPl = state.player.hp - plHp;
    score += hpDeltaPl * 6.0;
    score += hpDeltaAi * 7.0; // Value own survival strongly!

    // Extra desperation weight when AI HP is low
    if (state.ai.hp <= 12) {
      score += hpDeltaAi * 4.0;
    }

    if (ai && ai.hp > 0) {
      score += ai.atk * 3.8 + ai.hp * 3.4 + ai.level * 5.0;
      // Reward holding another duplicate in hand to evolve surviving unit next turn!
      const copies = state.ai.hand.filter((id) => id === ai.lineId).length;
      if (copies >= 2 && ai.level < 3) score += 9;
    } else {
      score -= 22; // Empty lane is risky
    }

    if (pl && pl.hp > 0) {
      score -= pl.atk * 4.0 + pl.hp * 3.2 + pl.level * 4.5;
    } else {
      score += 24; // Clearing enemy unit is awesome
    }

    // Avoid throwing away a healthy evolved unit unless the fresh Resolve unit is strictly better
    if (sim.replacedOld && sim.oldUnit) {
      score -= sim.oldUnit.level * 4.5;
    }

    // Avoid wasting direct spell early when we still have an empty lane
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
