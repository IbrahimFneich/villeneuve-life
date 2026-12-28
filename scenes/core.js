// Villeneuve Life: the scene registry, the drawing kit and the sound engine shared by every file in scenes/.
// A scene file adds SCENES[name] = { len, rest, init(el, st), frame(p, t, el, st) }.
//   len    scroll length of the pinned scene, in vh
//   rest   the progress drawn once for a viewer who asked for reduced motion
//   init   runs once; el is the .scene element (it holds one empty .stage), st is the scene's own state object
//   frame  runs on every animation frame while the scene is on screen: p is the scroll progress 0→1 through the
//          scene, t is the time in seconds. Scroll moves the camera and every event; time only moves what would
//          move by itself (wind, rain, wings, fire).
// Everything is drawn in code: no stills, no posters.
window.SCENES = {};
const S = window.SCENES;
const TAU = Math.PI * 2;
const c01 = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => c01((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, k) => a + (b - a) * k;
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const SVGNS = 'http://www.w3.org/2000/svg';
// Size a canvas to its box; returns true when the backing store changed.
function fit(cv, mul = 1, useDpr = true) {
  // At most about 2.6 million pixels: a full-screen canvas at twice the density costs far more than it shows.
  const d = useDpr ? Math.max(1, Math.min(2, devicePixelRatio || 1, Math.sqrt(2.6e6 / Math.max(1, cv.clientWidth * cv.clientHeight)))) : 1;
  const w = Math.max(1, Math.round(cv.clientWidth * d * mul));
  const h = Math.max(1, Math.round(cv.clientHeight * d * mul));
  if (cv.width === w && cv.height === h) return false;
  cv.width = w; cv.height = h;
  return true;
}
const setText = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };

// ---------- keyframes ----------
// keyv([[p, a, b…], …], p) interpolates the values between keyframes.
const keyv = (K, p, ease) => {
  let i = 1;
  while (i < K.length - 1 && p > K[i][0]) i++;
  const A = K[i - 1], B = K[i];
  let k = c01((p - A[0]) / (B[0] - A[0]));
  if (ease) k = smooth(k);
  return A.slice(1).map((v, j) => mix(v, B[j + 1], k));
};
// Smooth paths through keyframes (uniform Catmull-Rom), for planes that must not stop at each key.
const spline = (K, p) => {
  const n = K.length;
  if (p <= K[0][0]) return K[0].slice(1);
  if (p >= K[n - 1][0]) return K[n - 1].slice(1);
  let i = 0;
  while (p > K[i + 1][0]) i++;
  const u = (p - K[i][0]) / (K[i + 1][0] - K[i][0]);
  const A = K[Math.max(0, i - 1)], B = K[i], Cc = K[i + 1], D = K[Math.min(n - 1, i + 2)];
  return B.slice(1).map((_, j) => { const p0 = A[j + 1], p1 = B[j + 1], p2 = Cc[j + 1], p3 = D[j + 1]; return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); });
};
const mixc = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
function sprite(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
}

