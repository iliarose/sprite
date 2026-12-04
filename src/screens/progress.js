import { icons, machineIcon } from '../art.js';
import { go } from '../nav.js';
import { pop } from '../sfx.js';
import { speak } from '../speech.js';
import { currentLevel, getStat, isLevelUnlocked, markTip, masteryPct, seenTip } from '../store.js';
import { LEVELS, levelWords } from '../words.js';

export function mountProgress(root) {
  let selected = currentLevel();

  root.innerHTML = `
    <section class="screen progress-screen" data-screen="progress">
      <div class="sheet">
        <div class="progress-top">
          <button class="icon-btn" type="button" data-act="back" aria-label="Back">${icons.back}</button>
          <div class="level-tabs"></div>
        </div>
        <div class="word-grid"></div>
        <div class="legend" aria-hidden="true">
          <span class="ws-pip"><b></b></span>
          <span class="ws-pip"><b style="height:50%"></b></span>
          <span class="legend-star">${icons.star}</span>
        </div>
      </div>
    </section>
  `;

  const tabs = root.querySelector('.level-tabs');
  const grid = root.querySelector('.word-grid');

  const draw = () => {
    tabs.innerHTML = LEVELS.map((plan, index) => {
      const level = index + 1;
      const unlocked = isLevelUnlocked(level);
      const on = level === selected;
      return `<button class="level-tab ${on ? 'on' : ''} ${unlocked ? '' : 'locked'}" type="button" data-level="${level}" aria-label="Job ${level}">
        <span class="tab-num">${level}</span>
        <span class="mini">${machineIcon(plan.machine)}</span>
        ${unlocked ? '' : `<i class="tab-lock">${icons.lock}</i>`}
      </button>`;
    }).join('');
    const words = levelWords(selected);
    grid.innerHTML = words.map((word) => {
      const pct = masteryPct(word);
      const stat = getStat(word);
      const learned = pct >= 100;
      const growing = !learned && (stat.ok > 0 || stat.strength > 0);
      const size = word.length >= 6 ? 40 : 52;
      return `<button class="ws ${learned ? 'learned' : ''} ${growing ? 'growing' : ''}" type="button" data-word="${word}" aria-label="${word}">
        <span class="ws-word" style="font-size:${size}px">${word}</span>
        ${learned ? `<span class="ws-badge">${icons.star}</span>` : `<span class="ws-pip"><b style="height:${pct}%"></b></span>`}
      </button>`;
    }).join('');
    for (const tab of tabs.querySelectorAll('.level-tab')) {
      tab.onclick = () => {
        pop();
        selected = Number(tab.dataset.level);
        draw();
      };
    }
    for (const card of grid.querySelectorAll('.ws')) {
      card.onclick = () => speak(card.dataset.word, { rate: 0.68, pitch: 1.12 });
    }
  };

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/map'); };
  draw();
  if (!seenTip('progress')) {
    markTip('progress');
    speak('Tap a word to hear it.', { rate: 0.92 });
  }
}
