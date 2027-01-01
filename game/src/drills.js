// Eighteen shot drills: one stone, one called shot, three stars.
// Each drill stages a real position and grades where the granite
// finishes — the practice sheet beside the tournament rink.

import { SHEET } from './config.js';
import { distanceToButton, inHouse } from './physics.js';

const C = SHEET.centerY;
const H = SHEET.houseX;

// stones: [team, x, y] already in play. kind decides the grading.
export const DRILLS = [
  { name: 'Draw to the Button', kind: 'button', stones: [],
    brief: 'Empty house. Draw it onto the button.' },
  { name: 'Centre Guard', kind: 'guard', stones: [],
    brief: 'Lay a centre guard in front of the house.' },
  { name: 'Corner Guard', kind: 'cornerGuard', stones: [[0, H - 10, C - 30]],
    brief: 'You are shot rock. Guard the corner, not the centre.' },
  { name: 'First Takeout', kind: 'takeout', stones: [[1, H - 14, C + 6]],
    brief: 'Their stone sits shot. Take it out of the house.' },
  { name: 'Draw Behind Cover', kind: 'behindGuard',
    stones: [[0, 884, C - 6], [1, H + 40, C + 44]],
    brief: 'Curl in behind your own guard and take shot rock.' },
  { name: 'Freeze the Shot', kind: 'freeze', stones: [[1, H - 6, C - 10]],
    brief: 'Freeze onto their shot stone. Touching, not moving it.' },
  { name: 'Hit and Roll', kind: 'hitRoll', stones: [[1, H - 30, C + 34]],
    brief: 'Remove theirs and roll yours to stay counting.' },
  { name: 'Peel the Guard', kind: 'peel',
    stones: [[1, 884, C - 4], [1, H - 4, C + 12]],
    brief: 'Peel their centre guard clean off the sheet.' },
  { name: 'The Long Draw', kind: 'button',
    stones: [[1, H - 58, C - 64], [1, H + 62, C - 40]],
    brief: 'Two of theirs in the rings. Thread the draw to shot.' },
  { name: 'Double Trouble', kind: 'double',
    stones: [[1, H - 16, C - 20], [1, H + 26, C + 30], [0, H + 66, C - 52]],
    brief: 'Two rival stones counting. Remove at least one, stay in.' },
  { name: 'Hammer Draw', kind: 'button',
    stones: [[1, H - 26, C + 18], [1, H + 34, C - 28], [0, 876, C + 8]],
    brief: 'Last stone, down one. Draw for the win, behind cover.' },
  { name: 'Eclipse Shot', kind: 'behindGuard',
    stones: [[0, 884, C + 2], [1, H - 8, C - 14], [1, H + 48, C + 36]],
    brief: 'The master guards the button. Curl behind yours and steal it.' },
  { name: 'Runback Takeout', kind: 'takeout',
    stones: [[1, H - 44, C - 6], [0, H - 96, C - 10]],
    brief: 'Their shot hides behind your stone. Run yours back into it.' },
  { name: 'Corner Freeze', kind: 'freeze', stones: [[1, H + 30, C - 58]],
    brief: 'Freeze onto the corner stone without spilling it out.' },
  { name: 'Guard the Count', kind: 'guard',
    stones: [[0, H - 18, C + 16], [0, H + 36, C - 34]],
    brief: 'You count two. Lay the centre guard and lock the end.' },
  { name: 'Peel and Stay', kind: 'peel',
    stones: [[1, 876, C + 30], [0, H - 6, C - 18]],
    brief: 'Peel their corner guard. Yours is already shot — protect it.' },
  { name: 'The Surgeon Draw', kind: 'button',
    stones: [[1, H - 20, C - 44], [1, H - 20, C + 44], [1, H + 52, C]],
    brief: 'Fajar walls the house. Split the gap and take the button.' },
  { name: 'Championship Stone', kind: 'behindGuard',
    stones: [[0, 888, C - 4], [1, H - 4, C + 8], [1, H + 44, C - 38],
      [1, H - 52, C + 52]],
    brief: 'End 10, down one, hammer in hand. Behind cover for the title.' },
];

function starsFor(value, gold, silver) {
  if (value <= gold) return 3;
  if (value <= silver) return 2;
  return 1;
}

