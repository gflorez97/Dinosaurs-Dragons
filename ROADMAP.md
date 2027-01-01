# Dinosaurs & Dragons — Next Steps & Gameplay Design Roadmap

> **Current snapshot (`?v=24`):**
> - **Core game:** Snappy 9-round, 18-HP vertical mobile card battler with uncapped unit HP, **8 balanced 20-card starter decks** (4 Dinosaurs, 4 Dragons — `46.6%` vs `45.5%` across 8,000 simulated games, 7.8-pt spread), **12 three-stage evolution lines** (24 compressed painted JPGs + 12 custom SVGs), **20 pure-action vector spells**, **11 unit abilities** (`Swift`, `Riptide`, `Scorch`, `Crush`, `Armor`, `Mend`, `Grow`, `Evade`, `Thorns`, `Chill`, `Double Bite`), and comeback **Resolve**.
> - **Features shipped:** AI (`Easy`/`Normal`/`Hard`), online multiplayer (Friend Rooms + Random Match via public MQTT WSS relays, turn timer, quick emotes), Collection & Deckbuilder (copy caps `6/unit`, `3/spell`, search/rarity/`Unmaxed` filters, deck `W–L` badges, `✦ Foil` variants), Player Profile & Progression (Amber `◆`, Shards `✧`, Booster Packs with **Epic Pity 5/5**, crafting, **7-day login streak ladder**, daily quests, **12 badges**, recent battles, **`DD2:` / `.json` portable save backup**), card zoom inspector, ambient arena embers/fireflies, danger vignette, victory confetti, frost ring & double-slash FX, procedural Web Audio SFX, keyboard shortcuts, last-deck persistence, PWA (`manifest.json` + offline `sw.js`), CI workflow, and `server/worker/` Cloudflare Durable Objects scaffold.
> - **Still open:** Live production multiplayer hosting (`server/worker/` deploy), cloud account sync across devices, painted art for the 20 spells & 4 SVG unit lines, and deeper battle variety modes.

---

## Priority 1 — Make Every Battle Feel Fresh & Exciting (Gameplay Design!)

The core 3-card-hand, 1-card-per-turn, evolve-on-duplicate loop is fast and readable on mobile. The highest-fun upgrades keep that simplicity while adding **dramatic choices and replayability**:

### 1. Rotating Battlefield Biomes (Match Modifiers)
Pick a random (or selectable) arena modifier each duel so two matches with the same decks play differently:
- **Volcanic Caldera:** `Scorch`, `Crush`, and `Double Bite` deal `+1` DMG.
- **Amber Swamp:** All `Mend` and player-healing spells heal `+1` extra HP.
- **High Canopy:** Freshly summoned Lv.1 units enter with `+1` HP.
- **Blood Eclipse:** Starting Round 6, all excess damage to players is doubled (thrilling late-game swings!).
- **Tidal Shrine:** `Riptide` and `Chill` also give your player `+1` HP when triggered.
- *Bonus:* Tie each biome to its own color tint, custom arena SVG emblems, and ambient particles!

### 2. Signature Faction Powers ("Limit Break" / Instinct Gauge)
Add a **once-per-match charge button** beside the player's HUD that fills from 0 → 4 (gains `+1` on taking ≥3 DMG, evolving a unit, or losing a unit):
- **Dinosaurs — *Primal Surge*:** Give your unit `+1/+1` and `Swift` for this clash.
- **Dragons — *Draconic Roar*:** Deal `2` DMG to the enemy unit and `1` DMG to the rival.
- **Why it's fun:** Creates memorable comeback turns without complicating opening hands or adding extra cards to learn.

### 3. Round-1 Mulligan & "Evolution Hint" Preview Depth
- **1-Card Mulligan:** Before your first turn in Round 1, tap any unwanted card in hand once to shuffle it back and draw a fresh card — cuts unlucky starting hands while adding quick skill expression.
- **Exact Next-Turn Outcome Preview:** Upgrade the selection ribbon pill (`★ KILL!`, `⇄ TRADE`, `🛡 LIVE`, `⚠ KO RISK`) with a compact visual heart/sword diff showing exact **player HP after clash** (including `Crush`, `Double Bite`, `Mend`, and excess damage).

### 4. Branching Lv.3 Evolutions (High-Excitement Design Concept!)
Instead of every unit following a fixed `Lv.1 → Lv.2 → Lv.3` rail, let **Lv.2 → Lv.3 offer a 2-path choice modal** (keeps total card count compact while doubling strategic depth!):
- *T-Rex:* **Goliath T-Rex** (`Crush 3`, aggro finisher) **OR** **Titan Jaw** (`Double Bite 2`, board breaker).
- *Triceratops:* **Titan Triceratops** (`Armor 2`, wall) **OR** **Battering Horn** (`Thorns 2`, anti-aggro).
- *European Dragon:* **Ignis Sovereign** (`Scorch 3`, burn) **OR** **Ash Emperor** (`Chill` + `Scorch 1`, control).
- *Ryujin:* **Emperor Ryujin** (`Riptide 2`, drain) **OR** **Tsunami Kami** (weaken `-2 ATK` + heal player `+2`).
- *Start small:* Pilot branching evolution on just 1 Dino + 1 Dragon line first to test balance and UI pacing on 390px screens.

### 5. Dual-Choice & Combo Spells
- **Modal Choice Spells:** A single card that lets you choose one of two crisp effects when cast (e.g., *Primal Choice:* **`+4 HP to Unit` OR `Heal +5 Player`**; *Ember Choice:* **`3 DMG to Unit` OR `2 DMG to Rival + +2 ATK`**). Adds real tactical depth inside the 3-card hand!
- **Tribal Synergy Bonus:** Reward tight deckbuilding by giving spells a mini bonus when paired with a matching archetype (e.g., *Razor Wind* gains `+1 DMG` if your board unit has `Swift`; *Crimson Pearl* heals `+1` extra if `Ryujin` is active).

