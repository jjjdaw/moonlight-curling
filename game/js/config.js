// Moonlight Curling — shared constants and game state factory.
'use strict';
const W = 1280, H = 720;
const SHEET = { x: 465, y: 26, w: 350, h: 668 };
const HOUSE = { x: 640, y: 178, r: 112 };
const HACK = { x: 640, y: 652 };
const HOG_Y = 312;            // far hog line: a stone stopping short is removed
const BACK_Y = 52;            // back line
const STONE_R = 15;
const STONES_PER_END = 6;     // per team
const ENDS = 4;
const TEAMS = [
  { id: 0, name: 'MOON', label: 'You', color: '#1f7fd1', dark: '#0d4d86', light: '#8fd0ff' },
  { id: 1, name: 'EMBER', label: 'AI', color: '#e4572e', dark: '#93330f', light: '#ffb08a' },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a, b, t) => a + (b - a) * t;

function newStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, moving: false, hit: false, dead: false, angle: Math.random() * 6.28 };
}
function freshState() {
  return {
    phase: 'aim',            // aim | charging | sliding | aiAim | endScore | gameOver
    stones: [], active: null, thrown: [0, 0],
    end: 1, hammer: 1, turn: 0, scores: [0, 0], endScores: [],
    aimAngle: -Math.PI / 2, spinChoice: 1, power: 0, chargeDir: 1,
    sweeping: false, sweepPower: 0, trail: [], particles: [],
    message: '', subMessage: '', timer: 0, aiPlan: null, shake: 0,
    lastShot: '', winner: null, scene: null, time: 0,
  };
}
