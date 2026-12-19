/* Dinosaurs & Dragons — Ornate Hearthstone-inspired Card Renderer & SVG Art */
(function (global) {
  'use strict';

  const ICONS = {
    sword: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 3.5a1 1 0 0 0-1.4 0l-9.9 9.9-2.2-2.2a1 1 0 0 0-1.4 1.4l1.5 1.5-3.4 3.4a1 1 0 0 0 0 1.4l1.4 1.4a1 1 0 0 0 1.4 0l3.4-3.4 1.5 1.5a1 1 0 0 0 1.4-1.4l-2.2-2.2 9.9-9.9a1 1 0 0 0 0-1.4z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 2.18l6 2.25v4.66c0 4.03-2.55 7.82-6 8.85-3.45-1.03-6-4.82-6-8.85V6.43l6-2.25z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>`,
    dragonCrest: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dd-drg-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffd27d"/>
          <stop offset="45%" stop-color="#ff4d2d"/>
          <stop offset="100%" stop-color="#8c0d1b"/>
        </linearGradient>
      </defs>
      <path d="M32 4C26 10 14 14 8 16c2 12 6 28 24 44 18-16 22-32 24-44-6-2-18-6-24-12z" fill="url(#dd-drg-grad)" stroke="#ffd68a" stroke-width="2.5"/>
      <path d="M32 14c2 6 10 8 11 16 1 9-6 15-11 20-5-5-12-11-11-20 1-8 9-10 11-16zm0 11c-2 4-5 6-5 10 0 4 2.5 7 5 9 2.5-2 5-5 5-9 0-4-3-6-5-10z" fill="#3a050b" opacity="0.72"/>
      <path d="M32 23c2 4 6 6 6 11 0 4-3 7-6 9-3-2-6-5-6-9 0-5 4-7 6-11z" fill="#ffcf70"/>
    </svg>`,
    dinoCrest: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dd-din-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f2e48c"/>
          <stop offset="45%" stop-color="#3cd96b"/>
          <stop offset="100%" stop-color="#0b4d27"/>
        </linearGradient>
      </defs>
      <path d="M32 4C26 10 14 14 8 16c2 12 6 28 24 44 18-16 22-32 24-44-6-2-18-6-24-12z" fill="url(#dd-din-grad)" stroke="#efe08b" stroke-width="2.5"/>
      <path d="M32 18c-8 0-14 6-14 14 0 7 6 12 14 16 8-4 14-9 14-16 0-8-6-14-14-14z" fill="#062b16" opacity="0.72"/>
      <path d="M23 30c-1-4 1-8 3-10 1 3 1 6 1 9zm9-4c-1-5 0-9 1-11 2 2 3 6 3 11zm9 4c0-3 0-6 1-9 2 2 4 6 3 10zm-9 3c-5 0-9 3-9 7 0 4 4 7 9 9 5-2 9-5 9-9 0-4-4-7-9-7z" fill="#e9f29b"/>
    </svg>`,
    deck: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm13 4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2h9a3 3 0 0 0 3-3V6z"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`
  };

  /* Rich painted-style inline SVG illustrations for spells without JPG files */
  const SPELL_SVG_ART = {
    magma_scales: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ms-bg" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="#ffb84d"/>
          <stop offset="45%" stop-color="#c91f28"/>
          <stop offset="100%" stop-color="#2e0409"/>
        </radialGradient>
        <linearGradient id="ms-sh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffe18c"/>
          <stop offset="45%" stop-color="#e83f25"/>
          <stop offset="100%" stop-color="#610814"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ms-bg)"/>
      <circle cx="90" cy="88" r="68" fill="none" stroke="#ffcf6b" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="7 5"/>
      <path d="M90 22 L144 46 C144 96 128 134 90 158 C52 134 36 96 36 46 Z" fill="url(#ms-sh)" stroke="#ffe094" stroke-width="5"/>
      <path d="M90 36 L130 55 C130 92 117 122 90 142 C63 122 50 92 50 55 Z" fill="#47070e" opacity="0.72"/>
      <!-- Overlapping dragon magma scales inside shield -->
      <g stroke="#ff9f42" stroke-width="2.2" fill="#a81622">
        <path d="M62 66 Q76 80 90 66 Q104 80 118 66 L118 52 L62 52 Z"/>
        <path d="M56 88 Q73 104 90 88 Q107 104 124 88 L120 72 Q105 84 90 72 Q75 84 60 72 Z" fill="#c92424"/>
        <path d="M64 110 Q77 126 90 110 Q103 126 116 110 L118 94 Q104 106 90 94 Q76 106 62 94 Z" fill="#e03a24"/>
        <path d="M76 128 Q90 142 104 128 L108 114 Q98 124 90 114 Q82 124 72 114 Z" fill="#ff7326"/>
      </g>
      <!-- Embers -->
      <circle cx="40" cy="36" r="3" fill="#ffe58f"/><circle cx="148" cy="112" r="3.5" fill="#ffbe55"/>
      <circle cx="32" cy="118" r="2.5" fill="#ff944d"/><circle cx="144" cy="40" r="2.5" fill="#fff0b8"/>
    </svg>`,

    volcanic_breath: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="vb-bg" cx="50%" cy="62%" r="72%">
          <stop offset="0%" stop-color="#fff099"/>
          <stop offset="36%" stop-color="#ff511c"/>
          <stop offset="72%" stop-color="#8f0d1c"/>
          <stop offset="100%" stop-color="#240308"/>
        </radialGradient>
        <linearGradient id="vb-fire" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#fff6b8"/>
          <stop offset="45%" stop-color="#ff7a1f"/>
          <stop offset="100%" stop-color="#c4121f"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#vb-bg)"/>
      <!-- Erupting flame cone -->
      <path d="M22 154 C40 110 38 66 74 28 C70 52 86 64 96 18 C118 46 116 74 134 52 C148 80 144 118 160 154 Z" fill="url(#vb-fire)" opacity="0.95"/>
      <path d="M46 154 C58 118 66 86 90 50 C104 76 110 92 122 80 C128 106 128 128 136 154 Z" fill="#ffd95c"/>
      <path d="M68 154 C74 128 80 106 90 82 C100 106 108 128 114 154 Z" fill="#fff9d6"/>
      <!-- Flying magma rocks -->
      <polygon points="34,74 44,68 48,78 38,84" fill="#3d0b0e" stroke="#ff9f42" stroke-width="1.5"/>
      <polygon points="132,40 144,34 148,46 136,50" fill="#3d0b0e" stroke="#ff9f42" stroke-width="1.5"/>
      <polygon points="146,96 158,92 162,104 150,108" fill="#3d0b0e" stroke="#ffbe55" stroke-width="1.5"/>
      <path d="M0 152 Q90 128 180 152 L180 180 L0 180 Z" fill="#2b070b"/>
      <path d="M62 152 Q90 140 118 152 L114 180 L66 180 Z" fill="#ff6a1f" opacity="0.85"/>
    </svg>`,

    primeval_bark: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pb-bg" cx="50%" cy="42%" r="68%">
          <stop offset="0%" stop-color="#c2ff85"/>
          <stop offset="48%" stop-color="#1f8c44"/>
          <stop offset="100%" stop-color="#052112"/>
        </radialGradient>
        <linearGradient id="pb-sh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5f08b"/>
          <stop offset="50%" stop-color="#28a852"/>
          <stop offset="100%" stop-color="#093d1f"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pb-bg)"/>
      <circle cx="90" cy="88" r="68" fill="none" stroke="#e4f58c" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="7 5"/>
      <path d="M90 22 L144 46 C144 96 128 134 90 158 C52 134 36 96 36 46 Z" fill="url(#pb-sh)" stroke="#f0ea90" stroke-width="5"/>
      <path d="M90 36 L130 55 C130 92 117 122 90 142 C63 122 50 92 50 55 Z" fill="#082e18" opacity="0.78"/>
      <!-- Intertwined emerald leaves & bark core -->
      <path d="M90 48 C112 64 118 96 90 128 C62 96 68 64 90 48 Z" fill="#32c762" stroke="#d8f58e" stroke-width="2.5"/>
      <path d="M90 54 L90 124" stroke="#f0ffad" stroke-width="3" stroke-linecap="round"/>
      <path d="M90 72 L106 64 M90 88 L108 80 M90 104 L104 98 M90 72 L74 64 M90 88 L72 80 M90 104 L76 98" stroke="#e9ffb3" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="40" cy="40" r="3" fill="#e6ff9e"/><circle cx="146" cy="116" r="3.5" fill="#9ff078"/>
      <circle cx="32" cy="118" r="2.5" fill="#8ae66e"/><circle cx="142" cy="36" r="2.5" fill="#f7ffbd"/>
    </svg>`,

    earthshaker_stomp: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="es-bg" cx="50%" cy="62%" r="72%">
          <stop offset="0%" stop-color="#e3ff94"/>
          <stop offset="38%" stop-color="#2bb85a"/>
          <stop offset="75%" stop-color="#0d4a26"/>
          <stop offset="100%" stop-color="#04190d"/>
        </radialGradient>
      </defs>
      <rect width="180" height="180" fill="url(#es-bg)"/>
      <!-- Seismic shockwave rings -->
      <ellipse cx="90" cy="118" rx="76" ry="28" fill="none" stroke="#c8ff82" stroke-width="4" opacity="0.65"/>
      <ellipse cx="90" cy="118" rx="52" ry="18" fill="none" stroke="#f0ffaa" stroke-width="3.5" opacity="0.88"/>
      <!-- Massive prehistoric dino footprint impact -->
      <g fill="#072b16" stroke="#c7ff85" stroke-width="2.5">
        <path d="M62 110 C56 96 64 78 78 88 L82 106 Z"/>
        <path d="M84 102 C78 68 92 48 100 72 L96 102 Z"/>
        <path d="M102 108 C108 82 126 78 122 102 L112 114 Z"/>
        <ellipse cx="90" cy="122" rx="28" ry="18"/>
      </g>
      <!-- Flying moss boulders & cracks -->
      <path d="M22 138 L66 122 M114 124 L162 140 M74 142 L56 168 M106 142 L132 168" stroke="#e4ff8f" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="32,68 46,60 52,74 38,80" fill="#184a28" stroke="#b8f27c" stroke-width="1.5"/>
      <polygon points="134,54 148,46 154,60 138,66" fill="#184a28" stroke="#b8f27c" stroke-width="1.5"/>
      <polygon points="142,102 156,96 160,110 146,114" fill="#184a28" stroke="#d8ff8a" stroke-width="1.5"/>
    </svg>`
  };

  function getCornerFiligreeSVG(faction) {
    if (faction === 'dragons') {
      return `
        <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
          <path d="M8 15c0-4 3-7 7-7l2 3-4 2-2 4-3-2z" fill="#fff2cf" opacity="0.55"/>
        </svg>
        <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
          <path d="M8 15c0-4 3-7 7-7l2 3-4 2-2 4-3-2z" fill="#fff2cf" opacity="0.55"/>
        </svg>`;
    }
    return `
      <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
        <path d="M8 14c1-3.5 4-6 8-6l-2 4c-2 0-4 1.5-4.5 3.5L8 14z" fill="#f7ffcf" opacity="0.55"/>
      </svg>
      <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
        <path d="M8 14c1-3.5 4-6 8-6l-2 4c-2 0-4 1.5-4.5 3.5L8 14z" fill="#f7ffcf" opacity="0.55"/>
      </svg>`;
  }

  function renderEvoPips(level) {
    let html = '<div class="evo-pips" aria-label="Level ' + level + '">';
    for (let i = 1; i <= 3; i++) {
      html += `<span class="evo-pip ${i <= level ? 'is-active' : ''}"></span>`;
    }
    html += '</div>';
    return html;
  }

  function createCardElement(options) {
    const {
      cardId,
      mode = 'hand',
      previewLevel = 1,
      unitState = null,
      tagText = null,
      tagKind = null,
      disabled = false,
      selected = false
    } = options;

    const def = global.DDData.getCardDef(cardId);
    const el = document.createElement('div');
    if (!def) return el;

    const isUnit = def.type === 'unit';
    const faction = def.faction;
    const level = isUnit
      ? (unitState ? unitState.level : Math.max(1, Math.min(3, previewLevel)))
      : 1;

    el.className = [
      'dd-card',
      `dd-card--${faction}`,
      `dd-card--${isUnit ? 'unit' : 'spell'}`,
      `dd-card--${mode}`,
      isUnit ? `dd-card--lv${level}` : '',
      tagKind ? `has-tag-${tagKind}` : '',
      disabled ? 'is-disabled' : '',
      selected ? 'is-selected' : ''
    ].filter(Boolean).join(' ');

    if (isUnit) {
      const stage = global.DDData.getUnitStage(def.id, level);
      const atk = unitState ? unitState.atk : stage.atk;
      const hp = unitState ? unitState.hp : stage.hp;
      const maxHp = unitState ? unitState.maxHp : stage.hp;
      const atkBuffed = unitState && unitState.atk > stage.atk;
      const hpBuffed = unitState && unitState.maxHp > stage.hp;
      const hpDamaged = unitState && unitState.hp < unitState.maxHp;

      el.innerHTML = `
        <div class="card-outer-bevel">
          <div class="card-inner-frame">
            ${getCornerFiligreeSVG(faction)}
            <div class="card-top-crown">
              ${renderEvoPips(level)}
              <span class="card-level-pill">LV.${level}</span>
            </div>
            <div class="card-art-window">
              <img class="card-art-img" src="${stage.art}" alt="${stage.name}" draggable="false" />
              <div class="card-art-sheen"></div>
              <div class="card-origin-chip">${def.origin}</div>
            </div>
            <div class="card-name-ribbon">
              <span class="card-name-text">${stage.name}</span>
            </div>
            <div class="card-sub-meta">
              ${unitState ? `<span class="card-hp-ratio">HP ${hp}/${maxHp}</span>` : `<span class="card-type-label">${def.archetype}</span>`}
            </div>
            <div class="card-stat-badge card-stat-atk ${atkBuffed ? 'is-buffed' : ''}" title="Power">
              <span class="stat-icon">${ICONS.sword}</span>
              <span class="stat-num">${atk}</span>
            </div>
            <div class="card-stat-badge card-stat-hp ${hpDamaged ? 'is-damaged' : hpBuffed ? 'is-buffed' : ''}" title="Health">
              <span class="stat-icon">${ICONS.heart}</span>
              <span class="stat-num">${hp}</span>
            </div>
          </div>
        </div>
        ${tagText ? `<div class="card-action-tag card-action-tag--${tagKind || 'info'}">${tagText}</div>` : ''}
      `;
    } else {
      const artContent = def.art
        ? `<img class="card-art-img" src="${def.art}" alt="${def.name}" draggable="false" />`
        : (SPELL_SVG_ART[def.svgArt] || '');

      el.innerHTML = `
        <div class="card-outer-bevel">
          <div class="card-inner-frame">
            ${getCornerFiligreeSVG(faction)}
            <div class="card-top-crown">
              <span class="card-spell-pill">SPELL</span>
            </div>
            <div class="card-art-window card-art-window--spell">
              ${artContent}
              <div class="card-art-sheen"></div>
            </div>
            <div class="card-name-ribbon card-name-ribbon--spell">
              <span class="card-name-text">${def.name}</span>
            </div>
            <div class="card-spell-effect-box card-spell-effect--${def.effectType}">
              <span class="spell-effect-value">${def.shortEffect}</span>
              <span class="spell-effect-target">${def.target === 'ally_unit' ? 'Your Unit' : 'Enemy / Rival'}</span>
            </div>
          </div>
        </div>
        ${tagText ? `<div class="card-action-tag card-action-tag--${tagKind || 'info'}">${tagText}</div>` : ''}
      `;
    }

    return el;
  }

  function createCardBack(faction) {
    const el = document.createElement('div');
    el.className = `dd-card-back dd-card-back--${faction}`;
    el.innerHTML = `
      <div class="card-back-inner">
        <div class="card-back-crest">${faction === 'dragons' ? ICONS.dragonCrest : ICONS.dinoCrest}</div>
      </div>
    `;
    return el;
  }

  global.DDArt = {
    ICONS,
    createCardElement,
    createCardBack
  };
})(window);
