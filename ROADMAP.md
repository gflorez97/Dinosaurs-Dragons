# Dinosaurs & Dragons — Next Steps Roadmap

Current snapshot (as of commit `fba859a`):
- **Core game:** 9-round, 18-HP vertical mobile card battler with uncapped unit HP, 6 starter 20-card decks (3 Dinosaurs, 3 Dragons), 8 three-stage evolution lines (24 painted JPGs), 20 pure-action SVG spells, 8 unit abilities (`Swift`, `Riptide`, `Scorch`, `Crush`, `Armor`, `Mend`, `Stoke`, `Grow`), and comeback Resolve.
- **Features shipped:** AI opponent, online multiplayer (Friend Room codes + Random Match via public MQTT WSS relays), Collection & Custom Deckbuilder (`∞` unlimited copies saved in `localStorage`), live Action Feed + `LOG` tab, custom logo/favicon/faction crests, Lv.2/Lv.3 sharp Gothic-Baroque frames & epic VFX, procedural Web Audio SFX.
- **Tooling shipped:** `package.json` (`npm test`, `npm run check`, `npm run balance`), `tests/game.test.js`, and `tools/balance-sim.js`.

---

## Priority 1 — Quick Wins (Mobile Performance, Reliability & Tooling)

1. **Optimize card artwork weight (~20 MB → ~2–3 MB)**
   - The 24 JPGs in `assets/dinos/` and `assets/dragons/` are currently ~720–960 KB each (~20 MB total). On mobile data this slows first load and eats memory.
   - Resize to `512×512` (more than 2× Retina for the ~140–180px board cards) and convert to WebP (with compressed JPG fallback if desired), plus preload the active deck's images when starting a match.
2. **Make it installable as a PWA**
   - Add `manifest.json` (portrait orientation, theme colors, existing `assets/favicon.png` / larger `192×192` & `512×512` icons) and a lightweight Service Worker so mobile players can "Add to Home Screen" and play vs AI offline.
3. **Complete automated checks & CI**
   - Extend `npm run check` in `package.json` to also syntax-check `js/art.js`, `js/audio.js`, `js/collection.js`, and `js/collection-ui.js`.
   - Expand `tests/game.test.js` to cover custom deck validation, uncapped unit HP edge cases, `Swift` + `Riptide` + `Scorch` interaction order, and multiplayer packet sanitization / perspective flipping.
   - Add a lightweight GitHub Actions CI workflow that runs `npm run check && npm test` on push/PR (without replacing GitHub Pages branch deployment).
4. **Update deck-balance guardrails for custom decks**
   - Now that players can build custom 20-card decks with unlimited copies, consider soft/hard copy caps (for example, max `6–8` copies of a unit line and max `3–4` copies of a spell) before online ladder play so `20×` single-card cheese decks cannot dominate.

---

## Priority 2 — Upgrade Online Multiplayer to Production Quality

The current EMQX/HiveMQ public WebSocket relay is great for zero-backend prototyping, but public brokers have shared namespaces, no privacy/security guarantees, no persistent matchmaking queue, and no reconnection after a mobile tab refreshes or switches apps.

1. **Dedicated lightweight backend / realtime service**
   - Best zero-ops fits for a static GitHub Pages frontend:
     - **Cloudflare Workers + Durable Objects** (WebSockets, authoritative room state, global matchmaking queue, generous free tier), **or**
     - **PartyKit**, **or**
     - **Supabase Realtime** / **Firebase RTDB** (easy auth + persistence if adding accounts/collection sync later).
2. **Authoritative server & reconnect flow**
   - Move shuffling, turn timers, combat math, and win detection into the room server so neither player can spoof hands, stats, or disconnects.
   - Persist a short reconnect token in `sessionStorage` so refreshing or switching apps briefly on a phone resumes the active duel automatically.
3. **Online quality-of-life**
   - Add a **turn clock** (e.g., 25–30s per turn with auto-play or auto-cycle warning) so AFK opponents cannot stall a game.
   - Show **live connection state / ping** and allow quick **emotes / reactions** (preset safe phrases like "Nice evolve!", "Good game!", "Oops!").
   - Add **copy-free room discovery** (optional public lobby list) alongside Friend Room codes and Random Quick Match.

---

## Priority 3 — Progression, Collection & Replayability

`js/collection.js` already centralizes ownership via `getOwnedCount(cardId)` (currently returning `Infinity`), making progression straightforward to turn on when ready:

1. **Player profile & persistent rewards (local first, cloud optional)**
   - Track wins, losses, streaks, favorite faction, and match history per deck.
   - Award **coins / amber / embers** after AI and online matches (scaled by rounds played and victory).
