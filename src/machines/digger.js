import { face } from '../art.js';
import { dust } from '../fx.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { dig, thud } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate, centerOf } from './common.js';

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const moundW = options.length > 3 ? 230 : 280;
  const gap = 20;
  const total = options.length * moundW + (options.length - 1) * gap;
  const start = (1280 - total) / 2;

  field.innerHTML = `
    <svg class="digger-art" viewBox="0 0 280 200" width="280" height="200" aria-hidden="true">
      <rect x="16" y="78" width="120" height="58" rx="12" fill="#FFD23A" stroke="#2A3340" stroke-width="5"/>
      ${face(70, 106, 0.75)}
      <rect x="24" y="140" width="130" height="28" rx="8" fill="#5C6B7A" stroke="#2A3340" stroke-width="5"/>
      <circle cx="52" cy="154" r="8" fill="#D5DDE6"/><circle cx="96" cy="154" r="8" fill="#D5DDE6"/>
    </svg>
    <svg class="rig arm-rig" viewBox="0 0 1280 650" aria-hidden="true">
      <line id="arm" x1="150" y1="430" x2="250" y2="470" stroke="#3AA0E8" stroke-width="14" stroke-linecap="round"/>
      <line id="arm2" x1="150" y1="430" x2="250" y2="470" stroke="#2A3340" stroke-width="4" stroke-linecap="round"/>
    </svg>
    <div class="bucket dig-bucket" style="left:210px;top:450px" aria-label="Bucket">
      <svg viewBox="0 0 120 90" width="120" height="90">
        <path d="M15 18 h90 l-16 58 h-58 z" fill="#C5D0DA" stroke="#2A3340" stroke-width="5"/>
        <path d="M28 40 h64" stroke="#8A5A3A" stroke-width="8" stroke-linecap="round"/>
      </svg>
    </div>
    ${options.map((word, i) => `
      <div class="mound choice" data-drop data-word="${esc(word)}" role="button" aria-label="${esc(word)}"
        style="left:${start + i * (moundW + gap)}px;top:250px;width:${moundW}px">
        <div class="mound-sign" style="font-size:${fontPx(word, options.length > 3 ? 36 : 46)}px">${esc(word)}</div>
      </div>
    `).join('')}
  `;

  const bucket = field.querySelector('.dig-bucket');
  const mounds = [...field.querySelectorAll('.mound')];
  const arm = field.querySelector('#arm');
  const arm2 = field.querySelector('#arm2');
  const aim = (x, y) => {
    arm.setAttribute('x2', x);
    arm.setAttribute('y2', y);
    arm2.setAttribute('x2', x);
    arm2.setAttribute('y2', y);
  };

  const stopDrag = bindDrag(bucket, field, {
    move(info) {
      aim(info.left + 50, info.top + 20);
      const c = { x: info.left + 60, y: info.top + 40 };
      mounds.forEach((mound) => mound.classList.toggle('hot', mound === hitTest(field, mounds, c.x, c.y, 10)));
    },
    async end(info) {
      mounds.forEach((mound) => mound.classList.remove('hot'));
      if (!info.moved) {
        springHome(bucket, info.origin);
        return;
      }
      const c = centerOf(bucket);
      const zone = hitTest(field, mounds, c.x, c.y, 36);
      if (!zone) {
        thud();
        springHome(bucket, info.origin);
        return;
      }
      const word = zone.dataset.word;
      dig();
      dust(c.x, c.y, 'rgba(196,138,69,.9)', 16);
      if (word !== target) {
        wobble(zone);
        api.fail(word);
        springHome(bucket, info.origin);
        return;
      }
      if (api.isBusy()) return;
      api.setBusy(true);
      zone.classList.add('dug');
      const res = api.succeed(word);
      await celebrate(api, res, () => live);
    },
  });

  for (const mound of mounds) {
    mound.addEventListener('pointerup', () => {
      if (!api.isBusy()) api.sayWord(mound.dataset.word);
    });
  }

  return () => {
    live = false;
    stopDrag();
  };
}
