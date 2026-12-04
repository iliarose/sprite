export function localOf(origin, clientX, clientY) {
  const box = origin.getBoundingClientRect();
  const sx = origin.offsetWidth / box.width;
  const sy = origin.offsetHeight / box.height;
  return {
    x: (clientX - box.left) * sx,
    y: (clientY - box.top) * sy,
  };
}

export function rectIn(el, origin) {
  const o = origin.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const sx = origin.offsetWidth / o.width;
  const sy = origin.offsetHeight / o.height;
  return {
    x: (r.left - o.left) * sx,
    y: (r.top - o.top) * sy,
    w: r.width * sx,
    h: r.height * sy,
  };
}

export function stageRect(el) {
  return rectIn(el, document.getElementById('stage'));
}

export function hitTest(field, zones, x, y, slop = 36) {
  let best = null;
  let bestD = Infinity;
  for (const zone of zones) {
    const r = rectIn(zone, field);
    if (x < r.x - slop || x > r.x + r.w + slop || y < r.y - slop || y > r.y + r.h + slop) continue;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const d = (cx - x) ** 2 + (cy - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = zone;
    }
  }
  return best;
}

export function bindDrag(el, field, handlers) {
  let pid = null;
  let grab = null;
  let moved = false;
  let origin = null;

  const down = (event) => {
    if (pid !== null) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pid = event.pointerId;
    moved = false;
    el.setPointerCapture?.(pid);
    const p = localOf(field, event.clientX, event.clientY);
    const r = rectIn(el, field);
    grab = { x: p.x - r.x, y: p.y - r.y };
    origin = { x: r.x, y: r.y };
    el.classList.add('grabbed');
    handlers.start?.({ ...p, event });
  };

  const move = (event) => {
    if (event.pointerId !== pid) return;
    const p = localOf(field, event.clientX, event.clientY);
    if (Math.hypot(p.x - (origin.x + grab.x), p.y - (origin.y + grab.y)) > 14) moved = true;
    const left = p.x - grab.x;
    const top = p.y - grab.y;
    if (handlers.move) {
      const keep = handlers.move({ ...p, moved, left, top, event });
      if (keep !== false) {
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
      }
    } else {
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    }
  };

  const up = (event) => {
    if (event.pointerId !== pid) return;
    const p = localOf(field, event.clientX, event.clientY);
    pid = null;
    el.classList.remove('grabbed');
    handlers.end?.({ ...p, moved, origin, event });
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}

export function bindLongPress(el, ms, onLong, onTap) {
  let timer = 0;
  let holding = false;

  const clear = () => {
    clearTimeout(timer);
    timer = 0;
    el.classList.remove('holding');
  };

  const down = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    holding = true;
    el.classList.add('holding');
    timer = setTimeout(() => {
      timer = 0;
      holding = false;
      el.classList.remove('holding');
      if (navigator.vibrate) navigator.vibrate(12);
      onLong();
    }, ms);
  };

  const up = () => {
    if (!holding) return;
    const pending = timer;
    clear();
    holding = false;
    if (pending) onTap?.();
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', () => { clear(); holding = false; });
  el.addEventListener('pointerleave', () => {
    if (timer) {
      clear();
      holding = false;
    }
  });

  return () => {
    clear();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointerup', up);
  };
}

export function springHome(el, origin) {
  el.classList.add('spring');
  el.style.left = `${origin.x}px`;
  el.style.top = `${origin.y}px`;
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      el.classList.remove('spring');
      resolve();
    };
    el.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 480);
  });
}

export function wobble(el) {
  if (!el) return;
  el.classList.remove('wobble');
  void el.offsetWidth;
  el.classList.add('wobble');
}
