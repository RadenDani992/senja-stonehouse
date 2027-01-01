// Senja Stonehouse — match flow and input. You skip SENJA (coral)
// through a four-skip tournament (6, 8, 10, 10 ends), a quick
// 10-end championship match, eighteen one-stone shot drills, or
// the Shot Lab sandbox — on four sheets of ice. Aim, weight,
// curl, throw, sweep, and live with where it stops.

import {
  VIEW, SHEET, TEAMS, MATCH, RIVALS, TOURNAMENT, ICE, setIce,
  weightLabel,
} from './config.js';
import { DRILLS, gradeDrill, drillStarsTotal } from './drills.js';
import {
  makeStone, releaseStone, stepStone, collideStones, anyMoving,
  settleStones, scoreEnd, inFreeGuardZone, distanceToButton,
  shotStone,
} from './physics.js';
import { chooseAiShot, aiWantsSweep } from './ai.js';
import { drawGame, countingLabel } from './render.js';
import { stageShot } from './shots.js';
import {
  ensureAudio, toggleMute, playRelease, playBrush, playClick,
  playChime, setRumble,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);

let seed = Number(params.get('seed') || 0);
function rand() {
  if (!seed) return Math.random();
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

const state = {
  mode: 'title',
  gameKind: 'tournament', // tournament | quick | drills | lab
  rival: 0, matchEnds: RIVALS[0].ends, ladder: [null, null, null, null],
  drill: 0, drillResults: [], drillResult: null, drillBefore: [],
  lab: { shots: 0, totalDist: 0, best: null, counting: 0 },
  shotCall: '',
  end: 1, hammer: 0, nextHammer: 1,
  score: [0, 0], thrown: [0, 0], endScores: [],
  stones: [], liveStone: null, turnTeam: 1,
  aimY: SHEET.centerY, weight: 46, turn: -1,
  sweeping: false, trail: [], particles: [],
  message: '', callout: '', calloutColor: '#f2b544',
  endResult: { team: -1, points: 0 },
  help: false, frozen: false, aiTimer: 0, aiCall: '',
  preShot: null, deliveredIndex: 0, touched: false,
  brushTimer: 0, trailTimer: 0, time: 0,
};
window.__senja = state;

function say(message) {
  state.message = message;
  statusEl.textContent = message;
}

function callout(text, color = '#f2b544') {
  state.callout = text;
  state.calloutColor = color;
}

// The opponent's colours and name ride in TEAMS[1] so every
// renderer and message follows the current rival automatically.
export function setOpponent(index) {
  state.rival = index;
  const r = RIVALS[index];
  Object.assign(TEAMS[1], {
    name: r.name, short: r.short, color: r.color,
    dark: r.dark, light: r.light,
  });
}

export function newMatch() {
  state.score = [0, 0];
  state.endScores = [];
  state.end = 1;
  state.hammer = 0; // Senja opens with hammer
  startEnd();
}

export function startTournament() {
  state.gameKind = 'tournament';
  state.ladder = [null, null, null, null];
  setOpponent(0);
  state.matchEnds = RIVALS[0].ends;
  callout(`${TOURNAMENT[0]} — SENJA vs ${RIVALS[0].name}`, '#f2b544');
  newMatch();
}

export function startQuick() {
  state.gameKind = 'quick';
  setOpponent(3); // straight to the master, full 10 ends
  state.matchEnds = MATCH.ends;
  callout('CHAMPIONSHIP MATCH — 10 ENDS vs GERHANA', '#f2b544');
  newMatch();
}

export function startDrills() {
  state.gameKind = 'drills';
  setOpponent(3);
  state.drill = 0;
  state.drillResults = [];
  startDrill();
}

export function startDrill() {
  const drill = DRILLS[state.drill];
  state.mode = 'aim';
  state.end = state.drill + 1;
  state.matchEnds = DRILLS.length;
  state.hammer = 0;
  state.score = [drillStarsTotal(state.drillResults), DRILLS.length * 3];
  state.thrown = [0, 0];
  state.stones = drill.stones.map(([team, x, y]) => {
    const s = makeStone(team, x, y);
    s.delivered = true; s.spinAngle = (x + y) % 3;
    return s;
  });
  state.drillBefore = [...state.stones];
  state.liveStone = null;
  state.trail = [];
  state.particles = [];
  state.drillResult = null;
  callout(`DRILL ${state.drill + 1}/${DRILLS.length} — ${drill.name.toUpperCase()}`,
    '#f2b544');
  say(`${drill.brief} One stone. Aim, weight, SPACE.`);
}

// The Shot Lab: an open practice sheet. Throw as many stones as
// you like at a staged house, read the ice, chase your average
// distance to the button. Backspace clears, I changes the sheet.
export function startLab() {
  state.gameKind = 'lab';
  setOpponent(3);
  state.mode = 'aim';
  state.end = 1;
  state.matchEnds = 1;
  state.hammer = 0;
  state.score = [0, 0];
  state.thrown = [0, 0];
  state.lab = { shots: 0, totalDist: 0, best: null, counting: 0 };
  state.stones = [
    [1, SHEET.houseX - 12, SHEET.centerY - 18],
    [1, SHEET.houseX + 52, SHEET.centerY + 40],
    [0, 884, SHEET.centerY - 6],
  ].map(([team, x, y]) => {
    const s = makeStone(team, x, y);
    s.delivered = true; s.spinAngle = (x + y) % 3;
    return s;
  });
  state.liveStone = null;
  state.trail = [];
  state.particles = [];
  callout(`SHOT LAB — ${ICE.name}`, '#f2b544');
  say('Shot Lab: throw freely. I changes ice, Backspace clears, R resets.');
}

export function clearLab() {
  state.stones = state.stones.filter((s) => s === state.liveStone);
  state.mode = 'aim';
  say('Sheet cleared. Throw again — read the ice first.');
}

// Six calls a skip actually makes, on Z X C V B N: each presets
// aim and weight for the house as it stands, then you adjust.
export const SHOT_CALLS = [
  ['KeyZ', 'CENTRE GUARD'], ['KeyX', 'DRAW TO BUTTON'],
  ['KeyC', 'FREEZE'], ['KeyV', 'HIT & ROLL'],
  ['KeyB', 'TAKEOUT'], ['KeyN', 'PEEL'],
];

export function applyShotCall(code) {
  const entry = SHOT_CALLS.find(([k]) => k === code);
  if (!entry) return false;
  const [, name] = entry;
  const shot = shotStone(state.stones);
  const targetY = shot ? shot.y : SHEET.centerY;
  state.shotCall = name;
  if (name === 'CENTRE GUARD') {
    state.aimY = SHEET.centerY - state.turn * 18;
    state.weight = 31;
  } else if (name === 'DRAW TO BUTTON') {
    state.aimY = SHEET.centerY - state.turn * 44;
    state.weight = 46;
  } else if (name === 'FREEZE') {
    state.aimY = targetY - state.turn * 42;
    state.weight = 47;
  } else if (name === 'HIT & ROLL') {
    state.aimY = targetY - state.turn * 34;
    state.weight = 60;
  } else if (name === 'TAKEOUT') {
    state.aimY = targetY - state.turn * 40;
    state.weight = 72;
  } else if (name === 'PEEL') {
    const guard = state.stones.find((s) => !s.out && s.team === 1
      && s.x > SHEET.hogX && s.x < SHEET.houseX - SHEET.houseR);
    state.aimY = (guard ? guard.y : targetY) - state.turn * 30;
    state.weight = 86;
  }
  callout(`CALL: ${name}`, TEAMS[0].color);
  say(`Skip calls ${name.toLowerCase()} — adjust, then SPACE.`);
  return true;
}

export function startEnd() {
  state.stones = [];
  state.thrown = [0, 0];
  state.liveStone = null;
  state.trail = [];
  state.particles = [];
  callout(`END ${state.end} — HAMMER ${TEAMS[state.hammer].name}`,
    TEAMS[state.hammer].color);
  nextTurn();
}

function deliveryTeam() {
  const d = state.thrown[0] + state.thrown[1];
  return d % 2 === 0 ? 1 - state.hammer : state.hammer;
}

export function nextTurn() {
  if (state.thrown[0] >= MATCH.stonesPerEnd
      && state.thrown[1] >= MATCH.stonesPerEnd) {
    finishEnd();
    return;
  }
  state.turnTeam = deliveryTeam();
  state.liveStone = null;
  state.sweeping = false;
  if (state.turnTeam === 0) {
    state.mode = 'aim';
    const last = state.thrown[0] === MATCH.stonesPerEnd - 1;
    say(`${last ? 'Hammer stone. ' : ''}${countingLabel(state)}. `
      + 'Aim, set weight, SPACE to throw.');
  } else {
    state.mode = 'aiThink';
    state.aiTimer = 1.0;
    const shot = chooseAiShot(state, rand, RIVALS[state.rival]);
    state.aiShot = shot;
    state.aiCall = shot.call;
    callout(`${TEAMS[1].name} CALLS ${shot.call}`, TEAMS[1].color);
    say(`${TEAMS[1].name} skip calls ${shot.call.toLowerCase()}…`);
  }
}

export function throwStone(team, aimY, weight, turn, call) {
  state.preShot = state.stones.map((s) => ({
    stone: s, x: s.x, y: s.y, out: s.out, guard: inFreeGuardZone(s),
  }));
  state.deliveredIndex = state.thrown[0] + state.thrown[1];
  state.touched = false;
  const stone = makeStone(team, SHEET.hackX, SHEET.centerY);
  stone.spinAngle = 0;
  releaseStone(stone, aimY, weight, turn);
  state.stones.push(stone);
  state.liveStone = stone;
  state.mode = 'sliding';
  state.sweeping = false;
  callout(call || weightLabel(weight), TEAMS[team].color);
  say(team === 0
    ? 'Stone away — HOLD space or mouse to sweep!'
    : `${TEAMS[1].name} stone away (${(call || '').toLowerCase()}).`);
  playRelease();
}

function finishDelivery() {
  const stone = state.liveStone;
  const team = stone.team;
  const removed = settleStones(state.stones, stone, state.touched);
  // Free guard zone: in the first four deliveries an opponent
  // guard cannot be removed; if it is, it is restored and the
  // delivered stone is taken out instead.
  let fgzNote = '';
  if (state.deliveredIndex < MATCH.freeGuardStones && state.preShot) {
    for (const pre of state.preShot) {
      if (pre.guard && !pre.out && pre.stone.team !== team && pre.stone.out) {
        pre.stone.x = pre.x; pre.stone.y = pre.y;
        pre.stone.vx = 0; pre.stone.vy = 0;
        pre.stone.out = false; pre.stone.moving = false;
        stone.out = true;
        fgzNote = 'Free guard restored — delivered stone removed. ';
        break;
      }
    }
  }
  state.thrown[team] += 1;
  state.sweeping = false;
  setRumble(0, false);
  if (state.gameKind === 'lab') {
    const d = stone.out ? 999 : Math.round(distanceToButton(stone));
    state.lab.shots += 1;
    if (!stone.out) {
      state.lab.totalDist += d;
      state.lab.best = state.lab.best === null ? d
        : Math.min(state.lab.best, d);
      if (shotStone(state.stones) === stone) state.lab.counting += 1;
    }
    state.score = [state.lab.counting, state.lab.shots];
    state.mode = 'aim';
    state.liveStone = null;
    const avg = state.lab.shots
      ? Math.round(state.lab.totalDist
        / Math.max(1, state.lab.shots)) : 0;
    callout(`SHOT LAB — ${ICE.name}`, '#f2b544');
    say(stone.out
      ? `Out. ${state.lab.shots} shots, best ${state.lab.best ?? '—'} from the button.`
      : `${d} from the button. ${state.lab.shots} shots, avg ${avg}, best ${state.lab.best}. Throw again.`);
    return;
  }
  if (state.gameKind === 'drills') {
    const drill = DRILLS[state.drill];
    const result = gradeDrill(drill, state.drillBefore, stone, state.stones);
    state.drillResult = result;
    state.drillResults[state.drill] = result.stars;
    state.score = [drillStarsTotal(state.drillResults), DRILLS.length * 3];
    state.mode = 'drillResult';
    callout('');
    say(`${result.headline} — ${result.why}`);
    playChime(result.stars > 0);
    return;
  }
  const hogged = removed.includes(stone) && !state.touched
    && stone.x < SHEET.hogX;
  const note = fgzNote || (hogged ? 'Hogged out — short of the hog line. '
    : stone.out ? 'Stone out of play. ' : '');
  if (state.thrown[0] >= MATCH.stonesPerEnd
      && state.thrown[1] >= MATCH.stonesPerEnd) {
    finishEnd(note);
    return;
  }
  nextTurn();
  if (note) say(note + state.message);
}

export function finishEnd(note = '') {
  const result = scoreEnd(state.stones);
  state.endResult = result;
  if (result.team >= 0) state.score[result.team] += result.points;
  state.endScores.push([
    result.team === 0 ? result.points : 0,
    result.team === 1 ? result.points : 0,
  ]);
  state.nextHammer = result.team < 0 ? state.hammer : 1 - result.team;
  state.mode = 'endScore';
  callout('');
  say(note + (result.team < 0
    ? `Blank end. Hammer stays with ${TEAMS[state.hammer].name}.`
    : `${TEAMS[result.team].name} scores ${result.points}.`));
  playChime(result.team === 0);
}

function advancePanel() {
  ensureAudio();
  if (state.mode === 'title') { startTournament(); return; }
  if (state.mode === 'drillResult') {
    if (state.drill >= DRILLS.length - 1) {
      state.mode = 'drillsEnd';
      callout('');
      say(`Drills complete: ${drillStarsTotal(state.drillResults)} of ${DRILLS.length * 3} stars.`);
      playChime(true);
    } else {
      state.drill += 1;
      startDrill();
    }
    return;
  }
  if (state.mode === 'drillsEnd') { stageTitle(); return; }
  if (state.mode === 'matchEnd') {
    // Tournament: a win climbs the ladder, a loss ends the run.
    if (state.gameKind === 'tournament' && state.score[0] > state.score[1]
        && state.rival < RIVALS.length - 1) {
      state.ladder[state.rival] = [...state.score];
      setOpponent(state.rival + 1);
      state.matchEnds = RIVALS[state.rival].ends;
      callout(`${TOURNAMENT[state.rival]} — SENJA vs ${TEAMS[1].name}`,
        '#f2b544');
      newMatch();
    } else if (state.gameKind === 'tournament') {
      state.ladder[state.rival] = [...state.score];
      stageTitle();
    } else {
      startQuick();
    }
    return;
  }
  if (state.mode === 'endScore') {
    if (state.end >= state.matchEnds) {
      state.mode = 'matchEnd';
      callout('');
      const winner = state.score[0] === state.score[1] ? -1
        : (state.score[0] > state.score[1] ? 0 : 1);
      say(winner < 0 ? 'A drawn match.'
        : `${TEAMS[winner].name} wins ${Math.max(...state.score)}–${Math.min(...state.score)}.`);
      playChime(winner === 0);
    } else {
      state.end += 1;
      state.hammer = state.nextHammer;
      startEnd();
    }
  }
}

function spark(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      r: 1.6 + Math.random() * 2.4, a: 0.9, color,
    });
  }
}

