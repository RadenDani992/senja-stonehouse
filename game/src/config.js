// Senja Stonehouse — sheet geometry, teams, rivals and match shape.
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

// The tournament ladder: four skips, four temperaments. `error`
// scales how human their misses are, `aggression` how eagerly they
// take out instead of drawing, `sweep` how hard their sweepers work.
export const RIVALS = [
  {
    name: 'ARUS', short: 'ARU', title: 'Club Skip', ends: 6,
    color: '#177e89', dark: '#0b4a52', light: '#9fe3ea',
    error: 1.25, aggression: 0.45, sweep: 0.7,
    blurb: 'Steady club curling. Forgiving misses, honest draws.',
  },
  {
    name: 'LENTERA', short: 'LEN', title: 'Lantern Ace', ends: 8,
    color: '#d99a16', dark: '#7a5206', light: '#ffe3a3',
    error: 0.85, aggression: 0.7, sweep: 1.0,
    blurb: 'Guards first, then freezes behind them. Sweeps hard.',
  },
  {
    name: 'FAJAR', short: 'FAJ', title: 'Dawn Surgeon', ends: 10,
    color: '#c94f7c', dark: '#6e2440', light: '#ffc2d4',
    error: 0.62, aggression: 0.8, sweep: 1.15,
    blurb: 'Surgical draws and hit-and-rolls. Rarely gives a miss.',
  },
  {
    name: 'GERHANA', short: 'GER', title: 'Eclipse Master', ends: 10,
    color: '#6d4fa1', dark: '#372457', light: '#d3bdf2',
    error: 0.5, aggression: 0.92, sweep: 1.3,
    blurb: 'Ten ends against the master: peels, freezes, no mercy.',
  },
];

export const TOURNAMENT = [
  'QUARTER-FINAL', 'SEMI-FINAL', 'THE FINAL', 'ECLIPSE CHALLENGE',
];

// Four sheets of ice. Friction and curl scale the physics, so the
// same weight finishes in a different place on every sheet — the
// skip has to read the ice before calling the shot. Press I on the
// title (or in the Shot Lab) to change sheets.
export const ICE_CONDITIONS = [
  { name: 'SENJA CLASSIC', friction: 1.0, curl: 1.0,
    blurb: 'Honest evening ice. The weight you know.' },
  { name: 'FROSTBITE', friction: 1.22, curl: 0.72,
    blurb: 'Bitter cold: heavy drag, the handle barely bites.' },
  { name: 'GLASS ICE', friction: 0.8, curl: 1.38,
    blurb: 'Polished and quick: stones run long and curl late.' },
  { name: 'LANTERN MELT', friction: 0.9, curl: 1.15,
    blurb: 'Warm lanterns soften the sheet: slick, swinging ice.' },
];

// The live sheet, mutated by setIce so physics and preview agree.
export const ICE = { index: 0, ...ICE_CONDITIONS[0] };
export function setIce(index) {
  ICE.index = ((index % ICE_CONDITIONS.length) + ICE_CONDITIONS.length)
    % ICE_CONDITIONS.length;
  Object.assign(ICE, ICE_CONDITIONS[ICE.index]);
  return ICE;
}

export const MATCH = {
  ends: 10,            // the full championship distance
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
