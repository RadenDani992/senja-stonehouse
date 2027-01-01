# senja-stonehouse

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/RadenDani992/senja-stonehouse/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Senja Stonehouse** — tournament curling at dusk: **4 AI skips,
4 sheets of ice, 18 shot drills, Shot Lab**. You skip SENJA, the
coral stones, up a lantern-lit ladder: ARUS the Club Skip over 6
ends, LENTERA the Lantern Ace over 8, FAJAR the Dawn Surgeon over
10, and GERHANA the Eclipse Master in the Eclipse Challenge — or
jump straight into a 10-end championship match, sharpen every
call on the 18-drill practice sheet (54 stars), or throw freely
in the Shot Lab sandbox and chase your average to the button.

- **A complete match:** up to 10 ends, 8 stones each, alternating
  delivery, hammer throws last and passes to the team that did
  not score, blank ends keep the hammer, only the closest stone
  scores. Win and you climb: quarter-final, semi-final, the
  final, the Eclipse Challenge.
- **Four sheets of ice:** Senja Classic, Frostbite (heavy drag,
  dead handle), Glass Ice (runs long, curls late) and Lantern
  Melt (slick and swinging). Press I to change sheets — the same
  weight finishes somewhere else on every one.
- **Six shot calls:** Z centre guard, X draw, C freeze, V hit &
  roll, B takeout, N peel — each presets aim and weight for the
  house as it stands. The dashed preview is the real curl curve
  from the same physics, ice included.
- **Sweeping with a trade:** hold to sweep and the stone carries
  farther and straighter, brush trail bright behind the sweepers —
  drag a light draw over the hog line, or overcook it through.
- **Rules with teeth:** hog-line removals, back-line outs, and
  free-guard protection for the first four stones of every end.
- **Four skips who read the house:** Arus guards a lead and
  freezes late with club-sized misses; Lentera buries stones
  behind guards and sweeps hard; Fajar hits surgical draws and
  hit-and-rolls; Gerhana peels your guards, freezes on your shot
  rock and barely misses at all. Each has their own error,
  aggression and sweeping crew.
- Procedural ice, granite, lanterns and sound. No assets, no
  libraries, no network requests.

## Play

**[Play Senja Stonehouse](https://radendani992.github.io/senja-stonehouse/game/)**

| Control | Action |
|---|---|
| 1 / 2 / 3 / 4 (title) | tournament / 18 drills / championship / Shot Lab |
| I | change ice (Classic / Frostbite / Glass / Lantern Melt) |
| Z X C V B N | six shot calls: guard / draw / freeze / hit&roll / takeout / peel |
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
job under `game/src/`: `config` (sheet, teams, rival ladder and
the four ices), `physics` (ice-scaled drag and curl, sweeping,
collisions, scoring), `ai` (the four skips' calls), `drills`
(the 18 shot drills and their star grading), `audio` (procedural
sound), `render` (the dusk rink), `shots` (screenshot states)
and `main` (tournament, drills, Shot Lab and match flow).

MIT licensed. Built for make.fun's
[best curling game](https://make.fun/bounty/best-curling-game-20261228-2125)
bounty.
