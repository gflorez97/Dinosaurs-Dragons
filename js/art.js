/* Dinosaurs & Dragons — Distinct Unit/Spell Card Renderer, Ability Badges & Vector Art */
(function (global) {
  'use strict';

  const ICONS = {
    sword: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.8 3.2c-.5-.5-1.3-.4-2 .1l-8.1 7.6-1.5-1.5a1 1 0 0 0-1.4 0l-.8.8a1 1 0 0 0 0 1.4l1.4 1.4-4.7 4.7a1 1 0 0 0 0 1.4l1.2 1.2a1 1 0 0 0 1.4 0l4.7-4.7 1.4 1.4a1 1 0 0 0 1.4 0l.8-.8a1 1 0 0 0 0-1.4l-1.5-1.5 7.6-8.1c.5-.7.6-1.5.1-2z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.2l-1.3-1.2C5.2 15.1 2 12.1 2 8.4 2 5.3 4.4 3 7.4 3c1.8 0 3.5.9 4.6 2.2C13.1 3.9 14.8 3 16.6 3 19.6 3 22 5.3 22 8.4c0 3.7-3.2 6.7-8.7 11.6L12 21.2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L4 5.2v6.1c0 4.9 3.4 9.5 8 10.7 4.6-1.2 8-5.8 8-10.7V5.2L12 2zm0 3.1l5.5 2.2v4c0 3.5-2.2 6.8-5.5 7.9-3.3-1.1-5.5-4.4-5.5-7.9v-4L12 5.1z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2c.7 2.8.2 5.1-1.3 6.8C10.5 7.4 10 5.6 9.8 4 6.2 6.8 4.5 10.2 4.5 13.7 4.5 18.2 7.8 22 12 22s7.5-3.8 7.5-8.3c0-4.8-2.6-8.9-6.5-11.7zm-.8 17c-1.9 0-3.4-1.5-3.4-3.4 0-1.6 1.1-3.1 2.7-4.4.4 1.3 1.4 2.1 2.3 2.9 1.1 1 1.6 1.9 1.6 2.9 0 1.2-1.4 2-3.2 2z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2L4 13.5h6.6L9.8 22 20 10h-6.6l.1-8z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2z"/></svg>`,
    upArrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l8 9h-5v9H9v-9H4l8-9z"/></svg>`,
    dragonCrest: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dd-drg-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff8c3a"/>
          <stop offset="48%" stop-color="#e01e26"/>
          <stop offset="100%" stop-color="#7a0812"/>
        </linearGradient>
        <linearGradient id="dd-drg-fl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff3a8"/>
          <stop offset="55%" stop-color="#ffc13b"/>
          <stop offset="100%" stop-color="#ff5e1a"/>
        </linearGradient>
      </defs>
      <path d="M32 4l22 8v18c0 14-8.8 24.4-22 30-13.2-5.6-22-16-22-30V12l22-8z" fill="url(#dd-drg-sh)" stroke="#2b1008" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M32 10l16 5.8v13.8c0 10.6-6.3 18.6-16 23-9.7-4.4-16-12.4-16-23V15.8L32 10z" fill="none" stroke="#ffd973" stroke-width="2" opacity="0.85"/>
      <path d="M32 16c2 5 6.8 8 6.8 14.5 0 4.6-2.9 8.2-6.8 10.5-3.9-2.3-6.8-5.9-6.8-10.5 0-6.5 4.8-9.5 6.8-14.5z" fill="url(#dd-drg-fl)" stroke="#3d0b08" stroke-width="2" stroke-linejoin="round"/>
      <path d="M21 25l-5-4c0 6.5 2.5 11.2 6.8 13.8M43 25l5-4c0 6.5-2.5 11.2-6.8 13.8" fill="none" stroke="#fff0a6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 25c1 2.8 3.2 4.6 3.2 7.5 0 2.3-1.4 4-3.2 5-1.8-1-3.2-2.7-3.2-5 0-2.9 2.2-4.7 3.2-7.5z" fill="#fffbe0"/>
    </svg>`,
    dinoCrest: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dd-din-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87f25c"/>
          <stop offset="48%" stop-color="#1ca846"/>
          <stop offset="100%" stop-color="#094a22"/>
        </linearGradient>
        <linearGradient id="dd-din-em" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff8b8"/>
          <stop offset="65%" stop-color="#e8eb68"/>
          <stop offset="100%" stop-color="#8ed64d"/>
        </linearGradient>
      </defs>
      <path d="M32 4l22 8v18c0 14-8.8 24.4-22 30-13.2-5.6-22-16-22-30V12l22-8z" fill="url(#dd-din-sh)" stroke="#1a260c" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M32 10l16 5.8v13.8c0 10.6-6.3 18.6-16 23-9.7-4.4-16-12.4-16-23V15.8L32 10z" fill="none" stroke="#f0f088" stroke-width="2" opacity="0.85"/>
      <g fill="url(#dd-din-em)" stroke="#09381a" stroke-width="2" stroke-linejoin="round">
        <path d="M23 29l-2.5-10.5c3.5 1.8 6.4 5.2 7.2 9.4L23 29z"/>
        <path d="M32 26.5l0-12.5c3.6 3.5 4.4 8.2 3.2 12.6L32 26.5z"/>
        <path d="M41 29l2.5-10.5c-3.5 1.8-6.4 5.2-7.2 9.4L41 29z"/>
        <path d="M32 30.5c6.2 0 10.2 3.6 10.2 8.2 0 4.6-4.4 8.8-10.2 10.8-5.8-2-10.2-6.2-10.2-10.8 0-4.6 4-8.2 10.2-8.2z"/>
      </g>
    </svg>`,
    deck: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="13" height="16" rx="2.5" fill="currentColor"/><path d="M18 7.2v10.3a3 3 0 0 1-3 3H7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.2 8.6a5 5 0 0 1 0 6.8M18.3 5.7a9 9 0 0 1 0 12.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.5 9l5.5 6M21 9l-5.5 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2L3 11h2.4v9.2a1 1 0 0 0 1 1h3.8v-5.6h3.6v5.6h3.8a1 1 0 0 0 1-1V11H21L12 3.2z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`
  };

  /* Bespoke Evolving Unit Illustrations (Magma Wyrm + Thorn Ankylo, 3 stages each!) */
  const UNIT_SVG_ART = {
    /* ---------- DRAGON SCALING LINE: Magma Wyrm (Red/Gold) ---------- */
    magma_wyrm_1: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="mw1-bg" cx="50%" cy="62%" r="72%">
          <stop offset="0%" stop-color="#ffb84d"/><stop offset="48%" stop-color="#b81c22"/><stop offset="100%" stop-color="#2e0408"/>
        </radialGradient>
        <radialGradient id="mw1-body" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ff9933"/><stop offset="52%" stop-color="#d6241f"/><stop offset="100%" stop-color="#5c0810"/>
        </radialGradient>
      </defs>
      <rect width="180" height="180" fill="url(#mw1-bg)"/>
      <!-- Glowing obsidian crater nest -->
      <ellipse cx="90" cy="144" rx="74" ry="20" fill="#2e0709" stroke="#ff7a29" stroke-width="3"/>
      <ellipse cx="90" cy="140" rx="52" ry="11" fill="#ff621f" opacity="0.65"/>
      <!-- Curled cute glowing Ember Larva dragon hatchling -->
      <path d="M48 134 C38 112 52 80 86 78 C126 76 142 104 134 128 C124 148 72 150 48 134 Z" fill="url(#mw1-body)" stroke="#290707" stroke-width="4"/>
      <path d="M58 128 C68 138 106 140 124 122" fill="none" stroke="#ffd266" stroke-width="6" stroke-linecap="round"/>
      <!-- Cute horned head peeking out -->
      <circle cx="88" cy="78" r="26" fill="url(#mw1-body)" stroke="#290707" stroke-width="4"/>
      <path d="M70 58 L60 40 L78 52 Z M106 58 L116 40 L98 52 Z" fill="#ffd966" stroke="#290707" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="78" cy="77" rx="5.5" ry="6.5" fill="#fff080" stroke="#290707" stroke-width="2"/><circle cx="78" cy="77" r="2.5" fill="#290707"/>
      <ellipse cx="98" cy="77" rx="5.5" ry="6.5" fill="#fff080" stroke="#290707" stroke-width="2"/><circle cx="98" cy="77" r="2.5" fill="#290707"/>
      <path d="M84 90 Q88 94 92 90" fill="none" stroke="#290707" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Glowing floating embers -->
      <circle cx="38" cy="54" r="4" fill="#ffe57a"/><circle cx="144" cy="48" r="3.5" fill="#ffae33"/><circle cx="148" cy="96" r="3" fill="#fff3b8"/>
    </svg>`,

    magma_wyrm_2: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="mw2-bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="#ffe066"/><stop offset="42%" stop-color="#e3351d"/><stop offset="100%" stop-color="#360409"/>
        </radialGradient>
        <linearGradient id="mw2-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffaa33"/><stop offset="48%" stop-color="#d61c1c"/><stop offset="100%" stop-color="#59060e"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#mw2-bg)"/>
      <!-- Erupting magma plumes -->
      <path d="M10 180 Q40 120 26 60 Q68 118 90 180 Z M170 180 Q140 112 156 54 Q114 114 90 180 Z" fill="#ff661f" opacity="0.45"/>
      <!-- Sinuous coiled Magma Coil dragon serpent -->
      <path d="M36 154 C28 112 146 130 144 92 C142 64 96 76 92 48" fill="none" stroke="#290707" stroke-width="34" stroke-linecap="round"/>
      <path d="M36 154 C28 112 146 130 144 92 C142 64 96 76 92 48" fill="none" stroke="url(#mw2-b)" stroke-width="26" stroke-linecap="round"/>
      <path d="M40 152 C34 118 136 132 138 94" fill="none" stroke="#ffcf54" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 8"/>
      <!-- Fierce dorsal flame spikes -->
      <path d="M64 110 L70 92 L82 108 M112 110 L118 92 L130 106 M124 80 L138 66 L136 86" fill="#ffe166" stroke="#290707" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Raised dragon head breathing sparks -->
      <path d="M58 58 C62 32 96 22 116 38 L138 48 L112 58 L128 66 C108 76 74 78 58 58 Z" fill="url(#mw2-b)" stroke="#290707" stroke-width="4" stroke-linejoin="round"/>
      <path d="M84 30 L74 10 L96 26 M102 32 L106 10 L112 34" fill="#ffe066" stroke="#290707" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="98,42 108,46 98,50" fill="#fff7b8"/>
      <!-- Fire breath puff -->
      <path d="M128 52 Q156 44 168 58 Q154 66 132 62 Z" fill="#fff299" opacity="0.9"/>
      <circle cx="34" cy="40" r="4" fill="#ffe57a"/><circle cx="150" cy="134" r="4" fill="#ffbe3b"/>
    </svg>`,

    magma_wyrm_3: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="mw3-bg" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stop-color="#fff8ad"/><stop offset="28%" stop-color="#ff8c1a"/><stop offset="68%" stop-color="#ba0e1a"/><stop offset="100%" stop-color="#290207"/>
        </radialGradient>
        <linearGradient id="mw3-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffcf4d"/><stop offset="45%" stop-color="#e61f1f"/><stop offset="100%" stop-color="#4f050b"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#mw3-bg)"/>
      <!-- Blazing solar corona ring -->
      <circle cx="90" cy="68" r="52" fill="#ffe86b" opacity="0.32"/>
      <circle cx="90" cy="68" r="44" fill="none" stroke="#fff4a8" stroke-width="4" stroke-dasharray="10 6"/>
      <!-- Sweeping magma wings -->
      <path d="M84 92 L12 46 L26 98 L8 122 L66 116 Z" fill="#b8161e" stroke="#290707" stroke-width="4" stroke-linejoin="round"/>
      <path d="M96 92 L168 46 L154 98 L172 122 L114 116 Z" fill="#b8161e" stroke="#290707" stroke-width="4" stroke-linejoin="round"/>
      <path d="M26 64 L76 96 M30 98 L72 108 M154 64 L104 96 M150 98 L108 108" stroke="#ffbd33" stroke-width="3.5"/>
      <!-- Massive coiled body rising from lava -->
      <path d="M40 166 C48 118 132 138 138 108 C142 84 68 88 88 52" fill="none" stroke="#290707" stroke-width="38" stroke-linecap="round"/>
      <path d="M40 166 C48 118 132 138 138 108 C142 84 68 88 88 52" fill="none" stroke="url(#mw3-b)" stroke-width="29" stroke-linecap="round"/>
      <!-- Golden belly plates -->
      <path d="M48 158 C56 126 122 140 128 112" fill="none" stroke="#ffe166" stroke-width="9" stroke-linecap="round" stroke-dasharray="10 6"/>
      <!-- Crowned Sovereign head -->
      <path d="M62 66 L74 28 L90 44 L106 28 L118 66 L104 82 L76 82 Z" fill="url(#mw3-b)" stroke="#290707" stroke-width="4" stroke-linejoin="round"/>
      <path d="M74 40 L54 16 L78 32 M106 40 L126 16 L102 32 M90 36 L90 10 L96 36" fill="#fff07a" stroke="#290707" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="75,58 86,62 76,66" fill="#fffad6"/><polygon points="105,58 94,62 104,66" fill="#fffad6"/>
      <!-- Radiant fire jaws -->
      <path d="M80 72 L90 88 L100 72 Z" fill="#fff599" stroke="#290707" stroke-width="2"/>
      <circle cx="90" cy="126" r="14" fill="#fff3a8" opacity="0.55"/>
    </svg>`,

    /* ---------- DINO SCALING LINE: Ankylosaurus (Emerald/Lime/Amber) ---------- */
    thorn_ankylo_1: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ta1-bg" cx="50%" cy="48%" r="72%">
          <stop offset="0%" stop-color="#dcff94"/><stop offset="48%" stop-color="#22a848"/><stop offset="100%" stop-color="#062914"/>
        </radialGradient>
        <linearGradient id="ta1-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87ed5a"/><stop offset="100%" stop-color="#147333"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ta1-bg)"/>
      <!-- Mossy ground -->
      <ellipse cx="90" cy="144" rx="76" ry="18" fill="#0b401f" stroke="#248f44" stroke-width="3"/>
      <!-- Tiny tail + pebble club -->
      <path d="M126 124 Q152 122 156 108" fill="none" stroke="#103017" stroke-width="14" stroke-linecap="round"/>
      <path d="M126 124 Q152 122 156 108" fill="none" stroke="#45d160" stroke-width="8" stroke-linecap="round"/>
      <circle cx="156" cy="106" r="11" fill="#d9db88" stroke="#103017" stroke-width="3.5"/>
      <!-- Cute domed Pebble Ankylo body -->
      <ellipse cx="90" cy="112" rx="46" ry="28" fill="url(#ta1-sh)" stroke="#103017" stroke-width="4.5"/>
      <!-- Back armor pebbles -->
      <circle cx="72" cy="96" r="7" fill="#e8eb8a" stroke="#103017" stroke-width="2.5"/>
      <circle cx="92" cy="90" r="8" fill="#e8eb8a" stroke="#103017" stroke-width="2.5"/>
      <circle cx="112" cy="98" r="7" fill="#e8eb8a" stroke="#103017" stroke-width="2.5"/>
      <!-- Stubby legs -->
      <rect x="60" y="128" width="16" height="18" rx="6" fill="#239e46" stroke="#103017" stroke-width="3.5"/>
      <rect x="104" y="128" width="16" height="18" rx="6" fill="#239e46" stroke="#103017" stroke-width="3.5"/>
      <!-- Cute friendly armored head -->
      <circle cx="48" cy="112" r="20" fill="#47d466" stroke="#103017" stroke-width="4"/>
      <ellipse cx="42" cy="110" rx="4.5" ry="5.5" fill="#fff8b0" stroke="#103017" stroke-width="2"/><circle cx="41" cy="110" r="2.2" fill="#103017"/>
      <path d="M35 120 Q42 125 48 121" fill="none" stroke="#103017" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Sunlit fern leaves -->
      <path d="M18 148 Q22 108 42 84" fill="none" stroke="#b8f77c" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      <circle cx="32" cy="54" r="4" fill="#efff9e"/><circle cx="144" cy="52" r="3.5" fill="#c8ff82"/>
    </svg>`,

    thorn_ankylo_2: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ta2-bg" cx="50%" cy="46%" r="70%">
          <stop offset="0%" stop-color="#f0ff9e"/><stop offset="44%" stop-color="#1ca648"/><stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="ta2-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#61e35f"/><stop offset="55%" stop-color="#16873b"/><stop offset="100%" stop-color="#083d1c"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ta2-bg)"/>
      <ellipse cx="90" cy="148" rx="78" ry="18" fill="#09381b" stroke="#36bf5d" stroke-width="3"/>
      <!-- Heavy spiked club tail swinging upward -->
      <path d="M124 114 Q152 100 154 68" fill="none" stroke="#0d2612" stroke-width="18" stroke-linecap="round"/>
      <path d="M124 114 Q152 100 154 68" fill="none" stroke="#2cbd55" stroke-width="10" stroke-linecap="round"/>
      <circle cx="152" cy="64" r="16" fill="#ebe586" stroke="#0d2612" stroke-width="4"/>
      <polygon points="152,40 158,52 146,52" fill="#fff7b8" stroke="#0d2612" stroke-width="2"/>
      <polygon points="174,64 162,70 162,58" fill="#fff7b8" stroke="#0d2612" stroke-width="2"/>
      <!-- Armored Moss Shell body -->
      <path d="M36 126 C36 74 134 70 134 126 Z" fill="url(#ta2-sh)" stroke="#0d2612" stroke-width="5" stroke-linejoin="round"/>
      <!-- Bold side spikes & glowing moss ridge -->
      <polygon points="56,88 64,66 76,84" fill="#ebe586" stroke="#0d2612" stroke-width="3"/>
      <polygon points="82,82 92,58 104,80" fill="#ebe586" stroke="#0d2612" stroke-width="3"/>
      <polygon points="108,90 120,68 128,94" fill="#ebe586" stroke="#0d2612" stroke-width="3"/>
      <!-- Sturdy plated legs -->
      <rect x="52" y="122" width="20" height="24" rx="6" fill="#1b8f40" stroke="#0d2612" stroke-width="4"/>
      <rect x="102" y="122" width="20" height="24" rx="6" fill="#1b8f40" stroke="#0d2612" stroke-width="4"/>
      <!-- Fierce horned head -->
      <path d="M18 112 L44 96 L58 118 L40 134 L18 124 Z" fill="#32bf5b" stroke="#0d2612" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="46,98 58,82 54,104" fill="#f2ed96" stroke="#0d2612" stroke-width="2.5"/>
      <polygon points="32,108 42,112 34,116" fill="#fff7b0"/>
      <circle cx="32" cy="44" r="4" fill="#efff9e"/><circle cx="136" cy="36" r="3.5" fill="#b8ff82"/>
    </svg>`,

    thorn_ankylo_3: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ta3-bg" cx="50%" cy="38%" r="72%">
          <stop offset="0%" stop-color="#ffffb3"/><stop offset="30%" stop-color="#48e66b"/><stop offset="68%" stop-color="#0d7833"/><stop offset="100%" stop-color="#031c0d"/>
        </radialGradient>
        <linearGradient id="ta3-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87f268"/><stop offset="48%" stop-color="#1ca648"/><stop offset="100%" stop-color="#07381a"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ta3-bg)"/>
      <!-- Primeval golden emerald aura -->
      <circle cx="90" cy="86" r="64" fill="none" stroke="#f0ff99" stroke-width="4" stroke-dasharray="12 7" opacity="0.7"/>
      <ellipse cx="90" cy="152" rx="80" ry="18" fill="#083619" stroke="#6df07a" stroke-width="3"/>
      <!-- Colossal spiked wrecking-hammer tail -->
      <path d="M120 112 Q154 96 154 58" fill="none" stroke="#08240f" stroke-width="22" stroke-linecap="round"/>
      <path d="M120 112 Q154 96 154 58" fill="none" stroke="#31d15e" stroke-width="12" stroke-linecap="round"/>
      <circle cx="152" cy="54" r="22" fill="#f5eb78" stroke="#08240f" stroke-width="4.5"/>
      <polygon points="152,22 160,38 144,38" fill="#fffcd6" stroke="#08240f" stroke-width="2.5"/>
      <polygon points="178,54 166,62 166,46" fill="#fffcd6" stroke="#08240f" stroke-width="2.5"/>
      <polygon points="124,42 138,48 134,34" fill="#fffcd6" stroke="#08240f" stroke-width="2.5"/>
      <!-- Towering Citadel shell dome -->
      <path d="M26 128 C28 54 136 52 138 128 Z" fill="url(#ta3-sh)" stroke="#08240f" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Glowing rune armor plates -->
      <polygon points="56,112 74,90 92,112 74,122" fill="#187836" stroke="#ecff85" stroke-width="3"/>
      <polygon points="88,112 106,90 124,112 106,122" fill="#187836" stroke="#ecff85" stroke-width="3"/>
      <!-- Crown of colossal ivory-gold spikes -->
      <polygon points="48,80 56,48 72,74" fill="#fff080" stroke="#08240f" stroke-width="3.5"/>
      <polygon points="74,70 86,32 102,68" fill="#fff7a8" stroke="#08240f" stroke-width="3.5"/>
      <polygon points="104,76 118,44 130,80" fill="#fff080" stroke="#08240f" stroke-width="3.5"/>
      <!-- Massive pillar legs -->
      <rect x="48" y="122" width="24" height="28" rx="6" fill="#1c8f40" stroke="#08240f" stroke-width="4.5"/>
      <rect x="102" y="122" width="24" height="28" rx="6" fill="#1c8f40" stroke="#08240f" stroke-width="4.5"/>
      <!-- Armored boss head -->
      <path d="M12 114 L42 90 L60 118 L38 138 L12 126 Z" fill="#3cd964" stroke="#08240f" stroke-width="4.5" stroke-linejoin="round"/>
      <polygon points="40,94 56,74 52,102" fill="#fff599" stroke="#08240f" stroke-width="3"/>
      <polygon points="28,108 40,112 30,117" fill="#fffad6"/>
    </svg>`
  };

  /* 10 Crisp Pure-Action Spell Vector Illustrations (Zero creatures!) */
  const SPELL_SVG_ART = {
    magma_scales: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ms-bg" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stop-color="#ffdc7a"/><stop offset="32%" stop-color="#ff5e1f"/><stop offset="72%" stop-color="#9e0e19"/><stop offset="100%" stop-color="#3d050a"/>
        </radialGradient>
        <linearGradient id="ms-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff4ad"/><stop offset="48%" stop-color="#ffa929"/><stop offset="100%" stop-color="#8c3208"/>
        </linearGradient>
        <linearGradient id="ms-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff5b36"/><stop offset="55%" stop-color="#c91822"/><stop offset="100%" stop-color="#610710"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ms-bg)"/>
      <circle cx="90" cy="92" r="66" fill="none" stroke="#ffdf78" stroke-width="2.5" opacity="0.5"/>
      <ellipse cx="90" cy="156" rx="40" ry="8" fill="#2e0407" opacity="0.45"/>
      <path d="M90 22l54 21v46c0 33-21 56-54 68-33-12-54-35-54-68V43l54-21z" fill="url(#ms-rim)" stroke="#2e0808" stroke-width="5" stroke-linejoin="round"/>
      <path d="M90 32l44 17v39c0 27-17 47-44 58-27-11-44-31-44-58V49l44-17z" fill="url(#ms-face)" stroke="#4f0a0e" stroke-width="2"/>
      <path d="M55 68c11 10 23 10 35 0 12 10 24 10 35 0M52 92c13 12 25 12 38 0 13 12 25 12 38 0M60 116c10 10 20 10 30 0 10 10 20 10 30 0" fill="none" stroke="#ffcb66" stroke-width="4" stroke-linecap="round"/>
      <rect x="83" y="54" width="14" height="44" rx="4" fill="#fff6bf" stroke="#38080a" stroke-width="2.5"/>
      <rect x="68" y="69" width="44" height="14" rx="4" fill="#fff6bf" stroke="#38080a" stroke-width="2.5"/>
    </svg>`,

    crimson_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="cf-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#ffe57a"/><stop offset="34%" stop-color="#ff4818"/><stop offset="76%" stop-color="#8c0814"/><stop offset="100%" stop-color="#2b0308"/>
        </radialGradient>
        <linearGradient id="cf-blade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff511c"/><stop offset="45%" stop-color="#ffd94a"/><stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#cf-bg)"/>
      <circle cx="90" cy="90" r="68" fill="none" stroke="#ffbf47" stroke-width="3" stroke-dasharray="14 8" opacity="0.45"/>
      <path d="M24 148 Q78 80 156 20 Q92 98 34 156 Z" fill="url(#cf-blade)" stroke="#380808" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 114 Q56 68 112 22 Q68 82 26 122 Z M62 162 Q112 118 164 64 Q122 128 72 168 Z" fill="#ffe57a" stroke="#380808" stroke-width="3" stroke-linejoin="round"/>
      <g transform="translate(90 90) rotate(45)">
        <rect x="-5" y="-52" width="10" height="72" rx="4" fill="#fff7c2" stroke="#2e0707" stroke-width="3"/>
        <path d="M0 -60 L7 -46 L-7 -46 Z" fill="#fff" stroke="#2e0707" stroke-width="2.5"/>
        <rect x="-20" y="16" width="40" height="8" rx="3" fill="#ffbe33" stroke="#2e0707" stroke-width="3"/>
        <rect x="-5" y="24" width="10" height="22" rx="3" fill="#8f2414" stroke="#2e0707" stroke-width="3"/>
      </g>
    </svg>`,

    volcanic_breath: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="vb-bg" cx="46%" cy="56%" r="68%">
          <stop offset="0%" stop-color="#fff4ad"/><stop offset="30%" stop-color="#ff5e1a"/><stop offset="72%" stop-color="#940a18"/><stop offset="100%" stop-color="#2b0308"/>
        </radialGradient>
        <radialGradient id="vb-core" cx="42%" cy="42%" r="58%">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#ffe566"/><stop offset="72%" stop-color="#ff4818"/><stop offset="100%" stop-color="#690812"/>
        </radialGradient>
        <linearGradient id="vb-tail" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffea80"/><stop offset="48%" stop-color="#ff5a1a"/><stop offset="100%" stop-color="#940a18" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#vb-bg)"/>
      <ellipse cx="78" cy="130" rx="68" ry="22" fill="none" stroke="#ffdb73" stroke-width="3.5" opacity="0.55"/>
      <ellipse cx="78" cy="130" rx="46" ry="14" fill="none" stroke="#fff3b8" stroke-width="3" opacity="0.8"/>
      <path d="M56 78 L152 -8 L192 22 L104 128 Z" fill="url(#vb-tail)"/>
      <circle cx="78" cy="108" r="36" fill="url(#vb-core)" stroke="#2e0707" stroke-width="4.5"/>
      <path d="M56 96l14 8-4 14 16 10M92 84l-6 18 14 10" fill="none" stroke="#52080a" stroke-width="4" stroke-linecap="round"/>
      <polygon points="24,118 38,108 44,124 28,132" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
      <polygon points="122,126 140,118 148,134 128,142" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
    </svg>`,

    phoenix_tonic: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pt-bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="#fff4ad"/><stop offset="36%" stop-color="#ff5e3a"/><stop offset="76%" stop-color="#a6101d"/><stop offset="100%" stop-color="#38040a"/>
        </radialGradient>
        <linearGradient id="pt-liq" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffeb85"/><stop offset="55%" stop-color="#ff5933"/><stop offset="100%" stop-color="#cc1422"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pt-bg)"/>
      <circle cx="90" cy="96" r="64" fill="none" stroke="#ffdf78" stroke-width="3" stroke-dasharray="10 8" opacity="0.58"/>
      <!-- Glowing healing chalice / ruby heart flask -->
      <path d="M74 30h32v20c24 12 36 32 36 58 0 30-22 48-52 48s-52-18-52-48c0-26 12-46 36-58V30z" fill="url(#pt-liq)" stroke="#2e0808" stroke-width="5" stroke-linejoin="round"/>
      <rect x="68" y="20" width="44" height="16" rx="5" fill="#ffd966" stroke="#2e0808" stroke-width="4"/>
      <path d="M56 106c0-22 10-38 26-46" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
      <!-- Crisp bright heart emblem -->
      <path d="M90 128c-22-14-30-28-20-40 8-8 16-4 20 4 4-8 12-12 20-4 10 12 2 26-20 40z" fill="#fff7cc" stroke="#4f0a0e" stroke-width="3"/>
      <circle cx="42" cy="46" r="4" fill="#fff5b8"/><circle cx="144" cy="44" r="3.5" fill="#ffe17d"/>
    </svg>`,

    heat_wave: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="hw-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#ffe87a"/><stop offset="38%" stop-color="#ff6a1a"/><stop offset="76%" stop-color="#9e0e19"/><stop offset="100%" stop-color="#330409"/>
        </radialGradient>
      </defs>
      <rect width="180" height="180" fill="url(#hw-bg)"/>
      <!-- Concentric pulsing heat rings -->
      <circle cx="90" cy="86" r="68" fill="none" stroke="#ffe07a" stroke-width="4" opacity="0.45"/>
      <circle cx="90" cy="86" r="50" fill="none" stroke="#ffcf54" stroke-width="5" opacity="0.72"/>
      <circle cx="90" cy="86" r="32" fill="none" stroke="#fff4b8" stroke-width="5"/>
      <!-- Bold downward weaken chevrons -->
      <path d="M58 64 L90 94 L122 64" fill="none" stroke="#2e0707" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 64 L90 94 L122 64" fill="none" stroke="#fff6b8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 98 L90 128 L122 98" fill="none" stroke="#2e0707" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 98 L90 128 L122 98" fill="none" stroke="#ffaa33" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    primeval_bark: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pb-bg" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stop-color="#e3ff94"/><stop offset="32%" stop-color="#35d15f"/><stop offset="72%" stop-color="#0e7030"/><stop offset="100%" stop-color="#052412"/>
        </radialGradient>
        <linearGradient id="pb-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff8b3"/><stop offset="48%" stop-color="#b5d649"/><stop offset="100%" stop-color="#4d6e15"/>
        </linearGradient>
        <linearGradient id="pb-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#47d968"/><stop offset="55%" stop-color="#158f40"/><stop offset="100%" stop-color="#073b1a"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pb-bg)"/>
      <circle cx="90" cy="92" r="66" fill="none" stroke="#ebff9e" stroke-width="2.5" opacity="0.5"/>
      <ellipse cx="90" cy="156" rx="40" ry="8" fill="#05210e" opacity="0.45"/>
      <path d="M90 22l54 21v46c0 33-21 56-54 68-33-12-54-35-54-68V43l54-21z" fill="url(#pb-rim)" stroke="#13260c" stroke-width="5" stroke-linejoin="round"/>
      <path d="M90 32l44 17v39c0 27-17 47-44 58-27-11-44-31-44-58V49l44-17z" fill="url(#pb-face)" stroke="#083819" stroke-width="2"/>
      <path d="M90 138c-22-14-34-36-30-66 10 8 18 16 30 34 12-18 20-26 30-34 4 30-8 52-30 66z" fill="#2bd160" stroke="#d8f78f" stroke-width="2.2" opacity="0.7"/>
      <rect x="83" y="54" width="14" height="44" rx="4" fill="#f7ffcf" stroke="#0c3618" stroke-width="2.5"/>
      <rect x="68" y="69" width="44" height="14" rx="4" fill="#f7ffcf" stroke="#0c3618" stroke-width="2.5"/>
    </svg>`,

    primal_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pf-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#f5ff99"/><stop offset="34%" stop-color="#35d15f"/><stop offset="76%" stop-color="#0d6e2e"/><stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="pf-slash" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#45eb68"/><stop offset="50%" stop-color="#f0ff73"/><stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pf-bg)"/>
      <circle cx="90" cy="90" r="68" fill="none" stroke="#d8ff78" stroke-width="3" stroke-dasharray="14 8" opacity="0.48"/>
      <path d="M22 146 Q78 78 156 18 Q94 96 32 156 Z" fill="url(#pf-slash)" stroke="#093617" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 110 Q56 64 114 20 Q68 80 26 120 Z M64 162 Q114 116 164 60 Q124 126 74 168 Z" fill="#ecff85" stroke="#093617" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 48c8-10 20-8 24 0-10 8-18 8-24 0z" fill="#c8ff6b" stroke="#0b3b1a" stroke-width="2" transform="rotate(-24 48 48)"/>
      <path d="M132 132c8-10 20-8 24 0-10 8-18 8-24 0z" fill="#c8ff6b" stroke="#0b3b1a" stroke-width="2" transform="rotate(32 144 132)"/>
    </svg>`,

    earthshaker_stomp: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="es-bg" cx="50%" cy="62%" r="68%">
          <stop offset="0%" stop-color="#f5ffad"/><stop offset="34%" stop-color="#35d15f"/><stop offset="72%" stop-color="#0d6e2e"/><stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="es-rock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3c6e3b"/><stop offset="100%" stop-color="#132e16"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#es-bg)"/>
      <ellipse cx="90" cy="122" rx="76" ry="26" fill="none" stroke="#d8ff78" stroke-width="4" opacity="0.62"/>
      <ellipse cx="90" cy="122" rx="52" ry="17" fill="none" stroke="#f7ffbf" stroke-width="4" opacity="0.9"/>
      <ellipse cx="90" cy="122" rx="30" ry="10" fill="#fff7b8" stroke="#0b3617" stroke-width="3"/>
      <path d="M90 122l-36-6-16 14-26-4M90 122l38-4 18 16 24-2" fill="none" stroke="#082610" stroke-width="5" stroke-linecap="round"/>
      <polygon points="56,36 86,20 122,32 132,68 106,96 70,96 46,68" fill="url(#es-rock)" stroke="#09240f" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="56,36 86,20 122,32 104,56 72,56" fill="#63ab57" opacity="0.7"/>
      <polygon points="22,88 38,76 44,94 28,100" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
      <polygon points="138,84 156,74 162,92 144,98" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
    </svg>`,

    amber_nectar: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="an-bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="#f7ffad"/><stop offset="36%" stop-color="#3cd964"/><stop offset="76%" stop-color="#0d6e2e"/><stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="an-liq" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff699"/><stop offset="55%" stop-color="#69e663"/><stop offset="100%" stop-color="#148f3e"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#an-bg)"/>
      <circle cx="90" cy="96" r="64" fill="none" stroke="#e8ff9e" stroke-width="3" stroke-dasharray="10 8" opacity="0.58"/>
      <path d="M74 30h32v20c24 12 36 32 36 58 0 30-22 48-52 48s-52-18-52-48c0-26 12-46 36-58V30z" fill="url(#an-liq)" stroke="#0d2612" stroke-width="5" stroke-linejoin="round"/>
      <rect x="68" y="20" width="44" height="16" rx="5" fill="#e6e07a" stroke="#0d2612" stroke-width="4"/>
      <path d="M56 106c0-22 10-38 26-46" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.58"/>
      <path d="M90 128c-22-14-30-28-20-40 8-8 16-4 20 4 4-8 12-12 20-4 10 12 2 26-20 40z" fill="#f7ffcf" stroke="#0b3b1a" stroke-width="3"/>
      <circle cx="42" cy="46" r="4" fill="#f5ffad"/><circle cx="144" cy="44" r="3.5" fill="#c8ff85"/>
    </svg>`,

    tangle_vines: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="tv-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#e8ff94"/><stop offset="38%" stop-color="#2eb854"/><stop offset="76%" stop-color="#0a5e28"/><stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
      </defs>
      <rect width="180" height="180" fill="url(#tv-bg)"/>
      <!-- Coiling thorny emerald vines -->
      <path d="M18 142 C48 118 52 54 114 48 C144 46 154 78 134 108 C110 144 48 124 38 92" fill="none" stroke="#092912" stroke-width="18" stroke-linecap="round"/>
      <path d="M18 142 C48 118 52 54 114 48 C144 46 154 78 134 108 C110 144 48 124 38 92" fill="none" stroke="#47db67" stroke-width="10" stroke-linecap="round"/>
      <path d="M24 38 C56 62 126 78 164 136" fill="none" stroke="#092912" stroke-width="15" stroke-linecap="round"/>
      <path d="M24 38 C56 62 126 78 164 136" fill="none" stroke="#9bf06e" stroke-width="8" stroke-linecap="round"/>
      <!-- Downward weaken chevron center -->
      <path d="M62 72 L90 100 L118 72" fill="none" stroke="#092912" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 72 L90 100 L118 72" fill="none" stroke="#f5ff9e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="144" cy="48" r="5" fill="#e8ff8c"/><circle cx="38" cy="144" r="4.5" fill="#c8ff78"/>
    </svg>`
  };

  function getCornerFiligreeSVG(faction, level) {
    if (level >= 2) return ''; // Lv.2 & Lv.3 use full-card sculpted Baroque SVG frames!
    if (faction === 'dragons') {
      return `
        <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
        </svg>
        <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
        </svg>`;
    }
    return `
      <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
      </svg>
      <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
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

  /* Full-Card Sculpted Baroque SVG Frames for Level 2 & Level 3 */
  function getEvoFrameDecorSVG(faction, level) {
    if (level <= 1) return '';

    const isDrg = faction === 'dragons';
    const g1 = isDrg ? '#fff2b0' : '#ffffc4';
    const g2 = isDrg ? '#e8a838' : '#d6d44b';
    const g3 = isDrg ? '#9e4612' : '#5e7818';
    const gemLight = isDrg ? '#ffaa7a' : '#b8ff9e';
    const gemDeep = isDrg ? '#b50e1c' : '#0f7a34';

    if (level === 2) {
      // Lv.2: Gilded Baroque Frame — scrolled acanthus corners, arched top clasp, side volutes
      return `
        <svg class="baroque-frame baroque-frame--lv2" viewBox="-12 -14 164 218" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="brq2-${faction}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${g1}"/>
              <stop offset="42%" stop-color="${g2}"/>
              <stop offset="76%" stop-color="${g3}"/>
              <stop offset="100%" stop-color="${g1}"/>
            </linearGradient>
          </defs>
          <!-- Sculpted double outer molding -->
          <rect x="0" y="0" width="140" height="190" rx="14" fill="none" stroke="#240e06" stroke-width="11"/>
          <rect x="0" y="0" width="140" height="190" rx="14" fill="none" stroke="url(#brq2-${faction})" stroke-width="7"/>
          <rect x="3" y="3" width="134" height="184" rx="11" fill="none" stroke="#fff7c4" stroke-width="1.2" opacity="0.72"/>
          <!-- Scrolled baroque acanthus corners (TL, TR, BL, BR) -->
          <g fill="url(#brq2-${faction})" stroke="#240e06" stroke-width="2" stroke-linejoin="round">
            <path d="M-7 22 C-9 4 -4 -8 24 -6 C16 -1 12 4 12 10 C4 10 -1 14 -7 22 Z"/>
            <path d="M147 22 C149 4 144 -8 116 -6 C124 -1 128 4 128 10 C136 10 141 14 147 22 Z"/>
            <path d="M-7 168 C-9 186 -4 198 24 196 C16 191 12 186 12 180 C4 180 -1 176 -7 168 Z"/>
            <path d="M147 168 C149 186 144 198 116 196 C124 191 128 186 128 180 C136 180 141 176 147 168 Z"/>
            <!-- Mid-side curled baroque clasps -->
            <path d="M-2 72 C-12 78 -12 90 -4 95 C-12 100 -12 112 -2 118 L4 110 L4 80 Z"/>
            <path d="M142 72 C152 78 152 90 144 95 C152 100 152 112 142 118 L136 110 L136 80 Z"/>
            <!-- Top pediment clasp -->
            <path d="M40 0 C50 -10 60 -12 70 -14 C80 -12 90 -10 100 0 L92 4 L48 4 Z"/>
          </g>
          <!-- Center tiny gems on side clasps -->
          <circle cx="-3" cy="95" r="3" fill="${gemDeep}" stroke="${g1}" stroke-width="1"/>
          <circle cx="143" cy="95" r="3" fill="${gemDeep}" stroke="${g1}" stroke-width="1"/>
        </svg>`;
    }

    // Lv.3: GRAND IMPERIAL BAROQUE MASTERPIECE — cathedral crest, huge acanthus scrolls, pearl beading, corner rosettes & bottom apron!
    return `
      <svg class="baroque-frame baroque-frame--lv3" viewBox="-18 -24 176 238" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="brq3-${faction}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fffce0"/>
            <stop offset="22%" stop-color="#ffd447"/>
            <stop offset="48%" stop-color="${g3}"/>
            <stop offset="72%" stop-color="#ffe873"/>
            <stop offset="100%" stop-color="#fff5b8"/>
          </linearGradient>
          <radialGradient id="brqgem-${faction}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="35%" stop-color="${gemLight}"/>
            <stop offset="100%" stop-color="${gemDeep}"/>
          </radialGradient>
        </defs>
        <!-- Thick sculpted gold double border -->
        <rect x="-1" y="-1" width="142" height="192" rx="15" fill="none" stroke="#240e04" stroke-width="14"/>
        <rect x="-1" y="-1" width="142" height="192" rx="15" fill="none" stroke="url(#brq3-${faction})" stroke-width="9"/>
        <rect x="4" y="4" width="132" height="182" rx="10" fill="none" stroke="#2e1306" stroke-width="1.5"/>
        <!-- Pearl beading along frame rails -->
        <g fill="#fff8c4" stroke="#4f2808" stroke-width="0.6">
          <circle cx="-1" cy="38" r="2"/><circle cx="-1" cy="54" r="2"/><circle cx="-1" cy="136" r="2"/><circle cx="-1" cy="152" r="2"/>
          <circle cx="141" cy="38" r="2"/><circle cx="141" cy="54" r="2"/><circle cx="141" cy="136" r="2"/><circle cx="141" cy="152" r="2"/>
          <circle cx="42" cy="-1" r="2"/><circle cx="98" cy="-1" r="2"/>
          <circle cx="42" cy="191" r="2"/><circle cx="98" cy="191" r="2"/>
        </g>
        <!-- Grand baroque corner acanthus cartouches -->
        <g fill="url(#brq3-${faction})" stroke="#240e04" stroke-width="2.2" stroke-linejoin="round">
          <!-- Top-Left grand scroll -->
          <path d="M-12 34 C-16 14 -12 -6 4 -12 C18 -17 30 -10 38 -2 C24 -2 18 2 14 8 C22 8 24 16 16 18 C10 18 8 10 4 12 C2 20 -2 28 -12 34 Z"/>
          <!-- Top-Right grand scroll -->
          <path d="M152 34 C156 14 152 -6 136 -12 C122 -17 110 -10 102 -2 C116 -2 122 2 126 8 C118 8 116 16 124 18 C130 18 132 10 136 12 C138 20 142 28 152 34 Z"/>
          <!-- Bottom-Left grand scroll -->
          <path d="M-12 156 C-16 176 -12 196 4 202 C18 207 30 200 38 192 C24 192 18 188 14 182 C22 182 24 174 16 172 C10 172 8 180 4 178 C2 170 -2 162 -12 156 Z"/>
          <!-- Bottom-Right grand scroll -->
          <path d="M152 156 C156 176 152 196 136 202 C122 207 110 200 102 192 C116 192 122 188 126 182 C118 182 116 174 124 172 C130 172 132 180 136 178 C138 170 142 162 152 156 Z"/>
          <!-- Elaborate double-curled side filigree wings -->
          <path d="M-2 60 C-17 64 -18 84 -6 95 C-18 106 -17 126 -2 130 L5 118 C-4 114 -4 102 3 95 C-4 88 -4 76 5 72 Z"/>
          <path d="M142 60 C157 64 158 84 146 95 C158 106 157 126 142 130 L135 118 C144 114 144 102 137 95 C144 88 144 76 135 72 Z"/>
          <!-- Bottom royal scroll apron -->
          <path d="M36 190 C50 206 60 208 70 212 C80 208 90 206 104 190 L94 186 L46 186 Z"/>
          <!-- Monumental top cathedral baroque crest -->
          <path d="M22 -1 C34 -16 46 -18 56 -12 C60 -20 66 -23 70 -24 C74 -23 80 -20 84 -12 C94 -18 106 -16 118 -1 L104 6 L36 6 Z"/>
        </g>
        <!-- Glowing jeweled cabochons at corners, crest, side clasps, & bottom apron -->
        <circle cx="-1" cy="-1" r="6" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="2"/>
        <circle cx="141" cy="-1" r="6" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="2"/>
        <circle cx="70" cy="-12" r="6.5" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="2"/>
        <circle cx="-6" cy="95" r="4.5" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="1.8"/>
        <circle cx="146" cy="95" r="4.5" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="1.8"/>
        <circle cx="70" cy="198" r="4.5" fill="url(#brqgem-${faction})" stroke="#240e04" stroke-width="1.8"/>
        <!-- Highlight glints on jewels -->
        <circle cx="68" cy="-14" r="1.8" fill="#ffffff"/>
        <circle cx="-3" cy="-3" r="1.5" fill="#ffffff"/>
        <circle cx="139" cy="-3" r="1.5" fill="#ffffff"/>
      </svg>`;
  }

  function getSpellEffectIcon(effectType) {
    if (effectType === 'buff_hp') return ICONS.shield;
    if (effectType === 'buff_atk') return ICONS.sword;
    if (effectType === 'heal_player') return ICONS.heart;
    return ICONS.bolt;
  }

  function getAbilityIcon(abilityKey) {
    if (abilityKey === 'scorch') return ICONS.flame;
    if (abilityKey === 'crush') return ICONS.bolt;
    if (abilityKey === 'armor') return ICONS.shield;
    if (abilityKey === 'mend') return ICONS.heart;
    return ICONS.upArrow; // stoke / grow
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
      isUnit ? `dd-card--lv${level}` : `dd-spell--${def.effectType}`,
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
      const abilLabel = global.DDData.getUnitAbilityLabel(def.id, level);
      const abilIcon = getAbilityIcon(def.ability);

      const artContent = stage.art
        ? `<img class="card-art-img" src="${stage.art}" alt="${stage.name}" draggable="false" />`
        : (UNIT_SVG_ART[stage.svgArt] || '');

      el.innerHTML = `
        <div class="card-outer-bevel">
          <div class="card-inner-frame">
            ${getCornerFiligreeSVG(faction, level)}
            <div class="card-top-crown">
              ${renderEvoPips(level)}
              <span class="card-level-pill">LV.${level}</span>
            </div>
            <div class="card-art-window">
              ${artContent}
              <div class="card-art-sheen"></div>
              <div class="card-origin-chip">${def.origin}</div>
              ${unitState ? `<div class="card-hp-chip ${hpDamaged ? 'is-dmg' : hpBuffed ? 'is-buff' : ''}">${hp}/${maxHp}</div>` : ''}
            </div>
            <div class="card-name-ribbon">
              <span class="card-name-text">${stage.name}</span>
            </div>
            <div class="ability-bar-row">
              <span class="ability-chip ability-chip--${def.ability}">
                <span class="ability-icon">${abilIcon}</span>
                <span>${abilLabel}</span>
              </span>
            </div>
            <div class="card-bottom-spacer"></div>
          </div>
        </div>
        ${getEvoFrameDecorSVG(faction, level)}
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
      const artContent = SPELL_SVG_ART[def.svgArt] || '';
      const effectIcon = getSpellEffectIcon(def.effectType);
      const targetTxt = def.target === 'ally_unit'
        ? 'Your Unit'
        : def.target === 'self_player'
          ? 'Your Life'
          : 'Enemy / Rival';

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
