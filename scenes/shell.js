// Arrival (2016). Seven shots, cut with dips to black:
//   1 The valley   dawn in Montana: cloud pours over the ridge, a tall dark shell hangs over the field, an army camp
//   2 Under it     the underside fills the sky; a scissor lift carries four people in orange up to a square door
//   3 The shaft    the picture turns a quarter turn: they walk up what was the wall, towards a rectangle of light
//   4 The screen   white mist; two tall seven-limbed shapes come out of it and stand over the people
//   5 Ink          a cloud of ink pulls itself into a ring, again and again: each ring a different sentence
//   6 No beginning a point of light travels round the last ring; HANNAH is spelled from both ends at once
//   7 Leaving      the shell tips onto its side and turns to cloud. The empty valley.
// The rings are generated here from seeds; they are not the film's logograms and mean nothing.
{
  const INK = sprite([[0, 'rgba(12,14,15,.95)'], [.5, 'rgba(12,14,15,.75)'], [.85, 'rgba(12,14,15,.15)'], [1, 'rgba(12,14,15,0)']]);
  const MIST = sprite([[0, 'rgba(232,236,234,.6)'], [.5, 'rgba(232,236,234,.2)'], [1, 'rgba(232,236,234,0)']]);
  const ORANGE = '#d9622b';

  // The shell seen edge on: a tall lens, flat on one face. rot tips it over (radians), a fades it.
  function shell(ctx, x, y, H, rot = 0, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(-H * .11, 0, H * .05, 0); g.addColorStop(0, '#0c0f10'); g.addColorStop(.7, '#1b2022'); g.addColorStop(1, '#2c3335');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(H * .04, -H / 2); ctx.bezierCurveTo(-H * .16, -H * .3, -H * .16, H * .3, H * .04, H / 2); ctx.bezierCurveTo(H * .075, H * .2, H * .075, -H * .2, H * .04, -H / 2); ctx.fill();
    ctx.restore();
  }
  function valley(ctx, w, h, t) {
    const gy = h * .74;
    sky(ctx, w, h, [[0, '#7f8f96'], [.5, '#b3bfbd'], [1, '#cfd6cf']], 0, gy);
    ridge(ctx, w, h, h * .5, h * .16, 2.2, 4, '#6d7f7c');
    // the cloud that comes over the ridge and falls into the valley
    for (let i = 0; i < 14; i++) { const d = h * (.16 + hash(i) * .16), x = ((hash(i + 3) + t * .006 * (1 + hash(i))) % 1.2 - .1) * w, y = h * (.36 + hash(i + 7) * .14) + Math.sin(t * .2 + i) * 4; ctx.globalAlpha = .9; ctx.drawImage(MIST, x - d * 1.6, y - d * .5, d * 3.2, d * 1.2); }
    ctx.globalAlpha = 1;
    ridge(ctx, w, h, h * .62, h * .1, 3, 14, '#55685f');
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, '#6f8468'); g.addColorStop(1, '#33442f'); ctx.fillStyle = g; ctx.fillRect(0, gy - 2, w, h - gy + 2);
    return gy;
  }

  // ---- 1. The valley ----
  function arrive(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = valley(ctx, w, h, t), H = h * .5, sx = w * mix(.6, .56, k);
    ctx.fillStyle = 'rgba(20,30,22,.35)'; ctx.beginPath(); ctx.ellipse(sx, gy + h * .03, H * .2, h * .012, 0, 0, TAU); ctx.fill();
    shell(ctx, sx, gy - H / 2 - h * .02, H);
    fog(ctx, w, gy - h * .02, h * .05, [207, 214, 207], .55);
    // the camp: tents, trucks, a mast, people
    for (let i = 0; i < 9; i++) { const x = w * (.08 + i * .045), s = m * .022, y = gy + h * (.05 + (i % 3) * .025); ctx.fillStyle = '#e4e7e1'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * .7, y - s * .7); ctx.lineTo(x + s * .7, y - s * .7); ctx.lineTo(x + s, y); ctx.fill(); }
    ctx.fillStyle = '#2a3329'; for (let i = 0; i < 5; i++) ctx.fillRect(w * (.14 + i * .07), gy + h * .13, m * .035, m * .014);
    for (let i = 0; i < 14; i++) human(ctx, w * (.1 + hash(i) * .42), gy + h * (.06 + hash(i + 4) * .12), m * .016, { color: '#1b241b', walk: hash(i) > .5 ? t * .6 + i : null });
    // a helicopter coming in
    const hx = w * mix(-.1, .44, smooth(k)), hy = h * mix(.2, .4, k), s = m * .022;
    ctx.fillStyle = ctx.strokeStyle = '#1b2022'; ctx.beginPath(); ctx.ellipse(hx, hy, s, s * .45, 0, 0, TAU); ctx.fill(); ctx.fillRect(hx - s * 2.4, hy - s * .1, s * 1.6, s * .16);
    ctx.lineWidth = 1; ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(hx - s * 2 * Math.abs(Math.cos(t * 30)), hy - s * .6); ctx.lineTo(hx + s * 2 * Math.abs(Math.cos(t * 30)), hy - s * .6); ctx.stroke(); ctx.globalAlpha = 1;
  }

  // ---- 2. Under it ----
  function under(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .86;
    sky(ctx, w, h, [[0, '#9aa8a8'], [1, '#cfd6cf']]);
    // the underside: a black mass that takes the top of the picture, with the door in it
    const by = h * mix(.3, .42, k);
    ctx.fillStyle = '#111516'; ctx.beginPath(); ctx.moveTo(-w * .1, 0); ctx.lineTo(w * 1.1, 0); ctx.lineTo(w * 1.1, by * .5); ctx.quadraticCurveTo(w * .5, by * 1.25, -w * .1, by * .5); ctx.fill();
    const dw = m * .09, dx = w * .5 - dw / 2, dy = by * .86;
    ctx.fillStyle = '#e9ecea'; ctx.fillRect(dx, dy - dw * .3, dw, dw * .3); glow(ctx, w * .5, dy, m * .3, [233, 236, 234], .35);
    fog(ctx, w, gy - h * .03, h * .08, [207, 214, 207], .7);
    ctx.fillStyle = '#4f6149'; ctx.fillRect(0, gy, w, h - gy);
    // the scissor lift: a platform on a lattice that opens as it rises
    const top = mix(gy - m * .1, dy + m * .13, smooth(k)), lw = m * .11;
    ctx.strokeStyle = '#3b4247'; ctx.lineWidth = Math.max(1.5, m * .006); ctx.beginPath();
    const n = 5; for (let i = 0; i < n; i++) { const y0 = mix(gy, top, i / n), y1 = mix(gy, top, (i + 1) / n); ctx.moveTo(w * .5 - lw / 2, y0); ctx.lineTo(w * .5 + lw / 2, y1); ctx.moveTo(w * .5 + lw / 2, y0); ctx.lineTo(w * .5 - lw / 2, y1); }
    ctx.stroke();
    ctx.fillStyle = '#2b3136'; ctx.fillRect(w * .5 - lw * .7, top - m * .01, lw * 1.4, m * .014); ctx.fillRect(w * .5 - lw * .75, gy - m * .02, lw * 1.5, m * .03);
    for (let i = 0; i < 4; i++) human(ctx, w * .5 + (i - 1.5) * lw * .3, top - m * .01, m * .05, { color: ORANGE, coat: .2 });
    for (let i = 0; i < 6; i++) human(ctx, w * (.14 + i * .13), gy + m * .02, m * .045, { color: '#1b241b' });
  }

  // ---- 3. The shaft ----
  function shaft(ctx, w, h, k, t) {
    const m = Math.min(w, h), turn = -smooth(seg(k, .15, .75)) * Math.PI / 2;
    ctx.fillStyle = '#0b0d0e'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(turn);
    const S = Math.hypot(w, h) * .62, e = S * .13; // a square tunnel seen down its length; e is the far end's half size
    [['#15191a', [[-S, -S], [S, -S], [e, -e], [-e, -e]]], ['#1f2526', [[S, -S], [S, S], [e, e], [e, -e]]], ['#101314', [[S, S], [-S, S], [-e, e], [e, e]]], ['#1a1f20', [[-S, S], [-S, -S], [-e, -e], [-e, e]]]].forEach(([c, q]) => { ctx.fillStyle = c; poly(ctx, q); ctx.fill(); });
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) { const z = e + (S - e) * (i / 9) ** 2; ctx.strokeRect(-z, -z, z * 2, z * 2); }
    ctx.fillStyle = '#eef1ef'; ctx.fillRect(-e, -e, e * 2, e * 2); glow(ctx, 0, 0, e * 3.2, [238, 241, 239], .5);
    // four people walking away along the right-hand wall, which the turn makes into the floor
    for (let i = 0; i < 4; i++) { const u = mix(.42, .1, c01(k * 1.1 - i * .04)), z = e + (S - e) * u; ctx.save(); ctx.translate(z, (i - 1.5) * z * .2); ctx.rotate(-Math.PI / 2); human(ctx, 0, 0, z * .36, { color: ORANGE, walk: k * 10 + i * .3, coat: .2 }); ctx.restore(); }
    ctx.restore();
  }

  // One of them: a body high in the mist on seven long limbs.
  function heptapod(ctx, x, top, s, t, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ctx.strokeStyle = '#3a4245'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(x, top + s * .3, s * .3, s * .36, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const o = (i - 3) / 3, sway = Math.sin(t * .5 + i * 1.3) * s * .03, fx = x + o * s * .62 + sway, kx = x + o * s * .34;
      ctx.lineWidth = s * .1; ctx.beginPath(); ctx.moveTo(x + o * s * .16, top + s * .5); ctx.quadraticCurveTo(kx, top + s * .95, mix(kx, fx, .5), top + s * 1.25); ctx.stroke();
      ctx.lineWidth = s * .045; ctx.beginPath(); ctx.moveTo(mix(kx, fx, .5), top + s * 1.25); ctx.quadraticCurveTo(fx, top + s * 1.5, fx + o * s * .04, top + s * 1.9); ctx.stroke();
    }
    ctx.restore();
  }
  function screen(ctx, w, h, t) {
    sky(ctx, w, h, [[0, '#dfe3e0'], [.5, '#f1f3f1'], [1, '#cdd3cf']]);
    for (let i = 0; i < 12; i++) { const d = h * (.3 + hash(i) * .3), x = ((hash(i + 2) + t * .004 * (hash(i) - .5)) % 1) * w, y = h * (.1 + hash(i + 5) * .7); ctx.globalAlpha = .7; ctx.drawImage(MIST, x - d, y - d * .5, d * 2, d); }
    ctx.globalAlpha = 1;
  }

  // ---- 4. The screen ----
  function meet(ctx, w, h, k, t) {
    const m = Math.min(w, h), s = h * .34, come = smooth(seg(k, .1, .7));
    screen(ctx, w, h, t);
    heptapod(ctx, w * .36, h * mix(.02, .1, come), s, t, come * .8);
    heptapod(ctx, w * .66, h * mix(0, .06, come), s * 1.12, t + 2, come * .65);
    for (let i = 0; i < 10; i++) { const d = h * (.3 + hash(i + 20) * .3); ctx.globalAlpha = .55; ctx.drawImage(MIST, hash(i + 22) * w - d, h * (.35 + hash(i + 25) * .4) - d * .5, d * 2, d); }
    ctx.globalAlpha = 1;
    // the frame of the screen, and the people in front of it
    ctx.fillStyle = '#0d0f10'; ctx.fillRect(0, h * .88, w, h * .12); ctx.fillRect(0, 0, w * .04, h); ctx.fillRect(w * .96, 0, w * .04, h);
    for (let i = 0; i < 5; i++) human(ctx, w * (.4 + i * .05), h * .885, m * .06, { color: i === 2 ? ORANGE : '#b4501f', coat: .2 });
    const bx = w * .5 + m * .02, byy = h * .885 - m * .055; ctx.fillStyle = '#f4f5f3'; ctx.fillRect(bx, byy, m * .04, m * .028); ctx.strokeStyle = '#0d0f10'; ctx.lineWidth = 1; ctx.strokeRect(bx, byy, m * .04, m * .028);
  }

  // A ring of ink from a seed: its points round a circle, heavier where the blots are, with a few tendrils.
  function ring(seed) {
    const r = rng(seed), blots = Array.from({ length: 3 + Math.floor(r() * 4) }, () => ({ a: r() * TAU, wd: .12 + r() * .4, s: .6 + r() * 1.8 }));
    return Array.from({ length: 300 }, (_, i) => {
      const a = (i / 300) * TAU; let th = .32;
      blots.forEach((b) => { const d = Math.abs(((a - b.a + Math.PI * 3) % TAU) - Math.PI); th += b.s * Math.exp(-((d / b.wd) ** 2)); });
      return { a, th, rad: 1 + (r() - .5) * .045 * th, sx: (r() - .5) * 2.4, sy: -1.7 + (r() - .5) * 1.2, out: r() < .05 ? .15 + r() * .4 : 0 };
    });
  }
  const RINGS = [11, 23, 37, 41, 59].map(ring);
  // u: 0 a cloud, 1 a ring. fade: 1 → 0 as it dissolves.
  function drawRing(ctx, pts, cx, cy, R, u, fade) {
    const e = smooth(c01(u));
    pts.forEach((q, i) => {
      const lag = c01(e * 1.25 - (i % 7) * .035), x = cx + mix(q.sx, Math.cos(q.a) * q.rad, lag) * R, y = cy + mix(q.sy, Math.sin(q.a) * q.rad, lag) * R + (1 - fade) * R * .1 * Math.sin(i), z = R * .03 * q.th * mix(2.2, 1, lag) * (2 - fade);
      ctx.globalAlpha = mix(.18, .92, lag) * fade;
      ctx.drawImage(INK, x - z, y - z, z * 2, z * 2);
      if (q.out && lag > .9) for (let j = 1; j < 6; j++) { const rr = q.rad + q.out * (j / 5) * c01((lag - .9) * 10), zz = z * (1 - j / 7) * .7; ctx.drawImage(INK, cx + Math.cos(q.a + j * .012) * rr * R - zz, cy + Math.sin(q.a + j * .012) * rr * R - zz, zz * 2, zz * 2); }
    });
    ctx.globalAlpha = 1;
  }

  // ---- 5. Ink ----
  function ink(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    screen(ctx, w, h, t);
    heptapod(ctx, w * .5, -h * .28, h * .34, t, .35);
    const f = k * 4, i = Math.min(3, Math.floor(f)), u = f - i;
    drawRing(ctx, RINGS[i], w / 2, h * .52, m * .26, seg(u, 0, .55), 1 - seg(u, .82, 1));
  }

  // ---- 6. No beginning ----
  function loop(ctx, w, h, k, t) {
    const m = Math.min(w, h), R = m * .24, cx = w / 2, cy = h * .44;
    screen(ctx, w, h, t);
    drawRing(ctx, RINGS[4], cx, cy, R, seg(k, 0, .25), 1);
    const a = k * TAU * 1.5 - Math.PI / 2;
    glow(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, m * .06, [217, 98, 43], .9);
    ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, m * .008, 0, TAU); ctx.fill();
    // HANNAH, written from both ends towards the middle
    const size = Math.min(m * .09, w * .11), step = size * 1.12;
    ctx.font = `200 ${size}px Archivo, Helvetica, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#15181a';
    [...'HANNAH'].forEach((c, i) => { const pair = Math.min(i, 5 - i); ctx.globalAlpha = seg(k, .3 + pair * .16, .42 + pair * .16); ctx.fillText(c, cx + (i - 2.5) * step, h * .82); });
    ctx.globalAlpha = 1;
  }

  // ---- 7. Leaving ----
  function leave(ctx, w, h, k, t) {
    const gy = valley(ctx, w, h, t), H = h * .5, go = smooth(seg(k, .05, .7));
    shell(ctx, w * .56, gy - H / 2 - h * .02 - go * h * .06, H, go * Math.PI / 2, 1 - seg(k, .35, .8));
    for (let i = 0; i < 12; i++) { const d = H * (.2 + hash(i) * .3); ctx.globalAlpha = seg(k, .2, .6) * (1 - seg(k, .75, 1)) * .9; ctx.drawImage(MIST, w * .56 + (hash(i + 4) - .5) * H * 1.1 - d, gy - H * .55 + (hash(i + 8) - .5) * H * .5 - d * .5, d * 2, d); }
    ctx.globalAlpha = 1;
    fog(ctx, w, gy - h * .02, h * .05, [207, 214, 207], .55);
  }

  SCENES.shell = {
    len: 1100,
    rest: .08,
    init(el, st) {
      st.k = kit(el, {
        label: 'A tall dark shell hangs over a valley; people in orange suits ride a lift into it and walk up a shaft; two seven-limbed shapes stand in mist; ink forms rings; the name Hannah; the shell turns to cloud.',
        kicker: 'A sentence with no beginning',
        beats: [
          [.01, .15, 'Twelve shells arrive. One of them hangs over a field in Montana.'],
          [.17, .28, 'Every eighteen hours a door opens at the bottom.'],
          [.3, .41, 'Inside, up becomes sideways.'],
          [.43, .57, 'Behind a wall of glass and mist there are two of them. The team calls them Abbott and Costello.'],
          [.59, .8, 'They write in circles. A sentence has no first word and no last.'],
          [.82, .92, 'Louise learns to read it, and time stops running in a line. Her daughter’s name reads the same both ways.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .16, arrive], [.16, .29, under], [.29, .42, shaft], [.42, .58, meet], [.58, .81, ink], [.81, .93, loop], [.93, 1, leave]]);
      if (cross(st, 'horn', p, .45)) Sound.horn(41, 5, .2);
      st.k.beat(p);
    },
  };

  // One soft, steady chord and the air of a large room.
  Sound.beds.shell = function () {
    return this.bed(1, (k) => {
      k.osc('sine', 130.8, .045); k.osc('sine', 164.8, .03); k.osc('sine', 196, .03); k.osc('sine', 65.4, .05);
      k.noise('lowpass', 500, .4, .03);
    });
  };
}