const keys = new Set();
let mouseDown = false;

function update(dt) {
  state.time += dt;
  if (!state.frozen) for (const p of state.trail) p.a -= dt * 0.16;
  state.trail = state.trail.filter((p) => p.a > 0.02);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.a -= dt * 1.6;
  }
  state.particles = state.particles.filter((p) => p.a > 0);
  if (state.frozen) return;

  if (state.mode === 'aiThink') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) {
      const s = state.aiShot;
      throwStone(1, s.aimY, s.weight, s.turn, s.call);
    }
    return;
  }
  if (state.mode !== 'sliding') return;

  const live = state.liveStone;
  state.sweeping = live && live.team === 0
    ? (keys.has('Space') || mouseDown)
    : aiWantsSweep(state.aiCall, live, RIVALS[state.rival]);

  const steps = Math.max(1, Math.round(dt / (1 / 240)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    for (const s of state.stones) {
      if (s.out) continue;
      stepStone(s, h, s === live && state.sweeping);
      s.spinAngle = (s.spinAngle || 0) + s.spin * h;
    }
    for (let a = 0; a < state.stones.length; a++) {
      for (let b = a + 1; b < state.stones.length; b++) {
        const sa = state.stones[a], sb = state.stones[b];
        if (sa.out || sb.out) continue;
        const impact = collideStones(sa, sb);
        if (impact > 12) {
          if (sa === live || sb === live) state.touched = true;
          playClick(impact);
          spark((sa.x + sb.x) / 2, (sa.y + sb.y) / 2,
            Math.min(16, 4 + impact / 18));
        }
      }
    }
  }

  if (live && live.moving) {
    const speed = Math.hypot(live.vx, live.vy);
    setRumble(speed, state.sweeping);
    state.trailTimer -= dt;
    if (state.sweeping && state.trailTimer <= 0) {
      state.trailTimer = 0.045;
      state.trail.push({
        x: live.x + 16, y: live.y, a: 1,
        angle: Math.atan2(live.vy, live.vx),
      });
      if (state.trail.length > 90) state.trail.shift();
    }
    state.brushTimer -= dt;
    if (state.sweeping && state.brushTimer <= 0) {
      state.brushTimer = 0.11;
      playBrush();
      spark(live.x + 26, live.y + (Math.random() < 0.5 ? -26 : 26), 2);
    }
  }
  if (!anyMoving(state.stones)) finishDelivery();
}

