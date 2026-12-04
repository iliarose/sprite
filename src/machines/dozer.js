import { face } from '../art.js';
import { crumble, shake } from '../fx.js';
import { bindDrag, hitTest, springHome, wobble } from '../input.js';
import { crash, engineRev, engineStart, engineStop } from '../sfx.js';
import { esc, fontPx } from '../util.js';
import { celebrate } from './common.js';

export function render(field, api) {
  let live = true;
  const { options, target } = api.challenge;
  const towerW = options.length > 3 ? 200 : 230;
  const gap = options.length > 3 ? 24 : 48;
  const total = options.length * towerW + (options.length - 1) * gap;
  const start = (1280 - total) / 2;
  let latched = false;
  const home = { x: 500, y: 400 };

  field.innerHTML = `
    ${options.map((word, i) => `
      <div class="lane" style="left:${start + i * (towerW + gap) + towerW / 2 - 28}px"></div>
      <div class="tower choice" data-word="${esc(word)}" role="button" aria-label="${esc(word)}"
        style="left:${start + i * (towerW + gap)}px;top:168px;width:${towerW}px;font-size:${fontPx(word, options.length > 3 ? 40 : 52)}px">
        <span>${esc(word)}</span>
      </div>
    `).join('')}
    <div class="dozer" data-dozer style="left:${home.x}px;top:${home.y}px" aria-label="Bulldozer">
      <svg viewBox="0 0 280 160" width="280" height="160">
        <rect x="48" y="8" width="184" height="36" rx="8" fill="#D5DDE6" stroke="#2A3340" stroke-width="5"/>
        <rect x="62" y="16" width="156" height="8" fill="#8EA0B0"/>
        <rect x="40" y="40" width="200" height="62" rx="12" fill="#FFD23A" stroke="#2A3340" stroke-width="5"/>
        ${face(140, 70, 0.8)}
        <rect x="48" y="104" width="184" height="32" rx="8" fill="#5C6B7A" stroke="#2A3340" stroke-width="5"/>
        <circle cx="86" cy="120" r="8" fill="#D5DDE6"/><circle cx="150" cy="120" r="8" fill="#D5DDE6"/><circle cx="214" cy="120" r="8" fill="#D5DDE6"/>
      </svg>
    </div>
  `;

  const dozer = field.querySelector('.dozer');
  const towers = [...field.querySelectorAll('.tower')];

  async function resolve(zone, bladeX) {
    const word = zone.dataset.word;
    engineStop();
    if (word !== target) {
      wobble(zone);
      api.fail(word);
      await springHome(dozer, home);
      if (live) latched = false;
      return;
    }
    if (api.isBusy()) return;
    api.setBusy(true);
    const dir = bladeX < parseFloat(zone.style.left) + zone.offsetWidth / 2 ? -1 : 1;
    crash();
    shake(0.85);
    crumble(zone, { word, color: '#ffd56a', dirx: dir * 240 });
    const res = api.succeed(word);
    await celebrate(api, res, () => live);
  }

  const stopDrag = bindDrag(dozer, field, {
    start() {
      latched = false;
      engineStart();
    },
    move(info) {
      if (latched || api.isBusy()) return false;
      const left = Math.max(8, Math.min(980, info.left));
      const top = Math.max(120, Math.min(480, info.top));
      dozer.style.left = `${left}px`;
      dozer.style.top = `${top}px`;
      engineRev(0.55);
      const bladeX = left + 140;
      const bladeY = top + 18;
      const zone = hitTest(field, towers, bladeX, bladeY, 20);
      towers.forEach((tower) => tower.classList.toggle('hot', tower === zone));
      if (zone) {
        latched = true;
        resolve(zone, bladeX);
      }
      return false;
    },
    end() {
      towers.forEach((tower) => tower.classList.remove('hot'));
      if (!latched) {
        engineStop();
        springHome(dozer, home);
      }
    },
  });

  for (const tower of towers) {
    let taps = 0;
    tower.addEventListener('pointerup', () => {
      if (api.isBusy()) return;
      api.sayWord(tower.dataset.word);
      taps += 1;
      if (taps === 2) {
        dozer.classList.add('nudge');
        setTimeout(() => dozer.classList.remove('nudge'), 700);
      }
    });
  }

  return () => {
    live = false;
    engineStop();
    stopDrag();
  };
}
