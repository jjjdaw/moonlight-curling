// Curling scoring: only the team closest to the button scores,
// one point per stone nearer than the opponent's best.
'use strict';
function inHouse(s) { return !s.dead && dist(s, HOUSE) <= HOUSE.r + STONE_R; }

function scoreEnd(stones) {
  const live = stones.filter(inHouse)
    .map(s => ({ team: s.team, d: dist(s, HOUSE) }))
    .sort((a, b) => a.d - b.d);
  if (!live.length) return { team: -1, points: 0, best: null };
  const winner = live[0].team;
  const oppBest = live.find(s => s.team !== winner);
  const points = live.filter(s => s.team === winner && (!oppBest || s.d < oppBest.d)).length;
  return { team: winner, points, best: live[0].d };
}

// Heuristic value of a sheet for `team` — shared by AI shot choice.
function evaluate(stones, team) {
  const r = scoreEnd(stones);
  let v = 0;
  if (r.team === team) v += 100 + r.points * 55;
  else if (r.team === 1 - team) v -= 100 + r.points * 55;
  for (const s of stones) {
    if (s.dead) continue;
    const d = dist(s, HOUSE);
    const mine = s.team === team ? 1 : -1;
    if (d <= HOUSE.r + STONE_R) v += mine * (46 - d * 0.28);          // counting / near
    else if (s.y > HOUSE.y && s.y < HOG_Y && Math.abs(s.x - HOUSE.x) < 95)
      v += mine * 13;                                                  // guard in front
    else if (d < 210) v += mine * 5;
  }
  return v;
}
