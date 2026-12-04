import { face } from '../art.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { dust } from '../fx.js';
import { engineRev, engineStart, engineStop, thud } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate, centerOf } from './common.js';

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const padW = options.length > 3 ? 220 : 280;
  const gap = options.length > 3 ? 16 : 28;
  const total = options.length * padW + (options.length - 1) * gap;
  const start = (1280 - total) / 2;
  let rolled = 0;
  let last = null;

  field.innerHTML = `
    ${options.map((word, i) => `
      <div class="pad choice" data-drop data-word="${esc(word)}" role="button" aria-label="${esc(word)}"
        style="left:${start + i * (padW + gap)}px;top:176px;width:${padW}px;height:168px">
        <div class="pad-word" style="font-size:${fontPx(word, options.length > 3 ? 44 : 56)}px">${esc(word)}</div>
        <svg viewBox="0 0 80 50" width="70" height="44" aria-hidden="true">
          <polygon points="4,24 40,4 76,24" fill="#FF8A2A" stroke="#2A3340" stroke-width="3"/>
          <rect x="14" y="24" width="52" height="22" fill="#FFF8EA" stroke="#2A3340" stroke-width="3"/>
        </svg>
      </div>
    `).join('')}
    <div class="truck" data-truck style="left:470px;top:430px">
      <svg viewBox="0 0 340 180" width="340" height="180" aria-hidden="true">
        <g class="bed">
          <polygon points="150,48 320,48 320,118 150,118" fill="#8EA0B0" stroke="#2A3340" stroke-width="5"/>
          <rect x="168" y="62" width="130" height="28" rx="4" fill="#FFD56A" stroke="#2A3340" stroke-width="4"/>
        </g>
        <rect x="18" y="70" width="140" height="58" rx="12" fill="#FFD23A" stroke="#2A3340" stroke-width="5"/>
        ${face(78, 98, 0.85)}
        <g class="wheels">
          <circle class="wheel" cx="70" cy="142" r="22" fill="#2A3340"/>
          <circle cx="70" cy="142" r="8" fill="#D5DDE6"/>
          <circle class="wheel" cx="250" cy="142" r="22" fill="#2A3340"/>
          <circle cx="250" cy="142" r="8" fill="#D5DDE6"/>
        </g>
      </svg>
    </div>
  `;

  const truck = field.querySelector('.truck');
  const pads = [...field.querySelectorAll('.pad')];
  const stopDrag = bindDrag(truck, field, {
    start() { engineStart(); last = null; },
    move(info) {
      const left = Math.max(8, Math.min(900, info.left));
      const top = Math.max(150, Math.min(470, info.top));
      if (last) rolled += Math.hypot(left - last.x, top - last.y);
      last = { x: left, y: top };
      truck.style.setProperty('--roll', `${rolled}deg`);
      engineRev(last ? 0.4 : 0.2);
      truck.style.left = `${left}px`;
      truck.style.top = `${top}px`;
      const c = centerOf(truck);
      pads.forEach((pad) => pad.classList.toggle('hot', pad === hitTest(field, pads, c.x, c.y, 20)));
      return false;
    },
    async end(info) {
      engineStop();
      pads.forEach((pad) => pad.classList.remove('hot'));
      if (!info.moved) {
        springHome(truck, info.origin);
        return;
      }
      const c = centerOf(truck);
      const zone = hitTest(field, pads, c.x, c.y, 36);
      if (!zone) {
        thud();
        springHome(truck, info.origin);
        return;
      }
      const word = zone.dataset.word;
      if (word !== target) {
        wobble(zone);
        api.fail(word);
        springHome(truck, info.origin);
        return;
      }
      if (api.isBusy()) return;
      api.setBusy(true);
      truck.classList.add('dump');
      dust(c.x, c.y + 20, 'rgba(255,213,106,.9)', 12);
      const res = api.succeed(word);
      await celebrate(api, res, () => live);
    },
  });

  for (const pad of pads) {
    pad.addEventListener('pointerup', () => {
      if (!api.isBusy()) api.sayWord(pad.dataset.word);
    });
  }

  return () => {
    live = false;
    engineStop();
    stopDrag();
  };
}
