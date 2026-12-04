import { icons, machineIcon } from '../art.js';
import { bindLongPress } from '../input.js';
import { go } from '../nav.js';
import { boop, pop } from '../sfx.js';
import { speak } from '../speech.js';
import { allGenuine, currentLevel, isLevelPassed, isLevelUnlocked, markTip, seenTip } from '../store.js';
import { LEVEL_COUNT, LEVELS } from '../words.js';
import { openSettings } from './settings.js';

function center(index) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const cols = [150, 390, 640, 890, 1130];
  return { x: row % 2 ? cols[4 - col] : cols[col], y: [168, 310, 452, 594][row] };
}

export function mountMap(root) {
  const centers = LEVELS.map((_, index) => center(index));
  const road = centers.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  const cur = currentLevel();
  const done = allGenuine();
  const solid = centers.slice(0, isLevelPassed(cur) && done ? LEVEL_COUNT : cur);
  const solidRoad = solid.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');

  root.innerHTML = `
    <section class="screen map-screen" data-screen="map">
      <div class="ground"></div>
      <svg class="map-road" viewBox="0 0 1280 800" aria-hidden="true">
        <path d="${road}" fill="none" stroke="#C9965A" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${road}" fill="none" stroke="#E2B56A" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${solidRoad}" fill="none" stroke="#F0C56A" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      ${centers.map((point, index) => {
        const level = index + 1;
        const passed = isLevelPassed(level);
        const unlocked = isLevelUnlocked(level);
        const current = level === cur && !passed;
        const cls = ['node', passed ? 'passed' : '', unlocked ? '' : 'locked', current ? 'current' : ''].filter(Boolean).join(' ');
        return `
          <button class="${cls}" type="button" data-level="${level}" style="left:${point.x - 50}px;top:${point.y - 50}px"
            aria-label="Job ${level}${unlocked ? '' : ' locked'}" ${unlocked ? '' : 'aria-disabled="true"'}>
            <span class="num">${level}</span>
            <span class="node-icon">${machineIcon(LEVELS[index].machine)}</span>
            <span class="badge">${passed ? icons.star : unlocked ? '' : icons.lock}</span>
          </button>
          ${current ? `<div class="nudge" style="left:${point.x - 22}px;top:${point.y - 118}px" aria-hidden="true"><svg viewBox="0 0 44 36" width="44" height="36"><path d="M6 6 L22 26 L38 6" fill="none" stroke="#2A3340" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` : ''}
        `;
      }).join('')}
      <button class="icon-btn hud-back" type="button" data-act="back" aria-label="Back">${icons.back}</button>
      <button class="icon-btn parent-hatch" type="button" aria-label="Grown-up settings. Press and hold.">${icons.hat}</button>
      <div class="map-tools">
        <button class="icon-btn green" type="button" data-go="town" aria-label="Town">${icons.town}</button>
        <button class="icon-btn blue" type="button" data-go="progress" aria-label="Words">${icons.list}</button>
      </div>
    </section>
  `;

  if (!seenTip('map')) {
    markTip('map');
    speak('Tap the glowing job.');
  }

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/'); };
  root.querySelector('[data-go="town"]').onclick = () => { pop(); go('/town'); };
  root.querySelector('[data-go="progress"]').onclick = () => { pop(); go('/progress'); };
  const stopHold = bindLongPress(root.querySelector('.parent-hatch'), 750, openSettings);

  for (const node of root.querySelectorAll('.node')) {
    node.onclick = () => {
      const level = Number(node.dataset.level);
      if (!isLevelUnlocked(level)) {
        boop();
        node.classList.remove('wobble');
        void node.offsetWidth;
        node.classList.add('wobble');
        speak("Let's finish this job first.");
        return;
      }
      pop();
      go(`/play/${level}`);
    };
  }

  return stopHold;
}
