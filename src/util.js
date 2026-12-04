export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickWeighted(items, weights) {
  let total = 0;
  for (const w of weights) total += w;
  if (total <= 0) return items[items.length - 1];
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

export function fontPx(word, base) {
  if (word.length >= 6) return Math.round(base * 0.72);
  if (word.length >= 5) return Math.round(base * 0.86);
  return base;
}
