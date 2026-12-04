import { face } from '../art.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { dust } from '../fx.js';
import { pour, thud } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate, centerOf } from './common.js';

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const moldW = options.length > 3 ? 200 : 230;
  const gap = 18;
  const total = options.length * moldW + (options.length - 1) * gap;
  const start = 1280 - total - 36;

  field.innerHTML = `
    <svg class="mixer-art" viewBox="0 0 420 320" width="420" height="320" aria-hidden="true">
      <rect x="20" y="150" width="120" height="70" rx="12" fill="#FFD23A" stroke="#2A3340" stroke-width="5"/>
      ${face(78, 184, 0.8)}
      <g class="drum">
        <ellipse cx="230" cy="150" rx="78" ry="58" fill="#FF8A2A" stroke="#2A3340" stroke-width="5"/>
        <path d="M170 130 q60 24 120 0 M170 160 q60 24 120 0 M170 190 q60 18 120 0" fill="none" stroke="#2A3340" stroke-width="4"/>
      </g>
      <polygon points="300,150 390,210 300,230" fill="#C5D0DA" stroke="#2A3340" stroke-width="5"/>
      <circle cx="70" cy="250" r="28" fill="#2A3340"/><circle cx="70" cy="250" r="10" fill="#D5DDE6"/>
      <circle cx="210" cy="250" r="28" fill="#2A3340"/><circle cx="210" cy="250" r="10" fill="#D5DDE6"/>
    </svg>
    <div class="bucket" data-bucket style="left:300px;top:400px" aria-label="Cement">
      <svg viewBox="0 0 140 110" width="140" height="110">
        <path d="M20 20 h100 l-14 70 h-72 z" fill="#B7BCC2" stroke="#2A3340" stroke-width="5"/>
        <ellipse cx="70" cy="24" rx="50" ry="16" fill="#D5D8DC" stroke="#2A3340" stroke-width="5"/>
        <ellipse cx="70" cy="24" rx="34" ry="9" fill="#9AA1A8"/>
      </svg>
    </div>
    ${options.map((word, i) => `
      <div class="mold choice" data-drop data-word="${esc(word)}" role="button" aria-label="${esc(word)}"
        style="left:${start + i * (moldW + gap)}px;top:300px;width:${moldW}px">
        <div class="sign" style="font-size:${fontPx(word, options.length > 3 ? 40 : 52)}px">${esc(word)}</div>
        <div class="basin"><div class="fill"></div></div>
      </div>
    `).join('')}
  `;

  const bucket = field.querySelector('.bucket');
  const molds = [...field.querySelectorAll('.mold')];
  const stopDrag = bindDrag(bucket, field, {
    move(info) {
      const c = { x: info.left + bucket.offsetWidth / 2, y: info.top + 30 };
      molds.forEach((mold) => mold.classList.toggle('hot', mold === hitTest(field, molds, c.x, c.y, 16)));
    },
    async end(info) {
      molds.forEach((mold) => mold.classList.remove('hot'));
      if (!info.moved) {
        springHome(bucket, info.origin);
        return;
      }
      const c = centerOf(bucket);
      const zone = hitTest(field, molds, c.x, c.y, 40);
      if (!zone) {
        thud();
        springHome(bucket, info.origin);
        return;
      }
      const word = zone.dataset.word;
      if (word !== target) {
        zone.classList.add('splash');
        wobble(zone);
        api.fail(word);
        setTimeout(() => zone.classList.remove('splash'), 420);
        springHome(bucket, info.origin);
        return;
      }
      if (api.isBusy()) return;
      api.setBusy(true);
      pour();
      zone.classList.add('poured');
      dust(c.x, c.y, 'rgba(190,194,198,.95)', 14);
      const res = api.succeed(word);
      await celebrate(api, res, () => live);
    },
  });

  for (const mold of molds) {
    mold.addEventListener('pointerup', () => {
      if (!api.isBusy()) api.sayWord(mold.dataset.word);
    });
  }

  return () => {
    live = false;
    stopDrag();
  };
}
