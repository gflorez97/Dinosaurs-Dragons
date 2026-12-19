/* Dinosaurs & Dragons — Distinct Unit/Spell Card Renderer, Crisp Icons & Vector Spell Art */
(function (global) {
  'use strict';

  /* Cohesive, bold fantasy-UI icons tuned for sharp readability at small mobile sizes */
  const ICONS = {
    sword: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.8 3.2c-.5-.5-1.3-.4-2 .1l-8.1 7.6-1.5-1.5a1 1 0 0 0-1.4 0l-.8.8a1 1 0 0 0 0 1.4l1.4 1.4-4.7 4.7a1 1 0 0 0 0 1.4l1.2 1.2a1 1 0 0 0 1.4 0l4.7-4.7 1.4 1.4a1 1 0 0 0 1.4 0l.8-.8a1 1 0 0 0 0-1.4l-1.5-1.5 7.6-8.1c.5-.7.6-1.5.1-2z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.2l-1.3-1.2C5.2 15.1 2 12.1 2 8.4 2 5.3 4.4 3 7.4 3c1.8 0 3.5.9 4.6 2.2C13.1 3.9 14.8 3 16.6 3 19.6 3 22 5.3 22 8.4c0 3.7-3.2 6.7-8.7 11.6L12 21.2z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L4 5.2v6.1c0 4.9 3.4 9.5 8 10.7 4.6-1.2 8-5.8 8-10.7V5.2L12 2zm0 3.1l5.5 2.2v4c0 3.5-2.2 6.8-5.5 7.9-3.3-1.1-5.5-4.4-5.5-7.9v-4L12 5.1z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2c.7 2.8.2 5.1-1.3 6.8C10.5 7.4 10 5.6 9.8 4 6.2 6.8 4.5 10.2 4.5 13.7 4.5 18.2 7.8 22 12 22s7.5-3.8 7.5-8.3c0-4.8-2.6-8.9-6.5-11.7zm-.8 17c-1.9 0-3.4-1.5-3.4-3.4 0-1.6 1.1-3.1 2.7-4.4.4 1.3 1.4 2.1 2.3 2.9 1.1 1 1.6 1.9 1.6 2.9 0 1.2-1.4 2-3.2 2z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2L4 13.5h6.6L9.8 22 20 10h-6.6l.1-8z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2z"/></svg>`,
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
      <!-- Winged flame emblem -->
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
      <!-- Bold prehistoric claw track emblem -->
      <g fill="url(#dd-din-em)" stroke="#09381a" stroke-width="2" stroke-linejoin="round">
        <path d="M23 29l-2.5-10.5c3.5 1.8 6.4 5.2 7.2 9.4L23 29z"/>
        <path d="M32 26.5l0-12.5c3.6 3.5 4.4 8.2 3.2 12.6L32 26.5z"/>
        <path d="M41 29l2.5-10.5c-3.5 1.8-6.4 5.2-7.2 9.4L41 29z"/>
        <path d="M32 30.5c6.2 0 10.2 3.6 10.2 8.2 0 4.6-4.4 8.8-10.2 10.8-5.8-2-10.2-6.2-10.2-10.8 0-4.6 4-8.2 10.2-8.2z"/>
      </g>
    </svg>`,
    deck: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="13" height="16" rx="2.5" fill="currentColor" stroke="none"/><path d="M18 7.2v10.3a3 3 0 0 1-3 3H7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.2 8.6a5 5 0 0 1 0 6.8M18.3 5.7a9 9 0 0 1 0 12.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5v5h3.8L11.5 19V5L6.8 9.5H3z"/><path d="M15.5 9l5.5 6M21 9l-5.5 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2L3 11h2.4v9.2a1 1 0 0 0 1 1h3.8v-5.6h3.6v5.6h3.8a1 1 0 0 0 1-1V11H21L12 3.2z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`
  };

  /* Professional, action/icon-focused vector illustrations for ALL 6 Spell cards.
     Zero dinosaurs or dragons pictured — pure readable magic actions! */
  const SPELL_SVG_ART = {
    /* DRAGON +3 HP — Forged Ruby Shield surrounded by molten aura */
    magma_scales: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="ms-bg" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stop-color="#ffdc7a"/>
          <stop offset="32%" stop-color="#ff5e1f"/>
          <stop offset="72%" stop-color="#9e0e19"/>
          <stop offset="100%" stop-color="#3d050a"/>
        </radialGradient>
        <linearGradient id="ms-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff4ad"/>
          <stop offset="48%" stop-color="#ffa929"/>
          <stop offset="100%" stop-color="#8c3208"/>
        </linearGradient>
        <linearGradient id="ms-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff5b36"/>
          <stop offset="55%" stop-color="#c91822"/>
          <stop offset="100%" stop-color="#610710"/>
        </linearGradient>
        <linearGradient id="ms-spec" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.5"/>
          <stop offset="60%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#ms-bg)"/>
      <!-- Sunburst speed rays -->
      <g fill="#ffe68c" opacity="0.14">
        <polygon points="90,90 60,0 82,0"/><polygon points="90,90 118,0 142,0"/>
        <polygon points="90,90 180,40 180,68"/><polygon points="90,90 180,118 180,146"/>
        <polygon points="90,90 120,180 96,180"/><polygon points="90,90 58,180 34,180"/>
        <polygon points="90,90 0,136 0,108"/><polygon points="90,90 0,62 0,34"/>
      </g>
      <!-- Arcane concentric rings -->
      <circle cx="90" cy="92" r="66" fill="none" stroke="#ffdf78" stroke-width="2.5" opacity="0.5"/>
      <circle cx="90" cy="92" r="56" fill="none" stroke="#ff9d42" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.7"/>
      <!-- Ground cast shadow -->
      <ellipse cx="90" cy="156" rx="40" ry="8" fill="#2e0407" opacity="0.45"/>
      <!-- Heavy forged kite shield -->
      <path d="M90 22l54 21v46c0 33-21 56-54 68-33-12-54-35-54-68V43l54-21z" fill="url(#ms-rim)" stroke="#2e0808" stroke-width="5" stroke-linejoin="round"/>
      <path d="M90 32l44 17v39c0 27-17 47-44 58-27-11-44-31-44-58V49l44-17z" fill="url(#ms-face)" stroke="#4f0a0e" stroke-width="2"/>
      <!-- Crisp layered scale chevrons -->
      <path d="M55 68c11 10 23 10 35 0 12 10 24 10 35 0" fill="none" stroke="#ffb84d" stroke-width="4" stroke-linecap="round"/>
      <path d="M52 92c13 12 25 12 38 0 13 12 25 12 38 0" fill="none" stroke="#ffcb66" stroke-width="4" stroke-linecap="round"/>
      <path d="M60 116c10 10 20 10 30 0 10 10 20 10 30 0" fill="none" stroke="#ffdc85" stroke-width="4" stroke-linecap="round"/>
      <!-- Specular bevel half-gloss -->
      <path d="M90 32l-44 17v39c0 27 17 47 44 58V32z" fill="url(#ms-spec)"/>
      <!-- Glowing cross/plus buff emblem -->
      <rect x="83" y="54" width="14" height="44" rx="4" fill="#fff6bf" stroke="#38080a" stroke-width="2.5"/>
      <rect x="68" y="69" width="44" height="14" rx="4" fill="#fff6bf" stroke="#38080a" stroke-width="2.5"/>
      <!-- Floating sparks -->
      <circle cx="34" cy="40" r="4" fill="#fff4a8"/><circle cx="150" cy="48" r="3.5" fill="#ffd25c"/>
      <circle cx="146" cy="134" r="4" fill="#ffba42"/><circle cx="32" cy="128" r="3" fill="#ffe699"/>
    </svg>`,

    /* DRAGON +2 ATK — Blazing triple fire-claw / ember sword slash (NO dragon!) */
    crimson_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="cf-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#ffe57a"/>
          <stop offset="34%" stop-color="#ff4818"/>
          <stop offset="76%" stop-color="#8c0814"/>
          <stop offset="100%" stop-color="#2b0308"/>
        </radialGradient>
        <linearGradient id="cf-blade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff511c"/>
          <stop offset="45%" stop-color="#ffd94a"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#cf-bg)"/>
      <!-- Diagonal energy vortex -->
      <circle cx="90" cy="90" r="68" fill="none" stroke="#ffbf47" stroke-width="3" stroke-dasharray="14 8" opacity="0.45"/>
      <!-- Fiery slash shock arcs -->
      <path d="M18 148 Q78 82 152 24 Q102 106 38 162 Z" fill="#ff7a1a" opacity="0.72"/>
      <path d="M24 128 Q64 78 118 22 Q86 88 38 142 Z" fill="#ff2e1a" opacity="0.58"/>
      <path d="M56 164 Q108 114 166 54 Q124 122 72 170 Z" fill="#ff3b1a" opacity="0.62"/>
      <!-- Triple razor-sharp burning slashes -->
      <path d="M24 148 Q78 80 156 20 Q92 98 34 156 Z" fill="url(#cf-blade)" stroke="#380808" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 114 Q56 68 112 22 Q68 82 26 122 Z" fill="#ffe57a" stroke="#380808" stroke-width="3" stroke-linejoin="round"/>
      <path d="M62 162 Q112 118 164 64 Q122 128 72 168 Z" fill="#ffe57a" stroke="#380808" stroke-width="3" stroke-linejoin="round"/>
      <!-- Crossed blazing sword hilt centerpiece -->
      <g transform="translate(90 90) rotate(45)">
        <rect x="-5" y="-52" width="10" height="72" rx="4" fill="#fff7c2" stroke="#2e0707" stroke-width="3"/>
        <path d="M0 -60 L7 -46 L-7 -46 Z" fill="#fff" stroke="#2e0707" stroke-width="2.5"/>
        <rect x="-20" y="16" width="40" height="8" rx="3" fill="#ffbe33" stroke="#2e0707" stroke-width="3"/>
        <rect x="-5" y="24" width="10" height="22" rx="3" fill="#8f2414" stroke="#2e0707" stroke-width="3"/>
        <circle cx="0" cy="48" r="6" fill="#ffd94a" stroke="#2e0707" stroke-width="3"/>
      </g>
      <!-- Flying incandescent embers -->
      <circle cx="42" cy="46" r="4" fill="#fff5b8"/><circle cx="138" cy="138" r="4.5" fill="#ffd25c"/>
      <circle cx="152" cy="96" r="3" fill="#fff"/><circle cx="30" cy="138" r="3" fill="#ffcf4d"/>
    </svg>`,

    /* DRAGON 4 DMG / -1 ATK — Hurtling magma meteor fireball smashing molten rock */
    volcanic_breath: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="vb-bg" cx="46%" cy="56%" r="68%">
          <stop offset="0%" stop-color="#fff4ad"/>
          <stop offset="30%" stop-color="#ff5e1a"/>
          <stop offset="72%" stop-color="#940a18"/>
          <stop offset="100%" stop-color="#2b0308"/>
        </radialGradient>
        <radialGradient id="vb-core" cx="42%" cy="42%" r="58%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="35%" stop-color="#ffe566"/>
          <stop offset="72%" stop-color="#ff4818"/>
          <stop offset="100%" stop-color="#690812"/>
        </radialGradient>
        <linearGradient id="vb-tail" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffea80"/>
          <stop offset="48%" stop-color="#ff5a1a"/>
          <stop offset="100%" stop-color="#940a18" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#vb-bg)"/>
      <!-- Impact shockwave rings at bottom-left -->
      <ellipse cx="78" cy="130" rx="68" ry="22" fill="none" stroke="#ffdb73" stroke-width="3.5" opacity="0.55"/>
      <ellipse cx="78" cy="130" rx="46" ry="14" fill="none" stroke="#fff3b8" stroke-width="3" opacity="0.8"/>
      <!-- Blazing diagonal comet trail from top-right -->
      <path d="M56 78 L152 -8 L192 22 L104 128 Z" fill="url(#vb-tail)"/>
      <path d="M68 88 L158 10 L178 28 L96 118 Z" fill="#ffd94a" opacity="0.65"/>
      <!-- Heavy meteor sphere -->
      <circle cx="78" cy="108" r="36" fill="url(#vb-core)" stroke="#2e0707" stroke-width="4.5"/>
      <!-- Molten crust cracks on meteor -->
      <path d="M56 96l14 8-4 14 16 10M92 84l-6 18 14 10" fill="none" stroke="#52080a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Shattering obsidian rock chunks -->
      <polygon points="24,118 38,108 44,124 28,132" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
      <polygon points="122,126 140,118 148,134 128,142" fill="#3d0b0e" stroke="#ffaa42" stroke-width="2"/>
      <polygon points="34,58 48,48 54,62 40,68" fill="#3d0b0e" stroke="#ffd25c" stroke-width="2"/>
      <polygon points="118,52 132,44 138,56 126,64" fill="#3d0b0e" stroke="#ffe17d" stroke-width="2"/>
      <circle cx="152" cy="84" r="4" fill="#fff5b8"/><circle cx="24" cy="86" r="3.5" fill="#ffd25c"/>
    </svg>`,

    /* DINO +3 HP — Ornate emerald-wood bastion shield with glowing nature core */
    primeval_bark: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pb-bg" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stop-color="#e3ff94"/>
          <stop offset="32%" stop-color="#35d15f"/>
          <stop offset="72%" stop-color="#0e7030"/>
          <stop offset="100%" stop-color="#052412"/>
        </radialGradient>
        <linearGradient id="pb-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff8b3"/>
          <stop offset="48%" stop-color="#b5d649"/>
          <stop offset="100%" stop-color="#4d6e15"/>
        </linearGradient>
        <linearGradient id="pb-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#47d968"/>
          <stop offset="55%" stop-color="#158f40"/>
          <stop offset="100%" stop-color="#073b1a"/>
        </linearGradient>
        <linearGradient id="pb-spec" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48"/>
          <stop offset="60%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pb-bg)"/>
      <!-- Sunlit canopy rays -->
      <g fill="#f0ffad" opacity="0.16">
        <polygon points="90,90 60,0 82,0"/><polygon points="90,90 118,0 142,0"/>
        <polygon points="90,90 180,40 180,68"/><polygon points="90,90 180,118 180,146"/>
        <polygon points="90,90 120,180 96,180"/><polygon points="90,90 58,180 34,180"/>
        <polygon points="90,90 0,136 0,108"/><polygon points="90,90 0,62 0,34"/>
      </g>
      <!-- Nature rune rings -->
      <circle cx="90" cy="92" r="66" fill="none" stroke="#ebff9e" stroke-width="2.5" opacity="0.5"/>
      <circle cx="90" cy="92" r="56" fill="none" stroke="#a6f274" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.72"/>
      <ellipse cx="90" cy="156" rx="40" ry="8" fill="#05210e" opacity="0.45"/>
      <!-- Carved wood & jade shield -->
      <path d="M90 22l54 21v46c0 33-21 56-54 68-33-12-54-35-54-68V43l54-21z" fill="url(#pb-rim)" stroke="#13260c" stroke-width="5" stroke-linejoin="round"/>
      <path d="M90 32l44 17v39c0 27-17 47-44 58-27-11-44-31-44-58V49l44-17z" fill="url(#pb-face)" stroke="#083819" stroke-width="2"/>
      <!-- Root & leaf rim motif -->
      <path d="M90 138c-22-14-34-36-30-66 10 8 18 16 30 34 12-18 20-26 30-34 4 30-8 52-30 66z" fill="#2bd160" stroke="#d8f78f" stroke-width="2.2" opacity="0.7"/>
      <path d="M90 32l-44 17v39c0 27 17 47 44 58V32z" fill="url(#pb-spec)"/>
      <!-- Glowing cross/plus buff emblem -->
      <rect x="83" y="54" width="14" height="44" rx="4" fill="#f7ffcf" stroke="#0c3618" stroke-width="2.5"/>
      <rect x="68" y="69" width="44" height="14" rx="4" fill="#f7ffcf" stroke="#0c3618" stroke-width="2.5"/>
      <circle cx="34" cy="40" r="4" fill="#f0ffad"/><circle cx="150" cy="48" r="3.5" fill="#b8f77c"/>
      <circle cx="146" cy="134" r="4" fill="#d9ff85"/><circle cx="32" cy="128" r="3" fill="#b8f77c"/>
    </svg>`,

    /* DINO +2 ATK — Fierce triple emerald-amber claw slash + wind streaks (NO dino!) */
    primal_fury: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="pf-bg" cx="50%" cy="50%" r="68%">
          <stop offset="0%" stop-color="#f5ff99"/>
          <stop offset="34%" stop-color="#35d15f"/>
          <stop offset="76%" stop-color="#0d6e2e"/>
          <stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="pf-slash" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#45eb68"/>
          <stop offset="50%" stop-color="#f0ff73"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#pf-bg)"/>
      <circle cx="90" cy="90" r="68" fill="none" stroke="#d8ff78" stroke-width="3" stroke-dasharray="14 8" opacity="0.48"/>
      <!-- Fierce kinetic backdrop tears -->
      <path d="M16 142 Q74 74 148 16 Q98 98 34 156 Z" fill="#1ea846" opacity="0.8"/>
      <path d="M22 104 Q60 60 112 18 Q68 78 30 116 Z" fill="#0d5e28" opacity="0.72"/>
      <path d="M58 164 Q108 112 164 50 Q124 122 74 170 Z" fill="#0d5e28" opacity="0.72"/>
      <!-- Triple razor-sharp primal claw gashes -->
      <path d="M22 146 Q78 78 156 18 Q94 96 32 156 Z" fill="url(#pf-slash)" stroke="#093617" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 110 Q56 64 114 20 Q68 80 26 120 Z" fill="#ecff85" stroke="#093617" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 162 Q114 116 164 60 Q124 126 74 168 Z" fill="#ecff85" stroke="#093617" stroke-width="3" stroke-linejoin="round"/>
      <!-- Flying crisp jungle leaves kicked up by the slash -->
      <path d="M36 48c8-10 20-8 24 0-10 8-18 8-24 0z" fill="#c8ff6b" stroke="#0b3b1a" stroke-width="2" transform="rotate(-24 48 48)"/>
      <path d="M132 132c8-10 20-8 24 0-10 8-18 8-24 0z" fill="#c8ff6b" stroke="#0b3b1a" stroke-width="2" transform="rotate(32 144 132)"/>
      <path d="M128 38c6-8 16-6 18 0-8 6-14 6-18 0z" fill="#f7ffad" stroke="#0b3b1a" stroke-width="1.8" transform="rotate(-38 137 38)"/>
      <circle cx="42" cy="146" r="4" fill="#f7ffad"/><circle cx="146" cy="96" r="3.5" fill="#d9ff73"/>
    </svg>`,

    /* DINO 4 DMG / -1 ATK — Shattering seismic boulder impact crater + shockwaves */
    earthshaker_stomp: `<svg viewBox="0 0 180 180" class="card-svg-art" aria-hidden="true">
      <defs>
        <radialGradient id="es-bg" cx="50%" cy="62%" r="68%">
          <stop offset="0%" stop-color="#f5ffad"/>
          <stop offset="34%" stop-color="#35d15f"/>
          <stop offset="72%" stop-color="#0d6e2e"/>
          <stop offset="100%" stop-color="#04210f"/>
        </radialGradient>
        <linearGradient id="es-rock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3c6e3b"/>
          <stop offset="100%" stop-color="#132e16"/>
        </linearGradient>
      </defs>
      <rect width="180" height="180" fill="url(#es-bg)"/>
      <!-- Vertical shock force columns -->
      <polygon points="62,0 90,118 42,0" fill="#e8ff99" opacity="0.22"/>
      <polygon points="118,0 90,118 138,0" fill="#e8ff99" opacity="0.22"/>
      <!-- Expanding seismic impact rings -->
      <ellipse cx="90" cy="122" rx="76" ry="26" fill="none" stroke="#d8ff78" stroke-width="4" opacity="0.62"/>
      <ellipse cx="90" cy="122" rx="52" ry="17" fill="none" stroke="#f7ffbf" stroke-width="4" opacity="0.9"/>
      <ellipse cx="90" cy="122" rx="30" ry="10" fill="#fff7b8" stroke="#0b3617" stroke-width="3"/>
      <!-- Jagged radial fissure cracks -->
      <path d="M90 122l-36-6-16 14-26-4M90 122l38-4 18 16 24-2M90 122l-18 22-8 26M90 122l22 20 14 28" fill="none" stroke="#082610" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M90 122l-36-6-16 14-26-4M90 122l38-4 18 16 24-2" fill="none" stroke="#eaff8c" stroke-width="2" stroke-linecap="round"/>
      <!-- Heavy falling shock-hammer / boulder silhouette -->
      <polygon points="56,36 86,20 122,32 132,68 106,96 70,96 46,68" fill="url(#es-rock)" stroke="#09240f" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="56,36 86,20 122,32 104,56 72,56" fill="#63ab57" opacity="0.7"/>
      <!-- Flying stone debris -->
      <polygon points="22,88 38,76 44,94 28,100" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
      <polygon points="138,84 156,74 162,92 144,98" fill="#254f27" stroke="#c8ff78" stroke-width="2"/>
      <polygon points="28,140 42,134 46,148 32,152" fill="#254f27" stroke="#e3ff94" stroke-width="2"/>
      <polygon points="136,142 152,134 158,148 140,154" fill="#254f27" stroke="#e3ff94" stroke-width="2"/>
    </svg>`
  };

  function getCornerFiligreeSVG(faction) {
    if (faction === 'dragons') {
      return `
        <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
          <path d="M8 15c0-4 3-7 7-7l2 3-4 2-2 4-3-2z" fill="#fff2cf" opacity="0.65"/>
        </svg>
        <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 34V14C2 7.4 7.4 2 14 2h20l-4 5H15c-4.4 0-8 3.6-8 8v15l-5 4z" fill="currentColor"/>
          <path d="M8 15c0-4 3-7 7-7l2 3-4 2-2 4-3-2z" fill="#fff2cf" opacity="0.65"/>
        </svg>`;
    }
    return `
      <svg class="card-filigree card-filigree--tl" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
        <path d="M8 14c1-3.5 4-6 8-6l-2 4c-2 0-4 1.5-4.5 3.5L8 14z" fill="#f7ffcf" opacity="0.65"/>
      </svg>
      <svg class="card-filigree card-filigree--tr" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M2 34V15C2 7.8 7.8 2 15 2h19c-4 5-10 6-15 6-5 0-8 3-9 8-1 5-3 12-8 18z" fill="currentColor"/>
        <path d="M8 14c1-3.5 4-6 8-6l-2 4c-2 0-4 1.5-4.5 3.5L8 14z" fill="#f7ffcf" opacity="0.65"/>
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

  function getSpellEffectIcon(effectType) {
    if (effectType === 'buff_hp') return ICONS.shield;
    if (effectType === 'buff_atk') return ICONS.sword;
    return ICONS.bolt;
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
      const artContent = SPELL_SVG_ART[def.svgArt] || '';
      const effectIcon = getSpellEffectIcon(def.effectType);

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
