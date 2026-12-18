# SEASONWHEEL ORCHARD — Play a Suit, Turn the Season, Reprice Every Card (36 Cards, 4 Suits, 5 Orchard Rounds, 12 Combos)

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/canbejo/seasonwheel-orchard/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/canbejo/seasonwheel-orchard/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A deterministic, single-screen botanical card duel in an **Orchard Dusk** palette, built with zero external assets (pure procedural Canvas 2D + local WebAudio synthesis).

## Core causal mechanic (1 → 2 → 3)

1. **PLAY A SUIT** — spend Sap (0–3) to place a card from your hand into one of your 4 orchard row slots (click or keys `1–6`).
2. **THE SEASON WHEEL TURNS** — the giant wooden-and-brass Season Wheel in the center rotates to the played card's suit (Bloom → Sun → Rain → Frost).
3. **EVERY CARD REPRICES** — every card in both rows and your hand reprices on the spot: active season suit **+2 ▲**, opposite suit **−1 ▼**, old value struck through beside the new one. Harvest score uses final repriced values, so play order is the tactical decision.

## Verified content

- **36 unique cards** (4 suits × 9) with Sap costs 0–3, base values 2–7, procedural icons, and micro-effects (+1 Card, +1 Sap, Ward 2, Peek +2).
- **5 orchard rounds** against **The Keeper** AI with visible intent (next planned card, suit shift, and projected repriced score after your Ward).
- **12 named combos** live-tracked in the HUD ledger with honest progress labels.
- **9 draftable boons** (pick 1 of 3 between rounds).
- Deterministic seeded engine (`?seed=`, default 1), fixed-timestep animation, local WebAudio, localStorage best result. Anti-pass rule: you must play at least one affordable card before End Turn unlocks.

## How to play

- Start each turn with 3 Sap and draw 1 (starting hand of 5).
- Play at least 1 affordable card, then End Turn. You and The Keeper alternate until both 4-slot rows are full, triggering Harvest.
- Higher final total (repriced values + combos + boons − Ward) earns a Golden Apple. First to 3 apples across up to 5 rounds claims the Orchard Crown.

Controls: click / `1–6` play card, `Space`/`Enter` end turn, `M` mute, `?`/`H` guide, `R` restart.

## Run locally

Node 22+, no install, no build step:

```sh
node serve.ts
# http://127.0.0.1:4173/  (add ?seed=42, or ?shot=play&seed=1)

# Package game/ + screenshots/ + dossier.json
MAKEFUN_OUTPUT_DIR=/tmp/out-card node main.ts

# Regression checks
node tests/regression.test.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
