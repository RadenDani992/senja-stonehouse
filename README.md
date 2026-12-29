# senja-stonehouse

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Senja Stonehouse** — an original curling game at dusk. You skip
SENJA, the coral stones, against the ARUS skip over four ends on a
lantern-lit sheet: call the shot, throw it, sweep it home.

- **A complete match:** 4 ends, 8 stones each, alternating delivery,
  hammer throws last and passes to the team that did not score,
  blank ends keep the hammer, only the closest stone scores.
- **Calls that matter:** centre guards, draws behind cover, freezes,
  hit-and-rolls, takeouts and peels — the weight meter speaks the
  sport's language (GUARD / DRAW / HIT & ROLL / TAKEOUT / PEEL) and
  the dashed preview is the real curl curve from the same physics.
- **Sweeping with a trade:** hold to sweep and the stone carries
  farther and straighter, brush trail bright behind the sweepers —
  drag a light draw over the hog line, or overcook it through.
- **Rules with teeth:** hog-line removals, back-line outs, and
  free-guard protection for the first four stones of every end.
- **A skip who reads the house:** Arus guards a lead, freezes late,
  and takes out your shot rock — with human-sized throwing error.
- Procedural ice, granite, lanterns and sound. No assets, no
  libraries, no network requests.

## Play

**[Play Senja Stonehouse](https://radendani992.github.io/senja-stonehouse/game/)**

| Control | Action |
|---|---|
| Mouse move | aim the skip's broom |
| Mouse wheel / ↑ ↓ | set weight |
| Q / E | curl left / right |
| ← → / A D | fine aim |
| Space / click | throw |
| Hold Space / mouse | sweep while it slides |
| H | help |
| M | mute |
| R | restart match |

## Run locally

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`
with the vendored make.fun library. The game source is split by
job under `game/src/`: `config` (sheet and teams), `physics`
(drag, curl, sweeping, collisions, scoring), `ai` (the Arus
skip's calls), `audio` (procedural sound), `render` (the dusk
rink), `shots` (screenshot states) and `main` (match flow).

MIT licensed. Built for make.fun's
[best curling game](https://make.fun/bounty/best-curling-game-20261228-2125)
bounty.
