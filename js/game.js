/* Dinosaurs & Dragons — Core Loop, 6 Deep 20-Card Decks, Swift/Riptide & 10-Round Limit */
(function (global) {
  'use strict';

  const Data = global.DDData;
  const Art = global.DDArt;
  const Audio = global.DDAudio;
  const AI = global.DDAI;

  const dom = {
    shell: document.getElementById('gameShell'),
    arenaTopBg: document.getElementById('arenaTopBg'),
    arenaBottomBg: document.getElementById('arenaBottomBg'),
    fxLayer: document.getElementById('fxLayer'),
    rivalAvatar: document.getElementById('rivalAvatar'),
    rivalName: document.getElementById('rivalName'),
    rivalResolveChip: document.getElementById('rivalResolveChip'),
    rivalDeckIcon: document.getElementById('rivalDeckIcon'),
    rivalDeckCount: document.getElementById('rivalDeckCount'),
    rivalHpFill: document.getElementById('rivalHpFill'),
    rivalHpBadge: document.getElementById('rivalHpBadge'),
    rivalHpNum: document.getElementById('rivalHpNum'),
    rivalHandStrip: document.getElementById('rivalHandStrip'),
    rivalSlot: document.getElementById('rivalSlot'),
    playerAvatar: document.getElementById('playerAvatar'),
    playerName: document.getElementById('playerName'),
    playerResolveChip: document.getElementById('playerResolveChip'),
    playerDeckIcon: document.getElementById('playerDeckIcon'),
    playerDeckCount: document.getElementById('playerDeckCount'),
    playerHpFill: document.getElementById('playerHpFill'),
    playerHpBadge: document.getElementById('playerHpBadge'),
    playerHpNum: document.getElementById('playerHpNum'),
    playerSlot: document.getElementById('playerSlot'),
    turnPill: document.getElementById('turnPill'),
    roundLabel: document.getElementById('roundLabel'),
    turnText: document.getElementById('turnText'),
    selectionText: document.getElementById('selectionText'),
    handFan: document.getElementById('handFan'),
    centerCallout: document.getElementById('centerCallout'),
    btnDeck: document.getElementById('btnDeck'),
    deckBtnIcon: document.getElementById('deckBtnIcon'),
    btnMute: document.getElementById('btnMute'),
    btnHome: document.getElementById('btnHome'),
    btnCloseDeck: document.getElementById('btnCloseDeck'),
    tabDeck: document.getElementById('tabDeck'),
    tabRules: document.getElementById('tabRules'),
    titleOverlay: document.getElementById('titleOverlay'),
    deckPicker: document.getElementById('deckPicker'),
    btnPlay: document.getElementById('btnPlay'),
    endOverlay: document.getElementById('endOverlay'),
    endCrest: document.getElementById('endCrest'),
    endTitle: document.getElementById('endTitle'),
    endSubtitle: document.getElementById('endSubtitle'),
    endStats: document.getElementById('endStats'),
    btnRematch: document.getElementById('btnRematch'),
    btnSwitchSide: document.getElementById('btnSwitchSide'),
    deckOverlay: document.getElementById('deckOverlay'),
    deckModalTitle: document.getElementById('deckModalTitle'),
    deckModalSub: document.getElementById('deckModalSub'),
    deckModalBody: document.getElementById('deckModalBody'),
    rulesModalBody: document.getElementById('rulesModalBody'),
    dragGhostLayer: document.getElementById('dragGhostLayer')
  };

  let chosenFaction = 'dinos';
  let chosenDeckId = 'dinos_aggro';
  let state = null;
  let dragState = null;
  let newlyDrawnSlot = -1;
  let calloutTimer = null;

  function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function hasSwift(u) {
    if (!u) return false;
    if (u.tempSwift) return true;
    const def = Data.getCardDef(u.lineId);
    return Boolean(def && def.ability === 'swift');
  }

  function initStaticIcons() {
    dom.rivalDeckIcon.innerHTML = Art.ICONS.deck;
    dom.playerDeckIcon.innerHTML = Art.ICONS.deck;
    dom.deckBtnIcon.innerHTML = Art.ICONS.deck;
    dom.btnHome.innerHTML = Art.ICONS.home;
    dom.btnCloseDeck.innerHTML = Art.ICONS.close;
    updateMuteIcon();
    renderDeckPicker();
  }
  function updateMuteIcon() {
    dom.btnMute.innerHTML = Audio.isMuted() ? Art.ICONS.soundOff : Art.ICONS.soundOn;
  }

  function renderDeckPicker() {
    const decks = Data.getDecksByFaction(chosenFaction);
    if (!decks.some((d) => d.id === chosenDeckId)) chosenDeckId = decks[0].id;
    dom.deckPicker.innerHTML = '';
    decks.forEach((deck) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `deck-option deck-option--${deck.faction} ${deck.id === chosenDeckId ? 'is-picked' : ''}`;
      btn.setAttribute('aria-pressed', String(deck.id === chosenDeckId));
      btn.innerHTML = `
        <span class="deck-opt-style deck-opt-style--${deck.style.toLowerCase()}">${deck.style}</span>
        <strong class="deck-opt-name">${deck.name}</strong>
        <span class="deck-opt-tag">${deck.tagline}</span>
      `;
      btn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        chosenDeckId = deck.id;
        renderDeckPicker();
      });
      dom.deckPicker.appendChild(btn);
    });
  }

  function createFighter(deckId) {
    const deck = Data.getDeck(deckId);
    return {
      deckId: deck.id, deckName: deck.name, deckStyle: deck.style, faction: deck.faction,
      hp: Data.STARTING_HP, maxHp: Data.STARTING_HP,
      deck: shuffle(deck.cards), discard: [], hand: [], unit: null
    };
  }
  function drawCard(fighter) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) return null;
      fighter.deck = shuffle(fighter.discard); fighter.discard = [];
    }
    const cardId = fighter.deck.pop();
    fighter.hand.push(cardId);
    return cardId;
  }
  function drawOpeningHand(fighter) {
    for (let i = 0; i < Data.HAND_SIZE; i++) drawCard(fighter);
    if (!fighter.hand.some((id) => Data.getCardDef(id).type === 'unit')) {
      const idx = fighter.deck.findIndex((id) => Data.getCardDef(id).type === 'unit');
      if (idx >= 0) {
        const sw = fighter.hand[0]; fighter.hand[0] = fighter.deck[idx]; fighter.deck[idx] = sw;
      }
    }
  }

  function startMatch(playerDeckId) {
    Audio.unlock();
    const pDeck = Data.getDeck(playerDeckId);
    chosenFaction = pDeck.faction; chosenDeckId = pDeck.id;
    const aiOptions = Data.getDecksByFaction(pDeck.faction === 'dinos' ? 'dragons' : 'dinos');
    const aDeck = aiOptions[Math.floor(Math.random() * aiOptions.length)];

    state = {
      round: 1, firstActor: 'player', actedThisRound: { player: false, ai: false },
      phase: 'player_turn', selectedIdx: -1,
      player: createFighter(pDeck.id), ai: createFighter(aDeck.id),
      stats: { evolutions: 0, dmgDealt: 0 }
    };
    drawOpeningHand(state.player);
    drawOpeningHand(state.ai);
    applyFactionTheme(state.player, state.ai);
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');
    renderAll();
    showCallout(`R1/${Data.MAX_ROUNDS} • YOU FIRST`, pDeck.faction === 'dinos' ? 'green' : 'red');
    Audio.SFX.draw();
  }

  function applyFactionTheme(pl, ai) {
    dom.shell.setAttribute('data-player-faction', pl.faction);
    dom.arenaTopBg.className = `arena-half arena-half--top theme-${ai.faction}`;
    dom.arenaBottomBg.className = `arena-half arena-half--bottom theme-${pl.faction}`;
    dom.rivalAvatar.className = `avatar-ring theme-${ai.faction}`;
    dom.rivalAvatar.innerHTML = ai.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.rivalName.textContent = ai.deckName;
    dom.rivalHpFill.className = `hp-bar-fill theme-${ai.faction}`;
    dom.rivalHpBadge.classList.toggle('is-green', ai.faction === 'dinos');
    dom.playerAvatar.className = `avatar-ring theme-${pl.faction}`;
    dom.playerAvatar.innerHTML = pl.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.playerName.textContent = pl.deckName;
    dom.playerHpFill.className = `hp-bar-fill theme-${pl.faction}`;
    dom.playerHpBadge.classList.toggle('is-green', pl.faction === 'dinos');
  }

  function isCardPlayable(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return false;
    if (def.type === 'unit') return true;
    if (def.target === 'ally_unit') return Boolean(fighter.unit);
    return true;
  }

  function getHandCardPreviewMeta(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return { previewLevel: 1, tagText: null, tagKind: null, playable: false };
    if (def.type === 'spell') {
      const playable = isCardPlayable(fighter, cardId);
      return { previewLevel: 1, tagText: playable ? null : 'Need Unit', tagKind: playable ? null : 'blocked', playable };
    }
    const resolve = Data.getResolveBonus(fighter);
    if (!fighter.unit) return { previewLevel: 1, tagText: resolve > 0 ? `Resolve +${resolve}/+${resolve}` : null, tagKind: resolve > 0 ? 'evolve' : null, playable: true };
    if (fighter.unit.lineId === def.id) {
      if (fighter.unit.level < 3) {
        const cur = Data.getUnitStage(def.id, fighter.unit.level);
        const nxt = Data.getUnitStage(def.id, fighter.unit.level + 1);
        return { previewLevel: fighter.unit.level + 1, tagText: `Evolve +${nxt.atk - cur.atk}/+${nxt.hp - cur.hp + Data.EVO_HEAL}`, tagKind: 'evolve', playable: true };
      }
      return { previewLevel: 3, tagText: `Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, tagKind: 'apex', playable: true };
    }
    return { previewLevel: 1, tagText: resolve > 0 ? `Swap (+${resolve}/+${resolve})` : `Swap Lv.${fighter.unit.level}`, tagKind: resolve > 0 ? 'evolve' : 'replace', playable: true };
  }

  function getSlotEl(side) { return side === 'player' ? dom.playerSlot : dom.rivalSlot; }
  function getAvatarEl(side) { return side === 'player' ? dom.playerAvatar : dom.rivalAvatar; }
  function getCenterInLayer(el) {
    const sr = dom.fxLayer.getBoundingClientRect(); const r = el.getBoundingClientRect();
    return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2 };
  }
  function showCallout(text, colorClass) {
    clearTimeout(calloutTimer);
    dom.centerCallout.className = 'center-callout'; dom.centerCallout.textContent = text;
    void dom.centerCallout.offsetWidth;
    dom.centerCallout.classList.add('is-visible');
    if (colorClass === 'red') dom.centerCallout.classList.add('is-red');
    if (colorClass === 'green') dom.centerCallout.classList.add('is-green');
    calloutTimer = setTimeout(() => dom.centerCallout.classList.remove('is-visible'), 950);
  }
  function spawnFloatNumber(targetEl, text, kind, offsetY = 0) {
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = `float-num float-num--${kind}`; el.textContent = text;
    el.style.left = `${pos.x}px`; el.style.top = `${pos.y + offsetY}px`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
  function spawnSparks(targetEl, colors, count = 14) {
    const pos = getCenterInLayer(targetEl);
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span'); sp.className = 'burst-spark';
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const d = 36 + Math.random() * 58; const sz = 5 + Math.random() * 7;
      sp.style.width = `${sz}px`; sp.style.height = `${sz}px`;
      sp.style.left = `${pos.x - sz / 2}px`; sp.style.top = `${pos.y - sz / 2}px`;
      sp.style.background = colors[i % colors.length];
      sp.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      sp.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      dom.fxLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 700);
    }
  }
  function shakeScreen(big = false) {
    dom.shell.classList.remove('is-shaking', 'is-shaking-big');
    void dom.shell.offsetWidth;
    dom.shell.classList.add(big ? 'is-shaking-big' : 'is-shaking');
    setTimeout(() => dom.shell.classList.remove('is-shaking', 'is-shaking-big'), 500);
  }
  function pulseAnim(el, cls, ms = 600) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  function damageUnit(side, rawDmg) {
    const fighter = state[side];
    if (!fighter.unit || rawDmg <= 0) return { dealt: 0, blocked: 0 };
    const def = Data.getCardDef(fighter.unit.lineId);
    const stage = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
    const armor = def && def.ability === 'armor' ? stage.abilityVal : 0;
    const dealt = armor > 0 ? Math.max(1, rawDmg - armor) : rawDmg;
    fighter.unit.hp -= dealt;
    return { dealt, blocked: rawDmg - dealt };
  }

  function renderAll() { if (!state) return; renderHud(); renderLane('rival'); renderLane('player'); renderHand(); renderSelectionBar(); }

  function renderHud() {
    const pl = state.player; const ai = state.ai;
    dom.playerHpNum.textContent = Math.max(0, pl.hp);
    dom.playerHpFill.style.width = `${Math.max(0, (pl.hp / pl.maxHp) * 100)}%`;
    dom.playerHpFill.classList.toggle('is-low', pl.hp <= 8);
    dom.playerDeckCount.textContent = pl.deck.length;
    const plRes = Data.getResolveBonus(pl);
    dom.playerResolveChip.classList.toggle('hidden', plRes <= 0);
    dom.playerResolveChip.textContent = `★+${plRes}`;

    dom.rivalHpNum.textContent = Math.max(0, ai.hp);
    dom.rivalHpFill.style.width = `${Math.max(0, (ai.hp / ai.maxHp) * 100)}%`;
    dom.rivalHpFill.classList.toggle('is-low', ai.hp <= 8);
    dom.rivalDeckCount.textContent = ai.deck.length;
    const aiRes = Data.getResolveBonus(ai);
    dom.rivalResolveChip.classList.toggle('hidden', aiRes <= 0);
    dom.rivalResolveChip.textContent = `★+${aiRes}`;

    dom.rivalHandStrip.innerHTML = '';
    for (let i = 0; i < ai.hand.length; i++) dom.rivalHandStrip.appendChild(Art.createCardBack(ai.faction));

    const isFinal = state.round >= Data.MAX_ROUNDS;
    dom.roundLabel.textContent = isFinal ? `FINAL ${state.round}/${Data.MAX_ROUNDS}` : `R${state.round}/${Data.MAX_ROUNDS}`;
    dom.turnPill.classList.remove('is-player', 'is-rival', 'is-clash', 'is-final');
    if (isFinal) dom.turnPill.classList.add('is-final');
    if (state.phase === 'player_turn') { dom.turnPill.classList.add('is-player'); dom.turnText.textContent = 'YOUR TURN'; }
    else if (state.phase === 'ai_turn') { dom.turnPill.classList.add('is-rival'); dom.turnText.textContent = 'RIVAL TURN'; }
    else if (state.phase === 'combat') { dom.turnPill.classList.add('is-clash'); dom.turnText.textContent = 'CLASH!'; }
    else if (state.phase === 'game_over') { dom.turnText.textContent = 'FINISH'; }
    else { dom.turnText.textContent = 'PLAYING'; }
  }

  function renderLane(side) {
    const fighter = state[side === 'rival' ? 'ai' : side];
    if (!fighter) return;
    const slot = getSlotEl(side);
    slot.classList.remove('is-target-summon', 'is-target-evolve', 'is-target-damage');
    if (fighter.unit) {
      slot.innerHTML = '';
      slot.appendChild(Art.createCardElement({ cardId: fighter.unit.lineId, mode: 'board', unitState: fighter.unit }));
    } else {
      const crest = fighter.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
      slot.innerHTML = `<div class="slot-empty-ring"><span class="slot-crest">${crest}</span><span class="slot-label">${side === 'player' ? 'Your Lane' : 'Rival Lane'}</span></div>`;
    }
    if (state.phase === 'player_turn' && state.selectedIdx >= 0) {
      const def = Data.getCardDef(state.player.hand[state.selectedIdx]);
      if (def) {
        if (side === 'player' && def.type === 'unit') slot.classList.add(state.player.unit && state.player.unit.lineId === def.id ? 'is-target-evolve' : 'is-target-summon');
        else if (side === 'player' && def.type === 'spell' && (def.target === 'ally_unit' || def.target === 'self_player') && state.player.unit) slot.classList.add('is-target-summon');
        else if (side === 'rival' && def.type === 'spell' && def.target === 'enemy_or_player') slot.classList.add('is-target-damage');
      }
    }
  }

  function renderHand() {
    dom.handFan.innerHTML = '';
    const locked = state.phase !== 'player_turn';
    state.player.hand.forEach((cardId, idx) => {
      const meta = getHandCardPreviewMeta(state.player, cardId);
      const wrap = document.createElement('div');
      wrap.className = 'hand-slot';
      if (locked) wrap.classList.add('is-locked');
      if (!meta.playable) wrap.classList.add('is-disabled');
      if (state.selectedIdx === idx) wrap.classList.add('is-selected');
      if (newlyDrawnSlot === idx) wrap.classList.add('is-entering');
      wrap.appendChild(Art.createCardElement({ cardId, mode: 'hand', previewLevel: meta.previewLevel, tagText: meta.tagText, tagKind: meta.tagKind, disabled: !meta.playable, selected: state.selectedIdx === idx }));
      attachCardPointerHandlers(wrap, idx, cardId, meta.playable);
      dom.handFan.appendChild(wrap);
    });
    newlyDrawnSlot = -1;
  }

  function renderSelectionBar() {
    dom.selectionText.className = 'selection-text'; dom.selectionText.innerHTML = '';
    if (state.phase === 'game_over') { dom.selectionText.textContent = 'Match complete'; return; }
    if (state.phase === 'ai_turn') { dom.selectionText.textContent = 'Rival is choosing a card…'; return; }
    if (state.phase === 'combat') { dom.selectionText.classList.add('is-action'); dom.selectionText.textContent = `Clash! Higher HP after R${Data.MAX_ROUNDS} wins.`; return; }
    if (state.phase !== 'player_turn') { dom.selectionText.textContent = 'Resolving action…'; return; }

    if (!state.player.hand.some((id) => isCardPlayable(state.player, id))) {
      dom.selectionText.classList.add('is-warn'); dom.selectionText.textContent = 'Need a unit.';
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'deck-cycle-btn'; btn.textContent = 'Cycle Hand';
      btn.addEventListener('click', handleCyclePass); dom.selectionText.appendChild(btn); return;
    }
    if (state.selectedIdx < 0) {
      dom.selectionText.textContent = state.round === Data.MAX_ROUNDS ? 'FINAL ROUND! Highest HP wins' : state.actedThisRound.ai ? 'Counter rival! Tap or drag a card' : 'Tap or drag a card to play';
      return;
    }
    const def = Data.getCardDef(state.player.hand[state.selectedIdx]);
    if (!def) return;
    dom.selectionText.classList.add('is-action');
    const resolve = Data.getResolveBonus(state.player);
    if (def.type === 'unit') {
      const u = state.player.unit;
      if (!u) dom.selectionText.textContent = `${Data.getUnitAbilityDesc(def.id, 1)}${resolve > 0 ? ` (+${resolve}/+${resolve} Resolve!)` : ''}`;
      else if (u.lineId === def.id && u.level < 3) dom.selectionText.textContent = `Evolve Lv.${u.level + 1}: ${Data.getUnitAbilityDesc(def.id, u.level + 1)}`;
      else if (u.lineId === def.id) dom.selectionText.textContent = `Apex Surge: +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`;
      else { dom.selectionText.classList.remove('is-action'); dom.selectionText.classList.add('is-warn'); dom.selectionText.textContent = `Swap Lv.${u.level} unit for ${Data.getUnitStage(def.id, 1).name}`; }
    } else {
      dom.selectionText.textContent = `${def.name}: ${def.desc}`;
    }
  }

  function attachCardPointerHandlers(wrap, idx, cardId, playable) {
    wrap.addEventListener('pointerdown', (e) => {
      if (state.phase !== 'player_turn') return;
      Audio.unlock();
      if (!playable) { Audio.SFX.error(); showCallout('SUMMON A UNIT FIRST', 'red'); return; }
      e.preventDefault(); wrap.setPointerCapture(e.pointerId);
      dragState = { pointerId: e.pointerId, idx, cardId, startX: e.clientX, startY: e.clientY, moved: false, ghost: null, wrapEl: wrap };
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 12) {
        dragState.moved = true; state.selectedIdx = idx; renderLane('player'); renderLane('rival'); renderSelectionBar();
        wrap.classList.add('is-dragging');
        const meta = getHandCardPreviewMeta(state.player, cardId);
        const ghost = Art.createCardElement({ cardId, mode: 'hand', previewLevel: meta.previewLevel, tagText: meta.tagText, tagKind: meta.tagKind });
        ghost.classList.add('drag-ghost'); dom.dragGhostLayer.appendChild(ghost); dragState.ghost = ghost;
      }
      if (dragState.moved && dragState.ghost) {
        dragState.ghost.style.left = `${e.clientX}px`; dragState.ghost.style.top = `${e.clientY}px`;
        const sr = dom.shell.getBoundingClientRect(); const isOver = e.clientY < sr.top + sr.height * 0.68;
        const d = Data.getCardDef(dragState.cardId);
        dom.playerSlot.classList.toggle('is-drop-hover', Boolean(isOver && d && d.target !== 'enemy_or_player'));
        dom.rivalSlot.classList.toggle('is-drop-hover', Boolean(isOver && d && d.target === 'enemy_or_player'));
      }
    });
    const endDrag = (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const info = dragState; dragState = null;
      dom.playerSlot.classList.remove('is-drop-hover'); dom.rivalSlot.classList.remove('is-drop-hover');
      if (info.ghost) info.ghost.remove(); info.wrapEl.classList.remove('is-dragging');
      const sr = dom.shell.getBoundingClientRect();
      if (info.moved) { if (e.clientY < sr.top + sr.height * 0.68) playPlayerCard(info.idx); else renderAll(); }
      else { if (state.selectedIdx === info.idx) playPlayerCard(info.idx); else { Audio.SFX.select(); state.selectedIdx = info.idx; renderAll(); } }
    };
    wrap.addEventListener('pointerup', endDrag); wrap.addEventListener('pointercancel', endDrag);
  }

  function handleLaneClick(side) {
    if (!state || state.phase !== 'player_turn' || state.selectedIdx < 0) return;
    const def = Data.getCardDef(state.player.hand[state.selectedIdx]); if (!def) return;
    if (side === 'player' && def.target !== 'enemy_or_player') playPlayerCard(state.selectedIdx);
    else if (side === 'rival' && def.target === 'enemy_or_player') playPlayerCard(state.selectedIdx);
  }

  async function handleCyclePass() {
    if (state.phase !== 'player_turn') return;
    state.phase = 'animating';
    state.player.discard.push(state.player.hand.splice(0, 1)[0]);
    drawCard(state.player); newlyDrawnSlot = state.player.hand.length - 1;
    state.actedThisRound.player = true;
    showCallout('CARD CYCLED', 'green'); Audio.SFX.draw(); renderAll();
    await wait(460); await advanceAfterAction();
  }
  async function playPlayerCard(handIdx) {
    if (!state || state.phase !== 'player_turn') return;
    const cardId = state.player.hand[handIdx];
    if (!cardId || !isCardPlayable(state.player, cardId)) return;
    state.phase = 'animating'; state.selectedIdx = -1;
    state.player.hand.splice(handIdx, 1); state.actedThisRound.player = true; renderAll();
    await resolveCardPlay('player', cardId);
    if (checkGameOver()) return;
    await wait(280); await advanceAfterAction();
  }
  async function runAiAction() {
    state.phase = 'ai_turn'; renderHud(); renderHand(); renderSelectionBar();
    await wait(600);
    const aiIdx = AI.chooseCardIndex(state); state.actedThisRound.ai = true;
    if (aiIdx >= 0 && state.ai.hand[aiIdx]) {
      const cardId = state.ai.hand.splice(aiIdx, 1)[0];
      if (isCardPlayable(state.ai, cardId)) { await resolveCardPlay('ai', cardId); if (checkGameOver()) return; }
      else state.ai.discard.push(cardId);
    }
    await wait(300); await advanceAfterAction();
  }
  async function advanceAfterAction() {
    if (state.actedThisRound.player && !state.actedThisRound.ai) { await runAiAction(); return; }
    if (state.actedThisRound.ai && !state.actedThisRound.player) { state.phase = 'player_turn'; renderAll(); return; }
    await resolveCombatPhase(); if (checkGameOver()) return;
    await resolveEndOfRoundAbilities(); if (checkGameOver()) return;
    if (state.round >= Data.MAX_ROUNDS) { finishByDecision(); return; }
    await wait(260);
    state.round += 1; state.actedThisRound = { player: false, ai: false };
    state.firstActor = state.round % 2 === 1 ? 'player' : 'ai';
    if (drawCard(state.player)) newlyDrawnSlot = state.player.hand.length - 1;
    drawCard(state.ai); Audio.SFX.draw();
    const isFinal = state.round === Data.MAX_ROUNDS;
    if (state.firstActor === 'ai') {
      state.phase = 'ai_turn';
      showCallout(isFinal ? 'FINAL ROUND • RIVAL FIRST' : `R${state.round}/${Data.MAX_ROUNDS} • RIVAL FIRST`, state.ai.faction === 'dragons' ? 'red' : 'green');
      renderAll(); await wait(460); await runAiAction();
    } else {
      state.phase = 'player_turn';
      showCallout(isFinal ? 'FINAL ROUND • YOU FIRST' : `R${state.round}/${Data.MAX_ROUNDS} • YOU FIRST`, state.player.faction === 'dinos' ? 'green' : 'red');
      renderAll();
    }
  }

  async function triggerScorchIfPresent(side, lineId, level) {
    const def = Data.getCardDef(lineId); if (!def || def.ability !== 'scorch') return;
    const oppSide = side === 'player' ? 'ai' : 'player';
    if (!state[oppSide].unit) return;
    const { dealt, blocked } = damageUnit(oppSide, Data.getUnitStage(lineId, level).abilityVal);
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    Audio.SFX.spellDamage('dragons');
    spawnSparks(oppSlot, ['#ffd24d', '#ff5a1f', '#cc141c'], 14);
    spawnFloatNumber(oppSlot, blocked > 0 ? `SCORCH -${dealt} (🛡${blocked})` : `SCORCH -${dealt}`, 'dmg', -24);
    pulseAnim(oppSlot, 'anim-hit', 340); renderLane(oppSide === 'player' ? 'player' : 'rival');
    if (side === 'player') state.stats.dmgDealt += dealt;
    await wait(360);
    if (state[oppSide].unit.hp <= 0) await destroyUnit(oppSide);
  }

  async function resolveCardPlay(side, cardId) {
    const actor = state[side]; const oppSide = side === 'player' ? 'ai' : 'player';
    const opponent = state[oppSide];
    const actorSlot = getSlotEl(side === 'player' ? 'player' : 'rival');
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    const def = Data.getCardDef(cardId);
    const colors = actor.faction === 'dragons' ? ['#ffd466', '#ff6e2b', '#ff2e2e'] : ['#e8ff99', '#49e075', '#1fa64b'];

    if (def.type === 'unit') {
      if (actor.unit && actor.unit.lineId === def.id) {
        if (actor.unit.level < 3) {
          const cur = Data.getUnitStage(def.id, actor.unit.level);
          const nxt = Data.getUnitStage(def.id, actor.unit.level + 1);
          actor.unit.level += 1;
          actor.unit.atk = Math.max(0, actor.unit.atk + (nxt.atk - cur.atk));
          actor.unit.maxHp += (nxt.hp - cur.hp);
          actor.unit.hp = Math.min(actor.unit.maxHp, actor.unit.hp + (nxt.hp - cur.hp) + Data.EVO_HEAL);
          if (side === 'player') state.stats.evolutions += 1;
          renderLane(side === 'player' ? 'player' : 'rival');
          Audio.SFX.evolve(actor.unit.level); pulseAnim(actorSlot, 'anim-evolve', 740);
          spawnSparks(actorSlot, ['#fff4b0', '#ffc93b', ...colors], 20);
          spawnFloatNumber(actorSlot, `+${nxt.atk - cur.atk}/+${nxt.hp - cur.hp} • +${Data.EVO_HEAL} HP`, 'buff', -24);
          showCallout(`EVOLVE: ${nxt.name}!`, actor.faction === 'dragons' ? 'red' : 'green');
          actor.discard.push(cardId); renderHud(); await wait(680);
          await triggerScorchIfPresent(side, def.id, actor.unit.level);
          return;
        }
        actor.unit.atk += Data.OVERCHARGE_ATK; actor.unit.maxHp += Data.OVERCHARGE_HP;
        actor.unit.hp = Math.min(actor.unit.maxHp, actor.unit.hp + Data.OVERCHARGE_HP + Data.EVO_HEAL);
        renderLane(side === 'player' ? 'player' : 'rival');
        Audio.SFX.evolve(3); pulseAnim(actorSlot, 'anim-evolve', 640);
        spawnSparks(actorSlot, ['#fff4b0', '#ffae33', '#ffffff'], 18);
        spawnFloatNumber(actorSlot, `+${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, 'buff', -18);
        showCallout('APEX SURGE!', actor.faction === 'dragons' ? 'red' : 'green');
        actor.discard.push(cardId); renderHud(); await wait(600);
        await triggerScorchIfPresent(side, def.id, 3);
        return;
      }
      if (actor.unit) actor.discard.push(actor.unit.lineId);
      const s1 = Data.getUnitStage(def.id, 1); const resolve = Data.getResolveBonus(actor);
      actor.unit = { lineId: def.id, level: 1, atk: s1.atk + resolve, hp: s1.hp + resolve, maxHp: s1.hp + resolve, atkDebuff: 0, tempSwift: false };
      renderLane(side === 'player' ? 'player' : 'rival');
      Audio.SFX.summon(actor.faction); pulseAnim(actorSlot, 'anim-enter', 400);
      spawnSparks(actorSlot, resolve > 0 ? ['#fff5b0', '#ffcf3d', ...colors] : colors, resolve > 0 ? 18 : 12);
      if (resolve > 0) spawnFloatNumber(actorSlot, `RESOLVE +${resolve}/+${resolve}`, 'buff', -22);
      if (side === 'ai') showCallout(resolve > 0 ? `${s1.name} (+${resolve})` : s1.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud(); await wait(460);
      await triggerScorchIfPresent(side, def.id, 1);
      return;
    }

    // Spells
    actor.discard.push(cardId);
    const ef = def.effectType;
    showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
    if (ef === 'heal_player') {
      const gained = Math.min(actor.maxHp - actor.hp, def.value); actor.hp += gained;
      Audio.SFX.spellBuff(); spawnSparks(getAvatarEl(side === 'player' ? 'player' : 'rival'), ['#a8ffbd', '#ffe57a', '#fff'], 14);
      spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, gained > 0 ? `+${gained} LIFE` : 'FULL HP', 'heal', 8);
    } else if (ef === 'buff_hp' && actor.unit) {
      actor.unit.maxHp += def.value; actor.unit.hp += def.value;
      Audio.SFX.spellBuff(); spawnSparks(actorSlot, ['#a8ffbd', '#3be073', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
    } else if (ef === 'buff_atk' && actor.unit) {
      actor.unit.atk += def.value;
      Audio.SFX.spellBuff(); spawnSparks(actorSlot, ['#ffe673', '#ff9933', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} ATK`, 'buff', -14);
    } else if (ef === 'atk_and_face' && actor.unit) {
      actor.unit.atk += def.value;
      Audio.SFX.spellDamage(actor.faction);
      spawnFloatNumber(actorSlot, `+${def.value} ATK`, 'buff', -14);
      applyPlayerDamage(oppSide, def.faceValue, 'spell');
      if (side === 'player') state.stats.dmgDealt += def.faceValue;
    } else if (ef === 'grant_swift' && actor.unit) {
      actor.unit.atk += def.value; actor.unit.tempSwift = true;
      Audio.SFX.spellBuff(); spawnSparks(actorSlot, ['#ffffb3', '#49e075', '#fff'], 18);
      spawnFloatNumber(actorSlot, `+${def.value} • SWIFT!`, 'buff', -16);
    } else if (ef === 'shield_heal' && actor.unit) {
      actor.unit.maxHp += def.value; actor.unit.hp += def.value;
      const g = Math.min(actor.maxHp - actor.hp, def.lifeValue); actor.hp += g;
      Audio.SFX.spellBuff(); spawnSparks(actorSlot, ['#a8ffbd', '#ffe57a', '#fff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
      if (g > 0) spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, `+${g} LIFE`, 'heal', 8);
    } else if (ef === 'cleanse_heal' && actor.unit) {
      actor.unit.maxHp += def.value; actor.unit.hp += def.value;
      const restored = actor.unit.atkDebuff || 0;
      if (restored > 0) { actor.unit.atk += restored; actor.unit.atkDebuff = 0; }
      Audio.SFX.spellBuff(); spawnSparks(actorSlot, ['#fff5b0', '#ff6e45', '#fff'], 18);
      spawnFloatNumber(actorSlot, restored > 0 ? `+${def.value} HP / +${restored} ATK` : `+${def.value} HP`, 'heal', -14);
    } else if (ef === 'buff_both_or_heal') {
      Audio.SFX.spellBuff();
      if (actor.unit) {
        actor.unit.atk += def.atkValue; actor.unit.maxHp += def.hpValue; actor.unit.hp += def.hpValue;
        spawnSparks(actorSlot, ['#ffe673', ...colors], 16);
        spawnFloatNumber(actorSlot, `+${def.atkValue}/+${def.hpValue}`, 'buff', -14);
      } else {
        const g = Math.min(actor.maxHp - actor.hp, def.lifeValue); actor.hp += g;
        spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, `+${g} LIFE`, 'heal', 8);
      }
    } else if (ef === 'damage_enemy' || ef === 'tide_strike' || ef === 'burn_both' || ef === 'dmg_and_buff') {
      Audio.SFX.spellDamage(actor.faction);
      if (ef === 'tide_strike') {
        const g = Math.min(actor.maxHp - actor.hp, def.lifeValue); actor.hp += g;
        if (g > 0) spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, `+${g} LIFE`, 'heal', 8);
      }
      if (opponent.unit) {
        const { dealt, blocked } = damageUnit(oppSide, def.value);
        const wk = def.weaken || 0;
        if (wk > 0) {
          const drop = Math.min(opponent.unit.atk, wk);
          opponent.unit.atk -= drop; opponent.unit.atkDebuff = (opponent.unit.atkDebuff || 0) + drop;
        }
        spawnSparks(oppSlot, colors, 18);
        spawnFloatNumber(oppSlot, `-${dealt}${wk > 0 ? ` / -${wk} ATK` : ''}${blocked > 0 ? ` (🛡${blocked})` : ''}`, 'dmg', -12);
        pulseAnim(oppSlot, 'anim-hit', 360); shakeScreen(false);
        if (side === 'player') state.stats.dmgDealt += dealt;
        if (ef === 'burn_both') { applyPlayerDamage(oppSide, def.faceValue, 'spell'); if (side === 'player') state.stats.dmgDealt += def.faceValue; }
        renderLane(oppSide === 'player' ? 'player' : 'rival');
        if (ef === 'dmg_and_buff' && actor.unit) { actor.unit.atk += def.atkValue; spawnFloatNumber(actorSlot, `+${def.atkValue} ATK`, 'buff', -14); }
        renderAll(); await wait(420);
        if (opponent.unit && opponent.unit.hp <= 0) await destroyUnit(oppSide);
        return;
      } else {
        const face = def.faceValue || def.value;
        applyPlayerDamage(oppSide, face, 'spell');
        if (side === 'player') state.stats.dmgDealt += face;
        if (ef === 'dmg_and_buff' && actor.unit) { actor.unit.atk += def.atkValue; spawnFloatNumber(actorSlot, `+${def.atkValue} ATK`, 'buff', -14); }
      }
    }
    renderAll(); await wait(520);
  }

  async function destroyUnit(side) {
    const fighter = state[side]; if (!fighter.unit) return;
    const slot = getSlotEl(side === 'player' ? 'player' : 'rival');
    Audio.SFX.death(); pulseAnim(slot, 'anim-death', 500);
    spawnSparks(slot, fighter.faction === 'dragons' ? ['#ff5522', '#ffaa44'] : ['#54e37c', '#d8f078'], 20);
    await wait(440);
    fighter.discard.push(fighter.unit.lineId); fighter.unit = null;
    renderLane(side === 'player' ? 'player' : 'rival');
  }
  function applyPlayerDamage(side, amount, reason) {
    if (amount <= 0) return;
    state[side].hp = Math.max(0, state[side].hp - amount);
    const badge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
    pulseAnim(getAvatarEl(side === 'player' ? 'player' : 'rival'), 'is-hit', 420);
    const lbl = reason === 'excess' ? `-${amount} EXCESS` : reason === 'crush' ? `-${amount} CRUSH` : `-${amount}`;
    spawnFloatNumber(badge, lbl, reason === 'excess' || reason === 'crush' ? 'excess' : 'dmg', 8);
    spawnSparks(getAvatarEl(side === 'player' ? 'player' : 'rival'), ['#ff4733', '#ffd266', '#fff'], 12);
    Audio.SFX.excessHit(); shakeScreen(amount >= 5);
  }

  async function resolveCombatPhase() {
    const plUnit = state.player.unit; const aiUnit = state.ai.unit;
    if (!plUnit && !aiUnit) return;
    state.phase = 'combat'; renderHud(); renderSelectionBar();
    showCallout('CLASH!', 'red'); await wait(260);

    if (plUnit && aiUnit) {
      const plDef = Data.getCardDef(plUnit.lineId); const aiDef = Data.getCardDef(aiUnit.lineId);
      const plSt = Data.getUnitStage(plUnit.lineId, plUnit.level);
      const aiSt = Data.getUnitStage(aiUnit.lineId, aiUnit.level);

      // Riptide triggers on clash: weakens enemy ATK & heals self!
      let tideFired = false;
      if (plDef.ability === 'riptide') {
        const drop = Math.min(aiUnit.atk, plSt.abilityVal);
        aiUnit.atk -= drop; aiUnit.atkDebuff = (aiUnit.atkDebuff || 0) + drop;
        plUnit.hp = Math.min(plUnit.maxHp, plUnit.hp + plSt.abilityVal);
        spawnFloatNumber(dom.rivalSlot, `RIPTIDE -${drop} ATK`, 'dmg', -28);
        tideFired = true;
      }
      if (aiDef.ability === 'riptide') {
        const drop = Math.min(plUnit.atk, aiSt.abilityVal);
        plUnit.atk -= drop; plUnit.atkDebuff = (plUnit.atkDebuff || 0) + drop;
        aiUnit.hp = Math.min(aiUnit.maxHp, aiUnit.hp + aiSt.abilityVal);
        spawnFloatNumber(dom.playerSlot, `RIPTIDE -${drop} ATK`, 'dmg', -28);
        tideFired = true;
      }
      if (tideFired) { renderLane('player'); renderLane('rival'); await wait(340); }

      const plSwift = hasSwift(plUnit); const aiSwift = hasSwift(aiUnit);
      const plCrush = plDef.ability === 'crush' ? plSt.abilityVal : 0;
      const aiCrush = aiDef.ability === 'crush' ? aiSt.abilityVal : 0;

      if (plSwift && !aiSwift) {
        showCallout('FIRST STRIKE!', 'green');
        pulseAnim(dom.playerSlot, 'anim-lunge-up', 380); await wait(180);
        Audio.SFX.clash(); shakeScreen(false);
        const aiHpB = aiUnit.hp; const hit = damageUnit('ai', plUnit.atk);
        const ex = Math.max(0, hit.dealt - aiHpB);
        spawnSparks(dom.rivalSlot, ['#e8ff99', '#49e075', '#fff'], 14);
        spawnFloatNumber(dom.rivalSlot, `-${hit.dealt}`, 'dmg', -12);
        state.stats.dmgDealt += hit.dealt + ex + plCrush;
        renderLane('rival');
        if (ex > 0) applyPlayerDamage('ai', ex, 'excess');
        if (plCrush > 0) applyPlayerDamage('ai', plCrush, 'crush');
        renderHud(); await wait(320);
        if (aiUnit.hp <= 0) { await destroyUnit('ai'); }
        else {
          pulseAnim(dom.rivalSlot, 'anim-lunge-down', 380); await wait(180);
          Audio.SFX.clash();
          const plHpB = plUnit.hp; const rHit = damageUnit('player', aiUnit.atk);
          const rEx = Math.max(0, rHit.dealt - plHpB);
          spawnFloatNumber(dom.playerSlot, `-${rHit.dealt}`, 'dmg', -12);
          renderLane('player');
          if (rEx > 0) applyPlayerDamage('player', rEx, 'excess');
          if (aiCrush > 0) applyPlayerDamage('player', aiCrush, 'crush');
          renderHud(); await wait(280);
          if (plUnit.hp <= 0) await destroyUnit('player');
        }
      } else if (aiSwift && !plSwift) {
        showCallout('FIRST STRIKE!', 'red');
        pulseAnim(dom.rivalSlot, 'anim-lunge-down', 380); await wait(180);
        Audio.SFX.clash(); shakeScreen(false);
        const plHpB = plUnit.hp; const hit = damageUnit('player', aiUnit.atk);
        const ex = Math.max(0, hit.dealt - plHpB);
        spawnSparks(dom.playerSlot, ['#ffe07d', '#ff5722', '#fff'], 14);
        spawnFloatNumber(dom.playerSlot, `-${hit.dealt}`, 'dmg', -12);
        renderLane('player');
        if (ex > 0) applyPlayerDamage('player', ex, 'excess');
        if (aiCrush > 0) applyPlayerDamage('player', aiCrush, 'crush');
        renderHud(); await wait(320);
        if (plUnit.hp <= 0) { await destroyUnit('player'); }
        else {
          pulseAnim(dom.playerSlot, 'anim-lunge-up', 380); await wait(180);
          Audio.SFX.clash();
          const aiHpB = aiUnit.hp; const rHit = damageUnit('ai', plUnit.atk);
          const rEx = Math.max(0, rHit.dealt - aiHpB);
          spawnFloatNumber(dom.rivalSlot, `-${rHit.dealt}`, 'dmg', -12);
          state.stats.dmgDealt += rHit.dealt + rEx + plCrush;
          renderLane('rival');
          if (rEx > 0) applyPlayerDamage('ai', rEx, 'excess');
          if (plCrush > 0) applyPlayerDamage('ai', plCrush, 'crush');
          renderHud(); await wait(280);
          if (aiUnit.hp <= 0) await destroyUnit('ai');
        }
      } else {
        pulseAnim(dom.playerSlot, 'anim-lunge-up', 420);
        pulseAnim(dom.rivalSlot, 'anim-lunge-down', 420);
        await wait(190); Audio.SFX.clash(); shakeScreen(true);
        const aiHpB = aiUnit.hp; const plHpB = plUnit.hp;
        const plHit = damageUnit('ai', plUnit.atk); const aiHit = damageUnit('player', aiUnit.atk);
        const exAi = Math.max(0, plHit.dealt - aiHpB); const exPl = Math.max(0, aiHit.dealt - plHpB);
        spawnSparks(dom.rivalSlot, ['#ffe07d', '#ff5722', '#fff'], 14);
        spawnSparks(dom.playerSlot, ['#ffe07d', '#4ce07a', '#fff'], 14);
        spawnFloatNumber(dom.rivalSlot, plHit.blocked > 0 ? `-${plHit.dealt} (🛡${plHit.blocked})` : `-${plHit.dealt}`, 'dmg', -12);
        spawnFloatNumber(dom.playerSlot, aiHit.blocked > 0 ? `-${aiHit.dealt} (🛡${aiHit.blocked})` : `-${aiHit.dealt}`, 'dmg', -12);
        state.stats.dmgDealt += plHit.dealt + exAi + plCrush;
        renderLane('rival'); renderLane('player'); await wait(340);
        if (exAi > 0) applyPlayerDamage('ai', exAi, 'excess');
        if (exPl > 0) applyPlayerDamage('player', exPl, 'excess');
        if (plCrush > 0) applyPlayerDamage('ai', plCrush, 'crush');
        if (aiCrush > 0) applyPlayerDamage('player', aiCrush, 'crush');
        renderHud();
        const deaths = [];
        if (aiUnit.hp <= 0) deaths.push(destroyUnit('ai'));
        if (plUnit.hp <= 0) deaths.push(destroyUnit('player'));
        if (deaths.length) await Promise.all(deaths); else await wait(240);
      }
      if (state.player.unit) state.player.unit.tempSwift = false;
      if (state.ai.unit) state.ai.unit.tempSwift = false;
    } else if (plUnit && !aiUnit && plUnit.atk > 0) {
      pulseAnim(dom.playerSlot, 'anim-lunge-up', 420); await wait(180);
      state.stats.dmgDealt += plUnit.atk; showCallout('DIRECT HIT!', 'green');
      applyPlayerDamage('ai', plUnit.atk, 'direct'); renderHud();
      plUnit.tempSwift = false; await wait(440);
    } else if (aiUnit && !plUnit && aiUnit.atk > 0) {
      pulseAnim(dom.rivalSlot, 'anim-lunge-down', 420); await wait(180);
      showCallout('DIRECT HIT!', 'red'); applyPlayerDamage('player', aiUnit.atk, 'direct'); renderHud();
      aiUnit.tempSwift = false; await wait(440);
    }
  }

  async function resolveEndOfRoundAbilities() {
    let triggered = false;
    for (const side of ['player', 'ai']) {
      const fighter = state[side]; if (!fighter.unit) continue;
      const def = Data.getCardDef(fighter.unit.lineId);
      const st = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
      if (def.ability === 'mend') {
        const g = Math.min(fighter.maxHp - fighter.hp, st.abilityVal);
        if (g > 0) { fighter.hp += g; spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, `MEND +${g}`, 'heal', 8); triggered = true; }
      } else if (def.ability === 'grow' || def.ability === 'stoke') {
        fighter.unit.atk += st.abilityVal;
        spawnFloatNumber(getSlotEl(side === 'player' ? 'player' : 'rival'), `+${st.abilityVal} ATK`, 'buff', -22);
        renderLane(side === 'player' ? 'player' : 'rival'); triggered = true;
      }
    }
    if (triggered) { Audio.SFX.spellBuff(); renderHud(); await wait(420); }
  }

  function finishByDecision() {
    const out = state.player.hp > state.ai.hp ? 'win' : state.player.hp < state.ai.hp ? 'lose' : 'draw';
    showEndScreen(out, `Round ${Data.MAX_ROUNDS} Complete! Final HP: ${state.player.hp} vs ${state.ai.hp}`);
  }
  function checkGameOver() {
    const pD = state.player.hp <= 0; const aD = state.ai.hp <= 0;
    if (!pD && !aD) return false;
    showEndScreen(aD && !pD ? 'win' : pD && !aD ? 'lose' : 'draw', aD && !pD ? 'Knockout victory!' : pD && !aD ? 'Your life dropped to zero.' : 'Double knockout!');
    return true;
  }
  function showEndScreen(outcome, subtitle) {
    state.phase = 'game_over'; renderHud(); renderSelectionBar();
    const isWin = outcome === 'win'; const isDraw = outcome === 'draw';
    dom.endCrest.innerHTML = isWin ? (state.player.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest) : (state.ai.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest);
    dom.endTitle.className = `end-title ${isWin ? 'is-win' : isDraw ? 'is-draw' : 'is-lose'}`;
    dom.endTitle.textContent = isWin ? 'VICTORY!' : isDraw ? 'DRAW!' : 'DEFEAT';
    dom.endSubtitle.textContent = subtitle;
    dom.endStats.innerHTML = `<div class="stat-tile"><strong>${state.round}/${Data.MAX_ROUNDS}</strong><span>Rounds</span></div><div class="stat-tile"><strong>${state.stats.evolutions}</strong><span>Evolutions</span></div><div class="stat-tile"><strong>${state.stats.dmgDealt}</strong><span>Dmg Dealt</span></div>`;
    setTimeout(() => { dom.endOverlay.classList.remove('hidden'); if (isWin) Audio.SFX.victory(); else Audio.SFX.defeat(); }, 400);
  }

  function setModalTab(tab) {
    const isDeck = tab === 'deck';
    dom.tabDeck.classList.toggle('is-active', isDeck); dom.tabRules.classList.toggle('is-active', !isDeck);
    dom.tabDeck.setAttribute('aria-selected', String(isDeck)); dom.tabRules.setAttribute('aria-selected', String(!isDeck));
    dom.deckModalBody.classList.toggle('hidden', !isDeck); dom.rulesModalBody.classList.toggle('hidden', isDeck);
  }
  function renderRulesTab() {
    dom.rulesModalBody.innerHTML = `
      <div class="rules-card">
        <h4>Turn Order &amp; ${Data.MAX_ROUNDS}-Round Clock</h4>
        <p>Play <strong>1 of 3 cards</strong> to end your turn; first player alternates each round. Highest HP after <strong>Round ${Data.MAX_ROUNDS}</strong> wins!</p>
      </div>
      <div class="rules-card">
        <h4>Evolution &amp; Resolve</h4>
        <p>Duplicate units evolve with sharper Gothic-Baroque frames + <strong>+${Data.EVO_HEAL} HP heal</strong> (remaining wounds stay). Lv.3 duplicates trigger <strong>Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}</strong>. Every <strong>${Data.RESOLVE_STEP_HP} HP lost</strong> gives fresh units <strong>+1/+1 Resolve</strong>.</p>
      </div>
      <div class="rules-card">
        <h4>Unit Abilities</h4>
        <div class="abil-glossary">
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--swift"><span class="ability-icon">${Art.ICONS.wind}</span>Swift</span><span>Strikes FIRST in combat; kills before rival hits back.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--riptide"><span class="ability-icon">${Art.ICONS.wave}</span>Riptide</span><span>On clash vs unit: weakens enemy ATK &amp; heals self HP.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--scorch"><span class="ability-icon">${Art.ICONS.flame}</span>Scorch</span><span>On play/evolve, deals damage to enemy unit.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--crush"><span class="ability-icon">${Art.ICONS.bolt}</span>Crush</span><span>Clashing into a unit deals bonus damage to rival HP.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--armor"><span class="ability-icon">${Art.ICONS.shield}</span>Armor</span><span>Reduces hit damage from combat &amp; spells (min 1).</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--mend"><span class="ability-icon">${Art.ICONS.heart}</span>Mend</span><span>Heals player HP after surviving each round.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--stoke"><span class="ability-icon">${Art.ICONS.upArrow}</span>Stoke / Grow</span><span>Starts low ATK, gains Attack every round in play.</span></div>
        </div>
      </div>
    `;
  }
  function openDeckModal() {
    const deckId = state ? state.player.deckId : chosenDeckId;
    const deck = Data.getDeck(deckId); const meta = Data.FACTIONS[deck.faction];
    const lines = Data.getDeckUniqueUnits(deckId); const spells = Data.getDeckUniqueSpells(deckId);
    dom.deckModalTitle.textContent = deck.name;
    dom.deckModalSub.textContent = `${meta.name} • ${deck.style} • ${deck.tagline}`;
    dom.deckModalBody.innerHTML = `<div class="deck-summary-pills"><span class="sum-pill">${deck.cards.length} Cards</span><span class="sum-pill">12 Units (6× each)</span><span class="sum-pill">8 Spells (2× each)</span><span class="sum-pill">${Data.MAX_ROUNDS} Rounds</span></div>`;
    lines.forEach((line) => {
      const s = document.createElement('div');
      const v = `${line.stages[0].abilityVal}/${line.stages[1].abilityVal}/${line.stages[2].abilityVal}`;
      s.innerHTML = `<h4 class="evo-group-title"><span>${line.origin} • ${line.archetype}</span><span>×6 in deck</span></h4><p class="evo-abil-note">${Data.ABILITIES[line.ability].desc(v)}</p>`;
      const row = document.createElement('div'); row.className = 'evo-row';
      [1, 2, 3].forEach((lv, i) => {
        row.appendChild(Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: lv }));
        if (i < 2) { const ar = document.createElement('span'); ar.className = 'evo-arrow'; ar.textContent = '▶'; row.appendChild(ar); }
      });
      s.appendChild(row); dom.deckModalBody.appendChild(s);
    });
    const spSec = document.createElement('div');
    spSec.innerHTML = `<h4 class="evo-group-title"><span>Spells (4 unique)</span><span>×2 each</span></h4>`;
    const spRow = document.createElement('div'); spRow.className = 'spell-row spell-row--4';
    spells.forEach((sp) => {
      const c = document.createElement('div');
      c.appendChild(Art.createCardElement({ cardId: sp.id, mode: 'preview' }));
      const cap = document.createElement('div'); cap.className = 'spell-caption'; cap.textContent = sp.desc;
      c.appendChild(cap); spRow.appendChild(c);
    });
    spSec.appendChild(spRow); dom.deckModalBody.appendChild(spSec);
    renderRulesTab(); setModalTab('deck'); dom.deckOverlay.classList.remove('hidden');
  }

  function bindEvents() {
    document.querySelectorAll('.faction-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select(); chosenFaction = btn.dataset.faction;
        document.querySelectorAll('.faction-choice').forEach((b) => { const a = b === btn; b.classList.toggle('is-picked', a); b.setAttribute('aria-pressed', String(a)); });
        renderDeckPicker();
      });
    });
    dom.btnPlay.addEventListener('click', () => startMatch(chosenDeckId));
    dom.btnRematch.addEventListener('click', () => startMatch(state ? state.player.deckId : chosenDeckId));
    dom.btnSwitchSide.addEventListener('click', () => { dom.endOverlay.classList.add('hidden'); dom.titleOverlay.classList.remove('hidden'); });
    dom.btnHome.addEventListener('click', () => dom.titleOverlay.classList.remove('hidden'));
    dom.btnMute.addEventListener('click', () => { Audio.setMuted(!Audio.isMuted()); updateMuteIcon(); if (!Audio.isMuted()) Audio.SFX.select(); });
    dom.btnDeck.addEventListener('click', openDeckModal);
    dom.tabDeck.addEventListener('click', () => setModalTab('deck'));
    dom.tabRules.addEventListener('click', () => setModalTab('rules'));
    dom.btnCloseDeck.addEventListener('click', () => dom.deckOverlay.classList.add('hidden'));
    dom.deckOverlay.addEventListener('click', (e) => { if (e.target === dom.deckOverlay) dom.deckOverlay.classList.add('hidden'); });
    dom.playerSlot.addEventListener('click', () => handleLaneClick('player'));
    dom.rivalSlot.addEventListener('click', () => handleLaneClick('rival'));
  }

  initStaticIcons(); bindEvents();
})(window);
