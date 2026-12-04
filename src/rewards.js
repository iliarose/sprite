const INK = '#2A3340';
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const REWARDS = {
  cottage: {
    w: 160, h: 150,
    body: `
      <polygon points="10,62 80,18 150,62" fill="#E25B4A" ${S}/>
      <rect x="28" y="60" width="104" height="74" rx="6" fill="#F7C6D0" ${S}/>
      <rect x="96" y="28" width="16" height="28" fill="#F4EDE2" ${S}/>
      <circle cx="104" cy="22" r="6" fill="#fff" opacity=".85"><animate attributeName="cy" values="22;8" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="2.4s" repeatCount="indefinite"/></circle>
      <rect x="42" y="78" width="24" height="22" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="96" y="78" width="24" height="22" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="68" y="96" width="26" height="38" rx="4" fill="#C4843C" ${S}/>
      <circle cx="88" cy="116" r="2" fill="#FFD23A"/>
    `,
  },
  bakery: {
    w: 160, h: 150,
    body: `
      <rect x="22" y="58" width="116" height="78" rx="6" fill="#FFE08A" ${S}/>
      <path d="M18 62 q16 -22 28 0 q16 -22 28 0 q16 -22 28 0 q16 -22 28 0" fill="#FF5A4F" ${S}/>
      <rect x="40" y="78" width="80" height="28" rx="4" fill="#BEE7FF" ${S}/>
      <circle cx="80" cy="48" r="16" fill="#fff" ${S}/>
      <path d="M80 36 q8 10 0 16 q-8 -6 0 -16" fill="#FF8AA0" stroke="${INK}" stroke-width="2"/>
      <rect x="68" y="100" width="24" height="36" rx="4" fill="#C4843C" ${S}/>
    `,
  },
  swings: {
    w: 180, h: 150,
    body: `
      <polygon points="18,120 40,28 62,120" fill="none" stroke="${INK}" stroke-width="4"/>
      <polygon points="118,120 140,28 162,120" fill="none" stroke="${INK}" stroke-width="4"/>
      <line x1="40" y1="36" x2="140" y2="36" stroke="${INK}" stroke-width="4"/>
      <line x1="70" y1="36" x2="62" y2="78" stroke="${INK}" stroke-width="3"/>
      <line x1="90" y1="36" x2="98" y2="78" stroke="${INK}" stroke-width="3"/>
      <rect x="52" y="76" width="56" height="10" rx="4" fill="#FF5A4F" ${S}/>
      <rect x="20" y="118" width="140" height="12" rx="4" fill="#7BC96A" ${S}/>
    `,
  },
  school: {
    w: 160, h: 160,
    body: `
      <rect x="48" y="8" width="64" height="36" rx="4" fill="#F4EDE2" ${S}/>
      <path d="M70 28 h20" stroke="${INK}" stroke-width="3"/>
      <circle cx="80" cy="22" r="3" fill="#FFD23A"/>
      <rect x="18" y="44" width="124" height="100" rx="4" fill="#E25B4A" ${S}/>
      <rect x="36" y="64" width="28" height="24" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="96" y="64" width="28" height="24" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="36" y="100" width="28" height="24" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="96" y="100" width="28" height="24" rx="3" fill="#BEE7FF" ${S}/>
      <rect x="66" y="104" width="28" height="40" rx="4" fill="#FFF8EA" ${S}/>
    `,
  },
  firehouse: {
    w: 160, h: 160,
    body: `
      <rect x="70" y="6" width="22" height="40" fill="#FF5A4F" ${S}/>
      <polygon points="66,6 81,-2 96,6" fill="#FFD23A" ${S}/>
      <rect x="16" y="46" width="128" height="98" rx="4" fill="#FF5A4F" ${S}/>
      <rect x="28" y="78" width="70" height="66" rx="4" fill="#5C6B7A" ${S}/>
      <rect x="108" y="64" width="24" height="22" rx="3" fill="#BEE7FF" ${S}/>
      <circle cx="48" cy="128" r="8" fill="#2A3340"/>
      <circle cx="78" cy="128" r="8" fill="#2A3340"/>
      <rect x="40" y="96" width="46" height="16" rx="3" fill="#FFD23A" ${S}/>
    `,
  },
  pond: {
    w: 180, h: 140,
    body: `
      <ellipse cx="90" cy="88" rx="78" ry="36" fill="#3EC2E8" ${S}/>
      <ellipse cx="70" cy="82" rx="22" ry="8" fill="#fff" opacity=".35"/>
      <path d="M90 70 q6 -28 0 -40" fill="none" stroke="#7FD0FF" stroke-width="4" stroke-linecap="round">
        <animate attributeName="d" values="M90 78 q8 -20 0 -36;M90 78 q-8 -20 0 -36;M90 78 q8 -20 0 -36" dur="1.6s" repeatCount="indefinite"/>
      </path>
      <ellipse cx="130" cy="96" rx="16" ry="8" fill="#FFD23A" ${S}/>
      <circle cx="142" cy="94" r="6" fill="#FFD23A" ${S}/>
      <path d="M24 70 q8 -16 0 -8 q8 -16 0 -8" fill="none" stroke="#3FA52A" stroke-width="3"/>
      <path d="M40 74 q8 -16 0 -8" fill="none" stroke="#3FA52A" stroke-width="3"/>
    `,
  },
  library: {
    w: 160, h: 160,
    body: `
      <polygon points="10,58 80,22 150,58" fill="#F4EDE2" ${S}/>
      <rect x="20" y="58" width="120" height="86" fill="#FFF8EA" ${S}/>
      <rect x="34" y="70" width="14" height="74" fill="#E7D3B0" ${S}/>
      <rect x="58" y="70" width="14" height="74" fill="#E7D3B0" ${S}/>
      <rect x="88" y="70" width="14" height="74" fill="#E7D3B0" ${S}/>
      <rect x="112" y="70" width="14" height="74" fill="#E7D3B0" ${S}/>
      <rect x="66" y="96" width="28" height="48" rx="3" fill="#C4843C" ${S}/>
      <rect x="48" y="36" width="64" height="18" rx="3" fill="#7C6BFF" ${S}/>
      <path d="M58 45 h44" stroke="#fff" stroke-width="3"/>
    `,
  },
  bridge: {
    w: 360, h: 110,
    body: `
      <path d="M10 70 Q90 10 180 70 Q270 10 350 70" fill="none" stroke="#C4843C" stroke-width="16" stroke-linecap="round"/>
      <path d="M10 70 Q90 10 180 70 Q270 10 350 70" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M20 78 h320" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M40 78 v18 M180 78 v22 M320 78 v18" stroke="${INK}" stroke-width="4"/>
      <rect x="16" y="84" width="328" height="10" rx="3" fill="#E7B56A" ${S}/>
    `,
  },
  clock: {
    w: 120, h: 210,
    body: `
      <polygon points="30,28 60,4 90,28" fill="#E25B4A" ${S}/>
      <rect x="40" y="26" width="40" height="18" fill="#F4EDE2" ${S}/>
      <rect x="28" y="44" width="64" height="150" rx="4" fill="#FFF8EA" ${S}/>
      <circle cx="60" cy="92" r="22" fill="#BEE7FF" ${S}/>
      <path d="M60 92 V78 M60 92 L72 98" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <rect x="44" y="128" width="32" height="40" rx="3" fill="#C4843C" ${S}/>
      <rect x="18" y="188" width="84" height="14" rx="3" fill="#E7D3B0" ${S}/>
    `,
  },
  castle: {
    w: 200, h: 190,
    body: `
      <rect x="16" y="70" width="40" height="100" fill="#F4EDE2" ${S}/>
      <rect x="80" y="40" width="40" height="130" fill="#FFF8EA" ${S}/>
      <rect x="144" y="70" width="40" height="100" fill="#F4EDE2" ${S}/>
      <path d="M16 70 h10 v-16 h8 v16 h8 v-16 h8 v16" fill="#E25B4A" ${S}/>
      <path d="M80 40 h10 v-16 h8 v16 h8 v-16 h8 v16" fill="#E25B4A" ${S}/>
      <path d="M144 70 h10 v-16 h8 v16 h8 v-16 h8 v16" fill="#E25B4A" ${S}/>
      <rect x="86" y="120" width="28" height="50" rx="8" fill="#5C6B7A" ${S}/>
      <rect x="28" y="96" width="16" height="16" fill="#BEE7FF" ${S}/>
      <rect x="156" y="96" width="16" height="16" fill="#BEE7FF" ${S}/>
      <polygon points="92,8 100,22 108,8" fill="#FFD23A" ${S}>
        <animateTransform attributeName="transform" type="rotate" values="-6 100 22;6 100 22;-6 100 22" dur="1.8s" repeatCount="indefinite"/>
      </polygon>
    `,
  },
};