2. **Card ownership & booster packs**
   - Flip `getOwnedCount()` from `Infinity` to saved counts while keeping the 6 starter decks always playable for everyone.
   - Add satisfying **pack-opening animation** (card flip + golden/epic Lv.3 foil reveal reusing the existing baroque frames and god-ray VFX!).
   - Introduce **rarity tiers** (Common / Rare / Epic / Mythic) and duplicate **crafting/dust** so unwanted copies always feel rewarding.
3. **Daily quests & achievements**
   - Simple short goals like *"Evolve a unit to Lv.3"*, *"Win with Ryujin's Tide"*, or *"Win a match using First Strike"* to encourage trying all 6 decks and custom builds.
4. **Difficulty tiers & Campaign Ladder for Solo Play**
   - Add **Easy / Normal / Hard** AI (e.g., tuning `js/ai.js` scoring noise and adding 1-ply lookahead for Hard).
   - Optional mini-gauntlet (defeat 3 escalating rival decks in a row to earn a special card back or title!).

---

## Priority 4 — Gameplay Depth & Content Expansion

1. **New evolution lines & mechanics (one per faction per update)**
   - **Dinosaurs:**
     - *Pterosaur / Quetzalcoatlus* — **Ambush / Evade** (dodges the first spell or on-play Scorch damage each round).
     - *Stegosaurus* — **Thorns** (reflects `N` damage back when struck, great counter to `Swift`).
   - **Dragons:**
     - *Frost/Storm Wyrm* — **Chill / Exhaust** (temporarily cancels enemy `Swift` or delays end-of-round `Grow`/`Stoke` by 1 turn).
     - *Hydra / Twin-Headed Drake* — **Double Bite / Cleave** (bonus face bleed when surviving clash).
2. **Spell upgrades & dual-choice spells**
   - Painted illustrations for the 20 action spells (pure action scenes — fireballs, shields, shockwaves, vines, waves, wind blades — matching the quality of the unit paintings while keeping spells visually distinct with their arched borders).
   - Modal choice spells (e.g., *"Deal 3 DMG OR Heal +4 HP"*) to raise decision depth inside the 3-card hand.
3. **Card cosmetics & arena themes**
   - Unlockable **card backs**, **battlefield mats** (Volcanic Caldera, Sunken Torii Shrine, Amber Jungle, Ancient Ruins), and animated Lv.3 holographic foil shimmer variations.
4. **New modes**
   - **Mirror / Draft Mode:** pick 1 of 3 cards ten times to build a temporary 20-card deck, keeping matches fresh even before unlocking everything.
   - **Best-of-3 Series** in Friend Rooms.

---

## Priority 5 — UX, Accessibility & Code Architecture

1. **Onboarding & in-match clarity**
   - **Long-press / hover card zoom** in hand, board, and Collection to inspect full stats, ability text, and evolution preview cleanly without leaving the duel.
   - Optional **first-match guided overlay** (3 quick tooltips: *"Play 1 card to end turn"*, *"Play a matching unit to evolve"*, *"Highest HP after R9 wins"*).
   - Distinct **audio ambience/music** toggle (separate from SFX) and subtle mobile **haptics** (`navigator.vibrate`) on Lv.3 evolve, clash, and excess hits.
2. **Accessibility & edge-case polish**
   - Add a **Reduced Motion** toggle (disables screen shake, intense flash vignettes, and looping foil shimmer).
   - Ensure colorblind-friendly distinction on ability chips and spell types (relying on icons + labels, not red/green alone).
   - Keep `styles.css` audited on ultra-narrow (`320–360px`), landscape mobile, and tablet viewports — including checking fanned hand card outer orbs.
3. **Refactor large files into ES modules**
   - `js/game.js` (~100 KB) and `styles.css` (~80 KB) are approaching the point where changes risk unintended side effects.
   - Incrementally split `js/game.js` into focused modules (`state.js`, `combat.js`, `fx.js`, `hud.js`, `online-controller.js`, `main.js`) and organize `styles.css` sections into separate stylesheets or clear `@layer` blocks once features stabilize.

---

## Suggested Next Sprint (Small & High-Impact)

If you want the best bang for effort right now, tackle these 5 items in order:

1. **Compress the 24 unit JPGs** (`512×512` WebP/optimized JPG) — massive instant load-speed upgrade on mobile.
2. **Add deckbuilder copy limits + balance-sim validation for popular custom mixes** — protects fairness online.
3. **Add long-press / tap card zoom preview** (shows full unit evolution stages & spell text mid-match).
4. **Extend `npm run check` + `tests/game.test.js` and add GitHub Actions CI** — keeps regressions out while iterating.
5. **Plan the dedicated multiplayer backend (Cloudflare Workers / PartyKit / Supabase)** — unlocks reliable matchmaking, mobile reconnects, turn timers, and future cloud accounts.
