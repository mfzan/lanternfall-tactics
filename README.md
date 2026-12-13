# LANTERNFALL TACTICS

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/mfzan/lanternfall-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/mfzan/lanternfall-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Hold the drowning isles — 5 maps, 6 lantern-keepers, 8 tide-beasts, 12 rites, rising flood, relic shop, 2 bosses.**

Turn-based tactics on isles at dusk, with one twist: **the island floods**.
The tide rises every round and drowns low tiles first, so positioning is a
race against the water. Ground you fight on in round 1 is underwater by
round 4 — for you *and* for the beasts, if you lure them low.

## Play

Open `game/index.html` in a browser (or `node serve.ts`, then
http://localhost:8123/game/). No build step, no network, no assets —
everything is canvas-drawn and every sound is a WebAudio oscillator.

## How it plays

- Click a keeper (gold ring): **blue** tiles are move range (Dijkstra over
  terrain + flood costs, with path preview), **red** is strike range,
  **purple** is rite range. Move, then strike / cast / wait. Undo takes
  back an unspent move.
- Hover any beast for a **forecast**: your damage, its counter, terrain
  DEF, and whether the blow kills.
- **The flood**: each tile shows elevation pips. Tide height rises every
  round (faster on later maps). Flooded tiles cost +2 move and bite for
  3 HP a round; deep flood sweeps for 6. The tide meter warns which
  terrain drowns next round. Shrines heal, high rock gives +2 DEF,
  bridges stay dry longer than the shallows around them.
- **Turn-order rail** across the top (by SPD), unit cards with HP/stats/
  rites, battle log, objective tracker, ember purse.
- Enemy AI seeks dry ground, prefers killing blows and weak keepers,
  avoids standing in flood, and wades toward you when it cannot strike.
- Keyboard: arrows/WASD cursor, Enter confirm, Esc cancel, Tab next
  keeper, 1/2 rites, E end turn, M mute. Campaign progress, embers and
  relics save to `localStorage`.

## Content

- **6 keeper classes** — Lantern-Keeper, Tide-Caller, Rope-Warden,
  Bell-Smith, Gull-Scout, Salt-Medic — each with 2 of the **12 rites**
  (Lantern Flare, Glass Ward, Surge Lance, Undertow, Rope Snare, Anchor
  Haul, Bell Toll, Slag Shot, Gull Dive, Warning Cry, Brine Mend,
  Kindle Again), with cooldowns, pulls, roots, stuns, AoE and heals.
- **8 tide-beast kinds** — Lantern Crab, Glass Eel (swims), Gullfiend
  (flies), Drowned Brute, Brine Spitter, Mist Wraith (flies), Reef
  Hound, Barnacle Knight.
- **5 campaign maps** — Ember Shoal (rout), The Rope Bridges (hold the
  shrine 3 rounds), Mother of Lanterns (boss), The Sunken Market (rout),
  Throne of the Drowned King (boss). **2 bosses** with 64/88 HP.
- **Relic shop** between maps: 6 relics (Everwick +3 ATK, Dry Boots,
  Storm Lens +1 rite range, Ember Kettle, Golden Rope +1 MOVE, Second
  Bell −1 cooldowns) bought with embers looted from beasts.

## Layout

```
game/index.html      page shell (1280×720 canvas)
game/src/data.js     6 classes, 8 beasts, 12 rites, 6 relics, 5 maps, 2 bosses
game/src/engine.js   turn engine: movement, forecast, rites, flood, beast AI
game/src/render.js   tile/unit painting, highlights, HP bars
game/src/screens.js  title, battle HUD, tide meter, shop, victory/defeat
game/src/audio.js    WebAudio synth SFX
game/src/shots.js    ?shot=1..4 screenshot scenes (real engine states)
game/src/main.js     input (mouse + keyboard), flow, save/load
main.ts              dossier hand-in program (Node 22)
vendor/makefun-game.ts  vendored make.fun dossier library, unchanged
screenshots/         4 real renders of the game
```

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes `out/dossier.json` plus copies of `game/` and `screenshots/`.
