/* Dinosaurs & Dragons — Cards, Evolution Lines, Unit Abilities, Spells & 4 Starter Decks */
(function (global) {
  'use strict';

  const STARTING_HP = 22;
  const MAX_ROUNDS = 8; // Defensive decks win by having higher HP when Round 8 ends!
  const HAND_SIZE = 3;
  const EVO_HEAL = 2;
  const OVERCHARGE_ATK = 2;
  const OVERCHARGE_HP = 2;
  const RESOLVE_STEP_HP = 8; // Every 8 missing HP grants +1/+1 to freshly summoned units (max +3/+3)
  const MAX_RESOLVE_BONUS = 3;

  const FACTIONS = {
    dragons: {
      id: 'dragons',
      name: 'Dragons',
      title: 'Crimson Brood',
      accent: '#ff4229',
      primary: '#cf1920',
      dark: '#4a0810',
      gold: '#ffb929'
    },
    dinos: {
      id: 'dinos',
      name: 'Dinosaurs',
      title: 'Emerald Herd',
      accent: '#2ce060',
      primary: '#158f43',
      dark: '#073619',
      gold: '#e8d84a'
    }
  };

  /* Ability metadata for crisp badges & UI descriptions */
  const ABILITIES = {
    scorch: {
      key: 'scorch',
      label: (v) => `Scorch ${v}`,
      desc: (v) => `On play/evolve: deal ${v} DMG to enemy unit.`
    },
    crush: {
      key: 'crush',
      label: (v) => `Crush ${v}`,
      desc: (v) => `During combat vs a unit: deal ${v} bonus DMG to rival.`
    },
    armor: {
      key: 'armor',
      label: (v) => `Armor ${v}`,
      desc: (v) => `Takes ${v} less damage from hits (min 1).`
    },
    mend: {
      key: 'mend',
      label: (v) => `Mend ${v}`,
      desc: (v) => `Survives clash: heals your HP by +${v}.`
    },
    stoke: {
      key: 'stoke',
      label: (v) => `Stoke +${v}`,
      desc: (v) => `End of round in play: gains +${v} ATK.`
    },
    grow: {
      key: 'grow',
      label: (v) => `Grow +${v}`,
      desc: (v) => `End of round in play: gains +${v} ATK.`
    }
  };

  /* 6 Complete 3-Stage Evolution Lines (3 Dragons, 3 Dinosaurs) */
  const UNIT_LINES = {
    /* ==================== DRAGONS (RED) ==================== */
    pyrelord: {
      id: 'pyrelord',
      faction: 'dragons',
      type: 'unit',
      origin: 'European',
      archetype: 'Aggro',
      ability: 'scorch',
      stages: [
        { level: 1, name: 'Ash Wyrm', atk: 4, hp: 5, abilityVal: 1, art: 'assets/dragons/euro_1.jpg' },
        { level: 2, name: 'Cinder Drake', atk: 6, hp: 7, abilityVal: 2, art: 'assets/dragons/euro_2.jpg' },
        { level: 3, name: 'Ignis Sovereign', atk: 9, hp: 9, abilityVal: 3, art: 'assets/dragons/euro_3.jpg' }
      ]
    },
    imperial_lung: {
      id: 'imperial_lung',
      faction: 'dragons',
      type: 'unit',
      origin: 'Chinese',
      archetype: 'Defender',
      ability: 'mend',
      stages: [
        { level: 1, name: 'Vermilion Loong', atk: 2, hp: 6, abilityVal: 1, art: 'assets/dragons/chinese_1.jpg' },
        { level: 2, name: 'Scarlet Tianlong', atk: 4, hp: 8, abilityVal: 1, art: 'assets/dragons/chinese_2.jpg' },
        { level: 3, name: 'Sunburst Shenlong', atk: 6, hp: 10, abilityVal: 2, art: 'assets/dragons/chinese_3.jpg' }
      ]
    },
    magma_wyrm: {
      id: 'magma_wyrm',
      faction: 'dragons',
      type: 'unit',
      origin: 'Lava Serpent',
      archetype: 'Scaling',
      ability: 'stoke',
      stages: [
        { level: 1, name: 'Ember Larva', atk: 0, hp: 6, abilityVal: 2, art: 'assets/dragons/lava_1.jpg' },
        { level: 2, name: 'Magma Coil', atk: 2, hp: 8, abilityVal: 3, art: 'assets/dragons/lava_2.jpg' },
        { level: 3, name: 'Solar Leviathan', atk: 4, hp: 10, abilityVal: 3, art: 'assets/dragons/lava_3.jpg' }
      ]
    },

    /* ==================== DINOSAURS (GREEN) ==================== */
    apex_rex: {
      id: 'apex_rex',
      faction: 'dinos',
      type: 'unit',
      origin: 'T-Rex',
      archetype: 'Aggro',
      ability: 'crush',
      stages: [
        { level: 1, name: 'Mossy Hatchling', atk: 4, hp: 5, abilityVal: 2, art: 'assets/dinos/trex_1.jpg' },
        { level: 2, name: 'Emerald Stalker', atk: 6, hp: 7, abilityVal: 2, art: 'assets/dinos/trex_2.jpg' },
        { level: 3, name: 'Goliath T-Rex', atk: 9, hp: 9, abilityVal: 3, art: 'assets/dinos/trex_3.jpg' }
      ]
    },
    horned_bastion: {
      id: 'horned_bastion',
      faction: 'dinos',
      type: 'unit',
      origin: 'Triceratops',
      archetype: 'Defender',
      ability: 'armor',
      stages: [
        { level: 1, name: 'Sprout Trike', atk: 3, hp: 7, abilityVal: 1, art: 'assets/dinos/trike_1.jpg' },
        { level: 2, name: 'Briar Ceratops', atk: 5, hp: 10, abilityVal: 1, art: 'assets/dinos/trike_2.jpg' },
        { level: 3, name: 'Titan Triceratops', atk: 7, hp: 12, abilityVal: 2, art: 'assets/dinos/trike_3.jpg' }
      ]
    },
    thorn_ankylo: {
      id: 'thorn_ankylo',
      faction: 'dinos',
      type: 'unit',
      origin: 'Ankylosaurus',
      archetype: 'Scaling',
      ability: 'grow',
      stages: [
        { level: 1, name: 'Pebble Ankylo', atk: 0, hp: 6, abilityVal: 2, art: 'assets/dinos/ankylo_1.jpg' },
        { level: 2, name: 'Moss Shell', atk: 2, hp: 8, abilityVal: 3, art: 'assets/dinos/ankylo_2.jpg' },
        { level: 3, name: 'Citadel Ankylo', atk: 4, hp: 10, abilityVal: 3, art: 'assets/dinos/ankylo_3.jpg' }
      ]
    }
  };

  /* 10 Distinct Action/Icon Spells (5 Dragons, 5 Dinosaurs — NO creatures pictured!) */
  const SPELLS = {
    /* ==================== DRAGON SPELLS (RED) ==================== */
    magma_scales: {
      id: 'magma_scales',
      faction: 'dragons',
      type: 'spell',
      name: 'Magma Scales',
      effectType: 'buff_hp',
      value: 3,
      shortEffect: '+3 HP',
      desc: 'Give your active unit +3 Health.',
      target: 'ally_unit',
      svgArt: 'magma_scales'
    },
    ryus_fury: {
      id: 'ryus_fury',
      faction: 'dragons',
      type: 'spell',
      name: 'Crimson Fury',
      effectType: 'buff_atk',
      value: 3,
      shortEffect: '+3 ATK',
      desc: 'Give your active unit +3 Power.',
      target: 'ally_unit',
      svgArt: 'crimson_fury'
    },
    volcanic_breath: {
      id: 'volcanic_breath',
      faction: 'dragons',
      type: 'spell',
      name: 'Volcanic Breath',
      effectType: 'damage_enemy',
      value: 4,
      weaken: 1,
      faceValue: 3,
      shortEffect: '4 DMG / -1 ATK',
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 3 to rival).',
      target: 'enemy_or_player',
      svgArt: 'volcanic_breath'
    },
    phoenix_tonic: {
      id: 'phoenix_tonic',
      faction: 'dragons',
      type: 'spell',
      name: 'Phoenix Tonic',
      effectType: 'heal_player',
      value: 3,
      shortEffect: '+3 LIFE',
      desc: 'Restore +3 HP to your player (works anytime).',
      target: 'self_player',
      svgArt: 'phoenix_tonic'
    },
    searing_roar: {
      id: 'searing_roar',
      faction: 'dragons',
      type: 'spell',
      name: 'Heat Wave',
      effectType: 'damage_enemy',
      value: 2,
      weaken: 2,
      faceValue: 2,
      shortEffect: '2 DMG / -2 ATK',
      desc: 'Enemy unit: 2 DMG & -2 ATK (or 2 to rival).',
      target: 'enemy_or_player',
      svgArt: 'heat_wave'
    },

    /* ==================== DINO SPELLS (GREEN) ==================== */
    primeval_bark: {
      id: 'primeval_bark',
      faction: 'dinos',
      type: 'spell',
      name: 'Primeval Bark',
      effectType: 'buff_hp',
      value: 3,
      shortEffect: '+3 HP',
      desc: 'Give your active unit +3 Health.',
      target: 'ally_unit',
      svgArt: 'primeval_bark'
    },
    raptors_fury: {
      id: 'raptors_fury',
      faction: 'dinos',
      type: 'spell',
      name: 'Primal Fury',
      effectType: 'buff_atk',
      value: 3,
      shortEffect: '+3 ATK',
      desc: 'Give your active unit +3 Power.',
      target: 'ally_unit',
      svgArt: 'primal_fury'
    },
    earthshaker_stomp: {
      id: 'earthshaker_stomp',
      faction: 'dinos',
      type: 'spell',
      name: 'Earthshaker',
      effectType: 'damage_enemy',
      value: 4,
      weaken: 1,
      faceValue: 3,
      shortEffect: '4 DMG / -1 ATK',
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 3 to rival).',
      target: 'enemy_or_player',
      svgArt: 'earthshaker_stomp'
    },
    amber_nectar: {
      id: 'amber_nectar',
      faction: 'dinos',
      type: 'spell',
      name: 'Amber Nectar',
      effectType: 'heal_player',
      value: 5,
      shortEffect: '+5 LIFE',
      desc: 'Restore +5 HP to your player (works anytime).',
      target: 'self_player',
      svgArt: 'amber_nectar'
    },
    tangle_vines: {
      id: 'tangle_vines',
      faction: 'dinos',
      type: 'spell',
      name: 'Tangle Vines',
      effectType: 'damage_enemy',
      value: 2,
      weaken: 2,
      faceValue: 2,
      shortEffect: '2 DMG / -2 ATK',
      desc: 'Enemy unit: 2 DMG & -2 ATK (or 2 to rival).',
      target: 'enemy_or_player',
      svgArt: 'tangle_vines'
    }
  };

  /* 4 Distinct Starter Decks (2 Dragons, 2 Dinosaurs — 14 cards each) */
  const DECKS = {
    dragons_aggro: {
      id: 'dragons_aggro',
      faction: 'dragons',
      name: 'Inferno Blitz',
      style: 'Aggro',
      tagline: 'Scorch on entry • Burn fast',
      coverArt: 'assets/dragons/euro_3.jpg',
      cards: [
        'pyrelord', 'pyrelord', 'pyrelord', 'pyrelord',
        'magma_wyrm', 'magma_wyrm', 'magma_wyrm', 'magma_wyrm',
        'ryus_fury', 'ryus_fury',
        'volcanic_breath', 'volcanic_breath',
        'magma_scales', 'magma_scales'
      ]
    },
    dragons_defense: {
      id: 'dragons_defense',
      faction: 'dragons',
      name: 'Imperial Citadel',
      style: 'Defense',
      tagline: 'Mend HP • Weaken • Outlast',
      coverArt: 'assets/dragons/chinese_3.jpg',
      cards: [
        'imperial_lung', 'imperial_lung', 'imperial_lung', 'imperial_lung',
        'pyrelord', 'pyrelord', 'pyrelord', 'pyrelord',
        'phoenix_tonic', 'phoenix_tonic',
        'searing_roar', 'searing_roar',
        'magma_scales', 'magma_scales'
      ]
    },
    dinos_aggro: {
      id: 'dinos_aggro',
      faction: 'dinos',
      name: 'Jungle Fang',
      style: 'Aggro',
      tagline: 'Crush bonus DMG • Ramp ATK',
      coverArt: 'assets/dinos/trex_3.jpg',
      cards: [
        'apex_rex', 'apex_rex', 'apex_rex', 'apex_rex',
        'thorn_ankylo', 'thorn_ankylo', 'thorn_ankylo', 'thorn_ankylo',
        'raptors_fury', 'raptors_fury',
        'earthshaker_stomp', 'earthshaker_stomp',
        'primeval_bark', 'primeval_bark'
      ]
    },
    dinos_defense: {
      id: 'dinos_defense',
      faction: 'dinos',
      name: 'Iron Bastion',
      style: 'Defense',
      tagline: 'Armor • Grow • Heal to R8',
      coverArt: 'assets/dinos/trike_3.jpg',
      cards: [
        'horned_bastion', 'horned_bastion', 'horned_bastion', 'horned_bastion',
        'thorn_ankylo', 'thorn_ankylo', 'thorn_ankylo', 'thorn_ankylo',
        'amber_nectar', 'amber_nectar',
        'tangle_vines', 'tangle_vines',
        'primeval_bark', 'primeval_bark'
      ]
    }
  };

  function getResolveBonus(fighter) {
    if (!fighter) return 0;
    const missing = Math.max(0, fighter.maxHp - fighter.hp);
    return Math.min(MAX_RESOLVE_BONUS, Math.floor(missing / RESOLVE_STEP_HP));
  }

  function getCardDef(cardId) {
    return UNIT_LINES[cardId] || SPELLS[cardId] || null;
  }

  function getUnitStage(lineId, level) {
    const line = UNIT_LINES[lineId];
    if (!line) return null;
    const clamped = Math.max(1, Math.min(3, level));
    return line.stages[clamped - 1];
  }

  function getUnitAbilityLabel(lineId, level) {
    const line = UNIT_LINES[lineId];
    if (!line || !line.ability) return '';
    const stage = getUnitStage(lineId, level);
    const meta = ABILITIES[line.ability];
    return meta ? meta.label(stage.abilityVal) : '';
  }

  function getUnitAbilityDesc(lineId, level) {
    const line = UNIT_LINES[lineId];
    if (!line || !line.ability) return '';
    const stage = getUnitStage(lineId, level);
    const meta = ABILITIES[line.ability];
    return meta ? meta.desc(stage.abilityVal) : '';
  }

  function getDeck(deckId) {
    return DECKS[deckId] || null;
  }

  function getDecksByFaction(faction) {
    return Object.values(DECKS).filter((d) => d.faction === faction);
  }

  function getDeckUniqueUnits(deckId) {
    const deck = DECKS[deckId];
    if (!deck) return [];
    const seen = new Set();
    const out = [];
    deck.cards.forEach((id) => {
      const def = UNIT_LINES[id];
      if (def && !seen.has(id)) {
        seen.add(id);
        out.push(def);
      }
    });
    return out;
  }

  function getDeckUniqueSpells(deckId) {
    const deck = DECKS[deckId];
    if (!deck) return [];
    const seen = new Set();
    const out = [];
    deck.cards.forEach((id) => {
      const def = SPELLS[id];
      if (def && !seen.has(id)) {
        seen.add(id);
        out.push(def);
      }
    });
    return out;
  }

  global.DDData = {
    STARTING_HP,
    MAX_ROUNDS,
    HAND_SIZE,
    EVO_HEAL,
    OVERCHARGE_ATK,
    OVERCHARGE_HP,
    RESOLVE_STEP_HP,
    MAX_RESOLVE_BONUS,
    FACTIONS,
    ABILITIES,
    UNIT_LINES,
    SPELLS,
    DECKS,
    getResolveBonus,
    getCardDef,
    getUnitStage,
    getUnitAbilityLabel,
    getUnitAbilityDesc,
    getDeck,
    getDecksByFaction,
    getDeckUniqueUnits,
    getDeckUniqueSpells
  };
})(window);
