// The Arus skip: reads the house the way a skip does and calls a
// shot — draw, guard, freeze or takeout — then throws it with a
// human-sized error so good player stones genuinely survive.

import { SHEET, MATCH } from './config.js';
import { shotStone, inHouse, distanceToButton } from './physics.js';

function gauss(rand) {
  // Box–Muller, one value.
  const u = Math.max(1e-6, rand()), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Choose aim/weight/turn for the AI delivery. `state` carries the
// end, stones thrown, hammer and score so late-end calls change:
// protect a lead with guards, chase with draws to the button.
export function chooseAiShot(state, rand = Math.random) {
  const shot = shotStone(state.stones);
  const myStones = state.stones.filter((s) => s.team === 1 && inHouse(s));
  const thrown = state.thrown[0] + state.thrown[1];
  const lastStone = state.thrown[1] === MATCH.stonesPerEnd - 1;
  const leading = state.score[1] > state.score[0];
  let call, aimY, weight, turn = rand() < 0.5 ? -1 : 1;

  if (shot && shot.team === 0 && distanceToButton(shot) < 74) {
    // Player is shot rock: take it out, or freeze onto it late.
    if (lastStone && distanceToButton(shot) < 34) {
      call = 'FREEZE';
      aimY = shot.y - turn * 42;
      weight = 47 + gauss(rand) * 1.6;
    } else {
      call = 'TAKEOUT';
      aimY = shot.y - turn * 40;
      weight = 72 + gauss(rand) * 2.4;
    }
  } else if (shot && shot.team === 1 && myStones.length >= 2 && leading) {
    call = 'GUARD';
    aimY = SHEET.centerY + (rand() < 0.5 ? -46 : 46);
    weight = 31 + gauss(rand) * 1.8;
  } else if (!shot && thrown < 4 && state.hammer === 1) {
    // With hammer, open the end with a centre guard to build behind.
    call = 'CENTRE GUARD';
    aimY = SHEET.centerY + gauss(rand) * 8;
    weight = 30 + gauss(rand) * 1.6;
  } else {
    call = lastStone ? 'DRAW FOR THE END' : 'DRAW';
    const targetY = SHEET.centerY + gauss(rand) * 20;
    aimY = targetY - turn * 44; // allow for the late curl
    weight = 46 + gauss(rand) * 2.0;
  }
  aimY += gauss(rand) * 7;
  return { call, aimY, weight: Math.max(18, Math.min(92, weight)), turn };
}

// The AI sweeps its own draws when they look light, and leaves
// takeouts alone — the same judgement the player is asked to make.
export function aiWantsSweep(call, stone) {
  if (!stone.moving) return false;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (call.includes('DRAW') || call.includes('FREEZE')) {
    return stone.x > SHEET.hogX - 160 && speed < 190;
  }
  if (call.includes('GUARD')) return stone.x > 560 && speed < 130;
  return false;
}
