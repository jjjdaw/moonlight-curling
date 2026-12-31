// Moonlight Curling — match flow: turns, ends, hammer, AI, sound, scenes.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = freshState();
let soundOn = true, audio = null;

function beep(freq, dur, type = 'sine', gain = 0.05) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* audio is optional */ }
}
const clack = power => { beep(180 + Math.min(500, power), 0.09, 'triangle', 0.09); beep(920, 0.05, 'sine', 0.03); };

function startMatch() {
  state = freshState();
  state.turn = 1 - state.hammer;   // non-hammer throws first
  state.message = 'Welcome to Moonlight Curling!';
  state.subMessage = 'EMBER has the hammer. Aim with the mouse, pick your curl, hold to charge, release to throw.';
  maybeAiTurn();
}
function throwStone(team, angle, speed, spin, label) {
  const s = newStone(team, HACK.x, HACK.y);
  s.vx = Math.cos(angle) * speed; s.vy = Math.sin(angle) * speed;
  s.spin = spin; s.moving = true;
  state.stones.push(s); state.active = s; state.thrown[team]++;
  state.phase = 'sliding'; state.lastShot = label;
  beep(320, 0.12, 'sine', 0.04);
}
function maybeAiTurn() {
  if (state.phase === 'gameOver' || state.phase === 'endScore') return;
  if (state.turn === 1 && state.thrown[1] < STONES_PER_END) {
    state.aiPlan = planAiShot(state);
    state.phase = 'aiAim'; state.timer = 1.15;
    state.message = `EMBER skip calls: ${state.aiPlan.label}.`;
    state.subMessage = 'Watch the line — then answer with your stone.';
  } else if (state.turn === 0) {
    state.phase = 'aim';
    const r = scoreEnd(state.stones);
    state.message = r.team === 0 ? 'You’re counting. Protect it or add another.'
      : r.team === 1 ? 'EMBER is counting. Draw in or take it out!'
      : 'House is open. Draw to the button.';
    state.subMessage = 'Dotted line previews the curl at draw weight. Sweep to hold the line.';
  }
}
function finishStone() {
  const s = state.active;
  if (s && !s.hit && s.y > HOG_Y && !s.dead) {
    s.dead = true; state.message = 'Hogged! The stone never crossed the hog line.';
    state.subMessage = 'A little more weight next time.';
  }
  state.active = null; state.sweeping = false;
  const done = state.thrown[0] >= STONES_PER_END && state.thrown[1] >= STONES_PER_END;
  if (done) return finishEnd();
  state.turn = state.thrown[1 - state.turn] < STONES_PER_END ? 1 - state.turn : state.turn;
  // Hammer team throws last: keep alternating while both have stones.
  if (state.thrown[0] === state.thrown[1]) state.turn = 1 - state.hammer;
  else if (state.thrown[1 - state.hammer] > state.thrown[state.hammer]) state.turn = state.hammer;
  else state.turn = 1 - state.hammer;
  maybeAiTurn();
}
function finishEnd() {
  const r = scoreEnd(state.stones);
  state.endScores.push(r);
  if (r.team >= 0) { state.scores[r.team] += r.points; state.hammer = 1 - r.team; }
  const tied = state.scores[0] === state.scores[1];
  if (state.end >= ENDS && !tied) {
    state.phase = 'gameOver';
    state.winner = state.scores[0] > state.scores[1] ? 0 : 1;
    state.message = `${TEAMS[state.winner].name} takes the match!`;
    state.subMessage = 'Good game. Press R for a rematch.';
    beep(660, 0.25); setTimeout(() => beep(880, 0.35), 180);
    return;
  }
  state.phase = 'endScore'; state.timer = 2.6;
  if (state.end >= ENDS && tied) state.subMessage = 'Tied — extra end!';
}
function nextEnd() {
  state.end++; state.stones = []; state.thrown = [0, 0]; state.trail = [];
  state.turn = 1 - state.hammer;
  state.message = `End ${state.end}. ${TEAMS[state.hammer].name} has the hammer.`;
  state.subMessage = '';
  maybeAiTurn();
}

