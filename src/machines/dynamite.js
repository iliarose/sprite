import { face } from '../art.js';
import { boom, crumble, dust, tumble } from '../fx.js';
import { stageRect } from '../input.js';
import { wobble } from '../input.js';
import { boom as boomSound, fizzle, tick } from '../sfx.js';
import { esc, fontPx, wait } from '../util.js';
import { celebrate } from './common.js';

export function render(field, api) {
  let live = true;
  let selected = null;
  let busy = false;
  const { options, target } = api.challenge;
  const blockH = 112;
  const gap = 12;
  const total = options.length * blockH + (options.length - 1) * gap;
  const top0 = Math.max(36, 620 - total);

  field.innerHTML = `
    ${options.map((word, i) => `
      <div class="choice dblock" data-word="${esc(word)}" role="button" aria-label="${esc(word)}"
        style="left:430px;top:${top0 + i * (blockH + gap)}px;width:320px;height:${blockH}px;font-size:${fontPx(word, 58)}px">
        <span>${esc(word)}</span>
        <i class="stick"></i>
      </div>
    `).join('')}
    <button class="plunger pal" data-plunger type="button" aria-label="Boom handle">
      <svg viewBox="0 0 150 280" width="150" height="280">
        <rect x="28" y="112" width="94" height="148" rx="28" fill="#F0D2A8" stroke="#2A3340" stroke-width="5"/>
        <rect x="36" y="122" width="78" height="58" rx="18" fill="#FFF8EE" stroke="#2A3340" stroke-width="4"/>
        ${face(75, 148, 0.66)}
        <g class="handle">
          <rect x="60" y="42" width="30" height="84" rx="12" fill="#3D4A5C" stroke="#2A3340" stroke-width="5"/>
          <rect x="18" y="12" width="114" height="40" rx="16" fill="#FF5A6A" stroke="#2A3340" stroke-width="5"/>
        </g>
        <circle cx="75" cy="214" r="14" fill="#FFE14A" stroke="#2A3340" stroke-width="4"/>
      </svg>
    </button>
  `;

  const blocks = [...field.querySelectorAll('.dblock')];
  const plunger = field.querySelector('.plunger');

  for (const block of blocks) {
    block.addEventListener('pointerup', () => {
      if (busy) return;
      api.sayWord(block.dataset.word);
      for (const other of blocks) other.classList.remove('armed');
      block.classList.add('armed');
      selected = block;
      tick();
    });
  }

  plunger.addEventListener('pointerup', async (event) => {
    event.preventDefault();
    if (busy) return;
    if (!selected) {
      wobble(plunger);
      tick();
      api.sayWord(target);
      return;
    }
    busy = true;
    api.setBusy(true);
    plunger.classList.add('slam');
    const word = selected.dataset.word;
    await wait(140);
    if (!live) return;
    if (word !== target) {
      fizzle();
      const r = stageRect(selected);
      dust(r.x + r.w, r.y + r.h / 2, 'rgba(255,220,180,.9)', 10);
      selected.classList.remove('armed');
      wobble(selected);
      selected = null;
      plunger.classList.remove('slam');
      busy = false;
      api.setBusy(false);
      api.fail(word);
      return;
    }
    const idx = blocks.indexOf(selected);
    const spot = stageRect(selected);
    plunger.classList.add('cheer');
    boomSound();
    boom(spot.x + spot.w / 2, spot.y + spot.h / 2);
    crumble(selected, { word, color: '#ffd56a', dirx: 40 });
    blocks.slice(0, idx).forEach((block, i) => {
      setTimeout(() => {
        if (!live) return;
        tumble(block, { word: block.dataset.word, color: '#ffe7a8', dirx: (i % 2 ? 140 : -140) });
      }, 40 + i * 50);
    });
    const res = api.succeed(word);
    await celebrate(api, res, () => live);
  });

  return () => {
    live = false;
  };
}
