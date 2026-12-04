const INK = '#2A3340';

function ui(body) {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

function mini(body) {
  return `<svg viewBox="0 0 120 90" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

export function face(x, y, s = 1) {
  return `<g class="mug" transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-18" cy="1" rx="13" ry="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <ellipse cx="18" cy="1" rx="13" ry="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <g class="peep">
      <ellipse cx="-18" cy="2" rx="6" ry="7" fill="${INK}"/>
      <ellipse cx="18" cy="2" rx="6" ry="7" fill="${INK}"/>
      <circle cx="-16" cy="0" r="2.2" fill="#fff"/>
      <circle cx="20" cy="0" r="2.2" fill="#fff"/>
    </g>
    <ellipse cx="-28" cy="12" rx="6" ry="3.4" fill="#FF8AA8" opacity=".9"/>
    <ellipse cx="28" cy="12" rx="6" ry="3.4" fill="#FF8AA8" opacity=".9"/>
    <path class="smile" d="M-14 16 q14 14 28 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path class="grin" d="M-16 14 q16 20 32 0 q-16 8 -32 0" fill="#FF6B81" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  </g>`;
}

export const icons = {
  play: ui('<polygon points="22,14 50,32 22,50" fill="#2A3340"/>'),
  back: ui('<path d="M40 14 L18 32 L40 50" fill="none" stroke="#2A3340" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  town: ui(`<polygon points="8,30 32,10 56,30" fill="#FF5A4F" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="16" y="30" width="32" height="24" fill="#FFF8EA" stroke="${INK}" stroke-width="4"/>
    <rect x="28" y="38" width="10" height="16" fill="#E7B56A" stroke="${INK}" stroke-width="3"/>`),
  list: ui(`<rect x="14" y="8" width="36" height="48" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <path d="M22 22 h20 M22 32 h20 M22 42 h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  lock: ui(`<rect x="16" y="28" width="32" height="26" rx="6" fill="#FFD23A" stroke="${INK}" stroke-width="4"/>
    <path d="M22 28 v-6 a10 10 0 0 1 20 0 v6" fill="none" stroke="${INK}" stroke-width="4"/>
    <circle cx="32" cy="41" r="3.5" fill="${INK}"/>`),
  star: ui('<polygon points="32,6 38,24 58,26 43,38 48,56 32,46 16,56 21,38 6,26 26,24" fill="#FFD23A" stroke="#2A3340" stroke-width="3" stroke-linejoin="round"/>'),
  starDim: ui('<polygon points="32,6 38,24 58,26 43,38 48,56 32,46 16,56 21,38 6,26 26,24" fill="#E7E2D6" stroke="#2A3340" stroke-width="3" stroke-linejoin="round"/>'),
  sound: ui(`<polygon points="8,24 20,24 34,12 34,52 20,40 8,40" fill="#2A3340"/>
    <path d="M40 22 q10 10 0 20" fill="none" stroke="#2A3340" stroke-width="4" stroke-linecap="round"/>
    <path d="M46 16 q16 16 0 32" fill="none" stroke="#2A3340" stroke-width="4" stroke-linecap="round"/>`),
  soundOff: ui(`<polygon points="8,24 20,24 34,12 34,52 20,40 8,40" fill="#2A3340"/>
    <path d="M42 22 L56 42 M56 22 L42 42" stroke="#FF5A4F" stroke-width="5" stroke-linecap="round"/>`),
  voice: ui(`<ellipse cx="26" cy="34" rx="14" ry="11" fill="#fff" stroke="#2A3340" stroke-width="4"/>
    <path d="M16 34 q10 12 20 0" fill="#FF8AA0" stroke="#2A3340" stroke-width="3"/>
    <path d="M44 22 q10 12 0 24" fill="none" stroke="#2A3340" stroke-width="4" stroke-linecap="round"/>`),
  voiceOff: ui(`<ellipse cx="24" cy="34" rx="14" ry="11" fill="#fff" stroke="#2A3340" stroke-width="4"/>
    <path d="M14 34 q10 12 20 0" fill="#E7E2D6" stroke="#2A3340" stroke-width="3"/>
    <path d="M42 22 L56 42 M56 22 L42 42" stroke="#FF5A4F" stroke-width="5" stroke-linecap="round"/>`),
  trash: ui(`<path d="M20 20 h24" stroke="#2A3340" stroke-width="4" stroke-linecap="round"/>
    <rect x="22" y="24" width="20" height="28" rx="3" fill="#fff" stroke="#2A3340" stroke-width="4"/>
    <path d="M28 30 v14 M36 30 v14" stroke="#2A3340" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 20 l2-6 h8 l2 6" fill="none" stroke="#2A3340" stroke-width="3"/>`),
  check: ui('<path d="M14 34 L26 46 L50 18" fill="none" stroke="#2A3340" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  x: ui('<path d="M18 18 L46 46 M46 18 L18 46" fill="none" stroke="#2A3340" stroke-width="7" stroke-linecap="round"/>'),
  hat: ui(`<path d="M14 40 a18 16 0 0 1 36 0" fill="#FFD23A" stroke="#2A3340" stroke-width="4"/>
    <rect x="10" y="36" width="44" height="10" rx="4" fill="#FFD23A" stroke="#2A3340" stroke-width="4"/>
    <path d="M24 28 h16" stroke="#E0A000" stroke-width="3" stroke-linecap="round"/>`),
  path: ui(`<path d="M10 46 C24 46 24 18 36 18 C48 18 48 46 58 46" fill="none" stroke="#2A3340" stroke-width="6" stroke-linecap="round"/>
    <circle cx="10" cy="46" r="5" fill="#FFD23A" stroke="#2A3340" stroke-width="3"/>
    <circle cx="56" cy="46" r="5" fill="#8BE06A" stroke="#2A3340" stroke-width="3"/>`),
};

const machines = {
  crane: mini(`
    <rect x="8" y="62" width="58" height="18" rx="9" fill="#2C3A4F" stroke="${INK}" stroke-width="3"/>
    <circle cx="22" cy="71" r="5" fill="#FFE14A" stroke="${INK}" stroke-width="2"/>
    <circle cx="40" cy="71" r="5" fill="#FFE14A" stroke="${INK}" stroke-width="2"/>
    <rect x="14" y="34" width="40" height="32" rx="12" fill="#FF7A59" stroke="${INK}" stroke-width="3"/>
    <rect x="20" y="39" width="28" height="16" rx="6" fill="#E7F7FF" stroke="${INK}" stroke-width="2"/>
    ${face(34, 46, 0.28)}
    <polygon points="50,42 112,14 116,24 58,50" fill="#FFF1C9" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M104 28 h10 v8 h-3 l-2 8 -2-8 h-3 z" fill="#FFE14A" stroke="${INK}" stroke-width="2"/>
  `),
  truck: mini(`
    <rect x="6" y="40" width="42" height="28" rx="12" fill="#2F6BFF" stroke="${INK}" stroke-width="3"/>
    <rect x="12" y="44" width="24" height="14" rx="5" fill="#E7F6FF" stroke="${INK}" stroke-width="2"/>
    ${face(24, 50, 0.26)}
    <path d="M48 34 h52 a8 8 0 0 1 8 8 v16 h-56 z" fill="#FFE14A" stroke="${INK}" stroke-width="3"/>
    <rect x="96" y="34" width="8" height="24" rx="3" fill="#FF9F1C" stroke="${INK}" stroke-width="2"/>
    <circle cx="28" cy="72" r="10" fill="#2A3340"/><circle cx="28" cy="72" r="4" fill="#FFF3C4"/>
    <circle cx="86" cy="72" r="10" fill="#2A3340"/><circle cx="86" cy="72" r="4" fill="#FFF3C4"/>
  `),
  ball: mini(`
    <rect x="16" y="10" width="36" height="18" rx="8" fill="#6C4DFF" stroke="${INK}" stroke-width="3"/>
    <line x1="78" y1="16" x2="70" y2="48" stroke="${INK}" stroke-width="3"/>
    <circle cx="70" cy="64" r="22" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(70, 64, 0.32)}
  `),
  mixer: mini(`
    <rect x="6" y="40" width="36" height="26" rx="10" fill="#2FCB8A" stroke="${INK}" stroke-width="3"/>
    ${face(22, 52, 0.26)}
    <ellipse cx="70" cy="44" rx="26" ry="20" fill="#FF7EB3" stroke="${INK}" stroke-width="3"/>
    <path d="M50 38 q20 8 40 0 M50 50 q20 8 40 0" fill="none" stroke="#fff" stroke-width="3"/>
    <polygon points="92,40 116,56 92,64" fill="#FFF6E8" stroke="${INK}" stroke-width="3"/>
    <circle cx="24" cy="72" r="9" fill="#2A3340"/><circle cx="78" cy="72" r="9" fill="#2A3340"/>
  `),
  dozer: mini(`
    <rect x="18" y="28" width="84" height="22" rx="8" fill="#FFE14A" stroke="${INK}" stroke-width="3"/>
    <path d="M36 46 q24 8 48 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <rect x="28" y="44" width="64" height="24" rx="10" fill="#243E8C" stroke="${INK}" stroke-width="3"/>
    ${face(60, 54, 0.26)}
    <rect x="24" y="66" width="74" height="14" rx="7" fill="#2A3340"/>
  `),
  digger: mini(`
    <rect x="8" y="46" width="44" height="26" rx="10" fill="#A78BFA" stroke="${INK}" stroke-width="3"/>
    ${face(28, 58, 0.26)}
    <rect x="12" y="70" width="42" height="12" rx="6" fill="#2A3340"/>
    <path d="M48 54 L78 28 L90 36 L60 62" fill="none" stroke="#2EC4E6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M82 30 l18 6 -8 16 -14-6 z" fill="#FFF6E8" stroke="${INK}" stroke-width="3"/>
  `),
  dynamite: mini(`
    <rect x="40" y="16" width="40" height="28" rx="10" fill="#E7C49A" stroke="${INK}" stroke-width="3"/>
    ${face(60, 30, 0.22)}
    <rect x="52" y="4" width="16" height="16" rx="5" fill="#FF5A6A" stroke="${INK}" stroke-width="3"/>
    <rect x="16" y="52" width="18" height="28" rx="6" fill="#FF7A8A" stroke="${INK}" stroke-width="3"/>
    <rect x="51" y="52" width="18" height="28" rx="6" fill="#FF7A8A" stroke="${INK}" stroke-width="3"/>
    <rect x="86" y="52" width="18" height="28" rx="6" fill="#FF7A8A" stroke="${INK}" stroke-width="3"/>
  `),
};

export function machineIcon(id) {
  return machines[id] || '';
}

export function handSvg() {
  return `<svg class="hand-svg" viewBox="0 0 64 80" width="78" height="98" aria-hidden="true">
    <rect x="24" y="4" width="18" height="40" rx="9" fill="#FFE0C2" stroke="${INK}" stroke-width="3"/>
    <path d="M18 36 h30 v18 a15 15 0 0 1-30 0 z" fill="#FFE0C2" stroke="${INK}" stroke-width="3"/>
    <path d="M28 18 h8" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".4"/>
  </svg>`;
}
