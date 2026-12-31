// All drawing: arena, sheet, house, stones, brush trail, panels, overlays.
'use strict';
let pebble = null;
function makePebble() {
  pebble = document.createElement('canvas');
  pebble.width = SHEET.w; pebble.height = SHEET.h;
  const c = pebble.getContext('2d');
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `rgba(${140 + Math.random() * 80},${185 + Math.random() * 55},${225 + Math.random() * 30},${0.10 + Math.random() * 0.16})`;
    c.beginPath(); c.arc(Math.random() * SHEET.w, Math.random() * SHEET.h, 0.7 + Math.random() * 1.7, 0, 7); c.fill();
  }
}
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  rr(c, x, y, w, h, 16); c.fillStyle = 'rgba(13,32,54,.92)'; c.fill(); c.restore();
  rr(c, x, y, w, h, 16); c.strokeStyle = 'rgba(140,200,255,.35)'; c.stroke();
}
function text(c, s, x, y, size, color, align = 'left', weight = 600) {
  c.fillStyle = color; c.font = `${weight} ${size}px Inter,system-ui,sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

function drawSheet(c, state) {
  // Arena surround
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#122a47'); g.addColorStop(1, '#0a1a30');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { // arena lights / crowd sparkle
    c.fillStyle = `rgba(255,230,170,${0.12 + (i % 5) * 0.05})`;
    c.beginPath(); c.arc((i * 173) % W, 12 + (i * 37) % 34, 1.6, 0, 7); c.fill();
  }
  // Ice
  const ice = c.createLinearGradient(SHEET.x, 0, SHEET.x + SHEET.w, 0);
  ice.addColorStop(0, '#cfe7f8'); ice.addColorStop(0.5, '#eef7ff'); ice.addColorStop(1, '#c9e2f6');
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26;
  rr(c, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 10); c.fillStyle = ice; c.fill(); c.restore();
  c.save(); rr(c, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 10); c.clip();
  if (!pebble) makePebble();
  c.drawImage(pebble, SHEET.x, SHEET.y);
  // Centre + tee lines
  c.strokeStyle = 'rgba(70,130,190,.45)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(HOUSE.x, SHEET.y); c.lineTo(HOUSE.x, SHEET.y + SHEET.h); c.stroke();
  c.beginPath(); c.moveTo(SHEET.x, HOUSE.y); c.lineTo(SHEET.x + SHEET.w, HOUSE.y); c.stroke();
  // Hog + back lines
  c.fillStyle = 'rgba(228,87,46,.75)'; c.fillRect(SHEET.x, HOG_Y - 3, SHEET.w, 6);
  c.fillRect(SHEET.x, 596, SHEET.w, 6);
  c.fillStyle = 'rgba(31,127,209,.8)'; c.fillRect(SHEET.x, BACK_Y - 3, SHEET.w, 5);
  text(c, 'HOG LINE', SHEET.x + SHEET.w - 8, HOG_Y - 14, 11, 'rgba(160,60,30,.85)', 'right', 700);
  // House rings
  const rings = [[HOUSE.r, '#2b7fc4'], [76, '#f4f9ff'], [40, '#e4572e'], [13, '#f4f9ff']];
  for (const [r, col] of rings) { c.fillStyle = col; c.beginPath(); c.arc(HOUSE.x, HOUSE.y, r, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(20,60,100,.35)'; c.lineWidth = 1.5;
  for (const [r] of rings) { c.beginPath(); c.arc(HOUSE.x, HOUSE.y, r, 0, 7); c.stroke(); }
  c.fillStyle = '#123a5e'; c.beginPath(); c.arc(HOUSE.x, HOUSE.y, 3.5, 0, 7); c.fill();
  // Hack
  c.fillStyle = '#274b6e'; rr(c, HACK.x - 26, HACK.y + 14, 52, 10, 5); c.fill();
  c.restore();
  rr(c, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 10);
  c.strokeStyle = 'rgba(120,190,245,.7)'; c.lineWidth = 2; c.stroke();
}

function drawStone(c, s, ghost) {
  const t = TEAMS[s.team];
  c.save(); if (ghost) c.globalAlpha = 0.55;
  c.fillStyle = 'rgba(20,50,80,.30)';
  c.beginPath(); c.ellipse(s.x + 3, s.y + 5, STONE_R, STONE_R * 0.82, 0, 0, 7); c.fill();
  const g = c.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, STONE_R + 2);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#cfdbe6'); g.addColorStop(1, '#7e93a6');
  c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, STONE_R, 0, 7); c.fill();
  c.strokeStyle = 'rgba(40,70,100,.55)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = '#9fb4c6'; c.beginPath(); c.arc(s.x, s.y, STONE_R * 0.66, 0, 7); c.fill();
  // Handle, rotated by the stone's spin angle
  c.translate(s.x, s.y); c.rotate(s.angle);
  c.fillStyle = t.dark; rr(c, -11, -4.5, 22, 9, 4.5); c.fill();
  const hg = c.createLinearGradient(0, -5, 0, 5);
  hg.addColorStop(0, t.light); hg.addColorStop(0.5, t.color); hg.addColorStop(1, t.dark);
  c.fillStyle = hg; rr(c, -11, -5.5, 22, 8, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(7, -2.5, 2, 0, 7); c.fill();
  c.restore();
}

function drawTrailAndBroom(c, state) {
  for (const p of state.trail) {
    c.fillStyle = `rgba(255,255,255,${p.a * 0.5})`;
    c.beginPath(); c.ellipse(p.x, p.y, 17, 7, p.rot, 0, 7); c.fill();
  }
  for (const p of state.particles) {
    c.fillStyle = `rgba(240,250,255,${p.a})`;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  const s = state.active;
  if (state.sweeping && s && s.moving) {
    const bx = s.x + Math.sin(state.time * 26) * 20, by = s.y - 30;
    c.save(); c.translate(bx, by); c.rotate(Math.sin(state.time * 26) * 0.5);
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(26, -46); c.stroke();
    c.fillStyle = '#f2b134'; rr(c, -24, -6, 48, 13, 6); c.fill();
    c.strokeStyle = 'rgba(160,100,20,.8)'; c.lineWidth = 2;
    for (let i = -20; i <= 20; i += 5) { c.beginPath(); c.moveTo(i, 6); c.lineTo(i, 12); c.stroke(); }
    c.restore();
    text(c, 'SWEEP!', s.x, s.y - 62, 17, '#0d4d86', 'center', 800);
  }
}

function drawAim(c, state) {
  if (state.phase !== 'aim' && state.phase !== 'charging' && state.phase !== 'aiAim') return;
  const speed = state.phase === 'charging' ? 300 + state.power * 300
    : state.phase === 'aiAim' && state.aiPlan ? state.aiPlan.speed : 372;
  const spin = state.phase === 'aiAim' && state.aiPlan ? state.aiPlan.spin : state.spinChoice;
  const angle = state.phase === 'aiAim' && state.aiPlan ? state.aiPlan.angle : state.aimAngle;
  const sim = simulate(state.stones, state.turn, angle, speed, spin, null);
  c.save();
  for (let i = 0; i < sim.path.length; i++) {
    const p = sim.path[i];
    c.fillStyle = `rgba(13,77,134,${0.75 - i / sim.path.length * 0.45})`;
    c.beginPath(); c.arc(p.x, p.y, 3.4, 0, 7); c.fill();
  }
  if (!sim.shot.dead) {
    c.strokeStyle = 'rgba(13,77,134,.8)'; c.setLineDash([5, 5]); c.lineWidth = 2;
    c.beginPath(); c.arc(sim.shot.x, sim.shot.y, STONE_R + 3, 0, 7); c.stroke(); c.setLineDash([]);
  }
  c.restore();
  drawStone(c, { team: state.turn, x: HACK.x, y: HACK.y, angle: spin * 0.5 }, false);
}

function drawPanels(c, state) {
  // Left: title + scoreboard
  text(c, '🌙 MOONLIGHT', 42, 58, 30, '#eaf4ff', 'left', 800);
  text(c, 'C U R L I N G', 44, 90, 17, '#8fd0ff', 'left', 700);
  panel(c, 36, 118, 392, 300);
  text(c, `END ${Math.min(state.end, ENDS)} / ${ENDS}`, 60, 148, 19, '#b9d2ee', 'left', 700);
  text(c, state.phase === 'gameOver' ? 'FINAL' : `Hammer: ${TEAMS[state.hammer].name}`, 404, 148, 15, '#ffd98a', 'right', 700);
  TEAMS.forEach((t, i) => {
    const y = 196 + i * 74;
    c.fillStyle = t.color; c.beginPath(); c.arc(72, y, 13, 0, 7); c.fill();
    text(c, t.name, 96, y - 10, 23, '#fff', 'left', 800);
    text(c, t.label + (state.hammer === i ? '  🔨' : ''), 96, y + 17, 14, '#b9d2ee');
    text(c, String(state.scores[i]), 398, y, 46, '#fff', 'right', 800);
    for (let k = 0; k < STONES_PER_END; k++) {
      c.fillStyle = k < STONES_PER_END - state.thrown[i] ? t.color : 'rgba(255,255,255,.16)';
      c.beginPath(); c.arc(232 + k * 24, y + 16, 8, 0, 7); c.fill();
    }
  });
  // End-by-end strip
  text(c, 'ENDS', 60, 356, 13, '#8fb6dd', 'left', 700);
  for (let e = 0; e < Math.max(ENDS, state.endScores.length); e++) {
    const x = 118 + e * 52, rec = state.endScores[e];
    rr(c, x, 338, 44, 36, 8); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
    text(c, rec ? (rec.team < 0 ? '0–0' : `${rec.team === 0 ? rec.points : 0}–${rec.team === 1 ? rec.points : 0}`) : '·',
      x + 22, 357, 15, '#eaf4ff', 'center', 700);
  }
  panel(c, 36, 438, 392, 246);
  text(c, 'HOW TO PLAY', 60, 468, 16, '#8fd0ff', 'left', 800);
  const lines = [
    '🖱  Move mouse / ← →  to aim',
    'Q / E  choose curl  ⟲ ⟳',
    'Hold mouse or SPACE, release to throw',
    'Power: soft = draw · hard = take-out',
    'While sliding: hold mouse / S + wiggle',
    '   to sweep — straighter & farther!',
    'Closest to the button scores. Win',
    `the most points over ${ENDS} ends.`,
  ];
  lines.forEach((l, i) => text(c, l, 60, 498 + i * 24, 15.5, '#d7e9fa'));

  // Right: turn, curl, power, message
  panel(c, 852, 118, 392, 300);
  const t = TEAMS[state.turn];
  text(c, state.phase === 'gameOver' ? 'MATCH OVER' : `${t.name} TO THROW`, 876, 150, 21, t.light, 'left', 800);
  text(c, `Stone ${Math.min(state.thrown[state.turn] + 1, STONES_PER_END)} of ${STONES_PER_END}`,
    1220, 150, 15, '#b9d2ee', 'right');
  text(c, 'CURL', 876, 196, 14, '#8fb6dd', 'left', 700);
  const spin = state.phase === 'aiAim' && state.aiPlan ? state.aiPlan.spin : state.spinChoice;
  [[-1, '⟲ in-turn'], [1, 'out-turn ⟳']].forEach(([v, label], i) => {
    const x = 876 + i * 176;
    rr(c, x, 212, 164, 42, 10);
    c.fillStyle = spin === v ? '#1f7fd1' : 'rgba(255,255,255,.08)'; c.fill();
    text(c, label, x + 82, 234, 16, '#fff', 'center', 700);
  });
  text(c, 'POWER', 876, 286, 14, '#8fb6dd', 'left', 700);
  const p = state.phase === 'charging' ? state.power
    : state.phase === 'aiAim' && state.aiPlan ? clamp((state.aiPlan.speed - 300) / 300, 0, 1) : 0.24;
  rr(c, 876, 302, 344, 26, 13); c.fillStyle = 'rgba(255,255,255,.10)'; c.fill();
  const pg = c.createLinearGradient(876, 0, 1220, 0);
  pg.addColorStop(0, '#39c2a5'); pg.addColorStop(0.55, '#f2b134'); pg.addColorStop(1, '#e4572e');
  rr(c, 876, 302, Math.max(26, 344 * p), 26, 13); c.fillStyle = pg; c.fill();
  // Draw / take-out weight markers
  [[0.24, 'draw'], [0.62, 'hit'], [0.85, 'take-out']].forEach(([v, label]) => {
    const x = 876 + 344 * v;
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.moveTo(x, 298); c.lineTo(x, 332); c.stroke();
    text(c, label, x, 346, 12.5, '#b9d2ee', 'center', 600);
  });
  if (state.sweeping) {
    text(c, 'SWEEPING!', 876, 384, 17, '#ffd98a', 'left', 800);
    rr(c, 1000, 374, 220, 16, 8); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
    rr(c, 1000, 374, 220 * clamp(state.sweepPower, 0, 1), 16, 8); c.fillStyle = '#ffd98a'; c.fill();
  }
  panel(c, 852, 438, 392, 246);
  text(c, 'SKIP’S CALL', 876, 468, 16, '#8fd0ff', 'left', 800);
  wrapText(c, state.message || 'Good curling!', 876, 502, 344, 21, '#ffffff', 700);
  wrapText(c, state.subMessage || '', 876, 566, 344, 16, '#b9d2ee', 500);
  if (state.lastShot) text(c, `Last: ${state.lastShot}`, 876, 652, 14, '#8fb6dd');
}
function wrapText(c, s, x, y, maxW, size, color, weight) {
  c.font = `${weight} ${size}px Inter,system-ui,sans-serif`;
  const words = String(s).split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) {
      text(c, line.trim(), x, yy, size, color, 'left', weight); yy += size * 1.35; line = '';
    }
    line += w + ' ';
  }
  if (line.trim()) text(c, line.trim(), x, yy, size, color, 'left', weight);
}

function drawOverlay(c, state) {
  if (state.phase !== 'endScore' && state.phase !== 'gameOver') return;
  c.fillStyle = 'rgba(6,18,34,.55)'; c.fillRect(0, 0, W, H);
  panel(c, 390, 238, 500, 244);
  if (state.phase === 'gameOver') {
    const w = state.winner;
    text(c, w < 0 ? '🤝 IT’S A DRAW' : `🏆 ${TEAMS[w].name} WINS!`, 640, 300, 38, '#fff', 'center', 800);
    text(c, `${state.scores[0]} — ${state.scores[1]}`, 640, 356, 44, '#ffd98a', 'center', 800);
    text(c, 'Press R or “New match” to play again', 640, 420, 17, '#b9d2ee', 'center');
  } else {
    const rec = state.endScores[state.endScores.length - 1];
    text(c, `END ${state.endScores.length} COMPLETE`, 640, 292, 30, '#fff', 'center', 800);
    text(c, rec.team < 0 ? 'Blank end — no score'
      : `${TEAMS[rec.team].name} scores ${rec.points}!`, 640, 344, 30, '#ffd98a', 'center', 800);
    text(c, `Match:  MOON ${state.scores[0]} — ${state.scores[1]} EMBER`, 640, 398, 20, '#eaf4ff', 'center', 700);
    text(c, 'Next end starting…', 640, 438, 15, '#b9d2ee', 'center');
  }
}

function render(c, state) {
  c.save();
  if (state.shake > 0) c.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  drawSheet(c, state);
  drawTrailAndBroom(c, state);
  drawAim(c, state);
  const sorted = [...state.stones].filter(s => !s.dead).sort((a, b) => a.y - b.y);
  for (const s of sorted) drawStone(c, s, false);
  // Counting-stone halos
  const r = scoreEnd(state.stones);
  if (r.team >= 0 && state.phase !== 'sliding') {
    for (const s of state.stones) {
      if (inHouse(s) && s.team === r.team && dist(s, HOUSE) <= (r.best ?? 1e9) + 90) {
        c.strokeStyle = 'rgba(255,217,138,.85)'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(s.x, s.y, STONE_R + 5 + Math.sin(state.time * 4) * 1.5, 0, 7); c.stroke();
      }
    }
  }
  c.restore();
  drawPanels(c, state);
  drawOverlay(c, state);
}
