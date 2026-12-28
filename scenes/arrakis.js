// Dune (2021). Five shots, cut with dips to black:
//   1 Caladan     grey sea and rain; three great ships rise out of the water and climb into the cloud
//   2 Arrakis     the open desert from the air; an ornithopter crosses it, wings beating, shadow on the dunes
//   3 Wormsign    a spice harvester works the sand; a ripple comes for it; the carryall above it fails; the crew runs
//   4 The maw     the sand opens under the harvester in a ring of teeth, and it is gone
//   5 Night       two people on a dune crest under two moons; on the next ridge, others are standing
// Sizes hang on m = min(w, h), so the same picture holds on a phone. The worm, the ornithopter and the harvester
// are drawn from Frank Herbert's descriptions, not from any film's designs.
{
  const DUST = sprite([[0, 'rgba(196,108,52,.55)'], [.5, 'rgba(196,108,52,.2)'], [1, 'rgba(196,108,52,0)']]);
  const SPRAY = sprite([[0, 'rgba(226,232,236,.6)'], [1, 'rgba(226,232,236,0)']]);
  const PALE = sprite([[0, 'rgba(240,214,170,.7)'], [.5, 'rgba(240,214,170,.22)'], [1, 'rgba(240,214,170,0)']]);

  // An ornithopter in profile, nose to the right: a glass-nosed pod on a long tail, carried by three pairs of blades.
  function thopter(ctx, x, y, s, t, col, beat = 1) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = ctx.strokeStyle = col;
    ctx.beginPath(); ctx.moveTo(s * 1.15, 0); ctx.quadraticCurveTo(s * .95, -s * .36, s * .15, -s * .3);
    ctx.lineTo(-s * 1.9, -s * .05); ctx.lineTo(-s * 1.9, s * .03); ctx.lineTo(s * .25, s * .22); ctx.quadraticCurveTo(s, s * .2, s * 1.15, 0); ctx.fill();
    ctx.lineWidth = Math.max(1, s * .05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * .45, s * .2); ctx.lineTo(s * .62, s * .44); ctx.moveTo(-s * .25, s * .16); ctx.lineTo(-s * .38, s * .44); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const root = s * (.35 - i * .42), flap = Math.sin(t * 34 + i * 2.1) * .42 * beat;
      for (const side of [-1, 1]) {
        const a = -Math.PI / 2 - .75 + side * (.42 + flap);
        ctx.globalAlpha = side < 0 ? .55 : 1;
        ctx.beginPath(); ctx.moveTo(root - s * .06, -s * .26); ctx.lineTo(root + Math.cos(a) * s * 2.3, -s * .26 + Math.sin(a) * s * 2.3); ctx.lineTo(root + s * .06, -s * .26); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  // A harvester: a factory on tracks, with an intake at the front and a stack that throws the spice dust up.
  function harvester(ctx, x, y, s, col, dark) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = dark; ctx.fillRect(-s * 1.55, -s * .2, s * 3.1, s * .2);
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-s * 1.4 + i * s * .35, -s * .08, s * .1, 0, TAU); ctx.fill(); }
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-s * 1.5, -s * .2); ctx.lineTo(-s * 1.5, -s * .78); ctx.lineTo(-s * .9, -s * .98); ctx.lineTo(s * .7, -s * .98); ctx.lineTo(s * 1.25, -s * .7); ctx.lineTo(s * 1.6, -s * .32); ctx.lineTo(s * 1.6, -s * .2); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * .5, -s * 1.3, s * .34, s * .34); ctx.fillRect(s * .1, -s * 1.16, s * .5, s * .2);
    ctx.fillStyle = dark;
    for (let i = 0; i < 7; i++) ctx.fillRect(-s * 1.3 + i * s * .32, -s * .62, s * .2, s * .1);
    ctx.fillRect(s * 1.05, -s * .5, s * .5, s * .08);
    ctx.restore();
  }
  // A rising plume from (x, y): soft puffs carried up and to the left by the wind.
  function plume(ctx, img, x, y, s, t, n = 9, lean = -1) {
    for (let i = 0; i < n; i++) {
      const u = ((t * .12 + i / n) % 1), r = s * (.5 + u * 2.4);
      ctx.globalAlpha = (1 - u) * .9;
      ctx.drawImage(img, x + lean * u * s * 3.2 - r, y - u * s * 4.2 - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
  // Dunes: combed ridges, lit from the left. Each layer is a ridge with a darker lee side drawn under its crest.
  function dunes(ctx, w, h, y, amp, freq, seed, lit, lee, shift) {
    ridge(ctx, w, h, y, amp, freq, seed, lit, shift);
    ctx.save(); ctx.globalAlpha = .5; ridge(ctx, w, h, y + amp * .28, amp * .9, freq, seed + .06, lee, shift); ctx.restore();
  }
  const crestY = (w, y, amp, freq, seed, x, shift = 0) => { const u = (x / w + shift) * freq + seed; return y - amp * (noise1(u) * .65 + noise1(u * 2.7 + 9) * .25 + noise1(u * 7.1 + 3) * .1); };

  // ---- 1. Caladan ----
  function caladan(ctx, w, h, k, t) {
    const m = Math.min(w, h), sea = h * .66;
    sky(ctx, w, h, [[0, '#3a4447'], [.55, '#6f7b7d'], [1, '#56605f']], 0, sea);
    // three ships, far to near: each a long dark hull that breaks the surface and keeps rising
    [[.74, .5, .1, 0], [.5, .78, .16, .12], [.3, 1.15, .24, .26]].forEach(([fx, sc, wd, lag]) => {
      const up = smooth(seg(k, lag, lag + .7)), bw = w * wd * (w < h ? 1.5 : 1), bh = bw * .3;
      const y = sea + bh * .9 - up * (h * .55 * sc + bh);
      ctx.fillStyle = `rgb(${30 + sc * 8 | 0},${36 + sc * 8 | 0},${38 + sc * 8 | 0})`;
      ctx.beginPath(); ctx.ellipse(w * fx, y, bw / 2, bh / 2, 0, 0, TAU); ctx.fill();
      ctx.fillRect(w * fx - bw * .34, y - bh * .1, bw * .68, bh * .5);
      // water pouring off the hull while it is still low
      const wet = (1 - seg(up, .25, .95)) * seg(up, .02, .2);
      if (wet > 0) {
        ctx.strokeStyle = `rgba(214,224,226,${(.5 * wet).toFixed(3)})`; ctx.lineWidth = Math.max(1, m * .002);
        ctx.beginPath();
        for (let i = 0; i < 26; i++) { const x = w * fx - bw * .46 + (i / 25) * bw * .92, y0 = y + bh * .3 * Math.cos(((i / 25) - .5) * 3), fall = ((t * .9 + i * .37) % 1); ctx.moveTo(x, y0 + fall * (sea - y0) * .2); ctx.lineTo(x, Math.min(sea, y0 + (fall * .2 + .8) * (sea - y0))); }
        ctx.stroke();
        ctx.globalAlpha = wet; ctx.drawImage(SPRAY, w * fx - bw * .7, sea - bh * .5, bw * 1.4, bh);
        ctx.globalAlpha = 1;
      }
    });
    fog(ctx, w, sea - h * .3, h * .22, [150, 162, 164], .55);
    // the sea, and the cliff with the household watching from it
    const g = ctx.createLinearGradient(0, sea, 0, h); g.addColorStop(0, '#55625f'); g.addColorStop(1, '#1b2423'); ctx.fillStyle = g; ctx.fillRect(0, sea, w, h - sea);
    ctx.strokeStyle = 'rgba(200,214,214,.16)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 40; i++) { const y = sea + (i / 40) ** 1.7 * (h - sea), x = ((hash(i) + t * .01 * (1 + i * .1)) % 1) * w, l = w * (.03 + hash(i + 9) * .08); ctx.moveTo(x, y); ctx.lineTo(x + l, y); }
    ctx.stroke();
    ctx.fillStyle = '#0d1211';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * .6); ctx.lineTo(w * .1, h * .585); ctx.lineTo(w * .2, h * .6); ctx.lineTo(w * .24, h * .68); ctx.lineTo(w * .21, h * .86); ctx.lineTo(w * .27, h); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 6; i++) human(ctx, w * (.045 + i * .028), h * (.6 - Math.sin(i * 1.2) * .004), m * .03, { color: '#0d1211', coat: .9 });
    flecks(ctx, w, h, { n: 260, seed: 5, color: 'rgba(214,224,226,.42)', size: 1, fall: 1.5, drift: -.3, len: m * .04, t });
  }

  // ---- 2. Arrakis from the air ----
  function desert(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#c9a36a'], [.5, '#e9cf9f'], [1, '#f3e2bd']], 0, h * .46);
    ctx.drawImage(PALE, w * .68 - m * .5, h * .14 - m * .5, m, m);
    dunes(ctx, w, h, h * .46, h * .05, 5, 2, '#d7b279', '#b98f58', k * .12);
    dunes(ctx, w, h, h * .56, h * .08, 3.4, 11, '#cfa367', '#a87c47', k * .3);
    fog(ctx, w, h * .5, h * .06, [243, 226, 189], .6);
    dunes(ctx, w, h, h * .72, h * .13, 2.2, 23, '#c39558', '#92683a', k * .7);
    // wind combing sand off the near crest
    ctx.strokeStyle = 'rgba(243,226,189,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 30; i++) { const x = ((hash(i * 3) + t * .05 + k * .7) % 1) * w, y = crestY(w, h * .72, h * .13, 2.2, 23, x, k * .7); ctx.moveTo(x, y); ctx.lineTo(x + m * .05, y - m * .012); }
    ctx.stroke();
    // the ornithopter and the shadow it drags over the sand
    const x = w * mix(-.12, 1.1, k), y = h * (.3 + Math.sin(k * 6) * .02), s = m * .05;
    ctx.fillStyle = 'rgba(70,42,18,.3)'; ctx.beginPath(); ctx.ellipse(x - m * .14, h * .8, s * 1.6, s * .22, 0, 0, TAU); ctx.fill();
    thopter(ctx, x, y, s, t, '#2a1c10');
  }

  // ---- 3. The harvester, and what is coming ----
  function wormsign(ctx, w, h, k, t, st) {
    const m = Math.min(w, h), gy = h * .7, hx = w * .62, s = m * .075;
    sky(ctx, w, h, [[0, '#b98d55'], [.6, '#e6c58e'], [1, '#efd8a8']], 0, h * .52);
    dunes(ctx, w, h, h * .52, h * .05, 4, 31, '#d2a96d', '#b0854f');
    // the ripple: a swell that travels through the far dunes towards the machine
    const rx = mix(-.1, .5, smooth(k)) * w, ry = mix(h * .53, gy - s * .1, smooth(k)), rw = m * mix(.05, .2, k);
    ctx.fillStyle = '#c59a5c'; ctx.beginPath(); ctx.ellipse(rx, ry, rw, rw * .16, 0, Math.PI, TAU); ctx.fill();
    ctx.globalAlpha = .7; ctx.drawImage(PALE, rx - rw * 1.4, ry - rw * .7, rw * 2.2, rw); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(120,80,40,.5)'; ctx.lineWidth = Math.max(1, m * .003); ctx.beginPath(); ctx.moveTo(rx - rw, ry); ctx.lineTo(rx - rw * 3.5, ry - (ry - h * .53) * .25); ctx.stroke();
    dunes(ctx, w, h, gy, h * .04, 2, 43, '#c8995b', '#9c7140');
    plume(ctx, DUST, hx - s * .35, gy - s * 1.3, s * .5, t);
    harvester(ctx, hx, gy, s, '#3b2a1b', '#1e140c');
    // the carryall: it hangs over the machine, drops a line, and slides away
    const gone = smooth(seg(k, .55, .9)), cx = hx + gone * w * .5, cy = gy - s * 3.4 - gone * h * .2 + Math.sin(t * 1.3) * 2;
    ctx.fillStyle = '#2b1e12'; ctx.fillRect(cx - s * 1.5, cy, s * 3, s * .24); ctx.fillRect(cx - s * 1.8, cy - s * .12, s * .5, s * .46); ctx.fillRect(cx + s * 1.3, cy - s * .12, s * .5, s * .46);
    ctx.strokeStyle = '#2b1e12'; ctx.lineWidth = Math.max(1, m * .002); ctx.beginPath();
    [-1.1, -.4, .4, 1.1].forEach((o, i) => { const cut = i === 2 ? seg(k, .45, .55) : gone; ctx.moveTo(cx + o * s, cy + s * .24); ctx.lineTo(mix(hx + o * s * .9, cx + o * s + s * .3, cut), mix(gy - s, cy + s * 1.2, cut)); });
    ctx.stroke();
    // the Duke's ornithopter on the sand, and the crew running for it
    const tx = w * .9, run = seg(k, .58, 1);
    thopter(ctx, tx, gy - s * .46, s * .5, t, '#24180e', .15 + run * .85);
    for (let i = 0; i < 9; i++) { const fx = mix(hx + s * (1.2 - i * .28), tx - s * .6, c01(run * 1.25 - i * .03)); human(ctx, fx, gy + s * .03 + (i % 3) * 2, s * .36, { walk: run * 14 + i * .3, color: '#1a100a' }); }
    st.k.read(0, `${mix(12, .4, smooth(k)).toFixed(1)} km`);
  }

  // ---- 4. The maw ----
  function maw(ctx, w, h, k, t) {
    const m = Math.min(w, h), cx = w * .5, cy = h * .62, R = m * mix(.12, .62, smooth(seg(k, 0, .7))), ry = R * .42, open = smooth(seg(k, .1, .6));
    sky(ctx, w, h, [[0, '#b58a54'], [1, '#e2c28c']], 0, h * .4);
    dunes(ctx, w, h, h * .4, h * .05, 3, 51, '#cfa468', '#ab8049');
    ctx.fillStyle = '#c1935a'; ctx.fillRect(0, h * .46, w, h);
    // the funnel: sand sliding in from every side
    const g = ctx.createRadialGradient(cx, cy, R * .5, cx, cy, R * 2.1);
    g.addColorStop(0, '#6e4b28'); g.addColorStop(.5, '#a87a45'); g.addColorStop(1, 'rgba(193,147,90,0)');
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, .42); ctx.translate(-cx, -cy); ctx.fillStyle = g; ctx.fillRect(cx - R * 2.2, cy - R * 2.2, R * 4.4, R * 4.4); ctx.restore();
    const teeth = (from, to) => {
      ctx.fillStyle = '#e9dcc0';
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * TAU; if (!(a >= from && a < to)) continue;
        const len = R * (.22 + .2 * hash(i)) * open, wd = .028;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - wd) * R, cy + Math.sin(a - wd) * ry); ctx.lineTo(cx + Math.cos(a) * (R - len), cy + Math.sin(a) * (ry - len * .42)); ctx.lineTo(cx + Math.cos(a + wd) * R, cy + Math.sin(a + wd) * ry); ctx.closePath(); ctx.fill();
      }
    };
    // the throat, then the far teeth, then the machine going in, then the near lip and teeth over it
    ctx.fillStyle = '#120a05'; ctx.beginPath(); ctx.ellipse(cx, cy, R * .98, ry * .98, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(150,96,50,.35)'; ctx.lineWidth = Math.max(1, m * .004);
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(cx, cy + ry * .12 * i, R * (1 - i * .17), ry * (1 - i * .17), 0, 0, TAU); ctx.stroke(); }
    teeth(Math.PI, TAU);
    const fall = seg(k, .3, .85), s = m * .075 * (1 - fall * .45);
    ctx.save(); ctx.translate(cx + R * .1 * (1 - fall), cy - ry * .45 + fall * ry * 1.5); ctx.rotate(fall * .9); harvester(ctx, 0, 0, s, '#3b2a1b', '#1e140c'); ctx.restore();
    ctx.strokeStyle = '#7a5530'; ctx.lineWidth = Math.max(2, R * .06); ctx.beginPath(); ctx.ellipse(cx, cy, R, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#120a05'; ctx.beginPath(); ctx.ellipse(cx, cy, R * .98, ry * .98, 0, 0, Math.PI); ctx.lineTo(cx - R * .98, cy); ctx.globalAlpha = seg(fall, .55, .8); ctx.fill(); ctx.globalAlpha = 1;
    teeth(0, Math.PI);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + t * .05, r = R * (1.05 + .25 * hash(i + 3)), d = R * (.3 + .3 * hash(i)); ctx.globalAlpha = .55 * open; ctx.drawImage(DUST, cx + Math.cos(a) * r - d, cy + Math.sin(a) * r * .42 - d * 1.2, d * 2, d * 2); }
    ctx.globalAlpha = 1;
    // the ornithopter climbing out through the dust, and one figure for scale on the rim
    thopter(ctx, w * mix(.56, .92, k), h * mix(.5, .1, k), m * .028, t, '#24180e');
    human(ctx, cx - R * 1.5, cy + ry * .2, m * .022, { color: '#1a100a' });
  }

  // ---- 5. Night ----
  function night(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#060a14'], [.7, '#14223a'], [1, '#22324a']], 0, h * .7);
    flecks(ctx, w, h, { n: 240, seed: 12, color: '#dfe8ff', size: 1.3, bottom: .62, alpha: .9 });
    glow(ctx, w * .72, h * .2, m * .2, [200, 214, 255], .25); ctx.fillStyle = '#e4ebff'; ctx.beginPath(); ctx.arc(w * .72, h * .2, m * .035, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b9c4e4'; ctx.beginPath(); ctx.arc(w * .82, h * .3, m * .016, 0, TAU); ctx.fill();
    dunes(ctx, w, h, h * .58, h * .09, 2.6, 61, '#1c2a44', '#0f1a2e');
    const others = seg(k, .45, .8);
    for (let i = 0; i < 11; i++) { const x = w * (.52 + i * .04); ctx.globalAlpha = c01(others * 3 - i * .15); human(ctx, x, crestY(w, h * .58, h * .09, 2.6, 61, x) + 1, m * .03, { color: '#060b16', coat: 1 }); }
    ctx.globalAlpha = 1;
    dunes(ctx, w, h, h * .78, h * .12, 1.7, 71, '#16223a', '#0a1220');
    const px = w * mix(.2, .3, k);
    human(ctx, px, crestY(w, h * .78, h * .12, 1.7, 71, px) + 1, m * .045, { walk: k * 5, color: '#03060c', coat: .5 });
    human(ctx, px + m * .035, crestY(w, h * .78, h * .12, 1.7, 71, px + m * .035) + 1, m * .042, { walk: k * 5 + .4, color: '#03060c', coat: 1 });
  }

  // the two later Dune scenes draw the same desert with these
  var DUNE = { dunes, crestY, thopter, plume, DUST, PALE };

  SCENES.arrakis = {
    len: 1050,
    rest: .5,
    init(el, st) {
      st.k = kit(el, {
        label: 'Ships rise out of a grey sea; an ornithopter crosses open desert; a sandworm swallows a spice harvester; two people stand on a dune at night.',
        kicker: 'Wormsign',
        readout: ['Wormsign'],
        beats: [
          [.01, .16, 'Caladan. House Atreides leaves a world of water.'],
          [.17, .33, 'Arrakis: the only source of spice, and no rain.'],
          [.35, .46, 'A harvester is working the open sand. Something is coming for it.'],
          [.47, .58, 'The carryall fails. The crew runs for the ornithopter.'],
          [.6, .8, 'The worm takes the harvester whole.'],
          [.82, 1.01, 'Night. Mother and son alone in the deep desert. They are not alone.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      if (p < .34 || p >= .58) st.k.read(0, '—');
      shots(ctx, w, h, p, t, [
        [0, .165, caladan], [.165, .34, desert], [.34, .59, (c, a, b, k, tt) => wormsign(c, a, b, k, tt, st)], [.59, .81, maw], [.81, 1, night],
      ]);
      if (cross(st, 'maw', p, .62)) Sound.thump(48, .8);
      st.k.beat(p);
    },
  };

  // Desert wind, and a slow pulse far underneath it.
  Sound.beds.arrakis = function () {
    return this.bed(.6, (k) => {
      const [, f] = k.noise('bandpass', 420, .6, .12);
      k.lfo(f.frequency, .09, 160);
      const [, v] = k.osc('sine', 46, .1);
      k.lfo(v.gain, .45, .08);
    });
  };
}
