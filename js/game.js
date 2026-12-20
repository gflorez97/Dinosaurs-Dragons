/* Dinosaurs & Dragons — Core Game Loop, Unit Abilities, 8-Round Limit & 4 Decks */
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
    titleDinoCrest: document.getElementById('titleDinoCrest'),
    titleDragonCrest: document.getElementById('titleDragonCrest'),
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

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function initStaticIcons() {
    if (dom.titleDinoCrest) dom.titleDinoCrest.innerHTML = Art.ICONS.dinoCrest;
    if (dom.titleDragonCrest) dom.titleDragonCrest.innerHTML = Art.ICONS.dragonCrest;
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
    if (!decks.some((d) => d.id === chosenDeckId)) {
      chosenDeckId = decks[0].id;
    }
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
        Audio.unlock();
        Audio.SFX.select();
        chosenDeckId = deck.id;
        renderDeckPicker();
      });
      dom.deckPicker.appendChild(btn);
    });
  }

  function createFighter(deckId) {
    const deck = Data.getDeck(deckId);
    return {
      deckId: deck.id,
      deckName: deck.name,
      deckStyle: deck.style,
      faction: deck.faction,
      hp: Data.STARTING_HP,
      maxHp: Data.STARTING_HP,
      deck: shuffle(deck.cards),
      discard: [],
      hand: [],
      unit: null
    };
  }

  function drawCard(fighter) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) return null;
      fighter.deck = shuffle(fighter.discard);
      fighter.discard = [];
    }
    const cardId = fighter.deck.pop();
    fighter.hand.push(cardId);
    return cardId;
  }

  function drawOpeningHand(fighter) {
    for (let i = 0; i < Data.HAND_SIZE; i++) {
      drawCard(fighter);
    }
    const hasUnit = fighter.hand.some((id) => Data.getCardDef(id).type === 'unit');
    if (!hasUnit) {
      const unitIdx = fighter.deck.findIndex((id) => Data.getCardDef(id).type === 'unit');
      if (unitIdx >= 0) {
        const swapped = fighter.hand[0];
        fighter.hand[0] = fighter.deck[unitIdx];
        fighter.deck[unitIdx] = swapped;
      }
    }
  }

  function pickAiDeck(playerFaction) {
    const aiFaction = playerFaction === 'dinos' ? 'dragons' : 'dinos';
    const options = Data.getDecksByFaction(aiFaction);
    return options[Math.floor(Math.random() * options.length)].id;
  }

  function startMatch(playerDeckId) {
    Audio.unlock();
    const pDeck = Data.getDeck(playerDeckId);
    chosenFaction = pDeck.faction;
    chosenDeckId = pDeck.id;
    const aiDeckId = pickAiDeck(pDeck.faction);
    const aDeck = Data.getDeck(aiDeckId);

    state = {
      round: 1,
      firstActor: 'player',
      actedThisRound: { player: false, ai: false },
      phase: 'player_turn',
      selectedIdx: -1,
      player: createFighter(pDeck.id),
      ai: createFighter(aDeck.id),
      stats: {
        evolutions: 0,
        dmgDealt: 0
      }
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

  /* ==================== Playability & Tag Helpers ==================== */
  function isCardPlayable(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return false;
    if (def.type === 'unit') return true;
    if (def.target === 'ally_unit') return Boolean(fighter.unit);
    return true; // self_player & enemy_or_player always playable!
  }

  function getHandCardPreviewMeta(fighter, cardId) {
    const def = Data.getCardDef(cardId);
    if (!def) return { previewLevel: 1, tagText: null, tagKind: null, playable: false };

    if (def.type === 'spell') {
      const playable = isCardPlayable(fighter, cardId);
      return {
        previewLevel: 1,
        tagText: playable ? null : 'Need Unit',
        tagKind: playable ? null : 'blocked',
        playable
      };
    }

    const resolve = Data.getResolveBonus(fighter);

    if (!fighter.unit) {
      return {
        previewLevel: 1,
        tagText: resolve > 0 ? `Resolve +${resolve}/+${resolve}` : null,
        tagKind: resolve > 0 ? 'evolve' : null,
        playable: true
      };
    }
    if (fighter.unit.lineId === def.id) {
      if (fighter.unit.level < 3) {
        const curStage = Data.getUnitStage(def.id, fighter.unit.level);
        const nextStage = Data.getUnitStage(def.id, fighter.unit.level + 1);
        const dAtk = nextStage.atk - curStage.atk;
        const dHp = nextStage.hp - curStage.hp;
        return {
          previewLevel: fighter.unit.level + 1,
          tagText: `Evolve +${dAtk}/+${dHp + Data.EVO_HEAL}`,
          tagKind: 'evolve',
          playable: true
        };
      }
      return {
        previewLevel: 3,
        tagText: `Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`,
        tagKind: 'apex',
        playable: true
      };
    }
    return {
      previewLevel: 1,
      tagText: resolve > 0 ? `Swap (+${resolve}/+${resolve})` : `Swap Lv.${fighter.unit.level}`,
      tagKind: resolve > 0 ? 'evolve' : 'replace',
      playable: true
    };
  }

  function getSlotEl(side) {
    return side === 'player' ? dom.playerSlot : dom.rivalSlot;
  }
  function getAvatarEl(side) {
    return side === 'player' ? dom.playerAvatar : dom.rivalAvatar;
  }
  function getCenterInLayer(el) {
    const shellRect = dom.fxLayer.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left - shellRect.left + rect.width / 2,
      y: rect.top - shellRect.top + rect.height / 2
    };
  }

  /* ==================== Visual FX ==================== */
  function showCallout(text, colorClass) {
    clearTimeout(calloutTimer);
    dom.centerCallout.className = 'center-callout';
    dom.centerCallout.textContent = text;
    void dom.centerCallout.offsetWidth;
    dom.centerCallout.classList.add('is-visible');
    if (colorClass === 'red') dom.centerCallout.classList.add('is-red');
    if (colorClass === 'green') dom.centerCallout.classList.add('is-green');
    calloutTimer = setTimeout(() => {
      dom.centerCallout.classList.remove('is-visible');
    }, 950);
  }

  function spawnFloatNumber(targetEl, text, kind, offsetY = 0) {
    const pos = getCenterInLayer(targetEl);
    const el = document.createElement('div');
    el.className = `float-num float-num--${kind}`;
    el.textContent = text;
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y + offsetY}px`;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function spawnSparks(targetEl, colors, count = 14) {
    const pos = getCenterInLayer(targetEl);
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'burst-spark';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 36 + Math.random() * 58;
      const size = 5 + Math.random() * 7;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      spark.style.left = `${pos.x - size / 2}px`;
      spark.style.top = `${pos.y - size / 2}px`;
      spark.style.background = colors[i % colors.length];
      spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      dom.fxLayer.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    }
  }

  function shakeScreen(big = false) {
    const cls = big ? 'is-shaking-big' : 'is-shaking';
    dom.shell.classList.remove('is-shaking', 'is-shaking-big');
    void dom.shell.offsetWidth;
    dom.shell.classList.add(cls);
    setTimeout(() => dom.shell.classList.remove(cls), 500);
  }

  function pulseAnim(el, cls, ms = 600) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  /* ==================== Armor Helper ==================== */
  function damageUnit(side, rawDmg) {
    const fighter = state[side];
    if (!fighter.unit || rawDmg <= 0) return { dealt: 0, blocked: 0 };
    const def = Data.getCardDef(fighter.unit.lineId);
    const stage = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
    const armor = def && def.ability === 'armor' ? stage.abilityVal : 0;
    const dealt = armor > 0 ? Math.max(1, rawDmg - armor) : rawDmg;
    const blocked = rawDmg - dealt;
    fighter.unit.hp -= dealt;
    return { dealt, blocked };
  }

  /* ==================== Render Functions ==================== */
  function renderAll() {
    if (!state) return;
    renderHud();
    renderLane('rival');
    renderLane('player');
    renderHand();
    renderSelectionBar();
  }

  function renderHud() {
    const pl = state.player;
    const ai = state.ai;

    dom.playerHpNum.textContent = Math.max(0, pl.hp);
    dom.playerHpFill.style.width = `${Math.max(0, (pl.hp / pl.maxHp) * 100)}%`;
    dom.playerHpFill.classList.toggle('is-low', pl.hp <= 9);
    dom.playerDeckCount.textContent = pl.deck.length;

    const plRes = Data.getResolveBonus(pl);
    dom.playerResolveChip.classList.toggle('hidden', plRes <= 0);
    dom.playerResolveChip.textContent = `★+${plRes}`;

    dom.rivalHpNum.textContent = Math.max(0, ai.hp);
    dom.rivalHpFill.style.width = `${Math.max(0, (ai.hp / ai.maxHp) * 100)}%`;
    dom.rivalHpFill.classList.toggle('is-low', ai.hp <= 9);
    dom.rivalDeckCount.textContent = ai.deck.length;

    const aiRes = Data.getResolveBonus(ai);
    dom.rivalResolveChip.classList.toggle('hidden', aiRes <= 0);
    dom.rivalResolveChip.textContent = `★+${aiRes}`;

    dom.rivalHandStrip.innerHTML = '';
    for (let i = 0; i < ai.hand.length; i++) {
      dom.rivalHandStrip.appendChild(Art.createCardBack(ai.faction));
    }

    const isFinal = state.round >= Data.MAX_ROUNDS;
    dom.roundLabel.textContent = isFinal ? `FINAL ${state.round}/${Data.MAX_ROUNDS}` : `R${state.round}/${Data.MAX_ROUNDS}`;
    dom.turnPill.classList.remove('is-player', 'is-rival', 'is-clash', 'is-final');
    if (isFinal) dom.turnPill.classList.add('is-final');
    if (state.phase === 'player_turn') {
      dom.turnPill.classList.add('is-player');
      dom.turnText.textContent = 'YOUR TURN';
    } else if (state.phase === 'ai_turn') {
      dom.turnPill.classList.add('is-rival');
      dom.turnText.textContent = 'RIVAL TURN';
    } else if (state.phase === 'combat') {
      dom.turnPill.classList.add('is-clash');
      dom.turnText.textContent = 'CLASH!';
    } else if (state.phase === 'game_over') {
      dom.turnText.textContent = 'FINISH';
    } else {
      dom.turnText.textContent = 'PLAYING';
    }
  }

  function renderLane(side) {
    const fighterKey = side === 'rival' ? 'ai' : side;
    const fighter = state[fighterKey];
    if (!fighter) return;
    const slot = getSlotEl(side);
    slot.classList.remove('is-target-summon', 'is-target-evolve', 'is-target-damage');

    if (fighter.unit) {
      slot.innerHTML = '';
      slot.appendChild(Art.createCardElement({
        cardId: fighter.unit.lineId,
        mode: 'board',
        unitState: fighter.unit
      }));
    } else {
      const crestSvg = fighter.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
      slot.innerHTML = `
        <div class="slot-empty-ring">
          <span class="slot-crest">${crestSvg}</span>
          <span class="slot-label">${side === 'player' ? 'Your Lane' : 'Rival Lane'}</span>
        </div>
      `;
    }

    if (state.phase === 'player_turn' && state.selectedIdx >= 0) {
      const selId = state.player.hand[state.selectedIdx];
      const def = Data.getCardDef(selId);
      if (def) {
        if (side === 'player' && def.type === 'unit') {
          const isEvolve = state.player.unit && state.player.unit.lineId === def.id;
          slot.classList.add(isEvolve ? 'is-target-evolve' : 'is-target-summon');
        } else if (side === 'player' && def.type === 'spell' && def.target === 'ally_unit' && state.player.unit) {
          slot.classList.add('is-target-summon');
        } else if (side === 'rival' && def.type === 'spell' && def.target === 'enemy_or_player') {
          slot.classList.add('is-target-damage');
        }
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
      wrap.dataset.index = String(idx);

      wrap.appendChild(Art.createCardElement({
        cardId,
        mode: 'hand',
        previewLevel: meta.previewLevel,
        tagText: meta.tagText,
        tagKind: meta.tagKind,
        disabled: !meta.playable,
        selected: state.selectedIdx === idx
      }));
      attachCardPointerHandlers(wrap, idx, cardId, meta.playable);
      dom.handFan.appendChild(wrap);
    });

    newlyDrawnSlot = -1;
  }

  function renderSelectionBar() {
    dom.selectionText.className = 'selection-text';
    dom.selectionText.innerHTML = '';

    if (state.phase === 'game_over') {
      dom.selectionText.textContent = 'Match complete';
      return;
    }
    if (state.phase === 'ai_turn') {
      dom.selectionText.textContent = 'Rival is choosing a card…';
      return;
    }
    if (state.phase === 'combat') {
      dom.selectionText.classList.add('is-action');
      dom.selectionText.textContent = 'Clash! Higher HP after R8 wins.';
      return;
    }
    if (state.phase !== 'player_turn') {
      dom.selectionText.textContent = 'Resolving action…';
      return;
    }

    const anyPlayable = state.player.hand.some((id) => isCardPlayable(state.player, id));
    if (!anyPlayable) {
      dom.selectionText.classList.add('is-warn');
      dom.selectionText.textContent = 'Need a unit.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'deck-cycle-btn';
      btn.textContent = 'Cycle Hand';
      btn.addEventListener('click', handleCyclePass);
      dom.selectionText.appendChild(btn);
      return;
    }

    if (state.selectedIdx < 0) {
      const hint = state.round === Data.MAX_ROUNDS
        ? 'FINAL ROUND! Highest HP wins'
        : state.actedThisRound.ai
          ? 'Counter rival! Tap or drag a card'
          : 'Tap or drag a card to play';
      dom.selectionText.textContent = hint;
      return;
    }

    const cardId = state.player.hand[state.selectedIdx];
    const def = Data.getCardDef(cardId);
    if (!def) return;

    dom.selectionText.classList.add('is-action');
    const resolve = Data.getResolveBonus(state.player);

    if (def.type === 'unit') {
      const u = state.player.unit;
      if (!u) {
        const abil = Data.getUnitAbilityDesc(def.id, 1);
        dom.selectionText.textContent = `${abil}${resolve > 0 ? ` (+${resolve}/+${resolve} Resolve!)` : ''}`;
      } else if (u.lineId === def.id && u.level < 3) {
        const abil = Data.getUnitAbilityDesc(def.id, u.level + 1);
        dom.selectionText.textContent = `Evolve Lv.${u.level + 1}: ${abil}`;
      } else if (u.lineId === def.id) {
        dom.selectionText.textContent = `Apex Surge: +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`;
      } else {
        dom.selectionText.classList.remove('is-action');
        dom.selectionText.classList.add('is-warn');
        dom.selectionText.textContent = `Swap Lv.${u.level} unit for ${Data.getUnitStage(def.id, 1).name}`;
      }
    } else {
      dom.selectionText.textContent = `${def.name}: ${def.desc}`;
    }
  }

  /* ==================== Pointer Input (Tap + Drag) ==================== */
  function attachCardPointerHandlers(wrap, idx, cardId, playable) {
    wrap.addEventListener('pointerdown', (e) => {
      if (state.phase !== 'player_turn') return;
      Audio.unlock();

      if (!playable) {
        Audio.SFX.error();
        showCallout('SUMMON A UNIT FIRST', 'red');
        return;
      }

      e.preventDefault();
      wrap.setPointerCapture(e.pointerId);
      dragState = {
        pointerId: e.pointerId,
        idx,
        cardId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        ghost: null,
        wrapEl: wrap
      };
    });

    wrap.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 12) {
        dragState.moved = true;
        state.selectedIdx = idx;
        renderLane('player');
        renderLane('rival');
        renderSelectionBar();

        wrap.classList.add('is-dragging');
        const meta = getHandCardPreviewMeta(state.player, cardId);
        const ghost = Art.createCardElement({
          cardId,
          mode: 'hand',
          previewLevel: meta.previewLevel,
          tagText: meta.tagText,
          tagKind: meta.tagKind
        });
        ghost.classList.add('drag-ghost');
        dom.dragGhostLayer.appendChild(ghost);
        dragState.ghost = ghost;
      }

      if (dragState.moved && dragState.ghost) {
        dragState.ghost.style.left = `${e.clientX}px`;
        dragState.ghost.style.top = `${e.clientY}px`;
        updateDropHover(e.clientY);
      }
    });

    const endDrag = (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const info = dragState;
      dragState = null;

      dom.playerSlot.classList.remove('is-drop-hover');
      dom.rivalSlot.classList.remove('is-drop-hover');
      if (info.ghost) info.ghost.remove();
      info.wrapEl.classList.remove('is-dragging');

      const shellRect = dom.shell.getBoundingClientRect();
      const dropThresholdY = shellRect.top + shellRect.height * 0.68;

      if (info.moved) {
        if (e.clientY < dropThresholdY) playPlayerCard(info.idx);
        else renderAll();
      } else {
        if (state.selectedIdx === info.idx) playPlayerCard(info.idx);
        else {
          Audio.SFX.select();
          state.selectedIdx = info.idx;
          renderAll();
        }
      }
    };

    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
  }

  function updateDropHover(clientY) {
    const shellRect = dom.shell.getBoundingClientRect();
    const isOver = clientY < shellRect.top + shellRect.height * 0.68;
    const def = dragState ? Data.getCardDef(dragState.cardId) : null;
    dom.playerSlot.classList.toggle('is-drop-hover', Boolean(isOver && def && def.target !== 'enemy_or_player'));
    dom.rivalSlot.classList.toggle('is-drop-hover', Boolean(isOver && def && def.target === 'enemy_or_player'));
  }

  function handleLaneClick(side) {
    if (!state || state.phase !== 'player_turn' || state.selectedIdx < 0) return;
    const def = Data.getCardDef(state.player.hand[state.selectedIdx]);
    if (!def) return;
    if (side === 'player' && def.target !== 'enemy_or_player') playPlayerCard(state.selectedIdx);
    else if (side === 'rival' && def.target === 'enemy_or_player') playPlayerCard(state.selectedIdx);
  }

  /* ==================== Alternating Turn Loop, Abilities & Round Limit ==================== */
  async function handleCyclePass() {
    if (state.phase !== 'player_turn') return;
    state.phase = 'animating';
    const discarded = state.player.hand.splice(0, 1)[0];
    state.player.discard.push(discarded);
    drawCard(state.player);
    newlyDrawnSlot = state.player.hand.length - 1;
    state.actedThisRound.player = true;
    showCallout('CARD CYCLED', 'green');
    Audio.SFX.draw();
    renderAll();
    await wait(460);
    await advanceAfterAction();
  }

  async function playPlayerCard(handIdx) {
    if (!state || state.phase !== 'player_turn') return;
    const cardId = state.player.hand[handIdx];
    if (!cardId || !isCardPlayable(state.player, cardId)) return;

    state.phase = 'animating';
    state.selectedIdx = -1;
    state.player.hand.splice(handIdx, 1);
    state.actedThisRound.player = true;
    renderAll();

    await resolveCardPlay('player', cardId);
    if (checkGameOver()) return;

    await wait(280);
    await advanceAfterAction();
  }

  async function runAiAction() {
    state.phase = 'ai_turn';
    renderHud();
    renderHand();
    renderSelectionBar();
    await wait(620);

    const aiIdx = AI.chooseCardIndex(state);
    state.actedThisRound.ai = true;
    if (aiIdx >= 0 && state.ai.hand[aiIdx]) {
      const cardId = state.ai.hand.splice(aiIdx, 1)[0];
      if (isCardPlayable(state.ai, cardId)) {
        await resolveCardPlay('ai', cardId);
        if (checkGameOver()) return;
      } else {
        state.ai.discard.push(cardId);
      }
    }

    await wait(320);
    await advanceAfterAction();
  }

  async function advanceAfterAction() {
    if (state.actedThisRound.player && !state.actedThisRound.ai) {
      await runAiAction();
      return;
    }
    if (state.actedThisRound.ai && !state.actedThisRound.player) {
      state.phase = 'player_turn';
      renderAll();
      return;
    }

    await resolveCombatPhase();
    if (checkGameOver()) return;

    await resolveEndOfRoundAbilities();
    if (checkGameOver()) return;

    // Check Round Limit! Whoever has more HP after Round MAX wins!
    if (state.round >= Data.MAX_ROUNDS) {
      finishByDecision();
      return;
    }

    await wait(280);
    state.round += 1;
    state.actedThisRound = { player: false, ai: false };
    state.firstActor = state.round % 2 === 1 ? 'player' : 'ai';

    const drawnPl = drawCard(state.player);
    if (drawnPl) newlyDrawnSlot = state.player.hand.length - 1;
    drawCard(state.ai);

    Audio.SFX.draw();
    const isFinal = state.round === Data.MAX_ROUNDS;

    if (state.firstActor === 'ai') {
      state.phase = 'ai_turn';
      showCallout(isFinal ? `FINAL ROUND • RIVAL FIRST` : `R${state.round}/${Data.MAX_ROUNDS} • RIVAL FIRST`, state.ai.faction === 'dragons' ? 'red' : 'green');
      renderAll();
      await wait(480);
      await runAiAction();
    } else {
      state.phase = 'player_turn';
      showCallout(isFinal ? `FINAL ROUND • YOU FIRST` : `R${state.round}/${Data.MAX_ROUNDS} • YOU FIRST`, state.player.faction === 'dinos' ? 'green' : 'red');
      renderAll();
    }
  }

  async function triggerScorchIfPresent(side, lineId, level) {
    const def = Data.getCardDef(lineId);
    if (!def || def.ability !== 'scorch') return;
    const oppSide = side === 'player' ? 'ai' : 'player';
    const opponent = state[oppSide];
    if (!opponent.unit) return;

    const dmg = Data.getUnitStage(lineId, level).abilityVal;
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    const { dealt, blocked } = damageUnit(oppSide, dmg);
    Audio.SFX.spellDamage('dragons');
    spawnSparks(oppSlot, ['#ffd24d', '#ff5a1f', '#cc141c'], 14);
    spawnFloatNumber(oppSlot, blocked > 0 ? `SCORCH -${dealt} (🛡${blocked})` : `SCORCH -${dealt}`, 'dmg', -24);
    pulseAnim(oppSlot, 'anim-hit', 340);
    renderLane(oppSide === 'player' ? 'player' : 'rival');
    if (side === 'player') state.stats.dmgDealt += dealt;
    await wait(380);
    if (opponent.unit.hp <= 0) {
      await destroyUnit(oppSide);
    }
  }

  async function resolveCardPlay(side, cardId) {
    const actor = state[side];
    const oppSide = side === 'player' ? 'ai' : 'player';
    const opponent = state[oppSide];
    const actorSlot = getSlotEl(side === 'player' ? 'player' : 'rival');
    const oppSlot = getSlotEl(oppSide === 'player' ? 'player' : 'rival');
    const def = Data.getCardDef(cardId);
    const factionColors = actor.faction === 'dragons'
      ? ['#ffd466', '#ff6e2b', '#ff2e2e']
      : ['#e8ff99', '#49e075', '#1fa64b'];

    if (def.type === 'unit') {
      if (actor.unit && actor.unit.lineId === def.id) {
        if (actor.unit.level < 3) {
          const curStage = Data.getUnitStage(def.id, actor.unit.level);
          const nextStage = Data.getUnitStage(def.id, actor.unit.level + 1);
          const dAtk = nextStage.atk - curStage.atk;
          const dHp = nextStage.hp - curStage.hp;

          actor.unit.level += 1;
          actor.unit.atk = Math.max(0, actor.unit.atk + dAtk);
          actor.unit.maxHp += dHp;
          actor.unit.hp = Math.min(actor.unit.maxHp, actor.unit.hp + dHp + Data.EVO_HEAL);
          if (side === 'player') state.stats.evolutions += 1;

          renderLane(side === 'player' ? 'player' : 'rival');
          Audio.SFX.evolve(actor.unit.level);
          pulseAnim(actorSlot, 'anim-evolve', 740);
          spawnSparks(actorSlot, ['#fff4b0', '#ffc93b', ...factionColors], 20);
          spawnFloatNumber(actorSlot, `+${dAtk}/+${dHp} • +${Data.EVO_HEAL} HP`, 'buff', -24);
          showCallout(`EVOLVE: ${nextStage.name}!`, actor.faction === 'dragons' ? 'red' : 'green');
          actor.discard.push(cardId);
          renderHud();
          await wait(700);
          await triggerScorchIfPresent(side, def.id, actor.unit.level);
          return;
        }

        // Level 3 Apex Surge (+2/+2 + evo heal!)
        actor.unit.atk += Data.OVERCHARGE_ATK;
        actor.unit.maxHp += Data.OVERCHARGE_HP;
        actor.unit.hp = Math.min(actor.unit.maxHp, actor.unit.hp + Data.OVERCHARGE_HP + Data.EVO_HEAL);
        renderLane(side === 'player' ? 'player' : 'rival');
        Audio.SFX.evolve(3);
        pulseAnim(actorSlot, 'anim-evolve', 640);
        spawnSparks(actorSlot, ['#fff4b0', '#ffae33', '#ffffff'], 18);
        spawnFloatNumber(actorSlot, `+${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, 'buff', -18);
        showCallout('APEX SURGE!', actor.faction === 'dragons' ? 'red' : 'green');
        actor.discard.push(cardId);
        renderHud();
        await wait(620);
        await triggerScorchIfPresent(side, def.id, 3);
        return;
      }

      if (actor.unit) actor.discard.push(actor.unit.lineId);
      const s1 = Data.getUnitStage(def.id, 1);
      const resolve = Data.getResolveBonus(actor);
      actor.unit = {
        lineId: def.id,
        level: 1,
        atk: s1.atk + resolve,
        hp: s1.hp + resolve,
        maxHp: s1.hp + resolve
      };
      renderLane(side === 'player' ? 'player' : 'rival');
      Audio.SFX.summon(actor.faction);
      pulseAnim(actorSlot, 'anim-enter', 400);
      spawnSparks(actorSlot, resolve > 0 ? ['#fff5b0', '#ffcf3d', ...factionColors] : factionColors, resolve > 0 ? 18 : 12);
      if (resolve > 0) spawnFloatNumber(actorSlot, `RESOLVE +${resolve}/+${resolve}`, 'buff', -22);
      if (side === 'ai') showCallout(resolve > 0 ? `${s1.name} (+${resolve})` : s1.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud();
      await wait(480);
      await triggerScorchIfPresent(side, def.id, 1);
      return;
    }

    // Spells
    actor.discard.push(cardId);
    if (def.effectType === 'heal_player') {
      const gained = Math.min(actor.maxHp - actor.hp, def.value);
      actor.hp += gained;
      const badge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
      Audio.SFX.spellBuff();
      spawnSparks(getAvatarEl(side === 'player' ? 'player' : 'rival'), ['#a8ffbd', '#ffe57a', '#fff'], 14);
      spawnFloatNumber(badge, gained > 0 ? `+${gained} LIFE` : 'FULL HP', 'heal', 8);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud();
      await wait(560);
      return;
    }

    if (def.effectType === 'buff_hp' && actor.unit) {
      actor.unit.maxHp += def.value;
      actor.unit.hp += def.value;
      renderLane(side === 'player' ? 'player' : 'rival');
      Audio.SFX.spellBuff();
      spawnSparks(actorSlot, ['#a8ffbd', '#3be073', '#fff6b8'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud();
      await wait(560);
      return;
    }

    if (def.effectType === 'buff_atk' && actor.unit) {
      actor.unit.atk += def.value;
      renderLane(side === 'player' ? 'player' : 'rival');
      Audio.SFX.spellBuff();
      spawnSparks(actorSlot, ['#ffe673', '#ff9933', '#ffffff'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} ATK`, 'buff', -14);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud();
      await wait(560);
      return;
    }

    if (def.effectType === 'damage_enemy') {
      Audio.SFX.spellDamage(actor.faction);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      if (opponent.unit) {
        const { dealt, blocked } = damageUnit(oppSide, def.value);
        const wk = def.weaken || 0;
        if (wk > 0) opponent.unit.atk = Math.max(0, opponent.unit.atk - wk);
        spawnSparks(oppSlot, factionColors, 18);
        const txt = `-${dealt}${wk > 0 ? ` / -${wk} ATK` : ''}${blocked > 0 ? ` (🛡${blocked})` : ''}`;
        spawnFloatNumber(oppSlot, txt, 'dmg', -12);
        pulseAnim(oppSlot, 'anim-hit', 360);
        shakeScreen(false);
        renderLane(oppSide === 'player' ? 'player' : 'rival');
        if (side === 'player') state.stats.dmgDealt += dealt;
        await wait(420);
        if (opponent.unit.hp <= 0) await destroyUnit(oppSide);
      } else {
        const faceDmg = def.faceValue || def.value;
        applyPlayerDamage(oppSide, faceDmg, 'spell');
        if (side === 'player') state.stats.dmgDealt += faceDmg;
        renderHud();
        await wait(420);
      }
    }
  }

  async function destroyUnit(side) {
    const fighter = state[side];
    if (!fighter.unit) return;
    const slot = getSlotEl(side === 'player' ? 'player' : 'rival');
    const colors = fighter.faction === 'dragons'
      ? ['#ff5522', '#ffaa44', '#7a121b']
      : ['#54e37c', '#d8f078', '#0d4a26'];
    Audio.SFX.death();
    pulseAnim(slot, 'anim-death', 500);
    spawnSparks(slot, colors, 20);
    await wait(450);
    fighter.discard.push(fighter.unit.lineId);
    fighter.unit = null;
    renderLane(side === 'player' ? 'player' : 'rival');
  }

  function applyPlayerDamage(side, amount, reason) {
    if (amount <= 0) return;
    state[side].hp = Math.max(0, state[side].hp - amount);
    const avatar = getAvatarEl(side === 'player' ? 'player' : 'rival');
    const badge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
    pulseAnim(avatar, 'is-hit', 420);
    const label = reason === 'excess' ? `-${amount} EXCESS` : reason === 'crush' ? `-${amount} CRUSH` : `-${amount}`;
    spawnFloatNumber(badge, label, reason === 'excess' || reason === 'crush' ? 'excess' : 'dmg', 8);
    spawnSparks(avatar, ['#ff4733', '#ffd266', '#ffffff'], 12);
    Audio.SFX.excessHit();
    shakeScreen(amount >= 5);
  }

  async function resolveCombatPhase() {
    const plUnit = state.player.unit;
    const aiUnit = state.ai.unit;
    if (!plUnit && !aiUnit) return;

    state.phase = 'combat';
    renderHud();
    renderSelectionBar();
    showCallout('CLASH!', 'red');
    await wait(280);

    if (plUnit) pulseAnim(dom.playerSlot, 'anim-lunge-up', 440);
    if (aiUnit) pulseAnim(dom.rivalSlot, 'anim-lunge-down', 440);
    await wait(190);

    Audio.SFX.clash();
    shakeScreen(true);

    if (plUnit && aiUnit) {
      const plDef = Data.getCardDef(plUnit.lineId);
      const aiDef = Data.getCardDef(aiUnit.lineId);
      const plCrush = plDef && plDef.ability === 'crush' ? Data.getUnitStage(plUnit.lineId, plUnit.level).abilityVal : 0;
      const aiCrush = aiDef && aiDef.ability === 'crush' ? Data.getUnitStage(aiUnit.lineId, aiUnit.level).abilityVal : 0;

      const aiHpBefore = aiUnit.hp;
      const plHpBefore = plUnit.hp;
      const plHit = damageUnit('ai', plUnit.atk);
      const aiHit = damageUnit('player', aiUnit.atk);
      const excessToAi = Math.max(0, plHit.dealt - aiHpBefore);
      const excessToPl = Math.max(0, aiHit.dealt - plHpBefore);

      spawnSparks(dom.rivalSlot, ['#ffe07d', '#ff5722', '#fff'], 14);
      spawnSparks(dom.playerSlot, ['#ffe07d', '#4ce07a', '#fff'], 14);
      spawnFloatNumber(dom.rivalSlot, plHit.blocked > 0 ? `-${plHit.dealt} (🛡${plHit.blocked})` : `-${plHit.dealt}`, 'dmg', -12);
      spawnFloatNumber(dom.playerSlot, aiHit.blocked > 0 ? `-${aiHit.dealt} (🛡${aiHit.blocked})` : `-${aiHit.dealt}`, 'dmg', -12);

      state.stats.dmgDealt += plHit.dealt + excessToAi + plCrush;
      renderLane('rival');
      renderLane('player');
      await wait(360);

      if (excessToAi > 0) applyPlayerDamage('ai', excessToAi, 'excess');
      if (excessToPl > 0) applyPlayerDamage('player', excessToPl, 'excess');
      if (plCrush > 0) applyPlayerDamage('ai', plCrush, 'crush');
      if (aiCrush > 0) applyPlayerDamage('player', aiCrush, 'crush');
      renderHud();

      const deaths = [];
      if (aiUnit.hp <= 0) deaths.push(destroyUnit('ai'));
      if (plUnit.hp <= 0) deaths.push(destroyUnit('player'));
      if (deaths.length) await Promise.all(deaths);
      else await wait(260);
    } else if (plUnit && !aiUnit) {
      if (plUnit.atk > 0) {
        state.stats.dmgDealt += plUnit.atk;
        showCallout('DIRECT HIT!', 'green');
        applyPlayerDamage('ai', plUnit.atk, 'direct');
        renderHud();
        await wait(460);
      }
    } else if (aiUnit && !plUnit) {
      if (aiUnit.atk > 0) {
        showCallout('DIRECT HIT!', 'red');
        applyPlayerDamage('player', aiUnit.atk, 'direct');
        renderHud();
        await wait(460);
      }
    }
  }

  async function resolveEndOfRoundAbilities() {
    let triggered = false;
    for (const side of ['player', 'ai']) {
      const fighter = state[side];
      if (!fighter.unit) continue;
      const def = Data.getCardDef(fighter.unit.lineId);
      const st = Data.getUnitStage(fighter.unit.lineId, fighter.unit.level);
      const slot = getSlotEl(side === 'player' ? 'player' : 'rival');

      if (def.ability === 'mend') {
        const gained = Math.min(fighter.maxHp - fighter.hp, st.abilityVal);
        if (gained > 0) {
          fighter.hp += gained;
          spawnFloatNumber(side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge, `MEND +${gained}`, 'heal', 8);
          triggered = true;
        }
      } else if (def.ability === 'grow' || def.ability === 'stoke') {
        fighter.unit.atk += st.abilityVal;
        spawnFloatNumber(slot, `+${st.abilityVal} ATK`, 'buff', -22);
        renderLane(side === 'player' ? 'player' : 'rival');
        triggered = true;
      }
    }
    if (triggered) {
      Audio.SFX.spellBuff();
      renderHud();
      await wait(440);
    }
  }

  function finishByDecision() {
    const plHp = state.player.hp;
    const aiHp = state.ai.hp;
    const outcome = plHp > aiHp ? 'win' : plHp < aiHp ? 'lose' : 'draw';
    showEndScreen(outcome, `Round ${Data.MAX_ROUNDS} Complete! Final HP: ${plHp} vs ${aiHp}`);
  }

  function checkGameOver() {
    const plDead = state.player.hp <= 0;
    const aiDead = state.ai.hp <= 0;
    if (!plDead && !aiDead) return false;
    const outcome = aiDead && !plDead ? 'win' : plDead && !aiDead ? 'lose' : 'draw';
    showEndScreen(outcome, outcome === 'win' ? 'Knockout victory!' : outcome === 'lose' ? 'Your life dropped to zero.' : 'Double knockout!');
    return true;
  }

  function showEndScreen(outcome, subtitle) {
    state.phase = 'game_over';
    renderHud();
    renderSelectionBar();

    const isWin = outcome === 'win';
    const isDraw = outcome === 'draw';
    dom.endCrest.innerHTML = isWin
      ? (state.player.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest)
      : (state.ai.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest);
    dom.endTitle.className = `end-title ${isWin ? 'is-win' : isDraw ? 'is-draw' : 'is-lose'}`;
    dom.endTitle.textContent = isWin ? 'VICTORY!' : isDraw ? 'DRAW!' : 'DEFEAT';
    dom.endSubtitle.textContent = subtitle;

    dom.endStats.innerHTML = `
      <div class="stat-tile"><strong>${state.round}/${Data.MAX_ROUNDS}</strong><span>Rounds</span></div>
      <div class="stat-tile"><strong>${state.stats.evolutions}</strong><span>Evolutions</span></div>
      <div class="stat-tile"><strong>${state.stats.dmgDealt}</strong><span>Dmg Dealt</span></div>
    `;

    setTimeout(() => {
      dom.endOverlay.classList.remove('hidden');
      if (isWin) Audio.SFX.victory();
      else Audio.SFX.defeat();
    }, 420);
  }

  /* ==================== Deck & Evolution Codex Modal ==================== */
  function setModalTab(tab) {
    const isDeck = tab === 'deck';
    dom.tabDeck.classList.toggle('is-active', isDeck);
    dom.tabRules.classList.toggle('is-active', !isDeck);
    dom.tabDeck.setAttribute('aria-selected', String(isDeck));
    dom.tabRules.setAttribute('aria-selected', String(!isDeck));
    dom.deckModalBody.classList.toggle('hidden', !isDeck);
    dom.rulesModalBody.classList.toggle('hidden', isDeck);
  }

  function renderRulesTab() {
    dom.rulesModalBody.innerHTML = `
      <div class="rules-card">
        <h4>Turn Order &amp; 8-Round Clock</h4>
        <p>Play <strong>1 of 3 cards</strong> to end your turn; first player alternates each round. After both play, units clash simultaneously. If no one hits 0 HP by the end of <strong>Round ${Data.MAX_ROUNDS}</strong>, the higher HP player wins!</p>
      </div>
      <div class="rules-card">
        <h4>Evolution (Lv.1 → Lv.2 → Lv.3)</h4>
        <p>Play the same unit type to evolve it into a stronger stage with epic new art &amp; frames. Evolving grants the stat jump <strong>plus +${Data.EVO_HEAL} bonus HP heal</strong> (remaining wounds stay). Lv.3 duplicates trigger <strong>Apex +${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}</strong>.</p>
      </div>
      <div class="rules-card">
        <h4>Combat, Excess &amp; Resolve</h4>
        <p>Extra damage beyond an opposing unit's HP hurts the rival player. Every <strong>${Data.RESOLVE_STEP_HP} HP lost</strong> gives freshly summoned units <strong>+1/+1 Resolve</strong> (max +${Data.MAX_RESOLVE_BONUS}/+${Data.MAX_RESOLVE_BONUS}).</p>
      </div>
      <div class="rules-card">
        <h4>Unit Abilities</h4>
        <div class="abil-glossary">
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--scorch"><span class="ability-icon">${Art.ICONS.flame}</span>Scorch</span><span>On play/evolve, deals damage to the enemy unit.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--crush"><span class="ability-icon">${Art.ICONS.bolt}</span>Crush</span><span>Clashing into a unit deals bonus damage to rival HP.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--armor"><span class="ability-icon">${Art.ICONS.shield}</span>Armor</span><span>Reduces hit damage from combat &amp; spells (min 1).</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--mend"><span class="ability-icon">${Art.ICONS.heart}</span>Mend</span><span>Heals your player HP after surviving each round.</span></div>
          <div class="abil-gloss-row"><span class="ability-chip ability-chip--stoke"><span class="ability-icon">${Art.ICONS.upArrow}</span>Stoke / Grow</span><span>Starts low ATK, gains Attack every round in play.</span></div>
        </div>
      </div>
    `;
  }

  function openDeckModal() {
    const deckId = state ? state.player.deckId : chosenDeckId;
    const deck = Data.getDeck(deckId);
    const meta = Data.FACTIONS[deck.faction];
    const lines = Data.getDeckUniqueUnits(deckId);
    const spells = Data.getDeckUniqueSpells(deckId);

    dom.deckModalTitle.textContent = deck.name;
    dom.deckModalSub.textContent = `${meta.name} • ${deck.style} • ${deck.tagline}`;
    dom.deckModalBody.innerHTML = `
      <div class="deck-summary-pills">
        <span class="sum-pill">${deck.cards.length} Cards</span>
        <span class="sum-pill">8 Units (4× each)</span>
        <span class="sum-pill">6 Spells (2× each)</span>
        <span class="sum-pill">${Data.MAX_ROUNDS} Rounds Max</span>
      </div>
    `;

    lines.forEach((line) => {
      const section = document.createElement('div');
      const v1 = line.stages[0].abilityVal;
      const v2 = line.stages[1].abilityVal;
      const v3 = line.stages[2].abilityVal;
      section.innerHTML = `
        <h4 class="evo-group-title"><span>${line.origin} • ${line.archetype}</span><span>×4 in deck</span></h4>
        <p class="evo-abil-note">${Data.ABILITIES[line.ability].desc(`${v1}/${v2}/${v3}`)}</p>
      `;
      const row = document.createElement('div');
      row.className = 'evo-row';
      [1, 2, 3].forEach((lv, i) => {
        row.appendChild(Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: lv }));
        if (i < 2) {
          const arrow = document.createElement('span');
          arrow.className = 'evo-arrow';
          arrow.textContent = '▶';
          row.appendChild(arrow);
        }
      });
      section.appendChild(row);
      dom.deckModalBody.appendChild(section);
    });

    const spellSection = document.createElement('div');
    spellSection.innerHTML = `<h4 class="evo-group-title"><span>Spells</span><span>×2 each</span></h4>`;
    const spellRow = document.createElement('div');
    spellRow.className = 'spell-row';
    spells.forEach((sp) => {
      const col = document.createElement('div');
      col.appendChild(Art.createCardElement({ cardId: sp.id, mode: 'preview' }));
      const cap = document.createElement('div');
      cap.className = 'spell-caption';
      cap.textContent = sp.desc;
      col.appendChild(cap);
      spellRow.appendChild(col);
    });
    spellSection.appendChild(spellRow);
    dom.deckModalBody.appendChild(spellSection);

    renderRulesTab();
    setModalTab('deck');
    dom.deckOverlay.classList.remove('hidden');
  }

  /* ==================== Event Wiring ==================== */
  function bindEvents() {
    document.querySelectorAll('.faction-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.unlock();
        Audio.SFX.select();
        chosenFaction = btn.dataset.faction;
        document.querySelectorAll('.faction-choice').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-picked', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderDeckPicker();
      });
    });

    dom.btnPlay.addEventListener('click', () => startMatch(chosenDeckId));
    dom.btnRematch.addEventListener('click', () => startMatch(state ? state.player.deckId : chosenDeckId));
    dom.btnSwitchSide.addEventListener('click', () => {
      dom.endOverlay.classList.add('hidden');
      dom.titleOverlay.classList.remove('hidden');
    });

    dom.btnHome.addEventListener('click', () => dom.titleOverlay.classList.remove('hidden'));
    dom.btnMute.addEventListener('click', () => {
      Audio.setMuted(!Audio.isMuted());
      updateMuteIcon();
      if (!Audio.isMuted()) Audio.SFX.select();
    });
    dom.btnDeck.addEventListener('click', openDeckModal);
    dom.tabDeck.addEventListener('click', () => setModalTab('deck'));
    dom.tabRules.addEventListener('click', () => setModalTab('rules'));
    dom.btnCloseDeck.addEventListener('click', () => dom.deckOverlay.classList.add('hidden'));
    dom.deckOverlay.addEventListener('click', (e) => {
      if (e.target === dom.deckOverlay) dom.deckOverlay.classList.add('hidden');
    });

    dom.playerSlot.addEventListener('click', () => handleLaneClick('player'));
    dom.rivalSlot.addEventListener('click', () => handleLaneClick('rival'));
  }

  initStaticIcons();
  bindEvents();
})(window);
