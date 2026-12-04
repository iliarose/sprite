import { icons } from '../art.js';
import { go } from '../nav.js';
import { PLOTS, pegSvg, rewardSvg } from '../rewards.js';
import { confetti } from '../fx.js';
import { pop } from '../sfx.js';
import { speak } from '../speech.js';
import { allGenuine, isLevelPassed, markTip, seenTip } from '../store.js';
import { LEVEL_COUNT, REWARD_LINE } from '../words.js';

export function mountTown(root) {
  const done = allGenuine();
  root.innerHTML = `
    <section class="screen town-screen ${done ? 'all-done' : ''}" data-screen="town">
      <div class="ground"></div>
      <div class="hill"></div>
      <div class="stream"></div>
      <div class="tree left-tree" aria-hidden="true">${tree()}</div>
      <div class="tree right-tree" aria-hidden="true">${tree()}</div>
      <div class="town-stars" aria-hidden="true">
        ${Array.from({ length: LEVEL_COUNT }, (_, index) => {
          const level = index + 1;
          const on = isLevelPassed(level);
          return `<span class="mini-star ${on ? 'on' : ''}">${on ? icons.star : icons.starDim}</span>`;
        }).join('')}
      </div>
      ${PLOTS.map((plot) => {
        const on = isLevelPassed(plot.level);
        return `<button class="plot ${on ? 'on' : ''}" type="button" data-reward="${plot.id}" data-level="${plot.level}"
          style="left:${plot.x}px;bottom:${plot.bottom}px;width:${plot.w}px;z-index:${plot.z}"
          aria-label="${on ? REWARD_LINE[plot.id] : 'Not built yet'}">
          ${on ? rewardSvg(plot.id, plot.w) : pegSvg(Math.min(plot.w, 110))}
        </button>`;
      }).join('')}
      <button class="icon-btn hud-back" type="button" data-act="back" aria-label="Back">${icons.back}</button>
    </section>
  `;

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/map'); };
  for (const plot of root.querySelectorAll('.plot')) {
    plot.onclick = () => {
      if (!plot.classList.contains('on')) {
        plot.classList.remove('wobble');
        void plot.offsetWidth;
        plot.classList.add('wobble');
        return;
      }
      pop();
      plot.classList.remove('hop');
      void plot.offsetWidth;
      plot.classList.add('hop');
      speak(REWARD_LINE[plot.dataset.reward]);
    };
  }

  if (done) {
    confetti(640, 180, 40);
    speak('You built the whole town!');
  } else if (!seenTip('town')) {
    markTip('town');
    const any = Array.from({ length: LEVEL_COUNT }, (_, index) => index + 1).some((level) => isLevelPassed(level));
    speak(any ? 'Your town.' : 'Pass a job and your town will grow.');
  }
}

function tree() {
  return `<svg viewBox="0 0 80 120" width="70" height="110" aria-hidden="true">
    <rect x="34" y="70" width="12" height="40" fill="#C4843C" stroke="#2A3340" stroke-width="3"/>
    <circle cx="40" cy="48" r="32" fill="#3FA52A" stroke="#2A3340" stroke-width="3"/>
    <circle cx="24" cy="60" r="16" fill="#67C14A" stroke="#2A3340" stroke-width="3"/>
  </svg>`;
}
