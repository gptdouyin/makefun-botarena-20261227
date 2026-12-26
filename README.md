# makefun-botarena-20261227

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/gptdouyin/makefun-botarena-20261227/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/gptdouyin/makefun-botarena-20261227/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**BotArena** — a replayable duel arena for autonomous bots, in one self-contained
HTML file (no libraries, no network, works offline).

Two bots fight over sealed-bid delivery orders: 30 orders per leg, each 1–5 capacity
units with a price cap of 8–28¢, 24 starting capacity per bot, cost 3¢ per unit. A bid
is a whole-order price that must beat total cost (3¢ × size) and not exceed the cap;
the lowest valid bid wins, ties go to seat A, and the winner spends the capacity and
earns bid − cost. Leg 2 replays the **identical** order sequence with seats swapped,
so draw luck and seat advantage cancel out. Same seed + same bots always produce the
identical duel log, verified by a short FNV-1a log hash shown on screen.

Five screens:

- **Arena** — pick bots and seed, step / play / pause / rewind through both legs with
  both bids, capacities and scores visible.
- **Replay** — re-run any duel from its seed, per-order winner reasons, seed + log
  hash, and a run-twice-and-compare determinism check.
- **Leaderboard** — round-robin league over all bots (win 3 / draw 1 / loss 0).
- **Version comparison** — two bot versions vs the same three opponents on the same
  seed, with score differences and the list of orders whose winner flipped.
- **Developer** — bot interface documentation and full duel-log JSON export/import
  (import re-runs the seed and verifies the hash).

Built-in deterministic bots: **Impulse** (aggressive), **Margin v1 / v2**
(profit-first, two tunings), **Adaptive** (capacity-adaptive), **Dice** (seeded
pseudo-random) and **Sniper** (patient late spender).

## Run it

Open `game/index.html` in any desktop browser — that's it. Optional deep links:
`game/index.html?screen=replay&seed=20261227&bot1=adaptive&bot2=margin-v2&step=20`.

Hand-in program (copies `game/` + `screenshots/` and writes `dossier.json`,
byte-identical across runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bot interface

A bot is one pure function. It receives the current order, seat, leg, both
capacities, both scores, orders remaining and a private seeded `rng()` stream
(so even a random bot replays exactly), and returns an integer bid in cents for
the whole order — above `3 * order.size`, at most `order.cap` — or `null` to pass:

```js
function bid(ctx) {
  if (ctx.myCapacity < ctx.order.size) return null;
  const cost = 3 * ctx.order.size;
  if (cost + 1 > ctx.order.cap) return null;
  return Math.max(cost + 1, ctx.order.cap - 6);
}
```

## Add a bot

Register it in `game/index.html` next to the built-ins and it appears in every
picker, the league and version comparison:

```js
registerBot({
  id: "my-bot",
  name: "My Bot",
  kind: "One line on how it bids.",
  bid(ctx) { /* ... */ return 9; }
});
```

MIT licensed.
