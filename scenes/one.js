// Incendies (2010). Seven shots, cut with dips to black:
//   1 The will      a notary's desk from above: a will, and two sealed envelopes that slide into place
//   2 The journey   a map: two dotted paths leave a northern city, cross the sea and climb into dry hills
//   3 The bus       a desert road at dusk; a bus stopped across it, burning; one woman on her knees in front of it
//   4 The prison    a long wall of barred windows on a bare hill, one of them lit, and a voice going out of it in rings
//   5 The pool      under water in a public pool: lane lines, swimmers' legs, and a heel with three dots on it
//   6 The sum       the two paths bend together into one line and one point; 1 + 1 = 2 corrects itself to 1
//   7 The chair     the two envelopes, one on the other, in front of one empty chair
{
  const SMOKE = sprite([[0, 'rgba(14,10,8,.8)'], [.5, 'rgba(14,10,8,.4)'], [1, 'rgba(14,10,8,0)']]);
  const FIRE = sprite([[0, 'rgba(255,214,120,.95)'], [.35, 'rgba(255,120,30,.6)'], [1, 'rgba(226,60,20,0)']]);

  function envelope(ctx, x, y, s, rot, label) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-s + 5, -s * .62 + 7, s * 2, s * 1.24);
    ctx.fillStyle = '#efe4cc'; ctx.fillRect(-s, -s * .62, s * 2, s * 1.24);
    ctx.strokeStyle = '#c9b993'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s, -s * .62); ctx.lineTo(0, s * .08); ctx.lineTo(s, -s * .62); ctx.stroke();
    ctx.fillStyle = '#9c2a1c'; ctx.beginPath(); ctx.arc(0, s * .08, s * .13, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5a4a32'; ctx.font = `italic 400 ${s * .16}px Newsreader, Georgia, serif`; ctx.textAlign = 'center'; ctx.fillText(label, 0, s * .46);
    ctx.restore();
  }

  // ---- 1. The will ----
  function desk(ctx, w, h, k, t) {
    const m = Math.min(w, h), s = Math.min(m * .2, w * .2);
    ctx.fillStyle = '#3a2414'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(20,10,4,${.05 + hash(i) * .1})`; ctx.fillRect(0, hash(i + 3) * h, w, 1 + hash(i + 5) * 3); }
    glow(ctx, w * .5, h * .4, m * .9, [255, 196, 120], .28);
    // the will, with its lines of writing
    const xc = w > h ? w * .6 : w * .5;
    ctx.save(); ctx.translate(xc, h * .32); ctx.rotate(-.04);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-s * .9 + 6, -s * 1.1 + 8, s * 1.8, s * 2.2); ctx.fillStyle = '#f3ead6'; ctx.fillRect(-s * .9, -s * 1.1, s * 1.8, s * 2.2);
    ctx.fillStyle = '#8a7a5e'; for (let i = 0; i < 16; i++) ctx.fillRect(-s * .7, -s * .9 + i * s * .115, s * 1.4 * (.6 + hash(i + 11) * .4), 1.5);
    ctx.restore();
    const a = smooth(seg(k, .1, .5)), b = smooth(seg(k, .35, .8));
    envelope(ctx, mix(-s * 1.5, xc - s * 1.05, a), h * (w > h ? .7 : .62), s, mix(-.5, -.06, a), 'To the father');
    envelope(ctx, mix(w + s * 1.5, xc + s * 1.05, b), h * (w > h ? .7 : .62), s, mix(.5, .05, b), 'To the brother');
  }

  // The two routes on the map, as points 0→1: from the city, over the sea, into the hills.
  const ROUTE = [
    (u) => [mix(.14, .78, u) + Math.sin(u * 5) * .02, mix(.2, .6, u) - Math.sin(u * 3.1) * .08],
    (u) => [mix(.14, .86, u) + Math.sin(u * 4) * .015, mix(.2, .78, u) + Math.sin(u * 2.6) * .07],
  ];
  function dotted(ctx, w, h, f, upTo, col, size) {
    ctx.fillStyle = col;
    for (let i = 0; i <= 60 * upTo; i++) { const [x, y] = f(i / 60); ctx.beginPath(); ctx.arc(x * w, y * h, size, 0, TAU); ctx.fill(); }
  }

  // ---- 2. The journey ----
  function journey(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    ctx.fillStyle = '#2f4a52'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1; for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(w * i / 12, 0); ctx.lineTo(w * i / 12, h); ctx.moveTo(0, h * i / 12); ctx.lineTo(w, h * i / 12); ctx.stroke(); }
    // two shores: a cold one at the top left, a dry one at the bottom right
    ctx.fillStyle = '#b9b7a4'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * .5, 0); for (let i = 0; i <= 20; i++) ctx.lineTo(w * (.5 - i * .025) + noise1(i * .7) * m * .06, h * (i * .022) + noise1(i * .9 + 4) * m * .04); ctx.lineTo(0, h * .5); ctx.fill();
    ctx.fillStyle = '#c8a26a'; ctx.beginPath(); ctx.moveTo(w, h); ctx.lineTo(w * .3, h); for (let i = 0; i <= 20; i++) ctx.lineTo(w * (.36 + i * .034) + noise1(i * .8 + 9) * m * .07, h * (.96 - i * .034) + noise1(i + 14) * m * .05); ctx.lineTo(w, h * .22); ctx.fill();
    ctx.fillStyle = 'rgba(140,100,54,.5)'; for (let i = 0; i < 30; i++) { const x = w * (.55 + hash(i) * .42), y = h * (.45 + hash(i + 4) * .5); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + m * .02, y - m * .028); ctx.lineTo(x + m * .04, y); ctx.fill(); }
    ctx.fillStyle = '#20282a'; ctx.beginPath(); ctx.arc(w * .14, h * .2, m * .012, 0, TAU); ctx.fill(); ctx.strokeStyle = '#20282a'; ctx.beginPath(); ctx.arc(w * .14, h * .2, m * .022, 0, TAU); ctx.stroke();
    dotted(ctx, w, h, ROUTE[0], smooth(seg(k, .05, .8)), '#fff4dc', m * .004);
    dotted(ctx, w, h, ROUTE[1], smooth(seg(k, .25, 1)), '#e2572b', m * .004);
  }

  // ---- 3. The bus ----
  function bus(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .74, bx = w * .58, s = Math.min(m * .3, w * .3), burn = smooth(seg(k, .12, .6));
    sky(ctx, w, h, [[0, '#2a2440'], [.5, '#8a4a3a'], [.85, '#e08a3c'], [1, '#f0b860']], 0, gy);
    ridge(ctx, w, h, h * .62, h * .1, 2.6, 8, '#5a3524');
    ridge(ctx, w, h, h * .7, h * .05, 4, 19, '#3f2418');
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, '#6a4326'); g.addColorStop(1, '#22140c'); ctx.fillStyle = g; ctx.fillRect(0, gy - 2, w, h);
    ctx.fillStyle = '#2a1b12'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * .3, gy); ctx.lineTo(w * .9, gy); ctx.lineTo(w, h * .84); ctx.lineTo(w, h); ctx.fill();
    // the smoke: a tall black column leaning with the wind
    for (let i = 0; i < 22; i++) { const u = ((t * .05 + i / 22) % 1), d = s * (.25 + u * 1.1); ctx.globalAlpha = (1 - u * .7) * burn; ctx.drawImage(SMOKE, bx - u * s * 2.2 + Math.sin(i * 2 + t * .3) * s * .08 - d, gy - s * .5 - u * h * .7 - d, d * 2, d * 2); }
    ctx.globalAlpha = 1;
    // the bus, side on, and the fire inside its windows
    ctx.fillStyle = '#17100c'; ctx.fillRect(bx - s, gy - s * .52, s * 2, s * .44); ctx.fillRect(bx - s * .94, gy - s * .6, s * 1.88, s * .1);
    ctx.beginPath(); ctx.arc(bx - s * .6, gy - s * .06, s * .09, 0, TAU); ctx.arc(bx + s * .6, gy - s * .06, s * .09, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) { const x = bx - s * .88 + i * s * .2; ctx.fillStyle = '#3a2a22'; ctx.fillRect(x, gy - s * .46, s * .15, s * .17); const f = burn * (.6 + .4 * Math.sin(t * 9 + i * 1.7)); ctx.globalAlpha = f; ctx.drawImage(FIRE, x - s * .08, gy - s * .58 - f * s * .12, s * .31, s * .4); ctx.globalAlpha = 1; }
    glow(ctx, bx, gy - s * .3, s * 1.8, [255, 140, 50], .3 * burn);
    for (let i = 0; i < 40; i++) { const u = (t * .3 + hash(i)) % 1; ctx.fillStyle = `rgba(255,190,90,${((1 - u) * burn).toFixed(3)})`; ctx.fillRect(bx + (hash(i + 3) - .5) * s * 1.8 - u * s * .8, gy - s * .5 - u * s * 1.8, 2, 2); }
    // one woman on her knees on the road
    const wx = w * .22, wy = gy + m * .07, q = m * .07;
    ctx.fillStyle = '#0a0605'; ctx.beginPath(); ctx.ellipse(wx + q * .2, wy, q * .34, q * .1, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx - q * .12, wy - q * .05); ctx.lineTo(wx - q * .1, wy - q * .62); ctx.lineTo(wx + q * .12, wy - q * .62); ctx.lineTo(wx + q * .2, wy - q * .05); ctx.fill();
    ctx.beginPath(); ctx.arc(wx + q * .01, wy - q * .74, q * .1, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(10,6,5,.3)'; ctx.beginPath(); ctx.ellipse(wx - q * .9, wy + q * .04, q * 1.1, q * .06, 0, 0, TAU); ctx.fill();
  }

  // ---- 4. The prison ----
  function prison(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .7;
    sky(ctx, w, h, [[0, '#0a0d18'], [1, '#2a2632']], 0, gy);
    flecks(ctx, w, h, { n: 140, seed: 8, color: '#dfe2f0', bottom: .5, alpha: .8 });
    ridge(ctx, w, h, h * .6, h * .1, 2, 31, '#1c1820');
    ctx.fillStyle = '#16121a'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, gy); ctx.quadraticCurveTo(w * .5, gy - h * .16, w, gy); ctx.lineTo(w, h); ctx.fill();
    // the wall, and the one window that is lit
    const wx = w * .14, ww = w * .72, wy = gy - h * .26, wh = h * .2, cols = w > h ? 14 : 8, lit = [1, Math.floor(cols * .64)];
    ctx.fillStyle = '#2b262c'; ctx.fillRect(wx, wy, ww, wh); ctx.fillStyle = '#211c22'; ctx.fillRect(wx - ww * .02, wy - wh * .08, ww * 1.04, wh * .08);
    let lx = 0, ly = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) {
      const x = wx + ww * ((c + .5) / cols), y = wy + wh * (.2 + r * .28), bw = ww / cols * .34, bh = wh * .15, on = r === lit[0] && c === lit[1];
      ctx.fillStyle = on ? '#ffd27a' : '#0c0a0e'; ctx.fillRect(x - bw / 2, y - bh / 2, bw, bh);
      ctx.fillStyle = '#2b262c'; ctx.fillRect(x - 1, y - bh / 2, 2, bh);
      if (on) { lx = x; ly = y; }
    }
    glow(ctx, lx, ly, m * .12, [255, 210, 122], .5);
    // her voice, going out over the valley
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) { const u = ((t * .12 + i / 7) % 1), r = m * (.03 + u * .9); ctx.globalAlpha = (1 - u) * .55 * seg(k, 0, .2); ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }

  // ---- 5. The pool ----
  function pool(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#bfe6ec'], [1, '#4d9db0']]);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,255,255,.14)'; const x = w * (i / 8) + Math.sin(t * .6 + i) * m * .03; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + m * .09, 0); ctx.lineTo(x + m * .2 + Math.sin(t + i) * 9, h); ctx.lineTo(x + m * .05, h); ctx.fill(); }
    ctx.fillStyle = '#2b6f86'; for (let i = 1; i < 6; i++) ctx.fillRect(0, h * (.42 + i * .1), w, m * .008 * (1 + i * .25));
    // swimmers' legs, kicking, up at the surface
    for (let i = 0; i < 5; i++) { const x = ((hash(i * 4) + t * .02 * (1 + i * .2) + k * .2) % 1.2 - .1) * w, y = h * .03, s = m * .16; ctx.strokeStyle = '#d8b9a0'; ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [0, Math.PI]) { const a = Math.sin(t * 6 + i + d) * .35; ctx.moveTo(x, y); ctx.lineTo(x - s * .45, y + s * .12 + a * s * .3); ctx.lineTo(x - s * .9, y + s * .1 + a * s * .6); } ctx.stroke(); }
    // one foot hanging in the water from the edge: three dots on the heel
    const come = smooth(seg(k, .05, .5)), s = m * .46, fx = w * .6, fy = mix(-s * .5, h * .36, come);
    ctx.fillStyle = '#d9b99e'; ctx.beginPath();
    ctx.moveTo(fx - s * .11, -10); ctx.lineTo(fx - s * .11, fy); ctx.quadraticCurveTo(fx - s * .2, fy + s * .13, fx - s * .6, fy + s * .2); ctx.quadraticCurveTo(fx - s * .76, fy + s * .25, fx - s * .64, fy + s * .33);
    ctx.lineTo(fx + s * .06, fy + s * .35); ctx.quadraticCurveTo(fx + s * .2, fy + s * .33, fx + s * .17, fy + s * .18); ctx.quadraticCurveTo(fx + s * .1, fy + s * .06, fx + s * .11, fy); ctx.lineTo(fx + s * .11, -10); ctx.fill();
    ctx.fillStyle = '#1b2430'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = seg(k, .5 + i * .08, .6 + i * .08); ctx.beginPath(); ctx.arc(fx + s * .1, fy + s * (.1 + i * .075), s * .016, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e9f4f6'; ctx.fillRect(0, 0, w, m * .02);
  }

  // ---- 6. The sum ----
  function sum(ctx, w, h, k, t) {
    const m = Math.min(w, h), join = smooth(seg(k, .05, .55));
    ctx.fillStyle = '#080605'; ctx.fillRect(0, 0, w, h);
    const A = (u) => [mix(.08, .62, u), mix(mix(.28, .5, join), .5, u ** .7)], B = (u) => [mix(.08, .62, u), mix(mix(.72, .5, join), .5, u ** .7)];
    dotted(ctx, w, h, A, 1, '#fff4dc', m * .004); dotted(ctx, w, h, B, 1, '#e2572b', m * .004);
    if (join > .9) { ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = m * .005; ctx.beginPath(); ctx.moveTo(w * .62, h * .5); ctx.lineTo(w * mix(.62, .86, seg(k, .55, .75)), h * .5); ctx.stroke(); glow(ctx, w * .86, h * .5, m * .12, [255, 244, 220], seg(k, .72, .8)); }
    // 1 + 1 = 2, and the 2 closing into a 1
    const size = Math.min(m * .16, w * .15), fix = seg(k, .7, .9);
    ctx.font = `200 ${size}px Archivo, Helvetica, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3e6d6';
    ctx.globalAlpha = seg(k, .2, .35); ctx.fillText('1 + 1 =', w * .44, h * .82);
    ctx.globalAlpha = seg(k, .3, .42) * (1 - fix); ctx.fillText('2', w * .44 + size * 2.5, h * .82);
    ctx.globalAlpha = fix; ctx.fillStyle = '#e2572b'; ctx.fillText('1', w * .44 + size * 2.5, h * .82);
    ctx.globalAlpha = 1;
  }

  // ---- 7. The chair ----
  function chair(ctx, w, h, k, t) {
    const m = Math.min(w, h), s = Math.min(m * .18, w * .2), fy = h * .7;
    ctx.fillStyle = '#120b07'; ctx.fillRect(0, 0, w, h);
    glow(ctx, w * .5, h * .5, m * .8, [255, 196, 120], .22);
    ctx.fillStyle = '#3a2414'; ctx.fillRect(0, fy, w, h);
    // the chair, facing us, empty
    ctx.fillStyle = '#1e130b'; ctx.fillRect(w * .5 - s * .9, h * .2, s * 1.8, s * 1.9); ctx.fillStyle = '#2b1c10'; ctx.fillRect(w * .5 - s * .75, h * .2 + s * .15, s * 1.5, s * 1.5);
    ctx.fillStyle = '#1e130b'; ctx.fillRect(w * .5 - s * 1.05, h * .2 + s * 1.2, s * .2, s * .9); ctx.fillRect(w * .5 + s * .85, h * .2 + s * 1.2, s * .2, s * .9);
    const a = smooth(seg(k, .1, .6));
    envelope(ctx, w * .5 - s * .06, fy + s * .55, s, -.05, 'To the father');
    envelope(ctx, w * .5 + s * mix(1.9, .06, a), fy + s * mix(.6, .5, a), s, mix(.3, .04, a), 'To the brother');
  }

  SCENES.one = {
    len: 1000,
    rest: .4,
    init(el, st) {
      st.k = kit(el, {
        label: 'Two sealed envelopes on a notary’s desk; two dotted paths across a map; a bus burning on a desert road with a woman kneeling before it; a prison wall with one lit window; a heel with three dots, under water; a sum that corrects itself to one; an empty chair.',
        kicker: '1 + 1 = 1',
        beats: [
          [.01, .11, 'A notary reads a mother’s will. Her twins receive two envelopes: one for a father they believed dead, one for a brother they never knew of.'],
          [.13, .27, 'Jeanne goes first, to the country her mother left.'],
          [.29, .49, 'A bus is stopped on a desert road and set on fire. Nawal gets out alive.'],
          [.51, .63, 'In the prison of Kfar Ryat they call her the woman who sings. She is there for fifteen years.'],
          [.65, .75, 'A man with three dots tattooed on his heel.'],
          [.77, .91, 'One plus one. Can it make one?'],
          [.93, 1.01, 'Both envelopes are for the same man.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .12, desk], [.12, .28, journey], [.28, .5, bus], [.5, .64, prison], [.64, .76, pool], [.76, .92, sum], [.92, 1, chair]]);
      if (cross(st, 'sum', p, .875)) Sound.thump(58, .5);
      st.k.beat(p);
    },
  };

  // Hot wind, one low held note, and now and then a voice far off.
  Sound.beds.one = function (c) {
    return this.bed(1, (k) => {
      const [, f] = k.noise('bandpass', 520, .7, .09);
      k.lfo(f.frequency, .07, 180);
      k.osc('sine', 73.4, .07);
      k.every(7000, () => { this.vowel(k.out, 220, 2.4, .05, c.currentTime); });
    });
  };
}
