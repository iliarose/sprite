import { pickWeighted, shuffle } from './util.js';

/** Edward Fry's Instant Words, first 100. */
export const FRY = [
  'the', 'of', 'and', 'a', 'to', 'in', 'is', 'you', 'that', 'it',
  'he', 'was', 'for', 'on', 'are', 'as', 'with', 'his', 'they', 'I',
  'at', 'be', 'this', 'have', 'from', 'or', 'one', 'had', 'by', 'words',
  'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said',
  'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their', 'if',
  'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so',
  'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look',
  'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could', 'people',
  'my', 'than', 'first', 'water', 'been', 'called', 'who', 'oil', 'sit', 'now',
  'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part',
];

export const LEVEL_COUNT = 20;
export const WORDS_PER_LEVEL = 5;
export const MASTERED_AT = 80;

const MACHINE_ROTATION = ['crane', 'truck', 'ball', 'mixer', 'dozer', 'digger', 'dynamite'];
const REWARD_CYCLE = ['cottage', 'bakery', 'swings', 'school', 'firehouse', 'pond', 'library', 'bridge', 'clock', 'castle'];

export const MACHINES = {
  crane: { kind: 'build', gesture: 'right', hint: 'Drag the matching word to the building.' },
  truck: { kind: 'build', gesture: 'up', hint: 'Drive the truck to the matching word.' },
  ball: { kind: 'destroy', gesture: 'arc', hint: 'Pull the ball onto the matching word.' },
  mixer: { kind: 'build', gesture: 'right', hint: 'Pour the cement on the matching word.' },
  dozer: { kind: 'destroy', gesture: 'up', hint: 'Drive the bulldozer into the matching word.' },
  digger: { kind: 'build', gesture: 'right', hint: 'Dig up the matching word.' },
  dynamite: { kind: 'destroy', gesture: 'tap', hint: 'Tap the matching word. Then tap the handle.' },
};

export const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, index) => ({
  machine: MACHINE_ROTATION[index % MACHINE_ROTATION.length],
  reward: REWARD_CYCLE[index % REWARD_CYCLE.length],
}));

export const REWARD_LINE = {
  cottage: 'You built a little house!',
  bakery: 'You built the bakery!',
  swings: 'You built the playground!',
  school: 'You built the school!',
  firehouse: 'You built the fire station!',
  pond: 'You built the pond!',
  library: 'You built the library!',
  bridge: 'You built the bridge!',
  clock: 'You built the clock tower!',
  castle: 'You built the castle!',
};

export function levelWords(level) {
  const start = (level - 1) * WORDS_PER_LEVEL;
  return FRY.slice(start, start + WORDS_PER_LEVEL);
}

export function levelOf(word) {
  const index = FRY.indexOf(word);
  return index < 0 ? 0 : Math.floor(index / WORDS_PER_LEVEL) + 1;
}

export function levelPlan(level) {
  return LEVELS[level - 1];
}

export function choiceCount(level) {
  return level <= 12 ? 3 : 4;
}

export function wordWeight(stat = {}, avoid = false) {
  const strength = stat.strength || 0;
  const gap = Math.max(0, MASTERED_AT - strength);
  let weight = 0.35 + gap / 4;
  if (stat.last === 'miss') weight += 14;
  if (stat.review) weight += stat.review * 3;
  if (avoid) weight *= 0.22;
  return weight;
}

function similarity(a, b) {
  let score = 1;
  if (a[0] === b[0]) score += 4;
  if (Math.abs(a.length - b.length) <= 1) score += 2;
  if (a.slice(0, 2) === b.slice(0, 2)) score += 3;
  return score;
}

export function makeChallenge(level, avoid, getStat = () => ({})) {
  const words = levelWords(level);
  const target = pickWeighted(words, words.map((word) => wordWeight(getStat(word), word === avoid)));
  const want = choiceCount(level) - 1;
  const avail = words.filter((word) => word !== target);
  const distractors = [];
  while (distractors.length < want && avail.length) {
    const pick = pickWeighted(avail, avail.map((word) => similarity(target, word)));
    distractors.push(pick);
    avail.splice(avail.indexOf(pick), 1);
  }
  return { target, options: shuffle([target, ...distractors]) };
}
