// Dune: Part Two (2024). Six shots, cut with dips to black:
//   1 The call    a thumper on a dune crest, one small figure waiting, watchers on the far ridge, a ripple coming
//   2 The pass    the worm goes by: a wall of ringed hide bigger than the frame, sand pouring off; he runs and hooks on
//   3 The ride    the whole length of it ploughing through the dunes, a speck standing on its back
//   4 Giedi Prime under a black sun the picture has no colour: an arena, a crowd, fireworks that burst like ink
//   5 The storm   sandworms with riders come out of a wall of dust towards a mirrored ship and its army
//   6 Evening     one figure walks away over the dunes, plants a thumper and waits
// The desert helpers come from arrakis.js (DUNE). A worm is a row of overlapping rings along a path, widest first.
{
  const { dunes, crestY, plume, DUST, PALE } = DUNE;
  const INK = sprite([[0, 'rgba(0,0,0,.95)'], [.55, 'rgba(0,0,0,.8)'], [.8, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,0)']]);

  // A thumper: a post in the sand with a weight that rises and drops.
  function thumper(ctx, x, y, s, t, col) {
    const up = Math.abs(Math.sin(t * 2.6));
    ctx.fillStyle = col; ctx.fillRect(x - s * .04, y - s, s * .08, s);
    ctx.fillRect(x - s * .16, y - s * (1.05 + up * .35), s * .32, s * .16);
    return up;
  }
  // A worm in profile, head to the right at (x, y): rings of hide, each a little behind and below the last one's
  // rise, so the body rolls through the sand. R is its radius; the head is an open ring.
  function worm(ctx, x, y, R, n, t, hide, shade, wave = 1) {
    for (let i = n; i >= 0; i--) {
      const bx = x - i * R * .5, by = y + Math.sin(i * .35 - t * 1.2) * R * .12 * wave + (i / n) ** 2 * R * 1.1, r = R * (1 - (i / n) * .18);
      ctx.fillStyle = shade; ctx.beginPath(); ctx.ellipse(bx, by, r * .34, r, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = hide; ctx.beginPath(); ctx.ellipse(bx + r * .08, by - r * .04, r * .3, r * .96, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#140b05'; ctx.beginPath(); ctx.ellipse(x + R * .12, y, R * .26, R * .86, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e9dcc0';
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, c = Math.cos(a), sn = Math.sin(a); ctx.beginPath(); ctx.moveTo(x + R * .12 + c * R * .26, y + sn * R * .86); ctx.lineTo(x + R * .12 + c * R * .12, y + sn * R * .52); ctx.lineTo(x + R * .12 + Math.cos(a + .1) * R * .26, y + Math.sin(a + .1) * R * .86); ctx.fill(); }
  }
  const wake = (ctx, x, y, R, t, a = 1) => { for (let i = 0; i < 12; i++) { const u = (t * .5 + i / 12) % 1, d = R * (.5 + u * 1.6); ctx.globalAlpha = (1 - u) * .8 * a; ctx.drawImage(PALE, x - u * R * 4 - d, y + R * .5 - u * R * 1.4 - d, d * 2, d * 2); } ctx.globalAlpha = 1; };

  // ---- 1. The call ----
  function call(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#d9a25a'], [.55, '#f0cf96'], [1, '#f6e3b8']], 0, h * .5);
    ctx.drawImage(PALE, w * .2 - m * .45, h * .2 - m * .45, m * .9, m * .9);
    dunes(ctx, w, h, h * .5, h * .06, 4, 3, '#dcb478', '#b98e56');
    for (let i = 0; i < 9; i++) { const x = w * (.6 + i * .035); human(ctx, x, crestY(w, h * .5, h * .06, 4, 3, x) + 1, m * .018, { color: '#5a3b1c', coat: 1 }); }
    // the ripple, coming in from the left behind the middle dunes
    const rx = w * mix(-.15, .34, smooth(k)), rw = m * mix(.08, .22, k), ry = h * .6;
    ctx.fillStyle = '#c99c5e'; ctx.beginPath(); ctx.ellipse(rx, ry, rw, rw * .2, 0, Math.PI, TAU); ctx.fill();
    ctx.globalAlpha = .8; ctx.drawImage(PALE, rx - rw * 1.5, ry - rw * .8, rw * 2.4, rw * 1.1); ctx.globalAlpha = 1;
    dunes(ctx, w, h, h * .7, h * .12, 2, 17, '#cb9c5d', '#9a703f');
    const px = w * .56, py = crestY(w, h * .7, h * .12, 2, 17, px);
    const up = thumper(ctx, px + m * .07, crestY(w, h * .7, h * .12, 2, 17, px + m * .07), m * .06, t, '#2a1a0c');
    ctx.strokeStyle = `rgba(90,58,26,${(.5 * (1 - up)).toFixed(3)})`; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(px + m * .07, py + m * .012, m * .03 * i * (1.2 - up), m * .006 * i, 0, 0, TAU); ctx.stroke(); }
    human(ctx, px, py + 1, m * .05, { color: '#1c110a', coat: .7 });
  }

  // ---- 2. The pass ----
  function pass(ctx, w, h, k, t) {
    const m = Math.min(w, h), R = h * .46;
    sky(ctx, w, h, [[0, '#d39c56'], [1, '#f1d7a4']], 0, h * .5);
    dunes(ctx, w, h, h * .46, h * .05, 3, 5, '#d8af73', '#b58a52');
    // the body: too big to see whole. Rings slide past left to right.
    const off = (k * 9) % 1;
    for (let i = 14; i >= -2; i--) {
      const x = (i + off) * R * .2 - R * .2, y = h * .56 + Math.sin(i * .5) * 4;
      ctx.fillStyle = '#6f5132'; ctx.beginPath(); ctx.ellipse(x, y, R * .16, R, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#93704a'; ctx.beginPath(); ctx.ellipse(x + R * .035, y - R * .03, R * .14, R * .96, 0, 0, TAU); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, h * .1, 0, h); g.addColorStop(0, 'rgba(255,230,180,.28)'); g.addColorStop(.5, 'rgba(60,36,14,0)'); g.addColorStop(1, 'rgba(40,22,8,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // sand pouring off its back, and the crest it has broken
    ctx.strokeStyle = 'rgba(246,227,184,.5)'; ctx.lineWidth = Math.max(1, m * .003); ctx.beginPath();
    for (let i = 0; i < 60; i++) { const x = hash(i) * w, y0 = h * (.12 + hash(i + 5) * .2), f = (t * .8 + hash(i + 9)) % 1; ctx.moveTo(x, y0 + f * h * .3); ctx.lineTo(x - m * .01, y0 + f * h * .3 + m * .06); }
    ctx.stroke();
    for (let i = 0; i < 8; i++) { const d = m * (.2 + hash(i) * .25); ctx.globalAlpha = .6; ctx.drawImage(PALE, hash(i + 2) * w - d, h * .78 - d * (.6 + .3 * Math.sin(t + i)), d * 2, d * 1.6); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#b88a50'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * .84); ctx.quadraticCurveTo(w * .3, h * .74, w * .62, h * .86); ctx.lineTo(w, h * .96); ctx.lineTo(w, h); ctx.fill();
    // he runs down the collapsing crest and throws the hooks
    const run = seg(k, .05, .7), hx = w * mix(.12, .5, run), hy = h * mix(.8, .845, run), s = m * .07;
    human(ctx, hx, hy, s, { walk: k * 18, color: '#150c06', coat: .5 });
    const th = seg(k, .55, .95);
    if (th > 0) { ctx.strokeStyle = '#150c06'; ctx.lineWidth = Math.max(1, m * .003); ctx.beginPath(); ctx.moveTo(hx + s * .1, hy - s * .7); ctx.quadraticCurveTo(hx + s * 1.2, hy - s * (1.6 + th), hx + s * (1 + th * 1.6), hy - s * (1.2 + th * 2.2)); ctx.moveTo(hx + s * .1, hy - s * .7); ctx.quadraticCurveTo(hx + s * 1.6, hy - s * (1.2 + th), hx + s * (1.6 + th * 1.8), hy - s * (.9 + th * 1.8)); ctx.stroke(); }
  }

  // ---- 3. The ride ----
  function riding(ctx, w, h, k, t, st) {
    const m = Math.min(w, h), R = m * .1, x = w * .62, y = h * .6;
    sky(ctx, w, h, [[0, '#cf9650'], [.55, '#efcf98'], [1, '#f6e3b8']], 0, h * .5);
    dunes(ctx, w, h, h * .48, h * .05, 5, 7, '#dcb478', '#b98e56', k * .35);
    dunes(ctx, w, h, h * .58, h * .08, 3, 19, '#d0a366', '#a67b46', k * 1.1);
    wake(ctx, x - R * 1.2, y, R * 1.3, t);
    worm(ctx, x, y, R, 26, t, '#8f6c46', '#6a4c2e');
    // the rider: a speck, standing, two lines down to the hooks
    const rx = x - R * 1.6, ry = y - R * .98 + Math.sin(1.6 * .35 * 2 - t * 1.2) * R * .12;
    ctx.strokeStyle = '#150c06'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, ry - R * .12); ctx.lineTo(rx + R * .7, ry + R * .1); ctx.moveTo(rx, ry - R * .12); ctx.lineTo(rx + R * .5, ry + R * .14); ctx.stroke();
    human(ctx, rx, ry, R * .2, { color: '#150c06', coat: .6 });
    wake(ctx, x + R * .1, y + R * .4, R * .8, t + .3, .8);
    // near dunes streak past
    dunes(ctx, w, h, h * .86, h * .13, 1.6, 29, '#c08f52', '#8c6236', k * 5);
    ctx.strokeStyle = 'rgba(246,227,184,.4)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 40; i++) { const sx = ((hash(i) - t * (.3 + hash(i + 4) * .5)) % 1 + 1) % 1 * w, sy = h * (.66 + hash(i + 8) * .3); ctx.moveTo(sx, sy); ctx.lineTo(sx + m * (.03 + hash(i + 2) * .06), sy); }
    ctx.stroke();
    st.k.read(0, `${Math.round(mix(60, 310, smooth(k)))} km/h`);
  }

  // ---- 4. Giedi Prime ----
  function arena(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    ctx.fillStyle = '#f2f2ee'; ctx.fillRect(0, 0, w, h);
    // the black sun
    ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(w * .5, h * .16, m * .07, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(w * .5, h * .16, m * .085, 0, TAU); ctx.stroke();
    // fireworks that burst like ink dropped in milk
    for (let i = 0; i < 7; i++) {
      const born = i / 7 * .8, u = seg(k, born, born + .3); if (u <= 0) continue;
      const x = w * (.12 + hash(i * 7) * .76), y = h * (.1 + hash(i * 7 + 1) * .25), r = m * (.03 + hash(i + 3) * .05) * (1 - (1 - u) ** 3) * 2.2;
      ctx.globalAlpha = 1 - seg(u, .7, 1);
      ctx.drawImage(INK, x - r, y - r, r * 2, r * 2);
      for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + i, d = r * (1.1 + hash(i * 9 + j) * .9), rr = r * .22; ctx.drawImage(INK, x + Math.cos(a) * d - rr, y + Math.sin(a) * d + u * r * .5 - rr, rr * 2, rr * 2); }
    }
    ctx.globalAlpha = 1;
    // the arena: two great walls of seats closing to a point, and the floor between them
    const fy = h * .78, ax = w * .5, ay = h * .44;
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(0, h * .5); ctx.lineTo(ax, ay); ctx.lineTo(w, h * .5); ctx.lineTo(w, fy); ctx.lineTo(ax, h * .62); ctx.lineTo(0, fy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2f2ee';
    for (let i = 0; i < 900; i++) { const u = hash(i), v = hash(i + 1000), side = i % 2 ? 1 : -1, x = ax + side * u * w * .5, top = mix(ay, h * .5, u), bot = mix(h * .62, fy, u), y = mix(top, bot, v); ctx.globalAlpha = .25 + .5 * hash(i + 77) * (.6 + .4 * Math.sin(t * 2 + i)); ctx.fillRect(x, y, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e4e4df'; ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(ax, h * .62); ctx.lineTo(w, fy); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    // one pale figure at the centre raises two blades
    const s = m * .1, lift = smooth(seg(k, .3, .7)), fx = w * .5, fyy = h * .9;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(fx, fyy, s * .5, s * .07, 0, 0, TAU); ctx.fill();
    human(ctx, fx, fyy, s, { color: '#0b0b0b' });
    ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = Math.max(1.5, s * .035); ctx.lineCap = 'round'; ctx.beginPath();
    for (const d of [-1, 1]) { const a = -Math.PI / 2 + d * mix(1.9, .5, lift); ctx.moveTo(fx + d * s * .1, fyy - s * .78); ctx.lineTo(fx + d * s * .1 + Math.cos(a) * s * .62, fyy - s * .78 + Math.sin(a) * s * .62); }
    ctx.stroke();
  }

  // ---- 5. Out of the storm ----
  function storm(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .74;
    sky(ctx, w, h, [[0, '#4a3420'], [.6, '#7a5a36'], [1, '#93703f']], 0, gy);
    // the Emperor's ship: a great mirrored dome on the plain, and his army in ranks before it
    const sx = w * .8, sr = m * .26;
    const g = ctx.createLinearGradient(sx - sr, 0, sx + sr, 0); g.addColorStop(0, '#5f4a30'); g.addColorStop(.45, '#d8c49a'); g.addColorStop(.6, '#a58a5c'); g.addColorStop(1, '#3b2c1a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, gy, sr, sr * .95, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#7b5d37'; ctx.fillRect(0, gy, w, h - gy);
    const brk = seg(k, .55, 1);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const x = w * (.5 + i * .012 + r * .004) + brk * hash(i + r * 31) * m * .12, y = gy + m * (.02 + r * .02) + brk * (hash(i * 3 + r) - .5) * m * .04; human(ctx, x, y, m * .02, { color: '#1b120a', walk: brk ? t * 2 + i : null }); }
    // the wall of the storm, and what comes out of it
    const adv = smooth(k);
    for (let i = 0; i < 3; i++) { const R = m * (.075 + i * .02), x = w * (mix(-.1, .56, adv) - i * .09), y = gy + m * (.0 + i * .05); worm(ctx, x, y - R * .3, R, 16, t + i, '#8a6740', '#5e4226', .6); human(ctx, x - R * 1.4, y - R * 1.3, R * .22, { color: '#150c06', coat: .6 }); }
    for (let i = 0; i < 16; i++) { const d = m * (.28 + hash(i) * .3), x = w * (mix(-.5, .12, adv) + hash(i + 3) * .36) - d, y = h * (.05 + hash(i + 6) * .75) - d * .5 + Math.sin(t * .4 + i) * 6; ctx.globalAlpha = .75; ctx.drawImage(DUST, x, y, d * 2, d * 2); }
    ctx.globalAlpha = 1;
    const vw = w * mix(.15, .5, adv), v = ctx.createLinearGradient(0, 0, vw, 0); v.addColorStop(0, 'rgba(74,48,24,.95)'); v.addColorStop(.5, 'rgba(74,48,24,.6)'); v.addColorStop(1, 'rgba(74,48,24,0)'); ctx.fillStyle = v; ctx.fillRect(0, 0, vw, h);
  }

  // ---- 6. Evening ----
  function evening(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#3a2b3f'], [.5, '#a8604a'], [.85, '#e9a25c'], [1, '#f3c57a']], 0, h * .56);
    glow(ctx, w * .5, h * .56, m * .5, [255, 214, 150], .5);
    dunes(ctx, w, h, h * .56, h * .06, 3.4, 41, '#8a5a3a', '#5e3b26');
    const rx = w * mix(1.15, .72, smooth(k)), rw = m * .12;
    ctx.fillStyle = '#7a4e31'; ctx.beginPath(); ctx.ellipse(rx, h * .62, rw, rw * .18, 0, Math.PI, TAU); ctx.fill();
    dunes(ctx, w, h, h * .74, h * .1, 2, 53, '#5c3a26', '#3a2317');
    const px = w * mix(.2, .44, seg(k, 0, .6)), py = crestY(w, h * .74, h * .1, 2, 53, px);
    human(ctx, px, py + 1, m * .05, { walk: k < .6 ? k * 9 : null, color: '#140a06', coat: .8 });
    if (k > .6) thumper(ctx, px + m * .06, crestY(w, h * .74, h * .1, 2, 53, px + m * .06), m * .055, t, '#140a06');
  }

  SCENES.ride = {
    len: 1050,
    rest: .42,
    init(el, st) {
      st.k = kit(el, {
        label: 'A small figure calls a sandworm with a thumper, hooks onto it as it passes and rides it; a black-and-white arena under a black sun; worms come out of a storm; one figure walks away.',
        kicker: 'Desert power',
        readout: ['Speed'],
        beats: [
          [.01, .14, 'A thumper, a ridge of sand, two hooks. To become Fremen he has to do this once.'],
          [.16, .29, 'The worm that answers is enormous.'],
          [.31, .51, 'And stands.'],
          [.53, .71, 'Giedi Prime. Under a black sun there is no colour.'],
          [.73, .87, 'The Fremen come out of the storm on sandworms.'],
          [.89, 1.01, 'The Emperor kneels. Chani walks away, and calls a worm of her own.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      if (p < .3 || p >= .52) st.k.read(0, '—');
      shots(ctx, w, h, p, t, [
        [0, .15, call], [.15, .3, pass], [.3, .52, (c, a, b, k, tt) => riding(c, a, b, k, tt, st)], [.52, .72, arena], [.72, .88, storm], [.88, 1, evening],
      ]);
      if (cross(st, 'brk', p, .16)) Sound.thump(44, .8);
      if (cross(st, 'horn', p, .74)) Sound.horn(49, 5, .2);
      st.k.beat(p);
    },
  };

  // The thumper's slow beat under the wind.
  Sound.beds.ride = function (c) {
    return this.bed(1, (k) => {
      const [, f] = k.noise('bandpass', 380, .6, .1);
      k.lfo(f.frequency, .08, 140);
      k.every(1200, () => { this.blip(k.out, 90, 42, .32, .5); });
    });
  };
}
