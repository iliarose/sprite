import { voiceOn } from './store.js';

let token = 0;
let voice = null;

function chooseVoice(voices) {
  const named = [/child/i, /samantha/i, /karen/i, /google us english/i, /daniel/i, /moira/i];
  for (const pattern of named) {
    const match = voices.find((item) => pattern.test(item.name) && /^en/i.test(item.lang));
    if (match) return match;
  }
  return voices.find((item) => /^en-US/i.test(item.lang))
    || voices.find((item) => /^en/i.test(item.lang))
    || null;
}

export function warmVoices() {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const load = () => {
    voice = chooseVoice(synth.getVoices());
  };
  load();
  synth.addEventListener('voiceschanged', load);
}

export function hush() {
  token += 1;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* already quiet */
  }
}

export function speak(text, opts = {}) {
  const my = ++token;
  const then = opts.then;
  const synth = window.speechSynthesis;
  if (!text || !synth || !voiceOn()) {
    then?.();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = opts.rate ?? 0.78;
  utter.pitch = opts.pitch ?? 1.08;
  utter.lang = 'en-US';
  if (voice) utter.voice = voice;
  utter.onend = () => {
    if (my === token) then?.();
  };
  utter.onerror = () => {
    if (my === token) then?.();
  };
  const start = () => {
    if (my !== token) return;
    try {
      if (synth.paused) synth.resume();
      synth.speak(utter);
    } catch {
      then?.();
    }
  };
  if (synth.speaking) {
    try { synth.cancel(); } catch { /* ignore */ }
    setTimeout(start, 60);
  } else {
    start();
  }
}
