# SEASONWHEEL ORCHARD

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/canbejo/seasonwheel-orchard/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/canbejo/seasonwheel-orchard/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)


A deterministic, single-screen botanical card duel set in an **Orchard Dusk** palette, built with zero external assets (pure procedural Canvas 2D + local WebAudio synthesis).

## Core Causal Mechanic (1 → 2 → 3)

Every card you play sets off an immediate three-step chain reaction across the entire table:

1. **PLAY A SUIT** — Spend Sap (`0–3`) to place a card from your hand into one of your 4 orchard row slots (click or press keys `1–6`).
2. **THE SEASON WHEEL TURNS** — The giant wooden-and-brass Season Wheel in the center of the screen rotates immediately to the played card's suit (**Bloom → Sun → Rain → Frost**).
3. **EVERY CARD REPRICES** — Every card in both rows and your hand reprices on the spot:
   - **Active Season Suit**: **`+2 ▲`** (green badge, old value struck through next to new value)
   - **Opposite Season Suit** (`Bloom ↔ Rain`, `Sun ↔ Frost`): **`−1 ▼`** (red badge, old value struck through)
   - Round harvest score is tallied from **final repriced values**, so play order is your central tactical decision.

## Verified Content

- **36 Unique Cards** (`4 Suits`: Bloom, Sun, Rain, Frost × `9 Cards` each) with Sap costs `0–3`, base harvest values `2–7`, distinct procedural Canvas botanical icons, and tactical micro-effects (`+1 Card`, `+1 Sap`, `Ward 2`, `Peek +2`).
- **5 Orchard Rounds** against **The Keeper** AI with **visible intent** (next planned card, suit shift, and projected repriced score shown before you act).
- **12 Named Orchard Combos** live-tracked in the HUD (`Full Cycle`, `Pure Orchard`, `Triple Bough`, `Twin Groves`, `Equinox Flip`, `Zero-Cost Bloom`, `Season Chorus`, `Ascending Sap`, `Frugal Pruner`, `Warm Canopy`, `Mist & Rime`, `Season Turner`).
- **9 Draftable Boons** (`pick 1 of 3` between rounds) that reshape repricing bonuses, Sap economy, draw, and counters.
- **Deterministic Engine**: URL `?seed=` (default `1`) drives a Mulberry32 PRNG with zero `Math.random()` or `Date.now()` in gameplay logic, fixed-timestep (`1/60s`) animation, local WebAudio sound synthesis with mute toggle, and `localStorage` best-result saving.

## How to Play

- Start each turn with **3 Sap** (4 with *Rich Sapwood*) and draw 1 card (starting hand of 5).
- Play at least 1 affordable card each turn (`click` or keys `1–6`) before **End Turn** (`Space` / `Enter`) unlocks — passing while you can still play is rejected. If no card is playable at all (empty hand / nothing affordable), passing is allowed so the game never soft-locks.
- You and The Keeper alternate plays until both 4-slot orchard rows are full, triggering **Harvest**.
- Higher final Harvest total (repriced card values + Combos + Boons − Ward) earns a **Golden Apple**.
- Draft 1 of 3 Boons between rounds. **First to 3 Golden Apples** (across up to 5 rounds) claims the Orchard Crown.

### Controls

- `Click` / `1–6`: Play card from hand (or pick Boon `1–3` during Boon Draft)
- `Space` / `Enter`: End Turn / Continue from Harvest / Start Match
- `M`: Toggle WebAudio sound mute
- `?` / `H`: Toggle Quick Guide overlay
- `R`: Restart match on current seed (`N` on End screen for next seed)

## Run Locally

Requires Node 22+ (no `npm install`, no build step):

```bash
# Start local static server (default http://127.0.0.1:4173/)
node serve.ts

# Optional URL parameters
# http://127.0.0.1:4173/?seed=42
# http://127.0.0.1:4173/?shot=play&seed=1
# http://127.0.0.1:4173/?shot=start&seed=1
# http://127.0.0.1:4173/?shot=end&seed=1

# Package game/ + screenshots/ + dossier.json into MAKEFUN_OUTPUT_DIR
MAKEFUN_OUTPUT_DIR=/tmp/out-card node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
