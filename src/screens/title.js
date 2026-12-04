import { icons, machineIcon } from '../art.js';
import { go } from '../nav.js';
import { openSettings } from './settings.js';
import { bindLongPress } from '../input.js';
import { pop, thud } from '../sfx.js';

const PARADE = ['crane', 'truck', 'mixer', 'dozer', 'ball'];

export function mountTitle(root) {
  root.innerHTML = `
    <section class="screen title-screen" data-screen="title">
      <div class="ground"></div>
      <div class="logo" role="img" aria-label="Word Works">
        <span aria-hidden="true">WORD</span>
        <span aria-hidden="true">WORKS</span>
      </div>
      <div class="play-ring" aria-hidden="true"></div>
      <button class="play-btn" type="button" aria-label="Play">${icons.play}</button>
      <div class="parade">
        ${PARADE.map((id) => `<button class="parade-machine" type="button" data-honk="${id}" aria-label="${id}">${machineIcon(id)}</button>`).join('')}
      </div>
      <button class="icon-btn parent-hatch" type="button" aria-label="Grown-up settings. Press and hold.">${icons.hat}</button>
      <div class="title-tools">
        <button class="icon-btn green" type="button" data-go="town" aria-label="Town">${icons.town}</button>
        <button class="icon-btn blue" type="button" data-go="progress" aria-label="Words">${icons.list}</button>
      </div>
    </section>
  `;

  root.querySelector('.play-btn').onclick = () => { pop(); go('/map'); };
  root.querySelector('[data-go="town"]').onclick = () => { pop(); go('/town'); };
  root.querySelector('[data-go="progress"]').onclick = () => { pop(); go('/progress'); };
  for (const machine of root.querySelectorAll('.parade-machine')) {
    machine.onclick = () => {
      thud();
      machine.classList.remove('hop');
      void machine.offsetWidth;
      machine.classList.add('hop');
    };
  }
  const stopHold = bindLongPress(root.querySelector('.parent-hatch'), 750, openSettings, () => {
    const hatch = root.querySelector('.parent-hatch');
    hatch.classList.remove('hop');
    void hatch.offsetWidth;
    hatch.classList.add('hop');
  });
  return stopHold;
}
