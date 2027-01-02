/* Dinosaurs & Dragons — Collection, Deck List & Deckbuilder UI Controller */
(function (global) {
  'use strict';

  const Data = global.DDData;
  const Col = global.DDCollection;
  const Art = global.DDArt;
  const Audio = global.DDAudio;

  let dom = {};
  let callbacks = {};
  let cardFactionFilter = 'all';
  let cardTypeFilter = 'all';
  let cardFoilFilter = 'all'; // 'all' | 'regular' | 'foil'
  let cardRarityFilter = 'all'; // 'all' | 'common' | 'rare' | 'epic'
  let cardMissingOnly = false;
  let cardSearch = '';
  let expandedUnitId = null;

  let draft = {
    id: null,
    name: 'My Custom Deck',
    faction: 'dinos',
    style: 'Aggro',
    cards: [],
    foils: []
  };
  let builderMsg = '';
  let builderMsgKind = '';
  let cardsToast = '';
  let cardsToastTimer = null;

  function showCardsToast(msg) {
    cardsToast = msg;
    clearTimeout(cardsToastTimer);
    cardsToastTimer = setTimeout(() => { cardsToast = ''; }, 4500);
  }

  const RARITY_GLYPH = { common: '●', rare: '◆', epic: '★' };
  function formatOwned(cardId) {
    const qty = Col.getOwnedCount(cardId);
    return qty === Infinity ? '∞' : `×${qty}`;
  }
  function getEffectiveCap(cardId) {
    const cap = Col.getMaxCopies(cardId);
    const owned = Col.getOwnedCount(cardId);
    return owned === Infinity ? cap : Math.min(cap, owned);
  }
  function notifyWalletChanged() {
    if (global.DDProfileUI && typeof global.DDProfileUI.updateWalletHeader === 'function') {
      global.DDProfileUI.updateWalletHeader();
    }
    if (typeof callbacks.onProfileChanged === 'function') callbacks.onProfileChanged();
  }

  function setTab(tab) {
    const tabs = { cards: dom.tabCards, decks: dom.tabDecks, builder: dom.tabBuilder };
    const bodies = { cards: dom.cardsBody, decks: dom.decksBody, builder: dom.builderBody };
    Object.keys(tabs).forEach((k) => {
      const act = k === tab;
      tabs[k].classList.toggle('is-active', act);
      tabs[k].setAttribute('aria-selected', String(act));
      bodies[k].classList.toggle('hidden', !act);
    });
    if (tab === 'cards') renderCardsTab();
    else if (tab === 'decks') renderDecksTab();
    else renderBuilderTab();
  }

  function renderCardsTab() {
    dom.cardsBody.innerHTML = '';

    const filters = document.createElement('div');
    filters.className = 'col-filter-stack';

    const facRow = document.createElement('div');
    facRow.className = 'col-filter-row';
    [['all', 'All'], ['dinos', 'Dinosaurs'], ['dragons', 'Dragons']].forEach(([val, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `col-chip ${cardFactionFilter === val ? 'is-active' : ''} col-chip--${val}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        cardFactionFilter = val; expandedUnitId = null; renderCardsTab();
      });
      facRow.appendChild(b);
    });

    const catalog = Col.getFactionCardCatalog(cardFactionFilter);

    const typeRow = document.createElement('div');
    typeRow.className = 'col-filter-row';
    [['all', 'All Types'], ['unit', `Units (${catalog.units.length})`], ['spell', `Spells (${catalog.spells.length})`]].forEach(([val, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `col-chip ${cardTypeFilter === val ? 'is-active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        cardTypeFilter = val; expandedUnitId = null; renderCardsTab();
      });
      typeRow.appendChild(b);
    });

    const foilRow = document.createElement('div');
    foilRow.className = 'col-filter-row';
    [['all', 'All Finish'], ['regular', 'Regular'], ['foil', '✦ Foil']].forEach(([val, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `col-chip ${val === 'foil' ? 'col-chip--foil' : ''} ${cardFoilFilter === val ? 'is-active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        cardFoilFilter = val; renderCardsTab();
      });
      foilRow.appendChild(b);
    });

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'dd-input col-search-input';
    searchInput.placeholder = 'Search cards, abilities, effects...';
    searchInput.value = cardSearch;
    searchInput.setAttribute('aria-label', 'Search cards');
    searchInput.addEventListener('input', () => {
      cardSearch = searchInput.value;
      renderResults();
    });

    const rarityRow = document.createElement('div');
    rarityRow.className = 'col-filter-row';
    [['all', 'All Rarities'], ['common', 'Common'], ['rare', 'Rare'], ['epic', 'Epic']].forEach(([val, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `col-chip ${cardRarityFilter === val ? 'is-active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        cardRarityFilter = val; renderCardsTab();
      });
      rarityRow.appendChild(b);
    });
    const missBtn = document.createElement('button');
    missBtn.type = 'button';
    missBtn.className = `col-chip col-chip--missing ${cardMissingOnly ? 'is-active' : ''}`;
    missBtn.textContent = 'Unmaxed';
    missBtn.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      cardMissingOnly = !cardMissingOnly; renderCardsTab();
    });
    rarityRow.appendChild(missBtn);

    filters.appendChild(searchInput);
    filters.appendChild(facRow);
    filters.appendChild(typeRow);
    filters.appendChild(foilRow);
    filters.appendChild(rarityRow);
    dom.cardsBody.appendChild(filters);

    const Prog = global.DDProgression;
    const isSandbox = Col.isUnlimited();
    const banner = document.createElement('div');
    banner.className = 'col-unlimited-banner col-banner-flex';
    const bannerTxt = document.createElement('span');
    bannerTxt.textContent = isSandbox
      ? `Sandbox Mode: All cards & ✦ Foils unlocked (∞). Caps: ${Col.MAX_UNIT_COPIES}/unit, ${Col.MAX_SPELL_COPIES}/spell.`
      : `Shards: ${Prog ? Prog.getProfile().shards : 0} ✧ • All 8 starters free to play!`;
    banner.appendChild(bannerTxt);
    if (Prog && !isSandbox && Prog.getProfile().amber >= Prog.PACK_COSTS.dual && typeof callbacks.onOpenPacks === 'function') {
      const pkBtn = document.createElement('button');
      pkBtn.type = 'button';
      pkBtn.className = 'mini-pill-btn mini-pill-btn--gold';
      pkBtn.textContent = 'Open Pack';
      pkBtn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        dom.overlay.classList.add('hidden');
        callbacks.onOpenPacks();
      });
      banner.appendChild(pkBtn);
    }
    dom.cardsBody.appendChild(banner);

    if (Prog && typeof Prog.getCollectionProgress === 'function') {
      const cp = Prog.getCollectionProgress();
      const tot = Math.max(1, cp.totalCards);
      const uPct = Math.round((cp.unlockedCount / tot) * 100);
      const fPct = Math.round((cp.foilCount / tot) * 100);
      const mPct = Math.round(((cp.maxedCount || 0) / tot) * 100);
      const binder = document.createElement('div');
      binder.className = 'rules-card col-binder-card';
      binder.innerHTML = `
        <div class="binder-bars binder-bars--compact">
          <div class="binder-row">
            <div class="binder-meta"><span>Cards</span><strong>${cp.unlockedCount}/${cp.totalCards}</strong></div>
            <div class="builder-meter-track binder-track"><div class="builder-meter-fill is-ready" style="width:${uPct}%"></div></div>
          </div>
          <div class="binder-row">
            <div class="binder-meta"><span>✦ Foils</span><strong>${cp.foilCount}/${cp.totalCards}</strong></div>
            <div class="builder-meter-track binder-track"><div class="builder-meter-fill binder-fill--foil" style="width:${fPct}%"></div></div>
          </div>
          <div class="binder-row">
            <div class="binder-meta"><span>Maxed</span><strong>${cp.maxedCount || 0}/${cp.totalCards}</strong></div>
            <div class="builder-meter-track binder-track"><div class="builder-meter-fill binder-fill--gold" style="width:${mPct}%"></div></div>
          </div>
        </div>
      `;
      dom.cardsBody.appendChild(binder);
    }

    if (cardsToast) {
      const t = document.createElement('div');
      t.className = 'builder-msg builder-msg--ok';
      t.textContent = cardsToast;
      dom.cardsBody.appendChild(t);
    }

    const resultsWrap = document.createElement('div');
    resultsWrap.id = 'colCardsResults';
    dom.cardsBody.appendChild(resultsWrap);

    function renderResults() {
      resultsWrap.innerHTML = '';
      const q = cardSearch.trim().toLowerCase();
      const matchesMeta = (def) => {
        const rarity = Prog ? Prog.getCardRarity(def.id) : 'common';
        if (cardRarityFilter !== 'all' && rarity !== cardRarityFilter) return false;
        if (cardMissingOnly && !Col.isUnlimited()) {
          const owned = Col.getOwnedCount(def.id);
          if (owned >= Col.getMaxCopies(def.id)) return false;
        }
        if (!q) return true;
        if (def.type === 'unit') {
          const names = def.stages.map((s) => s.name).join(' ');
          const abil = Data.ABILITIES[def.ability] ? `${def.ability} ${Data.ABILITIES[def.ability].label(def.stages[0].abilityVal)} ${Data.ABILITIES[def.ability].desc('')}` : '';
          return `${def.origin} ${def.archetype} ${names} ${abil} ${rarity}`.toLowerCase().includes(q);
        }
        return `${def.name} ${def.shortEffect} ${def.desc} ${rarity}`.toLowerCase().includes(q);
      };
      const units = catalog.units.filter(matchesMeta);
      const spells = catalog.spells.filter(matchesMeta);
      const showFoil = cardFoilFilter === 'foil';
      const previewFoilTag = cardFoilFilter === 'all' ? 'Tap card to inspect Lv.1–3 & craft missing copies' : (showFoil ? 'Showing ✦ Foil variants (alt-art ready)' : 'Showing Regular variants');
      let anyShown = false;

      if (cardTypeFilter === 'all' || cardTypeFilter === 'unit') {
        if (units.length > 0) {
          anyShown = true;
          const h = document.createElement('h4');
          h.className = 'evo-group-title';
          h.innerHTML = `<span>Unit Evolution Lines (${units.length})</span><span>${showFoil ? '✦ Foil' : 'Lv.1–3'}</span>`;
          resultsWrap.appendChild(h);

          const grid = document.createElement('div');
          grid.className = 'col-grid';
          units.forEach((line) => {
            const ownedQty = Col.getOwnedCount(line.id);
            const foilUnlocked = Col.isFoilUnlocked(line.id);
            const rarity = Prog ? Prog.getCardRarity(line.id) : 'common';
            const tile = document.createElement('div');
            tile.className = `col-card-tile col-card-tile--${line.faction} col-rarity--${rarity} ${expandedUnitId === line.id ? 'is-open' : ''} ${ownedQty === 0 ? 'is-unowned' : ''}`;
            const preview = Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: 1, isFoil: showFoil && foilUnlocked });
            tile.appendChild(preview);

            const qty = document.createElement('span');
            qty.className = 'col-qty-badge';
            qty.title = 'Copies owned';
            qty.textContent = formatOwned(line.id);
            tile.appendChild(qty);

            const meta = document.createElement('div');
            meta.className = 'col-tile-meta';
            meta.innerHTML = `<strong>${line.origin}</strong><span class="rarity-lbl rarity-lbl--${rarity}">${RARITY_GLYPH[rarity] || '●'} ${rarity} • ${Data.ABILITIES[line.ability].label(line.stages[0].abilityVal)}</span>`;
            tile.appendChild(meta);

            tile.addEventListener('click', () => {
              Audio.unlock(); Audio.SFX.select();
              expandedUnitId = expandedUnitId === line.id ? null : line.id;
              renderResults();
            });
            grid.appendChild(tile);
          });
          resultsWrap.appendChild(grid);

          if (expandedUnitId && units.some((u) => u.id === expandedUnitId)) {
            const line = Data.UNIT_LINES[expandedUnitId];
            if (line) {
              const ownedQty = Col.getOwnedCount(line.id);
              const foilOk = Col.isFoilUnlocked(line.id);
              const rMeta = Prog ? Prog.getRarityMeta(line.id) : { label: 'Common', craftCost: 40 };
              const detail = document.createElement('div');
              detail.className = 'rules-card col-evo-inspector';
              const vals = `${line.stages[0].abilityVal}/${line.stages[1].abilityVal}/${line.stages[2].abilityVal}`;
              detail.innerHTML = `<h4>${line.origin} • ${rMeta.label} (${Data.FACTIONS[line.faction].name})${showFoil && foilOk ? ' • ✦ FOIL' : ''}</h4><p>${Data.ABILITIES[line.ability].desc(vals)} — Owned: <strong>${formatOwned(line.id)}</strong> • Max ${Col.MAX_UNIT_COPIES}/deck</p>`;
              const row = document.createElement('div');
              row.className = 'evo-row';
              [1, 2, 3].forEach((lv, i) => {
                row.appendChild(Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: lv, isFoil: showFoil && foilOk }));
                if (i < 2) {
                  const ar = document.createElement('span'); ar.className = 'evo-arrow'; ar.textContent = '▶'; row.appendChild(ar);
                }
              });
              detail.appendChild(row);
              const btnRow = document.createElement('div');
              btnRow.className = 'builder-action-row';
              if (global.DDZoom) {
                const zBtn = document.createElement('button');
                zBtn.type = 'button';
                zBtn.className = 'mini-pill-btn mini-pill-btn--gold';
                zBtn.textContent = showFoil && foilOk ? 'Inspect ✦ Foil' : 'Inspect Card';
                zBtn.addEventListener('click', () => global.DDZoom.open({ cardId: line.id, level: 3, isFoil: showFoil && foilOk }));
                btnRow.appendChild(zBtn);
              }
              if (Prog && !isSandbox) {
                if (ownedQty < Col.MAX_UNIT_COPIES) {
                  const cBtn = document.createElement('button');
                  cBtn.type = 'button';
                  cBtn.className = 'mini-pill-btn';
                  cBtn.textContent = `Craft +1 (${rMeta.craftCost} ✧)`;
                  cBtn.disabled = Prog.getProfile().shards < rMeta.craftCost;
                  cBtn.addEventListener('click', () => {
                    Audio.unlock();
                    const res = Prog.craftCard(line.id, false);
                    if (res.ok) { Audio.SFX.spellBuff(); notifyWalletChanged(); renderCardsTab(); }
                    else Audio.SFX.error();
                  });
                  btnRow.appendChild(cBtn);
                }
                if (!foilOk) {
                  const fBtn = document.createElement('button');
                  fBtn.type = 'button';
                  fBtn.className = 'mini-pill-btn mini-pill-btn--foil';
                  fBtn.textContent = `✦ Foil (${Prog.FOIL_CRAFT_COST} ✧)`;
                  fBtn.disabled = Prog.getProfile().shards < Prog.FOIL_CRAFT_COST;
                  fBtn.addEventListener('click', () => {
                    Audio.unlock();
                    const res = Prog.craftCard(line.id, true);
                    if (res.ok) {
                      Audio.SFX.evolve(3);
                      const bMsg = res.newAchievements && res.newAchievements.length
                        ? ` • 🏆 ${res.newAchievements.map((a) => `${a.name} (+${a.rewardAmber}◆)`).join(', ')}`
                        : '';
                      showCardsToast(`Unlocked ✦ ${line.origin} Foil!${bMsg}`);
                      notifyWalletChanged(); renderCardsTab();
                    } else Audio.SFX.error();
                  });
                  btnRow.appendChild(fBtn);
                }
              }
              detail.appendChild(btnRow);
              resultsWrap.appendChild(detail);
            }
          }
        }
      }

      if (cardTypeFilter === 'all' || cardTypeFilter === 'spell') {
        if (spells.length > 0) {
          anyShown = true;
          const h = document.createElement('h4');
          h.className = 'evo-group-title';
          h.innerHTML = `<span>Action Spells (${spells.length})</span><span>Max ${Col.MAX_SPELL_COPIES}/deck</span>`;
          resultsWrap.appendChild(h);

          const grid = document.createElement('div');
          grid.className = 'col-grid col-grid--spells';
          spells.forEach((sp) => {
            const ownedQty = Col.getOwnedCount(sp.id);
            const foilOk = Col.isFoilUnlocked(sp.id);
            const rarity = Prog ? Prog.getCardRarity(sp.id) : 'common';
            const rMeta = Prog ? Prog.getRarityMeta(sp.id) : { craftCost: 40 };
            const tile = document.createElement('div');
            tile.className = `col-card-tile col-card-tile--${sp.faction} col-rarity--${rarity} ${ownedQty === 0 ? 'is-unowned' : ''}`;
            tile.appendChild(Art.createCardElement({ cardId: sp.id, mode: 'preview', isFoil: showFoil && foilOk }));

            const qty = document.createElement('span');
            qty.className = 'col-qty-badge';
            qty.textContent = formatOwned(sp.id);
            tile.appendChild(qty);

            const cap = document.createElement('div');
            cap.className = 'spell-caption';
            cap.innerHTML = `<span class="rarity-lbl rarity-lbl--${rarity}">${RARITY_GLYPH[rarity] || '●'} ${rarity}</span> • ${sp.desc}`;
            tile.appendChild(cap);

            if (Prog && !isSandbox && (ownedQty < Col.MAX_SPELL_COPIES || !foilOk)) {
              const craftBar = document.createElement('div');
              craftBar.className = 'spell-craft-row';
              if (ownedQty < Col.MAX_SPELL_COPIES) {
                const cb = document.createElement('button');
                cb.type = 'button'; cb.className = 'mini-pill-btn';
                cb.textContent = `+1 (${rMeta.craftCost}✧)`;
                cb.disabled = Prog.getProfile().shards < rMeta.craftCost;
                cb.addEventListener('click', (e) => {
                  e.stopPropagation(); Audio.unlock();
                  const res = Prog.craftCard(sp.id, false);
                  if (res.ok) { Audio.SFX.spellBuff(); notifyWalletChanged(); renderCardsTab(); }
                });
                craftBar.appendChild(cb);
              }
              if (!foilOk) {
                const fb = document.createElement('button');
                fb.type = 'button'; fb.className = 'mini-pill-btn mini-pill-btn--foil';
                fb.textContent = `✦ (${Prog.FOIL_CRAFT_COST}✧)`;
                fb.disabled = Prog.getProfile().shards < Prog.FOIL_CRAFT_COST;
                fb.addEventListener('click', (e) => {
                  e.stopPropagation(); Audio.unlock();
                  const res = Prog.craftCard(sp.id, true);
                  if (res.ok) {
                    Audio.SFX.evolve(3);
                    const bMsg = res.newAchievements && res.newAchievements.length
                      ? ` • 🏆 ${res.newAchievements.map((a) => `${a.name} (+${a.rewardAmber}◆)`).join(', ')}`
                      : '';
                    showCardsToast(`Unlocked ✦ ${sp.name} Foil!${bMsg}`);
                    notifyWalletChanged(); renderCardsTab();
                  }
                });
                craftBar.appendChild(fb);
              }
              tile.appendChild(craftBar);
            }

            tile.addEventListener('click', () => {
              if (global.DDZoom) global.DDZoom.open({ cardId: sp.id, isFoil: showFoil && foilOk });
            });
            grid.appendChild(tile);
          });
          resultsWrap.appendChild(grid);
        }
      }

      if (!anyShown) {
        const empty = document.createElement('div');
        empty.className = 'rules-card col-empty-state';
        empty.textContent = 'No cards match your current search or filters.';
        resultsWrap.appendChild(empty);
      } else {
        const hint = document.createElement('p');
        hint.className = 'mp-footnote';
        hint.textContent = previewFoilTag;
        resultsWrap.appendChild(hint);
      }
    }

    renderResults();
  }

  function renderDecksTab() {
    dom.decksBody.innerHTML = '';

    const topRow = document.createElement('div');
    topRow.className = 'col-decks-top';
    const newDinoBtn = document.createElement('button');
    newDinoBtn.type = 'button';
    newDinoBtn.className = 'arcade-btn arcade-btn--dino-cta arcade-btn--sm';
    newDinoBtn.textContent = '+ NEW DINO DECK';
    newDinoBtn.addEventListener('click', () => startNewDeck('dinos'));
    const newDrgBtn = document.createElement('button');
    newDrgBtn.type = 'button';
    newDrgBtn.className = 'arcade-btn arcade-btn--online arcade-btn--sm';
    newDrgBtn.textContent = '+ NEW DRAGON DECK';
    newDrgBtn.addEventListener('click', () => startNewDeck('dragons'));
    topRow.appendChild(newDinoBtn);
    topRow.appendChild(newDrgBtn);
    dom.decksBody.appendChild(topRow);

    const customs = Col.getCustomDecks();
    const hCustom = document.createElement('h4');
    hCustom.className = 'evo-group-title';
    hCustom.innerHTML = `<span>Your Custom Decks (${customs.length})</span><span>Saved in browser</span>`;
    dom.decksBody.appendChild(hCustom);

    if (customs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rules-card';
      empty.innerHTML = `<p>No custom decks yet! Tap <strong>+ New Dino Deck</strong>, <strong>+ New Dragon Deck</strong>, or <strong>Clone</strong> any starter below.</p>`;
      dom.decksBody.appendChild(empty);
    } else {
      customs.forEach((d) => dom.decksBody.appendChild(buildDeckCard(d, true)));
    }

    const allStarters = Data.getDecksByFaction('dinos').concat(Data.getDecksByFaction('dragons'));
    const hStart = document.createElement('h4');
    hStart.className = 'evo-group-title';
    hStart.innerHTML = `<span>Starter Decks (${allStarters.length})</span><span>Clone to customize</span>`;
    dom.decksBody.appendChild(hStart);

    allStarters.forEach((d) => dom.decksBody.appendChild(buildDeckCard(Object.assign({}, d, { foils: [], isCustom: false }), false)));
  }

  function getDeckRecord(deckId) {
    const hist = (global.DDMatchHistory && typeof global.DDMatchHistory.getAll === 'function') ? global.DDMatchHistory.getAll() : [];
    let w = 0; let l = 0;
    hist.forEach((m) => {
      if (m && m.deckId === deckId) {
        if (m.outcome === 'win') w += 1;
        else if (m.outcome === 'lose') l += 1;
      }
    });
    return { w, l, total: w + l };
  }

  function buildDeckCard(deck, isCustom) {
    const rec = getDeckRecord(deck.id);
    const card = document.createElement('div');
    card.className = `deck-list-card deck-list-card--${deck.faction}`;
    const info = document.createElement('div');
    info.className = 'deck-list-info';
    info.innerHTML = `
      <div class="deck-list-badges">
        <span class="deck-opt-style deck-opt-style--${deck.style.toLowerCase()}">${deck.style}</span>
        <span class="sum-pill">${deck.faction === 'dinos' ? 'Dinosaurs' : 'Dragons'}</span>
        ${isCustom ? '<span class="sum-pill sum-pill--custom">Custom</span>' : ''}
        ${rec.total > 0 ? `<span class="sum-pill deck-record-pill">${rec.w}W–${rec.l}L</span>` : ''}
      </div>
      <strong>${deck.name}</strong>
      <span>${deck.cards.length} cards • ${deck.tagline}</span>
    `;

    const actions = document.createElement('div');
    actions.className = 'deck-list-actions';

    const useBtn = document.createElement('button');
    useBtn.type = 'button';
    useBtn.className = 'mini-pill-btn mini-pill-btn--gold';
    useBtn.textContent = 'Use';
    useBtn.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      if (typeof callbacks.onUseDeck === 'function') callbacks.onUseDeck(deck);
      dom.overlay.classList.add('hidden');
    });
    actions.appendChild(useBtn);

    if (isCustom) {
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-pill-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => loadDeckIntoBuilder(deck));
      actions.appendChild(editBtn);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-pill-btn mini-pill-btn--danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        Col.deleteCustomDeck(deck.id);
        if (draft.id === deck.id) {
          draft.id = null;
          builderMsg = `"${deck.name}" was deleted — saving now creates a new deck.`;
          builderMsgKind = 'info';
        }
        if (typeof callbacks.onDecksChanged === 'function') callbacks.onDecksChanged();
        renderDecksTab();
      });
      actions.appendChild(delBtn);
    } else {
      const cloneBtn = document.createElement('button');
      cloneBtn.type = 'button';
      cloneBtn.className = 'mini-pill-btn';
      cloneBtn.textContent = 'Clone';
      cloneBtn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        const cloned = [];
        const used = {};
        let skipped = 0;
        deck.cards.forEach((id) => {
          const cap = getEffectiveCap(id);
          if ((used[id] || 0) < cap) {
            cloned.push(id);
            used[id] = (used[id] || 0) + 1;
          } else {
            skipped += 1;
          }
        });
        draft = {
          id: null,
          name: `${deck.name.slice(0, 16)} Copy`,
          faction: deck.faction,
          style: deck.style,
          cards: cloned,
          foils: Array.isArray(deck.foils) ? deck.foils.filter((id) => Col.isFoilUnlocked(id)) : []
        };
        builderMsg = skipped > 0
          ? `Cloned ${cloned.length}/20 owned copies — add ${skipped} more or craft missing cards! (Starters stay free to play!)`
          : `Cloned "${deck.name}" — tweak cards & tap Save!`;
        builderMsgKind = 'info';
        setTab('builder');
      });
      actions.appendChild(cloneBtn);
    }

    card.appendChild(info);
    card.appendChild(actions);
    return card;
  }

  function startNewDeck(faction) {
    Audio.unlock(); Audio.SFX.select();
    draft = {
      id: null,
      name: faction === 'dinos' ? 'New Dino Deck' : 'New Dragon Deck',
      faction,
      style: 'Aggro',
      cards: [],
      foils: []
    };
    builderMsg = `Pick ${Col.DECK_SIZE} cards (max ${Col.MAX_UNIT_COPIES}/unit, ${Col.MAX_SPELL_COPIES}/spell).`;
    builderMsgKind = 'info';
    setTab('builder');
  }

  function loadDeckIntoBuilder(deck) {
    Audio.unlock(); Audio.SFX.select();
    draft = {
      id: deck.id,
      name: deck.name,
      faction: deck.faction,
      style: deck.style,
      cards: deck.cards.slice(),
      foils: Array.isArray(deck.foils) ? deck.foils.slice() : []
    };
    builderMsg = `Editing "${deck.name}"`;
    builderMsgKind = 'info';
    setTab('builder');
  }

  function toggleDraftFoil(cardId) {
    if (!Col.isFoilUnlocked(cardId)) {
      Audio.SFX.error();
      builderMsg = `Unlock ${cardId} ✦ Foil from battle wins, packs, or crafting first!`;
      builderMsgKind = 'error';
      renderBuilderTab();
      return;
    }
    Audio.unlock(); Audio.SFX.select();
    if (!Array.isArray(draft.foils)) draft.foils = [];
    const idx = draft.foils.indexOf(cardId);
    if (idx >= 0) draft.foils.splice(idx, 1);
    else draft.foils.push(cardId);
    renderBuilderTab();
  }

  function autoFillDraft() {
    const catalog = Col.getFactionCardCatalog(draft.faction);
    const pool = catalog.units.map((u) => u.id);
    const spellPool = catalog.spells.map((s) => s.id);
    const counts = Col.getDeckCardCounts(draft.cards);
    let safety = 0;
    while (draft.cards.length < Col.DECK_SIZE && safety < 200) {
      safety += 1;
      const unitCount = draft.cards.filter((id) => Data.UNIT_LINES[id]).length;
      const list = unitCount < 12 ? pool.concat(spellPool) : spellPool.concat(pool);
      const pick = list.find((id) => (counts[id] || 0) < getEffectiveCap(id));
      if (!pick) break;
      draft.cards.push(pick);
      counts[pick] = (counts[pick] || 0) + 1;
    }
    builderMsg = draft.cards.length < Col.DECK_SIZE
      ? `Filled to ${draft.cards.length}/${Col.DECK_SIZE} (earn more cards or enable Sandbox in Profile!).`
      : `Auto-filled to ${draft.cards.length}/${Col.DECK_SIZE} cards!`;
    builderMsgKind = 'info';
    renderBuilderTab();
  }

  function addCopy(cardId) {
    const cap = getEffectiveCap(cardId);
    const deckCap = Col.getMaxCopies(cardId);
    const current = draft.cards.filter((id) => id === cardId).length;
    if (current >= cap) {
      Audio.SFX.error();
      builderMsg = cap < deckCap
        ? `You own ${cap} copies (win/open packs or craft more!).`
        : `Copy limit reached (max ${deckCap} per ${Data.UNIT_LINES[cardId] ? 'unit' : 'spell'}).`;
      builderMsgKind = 'error';
      renderBuilderTab();
      return;
    }
    if (draft.cards.length >= Col.DECK_SIZE) {
      Audio.SFX.error();
      builderMsg = `Deck already full (${Col.DECK_SIZE}/${Col.DECK_SIZE}). Remove a card first.`;
      builderMsgKind = 'error';
      renderBuilderTab();
      return;
    }
    Audio.unlock(); Audio.SFX.select();
    draft.cards.push(cardId);
    builderMsg = '';
    renderBuilderTab();
  }

  function removeCopy(cardId) {
    const idx = draft.cards.lastIndexOf(cardId);
    if (idx < 0) return;
    Audio.unlock(); Audio.SFX.select();
    draft.cards.splice(idx, 1);
    builderMsg = '';
    renderBuilderTab();
  }

  function renderBuilderTab() {
    dom.builderBody.innerHTML = '';

    const counts = Col.getDeckCardCounts(draft.cards);
    const unitTotal = draft.cards.filter((id) => Data.UNIT_LINES[id]).length;
    const spellTotal = draft.cards.length - unitTotal;
    const isFull = draft.cards.length === Col.DECK_SIZE;

    const box = document.createElement('div');
    box.className = 'rules-card builder-header-box';

    const nameLabel = document.createElement('label');
    nameLabel.className = 'mp-field-label';
    nameLabel.textContent = 'Deck Name';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'dd-input';
    nameInput.maxLength = 22;
    nameInput.value = draft.name;
    nameInput.placeholder = 'My Deck Name';
    nameInput.addEventListener('input', () => { draft.name = nameInput.value; });

    const toggleRow = document.createElement('div');
    toggleRow.className = 'builder-toggle-row';
    [['dinos', 'Dinosaurs'], ['dragons', 'Dragons']].forEach(([fac, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `col-chip col-chip--${fac} ${draft.faction === fac ? 'is-active' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        if (draft.faction === fac) return;
        Audio.unlock(); Audio.SFX.select();
        draft.faction = fac;
        draft.cards = [];
        draft.foils = [];
        draft.id = null;
        draft.name = fac === 'dinos' ? 'New Dino Deck' : 'New Dragon Deck';
        builderMsg = `Switched to ${lbl} — deck cleared.`;
        builderMsgKind = 'info';
        renderBuilderTab();
      });
      toggleRow.appendChild(b);
    });

    const styleSelect = document.createElement('select');
    styleSelect.className = 'dd-select';
    Col.VALID_STYLES.forEach((st) => {
      const opt = document.createElement('option');
      opt.value = st; opt.textContent = st;
      if (draft.style === st) opt.selected = true;
      styleSelect.appendChild(opt);
    });
    styleSelect.addEventListener('change', () => { draft.style = styleSelect.value; });
    toggleRow.appendChild(styleSelect);

    const meterWrap = document.createElement('div');
    meterWrap.className = 'builder-meter-wrap';
    meterWrap.innerHTML = `
      <div class="builder-meter-meta">
        <strong class="${isFull ? 'is-ready' : ''}">${draft.cards.length} / ${Col.DECK_SIZE} Cards</strong>
        <span>${unitTotal} Units • ${spellTotal} Spells • ${Col.isUnlimited() ? '∞ Sandbox' : 'Owned'}</span>
      </div>
      <div class="builder-meter-track">
        <div class="builder-meter-fill ${isFull ? 'is-ready' : ''}" style="width:${Math.min(100, (draft.cards.length / Col.DECK_SIZE) * 100)}%"></div>
      </div>
    `;

    const actionRow = document.createElement('div');
    actionRow.className = 'builder-action-row';
    const fillBtn = document.createElement('button');
    fillBtn.type = 'button'; fillBtn.className = 'mini-pill-btn'; fillBtn.textContent = 'Auto-Fill';
    fillBtn.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); autoFillDraft(); });
    const allFoilBtn = document.createElement('button');
    allFoilBtn.type = 'button'; allFoilBtn.className = 'mini-pill-btn mini-pill-btn--foil'; allFoilBtn.textContent = '✦ All Foil';
    allFoilBtn.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      const cat = Col.getFactionCardCatalog(draft.faction);
      draft.foils = cat.units.map((u) => u.id).concat(cat.spells.map((s) => s.id)).filter((id) => Col.isFoilUnlocked(id));
      renderBuilderTab();
    });
    const noFoilBtn = document.createElement('button');
    noFoilBtn.type = 'button'; noFoilBtn.className = 'mini-pill-btn'; noFoilBtn.textContent = 'Regular';
    noFoilBtn.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); draft.foils = []; renderBuilderTab(); });
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button'; clearBtn.className = 'mini-pill-btn mini-pill-btn--danger'; clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); draft.cards = []; draft.foils = []; builderMsg = ''; renderBuilderTab(); });
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button'; saveBtn.className = 'arcade-btn arcade-btn--play arcade-btn--xs'; saveBtn.textContent = draft.id ? 'UPDATE DECK' : 'SAVE DECK';
    saveBtn.addEventListener('click', () => {
      Audio.unlock();
      const res = Col.saveCustomDeck(draft);
      if (!res.ok) {
        Audio.SFX.error();
        builderMsg = res.error; builderMsgKind = 'error';
        renderBuilderTab();
        return;
      }
      Audio.SFX.evolve(2);
      draft.id = res.deck.id;
      let badgeNote = '';
      if (global.DDProgression && typeof global.DDProgression.recordCustomDeckSaved === 'function') {
        const achRes = global.DDProgression.recordCustomDeckSaved();
        if (achRes && achRes.newAchievements && achRes.newAchievements.length) {
          badgeNote = ` • 🏆 ${achRes.newAchievements.map((a) => `${a.name} (+${a.rewardAmber}◆)`).join(', ')}`;
        }
        notifyWalletChanged();
      }
      builderMsg = `✓ Saved "${res.deck.name}"! Selected for battle.${badgeNote}`;
      builderMsgKind = 'ok';
      if (typeof callbacks.onUseDeck === 'function') callbacks.onUseDeck(res.deck);
      if (typeof callbacks.onDecksChanged === 'function') callbacks.onDecksChanged();
      renderBuilderTab();
    });
    actionRow.appendChild(fillBtn);
    actionRow.appendChild(allFoilBtn);
    actionRow.appendChild(noFoilBtn);
    actionRow.appendChild(clearBtn);
    actionRow.appendChild(saveBtn);

    box.appendChild(nameLabel);
    box.appendChild(nameInput);
    box.appendChild(toggleRow);
    box.appendChild(meterWrap);
    box.appendChild(actionRow);

    if (builderMsg) {
      const msgEl = document.createElement('div');
      msgEl.className = `builder-msg builder-msg--${builderMsgKind || 'info'}`;
      msgEl.textContent = builderMsg;
      box.appendChild(msgEl);
    }
    dom.builderBody.appendChild(box);

    const catalog = Col.getFactionCardCatalog(draft.faction);

    const foilSet = new Set(draft.foils || []);

    const unitHead = document.createElement('h4');
    unitHead.className = 'evo-group-title';
    unitHead.innerHTML = `<span>Units (all ${catalog.units.length} lines)</span><span>Max ${Col.MAX_UNIT_COPIES}/line</span>`;
    dom.builderBody.appendChild(unitHead);

    catalog.units.forEach((line) => {
      const st = line.stages[0];
      const cnt = counts[line.id] || 0;
      const effCap = getEffectiveCap(line.id);
      const foilOk = Col.isFoilUnlocked(line.id);
      const isFoil = foilOk && foilSet.has(line.id);
      const row = document.createElement('div');
      row.className = `builder-row ${cnt > 0 ? 'has-copies' : ''} ${isFoil ? 'is-foil-row' : ''}`;
      row.innerHTML = `
        <img class="builder-thumb" src="${st.art}" alt="${line.origin}" />
        <div class="builder-row-info">
          <strong>${line.origin} <span class="builder-stats">${st.atk}/${st.hp}</span></strong>
          <span>${Data.ABILITIES[line.ability].label(st.abilityVal)} • ${cnt}/${effCap}${Col.isUnlimited() ? '' : ` (own ${formatOwned(line.id)})`}</span>
        </div>
        <button type="button" class="foil-toggle-btn ${isFoil ? 'is-active' : ''}" ${foilOk ? '' : 'disabled'} title="${foilOk ? 'Toggle ✦ Foil finish' : 'Unlock Foil first'}">✦</button>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-op="sub" aria-label="Remove copy" ${cnt <= 0 ? 'disabled' : ''}>−</button>
          <span class="qty-val">${cnt}</span>
          <button type="button" class="qty-btn qty-btn--add" data-op="add" aria-label="Add copy" ${cnt >= effCap ? 'disabled' : ''}>+</button>
        </div>
      `;
      row.querySelector('.foil-toggle-btn').addEventListener('click', () => toggleDraftFoil(line.id));
      row.querySelector('[data-op="sub"]').addEventListener('click', () => removeCopy(line.id));
      row.querySelector('[data-op="add"]').addEventListener('click', () => addCopy(line.id));
      dom.builderBody.appendChild(row);
    });

    const spHead = document.createElement('h4');
    spHead.className = 'evo-group-title';
    spHead.innerHTML = `<span>Spells (all ${catalog.spells.length})</span><span>Max ${Col.MAX_SPELL_COPIES}/spell</span>`;
    dom.builderBody.appendChild(spHead);

    catalog.spells.forEach((sp) => {
      const cnt = counts[sp.id] || 0;
      const effCap = getEffectiveCap(sp.id);
      const foilOk = Col.isFoilUnlocked(sp.id);
      const isFoil = foilOk && foilSet.has(sp.id);
      const row = document.createElement('div');
      row.className = `builder-row ${cnt > 0 ? 'has-copies' : ''} ${isFoil ? 'is-foil-row' : ''}`;
      const badgeClass = `builder-spell-dot builder-spell-dot--${sp.faction}`;
      row.innerHTML = `
        <div class="${badgeClass}">${sp.shortEffect.split(' ')[0]}</div>
        <div class="builder-row-info">
          <strong>${sp.name} <span class="builder-stats">${sp.shortEffect}</span></strong>
          <span>${sp.desc} • ${cnt}/${effCap}${Col.isUnlimited() ? '' : ` (own ${formatOwned(sp.id)})`}</span>
        </div>
        <button type="button" class="foil-toggle-btn ${isFoil ? 'is-active' : ''}" ${foilOk ? '' : 'disabled'} title="${foilOk ? 'Toggle ✦ Foil finish' : 'Unlock Foil first'}">✦</button>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-op="sub" aria-label="Remove copy" ${cnt <= 0 ? 'disabled' : ''}>−</button>
          <span class="qty-val">${cnt}</span>
          <button type="button" class="qty-btn qty-btn--add" data-op="add" aria-label="Add copy" ${cnt >= effCap ? 'disabled' : ''}>+</button>
        </div>
      `;
      row.querySelector('.foil-toggle-btn').addEventListener('click', () => toggleDraftFoil(sp.id));
      row.querySelector('[data-op="sub"]').addEventListener('click', () => removeCopy(sp.id));
      row.querySelector('[data-op="add"]').addEventListener('click', () => addCopy(sp.id));
      dom.builderBody.appendChild(row);
    });
  }

  function init(elements, cbs) {
    dom = elements;
    callbacks = cbs || {};
    dom.tabCards.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('cards'); });
    dom.tabDecks.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('decks'); });
    dom.tabBuilder.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('builder'); });
    dom.btnClose.addEventListener('click', () => dom.overlay.classList.add('hidden'));
    dom.overlay.addEventListener('click', (e) => { if (e.target === dom.overlay) dom.overlay.classList.add('hidden'); });
  }

  function open(initialFaction, initialTab) {
    cardFactionFilter = 'all';
    cardTypeFilter = 'all';
    cardRarityFilter = 'all';
    cardMissingOnly = false;
    cardSearch = '';
    expandedUnitId = null;
    const subEl = global.document && global.document.getElementById('colModalSub');
    if (subEl) {
      subEl.textContent = Col.isUnlimited()
        ? 'Sandbox Mode • All cards & foils unlocked (∞)'
        : 'Collect, craft & build • All 8 starters free';
    }
    if (!draft.id && draft.cards.length === 0 && initialFaction) {
      draft.faction = initialFaction;
      draft.name = initialFaction === 'dinos' ? 'New Dino Deck' : 'New Dragon Deck';
    }
    dom.overlay.classList.remove('hidden');
    setTab(initialTab || 'cards');
  }

  global.DDCollectionUI = { init, open };
})(window);
