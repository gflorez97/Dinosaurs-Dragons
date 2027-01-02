/* Dinosaurs & Dragons — Full Combat-Simulating AI (Swift, Riptide, Armor, Crush, Scorch, Evade, Thorns, Chill, Double Bite) */
(function (global) {
  'use strict';

  function cloneUnit(u) { return u ? { ...u } : null; }

  function isChilledBy(Data, target, opposing) {
    if (!target || !opposing) return false;
    const oppDef = Data.getCardDef(opposing.lineId);
    return Boolean(oppDef && oppDef.ability === 'chill');
  }

  function hasSwift(Data, u, chilled) {
    if (!u) return false;
    if (u.tempSwift) return true;
    if (chilled) return false;
    const def = Data.getCardDef(u.lineId);
    return Boolean(def && def.ability === 'swift');
  }

  function applyDamageWithDefense(Data, unit, rawDmg, chilled) {
    if (!unit || rawDmg <= 0) return { dealt: 0, evaded: false };
    if (unit.evadeReady && !chilled) {
      unit.evadeReady = false;
      return { dealt: 0, evaded: true };
    }
    const def = Data.getCardDef(unit.lineId);
    const stage = Data.getUnitStage(unit.lineId, unit.level);
    const armor = (!chilled && def && def.ability === 'armor') ? stage.abilityVal : 0;
    const dealt = armor > 0 ? Math.max(1, rawDmg - armor) : rawDmg;
    unit.hp -= dealt;
    return { dealt, evaded: false };
  }

  function simulatePlay(state, cardId) {
    const Data = global.DDData;
    const def = Data.getCardDef(cardId);
    if (!def) return null;

    let aiUnit = cloneUnit(state.ai.unit);
    let plUnit = cloneUnit(state.player.unit);
    let aiHp = state.ai.hp;
    let plHp = state.player.hp;
    const biome = state.biome || 'classic';
    const healBonus = biome === 'swamp' ? 1 : 0;
    const burnBonus = biome === 'caldera' ? 1 : 0;
    const lv1HpBonus = biome === 'canopy' ? 1 : 0;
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
          aiUnit.hp += (nxt.hp - cur.hp) + Data.EVO_HEAL;
          // Option C: Once-per-match Lv.3 Evolution Milestone Burst
          if (aiUnit.level === 3 && !state.ai.apexBurstUsed) {
            if (def.faction === 'dinos') {
              aiUnit.atk += Data.APEX_BURST_DINO_ATK ?? 0;
              aiUnit.tempSwift = true;
            } else {
              const uDmg = Data.APEX_BURST_DRG_UNIT_DMG ?? 2;
              const fDmg = Data.APEX_BURST_DRG_FACE_DMG ?? 2;
              if (plUnit) {
                const hit = applyDamageWithDefense(Data, plUnit, uDmg, isChilledBy(Data, plUnit, aiUnit));
                if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
                if (plUnit.hp <= 0) plUnit = null;
              }
              plHp = Math.max(0, plHp - fDmg);
            }
          }
        } else {
          aiUnit.atk += Data.OVERCHARGE_ATK;
          aiUnit.hp += Data.OVERCHARGE_HP + Data.EVO_HEAL;
        }
        if (def.ability === 'evade') aiUnit.evadeReady = true;
      } else {
        replacedOld = Boolean(aiUnit);
        oldUnit = aiUnit;
        const s1 = Data.getUnitStage(def.id, 1);
        aiUnit = {
          lineId: def.id, level: 1,
          atk: s1.atk + resolve, hp: s1.hp + resolve + lv1HpBonus,
          atkDebuff: 0, tempSwift: false,
          evadeReady: def.ability === 'evade'
        };
      }
      if (def.ability === 'scorch' && plUnit && !isChilledBy(Data, aiUnit, plUnit)) {
        const hit = applyDamageWithDefense(Data, plUnit, Data.getUnitStage(def.id, aiUnit.level).abilityVal + burnBonus, isChilledBy(Data, plUnit, aiUnit));
        if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
        if (plUnit.hp <= 0) plUnit = null;
      }
      return { aiUnit, plUnit, aiHp, plHp, replacedOld, oldUnit };
    }

    // Spells
    const plChilled = isChilledBy(Data, plUnit, aiUnit);
    const ef = def.effectType;
    if (ef === 'buff_hp') {
      if (!aiUnit) return null;
      aiUnit.hp += def.value;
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
      aiUnit.hp += def.value;
      aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue + healBonus);
    } else if (ef === 'cleanse_heal') {
      if (!aiUnit) return null;
      aiUnit.hp += def.value;
      if (aiUnit.atkDebuff > 0) { aiUnit.atk += aiUnit.atkDebuff; aiUnit.atkDebuff = 0; }
    } else if (ef === 'buff_both_or_heal') {
      if (aiUnit) { aiUnit.atk += def.atkValue; aiUnit.hp += def.hpValue; }
      else { aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue + healBonus); }
    } else if (ef === 'heal_player') {
      aiHp = Math.min(state.ai.maxHp, aiHp + def.value + healBonus);
    } else if (ef === 'damage_enemy') {
      if (plUnit) {
        const hit = applyDamageWithDefense(Data, plUnit, def.value, plChilled);
        if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
        const wk = def.weaken || 0;
        const drop = Math.min(plUnit.atk, wk);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - (def.faceValue || def.value));
      }
    } else if (ef === 'burn_both') {
      if (plUnit) {
        const hit = applyDamageWithDefense(Data, plUnit, def.value, plChilled);
        if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
        if (plUnit.hp <= 0) plUnit = null;
      }
      plHp = Math.max(0, plHp - def.faceValue);
    } else if (ef === 'tide_strike') {
      aiHp = Math.min(state.ai.maxHp, aiHp + def.lifeValue + healBonus);
      if (plUnit) {
        const hit = applyDamageWithDefense(Data, plUnit, def.value, plChilled);
        if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
        const drop = Math.min(plUnit.atk, def.weaken || 0);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        if (plUnit.hp <= 0) plUnit = null;
      } else {
        plHp = Math.max(0, plHp - def.faceValue);
      }
    } else if (ef === 'dmg_and_buff') {
      if (plUnit) {
        const hit = applyDamageWithDefense(Data, plUnit, def.value, plChilled);
        if (hit.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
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
    const biome = state.biome || 'classic';
    const burnBonus = biome === 'caldera' ? 1 : 0;
    const healBonus = biome === 'swamp' ? 1 : 0;
    const excessMult = (biome === 'eclipse' && state.round >= 6) ? 2 : 1;

    if (ai && pl) {
      const aiDef = Data.getCardDef(ai.lineId);
      const plDef = Data.getCardDef(pl.lineId);
      const aiSt = Data.getUnitStage(ai.lineId, ai.level);
      const plSt = Data.getUnitStage(pl.lineId, pl.level);
      const aiChilled = isChilledBy(Data, ai, pl);
      const plChilled = isChilledBy(Data, pl, ai);

      if (biome === 'shrine') {
        if (aiChilled) plHp = Math.min(state.player.maxHp, plHp + 1);
        if (plChilled) aiHp = Math.min(state.ai.maxHp, aiHp + 1);
      }

      if (!aiChilled && aiDef && aiDef.ability === 'riptide') {
        pl.atk = Math.max(0, pl.atk - aiSt.abilityVal);
        ai.hp += aiSt.abilityVal;
        if (biome === 'shrine') aiHp = Math.min(state.ai.maxHp, aiHp + 1);
      }
      if (!plChilled && plDef && plDef.ability === 'riptide') {
        ai.atk = Math.max(0, ai.atk - plSt.abilityVal);
        pl.hp += plSt.abilityVal;
        if (biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
      }

      const aiSwift = hasSwift(Data, ai, aiChilled);
      const plSwift = hasSwift(Data, pl, plChilled);
      const aiThorns = (!aiChilled && aiDef && aiDef.ability === 'thorns') ? aiSt.abilityVal : 0;
      const plThorns = (!plChilled && plDef && plDef.ability === 'thorns') ? plSt.abilityVal : 0;
      const aiCleave = (!aiChilled && aiDef && aiDef.ability === 'cleave') ? aiSt.abilityVal + burnBonus : 0;
      const plCleave = (!plChilled && plDef && plDef.ability === 'cleave') ? plSt.abilityVal + burnBonus : 0;

      const doStrike = (attacker, defender, defChilled, atkChilled, defThorns, isPlDefender) => {
        const hpB = defender.hp;
        const r = applyDamageWithDefense(Data, defender, attacker.atk, defChilled);
        if (r.evaded && biome === 'shrine') {
          if (isPlDefender) plHp = Math.min(state.player.maxHp, plHp + 1);
          else aiHp = Math.min(state.ai.maxHp, aiHp + 1);
        }
        const ex = Math.max(0, r.dealt - hpB) * excessMult;
        if (isPlDefender) plHp = Math.max(0, plHp - ex); else aiHp = Math.max(0, aiHp - ex);
        if (r.dealt > 0 && defThorns > 0) {
          const tr = applyDamageWithDefense(Data, attacker, defThorns, atkChilled);
          if (tr.evaded && biome === 'shrine') {
            if (isPlDefender) aiHp = Math.min(state.ai.maxHp, aiHp + 1);
            else plHp = Math.min(state.player.maxHp, plHp + 1);
          }
        }
      };

      const applyCleave = (defender, cleaveVal, defChilled, isPlDefender) => {
        if (cleaveVal <= 0) return;
        if (defender.hp > 0) {
          const hpB = defender.hp;
          const cr = applyDamageWithDefense(Data, defender, cleaveVal, defChilled);
          if (cr.evaded && biome === 'shrine') {
            if (isPlDefender) plHp = Math.min(state.player.maxHp, plHp + 1);
            else aiHp = Math.min(state.ai.maxHp, aiHp + 1);
          }
          const ex = Math.max(0, cr.dealt - hpB) * excessMult;
          if (isPlDefender) plHp = Math.max(0, plHp - ex); else aiHp = Math.max(0, aiHp - ex);
        } else {
          if (isPlDefender) plHp = Math.max(0, plHp - cleaveVal); else aiHp = Math.max(0, aiHp - cleaveVal);
        }
      };

      if (aiSwift && !plSwift) {
        doStrike(ai, pl, plChilled, aiChilled, plThorns, true);
        if (ai.hp > 0) applyCleave(pl, aiCleave, plChilled, true);
        if (!aiChilled && aiDef && aiDef.ability === 'crush') plHp = Math.max(0, plHp - (aiSt.abilityVal + burnBonus));
        if (pl.hp > 0 && ai.hp > 0) {
          doStrike(pl, ai, aiChilled, plChilled, aiThorns, false);
          if (pl.hp > 0) applyCleave(ai, plCleave, aiChilled, false);
          if (!plChilled && plDef && plDef.ability === 'crush') aiHp = Math.max(0, aiHp - (plSt.abilityVal + burnBonus));
        }
      } else if (plSwift && !aiSwift) {
        doStrike(pl, ai, aiChilled, plChilled, aiThorns, false);
        if (pl.hp > 0) applyCleave(ai, plCleave, aiChilled, false);
        if (!plChilled && plDef && plDef.ability === 'crush') aiHp = Math.max(0, aiHp - (plSt.abilityVal + burnBonus));
        if (ai.hp > 0 && pl.hp > 0) {
          doStrike(ai, pl, plChilled, aiChilled, plThorns, true);
          if (ai.hp > 0) applyCleave(pl, aiCleave, plChilled, true);
          if (!aiChilled && aiDef && aiDef.ability === 'crush') plHp = Math.max(0, plHp - (aiSt.abilityVal + burnBonus));
        }
      } else {
        const plHpB = pl.hp; const aiHpB = ai.hp;
        const r1 = applyDamageWithDefense(Data, pl, ai.atk, plChilled);
        const r2 = applyDamageWithDefense(Data, ai, pl.atk, aiChilled);
        if (r1.evaded && biome === 'shrine') plHp = Math.min(state.player.maxHp, plHp + 1);
        if (r2.evaded && biome === 'shrine') aiHp = Math.min(state.ai.maxHp, aiHp + 1);
        plHp = Math.max(0, plHp - Math.max(0, r1.dealt - plHpB) * excessMult);
        aiHp = Math.max(0, aiHp - Math.max(0, r2.dealt - aiHpB) * excessMult);
        if (r1.dealt > 0 && plThorns > 0) applyDamageWithDefense(Data, ai, plThorns, aiChilled);
        if (r2.dealt > 0 && aiThorns > 0) applyDamageWithDefense(Data, pl, aiThorns, plChilled);
        applyCleave(pl, aiCleave, plChilled, true);
        applyCleave(ai, plCleave, aiChilled, false);
        if (!aiChilled && aiDef && aiDef.ability === 'crush') plHp = Math.max(0, plHp - (aiSt.abilityVal + burnBonus));
        if (!plChilled && plDef && plDef.ability === 'crush') aiHp = Math.max(0, aiHp - (plSt.abilityVal + burnBonus));
      }

      if (ai.hp > 0 && !aiChilled && aiDef && aiDef.ability === 'mend') aiHp = Math.min(state.ai.maxHp, aiHp + aiSt.abilityVal + healBonus);
      if (pl.hp > 0 && !plChilled && plDef && plDef.ability === 'mend') plHp = Math.min(state.player.maxHp, plHp + plSt.abilityVal + healBonus);
    } else if (ai && !pl) {
      plHp = Math.max(0, plHp - ai.atk);
      const aiDef = Data.getCardDef(ai.lineId);
      if (aiDef && aiDef.ability === 'cleave') plHp = Math.max(0, plHp - (Data.getUnitStage(ai.lineId, ai.level).abilityVal + burnBonus));
      if (aiDef && aiDef.ability === 'mend') aiHp = Math.min(state.ai.maxHp, aiHp + Data.getUnitStage(ai.lineId, ai.level).abilityVal + healBonus);
    } else if (pl && !ai) {
      aiHp = Math.max(0, aiHp - pl.atk);
      const plDef = Data.getCardDef(pl.lineId);
      if (plDef && plDef.ability === 'cleave') aiHp = Math.max(0, aiHp - (Data.getUnitStage(pl.lineId, pl.level).abilityVal + burnBonus));
      if (plDef && plDef.ability === 'mend') plHp = Math.min(state.player.maxHp, plHp + Data.getUnitStage(pl.lineId, pl.level).abilityVal + healBonus);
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
      const aiChilled = isChilledBy(Data, ai, pl);
      const growVal = (!aiChilled && aiDef && aiDef.ability === 'grow') ? aiSt.abilityVal * Math.min(3, roundsLeft - 1) * 2.2 : 0;
      const mendVal = (!aiChilled && aiDef && aiDef.ability === 'mend') ? aiSt.abilityVal * 4.5 : 0;
      const swiftBonus = hasSwift(Data, ai, aiChilled) ? 5 : 0;
      const evadeBonus = (!aiChilled && ai.evadeReady) ? 6.5 : 0;
      const thornsBonus = (!aiChilled && aiDef && aiDef.ability === 'thorns') ? aiSt.abilityVal * 2.5 : 0;
      const cleaveBonus = (!aiChilled && aiDef && aiDef.ability === 'cleave') ? aiSt.abilityVal * 2.4 : 0;
      const chillBonus = (aiDef && aiDef.ability === 'chill' && pl) ? 5.5 : 0;
      score += ai.atk * 3.6 + ai.hp * 3.2 + ai.level * 5.0 + growVal + mendVal + swiftBonus + evadeBonus + thornsBonus + cleaveBonus + chillBonus;
      if (state.ai.hand.filter((id) => id === ai.lineId).length >= 2 && ai.level < 3) score += 8;
    } else {
      score -= 22;
    }

    if (pl && pl.hp > 0) {
      const plDef = Data.getCardDef(pl.lineId);
      const plSt = Data.getUnitStage(pl.lineId, pl.level);
      const plChilled = isChilledBy(Data, pl, ai);
      const threat = (!plChilled && plDef && plDef.ability === 'grow') ? plSt.abilityVal * 3.5 : 0;
      const plMend = (!plChilled && plDef && plDef.ability === 'mend') ? plSt.abilityVal * 4.0 : 0;
      const plSwiftBonus = hasSwift(Data, pl, plChilled) ? 4.5 : 0;
      const plThorns = (!plChilled && plDef && plDef.ability === 'thorns') ? plSt.abilityVal * 2.2 : 0;
      const plCleave = (!plChilled && plDef && plDef.ability === 'cleave') ? plSt.abilityVal * 2.2 : 0;
      const plEvade = (!plChilled && pl.evadeReady) ? 5 : 0;
      score -= (pl.atk * 3.8 + pl.hp * 3.0 + pl.level * 4.5 + threat + plMend + plSwiftBonus + plThorns + plCleave + plEvade);
    } else {
      score += 24;
    }

    if (sim.replacedOld && sim.oldUnit) score -= sim.oldUnit.level * 4.5;
    if (def.type === 'spell' && (def.effectType === 'heal_player') && state.ai.hp >= state.ai.maxHp - 1) score -= 40;
    if (def.type === 'spell' && (def.effectType === 'damage_enemy') && !state.player.unit && plHp > 8) score -= 14;
    return score;
  }

  function chooseCardIndex(state, difficulty) {
    const hand = state.ai.hand;
    if (!hand.length) return -1;
    const diff = difficulty || (global.DDPrefs && global.DDPrefs.get().aiDifficulty) || 'normal';
    const noise = diff === 'easy' ? 14 : diff === 'hard' ? 0.5 : 2.5;
    let bestIndex = -1;
    let bestScore = -Infinity;
    hand.forEach((cardId, idx) => {
      const sim = simulatePlay(state, cardId);
      if (!sim) return;
      const score = evaluateOutcome(sim, state, cardId) + Math.random() * noise;
      if (score > bestScore) { bestScore = score; bestIndex = idx; }
    });
    return bestIndex >= 0 ? bestIndex : 0;
  }

  global.DDAI = { chooseCardIndex, simulatePlay, evaluateOutcome };
})(window);
