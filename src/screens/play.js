import { handSvg, icons, machineIcon } from '../art.js';
import { confetti, firework } from '../fx.js';
import { renderMachine } from '../machines/index.js';
import { go } from '../nav.js';
import { chime, partyFanfare, pop } from '../sfx.js';
import { encouragement, hush, speak, speakLesson, speakPrompt, whenVoicesReady } from '../speech.js';
import {
  getStat,
  isLevelPassed,
  markTip,
  masteryPct,
  recordCorrect,
  recordMiss,
  seenTip,
} from '../store.js';
import { LEVEL_COUNT, MACHINES, levelPlan, levelWords, makeChallenge, sentenceParts } from '../words.js';
import { esc } from '../util.js';

export function mountPlay(root, level) {
  const plan = levelPlan(level);
  const machine = plan.machine;
  const hint = MACHINES[machine].hint;
  const gesture = MACHINES[machine].gesture;
  const words = levelWords(level);
  const session = { floors: [] };
  let machineStop = () => {};
  let busy = false;
  let celebrating = false;
  let current = words[0];
  let avoid = null;
  let idle = 0;
  let introduced = seenTip(machine);
  let holding = false;
  let alive = true;
  let leadTimer = 0;
  const partyTimers = [];

  root.innerHTML = `
    <section class="screen play-screen" data-screen="play" data-machine="${machine}">
      <div class="ground"></div>
      <header class="hud">
        <button class="icon-btn" type="button" data-act="back" aria-label="Back">${icons.back}</button>
        <button class="icon-btn blue" type="button" data-act="hear" aria-label="Hear the instructions">${icons.sound}</button>
        <div class="pips"></div>
        <div class="prompt">
          <button class="banner" type="button" data-act="word" aria-label="Hear the word">
            <span class="banner-word"></span>
          </button>
          <p class="sentence"></p>
        </div>
      </header>
      <div class="field"></div>
      <div class="sr" aria-live="polite"></div>
    </section>
  `;

  const field = root.querySelector('.field');
  const pips = root.querySelector('.pips');
  const banner = root.querySelector('.banner');
  const bannerWord = root.querySelector('.banner-word');
  const sentenceEl = root.querySelector('.sentence');
  const sr = root.querySelector('.sr');

  const drawPips = () => {
    pips.innerHTML = words.map((word) => {
      const pct = masteryPct(word);
      return `<div class="pip ${pct >= 100 ? 'done' : ''}" data-word="${word}" data-p="${pct}"><i style="height:${pct}%"></i></div>`;
    }).join('');
  };

  const announce = (text) => {
    sr.textContent = '';
    sr.textContent = text;
  };

  const sayWord = (word, mood = 'word') => {
    banner.classList.add('speaking');
    const text = speakPrompt(word, mood, { then: () => banner.classList.remove('speaking') });
    setTimeout(() => banner.classList.remove('speaking'), mood === 'word' ? 1500 : 2600);
    return text;
  };

  const showSentence = (word) => {
    sentenceEl.innerHTML = sentenceParts(word).map((part) => (
      part.hit ? `<mark>${esc(part.text)}</mark>` : esc(part.text)
    )).join('');
  };

  const sayNext = (word) => {
    clearTimeout(leadTimer);
    banner.classList.add('speaking');
    whenVoicesReady().then(() => {
      if (!alive) return;
      speakLesson(word, {
        leadIn: true,
        then: () => banner.classList.remove('speaking'),
      });
    });
  };

  const replayLesson = (word) => {
    banner.classList.add('speaking');
    whenVoicesReady().then(() => {
      if (!alive || holding || celebrating) return;
      speakLesson(word, { then: () => banner.classList.remove('speaking') });
    });
  };

  const poke = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (!celebrating && !busy && !holding) replayLesson(current);
    }, 11000);
  };

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    partyTimers.push(id);
    return id;
  };

  const showVictory = () => {
    if (celebrating) return;
    celebrating = true;
    clearTimeout(idle);
    const halt = machineStop;
    machineStop = () => {};
    halt();
    const finale = level >= LEVEL_COUNT;
    const line = finale
      ? 'Hooray! You finished every job! You learned all 100 words! Great reading!'
      : `Hooray! You finished Job ${level}! Great reading!`;
    partyFanfare(finale);
    speak(line);
    announce(line);
    const burst = () => {
      confetti(420, 220, finale ? 56 : 40);
      confetti(860, 180, finale ? 48 : 32);
      firework(360, 260);
      firework(900, 240);
      if (finale) firework(640, 180);
    };
    burst();
    [700, 1500, 2300, 3200, 4100].forEach((ms) => later(burst, ms));
    if (finale) later(burst, 5000);
    const overlay = document.createElement('div');
    overlay.className = `victory party${finale ? ' finale' : ''}`;
    overlay.dataset.party = '1';
    overlay.innerHTML = `
      <div class="party-machine cheer">${machineIcon(machine)}</div>
      <div class="party-badge">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <polygon points="60,6 74,42 112,46 84,72 92,110 60,90 28,110 36,72 8,46 46,42" fill="#FFD23A" stroke="#2A3340" stroke-width="6" stroke-linejoin="round"/>
          <circle cx="60" cy="62" r="16" fill="#fff" stroke="#2A3340" stroke-width="4"/>
        </svg>
        <b>${finale ? '100 words!' : `Job ${level}`}</b>
      </div>
      <p class="party-line">${finale ? 'You learned them all!' : 'Great reading!'}</p>
      <button class="party-next" type="button" data-go="next">${finale ? 'See the town' : 'Next job'} <span class="party-arrow" aria-hidden="true">➜</span></button>
    `;
    root.querySelector('.play-screen').appendChild(overlay);
    later(() => overlay.querySelector('.party-next')?.classList.add('show'), finale ? 6000 : 4800);
    overlay.querySelector('[data-go="next"]').onclick = () => {
      pop();
      go(finale ? '/town' : `/play/${level + 1}`);
    };
  };

  const round = () => {
    if (celebrating) return;
    holding = false;
    const halt = machineStop;
    machineStop = () => {};
    halt();
    busy = false;
    const challenge = makeChallenge(level, avoid, getStat);
    current = challenge.target;
    avoid = current;
    bannerWord.textContent = current;
    bannerWord.style.fontSize = current.length >= 6 ? '58px' : '76px';
    banner.setAttribute('aria-label', `Hear ${current}`);
    showSentence(current);
    drawPips();
    field.innerHTML = '';
    const showCoach = !introduced;
    if (showCoach) {
      introduced = true;
      markTip(machine);
    }
    const api = {
      level,
      session,
      challenge,
      setBusy(value) { busy = value; },
      isBusy: () => busy,
      sayWord(word) {
        if (holding || celebrating) return;
        poke();
        speakPrompt(word, 'word');
      },
      succeed(word) {
        if (holding) return { strength: 0, justMastered: false, frozen: false, passedNow: false };
        holding = true;
        clearTimeout(idle);
        const before = isLevelPassed(level);
        const result = recordCorrect(word);
        chime();
        confetti(640, 220, result.justMastered ? 36 : 14);
        announce(`Yes. ${word}`);
        speak(encouragement());
        drawPips();
        return { ...result, passedNow: !before && isLevelPassed(level) };
      },
      fail() {
        if (holding || celebrating) return;
        recordMiss(current);
        drawPips();
        banner.classList.add('hinting');
        setTimeout(() => banner.classList.remove('hinting'), 500);
        announce(sayWord(current, 'retry'));
        poke();
      },
      next: () => round(),
      victory: () => showVictory(),
    };
    machineStop = renderMachine(machine, field, api);
    const begin = () => {
      if (!alive) return;
      if (showCoach) speak(hint, { then: () => { if (alive) sayNext(current); } });
      else sayNext(current);
    };
    if (showCoach) {
      const coach = document.createElement('div');
      coach.className = 'coach';
      coach.dataset.gesture = gesture;
      coach.innerHTML = handSvg();
      field.appendChild(coach);
      field.addEventListener('pointerdown', () => coach.remove(), { once: true });
    }
    whenVoicesReady().then(begin);
    poke();
  };

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/map'); };
  root.querySelector('[data-act="hear"]').onclick = () => {
    if (holding || celebrating) return;
    poke();
    speak(hint, { then: () => { if (alive && !holding) replayLesson(current); } });
  };
  root.querySelector('[data-act="word"]').onclick = () => {
    if (holding || celebrating) return;
    poke();
    replayLesson(current);
  };
  root.addEventListener('pointerdown', poke);
  round();

  return () => {
    alive = false;
    celebrating = true;
    clearTimeout(idle);
    clearTimeout(leadTimer);
    partyTimers.forEach((id) => clearTimeout(id));
    machineStop();
    hush();
  };
}
