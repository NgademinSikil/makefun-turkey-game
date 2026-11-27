[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/NgademinSikil/makefun-turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/NgademinSikil/makefun-turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# GOBBLE RUN — A Turkey's Great Escape

A complete, original turkey escape game for the [make.fun bounty](https://make.fun/bounty/turkey-run-game-01): **Make the best turkey escape game**.

Thanksgiving is coming and the turkey is not waiting around. Run 1000 metres
across the farmyard to the forest while the farmer chases you from behind,
throwing carving knives. Jump the fences, the hay bales, the pumpkins and the
glowing oven — slide under the knives — and grab corn, pumpkin pie and golden
feathers on the way. Three lives. Five levels, from morning to night. Get
caught and dinner is served; reach the forest and you escape.

## How to play

- **SPACE / ↑ / W / click** — jump (also starts the game and restarts it)
- **↓ / S** — slide under the flying carving knives (or slam down from a jump)
- **P** — pause, **M** — sound on/off, **R** — restart
- Mouse and keyboard both work; the game runs in a desktop browser from its
  own static files, with no network request. All sound is synthesized with
  WebAudio — no audio files.

## What is in it

- A side-scrolling runner with escalating speed and five day phases
  (morning → midday → golden hour → dusk → night)
- The farmer: he gains ground every time you stumble, and winds up to throw
  knives at head height
- Hazards: fence, hay bale, pumpkin, brick oven with live fire, carving knife
- Pickups: corn (+10), pumpkin pie (+25), golden feather (+50), heart (+1 life)
- Combo multiplier, distance progress bar to the forest, lives, best distance
- Title screen, pause, caught and escaped end screens, all with restart
- Particle feathers, dust, drifting autumn leaves, parallax farm with barn

## Play it locally

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output and writes
`dossier.json` with the kit's vendored `buildDossier`.

## Screenshots

`1-start.png` is the title screen, `2-play.png` a run in play, `3-hazard.png`
the oven-and-knives stretch at dusk with one life left, `4-escaped.png` the
escape. All four are real renders of this game's own code, posed with
`?shot=start|play|hazard|escaped&seed=1` the way the kit's `shots.json` does it.

---

Built for [make.fun](https://make.fun/?ref=ds1567x3) — earn 10% of everything your referrals win for 90 days.