Input.attach(canvas);
Input.onRestart = () => startMatch();
Input.onThrowStart = () => {
  if (state.phase === 'aim' && state.turn === 0) {
    state.phase = 'charging'; state.power = 0; state.chargeDir = 1;
  }
};
Input.onThrowRelease = () => {
  if (state.phase === 'charging' && state.turn === 0) {
    const speed = 300 + state.power * 300;
    const label = state.power < 0.42 ? 'your draw' : state.power < 0.72 ? 'your hit' : 'your take-out';
    throwStone(0, state.aimAngle, speed, state.spinChoice, label);
  }
};
document.getElementById('newMatch').onclick = () => startMatch();
document.getElementById('sound').onclick = e => {
  soundOn = !soundOn; e.target.textContent = soundOn ? '🔊 Sound on' : '🔇 Sound off';
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (!state.scene) update(dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
function update(dt) {
  state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);
  // Aiming
  if (state.phase === 'aim' || state.phase === 'charging') {
    if (Input.keys['arrowleft']) state.aimAngle -= dt * 0.22;
    if (Input.keys['arrowright']) state.aimAngle += dt * 0.22;
    if (Input.keys['q']) state.spinChoice = -1;
    if (Input.keys['e']) state.spinChoice = 1;
    if (!Input.keys['arrowleft'] && !Input.keys['arrowright'] && Input.mouse.y < HACK.y - 30)
      state.aimAngle = clamp(Math.atan2(Input.mouse.y - HACK.y, Input.mouse.x - HACK.x),
        -Math.PI / 2 - 0.24, -Math.PI / 2 + 0.24);
  }
  if (state.phase === 'charging') {
    state.power += state.chargeDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.chargeDir = -1; }
    if (state.power <= 0) { state.power = 0; state.chargeDir = 1; }
  }
  if (state.phase === 'aiAim') {
    state.timer -= dt;
    if (state.timer <= 0 && state.aiPlan) {
      const p = state.aiPlan;
      throwStone(1, p.angle, p.speed, p.spin, `EMBER ${p.label}`);
    }
  }
  if (state.phase === 'sliding') {
    const s = state.active;
    const playerStone = s && s.team === 0;
    const vigor = clamp(Input.mouse.moved / 260, 0, 1);
    state.sweeping = !!(s && s.moving && (playerStone
      ? Input.sweepHeld()
      : state.aiPlan && state.aiPlan.sweep && s.y < 430 && s.y > 210));
    state.sweepPower = state.sweeping ? clamp(0.45 + vigor, 0, 1) : 0;
    const events = [];
    stepWorld(state.stones, dt, state.sweeping ? s : null, events);
    for (const e of events) {
      if (e.power > 60) { clack(e.power); state.shake = Math.min(7, e.power / 55); }
      for (let i = 0; i < 8; i++) state.particles.push({
        x: e.x, y: e.y, vx: (Math.random() - 0.5) * 130, vy: (Math.random() - 0.5) * 130,
        r: 1 + Math.random() * 2.4, a: 0.9 });
    }
    if (state.sweeping && s && s.moving)
      state.trail.push({ x: s.x, y: s.y - 26, rot: Math.sin(state.time * 26) * 0.4, a: 0.85 });
    if (!anyMoving(state.stones)) finishStone();
  }
  if (state.phase === 'endScore') {
    state.timer -= dt;
    if (state.timer <= 0) nextEnd();
  }
  Input.mouse.moved = 0;
  for (const p of state.trail) p.a -= dt * 0.55;
  state.trail = state.trail.filter(p => p.a > 0);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.6; }
  state.particles = state.particles.filter(p => p.a > 0);
}

// Deterministic showcase scenes for screenshots: index.html#scene=aim|slide|house|score
function setupScene(name) {
  state = freshState(); state.scene = name; state.time = 1.2;
  const put = (team, x, y, angle = 0.4) => {
    const s = newStone(team, x, y); s.angle = angle; state.stones.push(s); return s;
  };
  if (name === 'aim') {
    state.scores = [3, 2]; state.end = 3; state.hammer = 0; state.thrown = [3, 4];
    state.endScores = [{ team: 0, points: 2 }, { team: 1, points: 2 }];
    put(1, 612, 150, 0.9); put(0, 668, 205, -0.5); put(1, 596, 232, 0.2); put(0, 640, 322, 1.2);
    state.aimAngle = -Math.PI / 2 + 0.055; state.spinChoice = -1;
    state.message = 'EMBER is counting. Draw in or take it out!';
    state.subMessage = 'Dotted line previews the curl at draw weight.';
  } else if (name === 'slide') {
    state.scores = [2, 2]; state.end = 2; state.hammer = 1; state.thrown = [2, 2];
    state.endScores = [{ team: 0, points: 2 }];
    put(1, 618, 158, 0.7); put(0, 676, 196, -0.8); put(1, 640, 330, 0.1);
    const s = put(0, 618, 408, 0.8); s.moving = true; s.vy = -260; s.spin = 1;
    state.active = s; state.phase = 'sliding'; state.sweeping = true; state.sweepPower = 0.85;
    for (let i = 0; i < 26; i++)
      state.trail.push({ x: 612 + Math.sin(i * 0.9) * 14, y: 392 + i * 7, rot: Math.sin(i) * 0.4, a: 0.9 - i * 0.03 });
    state.message = 'Sweep! Hold the line…';
    state.subMessage = 'Sweeping makes the stone run straighter and farther.';
  } else if (name === 'house') {
    state.scores = [4, 3]; state.end = 4; state.hammer = 0; state.thrown = [5, 6];
    state.endScores = [{ team: 0, points: 2 }, { team: 1, points: 3 }, { team: 0, points: 2 }];
    put(0, 632, 166, 0.5); put(1, 668, 150, -0.9); put(0, 606, 208, 1.1);
    put(1, 690, 214, 0.3); put(0, 640, 300, -0.4); put(1, 588, 262, 0.8);
    const s = put(0, 612, 238, 0.2); s.moving = true;
    for (let i = 0; i < 14; i++) state.particles.push({
      x: 624 + (Math.random() - 0.5) * 46, y: 224 + (Math.random() - 0.5) * 40,
      vx: 0, vy: 0, r: 1.4 + Math.random() * 2.2, a: 0.95 });
    state.message = 'Last stone of the end — everything on this draw.';
    state.subMessage = 'MOON is counting two. One more could steal the match.';
  } else if (name === 'score') {
    state.scores = [5, 3]; state.end = 3; state.hammer = 1; state.thrown = [6, 6];
    state.endScores = [{ team: 0, points: 2 }, { team: 1, points: 3 }, { team: 0, points: 3 }];
    put(0, 630, 168, 0.5); put(0, 664, 196, -0.7); put(0, 602, 204, 1.0);
    put(1, 688, 158, 0.2); put(1, 640, 318, -0.3);
    state.phase = 'endScore';
    state.message = 'MOON scores three!';
    state.subMessage = 'Hammer passes to EMBER for end 4.';
  }
}
const sceneMatch = location.hash.match(/scene=(aim|slide|house|score)/);
if (sceneMatch) setupScene(sceneMatch[1]); else startMatch();
requestAnimationFrame(frame);
