import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = `<!DOCTYPE html><html><head><style>
  html,body{margin:0;width:512px;height:512px;overflow:hidden}
  svg{display:block}
</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#49B8FF"/>
  <circle cx="390" cy="110" r="36" fill="#FFD24A" stroke="#2A3340" stroke-width="8"/>
  <path d="M70 300 h370 a30 30 0 0 1 0 60 h-370 a30 30 0 0 1 0-60z" fill="#7BC96A" stroke="#2A3340" stroke-width="10"/>
  <path d="M120 300 v-70 a90 70 0 0 1 180 0 v70" fill="#FFD23A" stroke="#2A3340" stroke-width="12"/>
  <rect x="96" y="268" width="250" height="56" rx="16" fill="#FFD23A" stroke="#2A3340" stroke-width="12"/>
  <rect x="150" y="330" width="150" height="70" rx="10" fill="#FFF8EA" stroke="#2A3340" stroke-width="10"/>
  <text x="225" y="380" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-size="48" font-weight="700" fill="#2A3340">the</text>
</svg>
</body></html>`;

const page = resolve(root, 'scripts/icon.html');
writeFileSync(page, html);

function shot(size, name) {
  const out = resolve(root, 'public', name);
  const result = spawnSync('google-chrome', [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--screenshot=${out}`,
    `--window-size=${size},${size}`,
    `file://${page}`,
  ], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(result.stdout, result.stderr);
    throw new Error(`chrome failed for ${name}`);
  }
  console.log('wrote', out);
}

mkdirSync(resolve(root, 'public'), { recursive: true });
shot(512, 'icon-512.png');
shot(512, 'icon-maskable.png');
shot(192, 'icon-192.png');
