import { face } from '../art.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { dust } from '../fx.js';
import { engineRev, engineStart, engineStop, thud } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate } from './common.js';

// Cab nose, used as the pointer while driving. Tailgate is the pour point after the truck turns.
const NOSE_X = 0.07;
const NOSE_Y = 0.56;
const TAIL_X = 0.9;
const TAIL_Y = 0.72;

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
          <rect x="14" y="24" width="52" height="22" rx="6" fill="#FFF8EA" stroke="#2A3340" stroke-width="3"/>
        </svg>
      </div>
    `).join('')}
    <div class="truck pal" data-truck style="left:400px;top:390px">
      <svg viewBox="0 0 480 250" width="480" height="250" aria-hidden="true">
        <ellipse cx="230" cy="230" rx="160" ry="12" fill="#2A3340" opacity=".12"/>
        <g class="wheel">
          <circle cx="118" cy="196" r="30" fill="#2A3340"/>
          <circle cx="118" cy="196" r="12" fill="#FFF3C4" stroke="#2A3340" stroke-width="4"/>
        </g>
        <g class="wheel">
          <circle cx="372" cy="196" r="30" fill="#2A3340"/>
          <circle cx="372" cy="196" r="12" fill="#FFF3C4" stroke="#2A3340" stroke-width="4"/>
        </g>
        <rect x="78" y="176" width="310" height="18" rx="9" fill="#1E2A4A" stroke="#2A3340" stroke-width="4"/>
        <g transform="translate(430 186)">
          <g class="bed">
            <rect x="-260" y="-72" width="260" height="72" fill="none"/>
            <path d="M-248 -58 h236 a14 14 0 0 1 12 12 v36 h-236 a16 16 0 0 1 -16 -16 v-16 a16 16 0 0 1 4 -16 z" fill="#FFE14A" stroke="#2A3340" stroke-width="5"/>
            <path d="M-228 -46 h200 v24 h-196 z" fill="#F2C14A" stroke="#2A3340" stroke-width="3"/>
            <g class="load">
              <ellipse cx="-196" cy="-40" rx="22" ry="12" fill="#E0903A" stroke="#2A3340" stroke-width="3"/>
              <ellipse cx="-140" cy="-46" rx="28" ry="14" fill="#F6C56B" stroke="#2A3340" stroke-width="3"/>
              <ellipse cx="-78" cy="-40" rx="24" ry="12" fill="#D9893B" stroke="#2A3340" stroke-width="3"/>
            </g>
            <g class="gate">
              <rect x="-16" y="-64" width="16" height="60" rx="6" fill="#FF9F1C" stroke="#2A3340" stroke-width="4"/>
            </g>
          </g>
        </g>
        <g class="spill">
          <ellipse cx="448" cy="176" rx="11" ry="8" fill="#E0903A" stroke="#2A3340" stroke-width="3"/>
          <ellipse cx="462" cy="188" rx="8" ry="7" fill="#F6C56B" stroke="#2A3340" stroke-width="3"/>
          <ellipse cx="438" cy="192" rx="9" ry="7" fill="#D9893B" stroke="#2A3340" stroke-width="3"/>
        </g>
        <rect x="22" y="92" width="168" height="100" rx="34" fill="#2F6BFF" stroke="#2A3340" stroke-width="6"/>
        <rect x="40" y="106" width="104" height="56" rx="20" fill="#E7F6FF" stroke="#2A3340" stroke-width="4"/>
        ${face(92, 132, 0.62)}
        <path d="M48 176 q36 16 78 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <circle cx="40" cy="148" r="9" fill="#FFE14A" stroke="#2A3340" stroke-width="3"/>
        <rect x="158" y="70" width="18" height="32" rx="8" fill="#1E2A4A" stroke="#2A3340" stroke-width="3"/>
      </svg>
    </div>
  `;

  const truck = field.querySelector('.truck');
  const pads = [...field.querySelectorAll('.pad')];

  let pourTimer = 0;

  const spot = (fx, fy) => {
    const left = parseFloat(truck.style.left) || 0;
    const top = parseFloat(truck.style.top) || 0;
    return {
      x: left + truck.offsetWidth * fx,
      y: top + truck.offsetHeight * fy,
    };
  };

  const stopDrag = bindDrag(truck, field, {
    start() { engineStart(); last = null; },
    move(info) {
      const left = Math.max(-40, Math.min(860, info.left));
      const top = Math.max(120, Math.min(430, info.top));
      if (last) rolled += Math.hypot(left - last.x, top - last.y);
      last = { x: left, y: top };
      truck.style.setProperty('--roll', `${rolled}deg`);
      engineRev(last ? 0.4 : 0.2);
      truck.style.left = `${left}px`;
      truck.style.top = `${top}px`;
      const point = spot(NOSE_X, NOSE_Y);
      pads.forEach((pad) => pad.classList.toggle('hot', pad === hitTest(field, pads, point.x, point.y, 36)));
      return false;
    },
    async end(info) {
      engineStop();
      pads.forEach((pad) => pad.classList.remove('hot'));
      if (!info.moved) {
        springHome(truck, info.origin);
        return;
      }
      const point = spot(NOSE_X, NOSE_Y);
      const zone = hitTest(field, pads, point.x, point.y, 72);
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
      const padLeft = parseFloat(zone.style.left) || 0;
      const padTop = parseFloat(zone.style.top) || 0;
      const aimX = padLeft + zone.offsetWidth / 2;
      const aimY = padTop + zone.offsetHeight * 0.62;
      // The cab chose the word. Slide so the tailgate backs onto that same spot, then dump.
      truck.classList.add('dump', 'cheer');
      truck.style.left = `${aimX - truck.offsetWidth * TAIL_X}px`;
      truck.style.top = `${aimY - truck.offsetHeight * TAIL_Y}px`;
      clearTimeout(pourTimer);
      pourTimer = setTimeout(() => {
        if (live) dust(aimX, aimY, 'rgba(224,144,58,.95)', 16);
      }, 420);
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
    clearTimeout(pourTimer);
    engineStop();
    stopDrag();
  };
}
