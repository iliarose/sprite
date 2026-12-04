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
    <svg class="mixer-art pal" viewBox="0 0 420 320" width="420" height="320" aria-hidden="true">
      <ellipse cx="160" cy="286" rx="120" ry="14" fill="#2A3340" opacity=".12"/>
      <rect x="16" y="148" width="138" height="96" rx="32" fill="#2FCB8A" stroke="#2A3340" stroke-width="6"/>
      <rect x="32" y="162" width="96" height="52" rx="18" fill="#E7FFF4" stroke="#2A3340" stroke-width="4"/>
      ${face(80, 186, 0.7)}
      <g class="drum">
        <ellipse cx="236" cy="148" rx="86" ry="64" fill="#FF7EB3" stroke="#2A3340" stroke-width="6"/>
        <path d="M160 124 q76 28 152 0 M160 154 q76 28 152 0 M160 184 q76 20 152 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="210" cy="128" rx="22" ry="12" fill="#fff" opacity=".45"/>
      </g>
      <path d="M300 150 h28 l48 58 h-48 z" fill="#FFF6E8" stroke="#2A3340" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="78" cy="258" r="30" fill="#2A3340"/><circle cx="78" cy="258" r="12" fill="#FFF3C4" stroke="#2A3340" stroke-width="4"/>
      <circle cx="220" cy="258" r="30" fill="#2A3340"/><circle cx="220" cy="258" r="12" fill="#FFF3C4" stroke="#2A3340" stroke-width="4"/>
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
      field.querySelector('.mixer-art')?.classList.add('cheer');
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
