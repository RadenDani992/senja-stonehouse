# senja-stonehouse

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Senja Stonehouse** — tournament curling at dusk: **10 ends, 3 AI
skips, 12 shot drills**. You skip SENJA, the coral stones, up a
lantern-lit ladder: ARUS the Club Skip over 6 ends, LENTERA the
Lantern Ace over 8, and GERHANA the Eclipse Master over the full
championship 10 — or jump straight into a 10-end championship
match, or sharpen every call on the 12-drill practice sheet
(36 stars: button draws, centre and corner guards, freezes,
hit-and-rolls, peels, the double, the hammer draw).

- **A complete match:** up to 10 ends, 8 stones each, alternating
  delivery, hammer throws last and passes to the team that did
  not score, blank ends keep the hammer, only the closest stone
  scores. Win and you climb: quarter-final, semi-final, the final.
- **Calls that matter:** centre guards, draws behind cover, freezes,
  hit-and-rolls, takeouts and peels — the weight meter speaks the
  sport's language (GUARD / DRAW / HIT & ROLL / TAKEOUT / PEEL) and
  the dashed preview is the real curl curve from the same physics.
- **Sweeping with a trade:** hold to sweep and the stone carries
  farther and straighter, brush trail bright behind the sweepers —
  drag a light draw over the hog line, or overcook it through.
- **Rules with teeth:** hog-line removals, back-line outs, and
  free-guard protection for the first four stones of every end.
- **Three skips who read the house:** Arus guards a lead and
  freezes late with club-sized misses; Lentera buries stones
  behind guards and sweeps hard; Gerhana peels your guards,
  freezes on your shot rock and barely misses at all. Each has
  their own error, aggression and sweeping crew.
- Procedural ice, granite, lanterns and sound. No assets, no
  libraries, no network requests.

## Play

**[Play Senja Stonehouse](https://radendani992.github.io/senja-stonehouse/game/)**

| Control | Action |
|---|---|
| 1 / 2 / 3 (title) | tournament / 12 drills / championship 10 ends |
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
job under `game/src/`: `config` (sheet, teams and the rival
ladder), `physics` (drag, curl, sweeping, collisions, scoring),
`ai` (the three skips' calls), `drills` (the 12 shot drills and
their star grading), `audio` (procedural sound), `render` (the
dusk rink), `shots` (screenshot states) and `main` (tournament,
drills and match flow).

MIT licensed. Built for make.fun's
[best curling game](https://make.fun/bounty/best-curling-game-20261228-2125)
bounty.