// Smooth value noise in one and two dimensions, 0…1, the same on every run.
const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise1 = (x) => { const i = Math.floor(x); return mix(hash(i), hash(i + 1), smooth(x - i)); };
const noise2 = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
  const at = (a, b) => hash(a * 57 + b * 131);
  return mix(mix(at(ix, iy), at(ix + 1, iy), fx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
};
// True once each time the scroll passes `at` going forwards in small steps: the guard for one-shot sounds,
// so a jump through the menu or a scroll back up does not fire them.
const cross = (st, key, p, at) => {
  const prev = st[`_${key}`];
  st[`_${key}`] = p;
  return prev !== undefined && prev < at && p >= at && p - prev < .05;
};

// ---------- the kit: what every canvas scene is built from ----------
// kit(el, opts) fills the scene's empty .stage and returns handles to it.
//   label    what the picture shows, for people who cannot see it (the canvas's aria-label)
//   kicker   one small line, top left
//   beats    [[from, to, 'caption'], …]: each caption shows while from ≤ p < to
//   readout  ['Name', …]: an optional instrument chip, top right; set its values with read(i, text)
function kit(el, { label, kicker = '', beats = [], readout = [] }) {
  const stage = el.querySelector('.stage');
  const add = (tag, cls, text, to = stage) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; to.append(n); return n; };
  const cv = add('canvas', 'cv');
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label);
  if (kicker) add('p', 'sig-k mono', kicker);
  const caps = beats.map(([a, b, text]) => ({ a, b, f: Math.min(.014, (b - a) / 4), n: add('p', 'beat', text) }));
  let chips = [];
  if (readout.length) {
    const dl = add('dl', 'readout mono');
    chips = readout.map((name) => { const row = add('div', '', '', dl); add('dt', '', name, row); return add('dd', '', '', row); });
  }
  const ctx = cv.getContext('2d');
  return {
    stage, cv, ctx, add,
    // Call first in frame(): fits the canvas to its box and returns its size in CSS pixels. Draw in CSS pixels.
    size() {
      fit(cv);
      const dpr = cv.width / Math.max(1, cv.clientWidth);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: cv.clientWidth, h: cv.clientHeight, dpr };
    },
    beat(p) {
      caps.forEach((c) => {
        const o = Math.min(seg(p, c.a, c.a + c.f), 1 - seg(p, c.b - c.f, c.b));
        c.n.style.opacity = o.toFixed(3);
        c.n.style.transform = `translate3d(0, ${((1 - o) * 14).toFixed(1)}px, 0)`;
      });
    },
    read(i, v) { setText(chips[i], v); },
  };
}

