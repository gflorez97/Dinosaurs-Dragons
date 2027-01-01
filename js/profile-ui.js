/* Dinosaurs & Dragons — Player Profile, Booster Packs, Quests, Badges & Backup UI */
(function (global) {
  'use strict';

  const Data = global.DDData;
  const Prog = global.DDProgression;
  const Art = global.DDArt;
  const Audio = global.DDAudio;

  let dom = {};
  let callbacks = {};
  let lastPackDrops = null;
  let lastPackPityHit = false;
  let revealedIdx = new Set();
  let toastMsg = '';
  let toastKind = 'ok';
  let toastTimer = null;
  let resetArmed = false;
  let resetTimer = null;
  let lastExportedCode = '';

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, kind, rerenderFn) {
    toastMsg = msg;
    toastKind = kind || 'ok';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastMsg = ''; }, 5000);
    if (typeof rerenderFn === 'function') rerenderFn();
  }

  function formatBadgeNotice(newAchievements) {
    if (!newAchievements || !newAchievements.length) return '';
    return `🏆 Unlocked: ${newAchievements.map((a) => `${a.name} (+${a.rewardAmber}◆, "${a.title}")`).join(', ')}`;
  }

  function renderBinderBarsHtml(colProg) {
    const tot = Math.max(1, colProg.totalCards);
    const unlockedPct = Math.round((colProg.unlockedCount / tot) * 100);
    const foilPct = Math.round((colProg.foilCount / tot) * 100);
    const maxedPct = Math.round(((colProg.maxedCount || 0) / tot) * 100);
    return `
      <div class="binder-bars">
        <div class="binder-row">
          <div class="binder-meta"><span>Cards Found</span><strong>${colProg.unlockedCount}/${colProg.totalCards}</strong></div>
          <div class="builder-meter-track binder-track"><div class="builder-meter-fill is-ready" style="width:${unlockedPct}%"></div></div>
        </div>
        <div class="binder-row">
          <div class="binder-meta"><span>✦ Foils</span><strong>${colProg.foilCount}/${colProg.totalCards}</strong></div>
          <div class="builder-meter-track binder-track"><div class="builder-meter-fill binder-fill--foil" style="width:${foilPct}%"></div></div>
        </div>
        <div class="binder-row">
          <div class="binder-meta"><span>Maxed Copies</span><strong>${colProg.maxedCount || 0}/${colProg.totalCards}</strong></div>
          <div class="builder-meter-track binder-track"><div class="builder-meter-fill binder-fill--gold" style="width:${maxedPct}%"></div></div>
        </div>
      </div>
    `;
  }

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
    const storageOk = Prog.isStorageAvailable();
    const goal = Prog.getNextGoal();

    dom.profileBody.innerHTML = '';

    if (toastMsg) {
      const t = document.createElement('div');
      t.className = `builder-msg builder-msg--${toastKind}`;
      t.textContent = toastMsg;
      dom.profileBody.appendChild(t);
    }

    const hero = document.createElement('div');
    hero.className = 'rules-card prof-hero-card';
    hero.innerHTML = `
      <div class="prof-hero-top">
        <div class="avatar-ring theme-${p.avatarFaction} prof-avatar">${p.avatarFaction === 'dragons' ? Art.ICONS.dragonCrest : Art.ICONS.dinoCrest}</div>
        <div class="prof-hero-meta">
          <input class="dd-input prof-name-input" id="profNameInput" type="text" maxlength="16" value="${escapeHtml(p.name)}" aria-label="Player Name" />
          <div class="prof-title-row">
            <span class="sum-pill sum-pill--custom">${escapeHtml(p.title)}</span>
            <span class="sum-pill">Lv.${p.level}</span>
            <span class="save-status-pill ${storageOk ? 'is-ok' : 'is-warn'}" title="${storageOk ? 'Progress saves automatically in this browser.' : 'Storage blocked (Private/Incognito mode) — export a save code to keep progress.'}">${storageOk ? '✓ Auto-Saved' : '⚠ Storage Off'}</span>
          </div>
        </div>
      </div>
      <div class="builder-meter-wrap">
        <div class="builder-meter-meta">
          <strong>XP ${p.xp} / ${xpNeed}</strong>
          <span>Next Level: +50 ◆</span>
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
    hero.querySelector('#profNameInput').addEventListener('input', (e) => {
      Prog.setName(e.target.value);
      if (callbacks.onProfileChanged) callbacks.onProfileChanged();
    });
    hero.querySelector('#profNameInput').addEventListener('blur', (e) => {
      const saved = Prog.setName(e.target.value);
      e.target.value = saved;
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

    // Next Goal clickable teaser
    const goalCard = document.createElement('button');
    goalCard.type = 'button';
    goalCard.className = `rules-card next-goal-card ${goal.pct >= 100 ? 'is-ready' : ''}`;
    goalCard.innerHTML = `
      <div class="next-goal-top">
        <strong>${goal.kind === 'gift' ? '🎁' : goal.kind === 'quest' ? '✅' : '✨'} ${escapeHtml(goal.label)}</strong>
        <span class="sum-pill sum-pill--custom">${escapeHtml(goal.tab.toUpperCase())} ▸</span>
      </div>
      <div class="builder-meter-track binder-track"><div class="builder-meter-fill ${goal.pct >= 100 ? 'is-ready' : 'binder-fill--gold'}" style="width:${goal.pct}%"></div></div>
      <span class="next-goal-sub">${escapeHtml(goal.sub)}</span>
    `;
    goalCard.addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      setTab(goal.tab);
    });
    dom.profileBody.appendChild(goalCard);

    // Career Stats + Win-Streak Milestone + Collection Binder Bars
    const favFac = Prog.getFavoriteFaction();
    const topDeckInfo = Prog.getTopDeckId();
    const topDeckObj = topDeckInfo && global.DDCollection ? global.DDCollection.getAnyDeck(topDeckInfo.id) : null;
    const curStreak = Math.max(0, Number(p.stats.streak) || 0);
    const nextBonus = Math.min(25, Math.max(2, curStreak + 1) * 5);
    const streakGoal = 3;
    const streakPillTxt = curStreak >= 3
      ? `🔥 ${curStreak} Win Streak (+${Math.min(25, curStreak * 5)}◆/win!)`
      : `Win Streak: ${curStreak}/${streakGoal} • Next win: +${nextBonus >= 10 ? `${nextBonus}◆ bonus` : 'starts streak'}`;

    const statsCard = document.createElement('div');
    statsCard.className = 'rules-card';
    statsCard.innerHTML = `
      <h4>Career Stats &amp; Binder</h4>
      <div class="prof-stat-grid">
        <div class="stat-tile"><strong>${p.stats.wins}-${p.stats.losses}-${p.stats.draws}</strong><span>W-L-D</span></div>
        <div class="stat-tile"><strong>${winRate}%</strong><span>Win Rate</span></div>
        <div class="stat-tile"><strong>${p.stats.bestStreak}</strong><span>Best Streak</span></div>
        <div class="stat-tile"><strong>${p.stats.evolutions}</strong><span>Evolutions</span></div>
        <div class="stat-tile"><strong>${p.stats.packsOpened}</strong><span>Packs</span></div>
        <div class="stat-tile"><strong>${p.achievements.length}/${Prog.ACHIEVEMENTS.length}</strong><span>Badges</span></div>
      </div>
      <div class="streak-milestone-pill ${curStreak >= 2 ? 'is-hot' : ''}">${streakPillTxt}</div>
      ${renderBinderBarsHtml(colProg)}
      <p class="prof-extra-meta">Favorite: <strong>${escapeHtml(favFac)}</strong>${topDeckObj ? ` • Top Deck: <strong>${escapeHtml(topDeckObj.name)}</strong> (${topDeckInfo.wins}W)` : ''}</p>
    `;
    dom.profileBody.appendChild(statsCard);

    // Recent Matches mini-log (last 5 duels)
    const hist = (global.DDMatchHistory && typeof global.DDMatchHistory.getAll === 'function') ? global.DDMatchHistory.getAll().slice(0, 5) : [];
    if (hist.length > 0) {
      const hCard = document.createElement('div');
      hCard.className = 'rules-card';
      hCard.innerHTML = '<h4>Recent Battles</h4>';
      const list = document.createElement('div');
      list.className = 'prof-history-list';
      hist.forEach((m) => {
        const row = document.createElement('div');
        row.className = `prof-hist-row prof-hist--${m.outcome || 'draw'}`;
        row.innerHTML = `<strong>${m.outcome === 'win' ? 'WIN' : m.outcome === 'lose' ? 'LOSS' : 'DRAW'}</strong><span>${escapeHtml(m.deckName || 'Deck')} vs ${escapeHtml(m.opponentDeckName || 'Rival')}</span><small>${m.finalHp}-${m.opponentFinalHp} HP • R${m.round || '?'}</small>`;
        list.appendChild(row);
      });
      hCard.appendChild(list);
      dom.profileBody.appendChild(hCard);
    }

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

    // Save Backup & Restore (localStorage portability across browsers/devices)
    const backupCard = document.createElement('div');
    backupCard.className = 'rules-card save-backup-card';
    backupCard.innerHTML = `
      <h4>Save Backup &amp; Transfer</h4>
      <p>Your progress is stored <strong>in this browser</strong> (local storage). Copy a Save Code or download a <code>.json</code> file to back up or move to another device.</p>
      <div class="builder-action-row">
        <button type="button" class="mini-pill-btn mini-pill-btn--gold" id="btnCopySave">Copy Save Code</button>
        <button type="button" class="mini-pill-btn" id="btnDownloadSave">Download .json</button>
        <button type="button" class="mini-pill-btn" id="btnImportFile">Import .json</button>
        <input type="file" id="saveFileInput" accept=".json,application/json,text/plain" class="hidden" />
      </div>
      <textarea class="dd-input save-code-input" id="saveCodeBox" rows="2" placeholder="Paste DD2:... save code here to restore..." aria-label="Save Code">${escapeHtml(lastExportedCode)}</textarea>
      <div class="builder-action-row save-backup-bottom">
        <button type="button" class="mini-pill-btn" id="btnRestoreCode">Restore Code</button>
        <button type="button" class="mini-pill-btn ${resetArmed ? 'mini-pill-btn--reset-armed' : 'mini-pill-btn--danger'}" id="btnResetProgress">${resetArmed ? 'Confirm Reset?' : 'Reset Progress'}</button>
      </div>
    `;
    const codeBox = backupCard.querySelector('#saveCodeBox');
    const fileInput = backupCard.querySelector('#saveFileInput');

    backupCard.querySelector('#btnCopySave').addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      try {
        const code = Prog.exportSaveString();
        lastExportedCode = code;
        if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
          global.navigator.clipboard.writeText(code).catch(() => {});
        }
        showToast('Save Code copied (and shown in box below)!', 'ok', renderProfileTab);
      } catch (_e) {
        showToast('Could not export save code.', 'error', renderProfileTab);
      }
    });

    backupCard.querySelector('#btnDownloadSave').addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      try {
        const json = JSON.stringify(Prog.exportSaveData(), null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const safeDay = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `dinosaurs-dragons-save-${safeDay}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Backup .json downloaded!', 'ok', renderProfileTab);
      } catch (_e) {
        showToast('Download failed — use Copy Save Code instead.', 'error', renderProfileTab);
      }
    });

    backupCard.querySelector('#btnImportFile').addEventListener('click', () => {
      Audio.unlock(); Audio.SFX.select();
      fileInput.click();
    });
    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = Prog.importSaveString(String(reader.result || ''));
        if (!res.ok) {
          Audio.SFX.error();
          showToast(res.error, 'error', renderProfileTab);
          return;
        }
        Audio.SFX.evolve(2);
        lastPackDrops = null;
        lastExportedCode = '';
        if (callbacks.onProgressRestored) callbacks.onProgressRestored();
        else if (callbacks.onProfileChanged) callbacks.onProfileChanged();
        showToast(`Restored ${res.name} (Lv.${res.level}, ${res.amber}◆${res.decksCount ? `, ${res.decksCount} decks` : ''})!`, 'ok', renderProfileTab);
      };
      reader.readAsText(f);
      fileInput.value = '';
    });

    backupCard.querySelector('#btnRestoreCode').addEventListener('click', () => {
      Audio.unlock();
      const rawCode = codeBox.value;
      const res = Prog.importSaveString(rawCode);
      if (!res.ok) {
        Audio.SFX.error();
        lastExportedCode = rawCode;
        showToast(res.error, 'error', renderProfileTab);
        return;
      }
      Audio.SFX.evolve(2);
      lastPackDrops = null;
      lastExportedCode = '';
      if (callbacks.onProgressRestored) callbacks.onProgressRestored();
      else if (callbacks.onProfileChanged) callbacks.onProfileChanged();
      showToast(`Restored ${res.name} (Lv.${res.level}, ${res.amber}◆${res.decksCount ? `, ${res.decksCount} decks` : ''})!`, 'ok', renderProfileTab);
    });

    backupCard.querySelector('#btnResetProgress').addEventListener('click', () => {
      Audio.unlock();
      if (!resetArmed) {
        resetArmed = true;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { resetArmed = false; }, 5000);
        Audio.SFX.select();
        renderProfileTab();
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false;
      Prog.resetAllProgress();
      lastPackDrops = null;
      lastExportedCode = '';
      Audio.SFX.draw();
      if (callbacks.onProgressRestored) callbacks.onProgressRestored();
      else if (callbacks.onProfileChanged) callbacks.onProfileChanged();
      showToast('Progress reset to a fresh starter kit.', 'info', renderProfileTab);
    });

    dom.profileBody.appendChild(backupCard);
  }

  function renderPacksTab() {
    const p = Prog.getProfile();
    updateWalletHeader();
    dom.packsBody.innerHTML = '';

    if (toastMsg) {
      const t = document.createElement('div');
      t.className = `builder-msg builder-msg--${toastKind}`;
      t.textContent = toastMsg;
      dom.packsBody.appendChild(t);
    }

    // Transparent Epic Pity Counter
    const pity = Math.max(0, Number(p.epicPity) || 0);
    const limit = Prog.EPIC_PITY_LIMIT || 5;
    const pityArmed = pity >= limit - 1;
    const pityPct = Math.min(100, Math.round((pity / limit) * 100));
    const pityCard = document.createElement('div');
    pityCard.className = `rules-card pity-bar-card ${pityArmed ? 'is-armed' : ''}`;
    pityCard.innerHTML = `
      <div class="builder-meter-meta">
        <strong>${pityArmed ? '★ NEXT PACK GUARANTEES AN EPIC!' : `Epic Pity: ${pity} / ${limit}`}</strong>
        <span>${pityArmed ? 'Ready!' : `${limit - pity} packs max`}</span>
      </div>
      <div class="builder-meter-track binder-track">
        <div class="builder-meter-fill binder-fill--epic" style="width:${pityArmed ? 100 : pityPct}%"></div>
      </div>
    `;
    dom.packsBody.appendChild(pityCard);

    if (lastPackDrops) {
      const stage = document.createElement('div');
      stage.className = 'rules-card pack-reveal-box';
      stage.innerHTML = `<h4>Booster Opened! Tap cards to flip${lastPackPityHit ? ' <span class="sum-pill pity-hit-pill">★ PITY EPIC!</span>' : ''}</h4>`;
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
          if (Audio.SFX.packFlip) Audio.SFX.packFlip(drop.rarity);
          else if (drop.isFoil || drop.rarity === 'epic') Audio.SFX.evolve(3);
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
      done.addEventListener('click', () => { lastPackDrops = null; lastPackPityHit = false; revealedIdx.clear(); renderPacksTab(); });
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
        Audio.SFX.evolve(res.epicHit ? 3 : 2);
        lastPackDrops = res.drops;
        lastPackPityHit = Boolean(res.epicPityHit);
        revealedIdx = new Set();
        const notes = [];
        if (res.epicPityHit) notes.push('★ Epic Pity triggered!');
        const badgeTxt = formatBadgeNotice(res.newAchievements);
        if (badgeTxt) notes.push(badgeTxt);
        if (notes.length) showToast(notes.join(' • '), 'ok');
        if (callbacks.onProfileChanged) callbacks.onProfileChanged();
        renderPacksTab();
      });
      dom.packsBody.appendChild(card);
    });
  }

  function renderQuestsTab() {
    const p = Prog.getProfile();
    const streak = Prog.getLoginStreakInfo();
    updateWalletHeader();
    dom.questsBody.innerHTML = '';

    if (toastMsg) {
      const t = document.createElement('div');
      t.className = `builder-msg builder-msg--${toastKind}`;
      t.textContent = toastMsg;
      dom.questsBody.appendChild(t);
    }

    // Visual 7-Day Login Streak Ladder
    const ladderCard = document.createElement('div');
    ladderCard.className = `rules-card quest-card streak-card ${streak.ready ? 'is-ready' : 'is-claimed'}`;
    const chipsHtml = streak.rewards.map((rw) => {
      const done = rw.day <= streak.streakDay;
      const isNext = streak.ready && rw.day === streak.nextDay;
      const cls = `streak-day ${done ? 'is-done' : ''} ${isNext ? 'is-today' : ''} ${rw.day === 7 ? 'is-jackpot' : ''}`;
      return `<div class="${cls}"><strong>D${rw.day}</strong><span>${rw.label}</span></div>`;
    }).join('');
    ladderCard.innerHTML = `
      <div class="quest-top">
        <strong>🎁 7-Day Login Streak</strong>
        <span class="sum-pill sum-pill--custom">${streak.claimedToday ? `Day ${streak.streakDay}/7 Claimed` : `Day ${streak.nextDay}/7 Ready`}</span>
      </div>
      <div class="streak-ladder">${chipsHtml}</div>
      <div class="quest-bottom">
        <span>${streak.ready
          ? (streak.missedReset ? 'Welcome back! Restarted at Day 1 (nothing lost).' : `Claim Day ${streak.nextDay} reward now!`)
          : 'Come back tomorrow to advance your streak!'}</span>
        ${streak.ready ? `<button type="button" class="mini-pill-btn mini-pill-btn--gold" id="btnClaimDaily">Claim Day ${streak.nextDay}</button>` : '<span class="quest-done-lbl">✓ Claimed</span>'}
      </div>
    `;
    const giftBtn = ladderCard.querySelector('#btnClaimDaily');
    if (giftBtn) {
      giftBtn.addEventListener('click', () => {
        Audio.unlock();
        const res = Prog.claimDailyGift();
        if (res.ok) {
          Audio.SFX.victory();
          let cardNote = '';
          if (res.cardDrop) {
            const def = Data.getCardDef(res.cardDrop.cardId);
            const nm = def ? (def.type === 'unit' ? def.origin : def.name) : res.cardDrop.cardId;
            cardNote = res.cardDrop.convertedShards > 0
              ? ` & ${nm} (dupe → +${res.cardDrop.convertedShards}✧)`
              : ` & ${nm}${res.cardDrop.isFoil ? ' ✦ FOIL!' : ''}`;
          }
          const bTxt = formatBadgeNotice(res.newAchievements);
          showToast(`Day ${res.streakDay}: +${res.amber}◆${cardNote}${bTxt ? ` • ${bTxt}` : ''}`, 'ok');
          if (callbacks.onProfileChanged) callbacks.onProfileChanged();
          renderQuestsTab();
        }
      });
    }
    dom.questsBody.appendChild(ladderCard);

    const note = document.createElement('div');
    note.className = 'col-unlimited-banner';
    note.textContent = `Daily Quests (${p.questsDate}) — First win each day grants +${Prog.FIRST_WIN_BONUS_AMBER} ◆ bonus!`;
    dom.questsBody.appendChild(note);

    p.quests.forEach((q) => {
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      const ready = !q.claimed && q.progress >= q.target;
      const card = document.createElement('div');
      card.className = `rules-card quest-card ${q.claimed ? 'is-claimed' : ready ? 'is-ready' : ''}`;
      card.innerHTML = `
        <div class="quest-top">
          <strong>${escapeHtml(q.label)}</strong>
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
            const bTxt = formatBadgeNotice(res.newAchievements);
            showToast(`Claimed +${res.amber}◆ & +${res.xp} XP${res.levelsGained ? ` • ★ LEVEL UP (+${res.levelsGained * 50}◆)!` : ''}${bTxt ? ` • ${bTxt}` : ''}`, 'ok');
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
    const total = Prog.ACHIEVEMENTS.length;
    const doneCount = p.achievements.filter((id) => Prog.ACHIEVEMENTS.some((a) => a.id === id)).length;
    const pct = Math.round((doneCount / Math.max(1, total)) * 100);
    dom.badgesBody.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'rules-card';
    head.innerHTML = `
      <div class="builder-meter-meta">
        <strong>Unlocked ${doneCount} / ${total} Badges</strong>
        <span>${pct}% complete</span>
      </div>
      <div class="builder-meter-track binder-track">
        <div class="builder-meter-fill binder-fill--gold" style="width:${pct}%"></div>
      </div>
    `;
    dom.badgesBody.appendChild(head);

    Prog.ACHIEVEMENTS.forEach((a) => {
      const done = p.achievements.includes(a.id);
      const card = document.createElement('div');
      card.className = `rules-card badge-card ${done ? 'is-unlocked' : 'is-locked'}`;
      card.innerHTML = `
        <div class="badge-row">
          <span class="badge-icon">${done ? '🏆' : '🔒'}</span>
          <div class="badge-meta">
            <strong>${escapeHtml(a.name)}</strong>
            <span>${escapeHtml(a.desc)} • Title: <em>${escapeHtml(a.title)}</em></span>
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
    dom.tabProfile.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); resetArmed = false; setTab('profile'); });
    dom.tabPacks.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); resetArmed = false; setTab('packs'); });
    dom.tabQuests.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); resetArmed = false; setTab('quests'); });
    dom.tabBadges.addEventListener('click', () => { Audio.unlock(); Audio.SFX.select(); resetArmed = false; setTab('badges'); });
    dom.btnClose.addEventListener('click', () => { resetArmed = false; dom.overlay.classList.add('hidden'); });
    dom.overlay.addEventListener('click', (e) => { if (e.target === dom.overlay) { resetArmed = false; dom.overlay.classList.add('hidden'); } });
  }

  function open(initialTab) {
    resetArmed = false;
    updateWalletHeader();
    dom.overlay.classList.remove('hidden');
    setTab(initialTab || 'profile');
  }

  global.DDProfileUI = { init, open, updateWalletHeader };
})(window);
