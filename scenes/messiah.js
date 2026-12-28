// Dune: Part Three (2026). The scene follows the novel it is based on, Frank Herbert's Dune Messiah (1969), not the
// film. Six shots, cut with dips to black:
//   1 The keep     twelve years on: a palace like a mountain range over a city, and pilgrims without end
//   2 The count    a field of worlds; the lights go out across it while three counters run up to their totals
//   3 The council  a dark room, a long table, four robed figures, and a tank of orange gas with something in it
//   4 The burner   a white flash takes the picture; when it returns the street is only drawn in lines, and he walks on
//   5 Twins        two small lights in the line-drawn world
//   6 The desert   colour comes back at dawn: one man walks out into the dunes and his footprints fill with sand
// Cold blue and stone throughout; warm colour is kept for the gas, the flash and the last shot.
{
  const { dunes, crestY, PALE } = DUNE;
  const GAS = sprite([[0, 'rgba(255,150,60,.75)'], [.5, 'rgba(230,110,40,.3)'], [1, 'rgba(230,110,40,0)']]);

  // ---- 1. The keep ----
  function keep(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .72;
    sky(ctx, w, h, [[0, '#1a2430'], [.6, '#55687a'], [1, '#8da0ad']], 0, gy);
    // the palace: stepped slabs, each behind and above the last, wider than the frame
    for (let i = 5; i >= 0; i--) {
      const x0 = w * (.08 + i * .05 - k * .03 * (6 - i)), top = gy - h * (.5 - i * .06), wd = w * (.9 - i * .07);
      ctx.fillStyle = `rgb(${44 + i * 9},${54 + i * 10},${64 + i * 11})`;
      ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x0 + wd * .06, top); ctx.lineTo(x0 + wd * .94, top); ctx.lineTo(x0 + wd, gy); ctx.fill();
      ctx.fillStyle = 'rgba(10,14,18,.35)';
      for (let j = 0; j < 14; j++) ctx.fillRect(x0 + wd * (.1 + j * .06), top + (gy - top) * .12, wd * .012, (gy - top) * .5);
    }
    fog(ctx, w, gy - h * .06, h * .1, [141, 160, 173], .5);
    ctx.fillStyle = '#10161c'; ctx.fillRect(w * .46, gy - h * .16, w * .08, h * .16);
    // the city at its foot, then the plain and the line of pilgrims winding to the gate
    ctx.fillStyle = '#25303a';
    for (let i = 0; i < 70; i++) { const x = hash(i) * w, bw = m * (.01 + hash(i + 5) * .02), bh = m * (.01 + hash(i + 9) * .035); ctx.fillRect(x, gy - bh, bw, bh); }
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, '#6f7f8a'); g.addColorStop(1, '#2b343c'); ctx.fillStyle = g; ctx.fillRect(0, gy, w, h - gy);
    for (let i = 0; i < 150; i++) {
      const u = (i / 150 + k * .08 + t * .002) % 1, y = mix(h * 1.02, gy + 2, u ** .6), x = w * (.5 + Math.sin(u * 7) * .22 * (1 - u)), s = m * mix(.06, .006, u ** .6);
      human(ctx, x, y, s, { walk: u * 40 + i, color: '#0c1116', coat: 1 });
      if (i % 9 === 0 && s > 4) { ctx.strokeStyle = '#0c1116'; ctx.lineWidth = Math.max(1, s * .04); ctx.beginPath(); ctx.moveTo(x + s * .18, y); ctx.lineTo(x + s * .18, y - s * 2); ctx.stroke(); ctx.fillStyle = '#3d6a8f'; ctx.fillRect(x + s * .18, y - s * 2, s * .5, s * .7); }
    }
  }

  // ---- 2. The count ----
  function count(ctx, w, h, k, t, st) {
    const m = Math.min(w, h);
    ctx.fillStyle = '#04070c'; ctx.fillRect(0, 0, w, h);
    const r = rng(77), front = k * 1.25;
    for (let i = 0; i < 520; i++) {
      const x = r(), y = r(), s = r(), d = Math.hypot(x - .5, (y - .5) * (h / w)) * 1.7; // the front spreads from the centre
      const dead = seg(front, d, d + .05);
      ctx.globalAlpha = (.3 + s * .7) * (1 - dead * .92);
      ctx.fillStyle = dead > .5 ? '#3a2a22' : s > .9 ? '#ffd9a8' : '#cfe0ff';
      const z = m * .0022 * (.6 + s * 1.6);
      ctx.fillRect(x * w, y * h, z, z);
      if (dead > 0 && dead < 1) { ctx.globalAlpha = (1 - dead) * .8; ctx.fillStyle = '#ff9a4a'; ctx.fillRect(x * w - z, y * h - z, z * 3, z * 3); }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,154,74,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, front * w / 1.7, front * w / 1.7, 0, 0, TAU); ctx.stroke();
    const e = smooth(k);
    st.k.read(0, `${Math.round(61 * e)} billion`); st.k.read(1, String(Math.round(90 * e))); st.k.read(2, String(Math.round(500 * e)));
  }

  // ---- 3. The council ----
  function council(ctx, w, h, k, t) {
    const m = Math.min(w, h), fy = h * .78;
    sky(ctx, w, h, [[0, '#05080b'], [1, '#141b22']]);
    // tall slit windows, and the cold light they lay on the floor
    for (let i = 0; i < 5; i++) { const x = w * (.12 + i * .19); ctx.fillStyle = 'rgba(120,150,175,.35)'; ctx.fillRect(x, h * .08, w * .012, h * .5); const g = ctx.createLinearGradient(0, fy, 0, h); g.addColorStop(0, 'rgba(120,150,175,.16)'); g.addColorStop(1, 'rgba(120,150,175,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x + w * .012, fy); ctx.lineTo(x + w * .08, h); ctx.lineTo(x - w * .04, h); ctx.fill(); }
    ctx.fillStyle = '#0b1015'; ctx.fillRect(0, fy, w, h - fy);
    // the tank at the head of the table: orange gas, and a long shape turning in it
    const tx = w * .82, tw = m * .16, th = m * .46, ty = fy - th;
    ctx.fillStyle = '#1a0e06'; ctx.fillRect(tx - tw / 2, ty, tw, th);
    ctx.save(); ctx.beginPath(); ctx.rect(tx - tw / 2 + 3, ty + 3, tw - 6, th - 6); ctx.clip();
    for (let i = 0; i < 9; i++) { const d = tw * (.7 + hash(i) * .6), y = ty + th * hash(i + 4) + Math.sin(t * .3 + i) * th * .08; ctx.drawImage(GAS, tx - d + Math.sin(t * .2 + i * 2) * tw * .2, y - d, d * 2, d * 2); }
    ctx.fillStyle = 'rgba(30,12,4,.8)'; ctx.beginPath(); ctx.ellipse(tx + Math.sin(t * .25) * tw * .08, ty + th * (.45 + Math.sin(t * .18) * .06), tw * .13, th * .3, Math.sin(t * .2) * .2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3; ctx.strokeRect(tx - tw / 2, ty, tw, th);
    glow(ctx, tx, ty + th * .5, m * .5, [255, 140, 60], .12);
    // the table and the four who sit at it, apart
    ctx.fillStyle = '#04070a'; ctx.fillRect(w * .1, fy - m * .07, w * .56, m * .018); ctx.fillRect(w * .13, fy - m * .07, m * .012, m * .07); ctx.fillRect(w * .63, fy - m * .07, m * .012, m * .07);
    [.16, .3, .44, .58].forEach((fx, i) => { const lean = Math.sin(k * 3 + i) * m * .004; human(ctx, w * fx + lean, fy - m * .02, m * .15, { color: '#04070a', coat: 1 }); ctx.fillStyle = '#04070a'; ctx.fillRect(w * fx - m * .04, fy - m * .08, m * .08, m * .08); });
  }

  // ---- 4 and 5. The street: painted, then the flash, then drawn in lines ----
  function street(ctx, w, h, k, t, lines, twins) {
    const m = Math.min(w, h), vx = w * .5, vy = h * .46, fy = h * .9;
    ctx.fillStyle = lines ? '#03060a' : '#0b1118'; ctx.fillRect(0, 0, w, h);
    if (!lines) { sky(ctx, w, h, [[0, '#070b12'], [1, '#1b2632']], 0, vy); flecks(ctx, w, h, { n: 90, seed: 4, color: '#dfe8ff', bottom: .4, alpha: .8 }); }
    ctx.strokeStyle = lines ? 'rgba(150,190,255,.75)' : 'transparent'; ctx.lineWidth = 1;
    // houses in perspective on both sides: flat-roofed blocks with doorways
    for (const side of [-1, 1]) for (let i = 7; i >= 0; i--) {
      const z0 = 1 / (1 + i * .55), z1 = 1 / (1 + (i + .85) * .55), top = .5 + hash(i + (side > 0 ? 20 : 0)) * .35;
      const x0 = vx + side * w * .62 * z0, x1 = vx + side * w * .62 * z1, yb0 = vy + (fy - vy) * z0, yb1 = vy + (fy - vy) * z1, yt0 = vy - h * top * z0, yt1 = vy - h * top * z1;
      ctx.beginPath(); ctx.moveTo(x0, yb0); ctx.lineTo(x0, yt0); ctx.lineTo(x1, yt1); ctx.lineTo(x1, yb1); ctx.closePath();
      if (lines) ctx.stroke(); else { ctx.fillStyle = `rgb(${18 + i * 5},${26 + i * 6},${36 + i * 7})`; ctx.fill(); }
      const dx = mix(x0, x1, .45), dw = (x1 - x0) * .18, dyb = mix(yb0, yb1, .45), dh = (dyb - mix(yt0, yt1, .45)) * .3;
      ctx.beginPath(); ctx.rect(dx, dyb - dh, dw, dh); if (lines) ctx.stroke(); else { ctx.fillStyle = i % 3 === 1 ? '#c9a15a' : '#05080c'; ctx.fill(); }
    }
    if (lines) { ctx.beginPath(); for (let i = 1; i < 9; i++) { const z = 1 / (1 + i * .55), y = vy + (fy - vy) * z; ctx.moveTo(vx - w * .62 * z, y); ctx.lineTo(vx + w * .62 * z, y); } ctx.moveTo(0, vy); ctx.lineTo(w, vy); ctx.globalAlpha = .4; ctx.stroke(); ctx.globalAlpha = 1; } else { const g = ctx.createLinearGradient(0, vy, 0, h); g.addColorStop(0, '#1b2632'); g.addColorStop(1, '#070b10'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(vx - w * .05, vy); ctx.lineTo(vx + w * .05, vy); ctx.lineTo(w * 1.2, h); ctx.lineTo(-w * .2, h); ctx.fill(); }
    // he walks up the middle of the street, away from us, at the same pace before and after
    const u = k, s = m * mix(.2, .09, u), y = mix(fy + m * .04, vy + (fy - vy) * .42, u);
    human(ctx, vx, y, s, { walk: u * 9, color: lines ? '#9fc4ff' : '#020406', coat: .8 });
    if (twins > 0) for (const d of [-1, 1]) { const x = vx + d * m * .05, yy = vy + (fy - vy) * .2; glow(ctx, x, yy, m * .09 * twins, [255, 214, 150], .5 * twins); ctx.fillStyle = `rgba(255,236,200,${twins.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, yy, m * .007, 0, TAU); ctx.fill(); }
  }
  function burner(ctx, w, h, k, t) {
    const flash = seg(k, .34, .42), back = seg(k, .5, .62);
    street(ctx, w, h, k, t, k > .46, 0);
    if (k <= .46 && flash > 0) { const m = Math.min(w, h); glow(ctx, w * .5, h * .4, m * (.05 + flash * 2.4), [255, 255, 255], 1); }
    const white = k <= .46 ? seg(k, .38, .44) : 1 - back;
    if (white > 0) { ctx.fillStyle = `rgba(255,255,255,${white.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  }
  const twinsShot = (ctx, w, h, k, t) => street(ctx, w, h, .9 + k * .1, t, true, smooth(seg(k, .1, .6)));

  // ---- 6. The desert ----
  function desert(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#2d3a55'], [.5, '#c98a62'], [.85, '#f3c98a'], [1, '#f8dfae']], 0, h * .52);
    ctx.drawImage(PALE, w * .5 - m * .6, h * .5 - m * .6, m * 1.2, m * 1.2);
    dunes(ctx, w, h, h * .52, h * .06, 3.6, 81, '#d8a86c', '#a9774a');
    dunes(ctx, w, h, h * .64, h * .09, 2.4, 87, '#cf9b5e', '#99683e');
    dunes(ctx, w, h, h * .82, h * .1, 1.5, 93, '#c48e52', '#8a5b34');
    // footprints from the near edge to where he is; the old ones are already filling in
    const far = smooth(k), fx = (u) => w * (.42 + u * .1 + Math.sin(u * 5) * .012), fy = (u) => mix(h * .98, h * .6, u);
    for (let i = 0; i < 40; i++) { const u = (i / 40) * far, age = far - u; ctx.fillStyle = `rgba(90,56,28,${(.55 * c01(1 - age * 1.6)).toFixed(3)})`; const s = m * mix(.012, .003, u); ctx.beginPath(); ctx.ellipse(fx(u) + (i % 2 ? s : -s), fy(u), s * .6, s * .3, 0, 0, TAU); ctx.fill(); }
    const gone = seg(k, .82, 1);
    ctx.globalAlpha = 1 - gone;
    human(ctx, fx(far), fy(far), m * mix(.11, .02, far), { walk: k * 22, color: '#1a0f08', coat: 1 });
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(248,223,174,.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 26; i++) { const x = ((hash(i * 3) + t * .04) % 1) * w, y = crestY(w, h * .82, h * .1, 1.5, 93, x); ctx.moveTo(x, y); ctx.lineTo(x + m * .05, y - m * .01); }
    ctx.stroke();
  }

  SCENES.messiah = {
    len: 950,
    rest: .08,
    init(el, st) {
      st.k = kit(el, {
        label: 'A vast palace with a line of pilgrims; a field of stars going dark while counters run; a council with a tank of orange gas; a street that turns into a line drawing after a white flash; a man walking out into the desert.',
        kicker: 'After the novel Dune Messiah, 1969',
        readout: ['Dead', 'Planets sterilized', 'Planets demoralized'],
        beats: [
          [.01, .17, 'Twelve years later. He is Emperor, and the pilgrims never stop coming.'],
          [.19, .36, '“I’ve killed sixty-one billion, sterilized ninety planets, completely demoralized five hundred others.”'],
          [.38, .5, 'Those closest to him are plotting against him.'],
          [.52, .7, 'A stone burner takes his eyes. He goes on seeing: he has lived this moment already.'],
          [.72, .8, 'Twins.'],
          [.83, 1.01, 'The Fremen give their blind to the desert. The Emperor walks out alone.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      const on = p >= .18 && p < .37;
      st.k.stage.querySelector('.readout').style.opacity = on ? 1 : 0;
      shots(ctx, w, h, p, t, [
        [0, .18, keep], [.18, .37, (c, a, b, k, tt) => count(c, a, b, k, tt, st)], [.37, .51, council], [.51, .71, burner], [.71, .81, twinsShot], [.81, 1, desert],
      ]);
      if (cross(st, 'burn', p, .575) && Sound.live()) Sound.swell(Sound.master, 'highpass', 900, .5, .25);
      st.k.beat(p);
    },
  };

  // Wind in a stone hall, and one low held note.
  Sound.beds.messiah = function () {
    return this.bed(1, (k) => {
      const [, f] = k.noise('bandpass', 300, 1.2, .1);
      k.lfo(f.frequency, .06, 90);
      k.osc('sine', 55, .08); k.osc('sine', 82.5, .03);
    });
  };
}
