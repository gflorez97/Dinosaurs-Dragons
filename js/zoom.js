/* Dinosaurs & Dragons — Card Zoom Inspector (Long-Press / Right-Click / Info Tap) */
(function (global) {
  'use strict';

  let overlayEl = null;
  let bodyEl = null;
  let titleEl = null;
  let subEl = null;

  function ensureModal() {
    if (overlayEl) return;
    overlayEl = global.document.getElementById('zoomOverlay');
    bodyEl = global.document.getElementById('zoomBody');
    titleEl = global.document.getElementById('zoomTitle');
    subEl = global.document.getElementById('zoomSub');
    const closeBtn = global.document.getElementById('btnCloseZoom');
    if (!overlayEl) return;
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlayEl.addEventListener('click', (e) => { if (e.target === overlayEl) close(); });
    global.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlayEl && !overlayEl.classList.contains('hidden')) close();
    });
  }

  function open(options) {
    ensureModal();
    if (!overlayEl || !bodyEl) return;
    const Data = global.DDData;
    const Art = global.DDArt;
    const Audio = global.DDAudio;
    const { cardId, level = 1, unitState = null, isFoil = false, isChilled = false } = options || {};
    const def = Data.getCardDef(cardId);
    if (!def) return;

    if (Audio && Audio.SFX) { Audio.unlock(); Audio.SFX.select(); }

    const isUnit = def.type === 'unit';
    const showLevel = isUnit ? (unitState ? unitState.level : Math.max(1, Math.min(3, level))) : 1;

    if (titleEl) {
      titleEl.textContent = isUnit ? Data.getUnitStage(def.id, showLevel).name : def.name;
    }
    if (subEl) {
      const facName = Data.FACTIONS[def.faction].name;
      const foilTxt = isFoil ? ' • ✦ FOIL' : '';
      subEl.textContent = isUnit
        ? `${facName} • ${def.origin} • ${def.archetype}${foilTxt}`
        : `${facName} • Action Spell${foilTxt}`;
    }

    bodyEl.innerHTML = '';

    const hero = global.document.createElement('div');
    hero.className = 'zoom-hero-wrap';
    hero.appendChild(Art.createCardElement({
      cardId: def.id,
      mode: 'zoom',
      previewLevel: showLevel,
      unitState,
      isFoil,
      isChilled
    }));
    bodyEl.appendChild(hero);

    const infoCard = global.document.createElement('div');
    infoCard.className = 'rules-card zoom-info-card';
    if (isUnit) {
      const vals = def.stages.map((s) => s.abilityVal).join('/');
      const abilName = Data.ABILITIES[def.ability].label(Data.getUnitStage(def.id, showLevel).abilityVal);
      const abilDesc = Data.ABILITIES[def.ability].desc(def.ability === 'grow' || def.ability === 'scorch' || def.ability === 'crush' || def.ability === 'armor' || def.ability === 'mend' || def.ability === 'riptide' || def.ability === 'thorns' || def.ability === 'cleave' ? vals : 1);
      infoCard.innerHTML = `
        <h4>${abilName}${isChilled ? ' (CHILLED — Silenced!)' : ''}</h4>
        <p>${abilDesc}</p>
        ${unitState && unitState.tempSwift ? '<p class="zoom-status-ok">✦ First Strike active this clash (Swift!) — strikes before rival.</p>' : ''}
        ${unitState && unitState.evadeReady && !isChilled ? '<p class="zoom-status-ok">✦ Evade is armed: dodges the next hit for 0 DMG!</p>' : ''}
        ${isFoil ? '<p class="zoom-status-foil">✦ Foil Variant — Holographic finish (alt-art ready).</p>' : ''}
      `;
    } else {
      infoCard.innerHTML = `
        <h4>${def.shortEffect}</h4>
        <p>${def.desc}</p>
        ${isFoil ? '<p class="zoom-status-foil">✦ Foil Variant — Holographic finish (alt-art ready).</p>' : ''}
      `;
    }
    bodyEl.appendChild(infoCard);

    if (isUnit) {
      const evoSec = global.document.createElement('div');
      evoSec.className = 'zoom-evo-sec';
      evoSec.innerHTML = '<h4 class="evo-group-title"><span>All Evolution Stages</span><span>Lv.1 → Lv.2 → Lv.3</span></h4>';
      const row = global.document.createElement('div');
      row.className = 'evo-row';
      [1, 2, 3].forEach((lv, idx) => {
        const st = Data.getUnitStage(def.id, lv);
        const wrap = global.document.createElement('div');
        wrap.className = `zoom-evo-item ${lv === showLevel ? 'is-current' : ''}`;
        wrap.appendChild(Art.createCardElement({ cardId: def.id, mode: 'preview', previewLevel: lv, isFoil }));
        const cap = global.document.createElement('span');
        cap.className = 'zoom-evo-stat';
        cap.textContent = `${st.atk}/${st.hp}`;
        wrap.appendChild(cap);
        row.appendChild(wrap);
        if (idx < 2) {
          const ar = global.document.createElement('span');
          ar.className = 'evo-arrow';
          ar.textContent = '▶';
          row.appendChild(ar);
        }
      });
      evoSec.appendChild(row);
      bodyEl.appendChild(evoSec);
    }

    overlayEl.classList.remove('hidden');
  }

  function close() {
    if (overlayEl) overlayEl.classList.add('hidden');
  }

  function isOpen() {
    return Boolean(overlayEl && !overlayEl.classList.contains('hidden'));
  }

  global.DDZoom = { open, close, isOpen };
})(window);
