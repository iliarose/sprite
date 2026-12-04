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
    <svg class="rig" viewBox="0 0 1280 650" aria-hidden="true">
      <rect x="36" y="250" width="78" height="22" rx="8" fill="#5C6B7A" stroke="#2A3340" stroke-width="4"/>
      <circle cx="54" cy="261" r="6" fill="#D5DDE6"/><circle cx="74" cy="261" r="6" fill="#D5DDE6"/><circle cx="94" cy="261" r="6" fill="#D5DDE6"/>
      <rect x="48" y="188" width="62" height="64" rx="10" fill="#FFD23A" stroke="#2A3340" stroke-width="4"/>
      ${face(79, 216, 0.7)}
      <polygon points="100,200 640,46 654,68 118,222" fill="#3AA0E8" stroke="#2A3340" stroke-width="4"/>
      <rect x="560" y="18" width="70" height="36" rx="8" fill="#FF8A2A" stroke="#2A3340" stroke-width="4"/>
      <line id="cable" x1="620" y1="54" x2="250" y2="210" stroke="#2A3340" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 9"/>
      <path id="hook" d="M238 210 h24 l-4 16 h-16 z" fill="#FFD23A" stroke="#2A3340" stroke-width="3"/>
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
    hook.setAttribute('d', `M${x - 14} ${y} h28 l-6 18 h-16 z`);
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
