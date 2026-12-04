import { FRY, LEVELS, levelWords, makeChallenge, wordWeight } from '../src/words.js';

const unique = new Set(FRY);
if (FRY.length !== 100) throw new Error(`expected 100 words, got ${FRY.length}`);
if (unique.size !== 100) throw new Error('duplicate sight words');
if (LEVELS.length !== 10) throw new Error('expected 10 levels');
for (let level = 1; level <= 10; level += 1) {
  if (levelWords(level).length !== 10) throw new Error(`level ${level} is not 10 words`);
}

const weak = 'the';
let hits = 0;
const trials = 500;
for (let i = 0; i < trials; i += 1) {
  const challenge = makeChallenge(1, null, (word) => (
    word === weak ? { strength: 0, last: 'miss' } : { strength: 100, frozen: true, last: 'ok' }
  ));
  if (challenge.target === weak) hits += 1;
  if (!challenge.options.includes(challenge.target)) throw new Error('target missing from options');
  if (new Set(challenge.options).size !== challenge.options.length) throw new Error('duplicate options');
  if (challenge.options.length !== 3) throw new Error(`level 1 should offer 3 choices, got ${challenge.options.length}`);
}
if (hits < trials * 0.55) throw new Error(`missed word was not preferred (${hits / trials})`);

const missed = wordWeight({ strength: 40, last: 'miss' });
const same = wordWeight({ strength: 40, last: 'ok' });
const fresh = wordWeight({ strength: 0, last: '' });
const mastered = wordWeight({ strength: 100, frozen: true, last: 'ok' });
if (!(missed > fresh && fresh > mastered && missed > same)) {
  throw new Error(`weights out of order ${missed} ${same} ${fresh} ${mastered}`);
}

const later = makeChallenge(8, 'two', () => ({ strength: 0 }));
if (later.options.length !== 4) throw new Error('levels 7-10 should offer 4 choices');

console.log('logic ok', { weakRate: hits / trials, missed, fresh, mastered });
