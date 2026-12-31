// Stone physics: ice friction, curl from rotation, sweeping, collisions.
// Pure functions over plain stone objects so the AI can simulate shots.
'use strict';
const FRICTION = 138;         // px/s^2 deceleration on unswept ice
const CURL = 30;              // lateral acceleration at full curl

function stepStone(s, dt, sweeping) {
  const speed = Math.hypot(s.vx, s.vy);
  if (speed <= 0) { s.moving = false; return; }
  const ux = s.vx / speed, uy = s.vy / speed;
  // Curl grows as the stone slows — the classic late break.
  const curlAmt = CURL * s.spin * (0.35 + 0.85 * clamp(1 - speed / 560, 0, 1)) * (sweeping ? 0.42 : 1);
  s.vx += -uy * curlAmt * dt;
  s.vy += ux * curlAmt * dt;
  const decel = FRICTION * (sweeping ? 0.52 : 1);
  const ns = Math.max(0, Math.hypot(s.vx, s.vy) - decel * dt);
  if (ns <= 2.5) { s.vx = 0; s.vy = 0; s.moving = false; return; }
  const k = ns / Math.hypot(s.vx, s.vy);
  s.vx *= k; s.vy *= k;
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.angle += s.spin * dt * 1.6;
  s.moving = true;
}

function collide(a, b, events) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy), min = STONE_R * 2;
  if (d === 0 || d >= min) return false;
  const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
  const rel = rvx * nx + rvy * ny;
  if (rel < 0) {
    const impulse = -(1 + 0.94) * rel / 2;   // equal masses, lively granite
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    a.moving = b.moving = true; a.hit = b.hit = true;
    // A glancing hit steals a little rotation.
    const t = clamp(Math.abs(-rvx * ny + rvy * nx) / 300, 0, 1);
    b.spin = clamp(b.spin + a.spin * 0.35 * t, -1.4, 1.4);
    a.spin *= 1 - 0.4 * t;
    if (events) events.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, power: Math.abs(rel) });
  }
  return true;
}

function stepWorld(stones, dt, sweepingId, events) {
  const sub = 4, h = dt / sub;
  for (let i = 0; i < sub; i++) {
    for (const s of stones) if (!s.dead && s.moving) stepStone(s, h, s === sweepingId);
    for (let a = 0; a < stones.length; a++)
      for (let b = a + 1; b < stones.length; b++)
        if (!stones[a].dead && !stones[b].dead) collide(stones[a], stones[b], events);
  }
  for (const s of stones) {
    if (s.dead) continue;
    if (s.x < SHEET.x + 4 || s.x > SHEET.x + SHEET.w - 4 || s.y < BACK_Y - 26) s.dead = true;
  }
}
const anyMoving = stones => stones.some(s => !s.dead && s.moving);

// Simulate one throw on a cloned sheet; returns final stones (AI + aim preview).
function simulate(stones, team, angle, speed, spin, sweepAt) {
  const sim = stones.filter(s => !s.dead).map(s => ({ ...s, vx: 0, vy: 0, moving: false }));
  const shot = newStone(team, HACK.x, HACK.y);
  shot.vx = Math.cos(angle) * speed; shot.vy = Math.sin(angle) * speed;
  shot.spin = spin; shot.moving = true;
  sim.push(shot);
  const path = [];
  for (let t = 0; t < 14 && anyMoving(sim); t += 1 / 60) {
    const sweeping = sweepAt && shot.moving && shot.y < sweepAt;
    stepWorld(sim, 1 / 60, sweeping ? shot : null, null);
    if (path.length === 0 || dist(path[path.length - 1], shot) > 16) path.push({ x: shot.x, y: shot.y });
  }
  if (!shot.hit && shot.y > HOG_Y) shot.dead = true;   // hogged
  return { stones: sim, shot, path };
}
