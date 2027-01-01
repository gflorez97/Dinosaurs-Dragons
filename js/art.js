/* Dinosaurs & Dragons — Sharp Faceted Gothic-Baroque Frames, Ability Chips & Action Spells */
(function (global) {
  'use strict';

  let svgUidCounter = 0;
  function uniquifySvgIds(svgMarkup) {
    if (!svgMarkup) return svgMarkup;
    const suffix = `u${++svgUidCounter}`;
    const ids = [];
    svgMarkup.replace(/\bid="([^"]+)"/g, (_m, id) => { ids.push(id); return _m; });
    if (!ids.length) return svgMarkup;
    let out = svgMarkup;
    ids.forEach((id) => {
      const next = `${id}-${suffix}`;
      out = out.split(`id="${id}"`).join(`id="${next}"`).split(`url(#${id})`).join(`url(#${next})`);
    });
    return out;
  }

  const ICONS = {
    sword: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.8 3.2c-.5-.5-1.3-.4-2 .1l-8.1 7.6-1.5-1.5a1 1 0 0 0-1.4 0l-.8.8a1 1 0 0 0 0 1.4l1.4 1.4-4.7 4.7a1 1 0 0 0 0 1.4l1.2 1.2a1 1 0 0 0 1.4 0l4.7-4.7 1.4 1.4a1 1 0 0 0 1.4 0l.8-.8a1 1 0 0 0 0-1.4l-1.5-1.5 7.6-8.1c.5-.7.6-1.5.1-2z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.2l-1.3-1.2C5.2 15.1 2 12.1 2 8.4 2 5.3 4.4 3 7.4 3c1.8 0 3.5.9 4.6 2.2C13.1 3.9 14.8 3 16.6 3 19.6 3 22 5.3 22 8.4c0 3.7-3.2 6.7-8.7 11.6L12 21.2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L4 5.2v6.1c0 4.9 3.4 9.5 8 10.7 4.6-1.2 8-5.8 8-10.7V5.2L12 2zm0 3.1l5.5 2.2v4c0 3.5-2.2 6.8-5.5 7.9-3.3-1.1-5.5-4.4-5.5-7.9v-4L12 5.1z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2c.7 2.8.2 5.1-1.3 6.8C10.5 7.4 10 5.6 9.8 4 6.2 6.8 4.5 10.2 4.5 13.7 4.5 18.2 7.8 22 12 22s7.5-3.8 7.5-8.3c0-4.8-2.6-8.9-6.5-11.7zm-.8 17c-1.9 0-3.4-1.5-3.4-3.4 0-1.6 1.1-3.1 2.7-4.4.4 1.3 1.4 2.1 2.3 2.9 1.1 1 1.6 1.9 1.6 2.9 0 1.2-1.4 2-3.2 2z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2L4 13.5h6.6L9.8 22 20 10h-6.6l.1-8z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2z"/></svg>`,
    upArrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l8 9h-5v9H9v-9H4l8-9z"/></svg>`,
    wave: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 14c2.4-2.8 4.8-2.8 7.2 0s4.8 2.8 7.2 0 4-2.8 5.6-1.4v3.2c-1.6-1.4-3.2-1.4-5.6 1.4s-4.8 2.8-7.2 0-4.8-2.8-7.2 0V14zm0-6c2.4-2.8 4.8-2.8 7.2 0s4.8 2.8 7.2 0 4-2.8 5.6-1.4v3.2c-1.6-1.4-3.2-1.4-5.6 1.4s-4.8 2.8-7.2 0-4.8-2.8-7.2 0V8z"/></svg>`,
    wind: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-2.8-4M3 13h15a2.5 2.5 0 1 1-2.3 3.4M3 18h8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    feather: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.6 3.4c-3.9-.3-8.5 1.8-11.9 5.3L4.8 12.6l-.8 7.4 7.4-.8 3.9-3.9c3.5-3.4 5.6-8 5.3-11.9zm-8.9 12.4l-3.9.4.4-3.9 5.2-5.2c1.8-1.7 3.8-2.6 5.4-2.8-.2 1.6-1.1 3.6-2.8 5.4l-4.3 6.1z"/></svg>`,
    spikes: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3.2 8.2L22 9l-5 6.4L19 22l-7-3.4L5 22l2-6.6L2 9l6.8 1.2L12 2z"/></svg>`,
    snowflake: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1M12 5l-2-2m2 2l2-2M12 19l-2 2m2-2l2 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    twinFang: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 4h6l-1.5 12L5 20 3.5 16 3 4zm12 0h6l-.5 12L19 20l-2.5-4L15 4z"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.7 1.7 1l.4 2.7h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.4-2.3-1.6zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>`,
    emote: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4.5 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm3.5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm3.5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>`,
    zoom: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    dragonCrest: `<img class="crest-img" src="assets/crest_dragons.png?v=16" alt="Dragons crest" draggable="false" />`,
    dinoCrest: `<img class="crest-img" src="assets/crest_dinos.png?v=16" alt="Dinosaurs crest" draggable="false" />`,
    deck: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="13" height="16" rx="2" fill="currentColor"/><path d="M18 7v10.5a3 3 0 0 1-3 3H7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.2 8.6a5 5 0 0 1 0 6.8M18.3 5.7a9 9 0 0 1 0 12.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.5 9l5.5 6M21 9l-5.5 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2L3 11h2.4v9.2a1 1 0 0 0 1 1h3.8v-5.6h3.6v5.6h3.8a1 1 0 0 0 1-1V11H21L12 3.2z"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3.5 9.5h17M3.5 14.5h17M12 3c2.8 2.8 4 5.8 4 9s-1.2 6.2-4 9c-2.8-2.8-4-5.8-4-9s1.2-6.2 4-9z" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`
  };

  /* 20 Pure-Action Vector Spell Illustrations (Zero creatures pictured!) */
  const SPELL_SVG_ART = {
    magma_scales: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="ms-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#ffdc7a"/><stop offset="36%" stop-color="#e83b1c"/><stop offset="100%" stop-color="#3d050a"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#ms-bg)"/>
      <polygon points="90,22 142,46 134,112 90,158 46,112 38,46" fill="#ffbe33" stroke="#260808" stroke-width="5" stroke-linejoin="miter"/>
      <polygon points="90,34 130,54 123,107 90,144 57,107 50,54" fill="#bd141f" stroke="#260808" stroke-width="2.5"/>
      <path d="M56 72l34 18 34-18M56 96l34 18 34-18" fill="none" stroke="#ffcb66" stroke-width="4.5"/>
      <polygon points="82,52 98,52 98,68 114,68 114,84 98,84 98,100 82,100 82,84 66,84 66,68 82,68" fill="#fff6bf" stroke="#2e0707" stroke-width="3"/>
    </svg>`,

    crimson_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="cf-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffe57a"/><stop offset="36%" stop-color="#eb3817"/><stop offset="100%" stop-color="#2b0308"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#cf-bg)"/>
      <polygon points="22,150 156,18 144,44 36,158" fill="#fff599" stroke="#2b0707" stroke-width="3.5"/>
      <polygon points="16,112 114,22 102,44 26,120" fill="#ffbd33" stroke="#2b0707" stroke-width="3"/>
      <polygon points="62,162 164,62 152,86 76,168" fill="#ffbd33" stroke="#2b0707" stroke-width="3"/>
      <g transform="translate(90 90) rotate(45)">
        <polygon points="0,-62 8,-44 8,16 -8,16 -8,-44" fill="#fff7c2" stroke="#2e0707" stroke-width="3"/>
        <polygon points="-24,16 24,16 20,25 -20,25" fill="#ffbe33" stroke="#2e0707" stroke-width="3"/>
        <rect x="-5" y="25" width="10" height="22" fill="#8f2414" stroke="#2e0707" stroke-width="3"/>
      </g>
    </svg>`,

    volcanic_breath: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="vb-bg" cx="46%" cy="56%" r="68%"><stop offset="0%" stop-color="#fff4ad"/><stop offset="32%" stop-color="#ff5e1a"/><stop offset="100%" stop-color="#2b0308"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#vb-bg)"/>
      <polygon points="56,78 158,-8 192,24 102,126" fill="#ff7326" opacity="0.88"/>
      <polygon points="78,70 112,86 112,122 78,140 44,122 44,86" fill="#ffcf33" stroke="#2e0707" stroke-width="4.5"/>
      <polygon points="78,82 98,92 98,116 78,126 58,116 58,92" fill="#fff7c2"/>
      <polygon points="24,120 40,108 46,126 28,134" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
      <polygon points="122,128 142,116 148,136 128,144" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
    </svg>`,

    cinder_burst: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="cb-bg" cx="50%" cy="50%" r="66%"><stop offset="0%" stop-color="#fff8ad"/><stop offset="34%" stop-color="#ff4818"/><stop offset="100%" stop-color="#2e0308"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#cb-bg)"/>
      <!-- Sharp starburst detonation -->
      <polygon points="90,14 108,62 158,38 124,82 170,102 122,114 138,162 94,132 62,168 68,118 18,108 62,84 36,36 78,64" fill="#ffe14d" stroke="#2e0707" stroke-width="4"/>
      <polygon points="90,42 104,76 138,76 112,96 122,130 90,110 58,130 68,96 42,76 76,76" fill="#fffbe0" stroke="#9e1414" stroke-width="2.5"/>
    </svg>`,

    phoenix_tonic: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="pt-bg" cx="50%" cy="46%" r="68%"><stop offset="0%" stop-color="#fff4ad"/><stop offset="36%" stop-color="#ff5e3a"/><stop offset="100%" stop-color="#38040a"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#pt-bg)"/>
      <polygon points="72,32 108,32 108,52 142,88 124,152 56,152 38,88 72,52" fill="#ff3b29" stroke="#2e0808" stroke-width="5"/>
      <polygon points="64,18 116,18 112,34 68,34" fill="#ffd447" stroke="#2e0808" stroke-width="4"/>
      <polygon points="90,130 64,104 72,82 90,94 108,82 116,104" fill="#fff7cc" stroke="#4f0a0e" stroke-width="3"/>
    </svg>`,

    heat_wave: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="hw-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffe87a"/><stop offset="38%" stop-color="#ff6a1a"/><stop offset="100%" stop-color="#330409"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#hw-bg)"/>
      <polygon points="90,18 158,86 90,154 22,86" fill="none" stroke="#ffcf54" stroke-width="6"/>
      <polygon points="90,38 138,86 90,134 42,86" fill="none" stroke="#fff4b8" stroke-width="4"/>
      <polyline points="56,64 90,98 124,64" fill="none" stroke="#2e0707" stroke-width="14"/>
      <polyline points="56,64 90,98 124,64" fill="none" stroke="#fff6b8" stroke-width="7"/>
      <polyline points="56,98 90,132 124,98" fill="none" stroke="#2e0707" stroke-width="14"/>
      <polyline points="56,98 90,132 124,98" fill="none" stroke="#ffaa33" stroke-width="7"/>
    </svg>`,

    ember_aegis: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="ea-bg" cx="50%" cy="46%" r="66%"><stop offset="0%" stop-color="#fff099"/><stop offset="38%" stop-color="#d92b1e"/><stop offset="100%" stop-color="#330408"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#ea-bg)"/>
      <polygon points="90,22 146,50 132,124 90,160 48,124 34,50" fill="#ffd24d" stroke="#2e0808" stroke-width="5"/>
      <polygon points="90,36 132,58 120,118 90,144 60,118 48,58" fill="#a8121f" stroke="#2e0808" stroke-width="3"/>
      <polygon points="90,118 68,94 74,74 90,86 106,74 112,94" fill="#fff7b8" stroke="#4d080a" stroke-width="2.5"/>
    </svg>`,

    red_maelstrom: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="rm-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffaa66"/><stop offset="34%" stop-color="#d61822"/><stop offset="100%" stop-color="#2b0308"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#rm-bg)"/>
      <!-- Sharp spiral crimson wave blades -->
      <path d="M90 24 L152 60 L138 128 L72 152 L28 112 L46 46 Z" fill="none" stroke="#ffd266" stroke-width="7"/>
      <path d="M90 48 L128 70 L118 114 L78 128 L52 104 L62 64 Z" fill="none" stroke="#fff3b8" stroke-width="5"/>
      <polygon points="90,62 114,90 90,118 66,90" fill="#ff3b29" stroke="#fff5b8" stroke-width="3.5"/>
      <polyline points="68,88 90,110 112,88" fill="none" stroke="#fff8c4" stroke-width="4.5"/>
    </svg>`,

    tidal_surge: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="ts-bg" cx="50%" cy="55%" r="68%"><stop offset="0%" stop-color="#fff099"/><stop offset="38%" stop-color="#e02924"/><stop offset="100%" stop-color="#38040a"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#ts-bg)"/>
      <!-- Rising faceted scarlet crest waves + upward purify arrow -->
      <polygon points="0,152 38,94 68,128 104,76 140,122 180,82 180,180 0,180" fill="#990d1a" stroke="#ffd454" stroke-width="3"/>
      <polygon points="90,26 126,70 104,70 104,134 76,134 76,70 54,70" fill="#fff7b8" stroke="#2e0707" stroke-width="4"/>
      <polygon points="82,58 98,58 98,74 112,74 112,88 98,88 98,104 82,104 82,88 68,88 68,74 82,74" fill="#ff3b29"/>
    </svg>`,

    crimson_pearl: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="cp-bg" cx="50%" cy="48%" r="66%"><stop offset="0%" stop-color="#fff7b8"/><stop offset="34%" stop-color="#ff5a26"/><stop offset="100%" stop-color="#33040a"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#cp-bg)"/>
      <polygon points="90,14 148,72 90,166 32,72" fill="none" stroke="#ffe166" stroke-width="4"/>
      <!-- Faceted ruby dragon pearl -->
      <polygon points="90,34 134,62 134,114 90,142 46,114 46,62" fill="#ffbe33" stroke="#2e0707" stroke-width="5"/>
      <polygon points="90,46 122,68 122,108 90,130 58,108 58,68" fill="#d91620" stroke="#2e0707" stroke-width="2.5"/>
      <polygon points="90,46 122,68 90,88 58,68" fill="#ff7a45"/>
      <polygon points="90,88 122,68 122,108 90,130" fill="#a80d18"/>
      <polygon points="78,60 92,68 78,76" fill="#fffce0"/>
    </svg>`,

    primeval_bark: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="pb-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#e3ff94"/><stop offset="36%" stop-color="#1ca846"/><stop offset="100%" stop-color="#052412"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#pb-bg)"/>
      <polygon points="90,22 142,46 134,112 90,158 46,112 38,46" fill="#d9e05a" stroke="#0d2612" stroke-width="5"/>
      <polygon points="90,34 130,54 123,107 90,144 57,107 50,54" fill="#158f40" stroke="#0d2612" stroke-width="2.5"/>
      <polygon points="82,52 98,52 98,68 114,68 114,84 98,84 98,100 82,100 82,84 66,84 66,68 82,68" fill="#f7ffcf" stroke="#0c3618" stroke-width="3"/>
    </svg>`,

    primal_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="pf-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#f5ff99"/><stop offset="36%" stop-color="#28bd50"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#pf-bg)"/>
      <polygon points="20,148 156,18 142,46 34,158" fill="#f7ffbf" stroke="#093617" stroke-width="3.5"/>
      <polygon points="16,110 116,20 100,44 26,120" fill="#c8ff6b" stroke="#093617" stroke-width="3"/>
      <polygon points="62,162 164,60 150,86 74,168" fill="#c8ff6b" stroke="#093617" stroke-width="3"/>
    </svg>`,

    earthshaker_stomp: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="es-bg" cx="50%" cy="62%" r="68%"><stop offset="0%" stop-color="#f5ffad"/><stop offset="34%" stop-color="#35d15f"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#es-bg)"/>
      <polygon points="18,128 90,104 162,128 90,152" fill="none" stroke="#d8ff78" stroke-width="4.5"/>
      <polygon points="44,128 90,112 136,128 90,144" fill="#fff7b8" stroke="#0b3617" stroke-width="3"/>
      <polygon points="56,36 88,18 124,32 134,68 106,96 70,96 46,68" fill="#25542b" stroke="#09240f" stroke-width="4.5"/>
      <polygon points="56,36 88,18 124,32 104,56 72,56" fill="#63ab57"/>
      <polygon points="22,88 38,76 44,94 28,100" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
      <polygon points="138,84 156,74 162,92 144,98" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
    </svg>`,

    savage_charge: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="sc-bg" cx="50%" cy="50%" r="66%"><stop offset="0%" stop-color="#f5ff99"/><stop offset="34%" stop-color="#22b84c"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#sc-bg)"/>
      <polygon points="18,62 96,62 80,30 162,90 80,150 96,118 18,118" fill="#f0ff73" stroke="#093617" stroke-width="5"/>
      <polygon points="34,76 110,76 100,56 144,90 100,124 110,104 34,104" fill="#3be066" stroke="#093617" stroke-width="2.5"/>
    </svg>`,

    amber_nectar: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="an-bg" cx="50%" cy="46%" r="68%"><stop offset="0%" stop-color="#f7ffad"/><stop offset="36%" stop-color="#3cd964"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#an-bg)"/>
      <polygon points="72,32 108,32 108,52 142,88 124,152 56,152 38,88 72,52" fill="#47db67" stroke="#0d2612" stroke-width="5"/>
      <polygon points="64,18 116,18 112,34 68,34" fill="#e6e07a" stroke="#0d2612" stroke-width="4"/>
      <polygon points="90,130 64,104 72,82 90,94 108,82 116,104" fill="#f7ffcf" stroke="#0b3b1a" stroke-width="3"/>
    </svg>`,

    tangle_vines: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="tv-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#e8ff94"/><stop offset="38%" stop-color="#2eb854"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#tv-bg)"/>
      <polygon points="18,142 62,62 124,44 162,74 128,132 62,152" fill="none" stroke="#092912" stroke-width="14"/>
      <polygon points="18,142 62,62 124,44 162,74 128,132 62,152" fill="none" stroke="#7ef051" stroke-width="6"/>
      <polyline points="58,72 90,104 122,72" fill="none" stroke="#092912" stroke-width="13"/>
      <polyline points="58,72 90,104 122,72" fill="none" stroke="#f5ff9e" stroke-width="6.5"/>
    </svg>`,

    stone_shell: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="ss-bg" cx="50%" cy="46%" r="66%"><stop offset="0%" stop-color="#f0ff99"/><stop offset="38%" stop-color="#1ca846"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#ss-bg)"/>
      <polygon points="90,22 146,50 132,124 90,160 48,124 34,50" fill="#e8e07a" stroke="#0d2612" stroke-width="5"/>
      <polygon points="90,36 132,58 120,118 90,144 60,118 48,58" fill="#187836" stroke="#0d2612" stroke-width="3"/>
      <polygon points="90,118 68,94 74,74 90,86 106,74 112,94" fill="#f7ffcf" stroke="#09381a" stroke-width="2.5"/>
    </svg>`,

    ambush_dash: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="ad-bg" cx="44%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffffc2"/><stop offset="34%" stop-color="#34e063"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#ad-bg)"/>
      <!-- Blazing angular double-chevron speed bolt -->
      <polygon points="22,44 74,44 106,90 74,136 22,136 54,90" fill="#7ef051" stroke="#093617" stroke-width="4.5"/>
      <polygon points="78,34 128,34 164,90 128,146 78,146 114,90" fill="#fff8a8" stroke="#093617" stroke-width="5"/>
      <polygon points="104,54 124,54 146,90 124,126 104,126 126,90" fill="#22c24f"/>
    </svg>`,

    razor_wind: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="rw-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffffbf"/><stop offset="38%" stop-color="#22bd5c"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#rw-bg)"/>
      <polygon points="18,128 162,36 130,80 18,144" fill="#fff9b8" stroke="#093617" stroke-width="3.5"/>
      <polygon points="18,86 156,16 118,54 18,100" fill="#a8ff78" stroke="#093617" stroke-width="3.5"/>
      <polygon points="46,162 164,96 134,132 46,170" fill="#a8ff78" stroke="#093617" stroke-width="3.5"/>
    </svg>`,

    tailwind: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs><radialGradient id="tw-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="#ffffcc"/><stop offset="38%" stop-color="#35d15f"/><stop offset="100%" stop-color="#04210f"/></radialGradient></defs>
      <rect width="180" height="180" fill="url(#tw-bg)"/>
      <polygon points="18,62 134,62 120,46 164,70 120,94 134,78 18,78" fill="#f7ffbf" stroke="#093617" stroke-width="3.5"/>
      <polygon points="34,104 128,104 114,88 158,112 114,136 128,120 34,120" fill="#a8ff78" stroke="#093617" stroke-width="3.5"/>
      <polygon points="18,140 84,140 72,126 110,146 72,166 84,152 18,152" fill="#e8e04d" stroke="#093617" stroke-width="3"/>
    </svg>`
  };

  function getCornerFiligreeSVG(faction, level) {
    if (level >= 2) return '';
    return `
      <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="2,30 2,2 30,2 24,8 8,8 8,24" fill="currentColor"/>
      </svg>
      <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="2,30 2,2 30,2 24,8 8,8 8,24" fill="currentColor"/>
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

  /* SHARP FACETED GOTHIC-BAROQUE SVG FRAMES (ZERO circles — only razor blades, chevrons & cut gems!) */
  function getEvoFrameDecorSVG(faction, level) {
    if (level <= 1) return '';
    const isDrg = faction === 'dragons';
    const g1 = isDrg ? '#fff5b8' : '#ffffc8';
    const g2 = isDrg ? '#f0aa2c' : '#dada45';
    const g3 = isDrg ? '#8c340b' : '#4a6612';
    const gemHi = isDrg ? '#ff9966' : '#a8ff8c';
    const gemMid = isDrg ? '#e01922' : '#18a642';
    const gemLo = isDrg ? '#5c050e' : '#053817';

    if (level === 2) {
      // Lv.2: Sharp Forged Heraldic Frame — angular mitered corners, blade side spurs, peaked crown
      return `
        <svg class="baroque-frame baroque-frame--lv2" viewBox="-12 -14 164 218" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="brq2-${faction}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${g1}"/>
              <stop offset="45%" stop-color="${g2}"/>
              <stop offset="80%" stop-color="${g3}"/>
              <stop offset="100%" stop-color="${g1}"/>
            </linearGradient>
          </defs>
          <!-- Mitered sharp outer molding -->
          <polygon points="10,0 130,0 140,10 140,180 130,190 10,190 0,180 0,10" fill="none" stroke="#210d04" stroke-width="11"/>
          <polygon points="10,0 130,0 140,10 140,180 130,190 10,190 0,180 0,10" fill="none" stroke="url(#brq2-${faction})" stroke-width="6.5"/>
          <polygon points="11,4 129,4 136,11 136,179 129,186 11,186 4,179 4,11" fill="none" stroke="#fff7c4" stroke-width="1.2" opacity="0.72"/>
          <!-- Razor-sharp angled corner blades -->
          <g fill="url(#brq2-${faction})" stroke="#210d04" stroke-width="2" stroke-linejoin="miter">
            <polygon points="-9,24 -9,0 0,-9 24,-9 14,1 1,14"/>
            <polygon points="149,24 149,0 140,-9 116,-9 126,1 139,14"/>
            <polygon points="-9,166 -9,190 0,199 24,199 14,189 1,176"/>
            <polygon points="149,166 149,190 140,199 116,199 126,189 139,176"/>
            <!-- Sharp chevron side spurs -->
            <polygon points="0,70 -11,84 -5,95 -11,106 0,120 4,110 4,80"/>
            <polygon points="140,70 151,84 145,95 151,106 140,120 136,110 136,80"/>
            <!-- Angular peaked top pediment -->
            <polygon points="38,0 56,-11 70,-15 84,-11 102,0 92,4 48,4"/>
          </g>
          <!-- Cut diamond studs on side spurs -->
          <polygon points="-3,90 1,95 -3,100 -7,95" fill="${gemMid}" stroke="${g1}" stroke-width="1"/>
          <polygon points="143,90 147,95 143,100 139,95" fill="${gemMid}" stroke="${g1}" stroke-width="1"/>
        </svg>`;
    }

    // Lv.3: GRAND SHARP GOTHIC-BAROQUE FRAME — cathedral spires, razor dragon/leaf blades, faceted diamonds!
    return `
      <svg class="baroque-frame baroque-frame--lv3" viewBox="-16 -18 172 226" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="brq3-${faction}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fffce0"/>
            <stop offset="22%" stop-color="#ffd447"/>
            <stop offset="50%" stop-color="${g3}"/>
            <stop offset="76%" stop-color="#ffe873"/>
            <stop offset="100%" stop-color="#fff5b8"/>
          </linearGradient>
        </defs>
        <!-- Heavy mitered double gold frame -->
        <polygon points="12,-1 128,-1 141,12 141,178 128,191 12,191 -1,178 -1,12" fill="none" stroke="#1f0c04" stroke-width="13"/>
        <polygon points="12,-1 128,-1 141,12 141,178 128,191 12,191 -1,178 -1,12" fill="none" stroke="url(#brq3-${faction})" stroke-width="8"/>
        <polygon points="13,4 127,4 136,13 136,177 127,186 13,186 4,177 4,13" fill="none" stroke="#2e1306" stroke-width="1.5"/>
        <!-- Sharp faceted diamond rail studs (NO circles!) -->
        <g fill="#fff8c4" stroke="#4f2808" stroke-width="0.8">
          <polygon points="-1,36 2,40 -1,44 -4,40"/><polygon points="-1,50 2,54 -1,58 -4,54"/>
          <polygon points="-1,132 2,136 -1,140 -4,136"/><polygon points="-1,146 2,150 -1,154 -4,150"/>
          <polygon points="141,36 144,40 141,44 138,40"/><polygon points="141,50 144,54 141,58 138,54"/>
          <polygon points="141,132 144,136 141,140 138,136"/><polygon points="141,146 144,150 141,154 138,150"/>
        </g>
        <!-- Razor Gothic-Baroque corner spear-wings & cathedral crown -->
        <g fill="url(#brq3-${faction})" stroke="#1f0c04" stroke-width="2.1" stroke-linejoin="miter">
          <!-- Top-Left razor spear crest -->
          <polygon points="-12,32 -14,9 -5,-5 9,-13 34,-12 20,-3 9,-3 4,4 -4,9 -4,21"/>
          <!-- Top-Right razor spear crest -->
          <polygon points="152,32 154,9 145,-5 131,-13 106,-12 120,-3 131,-3 136,4 144,9 144,21"/>
          <!-- Bottom-Left razor spear crest -->
          <polygon points="-12,158 -14,181 -5,195 9,202 34,200 20,192 9,192 4,185 -4,180 -4,169"/>
          <!-- Bottom-Right razor spear crest -->
          <polygon points="152,158 154,181 145,195 131,202 106,200 120,192 131,192 136,185 144,180 144,169"/>
          <!-- Jagged twin side wing blades -->
          <polygon points="-1,54 -15,68 -8,82 -16,95 -8,108 -15,122 -1,136 5,120 -2,108 4,95 -2,82 5,70"/>
          <polygon points="141,54 155,68 148,82 156,95 148,108 155,122 141,136 135,120 142,108 136,95 142,82 135,70"/>
          <!-- Bottom pointed keystone apron -->
          <polygon points="36,190 54,201 70,206 86,201 104,190 94,185 46,185"/>
          <!-- Monumental Gothic spire cathedral crown -->
          <polygon points="24,-1 40,-13 53,-6 62,-14 70,-18 78,-14 87,-6 100,-13 116,-1 102,5 38,5"/>
        </g>
        <!-- Faceted octagonal cut jewels (crisp light/dark triangles — zero circles!) -->
        <g stroke="#1f0c04" stroke-width="1.6" stroke-linejoin="miter">
          <!-- Top center crown diamond -->
          <polygon points="70,-15 76,-8 70,-1 64,-8" fill="${gemMid}"/>
          <polygon points="70,-15 76,-8 70,-8" fill="${gemHi}"/>
          <polygon points="70,-1 64,-8 70,-8" fill="${gemLo}"/>
          <!-- Corner TL diamond -->
          <polygon points="-1,-8 6,-1 -1,6 -8,-1" fill="${gemMid}"/>
          <polygon points="-1,-8 6,-1 -1,-1" fill="${gemHi}"/>
          <!-- Corner TR diamond -->
          <polygon points="141,-8 148,-1 141,6 134,-1" fill="${gemMid}"/>
          <polygon points="141,-8 148,-1 141,-1" fill="${gemHi}"/>
          <!-- Left side gem -->
          <polygon points="-7,88 -2,95 -7,102 -12,95" fill="${gemMid}"/>
          <polygon points="-7,88 -2,95 -7,95" fill="${gemHi}"/>
          <!-- Right side gem -->
          <polygon points="147,88 152,95 147,102 142,95" fill="${gemMid}"/>
          <polygon points="147,88 152,95 147,95" fill="${gemHi}"/>
          <!-- Bottom apron gem -->
          <polygon points="70,190 75,196 70,202 65,196" fill="${gemMid}"/>
          <polygon points="70,190 75,196 70,196" fill="${gemHi}"/>
        </g>
      </svg>`;
  }

  function getSpellEffectIcon(effectType) {
    if (effectType === 'buff_hp' || effectType === 'shield_heal') return ICONS.shield;
    if (effectType === 'buff_atk' || effectType === 'atk_and_face') return ICONS.sword;
    if (effectType === 'heal_player' || effectType === 'cleanse_heal') return ICONS.heart;
    if (effectType === 'grant_swift') return ICONS.wind;
    if (effectType === 'tide_strike') return ICONS.wave;
    if (effectType === 'burn_both') return ICONS.flame;
    if (effectType === 'buff_both_or_heal') return ICONS.sparkle;
    return ICONS.bolt;
  }

  function getAbilityIcon(abilityKey) {
    if (abilityKey === 'scorch') return ICONS.flame;
    if (abilityKey === 'crush') return ICONS.bolt;
    if (abilityKey === 'armor') return ICONS.shield;
    if (abilityKey === 'mend') return ICONS.heart;
    if (abilityKey === 'swift') return ICONS.wind;
    if (abilityKey === 'riptide') return ICONS.wave;
    if (abilityKey === 'evade') return ICONS.feather;
    if (abilityKey === 'thorns') return ICONS.spikes;
    if (abilityKey === 'chill') return ICONS.snowflake;
    if (abilityKey === 'cleave') return ICONS.twinFang;
    return ICONS.upArrow;
  }

  function createCardElement(options) {
    const {
      cardId, mode = 'hand', previewLevel = 1, unitState = null,
      tagText = null, tagKind = null, disabled = false, selected = false,
      isFoil = false, isChilled = false
    } = options;

    const def = global.DDData.getCardDef(cardId);
    const el = document.createElement('div');
    if (!def) return el;

    const isUnit = def.type === 'unit';
    const faction = def.faction;
    const level = isUnit ? (unitState ? unitState.level : Math.max(1, Math.min(3, previewLevel))) : 1;
    const foil = Boolean(isFoil || (unitState && unitState.isFoil));

    el.className = [
      'dd-card',
      `dd-card--${faction}`,
      `dd-card--${isUnit ? 'unit' : 'spell'}`,
      `dd-card--${mode}`,
      isUnit ? `dd-card--lv${level}` : `dd-spell--${def.effectType}`,
      foil ? 'dd-card--foil' : '',
      isChilled ? 'is-chilled' : '',
      tagKind ? `has-tag-${tagKind}` : '',
      disabled ? 'is-disabled' : '',
      selected ? 'is-selected' : ''
    ].filter(Boolean).join(' ');

    if (isUnit) {
      const stage = global.DDData.getUnitStage(def.id, level);
      const artUrl = (foil && stage.altArt) ? stage.altArt : stage.art;
      const atk = unitState ? unitState.atk : stage.atk;
      const hp = unitState ? unitState.hp : stage.hp;
      const atkBuffed = unitState && unitState.atk > stage.atk;
      const hpBuffed = unitState && unitState.hp > stage.hp;
      const hpDamaged = unitState && unitState.hp < stage.hp;
      const hasTempSwift = unitState && unitState.tempSwift;
      const evadeReady = Boolean(unitState && unitState.evadeReady && !isChilled);
      const abilLabel = isChilled ? 'Chilled' : (hasTempSwift ? 'Swift!' : global.DDData.getUnitAbilityLabel(def.id, level));
      const abilKey = isChilled ? 'chilled' : (hasTempSwift ? 'swift' : def.ability);
      const abilIcon = isChilled ? ICONS.snowflake : getAbilityIcon(abilKey);

      el.innerHTML = `
        <div class="card-outer-bevel">
          <div class="card-inner-frame">
            ${getCornerFiligreeSVG(faction, level)}
            <div class="card-top-crown">
              ${renderEvoPips(level)}
              <span class="card-level-pill">LV.${level}</span>
            </div>
            <div class="card-origin-strip">${def.origin}</div>
            <div class="card-art-window">
              <img class="card-art-img" src="${artUrl}" alt="${stage.name}" draggable="false" decoding="async" />
              ${evadeReady ? `<span class="evade-ready-badge" title="Dodge Ready">${ICONS.feather}<span>DODGE</span></span>` : ''}
              <div class="card-art-sheen"></div>
              ${foil ? '<div class="card-foil-layer" aria-hidden="true"></div>' : ''}
            </div>
            <div class="card-name-ribbon">
              <span class="card-name-text">${stage.name}</span>
            </div>
            <div class="ability-bar-row">
              <span class="ability-chip ability-chip--${abilKey}" ${isChilled ? 'title="Ability silenced by Chill"' : ''}>
                <span class="ability-icon">${abilIcon}</span>
                <span>${abilLabel}</span>
              </span>
            </div>
            <div class="card-bottom-spacer"></div>
          </div>
          ${foil ? '<span class="card-foil-badge" title="Foil Variant" aria-hidden="true">✦</span>' : ''}
        </div>
        ${uniquifySvgIds(getEvoFrameDecorSVG(faction, level))}
        <div class="card-stat-badge card-stat-atk ${atkBuffed ? 'is-buffed' : ''}" title="Power">
          <span class="stat-icon">${ICONS.sword}</span>
          <span class="stat-num">${atk}</span>
        </div>
        <div class="card-stat-badge card-stat-hp ${hpDamaged ? 'is-damaged' : hpBuffed ? 'is-buffed' : ''}" title="Health">
          <span class="stat-icon">${ICONS.heart}</span>
          <span class="stat-num">${hp}</span>
        </div>
        ${tagText ? `<div class="card-action-tag card-action-tag--${tagKind || 'info'}">${tagText}</div>` : ''}
      `;
    } else {
      const altUrl = foil && def.altArt ? `<img class="card-art-img" src="${def.altArt}" alt="${def.name}" draggable="false" />` : '';
      const artContent = altUrl || uniquifySvgIds(SPELL_SVG_ART[def.svgArt] || '');
      const effectIcon = getSpellEffectIcon(def.effectType);
      const targetTxt = def.target === 'ally_unit' ? 'Your Unit' : def.target === 'self_player' ? 'Your Life / Unit' : 'Enemy / Rival';

      el.innerHTML = `
        <div class="card-outer-bevel card-outer-bevel--spell">
          <div class="card-inner-frame card-inner-frame--spell">
            <div class="card-top-crown card-top-crown--spell">
              <span class="spell-seal-icon">${ICONS.sparkle}</span>
              <span class="card-spell-pill">SPELL</span>
            </div>
            <div class="card-art-window card-art-window--spell">
              ${artContent}
              <div class="card-art-sheen"></div>
              ${foil ? '<div class="card-foil-layer" aria-hidden="true"></div>' : ''}
            </div>
            <div class="card-name-ribbon card-name-ribbon--spell">
              <span class="card-name-text">${def.name}</span>
            </div>
            <div class="card-spell-effect-box card-spell-effect--${def.effectType}">
              <div class="spell-effect-row">
                <span class="spell-mini-icon">${effectIcon}</span>
                <span class="spell-effect-value">${def.shortEffect}</span>
              </div>
              <span class="spell-effect-target">${targetTxt}</span>
            </div>
          </div>
          ${foil ? '<span class="card-foil-badge card-foil-badge--spell" title="Foil Variant" aria-hidden="true">✦</span>' : ''}
        </div>
        ${tagText ? `<div class="card-action-tag card-action-tag--${tagKind || 'info'}">${tagText}</div>` : ''}
      `;
    }

    // Graceful faction-crest fallback if any card image fails to load transiently
    el.querySelectorAll('img.card-art-img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.dataset.fallbackDone) return;
        img.dataset.fallbackDone = '1';
        img.style.display = 'none';
        const fb = document.createElement('div');
        fb.className = 'card-art-fallback';
        fb.innerHTML = faction === 'dragons' ? ICONS.dragonCrest : ICONS.dinoCrest;
        if (img.parentNode) img.parentNode.insertBefore(fb, img.nextSibling);
      });
    });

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
    // Graceful faction-crest fallback if any card image fails to load transiently
    el.querySelectorAll('img.card-art-img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.dataset.fallbackDone) return;
        img.dataset.fallbackDone = '1';
        img.style.display = 'none';
        const fb = document.createElement('div');
        fb.className = 'card-art-fallback';
        fb.innerHTML = faction === 'dragons' ? ICONS.dragonCrest : ICONS.dinoCrest;
        if (img.parentNode) img.parentNode.insertBefore(fb, img.nextSibling);
      });
    });

    return el;
  }

  global.DDArt = { ICONS, createCardElement, createCardBack };
})(window);
