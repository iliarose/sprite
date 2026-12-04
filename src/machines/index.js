import { render as ball } from './ball.js';
import { render as crane } from './crane.js';
import { render as digger } from './digger.js';
import { render as dozer } from './dozer.js';
import { render as dynamite } from './dynamite.js';
import { render as mixer } from './mixer.js';
import { render as truck } from './truck.js';

const renders = { crane, truck, ball, mixer, dozer, digger, dynamite };

export function renderMachine(id, field, api) {
  const render = renders[id];
  if (!render) return () => {};
  return render(field, api) || (() => {});
}
