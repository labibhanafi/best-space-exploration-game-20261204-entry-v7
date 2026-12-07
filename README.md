# SOLSTICE SURVEY

A bright-field space exploration game, built for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Every other survey flies the dark. This one flies the **day side**: a
sunlit chart of the Solace Reach, drawn in pale sky, cream paper and
deep-teal ink, where the danger is not the night but the light itself —
a solar flare front that sweeps the chart and forces the deck to decide.

## The fiction

The survey cutter **SV Lucent**, Captain **Ilsa Marek**, charts the
**Solace Reach** out of **Dayport**. Twenty-one worlds hang on the great
chart — ice, dune, verdant, mirror, ember and crystal worlds, two
derelict hulks, and six of them beyond the Bright Shoal. Every 88 seconds
the **Dawn Echo** glints from somewhere past the shoal. Chart twelve
worlds, recover two dawn relics, and the Echo's source — **the
Glareheart** — opens for the final survey.

## How to play

- **W / ↑** thrust · **A/D** steer · **S** brake · mouse down steers to the pointer
- **E** scan the nearest world · **J** moor & survey it · **K** work its
  surface (core-drill, sift, skim, salvage…) for priced cargo
- **F** dock at Dayport: sell the hold, refuel, repair, fit four upgrades
- **1 / 2** answer the deck when a decision stands — ride the flare out
  (+90 score, hull −5) or shade the sails (−12 fuel); strip a derelict
  (+120 cr) or search her properly (what she carries, kept)
- Contracts pay at Dayport for ice worlds charted, relics recovered and
  worlds charted beyond the Bright Shoal. The expedition route is drawn
  on the chart with the fuel cost of every leg.
- Win by reading the Dawn Echo at the Glareheart. Lose the hull, or drift
  out of fuel beyond Dayport's reach, and the survey ends.
- Leave the helm alone and the autopilot flies the attract loop.

## Layout of the entry

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  the vendored library.
- `game/` — the game itself, plain static files, no build step, no
  network: `index.html` plus ES modules under `game/src/`
  (`config.js` palette & economics, `world.js` the Reach and its 21
  sites, `render.js` every pixel, `main.js` flight, work and decisions,
  `shots.js` the deterministic screenshot scenes, `input.js`, `sound.js`,
  `random.js`).
- `screenshots/` — four real renders of the game (the first is the
  cover), staged deterministically by `shots.js` via `?shot=` scenes.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Serve it locally with `node serve.ts` and open http://localhost:8080.

## License

MIT — see `LICENSE`.
