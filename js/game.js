/* Dinosaurs & Dragons — Core Game State Machine, Anti-Steamroll Combat & Controls */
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
    rivalSlotCrest: document.getElementById('rivalSlotCrest'),

    playerAvatar: document.getElementById('playerAvatar'),
    playerName: document.getElementById('playerName'),
    playerResolveChip: document.getElementById('playerResolveChip'),
    playerDeckIcon: document.getElementById('playerDeckIcon'),
    playerDeckCount: document.getElementById('playerDeckCount'),
    playerHpFill: document.getElementById('playerHpFill'),
    playerHpBadge: document.getElementById('playerHpBadge'),
    playerHpNum: document.getElementById('playerHpNum'),
    playerSlot: document.getElementById('playerSlot'),
    playerSlotCrest: document.getElementById('playerSlotCrest'),

    turnPill: document.getElementById('turnPill'),
    roundLabel: document.getElementById('roundLabel'),
    turnText: document.getElementById('turnText'),
    selectionText: document.getElementById('selectionText'),
    handFan: document.getElementById('handFan'),
    centerCallout: document.getElementById('centerCallout'),

    btnDeck: document.getElementById('btnDeck'),
    btnMute: document.getElementById('btnMute'),
    btnHome: document.getElementById('btnHome'),
    btnCloseDeck: document.getElementById('btnCloseDeck'),

    titleOverlay: document.getElementById('titleOverlay'),
    titleDinoCrest: document.getElementById('titleDinoCrest'),
    titleDragonCrest: document.getElementById('titleDragonCrest'),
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

    dragGhostLayer: document.getElementById('dragGhostLayer')
  };

  let chosenFaction = 'dinos';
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
    dom.titleDinoCrest.innerHTML = Art.ICONS.dinoCrest;
    dom.titleDragonCrest.innerHTML = Art.ICONS.dragonCrest;
    dom.rivalDeckIcon.innerHTML = Art.ICONS.deck;
    dom.playerDeckIcon.innerHTML = Art.ICONS.deck;
    dom.btnDeck.innerHTML = Art.ICONS.deck;
    dom.btnHome.innerHTML = Art.ICONS.home;
    dom.btnCloseDeck.innerHTML = Art.ICONS.close;
    updateMuteIcon();
  }

  function updateMuteIcon() {
    dom.btnMute.innerHTML = Audio.isMuted() ? Art.ICONS.soundOff : Art.ICONS.soundOn;
  }

  function createFighter(faction) {
    return {
      faction,
      hp: Data.STARTING_HP,
      maxHp: Data.STARTING_HP,
      deck: shuffle(Data.STARTING_DECKS[faction]),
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
        const swappedSpell = fighter.hand[0];
        fighter.hand[0] = fighter.deck[unitIdx];
        fighter.deck[unitIdx] = swappedSpell;
      }
    }
  }

  function startMatch(playerFaction) {
    Audio.unlock();
    chosenFaction = playerFaction;
    const aiFaction = playerFaction === 'dinos' ? 'dragons' : 'dinos';

    state = {
      round: 1,
      firstActor: 'player', // Alternates every round: R1 player, R2 ai, R3 player...
      actedThisRound: { player: false, ai: false },
      phase: 'player_turn', // 'player_turn' | 'animating' | 'ai_turn' | 'combat' | 'game_over'
      selectedIdx: -1,
      player: createFighter(playerFaction),
      ai: createFighter(aiFaction),
      stats: {
        evolutions: 0,
        dmgDealt: 0
      }
    };

    drawOpeningHand(state.player);
    drawOpeningHand(state.ai);

    applyFactionTheme(playerFaction, aiFaction);
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.deckOverlay.classList.add('hidden');

    renderAll();
    showCallout('ROUND 1 • YOU FIRST', playerFaction === 'dinos' ? 'green' : 'red');
    Audio.SFX.draw();
  }

  function applyFactionTheme(playerFaction, aiFaction) {
    dom.shell.setAttribute('data-player-faction', playerFaction);

    dom.arenaTopBg.className = `arena-half arena-half--top theme-${aiFaction}`;
    dom.arenaBottomBg.className = `arena-half arena-half--bottom theme-${playerFaction}`;

    dom.rivalAvatar.className = `avatar-ring theme-${aiFaction}`;
    dom.rivalAvatar.innerHTML = aiFaction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.rivalName.textContent = Data.FACTIONS[aiFaction].name;
    dom.rivalHpFill.className = `hp-bar-fill theme-${aiFaction}`;
    dom.rivalHpBadge.classList.toggle('is-green', aiFaction === 'dinos');

    dom.playerAvatar.className = `avatar-ring theme-${playerFaction}`;
    dom.playerAvatar.innerHTML = playerFaction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest;
    dom.playerName.textContent = `You • ${Data.FACTIONS[playerFaction].name}`;
    dom.playerHpFill.className = `hp-bar-fill theme-${playerFaction}`;
    dom.playerHpBadge.classList.toggle('is-green', playerFaction === 'dinos');
  }

  /* ==================== Playability & Tag Helpers ==================== */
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
          tagText: `Evolve +${dAtk}/+${dHp}`,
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

  /* ==================== Visual FX Helpers ==================== */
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
      spark.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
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

    dom.roundLabel.textContent = `R${state.round}`;
    dom.turnPill.classList.remove('is-player', 'is-rival', 'is-clash');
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
      const card = Art.createCardElement({
        cardId: fighter.unit.lineId,
        mode: 'board',
        unitState: fighter.unit
      });
      slot.appendChild(card);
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

      const cardEl = Art.createCardElement({
        cardId,
        mode: 'hand',
        previewLevel: meta.previewLevel,
        tagText: meta.tagText,
        tagKind: meta.tagKind,
        disabled: !meta.playable,
        selected: state.selectedIdx === idx
      });
      wrap.appendChild(cardEl);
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
      dom.selectionText.textContent = 'Clash! Excess damage hits the player.';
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
      const firstHint = state.actedThisRound.ai ? 'Counter rival! ' : '';
      dom.selectionText.textContent = `${firstHint}Tap or drag a card to play`;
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
        const s1 = Data.getUnitStage(def.id, 1);
        const bonusTxt = resolve > 0 ? ` (+${resolve}/+${resolve} Resolve!)` : '';
        dom.selectionText.textContent = `Tap again: Summon ${s1.name} (${s1.atk + resolve}/${s1.hp + resolve})${bonusTxt}`;
      } else if (u.lineId === def.id && u.level < 3) {
        const curStage = Data.getUnitStage(def.id, u.level);
        const nextStage = Data.getUnitStage(def.id, u.level + 1);
        const dAtk = nextStage.atk - curStage.atk;
        const dHp = nextStage.hp - curStage.hp;
        dom.selectionText.textContent = `Tap again: Evolve → ${nextStage.name} (+${dAtk}/+${dHp}, keeps wounds)`;
      } else if (u.lineId === def.id) {
        dom.selectionText.textContent = `Tap again: Apex Surge (+${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP})`;
      } else {
        const s1 = Data.getUnitStage(def.id, 1);
        dom.selectionText.classList.remove('is-action');
        dom.selectionText.classList.add('is-warn');
        const bonusTxt = resolve > 0 ? ` +${resolve}/+${resolve} Resolve` : '';
        dom.selectionText.textContent = `Tap again: Swap Lv.${u.level} for ${s1.name}${bonusTxt}`;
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
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 12) {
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
        if (e.clientY < dropThresholdY) {
          playPlayerCard(info.idx);
        } else {
          renderAll();
        }
      } else {
        if (state.selectedIdx === info.idx) {
          playPlayerCard(info.idx);
        } else {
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
    const isOverPlayZone = clientY < shellRect.top + shellRect.height * 0.68;
    const def = dragState ? Data.getCardDef(dragState.cardId) : null;
    dom.playerSlot.classList.toggle('is-drop-hover', Boolean(isOverPlayZone && def && def.target !== 'enemy_or_player'));
    dom.rivalSlot.classList.toggle('is-drop-hover', Boolean(isOverPlayZone && def && def.target === 'enemy_or_player'));
  }

  function handleLaneClick(side) {
    if (!state || state.phase !== 'player_turn' || state.selectedIdx < 0) return;
    const cardId = state.player.hand[state.selectedIdx];
    const def = Data.getCardDef(cardId);
    if (!def) return;
    if (side === 'player' && def.target !== 'enemy_or_player') {
      playPlayerCard(state.selectedIdx);
    } else if (side === 'rival' && def.target === 'enemy_or_player') {
      playPlayerCard(state.selectedIdx);
    }
  }

  /* ==================== Alternating Turn Loop & Combat ==================== */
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
    await wait(480);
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

    await wait(300);
    await advanceAfterAction();
  }

  async function runAiAction() {
    state.phase = 'ai_turn';
    renderHud();
    renderHand();
    renderSelectionBar();
    await wait(640);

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

    await wait(340);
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

    // Both players have acted — resolve combat!
    await resolveCombatPhase();
    if (checkGameOver()) return;

    await wait(300);
    state.round += 1;
    state.actedThisRound = { player: false, ai: false };
    state.firstActor = state.round % 2 === 1 ? 'player' : 'ai';

    const drawnPl = drawCard(state.player);
    if (drawnPl) newlyDrawnSlot = state.player.hand.length - 1;
    drawCard(state.ai);

    Audio.SFX.draw();

    if (state.firstActor === 'ai') {
      state.phase = 'ai_turn';
      showCallout(`ROUND ${state.round} • RIVAL FIRST`, state.ai.faction === 'dragons' ? 'red' : 'green');
      renderAll();
      await wait(480);
      await runAiAction();
    } else {
      state.phase = 'player_turn';
      showCallout(`ROUND ${state.round} • YOU FIRST`, state.player.faction === 'dinos' ? 'green' : 'red');
      renderAll();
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
          // EVOLVE (stat delta ONLY — wounds persist to stop immortal snowballing!)
          const curStage = Data.getUnitStage(def.id, actor.unit.level);
          const nextStage = Data.getUnitStage(def.id, actor.unit.level + 1);
          const dAtk = nextStage.atk - curStage.atk;
          const dHp = nextStage.hp - curStage.hp;

          actor.unit.level += 1;
          actor.unit.atk = Math.max(1, actor.unit.atk + dAtk);
          actor.unit.maxHp += dHp;
          actor.unit.hp += dHp;
          if (side === 'player') state.stats.evolutions += 1;

          renderLane(side === 'player' ? 'player' : 'rival');
          Audio.SFX.evolve(actor.unit.level);
          pulseAnim(actorSlot, 'anim-evolve', 760);
          spawnSparks(actorSlot, ['#fff4b0', '#ffc93b', ...factionColors], 20);
          spawnFloatNumber(actorSlot, `+${dAtk}/+${dHp}`, 'buff', -24);
          showCallout(`EVOLVE: ${nextStage.name}!`, actor.faction === 'dragons' ? 'red' : 'green');
          actor.discard.push(cardId);
          renderHud();
          await wait(780);
          return;
        }

        // Level 3: Apex Surge (+1/+2, no huge heal!)
        actor.unit.atk += Data.OVERCHARGE_ATK;
        actor.unit.maxHp += Data.OVERCHARGE_HP;
        actor.unit.hp += Data.OVERCHARGE_HP;

        renderLane(side === 'player' ? 'player' : 'rival');
        Audio.SFX.evolve(3);
        pulseAnim(actorSlot, 'anim-evolve', 650);
        spawnSparks(actorSlot, ['#fff4b0', '#ffae33', '#ffffff'], 18);
        spawnFloatNumber(actorSlot, `+${Data.OVERCHARGE_ATK}/+${Data.OVERCHARGE_HP}`, 'buff', -18);
        showCallout('APEX SURGE!', actor.faction === 'dragons' ? 'red' : 'green');
        actor.discard.push(cardId);
        renderHud();
        await wait(660);
        return;
      }

      // Fresh Summon (gains comeback Resolve bonus!)
      if (actor.unit) {
        actor.discard.push(actor.unit.lineId);
      }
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
      if (resolve > 0) {
        spawnFloatNumber(actorSlot, `RESOLVE +${resolve}/+${resolve}`, 'buff', -22);
      }
      if (side === 'ai') {
        showCallout(resolve > 0 ? `${s1.name} (+${resolve})` : s1.name, actor.faction === 'dragons' ? 'red' : 'green');
      }
      renderHud();
      await wait(520);
      return;
    }

    // Spell Resolution
    actor.discard.push(cardId);
    if (def.effectType === 'buff_hp' && actor.unit) {
      actor.unit.maxHp += def.value;
      actor.unit.hp += def.value;
      renderLane(side === 'player' ? 'player' : 'rival');
      Audio.SFX.spellBuff();
      spawnSparks(actorSlot, ['#a8ffbd', '#3be073', '#fff6b8'], 16);
      spawnFloatNumber(actorSlot, `+${def.value} HP`, 'heal', -14);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      renderHud();
      await wait(600);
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
      await wait(600);
      return;
    }

    if (def.effectType === 'damage_enemy') {
      Audio.SFX.spellDamage(actor.faction);
      showCallout(def.name, actor.faction === 'dragons' ? 'red' : 'green');
      if (opponent.unit) {
        opponent.unit.hp -= def.value;
        const wk = def.weaken || 0;
        if (wk > 0) opponent.unit.atk = Math.max(1, opponent.unit.atk - wk);
        spawnSparks(oppSlot, factionColors, 18);
        spawnFloatNumber(oppSlot, wk > 0 ? `-${def.value} • -${wk}⚔` : `-${def.value}`, 'dmg', -12);
        pulseAnim(oppSlot, 'anim-hit', 360);
        shakeScreen(false);
        renderLane(oppSide === 'player' ? 'player' : 'rival');
        await wait(420);
        if (opponent.unit.hp <= 0) {
          await destroyUnit(oppSide);
        }
      } else {
        const faceDmg = def.faceValue || def.value;
        applyPlayerDamage(oppSide, faceDmg, 'spell');
        if (side === 'player') state.stats.dmgDealt += faceDmg;
        renderHud();
        await wait(440);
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
    pulseAnim(slot, 'anim-death', 520);
    spawnSparks(slot, colors, 20);
    await wait(480);
    fighter.discard.push(fighter.unit.lineId);
    fighter.unit = null;
    renderLane(side === 'player' ? 'player' : 'rival');
  }

  function applyPlayerDamage(side, amount, reason) {
    if (amount <= 0) return;
    state[side].hp = Math.max(0, state[side].hp - amount);
    const avatar = getAvatarEl(side === 'player' ? 'player' : 'rival');
    const badge = side === 'player' ? dom.playerHpBadge : dom.rivalHpBadge;
    pulseAnim(avatar, 'is-hit', 440);
    spawnFloatNumber(badge, reason === 'excess' ? `-${amount} EXCESS` : `-${amount}`, reason === 'excess' ? 'excess' : 'dmg', 8);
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
    await wait(300);

    if (plUnit) pulseAnim(dom.playerSlot, 'anim-lunge-up', 460);
    if (aiUnit) pulseAnim(dom.rivalSlot, 'anim-lunge-down', 460);
    await wait(200);

    Audio.SFX.clash();
    shakeScreen(true);

    if (plUnit && aiUnit) {
      const dmgToAiUnit = plUnit.atk;
      const dmgToPlUnit = aiUnit.atk;
      const excessToAi = Math.max(0, dmgToAiUnit - aiUnit.hp);
      const excessToPl = Math.max(0, dmgToPlUnit - plUnit.hp);

      aiUnit.hp -= dmgToAiUnit;
      plUnit.hp -= dmgToPlUnit;

      spawnSparks(dom.rivalSlot, ['#ffe07d', '#ff5722', '#fff'], 14);
      spawnSparks(dom.playerSlot, ['#ffe07d', '#4ce07a', '#fff'], 14);
      spawnFloatNumber(dom.rivalSlot, `-${dmgToAiUnit}`, 'dmg', -12);
      spawnFloatNumber(dom.playerSlot, `-${dmgToPlUnit}`, 'dmg', -12);

      state.stats.dmgDealt += dmgToAiUnit + excessToAi;

      renderLane('rival');
      renderLane('player');
      await wait(380);

      if (excessToAi > 0) applyPlayerDamage('ai', excessToAi, 'excess');
      if (excessToPl > 0) applyPlayerDamage('player', excessToPl, 'excess');
      renderHud();

      const deaths = [];
      if (aiUnit.hp <= 0) deaths.push(destroyUnit('ai'));
      if (plUnit.hp <= 0) deaths.push(destroyUnit('player'));
      if (deaths.length) await Promise.all(deaths);
      else await wait(280);
    } else if (plUnit && !aiUnit) {
      const dmg = plUnit.atk;
      state.stats.dmgDealt += dmg;
      showCallout('DIRECT HIT!', 'green');
      applyPlayerDamage('ai', dmg, 'direct');
      renderHud();
      await wait(500);
    } else if (aiUnit && !plUnit) {
      const dmg = aiUnit.atk;
      showCallout('DIRECT HIT!', 'red');
      applyPlayerDamage('player', dmg, 'direct');
      renderHud();
      await wait(500);
    }
  }

  function checkGameOver() {
    const plDead = state.player.hp <= 0;
    const aiDead = state.ai.hp <= 0;
    if (!plDead && !aiDead) return false;

    state.phase = 'game_over';
    renderHud();
    renderSelectionBar();

    const isWin = aiDead && !plDead;
    const isDraw = aiDead && plDead;

    dom.endCrest.innerHTML = isWin
      ? (state.player.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest)
      : (state.ai.faction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest);

    dom.endTitle.className = `end-title ${isWin ? 'is-win' : isDraw ? 'is-draw' : 'is-lose'}`;
    dom.endTitle.textContent = isWin ? 'VICTORY!' : isDraw ? 'DRAW!' : 'DEFEAT';
    dom.endSubtitle.textContent = isWin
      ? `Your ${Data.FACTIONS[state.player.faction].name} conquered the arena!`
      : isDraw
        ? 'Both titans fell in the final clash.'
        : `The ${Data.FACTIONS[state.ai.faction].name} outlasted you in combat.`;

    dom.endStats.innerHTML = `
      <div class="stat-tile"><strong>${state.round}</strong><span>Rounds</span></div>
      <div class="stat-tile"><strong>${state.stats.evolutions}</strong><span>Evolutions</span></div>
      <div class="stat-tile"><strong>${state.stats.dmgDealt}</strong><span>Dmg Dealt</span></div>
    `;

    setTimeout(() => {
      dom.endOverlay.classList.remove('hidden');
      if (isWin) Audio.SFX.victory();
      else Audio.SFX.defeat();
    }, 450);

    return true;
  }

  /* ==================== Deck & Evolution Codex Modal ==================== */
  function openDeckModal() {
    const faction = state ? state.player.faction : chosenFaction;
    const meta = Data.FACTIONS[faction];
    const lines = Data.getFactionLines(faction);
    const spells = Data.getFactionSpells(faction);

    dom.deckModalTitle.textContent = `${meta.name} — ${meta.deckName}`;
    dom.deckModalSub.textContent = `${Data.STARTING_DECKS[faction].length} cards • 4× unit lines • 2× spells`;
    dom.deckModalBody.innerHTML = '';

    lines.forEach((line) => {
      const section = document.createElement('div');
      section.innerHTML = `<h4 class="evo-group-title"><span>${line.origin} (${line.archetype})</span><span>×4 in deck</span></h4>`;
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
    spellSection.innerHTML = `<h4 class="evo-group-title"><span>Spells</span><span>×2 each in deck</span></h4>`;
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
      });
    });

    dom.btnPlay.addEventListener('click', () => startMatch(chosenFaction));
    dom.btnRematch.addEventListener('click', () => startMatch(state ? state.player.faction : chosenFaction));
    dom.btnSwitchSide.addEventListener('click', () => {
      dom.endOverlay.classList.add('hidden');
      dom.titleOverlay.classList.remove('hidden');
    });

    dom.btnHome.addEventListener('click', () => {
      dom.titleOverlay.classList.remove('hidden');
    });
    dom.btnMute.addEventListener('click', () => {
      Audio.setMuted(!Audio.isMuted());
      updateMuteIcon();
      if (!Audio.isMuted()) Audio.SFX.select();
    });
    dom.btnDeck.addEventListener('click', openDeckModal);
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
