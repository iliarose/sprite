import { face } from '../art.js';
import { crumble, dust, shake } from '../fx.js';
import { bindDrag, wobble } from '../input.js';
import { boop, crash, thud } from '../sfx.js';
import { clamp, esc, fontPx } from '../util.js';
import { celebrate } from './common.js';

const PIVOT_X = 640;
const PIVOT_Y = 18;
const L = 378;

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const angles = options.length === 4 ? [-1.02, -0.34, 0.34, 1.02] : [-0.76, 0, 0.76];
  const threshold = options.length === 4 ? 0.2 : 0.25;
  const samples = [];
  let theta = 0;
  let omega = 0;
  let mode = 'rest';
  let pull = 0;
  let raf = 0;
  let last = 0;

  const blocks = options.map((word, i) => {
    const radius = L + 78;
    const cx = PIVOT_X + Math.sin(angles[i]) * radius;
    const cy = PIVOT_Y + Math.cos(angles[i]) * radius + 36;
    const w = 178;
    const h = 128;
    const x = cx - w / 2;
    const y = cy - 20;
    const standTop = y + h - 10;
    const standH = Math.max(16, 640 - standTop);
    return { word, angle: angles[i], x, y, w, h, standTop, standH };
  });

  field.innerHTML = `
    <svg class="rig" viewBox="0 0 1280 650" aria-hidden="true">
      <rect x="520" y="0" width="240" height="36" rx="16" fill="#6C4DFF" stroke="#2A3340" stroke-width="5"/>
      <circle cx="560" cy="18" r="6" fill="#FFE14A"/><circle cx="640" cy="18" r="6" fill="#FFE14A"/><circle cx="720" cy="18" r="6" fill="#FFE14A"/>
      <line id="cable" x1="${PIVOT_X}" y1="20" x2="${PIVOT_X}" y2="${PIVOT_Y + L}" stroke="#2A3340" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>
    </svg>
    ${blocks.map((block) => `
      <div class="stand" style="left:${block.x + 36}px;top:${block.standTop}px;width:${block.w - 72}px;height:${block.standH}px"></div>
      <div class="choice smash-block" data-word="${esc(block.word)}" role="button" aria-label="${esc(block.word)}"
        style="left:${block.x}px;top:${block.y}px;width:${block.w}px;height:${block.h}px;font-size:${fontPx(block.word, 46)}px">${esc(block.word)}</div>
    `).join('')}
    <div class="ball" data-ball aria-label="Wrecking ball">
      <svg class="ball-face" viewBox="0 0 92 92" width="92" height="92">${face(46, 50, 0.7)}</svg>
    </div>
  `;

  const ball = field.querySelector('.ball');
  const cable = field.querySelector('#cable');
  const slots = blocks.map((block, i) => ({
    ...block,
    el: field.querySelectorAll('.smash-block')[i],
  }));

  const place = () => {
    const x = PIVOT_X + Math.sin(theta) * L;
    const y = PIVOT_Y + Math.cos(theta) * L;
    ball.style.left = `${x - 46}px`;
    ball.style.top = `${y - 46}px`;
    cable.setAttribute('x2', x);
    cable.setAttribute('y2', y);
  };

  const nearest = () => slots.find((slot) => Math.abs(theta - slot.angle) < threshold) || null;

  async function resolve(slot) {
    if (!live || api.isBusy()) return;
    api.setBusy(true);
    mode = 'hold';
    if (slot.word === target) {
      crash();
      shake(1);
      ball.classList.add('cheer');
      crumble(slot.el, { word: slot.word, color: '#ffd56a', dirx: Math.sin(slot.angle) * 220 });
      const res = api.succeed(slot.word);
      await celebrate(api, res, () => live);
      return;
    }
    boop();
    thud();
    wobble(slot.el);
    const rect = slot.el.getBoundingClientRect();
    const stage = document.getElementById('stage').getBoundingClientRect();
    dust(
      (rect.left - stage.left) * (1280 / stage.width) + rect.width / 2,
      (rect.top - stage.top) * (800 / stage.height) + 20,
      'rgba(255,244,220,.95)',
      8,
    );
    api.fail(slot.word);
    mode = 'return';
    api.setBusy(false);
  }

  const frame = (now) => {
    if (!live) return;
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    if (mode === 'swing') {
      omega += (-(3400 / L) * Math.sin(theta)) * dt;
      theta = clamp(theta + omega * dt, -1.3, 1.3);
      if (Math.abs(theta) > 1.25) omega *= -0.45;
      const slot = nearest();
      if (slot && !slot.skip && Math.abs(omega) > 0.45) resolve(slot);
      if (slot?.skip && Math.abs(theta - slot.angle) > threshold * 1.6) slot.skip = false;
      omega *= Math.exp(-0.45 * dt);
      if (Math.abs(omega) < 0.15 && Math.abs(theta) < 0.06) {
        mode = 'rest';
        theta = 0;
        omega = 0;
      }
    } else if (mode === 'return') {
      theta += (0 - theta) * Math.min(1, dt * 5);
      omega = 0;
      if (Math.abs(theta) < 0.02) {
        theta = 0;
        mode = 'rest';
      }
    }
    place();
    raf = requestAnimationFrame(frame);
  };

  place();
  raf = requestAnimationFrame(frame);

  const stopDrag = bindDrag(ball, field, {
    start() {
      if (api.isBusy()) return;
      mode = 'drag';
      omega = 0;
      pull = 0;
      samples.length = 0;
    },
    move(p) {
      if (api.isBusy()) return false;
      const dx = p.x - PIVOT_X;
      const dy = p.y - PIVOT_Y;
      theta = clamp(Math.atan2(dx, Math.max(24, dy)), -1.2, 1.2);
      pull = Math.max(pull, Math.abs(theta));
      samples.push({ theta, t: performance.now() });
      if (samples.length > 6) samples.shift();
      place();
      slots.forEach((slot) => slot.el.classList.toggle('hot', Math.abs(theta - slot.angle) < threshold && pull > 0.12));
      return false;
    },
    end() {
      slots.forEach((slot) => slot.el.classList.remove('hot'));
      if (api.isBusy()) return;
      const slot = nearest();
      const recent = samples[0];
      const dt = recent ? (performance.now() - recent.t) / 1000 : 0;
      const flung = dt > 0 && Math.abs(theta - recent.theta) / dt > 1.2;
      if (slot && pull > 0.18) {
        resolve(slot);
        return;
      }
      if (pull > 0.2 && flung) {
        omega = dt > 0 ? clamp((theta - recent.theta) / dt, -4, 4) : 0;
        if (slot) slot.skip = true;
        mode = 'swing';
        return;
      }
      mode = 'return';
    },
  });

  for (const slot of slots) {
    slot.el.addEventListener('pointerup', () => {
      if (!api.isBusy() && mode !== 'drag') api.sayWord(slot.word);
    });
  }

  return () => {
    live = false;
    cancelAnimationFrame(raf);
    stopDrag();
  };
}
