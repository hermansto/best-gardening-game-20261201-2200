# Ember Garden

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/hermansto/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/hermansto/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tend a garden through four seasons in one day. Plant seeds in the beds,
water them with the can (limited water — refill at the well), pull weeds,
shoo pests, and harvest each crop at peak ripeness for coins. Every season
favours a different crop, so what you plant now decides what the season
rewards.

## How to play

- **Click a bed** to plant the selected seed, water a growing crop, or
  harvest a ripe one (ripe crops glow gold and say RIPE!).
- **Keys 1–4** pick a seed: Ember Tomato, Sun Pumpkin, Moon Berry,
  Frost Carrot. **Space** waters the bed under the mouse.
- **Click the well** (or press R) to refill the watering can.
- A day lasts 96 seconds — Spring, Summer, Autumn, Winter, 24 seconds
  each. The season calendar at the top always shows which crop earns a
  +2 coin season bonus. Day score is the coins banked.

## Play it

Open `game/index.html` in a desktop browser — the game is plain static
files with no network request, no build step, and all art drawn in code
(canvas) with tiny WebAudio blips. Serve it locally with any static server,
for example `python3 -m http.server` inside `game/`.

Screenshot scenes: `game/index.html?shot=planting`,
`?shot=watering`, `?shot=harvest`.

## Layout

- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/`
  and `screenshots/` to the output directory and writes `dossier.json`.
- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (numbers), `state.js` (rules), `render.js` (drawing),
  `input.js` (keyboard + mouse), `audio.js` (blips), `shots.js`
  (screenshot scenes), `main.js` (game loop).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
