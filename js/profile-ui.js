/* Dinosaurs & Dragons — Player Profile, Booster Packs, Quests & Achievements UI */
(function (global) {
  'use strict';

  const Data = global.DDData;
  const Prog = global.DDProgression;
  const Art = global.DDArt;
  const Audio = global.DDAudio;

  let dom = {};
  let callbacks = {};
  let lastPackDrops = null;
  let revealedIdx = new Set();

  function setTab(tab) {
    const tabs = { profile: dom.tabProfile, packs: dom.tabPacks, quests: dom.tabQuests, badges: dom.tabBadges };
    const bodies = { profile: dom.profileBody, packs: dom.packsBody, quests: dom.questsBody, badges: dom.badgesBody };
    Object.keys(tabs).forEach((k) => {
      const act = k === tab;
      tabs[k].classList.toggle('is-active', act);
      tabs[k].setAttribute('aria-selected', String(act));
      bodies[k].classList.toggle('hidden', !act);
    });
    if (tab === 'profile') renderProfileTab();
    else if (tab === 'packs') renderPacksTab();
    else if (tab === 'quests') renderQuestsTab();
    else renderBadgesTab();
  }

  function updateWalletHeader() {
    const p = Prog.getProfile();
    if (dom.amberNum) dom.amberNum.textContent = p.amber;
    if (dom.shardsNum) dom.shardsNum.textContent = p.shards;
    if (dom.levelBadge) dom.levelBadge.textContent = `LV.${p.level}`;
  }

  function renderProfileTab() {
    const p = Prog.getProfile();
    const xpNeed = Prog.xpForNextLevel(p.level);
    const pct = Math.min(100, Math.round((p.xp / xpNeed) * 100));
    const colProg = Prog.getCollectionProgress();
    const winRate = p.stats.games > 0 ? Math.round((p.stats.wins / p.stats.games) * 100) : 0;

    dom.profileBody.innerHTML = '';

    const hero = document.createElement('div');
    hero.className = 'rules-card prof-hero-card';
    hero.innerHTML = `
      <div class="prof-hero-top">
        <div class="avatar-ring theme-${p.avatarFaction} prof-avatar">${p.avatarFaction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest}</div>
        <div class="prof-hero-meta">
          <input class="dd-input prof-name-input" id="profNameInput" type="text" maxlength="16" value="${p.name.replace(/"/g, '&quot;')}" aria-label="Player Name" />
          <div class="prof-title-row">
            <span class="sum-pill sum-pill--custom">${p.title}</span>
            <span class="sum-pill">Lv.${p.level}</span>
          </div>
        </div>
      </div>
      <div class="builder-meter-wrap">
        <div class="builder-meter-meta">
          <strong>XP ${p.xp} / ${xpNeed}</strong>
          <span>Next Level: +50 Amber</span>
        </div>
        <div class="builder-meter-track">
          <div class="builder-meter-fill is-ready" style="width:${pct}%"></div>
        </div>
      </div>
      <div class="prof-avatar-picks">
        <button type="button" class="col-chip col-chip--dinos ${p.avatarFaction === 'dinos' ? 'is-active' : ''}" data-av="dinos">Dino Crest</button>
        <button type="button" class="col-chip col-chip--dragons ${p.avatarFaction === 'dragons' ? 'is-active' : ''}" data-av="dragons">Dragon Crest</button>
      </div>
    `;
    hero.querySelector('#profNameInput').addEventListener('change', (e) => {
      Prog.setName(e.target.value);
      if (callbacks.onProfileChanged) callbacks.onProfileChanged();
    });
    hero.querySelectorAll('[data-av]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.unlock(); Audio.SFX.select();
        Prog.setAvatarFaction(btn.dataset.av);
        renderProfileTab();
        if (callbacks.onProfileChanged) callbacks.onProfileChanged();
      });
    });
    dom.profileBody.appendChild(hero);

    const statsCard = document.createElement('div');
    statsCard.className = 'rules-card';
    statsCard.innerHTML = `
      <h4>Career Stats</h4>
      <div class="prof-stat-grid">
        <div class="stat-tile"><strong>${p.stats.wins}-${p.stats.losses}-${p.stats.draws}</strong><span>W-L-D</span></div>
        <div class="stat-tile"><strong>${winRate}%</strong><span>Win Rate</span></div>
        <div class="stat-tile"><strong>${p.stats.bestStreak}</strong><span>Best Streak</span></div>
        <div class="stat-tile"><strong>${p.stats.evolutions}</strong><span>Evolutions</span></div>
        <div class="stat-tile"><strong>${colProg.unlockedCount}/${colProg.totalCards}</strong><span>Cards Found</span></div>
        <div class="stat-tile"><strong>${colProg.foilCount}/${colProg.totalCards}</strong><span>✦ Foils</span></div>
      </div>
    `;
    dom.profileBody.appendChild(statsCard);

    if (p.unlockedTitles.length > 0) {
      const titleCard = document.createElement('div');
      titleCard.className = 'rules-card';
      titleCard.innerHTML = '<h4>Unlocked Titles</h4>';
      const row = document.createElement('div');
      row.className = 'col-filter-row';
      p.unlockedTitles.forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `col-chip ${p.title === t ? 'is-active' : ''}`;
        b.textContent = t;
        b.addEventListener('click', () => {
          Audio.unlock(); Audio.SFX.select();
          Prog.setTitle(t);
          renderProfileTab();
          if (callbacks.onProfileChanged) callbacks.onProfileChanged();
        });
        row.appendChild(b);
      });
      titleCard.appendChild(row);
      dom.profileBody.appendChild(titleCard);
    }

    const modeCard = document.createElement('div');
    modeCard.className = 'rules-card';
    modeCard.innerHTML = `
      <h4>Collection Mode</h4>
      <p>${p.sandboxAll ? '<strong>Sandbox ON:</strong> All cards &amp; foils temporarily unlocked (∞).' : '<strong>Progression ON:</strong> Win battles &amp; open packs to earn copies, Foils &amp; Shards! All 8 starter decks are always free to play.'}</p>
      <button type="button" class="mini-pill-btn ${p.sandboxAll ? 'mini-pill-btn--gold' : ''}" id="btnToggleSandbox">${p.sandboxAll ? 'Switch to Progression' : 'Enable Sandbox (∞ All)'}</button>
    `;
    modeCard.querySelector('#btnToggleSandbox').addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      Prog.setSandboxMode(!p.sandboxAll);
      renderProfileTab();
      if (callbacks.onProfileChanged) callbacks.onProfileChanged();
    });
    dom.profileBody.appendChild(modeCard);
  }

  function renderPacksTab() {
    const p = Prog.getProfile();
    updateWalletHeader();
    dom.packsBody.innerHTML = '';

    if (lastPackDrops) {
      const stage = document.createElement('div');
      stage.className = 'rules-card pack-reveal-box';
      stage.innerHTML = '<h4>Booster Opened! Tap cards to flip</h4>';
      const row = document.createElement('div');
      row.className = 'pack-reveal-row';
      lastPackDrops.forEach((drop, idx) => {
        const slot = document.createElement('div');
        const isRev = revealedIdx.has(idx);
        slot.className = `pack-card-slot pack-rarity--${drop.rarity} ${isRev ? 'is-flipped' : ''}`;
        if (isRev) {
          slot.appendChild(Art.createCardElement({ cardId: drop.cardId, mode: 'preview', previewLevel: 1, isFoil: drop.isFoil }));
          const tag = document.createElement('span');
          tag.className = 'pack-drop-tag';
          if (drop.convertedShards > 0) tag.textContent = `+${drop.convertedShards} Shards`;
          else if (drop.isNewFoil) tag.textContent = 'NEW ✦ FOIL!';
          else if (drop.isNew) tag.textContent = 'NEW!';
          else tag.textContent = `${drop.rarity.toUpperCase()}`;
          slot.appendChild(tag);
        } else {
          const def = Data.getCardDef(drop.cardId);
          slot.appendChild(Art.createCardBack(def ? def.faction : 'dinos'));
          const tap = document.createElement('span');
          tap.className = 'pack-drop-tag';
          tap.textContent = drop.isFoil ? '✦ TAP' : 'TAP';
          slot.appendChild(tap);
        }
        slot.addEventListener('click', () => {
          if (revealedIdx.has(idx)) {
            if (global.DDZoom) global.DDZoom.open({ cardId: drop.cardId, level: 1, isFoil: drop.isFoil });
            return;
          }
          Audio.unlock();
          if (drop.isFoil || drop.rarity === 'epic') Audio.SFX.evolve(3);
          else if (drop.rarity === 'rare') Audio.SFX.evolve(2);
          else Audio.SFX.draw();
          revealedIdx.add(idx);
          renderPacksTab();
        });
        row.appendChild(slot);
      });
      stage.appendChild(row);
      const btns = document.createElement('div');
      btns.className = 'builder-action-row';
      const revAll = document.createElement('button');
      revAll.type = 'button'; revAll.className = 'mini-pill-btn mini-pill-btn--gold'; revAll.textContent = 'Reveal All';
      revAll.addEventListener('click', () => {
        lastPackDrops.forEach((_, i) => revealedIdx.add(i));
        Audio.unlock(); Audio.SFX.evolve(2);
        renderPacksTab();
      });
      const done = document.createElement('button');
      done.type = 'button'; done.className = 'mini-pill-btn'; done.textContent = 'Done';
      done.addEventListener('click', () => { lastPackDrops = null; revealedIdx.clear(); renderPacksTab(); });
      if (revealedIdx.size < lastPackDrops.length) btns.appendChild(revAll);
      btns.appendChild(done);
      stage.appendChild(btns);
      dom.packsBody.appendChild(stage);
    }

    const packs = [
      { id: 'dual', name: 'Dual Clash Pack', desc: '3 cards (both factions) • 1 Rare+ • 20% Foil chance', cls: 'pack-card--dual', cost: Prog.PACK_COSTS.dual },
      { id: 'dinos', name: 'Emerald Herd Pack', desc: '3 Dinosaur cards • 1 guaranteed Rare+ • 16% Foil', cls: 'pack-card--dinos', cost: Prog.PACK_COSTS.dinos },
      { id: 'dragons', name: 'Crimson Brood Pack', desc: '3 Dragon cards • 1 guaranteed Rare+ • 16% Foil', cls: 'pack-card--dragons', cost: Prog.PACK_COSTS.dragons }
    ];
    packs.forEach((pk) => {
      const card = document.createElement('div');
      card.className = `rules-card pack-shop-card ${pk.cls}`;
      const canBuy = p.amber >= pk.cost;
      card.innerHTML = `
        <div class="pack-shop-info">
          <strong>${pk.name}</strong>
          <span>${pk.desc}</span>
        </div>
        <button type="button" class="arcade-btn arcade-btn--play arcade-btn--xs" ${canBuy ? '' : 'disabled'}>${pk.cost} ◆</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        Audio.unlock();
        const res = Prog.openPack(pk.id);
        if (!res.ok) { Audio.SFX.error(); return; }
        Audio.SFX.evolve(2);
        lastPackDrops = res.drops;
        revealedIdx = new Set();
        if (callbacks.onProfileChanged) callbacks.onProfileChanged();
        renderPacksTab();
      });
      dom.packsBody.appendChild(card);
    });
  }

  function renderQuestsTab() {
    const p = Prog.getProfile();
    updateWalletHeader();
    dom.questsBody.innerHTML = '';

    const note = document.createElement('div');
    note.className = 'col-unlimited-banner';
    note.textContent = `Daily Quests (${p.questsDate}) — Play battles to earn bonus Amber & XP!`;
    dom.questsBody.appendChild(note);

    p.quests.forEach((q) => {
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      const ready = !q.claimed && q.progress >= q.target;
      const card = document.createElement('div');
      card.className = `rules-card quest-card ${q.claimed ? 'is-claimed' : ready ? 'is-ready' : ''}`;
      card.innerHTML = `
        <div class="quest-top">
          <strong>${q.label}</strong>
          <span class="sum-pill">+${q.rewardAmber} ◆ • +${q.rewardXp} XP</span>
        </div>
        <div class="builder-meter-track">
          <div class="builder-meter-fill ${ready || q.claimed ? 'is-ready' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="quest-bottom">
          <span>${q.progress} / ${q.target}</span>
          ${q.claimed ? '<span class="quest-done-lbl">✓ Claimed</span>' : ready ? '<button type="button" class="mini-pill-btn mini-pill-btn--gold">Claim</button>' : '<span>In progress</span>'}
        </div>
      `;
      const btn = card.querySelector('button');
      if (btn) {
        btn.addEventListener('click', () => {
          Audio.unlock();
          const res = Prog.claimQuest(q.id);
          if (res.ok) {
            Audio.SFX.victory();
            if (callbacks.onProfileChanged) callbacks.onProfileChanged();
            renderQuestsTab();
          }
        });
      }
      dom.questsBody.appendChild(card);
    });
  }

  function renderBadgesTab() {
    const p = Prog.getProfile();
    dom.badgesBody.innerHTML = '';
    Prog.ACHIEVEMENTS.forEach((a) => {
      const done = p.achievements.includes(a.id);
      const card = document.createElement('div');
      card.className = `rules-card badge-card ${done ? 'is-unlocked' : 'is-locked'}`;
      card.innerHTML = `
        <div class="badge-row">
          <span class="badge-icon">${done ? '🏆' : '🔒'}</span>
          <div class="badge-meta">
            <strong>${a.name}</strong>
            <span>${a.desc} • Title: <em>${a.title}</em></span>
          </div>
          <span class="sum-pill">+${a.rewardAmber} ◆</span>
        </div>
      `;
      dom.badgesBody.appendChild(card);
    });
  }

  function init(elements, cbs) {
    dom = elements;
    callbacks = cbs || {};
    dom.tabProfile.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('profile'); });
    dom.tabPacks.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('packs'); });
    dom.tabQuests.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('quests'); });
    dom.tabBadges.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); setTab('badges'); });
    dom.btnClose.addEventListener('click', () => dom.overlay.classList.add('hidden'));
    dom.overlay.addEventListener('click', (e) => { if (e.target === dom.overlay) dom.overlay.classList.add('hidden'); });
  }

  function open(initialTab) {
    updateWalletHeader();
    dom.overlay.classList.remove('hidden');
    setTab(initialTab || 'profile');
  }

  global.DDProfileUI = { init, open, updateWalletHeader };
})(window);
