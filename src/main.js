import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-700.css';
import './style.css';
import { initFx } from './fx.js';
import { startRouter } from './router.js';
import { unlockAudio } from './sfx.js';
import { primeSpeech, warmVoices } from './speech.js';

const app = document.querySelector('#app');
app.innerHTML = `
  <div id="turn">
    <div class="turn-card">
      <svg viewBox="0 0 220 160" width="280" height="200" aria-hidden="true">
        <rect x="54" y="36" width="112" height="82" rx="14" fill="#fff" stroke="#2A3340" stroke-width="6" transform="rotate(-18 110 77)"/>
        <path d="M156 34 a46 46 0 0 1 28 58" fill="none" stroke="#FF8A2A" stroke-width="8" stroke-linecap="round"/>
        <polygon points="176,96 204,78 186,66" fill="#FF8A2A"/>
      </svg>
      <p>Turn sideways</p>
    </div>
  </div>
  <div id="viewport">
    <div id="stage">
      <div id="world">
        <svg class="sun" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="26" fill="#FFD24A" stroke="#2A3340" stroke-width="4"/>
          <g stroke="#2A3340" stroke-width="4" stroke-linecap="round">
            <path d="M50 8 v12 M50 80 v12 M8 50 h12 M80 50 h12 M22 22 l8 8 M70 70 l8 8 M78 22 l-8 8 M30 70 l-8 8"/>
          </g>
          <circle cx="41" cy="48" r="3.5" fill="#2A3340"/>
          <circle cx="59" cy="48" r="3.5" fill="#2A3340"/>
          <path d="M40 60 q10 10 20 0" fill="none" stroke="#2A3340" stroke-width="3" stroke-linecap="round"/>
        </svg>
        <div class="cloud c1"></div>
        <div class="cloud c2"></div>
        <div class="cloud c3"></div>
        <div id="screen"></div>
        <canvas id="fx"></canvas>
      </div>
    </div>
  </div>
`;

function fit() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  document.getElementById('turn').classList.toggle('show', vh > vw * 1.08);
  const scale = Math.min(vw / 1280, vh / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}

window.addEventListener('resize', fit);
window.addEventListener('orientationchange', fit);
fit();
initFx();
warmVoices();

document.addEventListener('pointerdown', () => {
  unlockAudio();
  primeSpeech();
}, { capture: true });
document.addEventListener('touchmove', (event) => {
  if (event.cancelable) event.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', (event) => event.preventDefault());
document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('wheel', (event) => {
  if (event.ctrlKey) event.preventDefault();
}, { passive: false });

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

startRouter();
