/* Dinosaurs & Dragons — Card Collection & Custom Deckbuilder Storage
 * All cards are unlocked with unlimited copies (Infinity) for every player for now.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'dd_custom_decks_v1';
  const DECK_SIZE = 20;
  const MAX_UNIT_COPIES = 6;
  const MAX_SPELL_COPIES = 3;
  const VALID_STYLES = ['Aggro', 'Defense', 'Speed', 'Control', 'Counter'];

  function getData() { return global.DDData; }

  function getMaxCopies(cardId) {
    const def = getData().getCardDef(cardId);
    if (!def) return 0;
    return def.type === 'unit' ? MAX_UNIT_COPIES : MAX_SPELL_COPIES;
  }

  function sanitizeFoils(faction, foils) {
    const Data = getData();
    if (!Array.isArray(foils)) return [];
    const out = [];
    const seen = new Set();
    for (let i = 0; i < foils.length; i++) {
      const id = String(foils[i] || '');
      if (!id || seen.has(id)) continue;
      const def = Data.getCardDef(id);
      if (def && (!faction || def.faction === faction)) {
        seen.add(id);
        out.push(id);
      }
    }
    return out;
  }

  function getOwnedCount(cardId) {
    if (global.DDProgression && typeof global.DDProgression.getOwnedCount === 'function') {
      return global.DDProgression.getOwnedCount(cardId);
    }
    return Infinity;
  }

  function isUnlimited() {
    if (global.DDProgression && typeof global.DDProgression.isSandboxMode === 'function') {
      return global.DDProgression.isSandboxMode();
    }
    return true;
  }

  function isFoilUnlocked(cardId) {
    if (global.DDProgression && typeof global.DDProgression.isFoilUnlocked === 'function') {
      return global.DDProgression.isFoilUnlocked(cardId);
    }
    return true;
  }

  function readStorage() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function writeStorage(list) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function sanitizeDeckName(name) {
    const clean = String(name || '').replace(/[^\w\s'&!-]/g, '').trim().slice(0, 22);
    return clean || 'Custom Deck';
  }

  function validateDeckPayload(faction, cards) {
    const Data = getData();
    if (faction !== 'dinos' && faction !== 'dragons') {
      return { ok: false, error: 'Invalid faction.' };
    }
    if (!Array.isArray(cards) || cards.length !== DECK_SIZE) {
      return { ok: false, error: `Deck must contain exactly ${DECK_SIZE} cards.` };
    }
    const counts = {};
    for (let i = 0; i < cards.length; i++) {
      const id = cards[i];
      const def = Data.getCardDef(id);
      if (!def) return { ok: false, error: `Unknown card: ${id}` };
      if (def.faction !== faction) return { ok: false, error: `${def.name || def.origin} does not belong to ${faction}.` };
      counts[id] = (counts[id] || 0) + 1;
      const cap = def.type === 'unit' ? MAX_UNIT_COPIES : MAX_SPELL_COPIES;
      if (counts[id] > cap) {
        return { ok: false, error: `Max ${cap} copies of ${def.name || def.origin} (${def.type}).` };
      }
    }
    return { ok: true, error: null };
  }

  function getCustomDecks() {
    const Data = getData();
    return readStorage().filter((d) => {
      if (!d || typeof d !== 'object' || !d.id) return false;
      const check = validateDeckPayload(d.faction, d.cards);
      return check.ok && Boolean(Data.FACTIONS[d.faction]);
    }).map((d) => ({
      id: String(d.id),
      faction: d.faction,
      name: sanitizeDeckName(d.name),
      style: VALID_STYLES.includes(d.style) ? d.style : 'Aggro',
      tagline: buildTagline(d.cards),
      cards: d.cards.slice(),
      foils: sanitizeFoils(d.faction, d.foils),
      isCustom: true
    }));
  }

  function buildTagline(cards) {
    const Data = getData();
    let units = 0;
    let spells = 0;
    const abils = [];
    const seen = new Set();
    (cards || []).forEach((id) => {
      const def = Data.getCardDef(id);
      if (!def) return;
      if (def.type === 'unit') {
        units += 1;
        if (def.ability && !seen.has(def.ability)) {
          seen.add(def.ability);
          const cap = def.ability.charAt(0).toUpperCase() + def.ability.slice(1);
          abils.push(cap);
        }
      } else {
        spells += 1;
      }
    });
    const abilStr = abils.slice(0, 2).join(' • ');
    return abilStr ? `${units}U/${spells}S • ${abilStr}` : `${units} Units • ${spells} Spells`;
  }

  function getCustomDeck(deckId) {
    return getCustomDecks().find((d) => d.id === deckId) || null;
  }

  function getAnyDeck(deckId) {
    const custom = getCustomDeck(deckId);
    if (custom) return custom;
    const starter = getData().getDeck(deckId);
    return starter ? Object.assign({}, starter, { foils: [], isCustom: false }) : null;
  }

  function getAllDecksByFaction(faction) {
    const starters = getData().getDecksByFaction(faction).map((d) => Object.assign({}, d, { foils: [], isCustom: false }));
    const customs = getCustomDecks().filter((d) => d.faction === faction);
    return starters.concat(customs);
  }

  function saveCustomDeck({ id, name, faction, style, cards, foils }) {
    const check = validateDeckPayload(faction, cards);
    if (!check.ok) return { ok: false, error: check.error };
    const list = readStorage().filter((d) => d && d.id);
    const cleanName = sanitizeDeckName(name);
    const cleanStyle = VALID_STYLES.includes(style) ? style : 'Aggro';
    const deckId = id && String(id).startsWith('custom_') ? String(id) : `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const record = {
      id: deckId,
      name: cleanName,
      faction,
      style: cleanStyle,
      cards: cards.slice(),
      foils: sanitizeFoils(faction, foils),
      updatedAt: Date.now()
    };
    const idx = list.findIndex((d) => d.id === deckId);
    if (idx >= 0) list[idx] = record;
    else list.push(record);
    if (!writeStorage(list)) return { ok: false, error: 'Could not save deck to browser storage.' };
    return { ok: true, deck: getCustomDeck(deckId) };
  }

  function deleteCustomDeck(deckId) {
    const list = readStorage().filter((d) => d && d.id !== deckId);
    return writeStorage(list);
  }

  function duplicateDeck(deckId) {
    const src = getAnyDeck(deckId);
    if (!src) return { ok: false, error: 'Deck not found.' };
    const baseName = `${src.name.slice(0, 16)} Copy`;
    return saveCustomDeck({
      id: null,
      name: baseName,
      faction: src.faction,
      style: src.style,
      cards: src.cards.slice(),
      foils: Array.isArray(src.foils) ? src.foils.slice() : []
    });
  }

  function getDeckCardCounts(cards) {
    const counts = {};
    (cards || []).forEach((id) => {
      counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }

  function getDeckBreakdown(deck) {
    const Data = getData();
    const counts = getDeckCardCounts(deck ? deck.cards : []);
    const units = [];
    const spells = [];
    let unitTotal = 0;
    let spellTotal = 0;
    Object.keys(counts).forEach((id) => {
      const def = Data.getCardDef(id);
      if (!def) return;
      if (def.type === 'unit') {
        unitTotal += counts[id];
        units.push({ def, count: counts[id] });
      } else {
        spellTotal += counts[id];
        spells.push({ def, count: counts[id] });
      }
    });
    return { units, spells, unitTotal, spellTotal, total: unitTotal + spellTotal };
  }

  function getFactionCardCatalog(faction) {
    const Data = getData();
    const units = Object.values(Data.UNIT_LINES).filter((u) => !faction || faction === 'all' || u.faction === faction);
    const spells = Object.values(Data.SPELLS).filter((s) => !faction || faction === 'all' || s.faction === faction);
    return { units, spells };
  }

  global.DDCollection = {
    DECK_SIZE,
    MAX_UNIT_COPIES,
    MAX_SPELL_COPIES,
    VALID_STYLES,
    getMaxCopies,
    sanitizeFoils,
    getOwnedCount,
    isUnlimited,
    isFoilUnlocked,
    validateDeckPayload,
    getCustomDecks,
    getCustomDeck,
    getAnyDeck,
    getAllDecksByFaction,
    saveCustomDeck,
    deleteCustomDeck,
    duplicateDeck,
    getDeckCardCounts,
    getDeckBreakdown,
    getFactionCardCatalog,
    buildTagline
  };
})(window);
