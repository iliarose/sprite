import { speechRate, voiceOn, voiceURI } from './store.js';

let token = 0;
let warmed = false;
const watchers = new Set();
const cursor = { praise: 0, retry: 0, find: 0, cheer: 0 };

const PRAISE = ['Great job!', 'Wonderful!', 'Yes!'];
const RETRY = ['Try again, you can do it!', 'You can do it!', 'Try again!'];
const FIND = ['Find the word', 'Can you find the word'];

/** Isolated sight words that engines otherwise read as letter names or the wrong vowel. */
const WORD_SAY = {
  a: 'uh',
  the: 'thuh',
  to: 'tuh',
  of: 'uv',
  I: 'I',
};

function cycle(list, key) {
  const value = list[cursor[key] % list.length];
  cursor[key] += 1;
  return value;
}

export function spokenForm(word) {
  return WORD_SAY[word] || word;
}

export function encouragement() {
  return cycle(PRAISE, 'cheer');
}

export function buildPrompt(word, mood = 'word') {
  const said = spokenForm(word);
  if (mood === 'praise') return `${cycle(PRAISE, 'praise')} ${said}.`;
  if (mood === 'retry') return `${cycle(RETRY, 'retry')} ${said}.`;
  if (mood === 'find') return `${cycle(FIND, 'find')} ${said}.`;
  return `, ${said}.`;
}

function isGoogleVoice(voice) {
  return /^google/i.test(String(voice?.name || '').trim());
}

function googleSort(a, b) {
  const group = (voice) => {
    const lang = String(voice.lang || '').toLowerCase();
    if (lang.startsWith('en-us')) return 0;
    if (lang.startsWith('en')) return 1;
    return 2;
  };
  const diff = group(a) - group(b);
  return diff || a.name.localeCompare(b.name);
}

/** Only the device default and Google voices are offered. English Google voices come first. */
export function voiceMenu(voices, savedURI = '') {
  const all = voices || [];
  const google = all.filter(isGoogleVoice).sort(googleSort);
  const deviceDefault = all.find((voice) => voice.default) || null;
  const items = [];
  if (deviceDefault) items.push({ key: 'default', label: 'Default', voice: deviceDefault });
  for (const voice of google) {
    const key = voice.voiceURI || voice.name;
    if (!key || key === 'default') continue;
    items.push({ key, label: voice.name, voice });
  }
  const saved = String(savedURI || '');
  const known = items.find((item) => item.key === saved);
  if (known) return { items, selected: known.key };
  const googleEnglish = google.find((voice) => /^en/i.test(voice.lang || ''));
  if (googleEnglish) return { items, selected: googleEnglish.voiceURI || googleEnglish.name };
  if (deviceDefault) return { items, selected: 'default' };
  return { items, selected: '' };
}

export function chooseVoice(voices, savedURI = '') {
  const menu = voiceMenu(voices, savedURI);
  return menu.items.find((item) => item.key === menu.selected)?.voice || null;
}

function synth() {
  return typeof window === 'undefined' ? null : window.speechSynthesis;
}

let emitting = false;
function emitVoices() {
  if (emitting) return;
  emitting = true;
  try {
    for (const fn of watchers) fn();
  } finally {
    emitting = false;
  }
}

export function onVoices(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

export function readingVoices() {
  const engine = synth();
  return voiceMenu(engine ? engine.getVoices() : [], voiceURI());
}

export function warmVoices() {
  const engine = synth();
  if (!engine || warmed) return;
  warmed = true;
  const load = () => emitVoices();
  load();
  engine.addEventListener?.('voiceschanged', load);
  setTimeout(load, 400);
  document.addEventListener?.('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      try { engine.resume(); } catch { /* iOS leaves the engine paused after locking */ }
    }
  });
}

/** Call from a pointer or click handler so iOS will allow later speech. */
export function primeSpeech() {
  const engine = synth();
  if (!engine) return;
  try {
    engine.getVoices();
    if (engine.paused) engine.resume();
  } catch { /* no speech engine */ }
}

function tune(kind) {
  const speed = speechRate();
  if (kind === 'word') {
    return {
      rate: Math.max(0.62, Math.min(1.12, 0.84 * speed)),
      pitch: 1.04,
    };
  }
  return {
    rate: Math.max(0.72, Math.min(1.2, 0.96 * speed)),
    pitch: 1.02,
  };
}

function activeVoice(override) {
  if (override) return override;
  const engine = synth();
  if (!engine) return null;
  return chooseVoice(engine.getVoices(), voiceURI());
}

export function speak(text, opts = {}) {
  const my = ++token;
  const then = opts.then;
  const engine = synth();
  if (!text || !engine || (!opts.force && !voiceOn())) {
    then?.();
    return;
  }
  const kind = opts.kind || 'line';
  const { rate, pitch } = tune(kind);
  const voice = activeVoice(opts.voice);
  let settled = false;
  const settle = () => {
    if (settled || my !== token) return;
    settled = true;
    then?.();
  };
  const make = () => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = opts.rate ?? rate;
    utter.pitch = opts.pitch ?? pitch;
    utter.lang = voice?.lang || 'en-US';
    if (voice) {
      try { utter.voice = voice; } catch { /* some engines reject a voice object */ }
    }
    utter.onend = () => settle();
    utter.onerror = (event) => {
      if (event?.error === 'interrupted' || event?.error === 'canceled') return;
      settle();
    };
    return utter;
  };
  const kick = (utter) => {
    try {
      if (engine.paused) engine.resume();
      utter.onstart = () => { utter.__started = true; };
      engine.speak(utter);
    } catch {
      settle();
    }
  };

  // Cancel first so iOS does not pile utterances up and then skip them.
  // A speak() in the same turn as cancel() is dropped, so retry once.
  // When nothing is queued, speak synchronously so the call still counts
  // as the user gesture iOS requires.
  const queued = !!(engine.speaking || engine.pending);
  if (queued) {
    try { engine.cancel(); } catch { /* already quiet */ }
  }
  const first = make();
  kick(first);
  if (queued) {
    setTimeout(() => {
      if (my !== token || first.__started || settled) return;
      kick(make());
    }, 60);
  }
}

export function speakPrompt(word, mood = 'word', opts = {}) {
  const text = buildPrompt(word, mood);
  speak(text, { ...opts, kind: mood === 'word' ? 'word' : 'line' });
  return text;
}

export function hush() {
  token += 1;
  try {
    synth()?.cancel();
  } catch {
    /* already quiet */
  }
}
