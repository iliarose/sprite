import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { FRY } from '../src/words.js';

const outDir = process.env.SHOTS || '/tmp/wordworks-shots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({
  viewport: { width: 1180, height: 820 },
  deviceScaleFactor: 1,
  hasTouch: true,
  isMobile: true,
  userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});

const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
});

const shot = (name) => page.screenshot({ path: `${outDir}/${name}.png` });

async function drag(from, to) {
  const start = await from.boundingBox();
  const end = await to.boundingBox();
  if (!start || !end) throw new Error('missing box');
  const sx = start.x + start.width / 2;
  const sy = start.y + start.height / 2;
  const ex = end.x + end.width / 2;
  const ey = end.y + end.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(ex, ey, { steps: 18 });
  await page.mouse.up();
}

await page.goto('http://127.0.0.1:8741/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForSelector('[data-screen="title"]');
await shot('title');

await page.getByRole('button', { name: 'Play' }).click({ force: true });
await page.waitForSelector('[data-screen="map"]');
await shot('map');
const level2 = page.locator('.node[data-level="2"]');
if (!(await level2.getAttribute('class')).includes('locked')) throw new Error('level 2 should start locked');
await level2.click({ force: true });
if (!page.url().includes('#/map')) throw new Error('locked level navigated away');
await page.locator('.node[data-level="1"]').click({ force: true });
await page.waitForSelector('[data-screen="play"][data-machine="crane"]');
await page.locator('.field').click({ position: { x: 760, y: 40 }, force: true });
await page.waitForTimeout(250);
await shot('build-crane');

const target = (await page.locator('.banner-word').innerText()).trim();
const before = await page.locator(`.pip[data-word="${target}"]`).getAttribute('data-p');
const card = page.locator(`.choice[data-word="${target}"]`);
const building = page.locator('[data-drop]');
await drag(card, building);
await page.waitForTimeout(1200);
const afterText = (await page.locator('.banner-word').innerText()).trim();
const after = await page.locator(`.pip[data-word="${target}"]`).getAttribute('data-p');
if (afterText === target && after === before) throw new Error(`crane drop did not register for ${target}`);

const saveAfterPlay = await page.evaluate(() => localStorage.getItem('wordworks.v1'));
await page.reload({ waitUntil: 'networkidle' });
const saveAfterReload = await page.evaluate(() => localStorage.getItem('wordworks.v1'));
if (!saveAfterReload || saveAfterReload !== saveAfterPlay) throw new Error('progress did not persist');

await page.goto('http://127.0.0.1:8741/#/map', { waitUntil: 'networkidle' });
const hatch = page.locator('.parent-hatch');
const box = await hatch.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.waitForTimeout(900);
await page.mouse.up();
await page.waitForSelector('#settings');
await page.locator('.start-level[data-level="3"]').click();
await page.locator('[data-done]').click();
await page.locator('.node[data-level="3"]').click({ force: true });
await page.waitForSelector('[data-machine="ball"]');
await page.locator('.field').click({ position: { x: 200, y: 40 }, force: true });
await page.waitForTimeout(200);
await shot('destroy-ball');

const smash = (await page.locator('.banner-word').innerText()).trim();
const ball = page.locator('.ball');
const block = page.locator(`.smash-block[data-word="${smash}"]`);
const ballBox = await ball.boundingBox();
await page.mouse.move(ballBox.x + ballBox.width / 2, ballBox.y + ballBox.height / 2);
await page.mouse.down();
await page.mouse.move(ballBox.x + ballBox.width / 2, ballBox.y - 80, { steps: 8 });
const blockBox = await block.boundingBox();
await page.mouse.move(blockBox.x + blockBox.width / 2, blockBox.y + blockBox.height / 2, { steps: 16 });
await page.mouse.up();
await page.waitForTimeout(1000);
const smashed = (await page.locator('.banner-word').innerText()).trim();
const blockGone = await page.locator(`.smash-block[data-word="${smash}"]`).count();
if (smashed === smash && blockGone > 0) throw new Error(`wrecking ball did not smash ${smash}`);

await page.evaluate((words) => {
  const passed = {};
  for (let level = 1; level <= 6; level += 1) passed[level] = true;
  const stats = {};
  for (const word of words.slice(0, 24)) {
    stats[word] = { strength: 100, ok: 3, miss: 0, last: 'ok', review: 0, frozen: true };
  }
  stats.but = { strength: 40, ok: 1, miss: 1, last: 'miss', review: 0, frozen: false };
  localStorage.setItem('wordworks.v1', JSON.stringify({
    v: 1, sound: true, voice: true, parentStart: 1, passed, tips: { map: true, town: true, progress: true }, words: stats,
  }));
}, FRY);
await page.reload({ waitUntil: 'networkidle' });
await page.goto('http://127.0.0.1:8741/#/town', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot('town');
const built = await page.locator('.plot.on').count();
if (built < 6) throw new Error(`town should show passed buildings, saw ${built}`);

await page.goto('http://127.0.0.1:8741/#/progress', { waitUntil: 'networkidle' });
const seen = new Set();
for (let level = 1; level <= 10; level += 1) {
  await page.locator(`.level-tab[data-level="${level}"]`).click();
  const words = await page.locator('.ws-word').allInnerTexts();
  for (const word of words) seen.add(word.trim());
}
await page.locator('.level-tab[data-level="1"]').click({ force: true });
await shot('progress');
if (seen.size !== 100) throw new Error(`progress showed ${seen.size} words`);
for (const word of FRY) {
  if (!seen.has(word)) throw new Error(`missing word ${word}`);
}

await page.evaluate(() => {
  const raw = JSON.parse(localStorage.getItem('wordworks.v1'));
  raw.parentStart = 10;
  raw.tips.crane = true;
  raw.tips.truck = true;
  raw.tips.ball = true;
  raw.tips.mixer = true;
  raw.tips.dozer = true;
  raw.tips.digger = true;
  raw.tips.dynamite = true;
  localStorage.setItem('wordworks.v1', JSON.stringify(raw));
});
await page.reload({ waitUntil: 'networkidle' });
for (const level of [2, 4, 5, 6, 7]) {
  await page.goto(`http://127.0.0.1:8741/#/play/${level}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-screen="play"] .choice');
  const machine = await page.locator('[data-screen="play"]').getAttribute('data-machine');
  const choices = await page.locator('.choice').count();
  if (choices < 3) throw new Error(`level ${level} ${machine} has ${choices} choices`);
  await shot(`machine-${level}-${machine}`);
}
await page.goto('http://127.0.0.1:8741/#/play/7', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.dblock');
const boomWord = (await page.locator('.banner-word').innerText()).trim();
await page.locator(`.dblock[data-word="${boomWord}"]`).click({ force: true });
await page.locator('[data-plunger]').click({ force: true });
await page.waitForTimeout(1100);
const afterBoom = (await page.locator('.banner-word').innerText()).trim();
if (afterBoom === boomWord && await page.locator(`.dblock[data-word="${boomWord}"]`).count()) {
  throw new Error(`dynamite did not clear ${boomWord}`);
}

await page.setViewportSize({ width: 820, height: 1180 });
await page.waitForTimeout(200);
const turnOn = await page.locator('#turn.show').count();
if (!turnOn) throw new Error('portrait hint missing');
await page.setViewportSize({ width: 1180, height: 820 });

if (errors.length) throw new Error(errors.join('\n'));
console.log('tablet ok', { target, smash, built, words: seen.size });
await browser.close();