---

## Priority 2 — New Game Modes for Replayability

1. **Solo Boss Gauntlet (PvE Ladder)**
   - Fight 3 escalating themed AI bosses in a row to earn a special card back, title, or guaranteed `✦ Foil`:
     - *Stage 1:* **Ash Hatchling** (16 HP, standard deck)
     - *Stage 2:* **Storm Sovereign** (20 HP, passive: chills your unit on Rounds 3 & 6!)
     - *Stage 3:* **Elder Chronorex** (24 HP, starts Round 1 with a `Pebble Ankylo` already in play!)
2. **Draft Arena Mode (10-Pick Deck)**
   - Pick 1 of 3 faction cards 10 times (`×2` copies each = 20-card deck) to battle AI or friends with wacky unexpected combos — awesome even for brand-new players before unlocking everything.
3. **Optional "Twin Lanes" Mode (2 Slots per Player)**
   - Keep classic **1-Lane** as the default quick-play mode, and add an experimental **2-Lane Duel** (*Alpha Lane* + *Flank Lane*) where players choose where to summon/evolve or defend against direct hits.
4. **Best-of-3 Friend Series + Rematch Deck Swap**
   - Optional Bo3 toggle inside Friend Rooms with a winner crown tracker and ability to switch decks between games.

---

## Priority 3 — Art, Visuals & Game Feel Upgrades

1. **Upgrade the 4 SVG Unit Lines to Painted Artwork**
   - `Pterosaur`, `Stegosaurus`, `Ashfrost`, and `Hydra` currently use crisp custom vector SVGs while the other 8 lines use painted artwork. Generating matching painted 512×512 art for those 12 stages (plus `altArt` alternate poses for `✦ Foil` variants!) will unify the entire roster visually.
2. **Painted Action Art for the 20 Spells**
   - Replace the geometric vector spell illustrations with rich painted action scenes (meteor fireballs, emerald shields, tidal vortexes, shockwaves, snapping vines — **zero creatures pictured** so spells stay unmistakably distinct from units).
3. **Micro-Animations & Tactile Juice**
   - **Card flip / draw swoop** from the player's deck chip into the hand tray (and discard trail into the deck pile!).
   - **Hit-stop freeze frame (60–90ms)** + directional impact knockback on heavy hits (`≥6 DMG`) and `Lv.3` strikes.
   - **Unlockable Arena Mats & Card Backs:** Volcanic Caldera, Sunken Torii Shrine, Amber Jungle, Glacier Peak, earned via badges or seasonal milestones.
4. **Optional Subtle Battle Music / Ambience Loop**
   - Lightweight procedural Web Audio drone/percussion loop with its own volume toggle separate from SFX (muted automatically until user interacts, off by default if preferred).

---

## Priority 4 — Production Multiplayer & Cloud Sync

1. **Deploy the Existing `server/worker/` Backend**
   - Switch online play from shared public MQTT relays to the Cloudflare Workers + Durable Objects scaffold already in `server/worker/`:
     - Authoritative server-side shuffling, combat math, and win detection (zero spoofing).
     - Automatic reconnect when a phone tab reloads or switches apps.
     - Persistent global matchmaking queue + public lobby list.
2. **Ranked Ladder & Seasonal Badges**
   - Simple tier climb (*Hatchling → Bronze → Silver → Gold → Apex*) with end-of-season Amber/Foil rewards.
3. **Optional Account / Cloud Save Sync**
   - Today saves live in `localStorage` with manual `DD2:` / `.json` transfer. Adding optional passwordless sign-in (or encrypted sync codes) unlocks automatic multi-device progression.

---

## Priority 5 — Code Architecture & Polish

1. **Split Large Files into Clean Modules**
   - `js/game.js` (~2,700 lines) and `styles.css` (~3,600 lines) are ready for incremental extraction into `js/game/combat.js`, `js/game/fx.js`, `js/game/hud.js`, `js/game/online.js`, and modular CSS files (`base.css`, `cards.css`, `arena.css`, `modals.css`).
2. **Accessibility Pass**
   - Add colorblind-friendly distinct icon shapes / patterns on rarity borders and ability badges so nothing relies purely on green vs red.
   - Audit `320px` ultra-narrow and landscape mobile viewports periodically.
3. **Expanded Automated Testing**
   - Add deterministic combat replay tests (testing `Swift` + `Thorns` + `Double Bite` + `Evade` + `Chill` + `Riptide` all together in `game.js` combat logic once extracted from DOM).
   - Add Playwright/headless check to CI asserting all 36 unit art `<img>` tags decode with `naturalWidth > 0`.

---

## Recommended Next Sprint (Top 5 Fun-Per-Effort Picks)

1. **Rotating Battlefield Biomes (5 modifiers)** — Huge instant replayability with minimal code and awesome visual theming.
2. **Once-per-match Faction Limit Break button** (*Primal Surge* / *Draconic Roar*) — Makes comebacks thrilling and tactical without bloating hand size.
3. **Round-1 Free Mulligan + Exact Player-HP Clash Preview** — Removes bad-draw frustration and rewards smart sequencing.
4. **3-Boss Solo Gauntlet** — Gives casual players a super rewarding PvE goal beyond single skirmishes.
5. **Painted art for `Pterosaur`, `Stegosaurus`, `Ashfrost`, `Hydra` + deploy `server/worker/`** — Unifies roster visuals and upgrades online reliability.
