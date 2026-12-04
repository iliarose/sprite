import { wait } from '../util.js';

export function centerOf(el) {
  return {
    x: parseFloat(el.style.left) + el.offsetWidth / 2,
    y: parseFloat(el.style.top) + el.offsetHeight / 2,
  };
}

export async function celebrate(api, result, live) {
  await wait(720);
  if (!live()) return;
  if (result.passedNow) api.victory();
  else api.next();
}
