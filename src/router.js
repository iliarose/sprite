import { setRenderer } from './nav.js';
import { closeSettings } from './screens/settings.js';
import { mountMap } from './screens/map.js';
import { mountPlay } from './screens/play.js';
import { mountProgress } from './screens/progress.js';
import { mountTitle } from './screens/title.js';
import { mountTown } from './screens/town.js';
import { clearFx } from './fx.js';
import { hush } from './speech.js';
import { isLevelUnlocked } from './store.js';

let cleanup = () => {};

function parse(hash) {
  const parts = (hash || '#/').replace(/^#/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'title' };
  if (parts[0] === 'map') return { name: 'map' };
  if (parts[0] === 'town') return { name: 'town' };
  if (parts[0] === 'progress') return { name: 'progress' };
  if (parts[0] === 'play') return { name: 'play', level: Number(parts[1]) || 1 };
  return { name: 'title' };
}

function render() {
  closeSettings();
  cleanup();
  hush();
  clearFx();
  let route = parse(location.hash);
  if (route.name === 'play' && !isLevelUnlocked(route.level)) {
    history.replaceState(null, '', '#/map');
    route = { name: 'map' };
  }
  const screen = document.getElementById('screen');
  screen.innerHTML = '';
  const mount = {
    title: mountTitle,
    map: mountMap,
    town: mountTown,
    progress: mountProgress,
    play: (el) => mountPlay(el, route.level),
  }[route.name] || mountTitle;
  cleanup = mount(screen) || (() => {});
}

export function startRouter() {
  setRenderer(render);
  window.addEventListener('hashchange', render);
  if (!location.hash) location.hash = '#/';
  else render();
}
