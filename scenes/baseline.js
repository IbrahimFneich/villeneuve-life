// Blade Runner 2049 (2017). Seven shots, each in one colour, cut with dips to black:
//   1 The farms     grey: fields of round mirrors to the horizon, a small flying car crossing with its shadow
//   2 Los Angeles   blue-black: towers lost in cloud, rain, a sea wall; on a bridge a man under a woman made of light
//   3 The baseline  white: one seated figure, one lens, and the words coming up beside it
//   4 Las Vegas     orange: dust, a pale sun, statues the size of hotels, a row of beehives, one man walking
//   5 The horse     a small wooden horse in a hand; under its base, a date
//   6 The sea wall  black: the flying car on its side in the surf
//   7 The steps     white: snow, wide steps, a man lying down
// The flying car, the hologram and the statues are drawn here from scratch.
{
  const HAZE = sprite([[0, 'rgba(255,170,80,.5)'], [.5, 'rgba(255,150,60,.18)'], [1, 'rgba(255,150,60,0)']]);
  const WHITE = sprite([[0, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]);

  // The car: a blunt wedge with a light bar, nose to the right. tilt rolls it.
  function car(ctx, x, y, s, col, tilt = 0, lights = true) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-s, -s * .1); ctx.lineTo(-s * .5, -s * .32); ctx.lineTo(s * .35, -s * .3); ctx.lineTo(s, -s * .02); ctx.lineTo(s * .9, s * .14); ctx.lineTo(-s * .9, s * .16); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * .75, s * .14, s * .3, s * .08); ctx.fillRect(s * .4, s * .13, s * .3, s * .08);
    if (lights) { ctx.fillStyle = '#ff5a3c'; ctx.fillRect(-s * 1.02, -s * .08, s * .06, s * .1); ctx.fillStyle = '#dff4ff'; ctx.fillRect(s * .88, -s * .02, s * .1, s * .06); }
    ctx.restore();
  }
  // A stepped megastructure rising out of the frame, with a scatter of lit windows.
  function tower(ctx, x, wd, top, h, seed, body, lit) {
    ctx.fillStyle = body; ctx.fillRect(x, top, wd, h - top); ctx.fillRect(x + wd * .18, top - wd * .5, wd * .5, wd * .5); ctx.fillRect(x - wd * .12, top + (h - top) * .35, wd * .12, h);
    ctx.fillStyle = lit;
    for (let i = 0; i < 46; i++) { const u = hash(seed + i), v = hash(seed + i + 50); ctx.globalAlpha = .25 + hash(seed + i + 9) * .6; ctx.fillRect(x + u * wd * .94, top + v * (h - top), wd * .03, wd * .016); }
    ctx.globalAlpha = 1;
  }

  // ---- 1. The farms ----
  function farms(ctx, w, h, k, t) {
    const m = Math.min(w, h), hz = h * .36;
    sky(ctx, w, h, [[0, '#d9dcda'], [1, '#bfc4c1']], 0, hz);
    const g = ctx.createLinearGradient(0, hz, 0, h); g.addColorStop(0, '#aab0ad'); g.addColorStop(1, '#6f7673'); ctx.fillStyle = g; ctx.fillRect(0, hz, w, h - hz);
    // rows of round mirrors, closing up towards the horizon
    for (let r = 0; r < 12; r++) {
      const u = (r + 1) / 12, y = hz + (h - hz) * u ** 1.9, rx = m * .07 * u ** 1.4, gap = rx * 2.5, off = ((k * 3 * u) % 1) * gap;
      for (let x = -gap + off - (r % 2) * gap / 2; x < w + gap; x += gap) { ctx.fillStyle = '#8a918e'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#dfe3e1'; ctx.beginPath(); ctx.ellipse(x - rx * .1, y - rx * .04, rx * .8, rx * .2, 0, 0, TAU); ctx.fill(); }
    }
    fog(ctx, w, hz, h * .08, [217, 220, 218], .9);
    const x = w * mix(-.1, 1.05, k), y = h * (.3 + Math.sin(k * 5) * .015), s = m * .045;
    ctx.fillStyle = 'rgba(40,46,44,.3)'; ctx.beginPath(); ctx.ellipse(x - m * .1, h * .72, s * 1.1, s * .16, 0, 0, TAU); ctx.fill();
    car(ctx, x, y, s, '#2b302f');
  }

  // ---- 2. Los Angeles ----
  function city(ctx, w, h, k, t) {
    const m = Math.min(w, h), pan = k * .25;
    sky(ctx, w, h, [[0, '#04060b'], [.7, '#0e1622'], [1, '#17212e']]);
    for (let i = 0; i < 9; i++) { const x = ((hash(i * 5) - pan * .4 + 1) % 1.2 - .1) * w; tower(ctx, x, m * (.08 + hash(i) * .1), h * (.05 + hash(i + 2) * .3), h, i * 100, '#0c121b', '#7fa6c8'); }
    fog(ctx, w, h * .3, h * .3, [20, 30, 44], .8);
    // the woman made of light: many storeys tall, bending down to the bridge
    const gx = w * mix(.72, .62, k), gy = h * .82, gs = h * .7;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-.22 - k * .1);
    ctx.globalAlpha = .5; human(ctx, 0, 0, gs, { color: '#ff4fb8', coat: 1 });
    ctx.globalAlpha = .35; human(ctx, gs * .012, 0, gs, { color: '#39d6f0', coat: 1 });
    ctx.globalAlpha = .5; ctx.strokeStyle = '#ff4fb8'; ctx.lineWidth = gs * .05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-gs * .09, -gs * .78); ctx.lineTo(-gs * .3, -gs * .5); ctx.lineTo(-gs * .42, -gs * .3); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(4,6,11,.3)'; for (let y = 0; y < h; y += 4) ctx.fillRect(w * .3, y + ((t * 20) % 4), w * .7, 1.2);
    glow(ctx, gx - gs * .3, gy - gs * .55, m * .5, [255, 79, 184], .12);
    for (let i = 0; i < 4; i++) { const x = ((hash(i * 5 + 60) - pan + 1) % 1.3 - .15) * w; tower(ctx, x, m * (.16 + hash(i + 70) * .14), h * (.25 + hash(i + 80) * .3), h, 900 + i * 100, '#06090f', '#9fc2de'); }
    // invented signs
    [['#ff4fb8', .12, .52], ['#39d6f0', .3, .62], ['#ffb347', .9, .56]].forEach(([c, fx, fy], i) => { const x = ((fx - pan + 1) % 1) * w; ctx.fillStyle = c; ctx.globalAlpha = .75 + .2 * Math.sin(t * 3 + i * 2); ctx.fillRect(x, h * fy, m * .012, m * .11); ctx.fillRect(x + m * .02, h * fy + m * .02, m * .012, m * .06); }); ctx.globalAlpha = 1;
    // the bridge, the man, and the car going between the towers
    const by = h * .8; ctx.fillStyle = '#121c2a'; ctx.fillRect(0, by, w, m * .02); ctx.fillStyle = '#39506a'; ctx.fillRect(0, by, w, 1.5); ctx.fillStyle = '#121c2a'; for (let x = 0; x < w; x += m * .05) ctx.fillRect(x, by - m * .018, m * .004, m * .018);
    glow(ctx, gx - h * .25, by - m * .04, m * .16, [255, 79, 184], .3);
    human(ctx, gx - h * .25, by, m * .055, { color: '#020305', coat: .9 });
    ctx.fillStyle = '#05080d'; ctx.fillRect(0, by + m * .02, w, h);
    car(ctx, w * mix(1.1, .1, k), h * (.2 + k * .12), m * .03, '#05080d');
    flecks(ctx, w, h, { n: 300, seed: 9, color: 'rgba(170,200,230,.4)', size: 1, fall: 1.9, drift: -.25, len: m * .05, t });
  }

  // ---- 3. The baseline ----
  function room(ctx, w, h, k, t) {
    const m = Math.min(w, h), fy = h * .76;
    ctx.fillStyle = '#eceeed'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dcdfde'; ctx.fillRect(0, fy, w, h - fy);
    ctx.strokeStyle = '#c9cdcb'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
    // the lens on the wall, and the man on the stool in front of it
    const lx = w * .68, ly = h * .44;
    ctx.fillStyle = '#c4c8c6'; ctx.fillRect(lx - m * .05, ly - m * .05, m * .1, m * .1);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(lx, ly, m * .028, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e24a2c'; ctx.beginPath(); ctx.arc(lx, ly, m * .006, 0, TAU); ctx.fill();
    const sx = w * .3, s = m * .26;
    ctx.fillStyle = '#16181a'; ctx.fillRect(sx - s * .16, fy - s * .34, s * .32, s * .04); ctx.fillRect(sx - s * .02, fy - s * .3, s * .04, s * .3);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, fy - s * .33); ctx.clip(); human(ctx, sx, fy + s * .14, s, { color: '#16181a', coat: .9 }); ctx.restore();
    ctx.fillStyle = '#16181a'; ctx.fillRect(sx - s * .08, fy - s * .36, s * .34, s * .08); ctx.fillRect(sx + s * .2, fy - s * .36, s * .07, s * .36);
    // the words: his answers stand under each call
    const size = Math.max(13, m * .03); ctx.font = `400 ${size}px 'IBM Plex Mono', monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ['Cells.', 'Cells.', 'Interlinked.', 'Interlinked.', 'Within cells interlinked.', 'Within cells interlinked.'].forEach((s2, i) => {
      const a = seg(k, .08 + i * .13, .12 + i * .13); if (a <= 0) return;
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? '#16181a' : '#8b908e';
      ctx.fillText(s2, w * .5, h * .22 + i * size * 1.5);
    });
    ctx.globalAlpha = 1;
  }

  // ---- 4. Las Vegas ----
  function vegas(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .82, pan = k * .5;
    sky(ctx, w, h, [[0, '#c95a12'], [.6, '#f08a1f'], [1, '#f6a53a']]);
    ctx.fillStyle = 'rgba(255,224,170,.75)'; ctx.beginPath(); ctx.arc(w * .3, h * .24, m * .05, 0, TAU); ctx.fill();
    // far towers of dead hotels
    for (let i = 0; i < 8; i++) { const x = ((hash(i * 3 + 5) - pan * .3 + 1) % 1.2 - .1) * w; ctx.fillStyle = 'rgba(180,74,12,.5)'; ctx.fillRect(x, h * (.3 + hash(i) * .25), m * (.05 + hash(i + 2) * .06), h); }
    for (let i = 0; i < 8; i++) { const d = m * (.4 + hash(i) * .4); ctx.globalAlpha = .7; ctx.drawImage(HAZE, hash(i + 4) * w - d, h * (.3 + hash(i + 8) * .4) - d * .5, d * 2, d); } ctx.globalAlpha = 1;
    const col = '#7a2c06', X = (u) => ((u - pan + 1.5) % 1.5 - .25) * w;
    // a seated colossus: legs, lap, a torso leaning back, a head lost in dust
    const sx = X(.55), S = h * .6;
    ctx.fillStyle = col;
    ctx.fillRect(sx - S * .3, gy - S * .42, S * .14, S * .42); ctx.fillRect(sx - S * .08, gy - S * .42, S * .14, S * .42); ctx.fillRect(sx - S * .3, gy - S * .5, S * .52, S * .12);
    ctx.beginPath(); ctx.moveTo(sx, gy - S * .5); ctx.lineTo(sx + S * .08, gy - S * .98); ctx.lineTo(sx + S * .3, gy - S * .98); ctx.lineTo(sx + S * .24, gy - S * .5); ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx + S * .19, gy - S * 1.1, S * .08, S * .1, 0, 0, TAU); ctx.fill();
    ctx.fillRect(sx + S * .24, gy - S * .9, S * .08, S * .4);
    // a head on its side, half under the sand, and a second figure further on
    const hx = X(1.05); ctx.beginPath(); ctx.ellipse(hx, gy, S * .22, S * .17, 0, Math.PI, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(hx + S * .12, gy - S * .12); ctx.lineTo(hx + S * .27, gy - S * .05); ctx.lineTo(hx + S * .14, gy); ctx.fill();
    ctx.fillStyle = 'rgba(122,44,6,.55)'; const fx = X(.1); ctx.fillRect(fx, gy - S * .8, S * .12, S * .8); ctx.fillRect(fx + S * .16, gy - S * .8, S * .12, S * .8); ctx.fillRect(fx - S * .03, gy - S * 1.2, S * .34, S * .44);
    ctx.fillStyle = '#b4540f'; ctx.fillRect(0, gy, w, h - gy);
    // beehives in a row, and the man walking past them
    ctx.fillStyle = '#4a1a04'; for (let i = 0; i < 7; i++) { const x = X(.78 + i * .028); ctx.fillRect(x, gy - m * .03, m * .02, m * .022); ctx.fillRect(x + m * .003, gy - m * .008, m * .002, m * .008); ctx.fillRect(x + m * .015, gy - m * .008, m * .002, m * .008); }
    for (let i = 0; i < 6; i++) { const d = m * (.5 + hash(i + 30) * .4); ctx.globalAlpha = .5; ctx.drawImage(HAZE, ((hash(i + 34) + t * .004) % 1) * w - d, gy - d * .35, d * 2, d * .7); } ctx.globalAlpha = 1;
    const mx = w * mix(.3, .7, k); ctx.fillStyle = 'rgba(42,14,2,.4)'; ctx.beginPath(); ctx.ellipse(mx + m * .03, gy + m * .034, m * .04, m * .005, 0, 0, TAU); ctx.fill();
    human(ctx, mx, gy + m * .03, m * .055, { walk: k * 16, color: '#2a0e02', coat: .9 });
  }

  // ---- 5. The horse ----
  function horse(ctx, w, h, k, t) {
    const m = Math.min(w, h), s = m * .2, turn = smooth(seg(k, .35, .7));
    sky(ctx, w, h, [[0, '#1a1009'], [1, '#3a2110']]);
    glow(ctx, w * .5, h * .45, m * .6, [255, 170, 90], .22);
    ctx.save(); ctx.translate(w * .5, h * .5); ctx.rotate(turn * Math.PI);
    ctx.fillStyle = '#b07a3e'; ctx.strokeStyle = '#b07a3e'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, -s * .55, s * .46, s * .2, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = s * .1; ctx.beginPath(); [-.34, -.2, .2, .34].forEach((o) => { ctx.moveTo(o * s, -s * .5); ctx.lineTo(o * s * 1.05, -s * .06); }); ctx.stroke();
    ctx.lineWidth = s * .16; ctx.beginPath(); ctx.moveTo(s * .34, -s * .62); ctx.lineTo(s * .52, -s * 1.02); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .62, -s * 1.06, s * .17, s * .08, .5, 0, TAU); ctx.fill();
    ctx.lineWidth = s * .05; ctx.beginPath(); ctx.moveTo(-s * .44, -s * .6); ctx.quadraticCurveTo(-s * .62, -s * .5, -s * .58, -s * .28); ctx.stroke();
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-s * .5, -s * .06, s, s * .1);
    if (turn > .6) { ctx.rotate(Math.PI); ctx.globalAlpha = seg(turn, .7, 1); ctx.fillStyle = '#1a1009'; ctx.font = `500 ${s * .12}px 'IBM Plex Mono', monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4dcb4'; ctx.fillText('6 . 10 . 21', 0, -s * .3); }
    ctx.restore(); ctx.globalAlpha = 1;
    // the hand under it
    ctx.fillStyle = '#0b0705'; ctx.beginPath(); ctx.ellipse(w * .5, h * .5 + s * .34, s * .7, s * .22, 0, 0, TAU); ctx.fill(); ctx.fillRect(w * .5 - s * .3, h * .5 + s * .3, s * .6, h);
  }

  // ---- 6. The sea wall ----
  function surf(ctx, w, h, k, t) {
    const m = Math.min(w, h), sea = h * .56;
    sky(ctx, w, h, [[0, '#020304'], [1, '#0b1118']], 0, sea);
    ctx.fillStyle = '#05080c'; ctx.fillRect(w * .68, h * .08, w * .4, h); for (let i = 0; i < 9; i++) ctx.fillRect(w * .68 - m * .01, h * (.1 + i * .06), m * .01, h * .03);
    for (let i = 0; i < 7; i++) {
      const y = sea + (i / 7) ** 1.5 * (h - sea), amp = m * (.012 + i * .006), ph = t * (.8 + i * .1) + i * 2;
      ctx.fillStyle = `rgb(${8 + i * 3},${13 + i * 4},${19 + i * 5})`; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 10; x += 10) ctx.lineTo(x, y + Math.sin(x * .008 + ph) * amp + Math.sin(x * .021 - ph * 1.3) * amp * .5);
      ctx.lineTo(w, h); ctx.fill();
      if (i === 3) { car(ctx, w * .46, y + amp * .4, m * .12, '#020304', -.5 + Math.sin(t * .8) * .05, false); ctx.fillStyle = '#ff5a3c'; ctx.fillRect(w * .46 - m * .11, y - m * .035, m * .012, m * .008); }
    }
    for (let i = 0; i < 9; i++) { const u = (t * .25 + i / 9) % 1, d = m * (.05 + u * .16); ctx.globalAlpha = (1 - u) * .5; ctx.drawImage(WHITE, w * (.36 + hash(i) * .24) - d, sea + m * .06 - u * m * .18 - d, d * 2, d * 2); } ctx.globalAlpha = 1;
    flecks(ctx, w, h, { n: 200, seed: 3, color: 'rgba(170,200,230,.3)', size: 1, fall: 2.1, drift: -.5, len: m * .05, t });
  }

  // ---- 7. The steps ----
  function steps(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#cfd3d6'], [1, '#e8eaeb']]);
    ctx.fillStyle = '#b9bec2'; ctx.fillRect(w * .12, h * .1, w * .76, h * .5); ctx.fillStyle = '#a4aaaf'; for (let i = 0; i < 9; i++) ctx.fillRect(w * (.16 + i * .08), h * .16, w * .035, h * .4);
    ctx.fillStyle = '#5e666c'; ctx.fillRect(w * .46, h * .34, w * .08, h * .26);
    for (let i = 0; i < 7; i++) { const y = h * (.6 + i * .06); ctx.fillStyle = i % 2 ? '#dfe2e4' : '#eef0f1'; ctx.fillRect(w * (.06 - i * .012), y, w * (.88 + i * .024), h * .06); ctx.fillStyle = 'rgba(120,130,138,.35)'; ctx.fillRect(w * (.06 - i * .012), y + h * .054, w * (.88 + i * .024), h * .006); }
    // he lies back on the steps
    const lie = smooth(seg(k, .1, .5)), s = m * .13, x = w * .42, y = h * .79;
    ctx.save(); ctx.translate(x, y); ctx.rotate(lie * Math.PI * .47); human(ctx, 0, 0, s, { color: '#1c2125', coat: 1 }); ctx.restore();
    flecks(ctx, w, h, { n: 260, seed: 21, color: '#ffffff', size: m * .004, fall: .12, drift: .03, t, alpha: .95 });
    const white = seg(k, .72, 1); if (white > 0) { ctx.fillStyle = `rgba(244,245,245,${white.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  }

  SCENES.baseline = {
    len: 1050,
    rest: .58,
    init(el, st) {
      st.k = kit(el, {
        label: 'A flying car over grey farms; rainy towers and a giant woman of light over a bridge; a white room with a lens; orange Las Vegas with colossal statues; a wooden horse; a car in the surf; a man lying on snowy steps.',
        kicker: 'Cells interlinked',
        beats: [
          [.01, .13, 'California, 2049. A blade runner flies out over the farms to retire an old model.'],
          [.15, .35, 'Los Angeles: rain, sea walls, and advertisements taller than the buildings.'],
          [.37, .47, 'After every job, the baseline test: “A system of cells interlinked within cells interlinked…”'],
          [.49, .71, 'Las Vegas is orange and empty. He walks between statues the size of hotels.'],
          [.73, .8, 'A wooden horse with a date carved under it: 6.10.21.'],
          [.89, 1.01, 'Snow on the steps. He lies down.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .14, farms], [.14, .36, city], [.36, .48, room], [.48, .72, vegas], [.72, .81, horse], [.81, .88, surf], [.88, 1, steps]]);
      if (cross(st, 'orange', p, .485)) Sound.horn(55, 4, .16);
      st.k.beat(p);
    },
  };

  // Rain, and one wide slow pad on a plain chord.
  Sound.beds.baseline = function () {
    return this.bed(1, (k) => {
      k.noise('highpass', 3000, .3, .012); k.noise('bandpass', 900, .5, .02);
      const lp = k.filter('lowpass', 700, .7);
      k.osc('sawtooth', 73.4, .05, lp); k.osc('sawtooth', 110, .035, lp); k.osc('sawtooth', 146.8, .03, lp); k.osc('sawtooth', 185, .02, lp);
      k.lfo(lp.frequency, .05, 220);
    });
  };
}