// Grade a finished drill delivery. `before` is the staged stones,
// `live` the delivered stone after settling, `stones` everything.
export function gradeDrill(drill, before, live, stones) {
  const out = live.out;
  const d = distanceToButton(live);
  const rivalsInHouse = stones.filter((s) => s.team === 1 && inHouse(s));
  const shot = stones.filter(inHouse)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b))[0];
  const fail = (why) => ({ stars: 0, headline: 'NO STAR', why });

  switch (drill.kind) {
    case 'button': {
      if (out || !inHouse(live)) return fail('It never reached the house.');
      if (shot !== live) return fail('In the rings, but not shot rock.');
      return { stars: starsFor(d, 26, 58), headline: 'SHOT ROCK',
        why: `Finished ${Math.round(d)} from the button.` };
    }
    case 'guard': {
      const inZone = !out && live.x > SHEET.hogX && live.x < H - SHEET.houseR
        && Math.abs(live.y - C) < 44;
      if (!inZone) return fail('A guard lives centre, short of the house.');
      return { stars: starsFor(Math.abs(live.y - C), 14, 30),
        headline: 'GUARD LAID', why: 'Centre cover, exactly where a skip wants it.' };
    }
    case 'cornerGuard': {
      const inZone = !out && live.x > SHEET.hogX && live.x < H - 40
        && Math.abs(live.y - C) >= 52 && Math.abs(live.y - C) < 120;
      if (!inZone) return fail('Corner guards sit wide of the centre line.');
      return { stars: starsFor(Math.abs(Math.abs(live.y - C) - 78), 16, 34),
        headline: 'CORNER COVERED', why: 'Wide cover for the side door.' };
    }
    case 'takeout': {
      const target = before[0];
      if (target && inHouse(target)) return fail('Their stone still counts.');
      if (out) return { stars: 1, headline: 'REMOVED',
        why: 'Theirs is gone; yours rolled out too.' };
      return { stars: inHouse(live) ? 3 : 2, headline: 'TAKEOUT!',
        why: inHouse(live) ? 'Removed, and yours stayed counting.'
          : 'Removed clean.' };
    }
    case 'behindGuard': {
      if (out || !inHouse(live)) return fail('It has to finish in the house.');
      if (shot !== live) return fail('In, but not shot rock behind the guard.');
      return { stars: starsFor(d, 34, 66), headline: 'BEHIND COVER',
        why: `Shot rock, ${Math.round(d)} from the button, guard still up.` };
    }
    case 'freeze': {
      const target = before[0];
      const gap = Math.hypot(live.x - target.x, live.y - target.y);
      if (out) return fail('Frozen stones stay in play.');
      if (gap > 64) return fail('Too far away to call that a freeze.');
      return { stars: starsFor(gap, 36, 50), headline: 'FROZEN ON',
        why: `Resting ${Math.round(gap)} from their shot stone.` };
    }
    case 'hitRoll': {
      const target = before[0];
      if (target && inHouse(target)) return fail('Theirs still counts.');
      if (out || !inHouse(live)) return { stars: 1, headline: 'HIT, NO ROLL',
        why: 'Removed, but yours left the house.' };
      return { stars: starsFor(d, 52, 84), headline: 'HIT & ROLL',
        why: 'Theirs gone, yours rolled in and counts.' };
    }
    case 'peel': {
      const guard = before[0];
      if (!guard.out && guard.x > SHEET.hogX) {
        return fail('Their guard is still standing.');
      }
      return { stars: out ? 3 : 2, headline: 'PEELED!',
        why: out ? 'Guard gone, shooter gone — a clean peel.'
          : 'Guard removed.' };
    }
    case 'double': {
      const removed = before.filter((s) => s.team === 1 && !inHouse(s)).length;
      if (!removed) return fail('Both of theirs still count.');
      const stay = !out && inHouse(live);
      return { stars: removed >= 2 ? 3 : stay ? 2 : 1,
        headline: removed >= 2 ? 'THE DOUBLE!' : 'ONE REMOVED',
        why: `${removed} rival stone${removed > 1 ? 's' : ''} out of the house`
          + `${stay ? ', yours stayed in' : ''}.` };
    }
    default:
      return fail('Unknown drill.');
  }
}

export function drillStarsTotal(results) {
  return results.reduce((sum, s) => sum + (s || 0), 0);
}