export const PLOTS = [
  { id: 'cottage', level: 1, x: 28, bottom: 168, w: 138, z: 2 },
  { id: 'bakery', level: 2, x: 176, bottom: 168, w: 136, z: 2 },
  { id: 'swings', level: 3, x: 330, bottom: 158, w: 168, z: 2 },
  { id: 'school', level: 4, x: 520, bottom: 168, w: 142, z: 2 },
  { id: 'firehouse', level: 5, x: 678, bottom: 168, w: 140, z: 2 },
  { id: 'pond', level: 6, x: 830, bottom: 150, w: 168, z: 2 },
  { id: 'library', level: 7, x: 1010, bottom: 160, w: 140, z: 2 },
  { id: 'clock', level: 9, x: 470, bottom: 300, w: 96, z: 1 },
  { id: 'castle', level: 10, x: 580, bottom: 292, w: 180, z: 1 },
  { id: 'bridge', level: 8, x: 180, bottom: 64, w: 520, z: 4 },
];

export function rewardSvg(id, displayW) {
  const spec = REWARDS[id];
  if (!spec) return '';
  const h = Math.round(displayW * (spec.h / spec.w));
  return `<svg class="reward-svg" viewBox="0 0 ${spec.w} ${spec.h}" width="${displayW}" height="${h}" aria-hidden="true">${spec.body}</svg>`;
}

export function pegSvg(w = 120) {
  const h = Math.round(w * 0.7);
  return `<svg viewBox="0 0 120 84" width="${w}" height="${h}" aria-hidden="true">
    <rect x="18" y="58" width="84" height="16" rx="6" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6" opacity=".55"/>
    <rect x="54" y="28" width="12" height="34" rx="3" fill="#E7B56A" stroke="${INK}" stroke-width="3"/>
  </svg>`;
}
