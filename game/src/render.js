// All drawing: a dusk rink seen from above, the sheet and house,
// granite stones, sweepers and their brush trail, and a scoreboard
// in the sport's own spirit. Procedural only — no image assets.

import {
  VIEW, SHEET, TEAMS, MATCH, RIVALS, TOURNAMENT, ICE, weightLabel,
} from './config.js';
import { predictPath, inHouse, distanceToButton } from './physics.js';
import { DRILLS } from './drills.js';

const INK = '#16233a';
const PAPER = '#fdf6e9';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = PAPER, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Deterministic pebble texture so the ice is identical every frame.
function pebble(i) {
  const x = Math.sin(i * 127.1) * 43758.5453;
  const y = Math.sin(i * 311.7) * 12543.1234;
  return [SHEET.left + (x - Math.floor(x)) * (SHEET.right - SHEET.left),
          SHEET.top + (y - Math.floor(y)) * (SHEET.bottom - SHEET.top)];
}

export function drawBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#1b2a4a');
  sky.addColorStop(0.55, '#3a3f63');
  sky.addColorStop(1, '#7a4a56');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Distant rooftops and a low sun behind the rink boards.
  ctx.fillStyle = 'rgba(255,183,120,0.85)';
  ctx.beginPath(); ctx.arc(1158, 52, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(18,26,48,0.9)';
  for (let i = 0; i < 9; i++) {
    const x = i * 152 - 20, h = 26 + ((i * 37) % 22);
    ctx.beginPath();
    ctx.moveTo(x, 88); ctx.lineTo(x + 40, 88 - h); ctx.lineTo(x + 96, 88 - h);
    ctx.lineTo(x + 132, 88); ctx.closePath(); ctx.fill();
  }
  // String lanterns over the sheet, gently swaying.
  for (let i = 0; i < 12; i++) {
    const x = 70 + i * 104;
    const sway = Math.sin(time * 0.9 + i * 1.7) * 3;
    ctx.strokeStyle = 'rgba(253,246,233,0.35)';
    ctx.beginPath(); ctx.moveTo(x, 58); ctx.lineTo(x + sway, 74); ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, 79, 1, x + sway, 79, 15);
    glow.addColorStop(0, 'rgba(255,205,130,0.95)');
    glow.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + sway, 79, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? '#e4572e' : '#f2b544';
    ctx.beginPath(); ctx.ellipse(x + sway, 79, 5.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawSheet(ctx) {
  // Wooden boards framing the ice.
  ctx.fillStyle = '#5a3d2b';
  roundRect(ctx, SHEET.left - 14, SHEET.top - 14,
    SHEET.right - SHEET.left + 28, SHEET.bottom - SHEET.top + 28, 18);
  ctx.fill();
  ctx.fillStyle = '#6e4c34';
  roundRect(ctx, SHEET.left - 8, SHEET.top - 8,
    SHEET.right - SHEET.left + 16, SHEET.bottom - SHEET.top + 16, 14);
  ctx.fill();
  const ice = ctx.createLinearGradient(SHEET.left, 0, SHEET.right, 0);
  ice.addColorStop(0, '#cfe6f2');
  ice.addColorStop(0.6, '#e8f4fa');
  ice.addColorStop(1, '#d7ecf6');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.left, SHEET.top,
    SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
  ctx.fill();
  ctx.save();
  roundRect(ctx, SHEET.left, SHEET.top,
    SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
  ctx.clip();
  ctx.fillStyle = 'rgba(120,165,195,0.20)';
  for (let i = 0; i < 420; i++) {
    const [x, y] = pebble(i);
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // The house: 12, 8, 4 foot rings and the button.
  const rings = [
    [SHEET.houseR, '#2e5f8a'], [78, '#fdf6e9'],
    [42, '#c4452c'], [15, '#fdf6e9'],
  ];
  for (const [r, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.centerY, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2e5f8a';
  ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.centerY, 5, 0, Math.PI * 2); ctx.fill();
  // Sheet lines: centre, tee, hog and back.
  ctx.strokeStyle = 'rgba(46,95,138,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(SHEET.left + 10, SHEET.centerY);
  ctx.lineTo(SHEET.right - 10, SHEET.centerY);
  ctx.moveTo(SHEET.houseX, SHEET.top + 8);
  ctx.lineTo(SHEET.houseX, SHEET.bottom - 8);
  ctx.stroke();
  ctx.strokeStyle = '#c4452c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(SHEET.hogX, SHEET.top + 6);
  ctx.lineTo(SHEET.hogX, SHEET.bottom - 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(22,35,58,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(SHEET.backX, SHEET.top + 6);
  ctx.lineTo(SHEET.backX, SHEET.bottom - 6);
  ctx.stroke();
  text(ctx, 'HOG', SHEET.hogX - 8, SHEET.top + 20, 13, 'rgba(150,45,28,0.9)', 'right');
  text(ctx, 'BACK', SHEET.backX + 6, SHEET.top + 20, 13, 'rgba(22,35,58,0.75)');
  // The hack: two footholds the delivery pushes from.
  ctx.fillStyle = '#33475f';
  roundRect(ctx, SHEET.hackX - 26, SHEET.centerY - 30, 34, 11, 5); ctx.fill();
  roundRect(ctx, SHEET.hackX - 26, SHEET.centerY + 19, 34, 11, 5); ctx.fill();
  ctx.restore();
}

export function drawStone(ctx, stone, time) {
  const team = TEAMS[stone.team];
  ctx.fillStyle = 'rgba(22,35,58,0.28)';
  ctx.beginPath();
  ctx.ellipse(stone.x + 4, stone.y + 6, SHEET.stoneR, SHEET.stoneR * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  const granite = ctx.createRadialGradient(
    stone.x - 6, stone.y - 7, 3, stone.x, stone.y, SHEET.stoneR + 2);
  granite.addColorStop(0, '#f4f6f8');
  granite.addColorStop(0.65, '#aeb9c2');
  granite.addColorStop(1, '#6d7a86');
  ctx.fillStyle = granite;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, SHEET.stoneR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(22,35,58,0.45)';
  ctx.lineWidth = 1.5; ctx.stroke();
  // Coloured handle band: the team's colour, readable at a glance.
  ctx.fillStyle = team.color;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.dark;
  ctx.beginPath(); ctx.arc(stone.x, stone.y, 6.5, 0, Math.PI * 2); ctx.fill();
  const a = (stone.spinAngle || 0) + time * (stone.moving ? stone.spin : 0);
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stone.x - Math.cos(a) * 7, stone.y - Math.sin(a) * 7);
  ctx.lineTo(stone.x + Math.cos(a) * 7, stone.y + Math.sin(a) * 7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(stone.x - 6, stone.y - 8, 3, 0, Math.PI * 2); ctx.fill();
}

// A sweeper: simple top-down figure, broom scrubbing ahead of the
// stone. Two of them work the line when sweeping is called.
export function drawSweeper(ctx, x, y, team, phase, vigorous) {
  const sway = Math.sin(phase) * (vigorous ? 7 : 3);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 26, y + sway);
  ctx.stroke();
  ctx.fillStyle = '#f2b544';
  roundRect(ctx, x + 24, y + sway - 4, 15, 8, 3); ctx.fill();
  ctx.fillStyle = TEAMS[team].color;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3c79b';
  ctx.beginPath(); ctx.arc(x + 2, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = TEAMS[team].dark;
  ctx.beginPath(); ctx.arc(x + 1, y, 5, Math.PI * 0.9, Math.PI * 1.9); ctx.fill();
}

export function drawBrushTrail(ctx, trail) {
  for (const p of trail) {
    ctx.fillStyle = `rgba(255,255,255,${0.55 * p.a})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 34, 15, p.angle || 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawAim(ctx, state, time) {
  const { points, restX, restY } = predictPath(state.aimY, state.weight, state.turn);
  ctx.strokeStyle = 'rgba(22,35,58,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.lineDashOffset = -time * 42;
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  // Ghost of where the weight finishes, and the skip's broom target.
  ctx.strokeStyle = TEAMS[0].color;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(Math.min(restX, SHEET.backX), restY, SHEET.stoneR, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(SHEET.houseX + 52, state.aimY + 26);
  ctx.lineTo(SHEET.houseX + 16, state.aimY);
  ctx.stroke();
  ctx.fillStyle = '#f2b544';
  roundRect(ctx, SHEET.houseX + 4, state.aimY - 5, 17, 10, 3); ctx.fill();
  text(ctx, state.turn < 0 ? '↩ CURL' : 'CURL ↪', SHEET.hackX + 6,
    SHEET.centerY - 52, 16, INK, 'left');
}

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = 'rgba(16,24,39,0.88)';
  roundRect(ctx, 40, 8, 1200, 46, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(242,181,68,0.65)';
  ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, 'SENJA STONEHOUSE', 62, 31, 21, '#f2b544');
  const hammerTeam = TEAMS[state.hammer];
  const stage = state.gameKind === 'drills'
    ? `DRILL ${state.end} / ${DRILLS.length} · ${ICE.name}`
    : state.gameKind === 'lab'
      ? `SHOT LAB · ${ICE.name}`
      : state.gameKind === 'tournament'
        ? `${TOURNAMENT[state.rival]} · END ${state.end} / ${state.matchEnds}`
        : `END ${state.end} / ${state.matchEnds} · ${ICE.name}`;
  text(ctx, stage, 452, 31, 16, PAPER, 'center');
  text(ctx, state.gameKind === 'lab'
    ? `🎯 BEST ${state.lab.best ?? '—'}`
    : `🔨 HAMMER ${hammerTeam.name}`, 668, 31, 17, hammerTeam.light, 'center');
  // Score in the sport's own board style, with stones still to throw.
  for (let t = 0; t < 2; t++) {
    const x = 842 + t * 196;
    ctx.fillStyle = TEAMS[t].color;
    ctx.beginPath(); ctx.arc(x, 31, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${TEAMS[t].name} ${state.score[t]}`, x + 18, 31, 22, PAPER);
    const left = MATCH.stonesPerEnd - state.thrown[t];
    for (let i = 0; i < MATCH.stonesPerEnd; i++) {
      ctx.fillStyle = i < left ? TEAMS[t].light : 'rgba(253,246,233,0.22)';
      ctx.beginPath(); ctx.arc(x + 118 + (i % 4) * 13, 23 + Math.floor(i / 4) * 16, 4.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawWeightMeter(ctx, state) {
  const x = 330, y = 446, w = 620, h = 20;
  ctx.fillStyle = 'rgba(16,24,39,0.88)';
  roundRect(ctx, x - 128, y - 8, w + 256, 36, 10); ctx.fill();
  text(ctx, 'WEIGHT', x - 112, y + 10, 16, '#f2b544');
  const zones = [[0, 38, '#7fb3d5'], [38, 54, '#58b368'], [54, 66, '#f2b544'], [66, 82, '#e4572e'], [82, 100, '#a83232']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + (a / 100) * w, y, ((b - a) / 100) * w, h);
  }
  const mx = x + (state.weight / 100) * w;
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.moveTo(mx, y - 7); ctx.lineTo(mx - 8, y - 17); ctx.lineTo(mx + 8, y - 17);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(mx - 2, y - 4, 4, h + 8);
  text(ctx, `${weightLabel(state.weight)} ${Math.round(state.weight)}`,
    x + w + 18, y + 10, 18, PAPER);
}

export function drawMessageBar(ctx, state) {
  ctx.fillStyle = 'rgba(16,24,39,0.88)';
  roundRect(ctx, 190, 438, 900, 36, 10); ctx.fill();
  text(ctx, state.message, 640, 456, 19, PAPER, 'center');
}

function panel(ctx, w, h) {
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2 + 18;
  ctx.fillStyle = 'rgba(16,24,39,0.93)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 2.4; ctx.stroke();
  return { x, y };
}

export function drawTitle(ctx, state, time) {
  const { x, y } = panel(ctx, 980, 348);
  text(ctx, 'SENJA STONEHOUSE', 640, y + 46, 44, '#f2b544', 'center');
  text(ctx, '4 skips · 4 sheets of ice · 18 drills · Shot Lab — you are SENJA',
    640, y + 82, 19, PAPER, 'center', 'normal');
  // The ladder: four skips, 6 then 8 then 10 then 10 ends.
  RIVALS.forEach((r, i) => {
    const rx = 640 + (i - 1.5) * 238;
    ctx.fillStyle = 'rgba(253,246,233,0.07)';
    roundRect(ctx, rx - 112, y + 102, 224, 92, 12); ctx.fill();
    ctx.strokeStyle = r.color; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = r.color;
    ctx.beginPath(); ctx.arc(rx, y + 126, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${TOURNAMENT[i]} · ${r.ends} ENDS`, rx, y + 152, 14, '#f2b544', 'center');
    text(ctx, `${r.name} — ${r.title}`, rx, y + 174, 17, PAPER, 'center');
  });
  const lines = [
    '1 TOURNAMENT — beat all four skips    2  18 SHOT DRILLS, 54 stars',
    '3 CHAMPIONSHIP — 10 ends vs GERHANA    4  SHOT LAB sandbox',
    `I ice: ${ICE.name} · Z X C V B N six shot calls · SPACE throw, HOLD sweep`,
  ];
  lines.forEach((l, i) => text(ctx, l, 640, y + 228 + i * 28, 17.5, '#cfe0ee', 'center', 'normal'));
  const pulse = 1 + Math.sin(time * 3.2) * 0.03;
  ctx.save();
  ctx.translate(640, y + 318); ctx.scale(pulse, pulse);
  ctx.fillStyle = TEAMS[0].color;
  roundRect(ctx, -150, -22, 300, 44, 22); ctx.fill();
  text(ctx, '▶  PLAY THE TOURNAMENT', 0, 1, 18, PAPER, 'center');
  ctx.restore();
  void x;
}

export function drawEndPanel(ctx, state) {
  const { y } = panel(ctx, 620, 264);
  const r = state.endResult;
  const headline = r.team < 0 ? 'BLANK END'
    : `${TEAMS[r.team].name} SCORES ${r.points}`;
  const stage = state.gameKind === 'tournament'
    ? `${TOURNAMENT[state.rival]} · ` : '';
  text(ctx, `${stage}END ${state.end} OF ${state.matchEnds} COMPLETE`,
    640, y + 44, 20, '#f2b544', 'center');
  text(ctx, headline, 640, y + 88, 40, r.team < 0 ? PAPER : TEAMS[r.team].light, 'center');
  text(ctx, `SENJA ${state.score[0]}  —  ${state.score[1]} ${TEAMS[1].name}`,
    640, y + 132, 27, PAPER, 'center');
  const next = state.end >= state.matchEnds
    ? 'The match is decided.'
    : `Hammer to ${TEAMS[state.nextHammer].name} for end ${state.end + 1}.`;
  text(ctx, next, 640, y + 168, 18, '#cfe0ee', 'center', 'normal');
  ctx.fillStyle = TEAMS[0].color;
  roundRect(ctx, 640 - 118, y + 192, 236, 46, 23); ctx.fill();
  text(ctx, state.end >= state.matchEnds ? '▶  FINAL RESULT' : '▶  NEXT END',
    640, y + 215, 20, PAPER, 'center');
}

export function drawMatchPanel(ctx, state) {
  const { y } = panel(ctx, 660, 284);
  const winner = state.score[0] === state.score[1] ? -1
    : (state.score[0] > state.score[1] ? 0 : 1);
  const stage = state.gameKind === 'tournament'
    ? TOURNAMENT[state.rival] : 'CHAMPIONSHIP MATCH';
  const champion = state.gameKind === 'tournament' && winner === 0
    && state.rival === RIVALS.length - 1;
  text(ctx, champion ? '🏆 TOURNAMENT CHAMPION' : `${stage} COMPLETE`,
    640, y + 46, 21, '#f2b544', 'center');
  text(ctx, winner < 0 ? 'A DRAWN MATCH' : `${TEAMS[winner].name} WINS`,
    640, y + 94, 44, winner < 0 ? PAPER : TEAMS[winner].light, 'center');
  text(ctx, `SENJA ${state.score[0]}  —  ${state.score[1]} ${TEAMS[1].name}`,
    640, y + 140, 28, PAPER, 'center');
  const perEnd = state.endScores.map((e, i) =>
    `E${i + 1} ${e[0]}–${e[1]}`).join('   ');
  text(ctx, perEnd, 640, y + 178, 16, '#cfe0ee', 'center', 'normal');
  ctx.fillStyle = TEAMS[0].color;
  roundRect(ctx, 640 - 138, y + 206, 276, 46, 23); ctx.fill();
  const nextLabel = state.gameKind === 'tournament' && winner === 0
    && state.rival < RIVALS.length - 1
    ? `▶  ${TOURNAMENT[state.rival + 1]} vs ${RIVALS[state.rival + 1].name}`
    : state.gameKind === 'tournament' ? '↻  BACK TO THE RINK'
      : '↻  REMATCH — 10 ENDS';
  text(ctx, nextLabel, 640, y + 229, 19, PAPER, 'center');
}

export function drawDrillPanel(ctx, state) {
  const { y } = panel(ctx, 620, 264);
  const drill = DRILLS[state.drill];
  const r = state.drillResult || { stars: 0, headline: '', why: '' };
  text(ctx, `DRILL ${state.drill + 1} OF ${DRILLS.length} — ${drill.name.toUpperCase()}`,
    640, y + 44, 19, '#f2b544', 'center');
  text(ctx, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars),
    640, y + 92, 44, r.stars ? '#f2b544' : '#8fa3b8', 'center');
  text(ctx, r.headline, 640, y + 134, 30, PAPER, 'center');
  text(ctx, r.why, 640, y + 168, 18, '#cfe0ee', 'center', 'normal');
  ctx.fillStyle = TEAMS[0].color;
  roundRect(ctx, 640 - 118, y + 192, 236, 46, 23); ctx.fill();
  text(ctx, state.drill >= DRILLS.length - 1 ? '▶  DRILL RESULT' : '▶  NEXT DRILL',
    640, y + 215, 20, PAPER, 'center');
}

export function drawDrillsEnd(ctx, state) {
  const { y } = panel(ctx, 760, 284);
  const total = state.drillResults.reduce((a, s) => a + (s || 0), 0);
  text(ctx, `${DRILLS.length} SHOT DRILLS COMPLETE`, 640, y + 46, 21, '#f2b544', 'center');
  text(ctx, `${total} / ${DRILLS.length * 3} STARS`, 640, y + 100, 46, PAPER, 'center');
  for (let row = 0; row < 2; row++) {
    const grid = DRILLS.slice(row * 9, row * 9 + 9).map((d, j) => {
      const i = row * 9 + j;
      return `${i + 1}:${'★'.repeat(state.drillResults[i] || 0)}${'☆'.repeat(3 - (state.drillResults[i] || 0))}`;
    }).join('   ');
    text(ctx, grid, 640, y + 138 + row * 26, 16, '#f2b544', 'center', 'normal');
  }
  text(ctx, total >= 45 ? 'Master of the practice sheet.'
    : total >= 30 ? 'A skip the tournament should fear.'
      : 'The drills are always open. Run them again.',
  640, y + 184, 18, '#cfe0ee', 'center', 'normal');
  ctx.fillStyle = TEAMS[0].color;
  roundRect(ctx, 640 - 118, y + 206, 236, 46, 23); ctx.fill();
  text(ctx, '↻  BACK TO THE RINK', 640, y + 229, 19, PAPER, 'center');
}

export function drawHelp(ctx) {
  const { y } = panel(ctx, 760, 348);
  text(ctx, 'HOW TO CALL THE SHOT', 640, y + 42, 28, '#f2b544', 'center');
  const lines = [
    'Aim: mouse (or ←/→) moves the skip\'s broom in the house.',
    'Weight: wheel or ↑/↓ — GUARD stops short, DRAW reaches the',
    'button, TAKEOUT removes a stone, PEEL clears the front.',
    'Curl: Q/E flips the handle; the dashed line is the real curve.',
    'Throw: SPACE / click. Sweep: HOLD space or mouse while it',
    'slides — sweeping carries it farther and holds it straighter.',
    'Only the closest stone scores. Hammer throws last each end.',
    'First four stones: free guards cannot be taken out.',
    'Title: 1 tournament (4 skips, 6/8/10/10 ends) · 2 eighteen drills',
    '· 3 championship 10 ends vs GERHANA · 4 Shot Lab sandbox.',
    'I changes the ice: Classic, Frostbite, Glass, Lantern Melt.',
    'Six shot calls: Z guard · X draw · C freeze · V hit & roll',
    '· B takeout · N peel. Each presets aim and weight.',
  ];
  lines.forEach((l, i) =>
    text(ctx, l, 640, y + 80 + i * 25, 17, '#e8f0f7', 'center', 'normal'));
  text(ctx, 'H / Esc to close · M mute · R restart', 640, y + 322, 16, '#f2b544', 'center');
}

export function drawShotCallout(ctx, state) {
  if (!state.callout) return;
  ctx.fillStyle = 'rgba(16,24,39,0.9)';
  roundRect(ctx, 340, 64, 600, 40, 12); ctx.fill();
  ctx.strokeStyle = state.calloutColor || '#f2b544';
  ctx.lineWidth = 2; ctx.stroke();
  text(ctx, state.callout, 640, 84, 20, PAPER, 'center');
}

export function countingLabel(state) {
  const inHouseStones = state.stones.filter(inHouse)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  if (!inHouseStones.length) return 'House is open';
  const best = inHouseStones[0];
  return `${TEAMS[best.team].name} is shot rock`;
}

export function drawGame(ctx, state, time) {
  drawBackdrop(ctx, time);
  drawSheet(ctx);
  drawBrushTrail(ctx, state.trail);
  if (state.mode === 'aim') drawAim(ctx, state, time);
  // Sweepers flank the delivered stone while it slides.
  const live = state.liveStone;
  if (live && live.moving && (state.sweeping || state.mode === 'sliding')) {
    const phase = time * (state.sweeping ? 17 : 7);
    drawSweeper(ctx, live.x + 8, live.y - 34, live.team, phase, state.sweeping);
    drawSweeper(ctx, live.x + 8, live.y + 34, live.team, phase + 2.4, state.sweeping);
    if (state.sweeping) {
      text(ctx, 'SWEEP!', live.x + 20, live.y - 62, 21, '#a83232', 'center');
    }
  }
  for (const stone of state.stones) {
    if (!stone.out) drawStone(ctx, stone, time);
  }
  for (const p of state.particles) {
    ctx.fillStyle = `rgba(255,240,210,${Math.max(0, p.a)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  drawScoreboard(ctx, state);
  drawShotCallout(ctx, state);
  if (state.mode === 'aim') drawWeightMeter(ctx, state);
  else if (state.mode !== 'title') drawMessageBar(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state, time);
  if (state.mode === 'endScore') drawEndPanel(ctx, state);
  if (state.mode === 'matchEnd') drawMatchPanel(ctx, state);
  if (state.mode === 'drillResult') drawDrillPanel(ctx, state);
  if (state.mode === 'drillsEnd') drawDrillsEnd(ctx, state);
  if (state.help) drawHelp(ctx);
}
