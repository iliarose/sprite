import { migrateSave } from '../src/store.js';
import { FRY, LEVELS, LEVEL_COUNT, choiceCount, levelWords, makeChallenge, wordWeight } from '../src/words.js';

const unique = new Set(FRY);
if (FRY.length !== 100) throw new Error(`expected 100 words, got ${FRY.length}`);
if (unique.size !== 100) throw new Error('duplicate sight words');
if (LEVELS.length !== LEVEL_COUNT) throw new Error(`expected ${LEVEL_COUNT} levels`);
for (let level = 1; level <= LEVEL_COUNT; level += 1) {
  if (levelWords(level).length !== 5) throw new Error(`level ${level} is not 5 words`);
  const choices = choiceCount(level);
  if (level <= 12 && choices !== 3) throw new Error(`level ${level} should offer 3`);
  if (level > 12 && choices !== 4) throw new Error(`level ${level} should offer 4`);
}
if (levelWords(1)[0] !== 'the' || levelWords(20).at(-1) !== 'part') throw new Error('word order changed');
if (LEVELS[0].machine !== 'crane' || LEVELS[6].machine !== 'dynamite' || LEVELS[19].machine !== 'digger') {
  throw new Error('machine rotation drifted');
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

const later = makeChallenge(13, 'some', () => ({ strength: 0 }));
if (later.options.length !== 4) throw new Error('levels 13-20 should offer 4 choices');
const early = makeChallenge(12, 'two', () => ({ strength: 0 }));
if (early.options.length !== 3) throw new Error('level 12 should offer 3 choices');

const passedFirst = migrateSave({ v: 1, parentStart: 1, passed: { 1: true } });
if (passedFirst.parentStart !== 3 || !passedFirst.passed[1] || !passedFirst.passed[2] || passedFirst.passed[3]) {
  throw new Error(`old job 1 should land on new job 3 ${JSON.stringify(passedFirst)}`);
}
const onFourth = migrateSave({ v: 1, parentStart: 4, passed: {} });
if (onFourth.parentStart !== 7) throw new Error(`starting old job 4 should land on 7, got ${onFourth.parentStart}`);
const allOld = migrateSave({ v: 1, parentStart: 1, passed: { 10: true, 9: true, 8: true, 7: true, 6: true, 5: true, 4: true, 3: true, 2: true, 1: true } });
if (!allOld.passed[20] || allOld.parentStart !== 20) throw new Error('finishing old job 10 should finish the new path');
const untouched = migrateSave({ v: 1, parentStart: 1, passed: {} });
if (untouched.parentStart !== 1 || untouched.passed[1]) throw new Error('a new player should stay on job 1');
const already = migrateSave({ layout: 20, parentStart: 4, passed: { 1: true } });
if (already.parentStart !== 4) throw new Error('new saves must not be remapped');

console.log('logic ok', { weakRate: hits / trials, missed, fresh, mastered });
