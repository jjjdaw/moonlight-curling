// AI skip: searches draw, take-out and guard candidates by simulation,
// then adds human-like error scaled by shot difficulty.
'use strict';
function planAiShot(state) {
  const team = 1, stones = state.stones;
  const mine = stones.filter(s => !s.dead && s.team === team);
  const theirs = stones.filter(s => !s.dead && s.team === 0 && inHouse(s))
    .sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
  const lastStone = state.thrown[team] === STONES_PER_END - 1;
  const candidates = [];
  const add = (kind, tx, ty, speed, label) => {
    for (const spin of [-1, 1]) {
      // Aim off-line so the curl brings the stone back to the target.
      const aimX = tx - spin * (speed > 470 ? 14 : 44);
      candidates.push({ kind, label, spin, speed, angle: Math.atan2(ty - HACK.y, aimX - HACK.x) });
    }
  };
  // Draws: button, and tucked behind existing cover.
  add('draw', HOUSE.x, HOUSE.y, 372, 'draw to the button');
  add('draw', HOUSE.x - 42, HOUSE.y + 26, 366, 'draw, left side');
  add('draw', HOUSE.x + 42, HOUSE.y + 26, 366, 'draw, right side');
  add('draw', HOUSE.x, HOUSE.y + 58, 358, 'draw to the front of the house');
  for (const s of mine) if (dist(s, HOUSE) < 170) add('draw', s.x, s.y + 34, 362, 'draw behind cover');
  // Take-outs on the stones that are counting against us.
  for (const s of theirs.slice(0, 3)) {
    add('takeout', s.x, s.y, 540, 'take-out');
    add('takeout', s.x, s.y, 478, 'hit and stay');
  }
  // Guard when ahead in the house or early in the end.
  const r = scoreEnd(stones);
  if (r.team === team || state.thrown[team] < 2)
    add('guard', HOUSE.x + (mine.length % 2 ? -30 : 30), HOUSE.y + 148, 336, 'guard');
  if (lastStone && r.team !== team && theirs.length === 0)
    add('draw', HOUSE.x, HOUSE.y, 374, 'draw for the end');

  let best = null;
  for (const c of candidates) {
    for (const dv of [-9, 0, 9]) {
      const sim = simulate(stones, team, c.angle, c.speed + dv, c.spin, null);
      let v = evaluate(sim.stones, team);
      if (sim.shot.dead) v -= 70;
      if (c.kind === 'takeout' && sim.shot.hit) v += 12;
      if (!best || v > best.value) best = { ...c, speed: c.speed + dv, value: v };
    }
  }
  // Execution error: take-outs are harder than draws.
  const err = best.kind === 'takeout' ? 0.011 : 0.0075;
  best.angle += (Math.random() * 2 - 1) * err;
  best.speed *= 1 + (Math.random() * 2 - 1) * 0.016;
  best.sweep = best.kind !== 'takeout' && Math.random() < 0.75;
  return best;
}