// A vertical gradient over the whole picture: stops = [[0, 'css colour'], …, [1, 'css colour']].
function sky(ctx, w, h, stops, y0 = 0, y1 = h) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
// A band of haze centred on y, fading out above and below. col is [r, g, b].
function fog(ctx, w, y, thick, col, a) {
  const g = ctx.createLinearGradient(0, y - thick, 0, y + thick);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(0, y - thick, w, thick * 2);
}
// A ridge line filled down to the bottom of the picture: hills, dunes, a far shore. shift slides it sideways.
function ridge(ctx, w, h, y, amp, freq, seed, fill, shift = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w + 6; x += 6) {
    const u = (x / w + shift) * freq + seed;
    ctx.lineTo(x, y - amp * (noise1(u) * .65 + noise1(u * 2.7 + 9) * .25 + noise1(u * 7.1 + 3) * .1));
  }
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
}
// Flecks: stars, snow, rain, dust. The seed fixes where they are; fall and drift (screens per second) move them
// with time, and len turns each one into a streak.
function flecks(ctx, w, h, { n = 120, seed = 1, color = '#fff', size = 1.4, fall = 0, drift = 0, len = 0, t = 0, alpha = 1, top = 0, bottom = 1 }) {
  const r = rng(seed), ga = ctx.globalAlpha;
  ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = size;
  if (len) ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = r(), y0 = r(), s = r();
    const x = ((((x0 + t * drift * (.5 + s)) % 1) + 1) % 1) * w;
    const y = (top + ((((y0 + t * fall * (.6 + s * .8)) % 1) + 1) % 1) * (bottom - top)) * h;
    if (len) { ctx.moveTo(x, y); ctx.lineTo(x - (drift / (fall || 1)) * len * (.6 + s), y - len * (.6 + s)); } else { ctx.globalAlpha = ga * alpha * (.35 + s * .65); const d = size * (.5 + s); ctx.fillRect(x, y, d, d); }
  }
  if (len) { ctx.globalAlpha = ga * alpha; ctx.stroke(); }
  ctx.globalAlpha = ga;
}
// A soft round light. col is [r, g, b].
function glow(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(.45, rgba(col, a * .32)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// A scene as a strip of shots, cut together with short dips to black.
// list = [[from, to, draw(ctx, w, h, k, t)], …]: the shot that holds p is drawn, with k its own progress 0→1.
function shots(ctx, w, h, p, t, list, dip = .01) {
  const last = list[list.length - 1];
  const q = Math.min(last[1] - 1e-6, Math.max(list[0][0], p));
  const s = list.find(([a, b]) => q >= a && q < b) || last;
  const [a, b, draw] = s;
  ctx.save(); draw(ctx, w, h, c01((q - a) / (b - a)), t); ctx.restore();
  const o = Math.min(s === list[0] ? 1 : seg(q, a, a + dip), s === last ? 1 : 1 - seg(q, b - dip, b));
  if (o < 1) { ctx.fillStyle = `rgba(0,0,0,${(1 - o).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
}
// A person as a silhouette, the measure of every picture on this page. x, y is the ground under their feet and
// h their height in pixels. walk is the stride phase in turns (null = standing), dir is 1 facing right or -1 left,
// coat lengthens the body (0…1) for robes and long coats.
function human(ctx, x, y, h, { walk = null, dir = 1, color = '#000', coat = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = ctx.strokeStyle = color;
  if (h < 9) { ctx.fillRect(-h * .11, -h, h * .22, h); ctx.restore(); return; }
  const s = walk === null ? 0 : Math.sin(walk * TAU), hip = -h * .47, sh = -h * .82;
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, h * .085);
  ctx.beginPath(); ctx.moveTo(0, hip); ctx.lineTo(s * h * .16, 0); ctx.moveTo(0, hip); ctx.lineTo(-s * h * .16, 0); ctx.stroke();
  const hem = hip + coat * h * .24, wide = h * (.085 + coat * .06);
  ctx.beginPath(); ctx.moveTo(-h * .1, sh); ctx.lineTo(h * .1, sh); ctx.lineTo(wide, hem); ctx.lineTo(-wide, hem); ctx.closePath(); ctx.fill();
  ctx.lineWidth = Math.max(1, h * .06);
  ctx.beginPath(); ctx.moveTo(h * .08, sh + h * .03); ctx.lineTo(h * .1 - s * h * .1, hip + h * .02); ctx.moveTo(-h * .08, sh + h * .03); ctx.lineTo(-h * .1 + s * h * .1, hip + h * .02); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -h * .92, h * .075, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- The company: a race through the filmography ----------
// A playhead runs through the films. Each person's bar gains one block, in that film's colour, as it passes;
// rows appear on their first film with him and re-rank live. The rows themselves are built in app.js from the credits.
S.company = {
  init(el, st) {
    st.list = el.querySelector('#crew');
    st.rows = [...st.list.children].map((li, k) => ({ li, k, films: li.dataset.films.split(',').map(Number), segs: [...li.querySelectorAll('.cr-bar i')], ct: li.querySelector('.ct'), y: 0 }));
    st.list.style.setProperty('--rows', st.rows.length);
    st.films = [...document.querySelectorAll('.chapter')].map((c) => ({ t: c.dataset.title, y: c.dataset.year, acc: getComputedStyle(c).getPropertyValue('--acc').trim() }));
    st.strip = [...el.querySelectorAll('#co-films li')];
    st.year = el.querySelector('#co-year'); st.film = el.querySelector('#co-film'); st.ghost = el.querySelector('#co-ghost'); st.n = el.querySelector('#co-n');
    st.last = null;
  },
  frame(p, t, el, st) {
    const N = st.films.length;
    const head = seg(p, .05, .9) * N;
    const k = Math.min(N - 1, Math.floor(head));
    const rh = st.list.clientHeight / Math.max(1, st.rows.length);
    const snap = t === 0 || st.last === null || t - st.last > .5;
    const ease = snap ? 1 : Math.min(1, (t - st.last) * 10);
    st.last = t;
    const live = [];
    st.rows.forEach((r) => {
      r.score = 0;
      r.films.forEach((f, j) => { const g = c01(head - f); r.score += g; r.segs[j].style.setProperty('--g', g.toFixed(3)); });
      if (r.score > 0) live.push(r);
    });
    // rank by blocks so far, then by who came first, then by the credits order: ties never swap
    live.sort((a, b) => (b.score - a.score) || (a.films[0] - b.films[0]) || (a.k - b.k));
    const rank = new Map(live.map((r, i) => [r, i]));
    st.rows.forEach((r) => {
      const target = (rank.has(r) ? rank.get(r) : live.length) * rh;
      r.y = snap ? target : r.y + (target - r.y) * ease;
      r.li.style.transform = `translate3d(${((1 - c01(r.score * 3)) * -24).toFixed(1)}px, ${r.y.toFixed(1)}px, 0)`;
      r.li.style.opacity = c01(r.score * 3).toFixed(3);
      setText(r.ct, String(Math.floor(r.score + 1e-6)));
      r.li.classList.toggle('hot', r.films.includes(k) && head - k < 1 && head < N);
    });
    const f = st.films[k];
    setText(st.year, f.y); setText(st.film, f.t); setText(st.ghost, f.t); setText(st.n, String(live.length));
    el.style.setProperty('--now', f.acc);
    st.strip.forEach((li, i) => { li.classList.toggle('done', i < k || head >= N); li.classList.toggle('now', i === k && head < N); });
  },
};

// ---------- sound: all synthesised, only after the viewer presses the button ----------
// Every section has a bed, a loop that fades in while that section is on screen, and some scenes fire one-shots.
// Nothing is a recording: oscillators, filtered noise and plucked strings, all built in the browser.
window.Sound = {
  ctx: null, on: false, want: null, cur: null, nodes: null,
  toggle() {
    this.on = !this.on;
    if (this.on && !this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { this.on = false; return false; }
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = .5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx) (this.on ? this.ctx.resume() : this.ctx.suspend()).catch(() => {});
    this.apply();
    return this.on;
  },
  chapter(name) { this.want = name || null; this.apply(); },
  apply() {
    if (!this.ctx) return;
    const next = this.on ? this.want : null;
    if (next === this.cur) return;
    this.stop();
    this.cur = next;
    if (next && this.beds[next]) this.nodes = this.beds[next].call(this, this.ctx);
  },
  stop() {
    if (!this.nodes) return;
    const n = this.nodes;
    n.out.gain.setTargetAtTime(0, this.ctx.currentTime, .25);
    setTimeout(() => n.kill(), 1500);
    this.nodes = null;
  },
  live() { return this.on && this.ctx && this.ctx.state === 'running'; },

  // ---- building blocks ----
  noise() {
    if (!this.nb) {
      const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      b.getChannelData(0).forEach((_, i, a) => { a[i] = Math.random() * 2 - 1; });
      this.nb = b;
    }
    return this.nb;
  },
  // A bed: one output that fades in, plus everything to stop when the section changes.
  bed(level, build) {
    const c = this.ctx, out = c.createGain(), stops = [];
    out.gain.value = 0; out.gain.setTargetAtTime(level, c.currentTime, .6); out.connect(this.master);
    const k = {
      out,
      osc: (type, f, g, to = out) => { const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.value = f; v.gain.value = g; o.connect(v); v.connect(to); o.start(); stops.push(() => o.stop()); return [o, v]; },
      noise: (type, f, q, g, to = out) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noise(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; v.gain.value = g; s.connect(fl); fl.connect(v); v.connect(to); s.start(); stops.push(() => s.stop()); return [s, fl, v]; },
      lfo: (param, f, depth, type = 'sine') => { const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.value = f; v.gain.value = depth; o.connect(v); v.connect(param); o.start(); stops.push(() => o.stop()); },
      filter: (type, f, q = 1, to = out) => { const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; fl.connect(to); return fl; },
      every: (ms, fn) => { const id = setInterval(() => { if (this.live()) fn(); }, ms); stops.push(() => clearInterval(id)); },
    };
    build(k, c);
    return { out, kill: () => { stops.forEach((f) => { try { f(); } catch { /* already stopped */ } }); out.disconnect(); } };
  },
  blip(to, f0, f1, dur, g, type = 'sine', t0 = this.ctx.currentTime) {
    const c = this.ctx, o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(v); v.connect(to); o.start(t0); o.stop(t0 + dur + .02);
  },
  burst(to, type, f, q, dur, g, t0 = this.ctx.currentTime) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain();
    s.buffer = this.noise(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + .002); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(fl); fl.connect(v); v.connect(to); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
  },
  // the same noise, played as if reversed: it swells and then cuts off dead
  swell(to, type, f, dur, g, t0 = this.ctx.currentTime) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain();
    s.buffer = this.noise(); s.loop = true; fl.type = type; fl.frequency.value = f;
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + dur); v.gain.setValueAtTime(0, t0 + dur + .01);
    s.connect(fl); fl.connect(v); v.connect(to); s.start(t0); s.stop(t0 + dur + .05);
  },
  // a plucked string (Karplus-Strong), cached per pitch
  pluck(to, f, g, t0 = this.ctx.currentTime) {
    const c = this.ctx, key = f.toFixed(1);
    this.ks ||= {};
    if (!this.ks[key]) {
      const sr = c.sampleRate, n = Math.floor(sr * 1.8), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), P = Math.max(2, Math.round(sr / f));
      const ring = new Float32Array(P).map(() => Math.random() * 2 - 1);
      for (let i = 0; i < n; i++) { const j = i % P, v = ring[j]; d[i] = v; ring[j] = .497 * (v + ring[(j + 1) % P]); }
      this.ks[key] = b;
    }
    const s = c.createBufferSource(), v = c.createGain();
    s.buffer = this.ks[key]; v.gain.value = g; s.connect(v); v.connect(to); s.start(t0);
  },
  // a sung vowel, two formants over a buzzing source, for the chant from the pit
  vowel(to, f, dur, g, t0) {
    const c = this.ctx, o = c.createOscillator(), v = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f;
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + .04); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    [[700, 6], [1150, 8]].forEach(([ff, q]) => { const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = ff; fl.Q.value = q; o.connect(fl); fl.connect(v); });
    v.connect(to); o.start(t0); o.stop(t0 + dur + .05);
  },

  // ---- one bed per section ----
  beds: {
    // Between the films: an empty room. Air moving, and nothing else.
    hush() {
      return this.bed(3.5, (k) => {
        const [, f] = k.noise('lowpass', 260, .4, .09);
        k.lfo(f.frequency, .07, 90);
        k.noise('bandpass', 2400, .6, .006);
      });
    },
  },

  // ---- one-shots any scene may fire (guard them with cross() so they only sound on the way down) ----
  // a single soft tick
  tick() { if (!this.live()) return; this.blip(this.master, 1000, 1000, .09, .25); },
  // a deep drum, or a thumper driven into sand
  thump(f = 62, g = .7) { if (!this.live()) return; this.blip(this.master, f * 1.8, f * .55, .5, g); this.burst(this.master, 'lowpass', 180, .7, .12, g * .5); },
  // a long low horn that swells and dies: slow attack, no vibrato
  horn(f = 55, dur = 4, g = .22) {
    if (!this.live()) return;
    const c = this.ctx, t0 = c.currentTime, lp = c.createBiquadFilter(), v = c.createGain();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(140, t0); lp.frequency.linearRampToValueAtTime(620, t0 + dur * .5); lp.frequency.linearRampToValueAtTime(160, t0 + dur);
    v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + dur * .45); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    lp.connect(v); v.connect(this.master);
    [1, 1.5, 2].forEach((m, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * m; const og = c.createGain(); og.gain.value = [1, .45, .3][i]; o.connect(og); og.connect(lp); o.start(t0); o.stop(t0 + dur + .1); });
  },
};
