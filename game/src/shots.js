// Staged states for the dossier screenshots (?shot=cover|aim|
// sweep|score). Each is a real mid-match position rendered by the
// game's own code: sheet from above, house, stones of both teams,
// a brush trail, and end / hammer / score on screen.

import { SHEET, TEAMS, RIVALS } from './config.js';
import { makeStone } from './physics.js';

// Stage a tournament position against a named rival.
function vsRival(state, index, matchEnds) {
  const r = RIVALS[index];
  state.gameKind = 'tournament';
  state.rival = index;
  state.matchEnds = matchEnds;
  Object.assign(TEAMS[1], {
    name: r.name, short: r.short, color: r.color,
    dark: r.dark, light: r.light,
  });
}

function placed(team, x, y, spinAngle = 0.6) {
  const s = makeStone(team, x, y);
  s.delivered = true;
  s.spinAngle = spinAngle;
  return s;
}

function trailBehind(x, y, n = 16) {
  const trail = [];
  for (let i = 0; i < n; i++) {
    trail.push({
      x: x - i * 26,
      y: y + Math.sin(i * 0.55) * 7 + i * 1.6,
      a: 1 - i / (n + 3),
      angle: 0.08,
    });
  }
  return trail;
}

// Cover: THE FINAL, end 8 of 10 vs GERHANA, Senja hammer, a draw
// sliding in behind a guard, sweepers working, brush trail behind.
export function stageCover(state) {
  vsRival(state, 2, 10);
  state.mode = 'sliding';
  state.end = 8; state.hammer = 0;
  state.score = [6, 5]; state.thrown = [6, 7];
  state.stones = [
    placed(1, SHEET.houseX - 6, SHEET.centerY - 12, 0.4),   // Arus shot rock
    placed(0, SHEET.houseX + 44, SHEET.centerY + 38, 1.2),
    placed(1, SHEET.houseX - 66, SHEET.centerY + 52, 2.1),
    placed(0, SHEET.houseX - 96, SHEET.centerY - 58, 0.9),
    placed(1, SHEET.houseX + 88, SHEET.centerY - 40, 1.7),
    placed(0, 884, SHEET.centerY - 8, 0.2),                  // centre guard
    placed(1, 812, SHEET.centerY + 96, 2.6),
    placed(0, SHEET.houseX - 128, SHEET.centerY + 88, 1.4),
  ];
  const live = placed(0, 742, SHEET.centerY + 30, 0.8);
  live.moving = true; live.vx = 210; live.vy = -14;
  live.turn = -1; live.spin = -2.2; live.releaseSpeed = 400;
  state.stones.push(live);
  state.liveStone = live;
  state.sweeping = true;
  state.trail = trailBehind(live.x - 18, live.y + 4, 18);
  state.callout = 'FINAL · DRAW BEHIND THE GUARD!';
  state.calloutColor = '#e4572e';
  state.message = 'HOLD to sweep — farther and straighter · FAJAR is shot rock';
  return state;
}

// Aim: the dashed curl line, ghost finish, weight meter on
// TAKEOUT, skip's broom on the target stone.
export function stageAim(state) {
  vsRival(state, 1, 8);
  state.mode = 'aim';
  state.end = 6; state.hammer = 1;
  state.score = [4, 3]; state.thrown = [4, 4];
  state.stones = [
    placed(1, SHEET.houseX - 18, SHEET.centerY + 6, 0.5),
    placed(0, SHEET.houseX + 58, SHEET.centerY - 44, 1.9),
    placed(1, 876, SHEET.centerY - 78, 1.1),                 // guard, off the takeout line
    placed(0, SHEET.houseX - 84, SHEET.centerY + 66, 2.4),
    placed(1, SHEET.houseX + 96, SHEET.centerY + 30, 0.7),
    placed(0, 800, SHEET.centerY - 104, 1.5),
  ];
  state.aimY = SHEET.centerY - 24;
  state.weight = 72;
  state.turn = 1;
  state.trail = trailBehind(700, SHEET.centerY + 120, 8);
  state.callout = 'SEMI-FINAL · TAKEOUT CALLED';
  state.calloutColor = '#f2b544';
  state.message = 'Mouse aims · wheel sets weight · Q/E curl · SPACE throws';
  return state;
}

// Sweep: a light draw being dragged over the hog line by hard
// sweeping, trail bright behind the brushes.
export function stageSweep(state) {
  vsRival(state, 3, 10);
  state.mode = 'sliding';
  state.end = 10; state.hammer = 0;
  state.score = [7, 7]; state.thrown = [7, 8];
  state.stones = [
    placed(1, SHEET.houseX + 10, SHEET.centerY - 20, 0.3),
    placed(0, SHEET.houseX - 52, SHEET.centerY + 44, 1.6),
    placed(1, SHEET.houseX - 90, SHEET.centerY - 66, 2.2),
    placed(0, 900, SHEET.centerY + 10, 0.9),
    placed(1, SHEET.houseX + 70, SHEET.centerY + 58, 1.3),
  ];
  const live = placed(0, 664, SHEET.centerY - 34, 1.0);
  live.moving = true; live.vx = 168; live.vy = 6;
  live.turn = 1; live.spin = 2.2; live.releaseSpeed = 380;
  state.stones.push(live);
  state.liveStone = live;
  state.sweeping = true;
  state.trail = trailBehind(live.x - 16, live.y, 20);
  state.callout = 'ECLIPSE CHALLENGE · SWEEP IT HOME!';
  state.calloutColor = '#e4572e';
  state.message = 'Last stone vs GERHANA — sweep it into the house!';
  return state;
}

// Score: end complete, counting stones ringed in the house,
// scoreboard and hammer for the next end on the panel.
export function stageScore(state) {
  vsRival(state, 3, 10);
  state.mode = 'endScore';
  state.end = 8; state.hammer = 0; state.nextHammer = 1;
  state.score = [8, 5]; state.thrown = [8, 8];
  state.endResult = { team: 0, points: 2 };
  state.stones = [
    placed(0, SHEET.houseX - 4, SHEET.centerY + 8, 0.4),
    placed(0, SHEET.houseX + 38, SHEET.centerY - 30, 1.8),
    placed(1, SHEET.houseX - 62, SHEET.centerY - 48, 2.5),
    placed(1, SHEET.houseX + 84, SHEET.centerY + 44, 1.0),
    placed(0, 888, SHEET.centerY - 6, 0.7),
    placed(1, 820, SHEET.centerY + 92, 2.0),
  ];
  state.trail = trailBehind(940, SHEET.centerY + 30, 10);
  state.message = 'SENJA scores 2 · hammer to GERHANA, Eclipse Challenge';
  return state;
}

export function stageShot(state, name) {
  if (name === 'cover') return stageCover(state);
  if (name === 'aim') return stageAim(state);
  if (name === 'sweep') return stageSweep(state);
  if (name === 'score') return stageScore(state);
  return null;
}
