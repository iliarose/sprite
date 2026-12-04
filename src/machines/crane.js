import { face } from '../art.js';
import { crumble } from '../fx.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { thud } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate, centerOf } from './common.js';

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const shown = api.session.floors.slice(-4);
  const cardW = options.length > 3 ? 168 : 196;
  const gap = 18;
  const floors = shown.map((word) => `<div class="floor" style="font-size:${fontPx(word, 30)}px">${esc(word)}</div>`).join('');

  field.innerHTML = `
    <svg class="rig pal" viewBox="0 0 1280 650" aria-hidden="true">
      <rect x="16" y="246" width="156" height="42" rx="20" fill="#2C3A4F" stroke="#2A3340" stroke-width="5"/>
      <circle cx="48" cy="267" r="13" fill="#FFE14A" stroke="#2A3340" stroke-width="4"/>
      <circle cx="90" cy="267" r="13" fill="#FFE14A" stroke="#2A3340" stroke-width="4"/>
      <circle cx="132" cy="267" r="13" fill="#FFE14A" stroke="#2A3340" stroke-width="4"/>
      <rect x="28" y="128" width="132" height="128" rx="34" fill="#FF7A59" stroke="#2A3340" stroke-width="6"/>
      <rect x="44" y="144" width="100" height="66" rx="22" fill="#E7F7FF" stroke="#2A3340" stroke-width="4"/>
      ${face(94, 174, 0.78)}
      <rect x="6" y="164" width="32" height="58" rx="12" fill="#1AA6A0" stroke="#2A3340" stroke-width="5"/>
      <polygon points="128,168 610,18 700,96 188,228" fill="#FFF1C9" stroke="#2A3340" stroke-width="6" stroke-linejoin="round"/>
      <rect x="546" y="8" width="96" height="46" rx="18" fill="#FF7A59" stroke="#2A3340" stroke-width="5"/>
      <line id="cable" x1="620" y1="52" x2="250" y2="210" stroke="#2A3340" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>
      <path id="hook" d="M238 210 h24 l-4 16 h-16 z" fill="#FFE14A" stroke="#2A3340" stroke-width="4"/>
    </svg>
    <div class="building" data-drop aria-label="Building">
      <div class="roof"></div>
      <div class="floors">${floors}<div class="slot"></div></div>
    </div>
    ${options.map((word, i) => `
      <div class="choice word-card" role="button" data-word="${esc(word)}" aria-label="${esc(word)}"
        style="left:${36 + i * (cardW + gap)}px;top:500px;width:${cardW}px;height:112px;font-size:${fontPx(word, options.length > 3 ? 48 : 60)}px">${esc(word)}</div>
    `).join('')}
  `;

  const building = field.querySelector('.building');
  const cable = field.querySelector('#cable');
  const hook = field.querySelector('#hook');
  const cleanups = [];

  const follow = (x, y) => {
    cable.setAttribute('x2', x);
    cable.setAttribute('y2', y);
    hook.setAttribute('d', `M${x - 18} ${y} h36 v8 a16 16 0 0 1 -16 20 h-4 a16 16 0 0 1 -16 -20 z`);
  };

  for (const card of field.querySelectorAll('.choice')) {
    const word = card.dataset.word;
    cleanups.push(bindDrag(card, field, {
      move(info) {
        follow(info.left + card.offsetWidth / 2, info.top);
        const c = { x: info.left + card.offsetWidth / 2, y: info.top + card.offsetHeight / 2 };
        building.classList.toggle('hot', !!hitTest(field, [building], c.x, c.y, 50));
      },
      async end(info) {
        building.classList.remove('hot');
        if (!info.moved) {
          api.sayWord(word);
          springHome(card, info.origin);
          return;
        }
        const c = centerOf(card);
        const zone = hitTest(field, [building], c.x, c.y, 56);
        if (!zone) {
          thud();
          springHome(card, info.origin);
          return;
        }
        if (word !== target) {
          wobble(card);
          api.fail(word);
          springHome(card, info.origin);
          return;
        }
        if (api.isBusy()) return;
        api.setBusy(true);
        field.querySelector('.rig')?.classList.add('cheer');
        api.session.floors.push(word);
        const res = api.succeed(word);
        card.classList.add('spring');
        const slot = field.querySelector('.slot');
        const slotBox = slot.getBoundingClientRect();
        const fieldBox = field.getBoundingClientRect();
        const sx = field.offsetWidth / fieldBox.width;
        const sy = field.offsetHeight / fieldBox.height;
        card.style.left = `${(slotBox.left - fieldBox.left) * sx + 16}px`;
        card.style.top = `${(slotBox.top - fieldBox.top) * sy + 8}px`;
        await celebrate(api, res, () => live);
      },
    }));
  }

  return () => {
    live = false;
    cleanups.forEach((fn) => fn());
  };
}
