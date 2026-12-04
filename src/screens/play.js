import { handSvg, icons } from '../art.js';
import { confetti } from '../fx.js';
import { renderMachine } from '../machines/index.js';
import { go } from '../nav.js';
import { rewardSvg } from '../rewards.js';
import { chime, fanfare, pop } from '../sfx.js';
import { hush, speak } from '../speech.js';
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

  const sayWord = (word) => {
    banner.classList.add('speaking');
    speak(word, { rate: 0.68, pitch: 1.12, then: () => banner.classList.remove('speaking') });
    setTimeout(() => banner.classList.remove('speaking'), 1500);
  };

  const poke = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (!celebrating && !busy) sayWord(current);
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
    const line = `${REWARD_LINE[plan.reward]} ${level < 10 ? 'The next job is open!' : 'You built the whole town!'}`;
    speak(line, { rate: 0.92 });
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
        poke();
        speak(word, { rate: 0.68, pitch: 1.12 });
      },
      succeed(word) {
        const before = isLevelPassed(level);
        const result = recordCorrect(word);
        chime();
        confetti(640, 220, result.justMastered ? 36 : 14);
        announce(`Yes. ${word}`);
        drawPips();
        return { ...result, passedNow: !before && isLevelPassed(level) };
      },
      fail() {
        recordMiss(current);
        announce(`Find ${current}`);
        drawPips();
        banner.classList.add('hinting');
        setTimeout(() => banner.classList.remove('hinting'), 500);
        sayWord(current);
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
      speak(hint, { rate: 0.92, then: () => sayWord(current) });
    } else {
      sayWord(current);
    }
    poke();
  };

  root.querySelector('[data-act="back"]').onclick = () => { pop(); go('/map'); };
  root.querySelector('[data-act="hear"]').onclick = () => {
    poke();
    speak(hint, { rate: 0.92, then: () => sayWord(current) });
  };
  root.querySelector('[data-act="word"]').onclick = () => { poke(); sayWord(current); };
  root.addEventListener('pointerdown', poke);
  round();

  return () => {
    celebrating = true;
    clearTimeout(idle);
    machineStop();
    hush();
  };
}
