// Prisoners (2013). Six shots in cold greys, cut with dips to black:
//   1 The street   a wet November street: bare trees, houses, an old camper van at the kerb, two children walking to it
//   2 Gone         the same street, empty; where the camper stood the road is dry
//   3 The search   night woods in the rain, a line of torch beams moving through the trees
//   4 The mazes    a wall covered in drawn mazes; one large maze draws itself and a line searches it, backing out
//                  of dead ends, and never gets to the centre
//   5 The yard     first snow at night; a wrecked car is rolled back, and a torch finds plywood over a hole
//   6 The whistle  blue hour, heavier snow; a man alone, about to go; rings spread from the ground; he turns his head
// The whistle on its cord is the only red in the scene. The maze and the search are built once from a seed.
{
  const BEAM = sprite([[0, 'rgba(255,244,214,.5)'], [1, 'rgba(255,244,214,0)']]);

  // A maze on a grid (depth-first, seeded), and the order in which a searcher walks it from the entrance:
  // every cell it enters and every cell it backs out through, until it runs out of maze short of the centre.
  const N = 17, open = new Set(), path = [];
  (() => {
    const r = rng(2013), seen = new Set(['0,0']), stack = [[0, 0]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(`${a},${b}`));
      if (!next.length) { stack.pop(); continue; }
      const [a, b] = next[Math.floor(r() * next.length)];
      open.add(`${x},${y}>${a},${b}`); open.add(`${a},${b}>${x},${y}`); seen.add(`${a},${b}`); stack.push([a, b]);
    }
    const mid = (N - 1) / 2, vis = new Set(), walk = (x, y) => {
      vis.add(`${x},${y}`); path.push([x, y]);
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const a = x + dx, b = y + dy; if (a === mid && b === mid) continue; if (open.has(`${x},${y}>${a},${b}`) && !vis.has(`${a},${b}`)) { walk(a, b); path.push([x, y]); } }
    };
    walk(0, 0);
  })();

  function house(ctx, x, gy, s, col, lit) {
    ctx.fillStyle = col; ctx.fillRect(x, gy - s * .6, s, s * .6);
    ctx.beginPath(); ctx.moveTo(x - s * .06, gy - s * .6); ctx.lineTo(x + s * .5, gy - s); ctx.lineTo(x + s * 1.06, gy - s * .6); ctx.fill();
    ctx.fillStyle = lit ? '#d9c27a' : '#1b2125'; ctx.fillRect(x + s * .14, gy - s * .46, s * .18, s * .18); ctx.fillRect(x + s * .62, gy - s * .46, s * .18, s * .18);
    ctx.fillStyle = '#1b2125'; ctx.fillRect(x + s * .42, gy - s * .3, s * .14, s * .3);
  }
  function tree(ctx, x, gy, s, col, seed) {
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    const br = (x0, y0, a, len, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ctx.lineWidth = Math.max(.6, d * s * .012); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (d > 1) { br(x1, y1, a - .35 - hash(seed + d) * .3, len * .72, d - 1); br(x1, y1, a + .3 + hash(seed + d * 3) * .3, len * .7, d - 1); } };
    br(x, gy, -Math.PI / 2, s * .34, 5);
  }
  function camper(ctx, x, gy, s) {
    ctx.fillStyle = '#b9b4a4'; ctx.fillRect(x, gy - s * .62, s * 1.5, s * .5); ctx.fillRect(x + s * 1.1, gy - s * .44, s * .7, s * .32);
    ctx.fillStyle = '#7d7a70'; ctx.fillRect(x, gy - s * .3, s * 1.8, s * .05);
    ctx.fillStyle = '#2b3236'; ctx.fillRect(x + s * .15, gy - s * .52, s * .3, s * .16); ctx.fillRect(x + s * .6, gy - s * .52, s * .3, s * .16); ctx.fillRect(x + s * 1.3, gy - s * .4, s * .36, s * .14);
    ctx.strokeStyle = '#5e5b53'; ctx.lineWidth = Math.max(1, s * .015); ctx.beginPath(); ctx.moveTo(x + s * .05, gy - s * .62); ctx.lineTo(x + s * .05, gy - s * .14); ctx.moveTo(x + s * .12, gy - s * .62); ctx.lineTo(x + s * .12, gy - s * .14); for (let i = 0; i < 5; i++) { ctx.moveTo(x + s * .05, gy - s * (.2 + i * .1)); ctx.lineTo(x + s * .12, gy - s * (.2 + i * .1)); } ctx.stroke();
    ctx.fillStyle = '#14181a'; ctx.beginPath(); ctx.arc(x + s * .4, gy - s * .1, s * .1, 0, TAU); ctx.arc(x + s * 1.45, gy - s * .1, s * .1, 0, TAU); ctx.fill();
  }
  function street(ctx, w, h, pan, t, withCamper, kids) {
    const m = Math.min(w, h), gy = h * .72, X = (u) => (u - pan) * w;
    sky(ctx, w, h, [[0, '#6e7a80'], [1, '#aab2b4']], 0, gy);
    for (let i = 0; i < 7; i++) house(ctx, X(.02 + i * .2), gy - m * .02, m * .26, i % 2 ? '#59636a' : '#4a545b', i === 2 || i === 5);
    for (let i = 0; i < 9; i++) tree(ctx, X(.1 + i * .16), gy, m * (.7 + hash(i) * .3), '#20272b', i * 5);
    ctx.fillStyle = '#7f898c'; ctx.fillRect(0, gy - m * .02, w, m * .04);
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, '#3c464b'); g.addColorStop(1, '#1c2327'); ctx.fillStyle = g; ctx.fillRect(0, gy + m * .02, w, h);
    ctx.fillStyle = 'rgba(200,214,220,.08)'; for (let i = 0; i < 14; i++) ctx.fillRect(hash(i) * w, gy + m * .03 + hash(i + 3) * (h - gy), m * (.1 + hash(i + 5) * .2), 2);
    const cs = m * .22, cx = X(.74);
    if (withCamper) camper(ctx, cx, gy + m * .07, cs);
    else { ctx.fillStyle = 'rgba(126,136,140,.5)'; ctx.fillRect(cx, gy + m * .045, cs * 1.8, m * .035); }
    for (let i = 0; i < 3; i++) { const x = X(.1 + i * .22); ctx.fillStyle = ['#2f3b46', '#4a2f2a', '#39423a'][i]; ctx.fillRect(x, gy + m * .02, m * .18, m * .045); ctx.fillRect(x + m * .03, gy - m * .012, m * .1, m * .035); }
    if (kids !== null) {
      const kx = X(mix(.3, .66, kids)), s = m * .075;
      human(ctx, kx, gy + m * .012, s, { walk: kids * 12, color: '#c9b04a', coat: .8 });
      human(ctx, kx + s * .55, gy + m * .012, s * .9, { walk: kids * 12 + .4, color: '#7b5a8a', coat: .8 });
      ctx.fillStyle = '#d2281e'; ctx.fillRect(kx + s * .5, gy + m * .012 - s * .5, s * .1, s * .06);
    }
    flecks(ctx, w, h, { n: 280, seed: 6, color: 'rgba(214,224,228,.4)', size: 1, fall: 1.4, drift: -.2, len: m * .03, t });
  }

  // ---- 3. The search ----
  function search(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .82;
    sky(ctx, w, h, [[0, '#05080a'], [1, '#101619']]);
    for (let i = 0; i < 26; i++) { const x = hash(i) * w, s = m * (.5 + hash(i + 4) * .9); ctx.fillStyle = `rgba(8,12,14,${.5 + hash(i + 6) * .5})`; ctx.fillRect(x, 0, s * .03, h); }
    for (let i = 0; i < 9; i++) {
      const x = w * (mix(-.2, .4, k) + i * .09), y = gy - m * .02 * Math.sin(i * 2 + k * 9), a = Math.sin(t * .7 + i * 1.7) * .35 + .1, L = m * .55;
      ctx.save(); ctx.translate(x, y - m * .05); ctx.rotate(a); ctx.globalAlpha = .7; ctx.drawImage(BEAM, 0, -L * .16, L, L * .32); ctx.restore(); ctx.globalAlpha = 1;
      human(ctx, x, y, m * .07, { color: '#020304', walk: k * 14 + i });
    }
    for (let i = 0; i < 10; i++) { const x = hash(i + 40) * w, s = m * (.8 + hash(i + 44)); ctx.fillStyle = '#020304'; ctx.fillRect(x, 0, s * .05, h); }
    ctx.fillStyle = '#020304'; ctx.fillRect(0, gy, w, h);
    flecks(ctx, w, h, { n: 300, seed: 16, color: 'rgba(200,214,220,.3)', size: 1, fall: 1.8, drift: -.15, len: m * .04, t });
  }

  // ---- 4. The mazes ----
  function mazes(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    ctx.fillStyle = '#c9c6ba'; ctx.fillRect(0, 0, w, h);
    // the wall: sheets of paper, each with a small maze scribbled on it
    for (let i = 0; i < 46; i++) { const x = hash(i) * w, y = hash(i + 50) * h, s = m * (.06 + hash(i + 60) * .07); ctx.save(); ctx.translate(x, y); ctx.rotate((hash(i + 70) - .5) * .3); ctx.fillStyle = '#e6e2d4'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.strokeStyle = 'rgba(40,44,46,.55)'; ctx.lineWidth = 1; ctx.beginPath(); for (let r = 1; r < 5; r++) { const q = s * (1 - r * .2), gap = hash(i * 7 + r) * 4 | 0; for (let e = 0; e < 4; e++) { if (e === gap) continue; const p0 = [[-q, -q], [q, -q], [q, q], [-q, q]][e], p1 = [[q, -q], [q, q], [-q, q], [-q, -q]][e]; ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); } } ctx.stroke(); ctx.restore(); }
    // the large one: it draws itself wall by wall, then the search runs
    const S = Math.min(w * .86, h * .74), c = S / N, ox = w / 2 - S / 2, oy = h * .46 - S / 2, drawn = seg(k, 0, .28);
    ctx.fillStyle = '#f1eee2'; ctx.fillRect(ox - c, oy - c, S + c * 2, S + c * 2);
    ctx.strokeStyle = '#1c2023'; ctx.lineWidth = Math.max(1.2, c * .09); ctx.lineCap = 'square'; ctx.beginPath();
    let wall = 0; const total = N * N * 2, shown = drawn * total;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (wall++ < shown && !open.has(`${x},${y}>${x + 1},${y}`)) { ctx.moveTo(ox + (x + 1) * c, oy + y * c); ctx.lineTo(ox + (x + 1) * c, oy + (y + 1) * c); }
      if (wall++ < shown && !open.has(`${x},${y}>${x},${y + 1}`)) { ctx.moveTo(ox + x * c, oy + (y + 1) * c); ctx.lineTo(ox + (x + 1) * c, oy + (y + 1) * c); }
    }
    ctx.moveTo(ox, oy + c); ctx.lineTo(ox, oy + S); ctx.moveTo(ox + c, oy); ctx.lineTo(ox + S, oy); ctx.stroke();
    const steps = Math.floor(seg(k, .3, 1) * (path.length - 1)); if (steps < 1) return;
    ctx.strokeStyle = '#b3261c'; ctx.lineWidth = Math.max(1.5, c * .16); ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(ox - c * .6, oy + c * .5);
    for (let i = 0; i <= steps; i++) ctx.lineTo(ox + (path[i][0] + .5) * c, oy + (path[i][1] + .5) * c);
    ctx.stroke();
    const [hx, hy] = path[steps]; ctx.fillStyle = '#b3261c'; ctx.beginPath(); ctx.arc(ox + (hx + .5) * c, oy + (hy + .5) * c, c * .22, 0, TAU); ctx.fill();
  }

  // The back yard: fence, a shed, a bare tree, and the old car.
  function yard(ctx, w, h, t, blue, carShift, snow) {
    const m = Math.min(w, h), gy = h * .74;
    sky(ctx, w, h, blue ? [[0, '#1c2c44'], [1, '#5a7088']] : [[0, '#05070a'], [1, '#141a20']], 0, gy);
    ctx.fillStyle = blue ? '#2a3a52' : '#0c1014'; for (let x = 0; x < w; x += m * .045) ctx.fillRect(x, gy - m * .16, m * .038, m * .16);
    ctx.fillRect(w * .04, gy - m * .34, m * .3, m * .34); ctx.beginPath(); ctx.moveTo(w * .04 - m * .02, gy - m * .34); ctx.lineTo(w * .04 + m * .15, gy - m * .44); ctx.lineTo(w * .04 + m * .32, gy - m * .34); ctx.fill();
    tree(ctx, w * .86, gy, m * 1.1, blue ? '#16202e' : '#080b0e', 3);
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, blue ? '#a9b8c8' : '#59636c'); g.addColorStop(1, blue ? '#6f8198' : '#2a3138'); ctx.fillStyle = g; ctx.fillRect(0, gy, w, h);
    // where the car stood: a square of plywood, clear of snow
    const s = Math.min(m * .2, w * .2), hx = w * .5, cy = gy + m * .09;
    ctx.fillStyle = '#6b5a40'; ctx.beginPath(); ctx.moveTo(hx - s * .7, cy - s * .08); ctx.lineTo(hx + s * .5, cy - s * .08); ctx.lineTo(hx + s * .7, cy + s * .2); ctx.lineTo(hx - s * .9, cy + s * .2); ctx.fill();
    ctx.strokeStyle = '#3d3322'; ctx.lineWidth = 1; ctx.stroke();
    // the car, rolled back
    const cx = hx + carShift * s * 2.6;
    ctx.fillStyle = blue ? '#1b2533' : '#0a0d10'; ctx.beginPath(); ctx.moveTo(cx - s * 1.1, cy); ctx.lineTo(cx - s * 1.05, cy - s * .3); ctx.lineTo(cx - s * .5, cy - s * .34); ctx.lineTo(cx - s * .25, cy - s * .58); ctx.lineTo(cx + s * .45, cy - s * .58); ctx.lineTo(cx + s * .75, cy - s * .32); ctx.lineTo(cx + s * 1.1, cy - s * .26); ctx.lineTo(cx + s * 1.1, cy); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - s * .65, cy, s * .16, 0, TAU); ctx.arc(cx + s * .65, cy, s * .16, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(232,238,242,.8)'; ctx.fillRect(cx - s * .28, cy - s * .6, s * .74, s * .035); ctx.fillRect(cx - s * 1.05, cy - s * .32, s * .52, s * .03);
    flecks(ctx, w, h, { n: snow, seed: 26, color: '#eef2f5', size: m * .004, fall: .1, drift: .02, t, alpha: .9 });
    return { m, gy, hx, cy, s };
  }
  function found(ctx, w, h, k, t) {
    const { m, hx, cy, s } = yard(ctx, w, h, t, false, smooth(seg(k, .1, .6)), 120);
    const a = seg(k, .55, .85); if (a <= 0) return;
    ctx.globalAlpha = a; ctx.save(); ctx.translate(w * .16, cy - s * .9); ctx.rotate(Math.atan2(cy - (cy - s * .9), hx - w * .16)); ctx.drawImage(BEAM, 0, -m * .12, Math.hypot(hx - w * .16, s * .9) * 1.25, m * .24); ctx.restore();
    glow(ctx, hx - s * .1, cy + s * .06, s * 1.1, [255, 244, 214], .35); ctx.globalAlpha = 1;
    human(ctx, w * .14, cy + s * .1, s * 1.1, { color: '#020304' });
  }
  function whistle(ctx, w, h, k, t) {
    const { m, hx, cy, s } = yard(ctx, w, h, t, true, 1, 300);
    // lamps on stands, half packed away
    for (let i = 0; i < 2; i++) { const x = w * (.1 + i * .08), y = cy - s * .2; ctx.fillStyle = '#16202e'; ctx.fillRect(x, y - s * .9, 2, s * .9); ctx.fillRect(x - s * .1, y - s * 1, s * .2, s * .12); if (i === 0 && k < .5) glow(ctx, x, y - s * .94, s * .9, [255, 236, 190], .4 * (1 - seg(k, .3, .5))); }
    // the sound, from the ground by the plywood
    const on = seg(k, .4, .55);
    ctx.strokeStyle = '#eef2f5'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { const u = ((t * .35 + i / 4) % 1); ctx.globalAlpha = (1 - u) * .7 * on; ctx.beginPath(); ctx.ellipse(hx - s * .1, cy + s * .06, s * (.1 + u * 1.3), s * (.03 + u * .36), 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // the detective: back to us, then his head comes round
    const px = w * .3, py = cy + s * .5, hs = s * 1.7, turn = smooth(seg(k, .55, .75));
    human(ctx, px, py, hs, { color: '#0b111a', coat: .9 });
    ctx.fillStyle = '#0b111a'; ctx.beginPath(); ctx.ellipse(px + turn * hs * .035, py - hs * .92, hs * .075, hs * .075, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(px + turn * hs * .1, py - hs * .93); ctx.lineTo(px + turn * hs * .135, py - hs * .905); ctx.lineTo(px + turn * hs * .09, py - hs * .88); ctx.fill();
    const black = seg(k, .9, 1); if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  }

  SCENES.maze = {
    len: 950,
    rest: .55,
    init(el, st) {
      st.k = kit(el, {
        label: 'A wet suburban street with an old camper van and two children; the same street without them; torches in night woods; a wall of drawn mazes with a line searching one of them; a back yard in snow with plywood where a car stood; a man who turns his head.',
        kicker: 'No way out',
        beats: [
          [.01, .14, 'Thanksgiving, Pennsylvania. Two girls go out to look for a lost whistle.'],
          [.16, .25, 'An old camper van was parked on the street. Now it is gone, and so are they.'],
          [.27, .38, 'One father will not wait for the police. The detective keeps looking.'],
          [.4, .63, 'Drawings of mazes, wall after wall of them.'],
          [.65, .8, 'Under a wrecked car in a back yard, there is a hole.'],
          [.82, .97, 'Snow. The detective is about to leave. Then, very faintly, a whistle.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [
        [0, .15, (c, a, b, k, tt) => street(c, a, b, k * .12, tt, true, k)], [.15, .26, (c, a, b, k, tt) => street(c, a, b, .12 + k * .05, tt, false, null)],
        [.26, .39, search], [.39, .64, mazes], [.64, .81, found], [.81, 1, whistle],
      ]);
      if (cross(st, 'wh', p, .895) && Sound.live()) { const c = Sound.ctx.currentTime; [0, .5].forEach((d) => { Sound.blip(Sound.master, 2850, 2800, .34, .035, 'sine', c + d); }); }
      st.k.beat(p);
    },
  };

  // Steady rain, and one low note like a bowed string.
  Sound.beds.maze = function () {
    return this.bed(1, (k) => {
      k.noise('highpass', 2600, .3, .014); k.noise('bandpass', 800, .5, .03);
      const lp = k.filter('lowpass', 300, .7); k.osc('sawtooth', 65.4, .06, lp); k.osc('sine', 98, .03);
    });
  };
}
