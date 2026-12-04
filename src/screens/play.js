import { handSvg, icons } from '../art.js';
import { confetti } from '../fx.js';
import { renderMachine } from '../machines/index.js';
import { go } from '../nav.js';
import { rewardSvg } from '../rewards.js';
import { chime, fanfare, pop } from '../sfx.js';
import { encouragement, hush, speak, speakPrompt } from '../speech.js';
import {
  getStat,
  isLevelPassed,
  markTip,
  masteryPct,
  recordCorrect,
  recordMiss,
  seenTip,
} from '../store.js';
import { MACHINES, REWARD_LINE, levelPlan, levelWords, makeChallenge } from '../words.js';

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

  root.innerHTML = `
    <section class="screen play-screen" data-screen="play" data-machine="${machine}">
      <div class="ground"></div>
      <header class="hud">
        <button class="icon-btn" type="button" data-act="back" aria-label="Back">${icons.back}</button>
        <button class="icon-btn blue" type="button" data-act="hear" aria-label="Hear the instructions">${icons.sound}</button>
        <div class="pips"></div>
        <button class="banner" type="button" data-act="word" aria-label="Hear the word">
          <span class="banner-word"></span>
        </button>
      </header>
      <div class="field"></div>
      <div class="sr" aria-live="polite"></div>
    </section>
  `;

  const field = root.querySelector('.field');
  const pips = root.querySelector('.pips');
  const banner = root.querySelector('.banner');
  const bannerWord = root.querySelector('.banner-word');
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

  const sayNext = (word) => {
    clearTimeout(leadTimer);
    banner.classList.add('speaking');
    speak('Your next word is...', {
      then: () => {
        if (!alive) return;
        leadTimer = setTimeout(() => {
          if (!alive) return;
          speakPrompt(word, 'word', { then: () => banner.classList.remove('speaking') });
        }, 450);
      },
    });
  };

  const poke = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (!celebrating && !busy && !holding) sayWord(current, 'word');
    }, 11000);
  };

  const showVictory = () => {
    if (celebrating) return;
    celebrating = true;
    clearTimeout(idle);
    const halt = machineStop;
    machineStop = () => {};
    halt();
    fanfare();
    confetti(420, 280, 70);
    const line = `${encouragement()} ${REWARD_LINE[plan.reward]} ${level < 10 ? 'The next job is open!' : 'You built the whole town!'}`;
    speak(line);
    announce(line);
    const overlay = document.createElement('div');
    overlay.className = 'victory';
    overlay.innerHTML = `
      <div class="victory-card">
        <div class="victory-art">${rewardSvg(plan.reward, 220)}</div>
        <div class="victory-actions">
          <button class="icon-btn blue" type="button" data-go="map" aria-label="Jobs">${icons.path}</button>
          <button class="icon-btn green" type="button" data-go="town" aria-label="Town">${icons.town}</button>
          ${level < 10 ? `<button class="icon-btn next-btn" type="button" data-go="next" aria-label="Next job">${icons.play}</button>` : ''}
        </div>
      </div>
    `;
    root.querySelector('.play-screen').appendChild(overlay);
    overlay.querySelector('[data-go="map"]').onclick = () => { pop(); go('/map'); };
    overlay.querySelector('[data-go="town"]').onclick = () => { pop(); go('/town'); };
    const next = overlay.querySelector('[data-go="next"]');
    if (next) next.onclick = () => { pop(); go(`/play/${level + 1}`); };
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
    if (showCoach) {
      const coach = document.createElement('div');
      coach.className = 'coach';
      coach.dataset.gesture = gesture;
      coach.innerHTML = handSvg();
      field.appendChild(coach);
      field.addEventListener('pointerdown', () => coach.remove(), { once: true });
      speak(hint, { then: () => { if (alive) sayNext(current); } });
    } else {
      sayNext(current);
    }
    poke();
  };

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/map'); };
  root.querySelector('[data-act="hear"]').onclick = () => {
    if (holding || celebrating) return;
    poke();
    speak(hint, { then: () => { if (alive && !holding) sayWord(current, 'word'); } });
  };
  root.querySelector('[data-act="word"]').onclick = () => {
    if (holding || celebrating) return;
    poke();
    sayWord(current, 'word');
  };
  root.addEventListener('pointerdown', poke);
  round();

  return () => {
    alive = false;
    celebrating = true;
    clearTimeout(idle);
    clearTimeout(leadTimer);
    machineStop();
    hush();
  };
}
