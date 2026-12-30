// The rival skips: each reads the house the way a skip does and
// calls a shot — draw, guard, freeze, peel or takeout — then throws
// it with a human-sized error scaled by who they are. Arus misses
// like a club player; Gerhana barely misses at all.

import { SHEET, MATCH, RIVALS } from './config.js';
import { shotStone, inHouse, distanceToButton } from './physics.js';

function gauss(rand) {
  // Box–Muller, one value.
  const u = Math.max(1e-6, rand()), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Choose aim/weight/turn for the rival delivery. `state` carries
// the end, stones thrown, hammer and score so late-end calls
// change: protect a lead with guards, chase with draws, and the
// master peels your guards instead of drawing around them.
export function chooseAiShot(state, rand = Math.random, rival = RIVALS[0]) {
  const err = rival.error;
  const shot = shotStone(state.stones);
  const myStones = state.stones.filter((s) => s.team === 1 && inHouse(s));
  const thrown = state.thrown[0] + state.thrown[1];
  const lastStone = state.thrown[1] === MATCH.stonesPerEnd - 1;
  const leading = state.score[1] > state.score[0];
  const behind = state.score[1] < state.score[0];
  const playerGuard = state.stones.find((s) => s.team === 0 && !s.out
    && s.x > SHEET.hogX && s.x < SHEET.houseX - SHEET.houseR
    && Math.abs(s.y - SHEET.centerY) < 52);
  let call, aimY, weight, turn = rand() < 0.5 ? -1 : 1;

  if (playerGuard && thrown >= MATCH.freeGuardStones
      && rand() < rival.aggression * 0.55 && !lastStone) {
    // Aggressive skips peel the guard instead of curling around it.
    call = 'PEEL THE GUARD';
    aimY = playerGuard.y - turn * 30;
    weight = 86 + gauss(rand) * 2.2 * err;
  } else if (shot && shot.team === 0
      && distanceToButton(shot) < 58 + rival.aggression * 44) {
    // Player is shot rock: take it out, or freeze onto it late.
    if ((lastStone || rival.aggression < 0.6)
        && distanceToButton(shot) < 34) {
      call = 'FREEZE';
      aimY = shot.y - turn * 42;
      weight = 47 + gauss(rand) * 1.6 * err;
    } else {
      call = behind ? 'TAKEOUT — CHASING' : 'TAKEOUT';
      aimY = shot.y - turn * 40;
      weight = 72 + gauss(rand) * 2.4 * err;
    }
  } else if (shot && shot.team === 1 && myStones.length >= 2 && leading) {
    call = 'GUARD';
    aimY = SHEET.centerY + (rand() < 0.5 ? -46 : 46);
    weight = 31 + gauss(rand) * 1.8 * err;
  } else if (!shot && thrown < 4 && state.hammer === 1) {
    // With hammer, open the end with a centre guard to build behind.
    call = 'CENTRE GUARD';
    aimY = SHEET.centerY + gauss(rand) * 8 * err;
    weight = 30 + gauss(rand) * 1.6 * err;
  } else if (shot && shot.team === 1 && !lastStone && rand() < 0.4) {
    // Already counting: bury a second stone behind cover.
    call = 'DRAW BEHIND';
    aimY = SHEET.centerY + gauss(rand) * 26 * err - turn * 44;
    weight = 45 + gauss(rand) * 1.8 * err;
  } else {
    call = lastStone ? 'DRAW FOR THE END' : 'DRAW';
    const targetY = SHEET.centerY + gauss(rand) * 20 * err;
    aimY = targetY - turn * 44; // allow for the late curl
    weight = 46 + gauss(rand) * 2.0 * err;
  }
  aimY += gauss(rand) * 7 * err;
  return { call, aimY, weight: Math.max(18, Math.min(94, weight)), turn };
}

// Rival sweepers work as hard as their skip demands: the master's
// crew drags light draws home, the club crew sometimes just watches.
export function aiWantsSweep(call, stone, rival = RIVALS[0]) {
  if (!stone.moving) return false;
  const speed = Math.hypot(stone.vx, stone.vy);
  const reach = 150 + rival.sweep * 60;
  if (call.includes('DRAW') || call.includes('FREEZE')) {
    return stone.x > SHEET.hogX - reach && speed < 150 + rival.sweep * 60;
  }
  if (call.includes('GUARD') && !call.includes('PEEL')) {
    return stone.x > 560 && speed < 100 + rival.sweep * 50;
  }
  return false;
}
