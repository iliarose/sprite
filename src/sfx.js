import { soundOn } from './store.js';

let ac = null;
let master = null;
let noiseBuffer = null;
let engine = null;

function context() {
  if (!ac) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ac = new Ctx();
    master = ac.createGain();
    master.gain.value = 0.85;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

export function unlockAudio() {
  context();
}

function noise() {
  if (!context()) return null;
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 0.8);
  noiseBuffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

function can() {
  return !!(context() && soundOn() && master);
}

function tone({ freq, to, dur = 0.15, type = 'sine', gain = 0.08, delay = 0 }) {
  if (!can()) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function burst(dur, gain, freq) {
  if (!can()) return;
  const src = ac.createBufferSource();
  src.buffer = noise();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  const t = ac.currentTime;
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start(t);
  src.stop(t + dur);
}

export function pop() {
  tone({ freq: 520, to: 760, dur: 0.09, type: 'sine', gain: 0.07 });
}

export function tick() {
  tone({ freq: 880, dur: 0.05, type: 'square', gain: 0.03 });
}

export function chime() {
  tone({ freq: 523, dur: 0.13, type: 'triangle', gain: 0.08 });
  tone({ freq: 659, dur: 0.16, type: 'triangle', gain: 0.07, delay: 0.08 });
  tone({ freq: 784, dur: 0.22, type: 'triangle', gain: 0.07, delay: 0.16 });
}

export function fanfare() {
  [523, 659, 784, 1046, 784, 1046].forEach((freq, i) => {
    tone({ freq, dur: 0.18, type: 'triangle', gain: 0.08, delay: i * 0.11 });
  });
}

export function partyFanfare(big = false) {
  const notes = [392, 523, 659, 784, 1046, 784, 1046, 1318];
  if (big) notes.push(1046, 1318, 1568, 1318, 1568);
  notes.forEach((freq, i) => {
    tone({ freq, dur: 0.24, type: 'triangle', gain: 0.09, delay: i * 0.13 });
    tone({ freq: freq / 2, dur: 0.24, type: 'sine', gain: 0.035, delay: i * 0.13 });
  });
}

export function boop() {
  tone({ freq: 392, to: 311, dur: 0.16, type: 'sine', gain: 0.06 });
}

export function thud() {
  tone({ freq: 180, to: 60, dur: 0.18, type: 'sine', gain: 0.12 });
  burst(0.12, 0.08, 500);
}

export function crash() {
  tone({ freq: 220, to: 50, dur: 0.28, type: 'sine', gain: 0.16 });
  burst(0.28, 0.2, 900);
}

export function boom() {
  if (!can()) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(34, t + 0.48);
  amp.gain.setValueAtTime(0.3, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t);
  osc.stop(t + 0.56);
  burst(0.4, 0.24, 380);
  tone({ freq: 90, to: 40, dur: 0.4, type: 'triangle', gain: 0.12, delay: 0.02 });
}

export function pour() {
  burst(0.55, 0.08, 700);
  tone({ freq: 240, to: 140, dur: 0.4, type: 'sine', gain: 0.03 });
}

export function dig() {
  burst(0.22, 0.12, 420);
  tone({ freq: 140, to: 70, dur: 0.16, type: 'triangle', gain: 0.06 });
}

export function fizzle() {
  burst(0.18, 0.05, 1800);
  tone({ freq: 700, to: 200, dur: 0.2, type: 'sine', gain: 0.04 });
}

export function engineStart() {
  if (!can() || engine) return;
  const osc = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const amp = ac.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = 52;
  filter.type = 'lowpass';
  filter.frequency.value = 220;
  amp.gain.value = 0.03;
  osc.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  osc.start();
  engine = { osc, amp };
}

export function engineRev(amount) {
  if (!engine || !ac) return;
  const speed = Math.max(0, Math.min(1, amount));
  engine.osc.frequency.setTargetAtTime(48 + speed * 80, ac.currentTime, 0.05);
  engine.amp.gain.setTargetAtTime(0.02 + speed * 0.05, ac.currentTime, 0.05);
}

export function engineStop() {
  if (!engine) return;
  const current = engine;
  engine = null;
  try {
    current.amp.gain.setTargetAtTime(0.0001, ac.currentTime, 0.04);
    setTimeout(() => {
      try { current.osc.stop(); } catch { /* already stopped */ }
    }, 140);
  } catch {
    /* context closed */
  }
}
