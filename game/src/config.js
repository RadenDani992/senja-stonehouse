// Senja Stonehouse — sheet geometry, teams and match shape.
// One clear job: every number the rest of the game agrees on.

export const VIEW = { w: 1280, h: 480 };

export const SHEET = {
  left: 56, right: 1224, top: 88, bottom: 434,
  centerY: 261,
  hackX: 148,          // where every stone is delivered from
  hogX: 742,           // a stone stopping short of here is hogged out
  houseX: 1024,        // the button
  backX: 1162,         // beyond this a stone is out of play
  houseR: 118,         // outer ring (the 12-foot)
  stoneR: 16,
};

export const TEAMS = [
  { id: 0, name: 'SENJA', short: 'SEN', color: '#e4572e', dark: '#8f2f14', light: '#ffb59d' },
  { id: 1, name: 'ARUS', short: 'ARU', color: '#177e89', dark: '#0b4a52', light: '#9fe3ea' },
];

export const MATCH = {
  ends: 4,
  stonesPerEnd: 8,     // per team, alternating, hammer throws last
  freeGuardStones: 4,  // first four deliveries: guards are protected
};

// Weight is the player's 0..100 dial. The labels are the sport's own
// language for where that weight is meant to finish.
export function weightLabel(weight) {
  if (weight < 38) return 'GUARD';
  if (weight < 54) return 'DRAW';
  if (weight < 66) return 'HIT & ROLL';
  if (weight < 82) return 'TAKEOUT';
  return 'PEEL';
}

export function weightToSpeed(weight) {
  return 250 + weight * 3.4; // px/s at release
}

export const PHYSICS = {
  friction: 96,        // px/s^2 of ice drag on a resting-line stone
  curl: 17,            // lateral px/s^2 at full curl late in the slide
  restitution: 0.93,   // stone-on-stone energy kept
  stopSpeed: 7,
};
