import { FRY, LEVEL_COUNT, MASTERED_AT, levelOf, levelWords } from './words.js';

const KEY = 'wordworks.v1';

function blank() {
  return {
    v: 1,
    layout: 20,
    sound: true,
    voice: true,
    voiceURI: 'google-uk-male',
    speechPace: 'steady',
    parentStart: 1,
    passed: {},
    tips: {},
    words: {},
  };
}

/** Old 10-word jobs: a passed job N continues at new job 2N+1. */
export function migrateSave(saved) {
  if (!saved) return saved;
  const voice = normalizeVoiceChoice(saved.voiceURI);
  const withVoice = voice === saved.voiceURI ? saved : { ...saved, voiceURI: voice, _migrated: true };
  if (withVoice.layout === 20) return withVoice;
  const parent = Math.max(1, Math.min(10, saved.parentStart || 1));
  const oldPassed = saved.passed || {};
  let highestPassed = 0;
  for (let job = 1; job <= 10; job += 1) {
    if (oldPassed[job] || job < parent) highestPassed = job;
  }
  const land = highestPassed * 2 + 1;
  const passed = {};
  for (let level = 1; level < land && level <= LEVEL_COUNT; level += 1) passed[level] = true;
  if (land > LEVEL_COUNT) passed[LEVEL_COUNT] = true;
  return {
    ...saved,
    layout: 20,
    parentStart: Math.max(1, Math.min(LEVEL_COUNT, land > LEVEL_COUNT ? LEVEL_COUNT : land)),
    passed,
    voiceURI: normalizeVoiceChoice(saved.voiceURI),
    _migrated: true,
  };
}

function normalizeVoiceChoice(uri) {
  if (!uri || uri === 'auto') return 'google-uk-male';
  return uri;
}

function sealMastered(next) {
  for (let level = 1; level <= LEVEL_COUNT; level += 1) {
    const ready = levelWords(level).every((word) => {
      const stat = next.words[word];
      return stat && (stat.frozen || stat.strength >= MASTERED_AT);
    });
    if (ready) next.passed[level] = true;
  }
}

function emptyStat() {
  return { strength: 0, ok: 0, miss: 0, last: '', review: 0, frozen: false };
}

let state = load();
if (state._migrated) {
  delete state._migrated;
  save();
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const saved = JSON.parse(raw);
    if (!saved || saved.v !== 1) return blank();
    const migrated = migrateSave(saved);
    const next = {
      ...blank(),
      ...migrated,
      layout: 20,
      passed: migrated.passed || {},
      tips: migrated.tips || {},
      words: migrated.words || {},
    };
    sealMastered(next);
    return next;
  } catch {
    return blank();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode or a full disk — the session still plays */
  }
}

function ensure(word) {
  if (!state.words[word]) state.words[word] = emptyStat();
  return state.words[word];
}

export function getStat(word) {
  return state.words[word] || emptyStat();
}

export function soundOn() {
  return state.sound !== false;
}

export function voiceOn() {
  return state.voice !== false;
}

export function setSound(on) {
  state.sound = !!on;
  save();
}

export function setVoice(on) {
  state.voice = !!on;
  save();
}

export function voiceURI() {
  return state.voiceURI || '';
}

export function setVoiceURI(uri) {
  state.voiceURI = String(uri || '');
  save();
}

export function speechPace() {
  if (state.speechPace === 'slow' || state.speechPace === 'bright') return state.speechPace;
  return 'steady';
}

export function setSpeechPace(pace) {
  state.speechPace = pace === 'slow' || pace === 'bright' ? pace : 'steady';
  save();
}

export function speechRate() {
  if (speechPace() === 'slow') return 0.86;
  if (speechPace() === 'bright') return 1.12;
  return 1;
}

export function parentStart() {
  return state.parentStart || 1;
}

export function setParentStart(level) {
  state.parentStart = Math.max(1, Math.min(LEVEL_COUNT, level | 0));
  save();
}

export function seenTip(id) {
  return !!state.tips[id];
}

export function markTip(id) {
  if (state.tips[id]) return;
  state.tips[id] = true;
  save();
}

export function isLevelPassed(level) {
  return !!state.passed[level] || level < (state.parentStart || 1);
}

export function isLevelUnlocked(level) {
  if (level < 1 || level > LEVEL_COUNT) return false;
  if (level === 1) return true;
  if (level <= (state.parentStart || 1)) return true;
  return isLevelPassed(level - 1);
}

export function currentLevel() {
  for (let level = 1; level <= LEVEL_COUNT; level++) {
    if (!isLevelPassed(level)) return level;
  }
  return LEVEL_COUNT;
}

export function allGenuine() {
  for (let level = 1; level <= LEVEL_COUNT; level++) {
    if (!state.passed[level]) return false;
  }
  return true;
}

export function masteryPct(word) {
  const stat = getStat(word);
  if (stat.frozen || stat.strength >= MASTERED_AT) return 100;
  return Math.max(0, Math.min(100, Math.round((stat.strength / MASTERED_AT) * 100)));
}

export function learnedCount() {
  return FRY.filter((word) => {
    const stat = getStat(word);
    return stat.frozen || stat.strength >= MASTERED_AT;
  }).length;
}

function markLevelIfReady(word) {
  const level = levelOf(word);
  if (!level) return;
  const ready = levelWords(level).every((item) => {
    const stat = getStat(item);
    return stat.frozen || stat.strength >= MASTERED_AT;
  });
  if (ready) state.passed[level] = true;
}

export function recordCorrect(word) {
  const stat = ensure(word);
  const before = stat.frozen;
  stat.ok += 1;
  stat.last = 'ok';
  if (stat.frozen) {
    stat.review = 0;
  } else {
    stat.strength = Math.min(100, stat.strength + 40);
    if (stat.strength >= MASTERED_AT) stat.frozen = true;
  }
  markLevelIfReady(word);
  save();
  return {
    strength: stat.strength,
    justMastered: !before && stat.frozen,
    frozen: stat.frozen,
  };
}

export function recordMiss(word) {
  const stat = ensure(word);
  stat.miss += 1;
  stat.last = 'miss';
  if (stat.frozen) stat.review = Math.min(6, (stat.review || 0) + 1);
  else stat.strength = Math.max(0, stat.strength - 20);
  save();
}

export function resetProgress() {
  const sound = state.sound;
  const voice = state.voice;
  const savedVoice = state.voiceURI;
  const savedPace = state.speechPace;
  state = blank();
  state.sound = sound;
  state.voice = voice;
  state.voiceURI = savedVoice || 'google-uk-male';
  state.speechPace = savedPace === 'slow' || savedPace === 'bright' ? savedPace : 'steady';
  save();
}
