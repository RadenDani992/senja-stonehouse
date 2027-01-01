// Stone physics: ice drag, late curl, sweeping and stone-on-stone
// collisions. Pure functions over plain stone objects so the aim
// preview can run the exact same integrator the live slide uses.

import { SHEET, PHYSICS, ICE, weightToSpeed } from './config.js';

export function makeStone(team, x, y) {
  return {
    team, x, y, vx: 0, vy: 0, turn: 0, spin: 0,
    moving: false, out: false, delivered: false, id: Math.random(),
  };
}

export function releaseStone(stone, aimY, weight, turn) {
  const dx = SHEET.houseX - SHEET.hackX;
  const dy = aimY - SHEET.centerY;
  const len = Math.hypot(dx, dy);
  const speed = weightToSpeed(weight);
  stone.x = SHEET.hackX;
  stone.y = SHEET.centerY;
  stone.vx = (dx / len) * speed;
  stone.vy = (dy / len) * speed;
  stone.turn = turn; // -1 curls up-sheet, +1 curls down-sheet
  stone.spin = turn * 2.4;
  stone.moving = true;
  stone.delivered = true;
  stone.releaseSpeed = speed;
}

// One integration step. Sweeping warms the ice ahead of the stone:
// less drag (it travels farther) and less bite (it curls less),
// which is exactly the trade a real sweeping call makes.
export function stepStone(stone, dt, sweeping) {
  if (!stone.moving) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed <= PHYSICS.stopSpeed) {
    stone.vx = 0; stone.vy = 0; stone.moving = false;
    return;
  }
  const ux = stone.vx / speed, uy = stone.vy / speed;
  // The sheet itself scales drag and bite: Frostbite kills both
  // run and curl, Glass Ice lets the stone run and swing.
  const drag = PHYSICS.friction * ICE.friction * (sweeping ? 0.82 : 1);
  // Curl grows as the stone slows: the handle bites late.
  const late = Math.max(0, 1 - speed / (stone.releaseSpeed || 420));
  const curl = stone.turn * PHYSICS.curl * ICE.curl
    * (0.25 + late * 1.15) * (sweeping ? 0.6 : 1);
  stone.vx += (-uy * curl - ux * drag) * dt;
  stone.vy += (ux * curl - uy * drag) * dt;
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;
  stone.spin *= Math.max(0, 1 - dt * 0.35);
}

// Equal-mass elastic collision with a little energy loss. Returns
// the impact strength (0 when the stones merely touch) for sound.
export function collideStones(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const min = SHEET.stoneR * 2;
  if (dist === 0 || dist >= min) return 0;
  const nx = dx / dist, ny = dy / dist;
  const overlap = (min - dist) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (rel <= 0) return 0;
  const impulse = rel * PHYSICS.restitution;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  a.moving = Math.hypot(a.vx, a.vy) > PHYSICS.stopSpeed;
  b.moving = true;
  b.turn = a.turn * 0.4;
  b.releaseSpeed = Math.max(160, Math.hypot(b.vx, b.vy));
  return rel;
}

export function anyMoving(stones) {
  return stones.some((s) => s.moving && !s.out);
}

// Stones that leave the sheet, cross the back line, or stop short
// of the hog line never having touched another stone are removed.
export function settleStones(stones, deliveredStone, touched) {
  const removed = [];
  for (const s of stones) {
    if (s.out) continue;
    const offSheet = s.y < SHEET.top + 6 || s.y > SHEET.bottom - 6;
    const throughHouse = s.x - SHEET.stoneR > SHEET.backX;
    const hogged = s === deliveredStone && !touched && s.x < SHEET.hogX;
    if (offSheet || throughHouse || hogged) {
      s.out = true; s.moving = false; removed.push(s);
    }
  }
  return removed;
}

export function distanceToButton(stone) {
  return Math.hypot(stone.x - SHEET.houseX, stone.y - SHEET.centerY);
}

export function inHouse(stone) {
  return !stone.out && distanceToButton(stone) <= SHEET.houseR + SHEET.stoneR;
}

export function inFreeGuardZone(stone) {
  return !stone.out && stone.x > SHEET.hogX && stone.x < SHEET.houseX
    && !inHouse(stone);
}

// Only the team with the closest stone scores, one point for each
// of its stones closer than the opponent's best.
export function scoreEnd(stones) {
  const counting = stones.filter(inHouse)
    .map((s) => ({ team: s.team, d: distanceToButton(s) }))
    .sort((a, b) => a.d - b.d);
  if (!counting.length) return { team: -1, points: 0, shotTeam: -1 };
  const winner = counting[0].team;
  let points = 0;
  for (const c of counting) {
    if (c.team !== winner) break;
    points += 1;
  }
  return { team: winner, points, shotTeam: winner };
}

export function shotStone(stones) {
  const counting = stones.filter(inHouse)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  return counting[0] || null;
}

// The dashed aim preview: run the real integrator on a ghost stone
// with no collisions, so the curve shown is the curve thrown.
export function predictPath(aimY, weight, turn) {
  const ghost = makeStone(0, SHEET.hackX, SHEET.centerY);
  releaseStone(ghost, aimY, weight, turn);
  const points = [{ x: ghost.x, y: ghost.y }];
  for (let i = 0; i < 900 && ghost.moving; i++) {
    stepStone(ghost, 1 / 60, false);
    if (i % 6 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (ghost.x > SHEET.right) break;
  }
  points.push({ x: ghost.x, y: ghost.y });
  return { points, restX: ghost.x, restY: ghost.y };
}
