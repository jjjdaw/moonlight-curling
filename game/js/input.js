// Keyboard + mouse input. Exposes callbacks the main loop wires up.
'use strict';
const Input = {
  mouse: { x: HOUSE.x, y: HOUSE.y, down: false, moved: 0 },
  keys: {},
  onThrowStart: null, onThrowRelease: null, onRestart: null,
  attach(canvas) {
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    };
    canvas.addEventListener('mousemove', e => {
      const p = pos(e);
      this.mouse.moved += Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y);
      this.mouse.x = p.x; this.mouse.y = p.y;
    });
    canvas.addEventListener('mousedown', e => {
      const p = pos(e); this.mouse.x = p.x; this.mouse.y = p.y; this.mouse.down = true;
      if (this.onThrowStart) this.onThrowStart();
    });
    window.addEventListener('mouseup', () => {
      if (this.mouse.down && this.onThrowRelease) this.onThrowRelease();
      this.mouse.down = false;
    });
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      this.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ') { e.preventDefault(); if (this.onThrowStart) this.onThrowStart(); }
      if (e.key.toLowerCase() === 'r' && this.onRestart) this.onRestart();
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
      if (e.key === ' ' && this.onThrowRelease) this.onThrowRelease();
    });
  },
  sweepHeld() { return this.mouse.down || this.keys['s']; },
};
