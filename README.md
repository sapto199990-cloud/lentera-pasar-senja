# Lentera Terakhir Pasar Senja

![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sapto199990-cloud/lentera-pasar-senja/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sapto199990-cloud/lentera-pasar-senja/reward.svg)

An entry for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete, original point-and-click mystery that plays offline in a desktop
browser from its own static files. The heirloom Pusaka lantern has vanished
from Pasar Senja, the night market, an hour before the festival lighting.
Play inspector Rani: explore four painted rooms, question Bimo, Sari and Pak
Darma through branching dialogue, collect and combine five inventory items,
follow a chain of connected puzzles (a case opened from inside, a twine-bound
crate, a lost cat bell, oil footprints), and light the lantern before the
ceremony bells.

## How to play

- Click a labelled hotspot to walk there and examine, search, talk or travel.
- Click an inventory item to select it, then click a hotspot to use it there.
  Click the selected item again to examine it.
- Dialogue choices are clickable (or press 1–3). Tab cycles hotspots,
  Enter uses one, H asks for a hint, Esc cancels item use.
- The case-notes panel tracks your investigation; press J (or the Journal
  button) for the evidence journal, where each earned clue is written up.
- Progress saves automatically in the browser: the title screen offers
  Continue until the case is closed.
- Everything is drawn and sounded from code: no external files, no network.

## Run it

```bash
node serve.ts        # then open http://localhost:8080
```

## Hand it in (make.fun)

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
node tests/test-logic.mjs                             # deterministic tests
node tools-shots.mjs                                  # retake screenshots
```

## Layout

- `game/` — the playable game (`index.html` + ES modules under `src/`:
  `logic.js` pure puzzle logic, `scenes.js` rooms/dialogue data,
  `render.js` canvas painting, `audio.js` WebAudio synth, `shots.js`
  screenshot staging, `main.js` browser shell)
- `main.ts` — hands the game in with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `screenshots/` — four real renders of the game
- `tests/` — deterministic tests for puzzle logic, win condition and caps

## License

MIT — see `LICENSE`.
