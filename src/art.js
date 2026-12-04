const INK = '#2A3340';

function ui(body) {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

function mini(body) {
  return `<svg viewBox="0 0 120 90" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

export function face(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-9" cy="0" rx="6.5" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="9" cy="0" rx="6.5" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="-7" cy="1.2" r="2.5" fill="${INK}"/>
    <circle cx="11" cy="1.2" r="2.5" fill="${INK}"/>
    <path d="M-8 9 q8 8 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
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
    <rect x="16" y="64" width="50" height="16" rx="7" fill="#5C6B7A" stroke="${INK}" stroke-width="3"/>
    <circle cx="28" cy="72" r="4" fill="#D5DDE6"/><circle cx="42" cy="72" r="4" fill="#D5DDE6"/><circle cx="56" cy="72" r="4" fill="#D5DDE6"/>
    <rect x="26" y="38" width="34" height="28" rx="6" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(43, 50, 0.48)}
    <polygon points="52,42 112,12 116,20 58,48" fill="#3AA0E8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="110" y1="16" x2="110" y2="52" stroke="${INK}" stroke-width="3"/>
    <path d="M104 52 h12 v6 h-4 l-2 6 -2-6 h-4 z" fill="#FFD23A" stroke="${INK}" stroke-width="2"/>
  `),
  truck: mini(`
    <rect x="8" y="40" width="46" height="26" rx="5" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(28, 52, 0.42)}
    <polygon points="54,28 108,28 108,66 54,66" fill="#7D8B99" stroke="${INK}" stroke-width="3"/>
    <polygon points="62,32 100,32 96,48 66,48" fill="#C5D0DA" stroke="${INK}" stroke-width="2"/>
    <circle cx="28" cy="70" r="10" fill="#2A3340"/><circle cx="28" cy="70" r="4" fill="#D5DDE6"/>
    <circle cx="86" cy="70" r="10" fill="#2A3340"/><circle cx="86" cy="70" r="4" fill="#D5DDE6"/>
  `),
  ball: mini(`
    <rect x="18" y="18" width="28" height="22" rx="5" fill="#3AA0E8" stroke="${INK}" stroke-width="3"/>
    <polygon points="32,22 96,10 96,18 40,30" fill="#3AA0E8" stroke="${INK}" stroke-width="3"/>
    <line x1="92" y1="14" x2="78" y2="48" stroke="${INK}" stroke-width="3"/>
    <circle cx="74" cy="62" r="18" fill="#5C6B7A" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="68" cy="56" rx="6" ry="4" fill="#fff" opacity=".7"/>
  `),
  mixer: mini(`
    <rect x="8" y="40" width="36" height="24" rx="5" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(24, 50, 0.4)}
    <ellipse cx="70" cy="46" rx="26" ry="20" fill="#FF8A2A" stroke="${INK}" stroke-width="3"/>
    <path d="M50 40 q20 8 40 0 M50 52 q20 8 40 0" fill="none" stroke="${INK}" stroke-width="3"/>
    <polygon points="92,42 116,58 92,62" fill="#C8D0D8" stroke="${INK}" stroke-width="3"/>
    <circle cx="24" cy="70" r="9" fill="#2A3340"/><circle cx="78" cy="70" r="9" fill="#2A3340"/>
  `),
  dozer: mini(`
    <rect x="28" y="36" width="62" height="26" rx="6" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(62, 48, 0.42)}
    <rect x="8" y="30" width="22" height="32" rx="4" fill="#D0D6DE" stroke="${INK}" stroke-width="3"/>
    <rect x="30" y="62" width="58" height="14" rx="6" fill="#5C6B7A" stroke="${INK}" stroke-width="3"/>
    <circle cx="44" cy="69" r="4" fill="#D5DDE6"/><circle cx="74" cy="69" r="4" fill="#D5DDE6"/>
  `),
  digger: mini(`
    <rect x="10" y="48" width="40" height="22" rx="6" fill="#FFD23A" stroke="${INK}" stroke-width="3"/>
    ${face(28, 58, 0.4)}
    <rect x="14" y="68" width="36" height="12" rx="5" fill="#5C6B7A" stroke="${INK}" stroke-width="3"/>
    <path d="M48 52 L78 28 L92 36 L62 60" fill="none" stroke="#3AA0E8" stroke-width="6" stroke-linejoin="round"/>
    <path d="M86 32 l16 6 -8 16 -14-6 z" fill="#C8D0D8" stroke="${INK}" stroke-width="3"/>
  `),
  dynamite: mini(`
    <rect x="46" y="18" width="28" height="22" rx="4" fill="#E7D3B0" stroke="${INK}" stroke-width="3"/>
    <rect x="54" y="8" width="12" height="14" rx="2" fill="#FF5A4F" stroke="${INK}" stroke-width="3"/>
    <rect x="18" y="48" width="16" height="28" rx="4" fill="#FF5A4F" stroke="${INK}" stroke-width="3"/>
    <rect x="52" y="48" width="16" height="28" rx="4" fill="#FF5A4F" stroke="${INK}" stroke-width="3"/>
    <rect x="86" y="48" width="16" height="28" rx="4" fill="#FF5A4F" stroke="${INK}" stroke-width="3"/>
    <path d="M26 48 h0 M26 56 h0" stroke="#fff" stroke-width="3"/>
    <rect x="18" y="56" width="16" height="5" fill="#fff" opacity=".8"/>
    <rect x="52" y="56" width="16" height="5" fill="#fff" opacity=".8"/>
    <rect x="86" y="56" width="16" height="5" fill="#fff" opacity=".8"/>
    <path d="M60 40 q-20 8 -28 10" fill="none" stroke="${INK}" stroke-width="2"/>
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
