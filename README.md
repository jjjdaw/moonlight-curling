# Moonlight Curling 🌙

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/jjjdaw/moonlight-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/jjjdaw/moonlight-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

A complete, original curling game that plays offline in a desktop browser.
Built for the [make.fun](https://make.fun/bounty/best-curling-game-20261228-2125)
bounty "Make the best curling game".

## Play

Open `game/index.html` in Chrome (double-click works — no server, no build,
no network). Or serve the folder: `npx serve game`.

## Controls

- **Mouse / ← →** — aim (dotted line previews the curl at draw weight)
- **Q / E** — choose curl direction (in-turn / out-turn)
- **Hold mouse or Space, release** — charge power and throw
  (soft = draw, medium = hit, hard = take-out)
- **Hold mouse / S and wiggle** while your stone slides — sweep:
  the stone runs straighter and farther, with a brush trail
- **R** — new match

## The game

- Top-down sheet with house, hog/back lines, hack, brush trail, scoreboard
- Real curling scoring: only the closest team scores, per stone inside
  the opponent's best; hammer passes to the team that didn't score
- 6 stones per team, 4 ends, extra end if tied, win/lose settlement
- Physics: ice friction, late-breaking curl, sweeping effect, elastic
  stone collisions with spin transfer, hogged stones removed
- AI skip ("EMBER") that simulates candidate draws, take-outs and guards
  before choosing, with human-like execution error
- Synthesized sound (no audio files), original art drawn in code

## Layout

- `game/` — static game (`index.html`, `css/`, `js/` split by responsibility:
  config, physics, score, ai, render, input, main)
- `screenshots/` — real renders of the game
- `main.ts` — Node 22 entry builder: copies `game/` + `screenshots/` to
  `/output` (or `./out`) and writes `dossier.json`
- `vendor/` — official make.fun kit file goes here when submitting

MIT licensed. Showcase scenes for screenshots: `game/index.html#scene=aim`
(also `slide`, `house`, `score`).

## Submission TODO (not yet done)

- `vendor/makefun-game.ts` — copy verbatim from the official make.fun kit
  before submitting (`vendor/` is currently empty; `main.ts` falls back to a
  local dossier until the kit file is present). Do not hand-write this file.
- AI coding-session transcript — attach/export before submitting.
- GitHub repository — not created yet; create and push only after the owner
  confirms the entry.
