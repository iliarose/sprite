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

/** One short construction sentence for each Fry word. The target word appears once. */
export const SENTENCES = {
  the: 'Look at the big yellow crane.',
  of: 'The wheel of the truck is round.',
  and: 'The crane and the truck work.',
  a: 'I see a big yellow crane.',
  to: 'We go to the job site.',
  in: 'The tools sit in the truck.',
  is: 'The crane is very tall.',
  you: 'We see you drive the truck.',
  that: 'Lift that heavy yellow brick.',
  it: 'Drive it to the job site.',
  he: 'Watch as he drives the truck.',
  was: 'The hole was full of dirt.',
  for: 'This brick is for the house.',
  on: 'The hat is on his head.',
  are: 'The workers are very kind.',
  as: 'Work as a happy team.',
  with: 'Mix the cement with sand.',
  his: 'Look at his bright blue truck.',
  they: 'Watch as they build the bridge.',
  I: 'I like the tall crane.',
  at: 'Look at the busy site.',
  be: 'Please be safe near the hole.',
  this: 'Pour this smooth wet cement.',
  have: 'We have a new dump truck.',
  from: 'The sand comes from the pile.',
  or: 'Use the crane or the truck.',
  one: 'We need one more brick.',
  had: 'We had fun at the site.',
  by: 'Stand by the yellow truck.',
  words: 'Read the words on the sign.',
  but: 'The hole is deep but safe.',
  not: 'The truck is not too loud.',
  what: 'See what the crane can lift.',
  all: 'The bricks all fit well now.',
  were: 'The workers were very happy.',
  we: 'Come and we build the school.',
  when: 'Wave when the truck comes.',
  your: 'Put your hard hat on now.',
  can: 'The crane can lift the beam.',
  said: 'The builder said good job.',
  there: 'The bridge is over there now.',
  use: 'Please use the yellow shovel.',
  an: 'We need an excavator today.',
  each: 'Place each brick with care.',
  which: 'Pick which truck we drive.',
  she: 'Wave as she drives the mixer.',
  do: 'We do a happy little dance.',
  how: 'See how tall the crane is.',
  their: 'We like their bright new house.',
  if: 'Smile if the wall looks good.',
  will: 'The wall will look great.',
  up: 'The crane lifts up the beam.',
  other: 'The other truck is red.',
  about: 'We talk about the new school.',
  out: 'The sand pours out now.',
  many: 'We need many strong bricks.',
  then: 'Dig the hole then pour.',
  them: 'Stack them on the truck.',
  these: 'Stack these strong new bricks.',
  so: 'The bridge is so strong.',
  some: 'Bring some sand to the mixer.',
  her: 'Look at her bright pink mixer.',
  would: 'I would like a blue hat.',
  make: 'We make a tall tower.',
  like: 'I like the yellow crane.',
  him: 'Wave to him on the crane.',
  into: 'Pour sand into the mixer.',
  time: 'It is time to build.',
  has: 'The truck has big wheels.',
  look: 'Come look at the busy crane.',
  two: 'We need two strong trucks.',
  more: 'We need more yellow bricks.',
  write: 'Please write the building plan.',
  go: 'The trucks go past the school.',
  see: 'I see a big crane.',
  number: 'The number on the truck is one.',
  no: 'Leave no mud on the floor.',
  way: 'This way to the bridge.',
  could: 'We could build a school.',
  people: 'The people smile at the crane.',
  my: 'I wash my muddy truck.',
  than: 'The crane is taller than the house.',
  first: 'The first brick goes here.',
  water: 'Pour water into the pond.',
  been: 'We have been building all day.',
  called: 'The site is called Sunny Hill.',
  who: 'See who drives the truck.',
  oil: 'The oil keeps the wheels smooth.',
  sit: 'We sit and watch the crane.',
  now: 'The wall looks great now.',
  find: 'Help find the yellow brick.',
  long: 'The bridge is long and strong.',
  down: 'The load comes down slowly.',
  day: 'It is a fine work day.',
  did: 'We did a great job.',
  get: 'Please get the yellow bricks.',
  come: 'Please come see the bridge.',
  made: 'We made a little house.',
  may: 'You may drive the truck.',
  part: 'This part of the wall is done.',
};

export function sentenceFor(word) {
  return SENTENCES[word] || '';
}

export function sentenceParts(word) {
  const sentence = sentenceFor(word);
  const match = sentence.match(new RegExp(`\\b${word}\\b`));
  if (!match) return [{ text: sentence, hit: false }];
  const at = match.index;
  return [
    { text: sentence.slice(0, at), hit: false },
    { text: match[0], hit: true },
    { text: sentence.slice(at + match[0].length), hit: false },
  ].filter((part) => part.text);
}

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
