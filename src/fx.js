import { stageRect } from './input.js';

const COLORS = ['#ff5a4f', '#ffd23a', '#3ec6ff', '#7c6bff', '#43d37a', '#ff8a2a', '#fff4c4'];
let ctx = null;
let parts = [];
let raf = 0;
let last = 0;

function roundRect(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function clearFx() {
  parts = [];
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (ctx) ctx.clearRect(0, 0, 1280, 800);
}

export function initFx() {
  const canvas = document.getElementById('fx');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = 1280 * dpr;
  canvas.height = 800 * dpr;
  ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function kick() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(loop);
}

function loop(now) {
  const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
  last = now;
  for (const p of parts) p.step(dt);
  parts = parts.filter((p) => p.age < p.ttl);
  if (parts.length > 240) parts.splice(0, parts.length - 240);
  ctx.clearRect(0, 0, 1280, 800);
  for (const p of parts) p.draw();
  if (parts.length) raf = requestAnimationFrame(loop);
  else raf = 0;
}

function add(part) {
  parts.push(part);
  kick();
}

export function shake(power = 1) {
  const world = document.getElementById('world');
  world.style.setProperty('--shake', `${7 * power}px`);
  world.classList.remove('shake');
  void world.offsetWidth;
  world.classList.add('shake');
}

export function dust(x, y, color = 'rgba(255,248,230,.9)', n = 10) {
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 90;
    add({
      kind: 'dust',
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      r: 8 + Math.random() * 14,
      grow: 18,
      age: 0,
      ttl: 0.55 + Math.random() * 0.35,
      color,
      step(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.r += this.grow * dt;
        this.age += dt;
      },
      draw() {
        const alpha = Math.max(0, 1 - this.age / this.ttl);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha * 0.7;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      },
    });
  }
}

export function firework(x, y) {
  const sparks = 14;
  for (let i = 0; i < sparks; i += 1) {
    const angle = (Math.PI * 2 * i) / sparks;
    const speed = 140 + Math.random() * 180;
    add({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: angle,
      age: 0,
      ttl: 0.85,
      color: COLORS[i % COLORS.length],
      step(dt) {
        this.vy += 280 * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.age += dt;
      },
      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = Math.max(0, 1 - this.age / this.ttl);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    });
  }
}

export function confetti(x = 640, y = 180, n = 28) {
  for (let i = 0; i < n; i++) {
    add({
      x: x + (Math.random() - 0.5) * 80,
      y,
      w: 8 + Math.random() * 8,
      h: 12 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 420,
      vy: -180 - Math.random() * 320,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 8,
      color: COLORS[i % COLORS.length],
      age: 0,
      ttl: 1.6 + Math.random() * 0.6,
      step(dt) {
        this.vy += 900 * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.rot += this.vr * dt;
        this.age += dt;
      },
      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, this.age - this.ttl + 0.3) / 0.3);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
        ctx.restore();
        ctx.globalAlpha = 1;
      },
    });
  }
}

function body({ x, y, w, h, vx, vy, vr, color, word, ttl = 2.6 }) {
  add({
    x, y, w, h, vx, vy,
    rot: (Math.random() - 0.5) * 0.4,
    vr,
    color,
    word,
    age: 0,
    ttl,
    step(dt) {
      this.vy += 1750 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.rot += this.vr * dt;
      const ground = 772;
      if (this.y + this.h > ground) {
        this.y = ground - this.h;
        this.vy *= -0.38;
        this.vx *= 0.82;
        this.vr *= 0.7;
        if (Math.abs(this.vy) < 70) this.vy = 0;
      }
      if (this.x < 8) { this.x = 8; this.vx = Math.abs(this.vx) * 0.55; }
      if (this.x + this.w > 1272) { this.x = 1272 - this.w; this.vx = -Math.abs(this.vx) * 0.55; }
      this.age += dt;
    },
    draw() {
      const fade = this.age > this.ttl - 0.35 ? Math.max(0, (this.ttl - this.age) / 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
      ctx.rotate(this.rot);
      ctx.fillStyle = this.color;
      ctx.strokeStyle = '#2A3340';
      ctx.lineWidth = 4;
      roundRect(-this.w / 2, -this.h / 2, this.w, this.h, 10);
      ctx.fill();
      ctx.stroke();
      if (this.word) {
        ctx.fillStyle = '#2A3340';
        ctx.font = `700 ${Math.max(18, Math.min(42, this.h * 0.42))}px Fredoka, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.word, 0, 1);
      }
      ctx.restore();
    },
  });
}

export function crumble(el, opts = {}) {
  const r = stageRect(el);
  if (r.w < 2 || r.h < 2) return;
  el.style.visibility = 'hidden';
  const cols = 3;
  const rows = 2;
  const color = opts.color || '#ffd56a';
  const dir = opts.dirx || 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const w = r.w / cols - 4;
      const h = r.h / rows - 4;
      body({
        x: r.x + col * (r.w / cols),
        y: r.y + row * (r.h / rows),
        w, h,
        vx: dir + (col - 1) * 160 + (Math.random() * 80 - 40),
        vy: -220 - Math.random() * 280 - (rows - row) * 40,
        vr: (Math.random() - 0.5) * 7,
        color: col === 1 ? '#fff4c4' : color,
        word: row === 0 && col === 1 ? (opts.word || '') : '',
      });
    }
  }
  dust(r.x + r.w / 2, r.y + r.h / 2, 'rgba(244, 236, 220, .95)', 16);
  dust(r.x + r.w / 2, r.y + r.h / 2, 'rgba(196, 168, 120, .8)', 8);
}

export function tumble(el, opts = {}) {
  const r = stageRect(el);
  if (r.w < 2) return;
  el.style.visibility = 'hidden';
  body({
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    vx: (opts.dirx || 0) + (Math.random() * 80 - 40),
    vy: -160 - Math.random() * 180,
    vr: (Math.random() - 0.5) * 3.5,
    color: opts.color || '#ffe7a8',
    word: opts.word || '',
    ttl: 2.8,
  });
  dust(r.x + r.w / 2, r.y + r.h / 2, 'rgba(255,248,230,.95)', 8);
}

export function boom(x, y) {
  shake(1.45);
  dust(x, y, 'rgba(255,244,196,.95)', 18);
  dust(x, y, 'rgba(255,160,70,.55)', 10);
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14;
    add({
      x, y,
      vx: Math.cos(angle) * (180 + Math.random() * 160),
      vy: Math.sin(angle) * (180 + Math.random() * 160),
      rot: angle,
      age: 0,
      ttl: 0.55,
      step(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.age += dt;
      },
      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.globalAlpha = Math.max(0, 1 - this.age / this.ttl);
        ctx.fillStyle = i % 2 ? '#ffd23a' : '#fff';
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(5, -4);
        ctx.lineTo(16, 0);
        ctx.lineTo(5, 4);
        ctx.lineTo(0, 16);
        ctx.lineTo(-5, 4);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-5, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;
      },
    });
  }
  add({
    age: 0,
    ttl: 0.25,
    step(dt) { this.age += dt; },
    draw() {
      ctx.fillStyle = `rgba(255, 248, 220, ${0.45 * (1 - this.age / this.ttl)})`;
      ctx.fillRect(0, 0, 1280, 800);
    },
  });
}
