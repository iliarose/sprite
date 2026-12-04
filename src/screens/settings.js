import { icons } from '../art.js';
import { go } from '../nav.js';
import { engineStop, pop } from '../sfx.js';
import { hush, speak } from '../speech.js';
import {
  parentStart,
  resetProgress,
  setParentStart,
  setSound,
  setVoice,
  soundOn,
  voiceOn,
} from '../store.js';

let close = () => {};

export function closeSettings() {
  close();
}

export function openSettings() {
  closeSettings();
  const host = document.getElementById('world');
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div id="settings" role="dialog" aria-label="Grown-up settings"></div>`;
  host.appendChild(el);
  const panel = el.querySelector('#settings');
  let confirmReset = false;

  const draw = () => {
    const start = parentStart();
    panel.innerHTML = `
      <div class="settings-head">
        <span class="settings-hat">${icons.hat}</span>
        <h2>Grown-ups</h2>
      </div>
      <div class="settings-row">
        <button class="toggle ${soundOn() ? 'on' : ''}" type="button" data-toggle="sound" aria-pressed="${soundOn()}" aria-label="Sound effects">
          ${soundOn() ? icons.sound : icons.soundOff}
          <span>Effects</span>
        </button>
        <button class="toggle ${voiceOn() ? 'on' : ''}" type="button" data-toggle="voice" aria-pressed="${voiceOn()}" aria-label="Spoken words">
          ${voiceOn() ? icons.voice : icons.voiceOff}
          <span>Voice</span>
        </button>
      </div>
      <p class="settings-label">Starting job</p>
      <div class="start-grid">
        ${Array.from({ length: 10 }, (_, i) => {
          const level = i + 1;
          return `<button class="start-level ${level === start ? 'on' : ''}" type="button" data-level="${level}" aria-label="Start at job ${level}">${level}</button>`;
        }).join('')}
      </div>
      <p class="settings-note">Earlier jobs are marked done so the next one can open.</p>
      ${confirmReset ? `
        <p class="settings-label">Erase saved words?</p>
        <div class="settings-row">
          <button class="icon-btn green" type="button" data-yes aria-label="Yes, erase">${icons.check}</button>
          <button class="icon-btn red" type="button" data-no aria-label="No">${icons.x}</button>
        </div>
      ` : `
        <div class="settings-row">
          <button class="icon-btn red" type="button" data-reset aria-label="Reset progress">${icons.trash}</button>
          <button class="icon-btn" type="button" data-done aria-label="Done">${icons.check}</button>
        </div>
      `}
    `;
    panel.querySelector('[data-toggle="sound"]')?.addEventListener('click', () => {
      setSound(!soundOn());
      if (!soundOn()) engineStop();
      pop();
      draw();
    });
    panel.querySelector('[data-toggle="voice"]')?.addEventListener('click', () => {
      setVoice(!voiceOn());
      if (!voiceOn()) hush();
      pop();
      draw();
    });
    for (const button of panel.querySelectorAll('.start-level')) {
      button.addEventListener('click', () => {
        setParentStart(Number(button.dataset.level));
        pop();
        speak(`Starting at job ${button.dataset.level}.`, { rate: 0.95 });
        draw();
      });
    }
    panel.querySelector('[data-reset]')?.addEventListener('click', () => {
      confirmReset = true;
      pop();
      draw();
    });
    panel.querySelector('[data-no]')?.addEventListener('click', () => {
      confirmReset = false;
      pop();
      draw();
    });
    panel.querySelector('[data-yes]')?.addEventListener('click', () => {
      resetProgress();
      pop();
      closeSettings();
      go('/');
    });
    panel.querySelector('[data-done]')?.addEventListener('click', () => {
      pop();
      closeSettings();
    });
  };

  draw();
  close = () => {
    el.remove();
    close = () => {};
  };
}
