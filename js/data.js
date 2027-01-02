/* Dinosaurs & Dragons — 8 Deep 20-Card Starter Decks, 12 Evolution Lines, 20 Action Spells */
(function (global) {
  'use strict';

  const STARTING_HP = 18;
  const MAX_ROUNDS = 9; // Snappy 9-round clock with uncapped unit HP & tighter 18-HP comeback pacing!
  const HAND_SIZE = 3;
  const EVO_HEAL = 1;
  const OVERCHARGE_ATK = 2;
  const OVERCHARGE_HP = 1;
  const APEX_BURST_DINO_ATK = 0;
  const APEX_BURST_DRG_UNIT_DMG = 2;
  const APEX_BURST_DRG_FACE_DMG = 2;
  const RESOLVE_STEP_HP = 5;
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
      desc: (v) => `Survives round: heals your HP by +${v}.`
    },
    grow: {
      key: 'grow',
      label: (v) => `Grow +${v}`,
      desc: (v) => `End of round in play: gains +${v} ATK.`
    },
    swift: {
      key: 'swift',
      label: () => 'Swift',
      desc: () => 'Strikes FIRST in combat! Kills before enemy hits back.'
    },
    riptide: {
      key: 'riptide',
      label: (v) => `Riptide ${v}`,
      desc: (v) => `On clash vs unit: weakens enemy -${v} ATK & gains +${v} HP (no cap).`
    },
    evade: {
      key: 'evade',
      label: () => 'Evade',
      desc: () => 'Dodges the 1st hit after summon or evolve (0 DMG).'
    },
    thorns: {
      key: 'thorns',
      label: (v) => `Thorns ${v}`,
      desc: (v) => `When struck by a unit in combat, reflects ${v} DMG back.`
    },
    chill: {
      key: 'chill',
      label: () => 'Chill',
      desc: () => 'While in play, cancels opposing unit\'s printed ability.'
    },
    cleave: {
      key: 'cleave',
      label: (v) => `Double Bite ${v}`,
      desc: (v) => `In combat, strikes a 2nd time for ${v} extra DMG (excess hits rival).`
    }
  };

  /* 12 Complete 3-Stage Evolution Lines (6 Dragons, 6 Dinosaurs)
   * Every stage accepts optional `altArt` so alternate foil artwork can drop in cleanly later. */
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
        { level: 1, name: 'Ash Wyrm', atk: 4, hp: 6, abilityVal: 1, art: 'assets/dragons/euro_1.jpg' },
        { level: 2, name: 'Cinder Drake', atk: 6, hp: 8, abilityVal: 2, art: 'assets/dragons/euro_2.jpg' },
        { level: 3, name: 'Ignis Sovereign', atk: 9, hp: 10, abilityVal: 3, art: 'assets/dragons/euro_3.jpg' }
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
        { level: 1, name: 'Vermilion Loong', atk: 2, hp: 7, abilityVal: 1, art: 'assets/dragons/chinese_1.jpg' },
        { level: 2, name: 'Scarlet Tianlong', atk: 4, hp: 9, abilityVal: 1, art: 'assets/dragons/chinese_2.jpg' },
        { level: 3, name: 'Sunburst Shenlong', atk: 6, hp: 11, abilityVal: 2, art: 'assets/dragons/chinese_3.jpg' }
      ]
    },
    magma_wyrm: {
      id: 'magma_wyrm',
      faction: 'dragons',
      type: 'unit',
      origin: 'Lava Serpent',
      archetype: 'Scaling',
      ability: 'grow',
      stages: [
        { level: 1, name: 'Ember Larva', atk: 0, hp: 6, abilityVal: 2, art: 'assets/dragons/lava_1.jpg' },
        { level: 2, name: 'Magma Coil', atk: 2, hp: 8, abilityVal: 3, art: 'assets/dragons/lava_2.jpg' },
        { level: 3, name: 'Solar Leviathan', atk: 4, hp: 10, abilityVal: 3, art: 'assets/dragons/lava_3.jpg' }
      ]
    },
    ryujin: {
      id: 'ryujin',
      faction: 'dragons',
      type: 'unit',
      origin: 'Ryujin',
      archetype: 'Tidal',
      ability: 'riptide',
      stages: [
        { level: 1, name: 'Coral Ryu', atk: 2, hp: 5, abilityVal: 1, art: 'assets/dragons/ryujin_1.jpg' },
        { level: 2, name: 'Crimson Ryu', atk: 4, hp: 6, abilityVal: 1, art: 'assets/dragons/japanese_2.jpg' },
        { level: 3, name: 'Emperor Ryujin', atk: 6, hp: 8, abilityVal: 2, art: 'assets/dragons/ryujin_3.jpg' }
      ]
    },
    frost_wyrm: {
      id: 'frost_wyrm',
      faction: 'dragons',
      type: 'unit',
      origin: 'Ashfrost',
      archetype: 'Disruptor',
      ability: 'chill',
      stages: [
        { level: 1, name: 'Pale-Cinder Wyrm', atk: 3, hp: 5, abilityVal: 1, art: 'assets/dragons/frost_1.svg', altArt: null },
        { level: 2, name: 'Ashfrost Drake', atk: 4, hp: 6, abilityVal: 1, art: 'assets/dragons/frost_2.svg', altArt: null },
        { level: 3, name: 'Glacier-Pyre Lord', atk: 5, hp: 9, abilityVal: 1, art: 'assets/dragons/frost_3.svg', altArt: null }
      ]
    },
    twin_hydra: {
      id: 'twin_hydra',
      faction: 'dragons',
      type: 'unit',
      origin: 'Hydra',
      archetype: 'Relentless',
      ability: 'cleave',
      stages: [
        { level: 1, name: 'Two-Fang Wyvern', atk: 3, hp: 5, abilityVal: 1, art: 'assets/dragons/hydra_1.svg', altArt: null },
        { level: 2, name: 'Twin-Maw Drake', atk: 4, hp: 6, abilityVal: 2, art: 'assets/dragons/hydra_2.svg', altArt: null },
        { level: 3, name: 'Ember Hydra', atk: 6, hp: 8, abilityVal: 2, art: 'assets/dragons/hydra_3.svg', altArt: null }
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
        { level: 1, name: 'Mossy Hatchling', atk: 4, hp: 6, abilityVal: 1, art: 'assets/dinos/trex_1.jpg' },
        { level: 2, name: 'Emerald Stalker', atk: 6, hp: 8, abilityVal: 2, art: 'assets/dinos/trex_2.jpg' },
        { level: 3, name: 'Goliath T-Rex', atk: 9, hp: 10, abilityVal: 3, art: 'assets/dinos/trex_3.jpg' }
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
        { level: 3, name: 'Titan Triceratops', atk: 7, hp: 11, abilityVal: 2, art: 'assets/dinos/trike_3.jpg' }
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
    },
    gale_raptor: {
      id: 'gale_raptor',
      faction: 'dinos',
      type: 'unit',
      origin: 'Velociraptor',
      archetype: 'Speed',
      ability: 'swift',
      stages: [
        { level: 1, name: 'Fern Raptor', atk: 3, hp: 4, abilityVal: 1, art: 'assets/dinos/raptor_1.jpg' },
        { level: 2, name: 'Gale Slasher', atk: 5, hp: 5, abilityVal: 1, art: 'assets/dinos/raptor_2.jpg' },
        { level: 3, name: 'Tempest Alpha', atk: 7, hp: 6, abilityVal: 1, art: 'assets/dinos/raptor_3.jpg' }
      ]
    },
    sky_ptero: {
      id: 'sky_ptero',
      faction: 'dinos',
      type: 'unit',
      origin: 'Pterosaur',
      archetype: 'Evasive',
      ability: 'evade',
      stages: [
        { level: 1, name: 'Glide Hatchling', atk: 3, hp: 4, abilityVal: 1, art: 'assets/dinos/ptero_1.svg', altArt: null },
        { level: 2, name: 'Gale Wing', atk: 4, hp: 6, abilityVal: 1, art: 'assets/dinos/ptero_2.svg', altArt: null },
        { level: 3, name: 'Sky Quetzal', atk: 7, hp: 8, abilityVal: 1, art: 'assets/dinos/ptero_3.svg', altArt: null }
      ]
    },
    spike_stego: {
      id: 'spike_stego',
      faction: 'dinos',
      type: 'unit',
      origin: 'Stegosaurus',
      archetype: 'Counter',
      ability: 'thorns',
      stages: [
        { level: 1, name: 'Briar Stego', atk: 2, hp: 6, abilityVal: 1, art: 'assets/dinos/stego_1.svg', altArt: null },
        { level: 2, name: 'Thornback', atk: 4, hp: 8, abilityVal: 2, art: 'assets/dinos/stego_2.svg', altArt: null },
        { level: 3, name: 'Ironclad Stego', atk: 6, hp: 9, abilityVal: 3, art: 'assets/dinos/stego_3.svg', altArt: null }
      ]
    }
  };

  /* Pure-Action Vector Spells (Zero creatures pictured!) */
  const SPELLS = {
    /* ==================== DRAGON SPELLS (RED) ==================== */
    magma_scales: {
      id: 'magma_scales', faction: 'dragons', type: 'spell', name: 'Magma Scales',
      effectType: 'buff_hp', value: 3, shortEffect: '+3 HP',
      desc: 'Give your active unit +3 Health.', target: 'ally_unit', svgArt: 'magma_scales'
    },
    ryus_fury: {
      id: 'ryus_fury', faction: 'dragons', type: 'spell', name: 'Crimson Fury',
      effectType: 'buff_atk', value: 3, shortEffect: '+3 ATK',
      desc: 'Give your active unit +3 Power.', target: 'ally_unit', svgArt: 'crimson_fury'
    },
    volcanic_breath: {
      id: 'volcanic_breath', faction: 'dragons', type: 'spell', name: 'Volcanic Breath',
      effectType: 'damage_enemy', value: 4, weaken: 1, faceValue: 4, shortEffect: '4 DMG / -1 ATK',
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 4 to rival).', target: 'enemy_or_player', svgArt: 'volcanic_breath'
    },
    cinder_burst: {
      id: 'cinder_burst', faction: 'dragons', type: 'spell', name: 'Cinder Burst',
      effectType: 'burn_both', value: 2, faceValue: 3, shortEffect: '2 UNIT + 3 FACE',
      desc: 'Deal 2 DMG to enemy unit AND 3 DMG to rival.', target: 'enemy_or_player', svgArt: 'cinder_burst'
    },
    phoenix_tonic: {
      id: 'phoenix_tonic', faction: 'dragons', type: 'spell', name: 'Phoenix Tonic',
      effectType: 'heal_player', value: 4, shortEffect: '+4 LIFE',
      desc: 'Restore +4 HP to your player (anytime).', target: 'self_player', svgArt: 'phoenix_tonic'
    },
    searing_roar: {
      id: 'searing_roar', faction: 'dragons', type: 'spell', name: 'Heat Wave',
      effectType: 'damage_enemy', value: 2, weaken: 2, faceValue: 2, shortEffect: '2 DMG / -2 ATK',
      desc: 'Enemy unit: 2 DMG & -2 ATK (or 2 to rival).', target: 'enemy_or_player', svgArt: 'heat_wave'
    },
    ember_aegis: {
      id: 'ember_aegis', faction: 'dragons', type: 'spell', name: 'Ember Aegis',
      effectType: 'shield_heal', value: 2, lifeValue: 2, shortEffect: '+2 HP • +2 LIFE',
      desc: 'Give your unit +2 HP and heal your player +2.', target: 'ally_unit', svgArt: 'ember_aegis'
    },
    crimson_maelstrom: {
      id: 'crimson_maelstrom', faction: 'dragons', type: 'spell', name: 'Red Maelstrom',
      effectType: 'tide_strike', value: 2, weaken: 1, lifeValue: 2, faceValue: 2, shortEffect: '2 DMG / -1 • +2',
      desc: 'Enemy: 2 DMG & -1 ATK; heal your player +2.', target: 'enemy_or_player', svgArt: 'red_maelstrom'
    },
    tidal_surge: {
      id: 'tidal_surge', faction: 'dragons', type: 'spell', name: 'Tidal Surge',
      effectType: 'cleanse_heal', value: 2, shortEffect: '+2 HP & CLEANSE',
      desc: 'Give your unit +2 HP & restore lost ATK.', target: 'ally_unit', svgArt: 'tidal_surge'
    },
    pearl_of_deep: {
      id: 'pearl_of_deep', faction: 'dragons', type: 'spell', name: 'Crimson Pearl',
      effectType: 'buff_both_or_heal', atkValue: 1, hpValue: 2, lifeValue: 2, shortEffect: '+1/+2 (or +2)',
      desc: 'Your unit: +1/+2 (if empty, heal player +2).', target: 'self_player', svgArt: 'crimson_pearl'
    },

    /* ==================== DINO SPELLS (GREEN) ==================== */
    primeval_bark: {
      id: 'primeval_bark', faction: 'dinos', type: 'spell', name: 'Primeval Bark',
      effectType: 'buff_hp', value: 3, shortEffect: '+3 HP',
      desc: 'Give your active unit +3 Health.', target: 'ally_unit', svgArt: 'primeval_bark'
    },
    raptors_fury: {
      id: 'raptors_fury', faction: 'dinos', type: 'spell', name: 'Primal Fury',
      effectType: 'buff_atk', value: 3, shortEffect: '+3 ATK',
      desc: 'Give your active unit +3 Power.', target: 'ally_unit', svgArt: 'primal_fury'
    },
    earthshaker_stomp: {
      id: 'earthshaker_stomp', faction: 'dinos', type: 'spell', name: 'Earthshaker',
      effectType: 'damage_enemy', value: 4, weaken: 1, faceValue: 3, shortEffect: '4 DMG / -1 ATK',
      desc: 'Enemy unit: 4 DMG & -1 ATK (or 3 to rival).', target: 'enemy_or_player', svgArt: 'earthshaker_stomp'
    },
    savage_charge: {
      id: 'savage_charge', faction: 'dinos', type: 'spell', name: 'Savage Charge',
      effectType: 'atk_and_face', value: 2, faceValue: 3, shortEffect: '+2 ATK • 3 FACE',
      desc: 'Give your unit +2 ATK and deal 3 DMG to rival.', target: 'ally_unit', svgArt: 'savage_charge'
    },
    amber_nectar: {
      id: 'amber_nectar', faction: 'dinos', type: 'spell', name: 'Amber Nectar',
      effectType: 'heal_player', value: 5, shortEffect: '+5 LIFE',
      desc: 'Restore +5 HP to your player (anytime).', target: 'self_player', svgArt: 'amber_nectar'
    },
    tangle_vines: {
      id: 'tangle_vines', faction: 'dinos', type: 'spell', name: 'Tangle Vines',
      effectType: 'damage_enemy', value: 3, weaken: 2, faceValue: 2, shortEffect: '3 DMG / -2 ATK',
      desc: 'Enemy unit: 3 DMG & -2 ATK (or 2 to rival).', target: 'enemy_or_player', svgArt: 'tangle_vines'
    },
    stone_shell: {
      id: 'stone_shell', faction: 'dinos', type: 'spell', name: 'Stone Shell',
      effectType: 'shield_heal', value: 3, lifeValue: 2, shortEffect: '+3 HP • +2 LIFE',
      desc: 'Give your unit +3 HP and heal your player +2.', target: 'ally_unit', svgArt: 'stone_shell'
    },
    ambush_dash: {
      id: 'ambush_dash', faction: 'dinos', type: 'spell', name: 'Ambush Dash',
      effectType: 'grant_swift', value: 1, shortEffect: '+1 ATK • SWIFT',
      desc: 'Give your unit +1 ATK & First Strike this clash.', target: 'ally_unit', svgArt: 'ambush_dash'
    },
    razor_wind: {
      id: 'razor_wind', faction: 'dinos', type: 'spell', name: 'Razor Wind',
      effectType: 'dmg_and_buff', value: 2, atkValue: 1, faceValue: 1, shortEffect: '2 DMG • +1 ATK',
      desc: 'Deal 2 DMG to enemy (or 1 rival) & +1 ATK to yours.', target: 'enemy_or_player', svgArt: 'razor_wind'
    },
    tailwind: {
      id: 'tailwind', faction: 'dinos', type: 'spell', name: 'Tailwind',
      effectType: 'buff_both_or_heal', atkValue: 1, hpValue: 2, lifeValue: 2, shortEffect: '+1/+2 (or +2)',
      desc: 'Your unit: +1/+2 (if empty, heal player +2).', target: 'self_player', svgArt: 'tailwind'
    }
  };

  function makeCopies(cardId, count) {
    return Array(count).fill(cardId);
  }

  /* 8 Deep 20-Card Starter Decks (all honor custom deck caps: max 6/unit, max 3/spell) */
  const DECKS = {
    dragons_aggro: {
      id: 'dragons_aggro', faction: 'dragons', name: 'Inferno Blitz', style: 'Aggro',
      tagline: 'Scorch • Burn • Grow',
      cards: [
        ...makeCopies('pyrelord', 6),
        ...makeCopies('magma_wyrm', 6),
        ...makeCopies('ember_aegis', 2),
        ...makeCopies('volcanic_breath', 3),
        ...makeCopies('cinder_burst', 3)
      ]
    },
    dragons_defense: {
      id: 'dragons_defense', faction: 'dragons', name: 'Imperial Citadel', style: 'Defense',
      tagline: 'Mend HP • Shield • Outlast',
      cards: [
        ...makeCopies('imperial_lung', 6),
        ...makeCopies('pyrelord', 6),
        ...makeCopies('phoenix_tonic', 2),
        ...makeCopies('searing_roar', 2),
        ...makeCopies('ember_aegis', 2),
        ...makeCopies('magma_scales', 2)
      ]
    },
    dragons_tide: {
      id: 'dragons_tide', faction: 'dragons', name: "Ryujin's Tide", style: 'Control',
      tagline: 'Riptide Drain • Cleanse',
      cards: [
        ...makeCopies('ryujin', 6),
        ...makeCopies('magma_wyrm', 6),
        ...makeCopies('crimson_maelstrom', 2),
        ...makeCopies('tidal_surge', 2),
        ...makeCopies('pearl_of_deep', 2),
        ...makeCopies('searing_roar', 2)
      ]
    },
    dragons_disrupt: {
      id: 'dragons_disrupt', faction: 'dragons', name: 'Twin Tempest', style: 'Control',
      tagline: 'Chill • Double Bite',
      cards: [
        ...makeCopies('frost_wyrm', 6),
        ...makeCopies('twin_hydra', 6),
        ...makeCopies('ryus_fury', 2),
        ...makeCopies('cinder_burst', 2),
        ...makeCopies('searing_roar', 2),
        ...makeCopies('ember_aegis', 2)
      ]
    },

    dinos_aggro: {
      id: 'dinos_aggro', faction: 'dinos', name: 'Jungle Fang', style: 'Aggro',
      tagline: 'Crush DMG • Grow ATK',
      cards: [
        ...makeCopies('apex_rex', 6),
        ...makeCopies('thorn_ankylo', 6),
        ...makeCopies('raptors_fury', 2),
        ...makeCopies('earthshaker_stomp', 2),
        ...makeCopies('savage_charge', 2),
        ...makeCopies('primeval_bark', 2)
      ]
    },
    dinos_defense: {
      id: 'dinos_defense', faction: 'dinos', name: 'Iron Bastion', style: 'Defense',
      tagline: 'Armor • Grow • Heal',
      cards: [
        ...makeCopies('horned_bastion', 6),
        ...makeCopies('thorn_ankylo', 6),
        ...makeCopies('amber_nectar', 2),
        ...makeCopies('tangle_vines', 3),
        ...makeCopies('stone_shell', 3)
      ]
    },
    dinos_speed: {
      id: 'dinos_speed', faction: 'dinos', name: 'Gale Talons', style: 'Speed',
      tagline: 'Swift First Strike • Tempo',
      cards: [
        ...makeCopies('gale_raptor', 6),
        ...makeCopies('apex_rex', 4),
        ...makeCopies('thorn_ankylo', 2),
        ...makeCopies('ambush_dash', 2),
        ...makeCopies('razor_wind', 2),
        ...makeCopies('tailwind', 2),
        ...makeCopies('raptors_fury', 2)
      ]
    },
    dinos_counter: {
      id: 'dinos_counter', faction: 'dinos', name: 'Canopy Spikes', style: 'Counter',
      tagline: 'Evade • Thorns Reflect',
      cards: [
        ...makeCopies('spike_stego', 6),
        ...makeCopies('sky_ptero', 6),
        ...makeCopies('primeval_bark', 2),
        ...makeCopies('tangle_vines', 2),
        ...makeCopies('stone_shell', 2),
        ...makeCopies('tailwind', 2)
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
    return line.stages[Math.max(1, Math.min(3, level)) - 1];
  }
  function getCardArtUrl(cardId, level, isFoil) {
    const def = getCardDef(cardId);
    if (!def) return null;
    if (def.type === 'unit') {
      const stage = getUnitStage(cardId, level || 1);
      if (!stage) return null;
      return (isFoil && stage.altArt) ? stage.altArt : stage.art;
    }
    return (isFoil && def.altArt) ? def.altArt : null;
  }
  function getUnitAbilityLabel(lineId, level) {
    const line = UNIT_LINES[lineId];
    if (!line || !line.ability) return '';
    return ABILITIES[line.ability].label(getUnitStage(lineId, level).abilityVal);
  }
  function getUnitAbilityDesc(lineId, level) {
    const line = UNIT_LINES[lineId];
    if (!line || !line.ability) return '';
    return ABILITIES[line.ability].desc(getUnitStage(lineId, level).abilityVal);
  }
  function getDeck(deckId) { return DECKS[deckId] || null; }
  function getDecksByFaction(faction) {
    return Object.values(DECKS).filter((d) => d.faction === faction);
  }
  function getDeckUniqueUnits(deckId) {
    const deck = DECKS[deckId]; if (!deck) return [];
    const seen = new Set(); const out = [];
    deck.cards.forEach((id) => {
      if (UNIT_LINES[id] && !seen.has(id)) { seen.add(id); out.push(UNIT_LINES[id]); }
    });
    return out;
  }
  function getDeckUniqueSpells(deckId) {
    const deck = DECKS[deckId]; if (!deck) return [];
    const seen = new Set(); const out = [];
    deck.cards.forEach((id) => {
      if (SPELLS[id] && !seen.has(id)) { seen.add(id); out.push(SPELLS[id]); }
    });
    return out;
  }

  const BIOMES = {
    classic: {
      id: 'classic', name: 'Ancient Arena', short: 'Classic', icon: '⚔',
      desc: 'Balanced classic rules (18 HP, 9 rounds).',
      tagline: 'No modifier'
    },
    caldera: {
      id: 'caldera', name: 'Volcanic Caldera', short: 'Caldera', icon: '🌋',
      desc: 'Scorch, Crush & Double Bite deal +1 DMG.',
      tagline: 'Burn/Crush/2nd +1'
    },
    swamp: {
      id: 'swamp', name: 'Amber Swamp', short: 'Swamp', icon: '🌿',
      desc: 'Mend & all player-healing effects restore +1 extra HP.',
      tagline: 'Player Heals +1'
    },
    canopy: {
      id: 'canopy', name: 'High Canopy', short: 'Canopy', icon: '🌳',
      desc: 'Freshly summoned Lv.1 units enter with +1 HP.',
      tagline: 'New Lv.1 +1 HP'
    },
    eclipse: {
      id: 'eclipse', name: 'Blood Eclipse', short: 'Eclipse', icon: '🌑',
      desc: 'From Round 6 onward, excess combat DMG to players is DOUBLED (×2)!',
      tagline: 'R6+ Excess ×2'
    },
    shrine: {
      id: 'shrine', name: 'Tidal Shrine', short: 'Shrine', icon: '🌊',
      desc: 'Riptide, Chill & Evade triggers heal that player +1 HP.',
      tagline: 'Skill Triggers +1 HP'
    }
  };
  const ACTIVE_BIOME_IDS = ['caldera', 'swamp', 'canopy', 'eclipse', 'shrine'];

  function getBiome(biomeId) {
    return BIOMES[biomeId] || BIOMES.classic;
  }
  function pickRandomBiome(rng) {
    const r = rng ? rng() : Math.random();
    return ACTIVE_BIOME_IDS[Math.floor(r * ACTIVE_BIOME_IDS.length) % ACTIVE_BIOME_IDS.length];
  }

  /* 3-Boss Solo Gauntlet (fights opposite-faction themed bosses in sequence!) */
  const GAUNTLET_BOSSES = {
    dinos: [
      {
        stage: 1, id: 'ash_hatchling', name: 'Ash Hatchling', hp: 16, difficulty: 'easy',
        deckId: 'dragons_aggro', biomeId: 'canopy', passiveId: 'none',
        passiveName: 'Young Brood', passiveDesc: 'Standard warm-up duel (16 HP).',
        bonusAmber: 0, bonusFoil: false
      },
      {
        stage: 2, id: 'glacier_empress', name: 'Glacier Empress', hp: 20, difficulty: 'normal',
        deckId: 'dragons_disrupt', biomeId: 'shrine', passiveId: 'chill_pulse',
        passiveName: 'Frost Pulse', passiveDesc: 'Chills your active unit on Rounds 3 & 6.',
        bonusAmber: 40, bonusFoil: false
      },
      {
        stage: 3, id: 'emperor_ignis', name: 'Emperor Ignis', hp: 24, difficulty: 'hard',
        deckId: 'dragons_defense', biomeId: 'caldera', passiveId: 'start_unit', startUnitLineId: 'magma_wyrm',
        passiveName: 'Crown of Embers', passiveDesc: 'Starts Round 1 with Ember Larva (0/6) in play!',
        bonusAmber: 120, bonusFoil: true
      }
    ],
    dragons: [
      {
        stage: 1, id: 'moss_cub', name: 'Moss Cub', hp: 16, difficulty: 'easy',
        deckId: 'dinos_counter', biomeId: 'swamp', passiveId: 'none',
        passiveName: 'Young Herd', passiveDesc: 'Standard warm-up duel (16 HP).',
        bonusAmber: 0, bonusFoil: false
      },
      {
        stage: 2, id: 'gale_matriarch', name: 'Gale Matriarch', hp: 20, difficulty: 'normal',
        deckId: 'dinos_speed', biomeId: 'shrine', passiveId: 'swift_pulse',
        passiveName: 'Tailwind Ambush', passiveDesc: 'Grants her unit Swift! on Rounds 3 & 6.',
        bonusAmber: 40, bonusFoil: false
      },
      {
        stage: 3, id: 'elder_chronorex', name: 'Elder Chronorex', hp: 24, difficulty: 'hard',
        deckId: 'dinos_aggro', biomeId: 'eclipse', passiveId: 'start_unit', startUnitLineId: 'thorn_ankylo',
        passiveName: 'Ancient Sentinel', passiveDesc: 'Starts Round 1 with Pebble Ankylo (0/6) in play!',
        bonusAmber: 120, bonusFoil: true
      }
    ]
  };
  function getGauntletBosses(playerFaction) {
    return GAUNTLET_BOSSES[playerFaction === 'dragons' ? 'dragons' : 'dinos'].slice();
  }

  global.DDData = {
    STARTING_HP, MAX_ROUNDS, HAND_SIZE, EVO_HEAL, OVERCHARGE_ATK, OVERCHARGE_HP,
    APEX_BURST_DINO_ATK, APEX_BURST_DRG_UNIT_DMG, APEX_BURST_DRG_FACE_DMG,
    RESOLVE_STEP_HP, MAX_RESOLVE_BONUS, FACTIONS, ABILITIES, UNIT_LINES, SPELLS, DECKS,
    BIOMES, ACTIVE_BIOME_IDS, GAUNTLET_BOSSES,
    getResolveBonus, getCardDef, getUnitStage, getCardArtUrl, getUnitAbilityLabel, getUnitAbilityDesc,
    getDeck, getDecksByFaction, getDeckUniqueUnits, getDeckUniqueSpells,
    getBiome, pickRandomBiome, getGauntletBosses
  };
})(window);
