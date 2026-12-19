/* Dinosaurs & Dragons — Card, Evolution Line, Spell, and Deck Data */
(function (global) {
  'use strict';

  const STARTING_HP = 30;
  const HAND_SIZE = 3;
  const OVERCHARGE_ATK = 1;
  const OVERCHARGE_HP = 2;
  const RESOLVE_STEP_HP = 8; // Every 8 missing HP grants +1/+1 to freshly summoned units (max +3/+3)
  const MAX_RESOLVE_BONUS = 3;

  const FACTIONS = {
    dragons: {
      id: 'dragons',
      name: 'Dragons',
      title: 'Crimson Brood',
      tagline: 'Infernal Wyrms & Sky Emperors',
      accent: '#ff4229',
      primary: '#cf1920',
      dark: '#4a0810',
      gold: '#ffb929',
      deckName: 'Ember Starter Deck',
      spellBurstLabel: 'Inferno',
      unitOriginBadge: 'DRAGON'
    },
    dinos: {
      id: 'dinos',
      name: 'Dinosaurs',
      title: 'Emerald Herd',
      tagline: 'Primeval Titans & Horned Guardians',
      accent: '#2ce060',
      primary: '#158f43',
      dark: '#073619',
      gold: '#e8d84a',
      deckName: 'Canopy Starter Deck',
      spellBurstLabel: 'Primal',
      unitOriginBadge: 'DINO'
    }
  };

  /* Tighter, fair evolution curves — evolving adds stat delta (wounds persist!) */
  const UNIT_LINES = {
    /* ==================== DRAGONS (RED) ==================== */
    pyrelord: {
      id: 'pyrelord',
      faction: 'dragons',
      type: 'unit',
      origin: 'European',
      archetype: 'Striker',
      stages: [
        {
          level: 1,
          name: 'Ash Wyrm',
          atk: 4,
          hp: 5,
          art: 'assets/dragons/euro_1.jpg',
          flavor: 'A coiled spark born among basalt coals.'
        },
        {
          level: 2,
          name: 'Cinder Drake',
          atk: 6,
          hp: 7,
          art: 'assets/dragons/euro_2.jpg',
          flavor: 'Wings forged in smoke, breath lined with flame.'
        },
        {
          level: 3,
          name: 'Ignis Sovereign',
          atk: 9,
          hp: 9,
          art: 'assets/dragons/euro_3.jpg',
          flavor: 'Lord of the red caldera, crown of living magma.'
        }
      ]
    },
    imperial_lung: {
      id: 'imperial_lung',
      faction: 'dragons',
      type: 'unit',
      origin: 'Chinese',
      archetype: 'Guardian',
      stages: [
        {
          level: 1,
          name: 'Vermilion Loong',
          atk: 2,
          hp: 7,
          art: 'assets/dragons/chinese_1.jpg',
          flavor: 'A curious ribbon of scarlet cloud and gold.'
        },
        {
          level: 2,
          name: 'Scarlet Tianlong',
          atk: 4,
          hp: 10,
          art: 'assets/dragons/chinese_2.jpg',
          flavor: 'Keeper of crimson lanterns and blazing pearls.'
        },
        {
          level: 3,
          name: 'Sunburst Shenlong',
          atk: 6,
          hp: 13,
          art: 'assets/dragons/chinese_3.jpg',
          flavor: 'Emperor of the dawn storm, unbreakable in ruby mail.'
        }
      ]
    },

    /* ==================== DINOSAURS (GREEN) ==================== */
    apex_rex: {
      id: 'apex_rex',
      faction: 'dinos',
      type: 'unit',
      origin: 'T-Rex',
      archetype: 'Striker',
      stages: [
        {
          level: 1,
          name: 'Mossy Hatchling',
          atk: 4,
          hp: 5,
          art: 'assets/dinos/trex_1.jpg',
          flavor: 'Tiny jaws, fierce stare, unstoppable appetite.'
        },
        {
          level: 2,
          name: 'Emerald Stalker',
          atk: 6,
          hp: 7,
          art: 'assets/dinos/trex_2.jpg',
          flavor: 'Prowls the fern canopy like a living green blade.'
        },
        {
          level: 3,
          name: 'Goliath T-Rex',
          atk: 9,
          hp: 9,
          art: 'assets/dinos/trex_3.jpg',
          flavor: 'Its roar shakes boulders from the primeval cliffs.'
        }
      ]
    },
    horned_bastion: {
      id: 'horned_bastion',
      faction: 'dinos',
      type: 'unit',
      origin: 'Triceratops',
      archetype: 'Guardian',
      stages: [
        {
          level: 1,
          name: 'Sprout Trike',
          atk: 2,
          hp: 7,
          art: 'assets/dinos/trike_1.jpg',
          flavor: 'Stubby horn buds, rock-solid determination.'
        },
        {
          level: 2,
          name: 'Briar Ceratops',
          atk: 4,
          hp: 10,
          art: 'assets/dinos/trike_2.jpg',
          flavor: 'Moss-woven frill built to shrug off roaring flame.'
        },
        {
          level: 3,
          name: 'Titan Triceratops',
          atk: 6,
          hp: 13,
          art: 'assets/dinos/trike_3.jpg',
          flavor: 'An emerald fortress crowned with ivory lances.'
        }
      ]
    }
  };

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
      art: null,
      svgArt: 'magma_scales',
      flavor: 'Molten crust hardens softer hide into ruby plate.'
    },
    ryus_fury: {
      id: 'ryus_fury',
      faction: 'dragons',
      type: 'spell',
      name: "Ryu's Fury",
      effectType: 'buff_atk',
      value: 2,
      shortEffect: '+2 ATK',
      desc: 'Give your active unit +2 Power.',
      target: 'ally_unit',
      art: 'assets/dragons/japanese_2.jpg',
      svgArt: null,
      flavor: 'Channel the storm-riding Japanese Ryu to ignite your strike.'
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
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 3 DMG to rival).',
      target: 'enemy_or_player',
      art: null,
      svgArt: 'volcanic_breath',
      flavor: 'Scorching ash weakens even the mightiest titan.'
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
      art: null,
      svgArt: 'primeval_bark',
      flavor: 'Ancient roots weave armor beneath every scale.'
    },
    raptors_fury: {
      id: 'raptors_fury',
      faction: 'dinos',
      type: 'spell',
      name: "Raptor's Fury",
      effectType: 'buff_atk',
      value: 2,
      shortEffect: '+2 ATK',
      desc: 'Give your active unit +2 Power.',
      target: 'ally_unit',
      art: 'assets/dinos/raptor_1.jpg',
      svgArt: null,
      flavor: 'A pack hunter’s ferocity sharpens every tooth and claw.'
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
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 3 DMG to rival).',
      target: 'enemy_or_player',
      art: null,
      svgArt: 'earthshaker_stomp',
      flavor: 'The shockwave rattles fangs and breaks enemy momentum.'
    }
  };

  /* 14-card starter decks: 4 copies of each 3-stage evolution line + 2 copies of each spell */
  const STARTING_DECKS = {
    dragons: [
      'pyrelord', 'pyrelord', 'pyrelord', 'pyrelord',
      'imperial_lung', 'imperial_lung', 'imperial_lung', 'imperial_lung',
      'magma_scales', 'magma_scales',
      'ryus_fury', 'ryus_fury',
      'volcanic_breath', 'volcanic_breath'
    ],
    dinos: [
      'apex_rex', 'apex_rex', 'apex_rex', 'apex_rex',
      'horned_bastion', 'horned_bastion', 'horned_bastion', 'horned_bastion',
      'primeval_bark', 'primeval_bark',
      'raptors_fury', 'raptors_fury',
      'earthshaker_stomp', 'earthshaker_stomp'
    ]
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

  function getFactionLines(faction) {
    return Object.values(UNIT_LINES).filter((l) => l.faction === faction);
  }

  function getFactionSpells(faction) {
    return Object.values(SPELLS).filter((s) => s.faction === faction);
  }

  global.DDData = {
    STARTING_HP,
    HAND_SIZE,
    OVERCHARGE_ATK,
    OVERCHARGE_HP,
    RESOLVE_STEP_HP,
    MAX_RESOLVE_BONUS,
    FACTIONS,
    UNIT_LINES,
    SPELLS,
    STARTING_DECKS,
    getResolveBonus,
    getCardDef,
    getUnitStage,
    getFactionLines,
    getFactionSpells
  };
})(window);