// --- Input -------------------------------------------------------
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
  const ox = (rect.width - VIEW.w * scale) / 2;
  const oy = (rect.height - VIEW.h * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

canvas.addEventListener('pointermove', (event) => {
  if (state.mode !== 'aim') return;
  const p = toGame(event);
  state.aimY = Math.max(SHEET.top + 26, Math.min(SHEET.bottom - 26, p.y));
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  mouseDown = true;
  if (state.help) { state.help = false; return; }
  if (['title', 'endScore', 'matchEnd', 'drillResult', 'drillsEnd']
    .includes(state.mode)) {
    advancePanel();
    return;
  }
  if (state.mode === 'aim' && event.pointerType !== 'touch') {
    throwStone(0, state.aimY, state.weight, state.turn,
      weightLabel(state.weight));
  }
});
window.addEventListener('pointerup', () => { mouseDown = false; });

canvas.addEventListener('wheel', (event) => {
  if (state.mode !== 'aim') return;
  event.preventDefault();
  state.weight = Math.max(12, Math.min(96,
    state.weight + (event.deltaY < 0 ? 2 : -2)));
}, { passive: false });

window.addEventListener('keydown', (event) => {
  if (event.repeat) { keys.add(event.code); return; }
  keys.add(event.code);
  ensureAudio();
  const code = event.code;
  if (code === 'KeyM') { say(toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
  if (code === 'KeyH' || code === 'Escape') {
    state.help = !state.help;
    return;
  }
  if (state.help) return;
  if (code === 'KeyI' && ['title', 'aim'].includes(state.mode)) {
    const ice = setIce(ICE.index + 1);
    callout(`ICE: ${ice.name}`, '#9fe3ea');
    say(`${ice.name} — ${ice.blurb}`);
    return;
  }
  if (state.mode === 'title') {
    if (code === 'Digit1') { startTournament(); return; }
    if (code === 'Digit2') { startDrills(); return; }
    if (code === 'Digit3') { startQuick(); return; }
    if (code === 'Digit4') { startLab(); return; }
  }
  if (code === 'Backspace' && state.gameKind === 'lab'
      && state.mode === 'aim') {
    event.preventDefault();
    clearLab();
    return;
  }
  if (code === 'KeyR' && state.mode !== 'title') {
    if (state.gameKind === 'drills') startDrills();
    else if (state.gameKind === 'quick') startQuick();
    else if (state.gameKind === 'lab') startLab();
    else startTournament();
    return;
  }
  if (state.mode === 'aim') {
    if (code === 'ArrowUp' || code === 'KeyW') {
      state.weight = Math.min(96, state.weight + 2);
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      state.weight = Math.max(12, state.weight - 2);
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      state.aimY = Math.max(SHEET.top + 26, state.aimY - 8);
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      state.aimY = Math.min(SHEET.bottom - 26, state.aimY + 8);
    } else if (code === 'KeyQ') state.turn = -1;
    else if (code === 'KeyE') state.turn = 1;
    else if (applyShotCall(code)) { /* six skip calls, Z X C V B N */ }
    else if (code === 'Space' || code === 'Enter') {
      event.preventDefault();
      throwStone(0, state.aimY, state.weight, state.turn,
        weightLabel(state.weight));
    }
    return;
  }
  if ((code === 'Space' || code === 'Enter')
      && ['title', 'endScore', 'matchEnd', 'drillResult', 'drillsEnd']
        .includes(state.mode)) {
    event.preventDefault();
    advancePanel();
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.code));

// --- Boot --------------------------------------------------------
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Title backdrop: a finished-looking house behind the panel.
function stageTitle() {
  state.mode = 'title';
  state.gameKind = 'tournament';
  setOpponent(0);
  state.matchEnds = RIVALS[0].ends;
  state.end = 1; state.hammer = 0;
  state.score = [0, 0]; state.thrown = [0, 0];
  state.callout = '';
  state.stones = [];
  const deco = [
    [1, SHEET.houseX - 8, SHEET.centerY - 14], [0, SHEET.houseX + 46, SHEET.centerY + 34],
    [1, SHEET.houseX - 70, SHEET.centerY + 48], [0, 890, SHEET.centerY - 6],
    [1, 818, SHEET.centerY + 92], [0, SHEET.houseX - 104, SHEET.centerY - 62],
  ];
  for (const [team, x, y] of deco) {
    const s = makeStone(team, x, y);
    s.delivered = true; s.spinAngle = x % 3;
    state.stones.push(s);
  }
  say('Senja Stonehouse — press play.');
}

const shotName = params.get('shot');
if (shotName && stageShot(state, shotName)) {
  state.frozen = true;
} else {
  stageTitle();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#101827';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW.w * scale) / 2,
    (canvas.height - VIEW.h * scale) / 2);
  drawGame(ctx, state, state.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
