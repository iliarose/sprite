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

const PREFERRED = [
  [/\bsamantha\b/i, 100],
  [/\bava\b/i, 98],
  [/\ballison\b/i, 96],
  [/\bsusan\b/i, 90],
  [/google us english/i, 94],
  [/\baria\b/i, 92],
  [/\bjenny\b/i, 92],
];

const MALE = /\b(daniel|alex|aaron|fred|tom|david|guy|davis|ryan|george|rishi|nathan|oliver|arthur|andrew|brian|christopher|eric|james|jason|tony|steffan|roger|male)\b/i;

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

export function scoreVoice(voice) {
  const name = voice?.name || '';
  const uri = voice?.voiceURI || '';
  const lang = String(voice?.lang || '').toLowerCase();
  const blob = `${name} ${uri}`;
  if (!lang.startsWith('en')) return -1;
  let score = lang.startsWith('en-us') ? 40 : 12;
  if (/enhanced/i.test(blob)) score += 18;
  if (/premium/i.test(blob)) score += 26;
  if (/natural|neural/i.test(blob)) score += 30;
  if (/compact|eloquence/i.test(blob)) score -= 28;
  if (/novelty|whisper|bad news|bahh|bells|boing|bubbles|zarvox/i.test(blob)) score -= 60;
  if (MALE.test(blob) && !/female/i.test(blob)) score -= 45;
  if (/female|woman/i.test(blob)) score += 16;
  for (const [pattern, bonus] of PREFERRED) {
    if (pattern.test(name)) score += bonus;
  }
  if (voice.localService && /premium|enhanced|natural|samantha|ava|allison/i.test(blob)) score += 6;
  return Math.max(score, 1);
}

export function rankVoices(voices) {
  return (voices || [])
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name));
}

export function chooseVoice(voices, savedURI = '') {
  if (savedURI) {
    const picked = (voices || []).find((voice) => (voice.voiceURI || voice.name) === savedURI);
    if (picked && scoreVoice(picked) >= 0) return picked;
  }
  return rankVoices(voices)[0]?.voice || null;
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

export function englishVoices() {
  const engine = synth();
  if (!engine) return [];
  return rankVoices(engine.getVoices()).map((item) => item.voice);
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
