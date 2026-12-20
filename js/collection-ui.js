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
  let expandedUnitId = null;

  let draft = {
    id: null,
    name: 'My Custom Deck',
    faction: 'dinos',
    style: 'Aggro',
    cards: []
  };
  let builderMsg = '';
  let builderMsgKind = '';

  function formatOwned(cardId) {
    const qty = Col.getOwnedCount(cardId);
    return qty === Infinity ? '∞' : `×${qty}`;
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

    filters.appendChild(facRow);
    filters.appendChild(typeRow);
    dom.cardsBody.appendChild(filters);

    const banner = document.createElement('div');
    banner.className = 'col-unlimited-banner';
    banner.textContent = 'All cards unlocked — unlimited copies (∞) available for every deck!';
    dom.cardsBody.appendChild(banner);

    if (cardTypeFilter === 'all' || cardTypeFilter === 'unit') {
      const h = document.createElement('h4');
      h.className = 'evo-group-title';
      h.innerHTML = `<span>Unit Evolution Lines (${catalog.units.length})</span><span>Tap to inspect Lv.1–3</span>`;
      dom.cardsBody.appendChild(h);

      const grid = document.createElement('div');
      grid.className = 'col-grid';
      catalog.units.forEach((line) => {
        const tile = document.createElement('div');
        tile.className = `col-card-tile col-card-tile--${line.faction} ${expandedUnitId === line.id ? 'is-open' : ''}`;
        const preview = Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: 1 });
        tile.appendChild(preview);

        const qty = document.createElement('span');
        qty.className = 'col-qty-badge';
        qty.title = 'Copies owned';
        qty.textContent = formatOwned(line.id);
        tile.appendChild(qty);

        const meta = document.createElement('div');
        meta.className = 'col-tile-meta';
        meta.innerHTML = `<strong>${line.origin}</strong><span>${Data.ABILITIES[line.ability].label(line.stages[0].abilityVal)}</span>`;
        tile.appendChild(meta);

        tile.addEventListener('click', () => {
          Audio.unlock(); Audio.SFX.select();
          expandedUnitId = expandedUnitId === line.id ? null : line.id;
          renderCardsTab();
        });
        grid.appendChild(tile);
      });
      dom.cardsBody.appendChild(grid);

      if (expandedUnitId) {
        const line = Data.UNIT_LINES[expandedUnitId];
        if (line) {
          const detail = document.createElement('div');
          detail.className = 'rules-card col-evo-inspector';
          const vals = `${line.stages[0].abilityVal}/${line.stages[1].abilityVal}/${line.stages[2].abilityVal}`;
          detail.innerHTML = `<h4>${line.origin} • ${line.archetype} (${Data.FACTIONS[line.faction].name})</h4><p>${Data.ABILITIES[line.ability].desc(vals)} — Owned: <strong>${formatOwned(line.id)}</strong></p>`;
          const row = document.createElement('div');
          row.className = 'evo-row';
          [1, 2, 3].forEach((lv, i) => {
            row.appendChild(Art.createCardElement({ cardId: line.id, mode: 'preview', previewLevel: lv }));
            if (i < 2) {
              const ar = document.createElement('span'); ar.className = 'evo-arrow'; ar.textContent = '▶'; row.appendChild(ar);
            }
          });
          detail.appendChild(row);
          dom.cardsBody.appendChild(detail);
        }
      }
    }

    if (cardTypeFilter === 'all' || cardTypeFilter === 'spell') {
      const h = document.createElement('h4');
      h.className = 'evo-group-title';
      h.innerHTML = `<span>Action Spells (${catalog.spells.length})</span><span>Owned: ∞ each</span>`;
      dom.cardsBody.appendChild(h);

      const grid = document.createElement('div');
      grid.className = 'col-grid col-grid--spells';
      catalog.spells.forEach((sp) => {
        const tile = document.createElement('div');
        tile.className = `col-card-tile col-card-tile--${sp.faction}`;
        tile.appendChild(Art.createCardElement({ cardId: sp.id, mode: 'preview' }));

        const qty = document.createElement('span');
        qty.className = 'col-qty-badge';
        qty.textContent = formatOwned(sp.id);
        tile.appendChild(qty);

        const cap = document.createElement('div');
        cap.className = 'spell-caption';
        cap.textContent = sp.desc;
        tile.appendChild(cap);
        grid.appendChild(tile);
      });
      dom.cardsBody.appendChild(grid);
    }
  }

  function renderDecksTab() {
    dom.decksBody.innerHTML = '';

    const topRow = document.createElement('div');
    topRow.className = 'col-decks-top';
    const newDinoBtn = document.createElement('button');
    newDinoBtn.type = 'button';
    newDinoBtn.className = 'arcade-btn arcade-btn--collection arcade-btn--sm';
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

    const hStart = document.createElement('h4');
    hStart.className = 'evo-group-title';
    hStart.innerHTML = `<span>Starter Decks (6)</span><span>Clone to customize</span>`;
    dom.decksBody.appendChild(hStart);

    const allStarters = Data.getDecksByFaction('dinos').concat(Data.getDecksByFaction('dragons'));
    allStarters.forEach((d) => dom.decksBody.appendChild(buildDeckCard(Object.assign({}, d, { isCustom: false }), false)));
  }

  function buildDeckCard(deck, isCustom) {
    const card = document.createElement('div');
    card.className = `deck-list-card deck-list-card--${deck.faction}`;
    const info = document.createElement('div');
    info.className = 'deck-list-info';
    info.innerHTML = `
      <div class="deck-list-badges">
        <span class="deck-opt-style deck-opt-style--${deck.style.toLowerCase()}">${deck.style}</span>
        <span class="sum-pill">${deck.faction === 'dinos' ? 'Dinosaurs' : 'Dragons'}</span>
        ${isCustom ? '<span class="sum-pill sum-pill--custom">Custom</span>' : ''}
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
        draft = {
          id: null,
          name: `${deck.name.slice(0, 16)} Copy`,
          faction: deck.faction,
          style: deck.style,
          cards: deck.cards.slice()
        };
        builderMsg = `Cloned "${deck.name}" — tweak cards & tap Save!`;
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
      cards: []
    };
    builderMsg = `Pick ${Col.DECK_SIZE} ${faction === 'dinos' ? 'Dinosaurs' : 'Dragons'} cards (unlimited copies!).`;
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
      cards: deck.cards.slice()
    };
    builderMsg = `Editing "${deck.name}"`;
    builderMsgKind = 'info';
    setTab('builder');
  }

  function autoFillDraft() {
    const catalog = Col.getFactionCardCatalog(draft.faction);
    const pool = catalog.units.map((u) => u.id);
    const spellPool = catalog.spells.map((s) => s.id);
    let idx = 0;
    while (draft.cards.length < Col.DECK_SIZE) {
      const unitCount = draft.cards.filter((id) => Data.UNIT_LINES[id]).length;
      if (unitCount < 12 && pool.length) {
        draft.cards.push(pool[idx % pool.length]);
      } else if (spellPool.length) {
        draft.cards.push(spellPool[idx % spellPool.length]);
      } else if (pool.length) {
        draft.cards.push(pool[idx % pool.length]);
      } else {
        break;
      }
      idx += 1;
    }
    builderMsg = `Auto-filled to ${draft.cards.length}/${Col.DECK_SIZE} cards!`;
    builderMsgKind = 'info';
    renderBuilderTab();
  }

  function addCopy(cardId) {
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
        <span>${unitTotal} Units • ${spellTotal} Spells • ∞ Owned</span>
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
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button'; clearBtn.className = 'mini-pill-btn mini-pill-btn--danger'; clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); draft.cards = []; builderMsg = ''; renderBuilderTab(); });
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
      builderMsg = `✓ Saved "${res.deck.name}"! Selected for battle.`;
      builderMsgKind = 'ok';
      if (typeof callbacks.onUseDeck === 'function') callbacks.onUseDeck(res.deck);
      if (typeof callbacks.onDecksChanged === 'function') callbacks.onDecksChanged();
      renderBuilderTab();
    });
    actionRow.appendChild(fillBtn);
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

    const unitHead = document.createElement('h4');
    unitHead.className = 'evo-group-title';
    unitHead.innerHTML = `<span>Units (all ${catalog.units.length} lines)</span><span>∞ copies each</span>`;
    dom.builderBody.appendChild(unitHead);

    catalog.units.forEach((line) => {
      const st = line.stages[0];
      const cnt = counts[line.id] || 0;
      const row = document.createElement('div');
      row.className = `builder-row ${cnt > 0 ? 'has-copies' : ''}`;
      row.innerHTML = `
        <img class="builder-thumb" src="${st.art}" alt="${line.origin}" />
        <div class="builder-row-info">
          <strong>${line.origin} <span class="builder-stats">${st.atk}/${st.hp}</span></strong>
          <span>${Data.ABILITIES[line.ability].label(st.abilityVal)} • Owned ${formatOwned(line.id)}</span>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-op="sub" aria-label="Remove copy">−</button>
          <span class="qty-val">${cnt}</span>
          <button type="button" class="qty-btn qty-btn--add" data-op="add" aria-label="Add copy">+</button>
        </div>
      `;
      row.querySelector('[data-op="sub"]').addEventListener('click', () => removeCopy(line.id));
      row.querySelector('[data-op="add"]').addEventListener('click', () => addCopy(line.id));
      dom.builderBody.appendChild(row);
    });

    const spHead = document.createElement('h4');
    spHead.className = 'evo-group-title';
    spHead.innerHTML = `<span>Spells (all ${catalog.spells.length})</span><span>∞ copies each</span>`;
    dom.builderBody.appendChild(spHead);

    catalog.spells.forEach((sp) => {
      const cnt = counts[sp.id] || 0;
      const row = document.createElement('div');
      row.className = `builder-row ${cnt > 0 ? 'has-copies' : ''}`;
      const badgeClass = `builder-spell-dot builder-spell-dot--${sp.faction}`;
      row.innerHTML = `
        <div class="${badgeClass}">${sp.shortEffect.split(' ')[0]}</div>
        <div class="builder-row-info">
          <strong>${sp.name} <span class="builder-stats">${sp.shortEffect}</span></strong>
          <span>${sp.desc} • Owned ${formatOwned(sp.id)}</span>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-op="sub" aria-label="Remove copy">−</button>
          <span class="qty-val">${cnt}</span>
          <button type="button" class="qty-btn qty-btn--add" data-op="add" aria-label="Add copy">+</button>
        </div>
      `;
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
    expandedUnitId = null;
    if (!draft.id && draft.cards.length === 0 && initialFaction) {
      draft.faction = initialFaction;
      draft.name = initialFaction === 'dinos' ? 'New Dino Deck' : 'New Dragon Deck';
    }
    dom.overlay.classList.remove('hidden');
    setTab(initialTab || 'cards');
  }

  global.DDCollectionUI = { init, open };
})(window);
