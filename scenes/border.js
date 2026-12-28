// Sicario (2015). Seven shots, noon to night, cut with dips to black:
//   1 From the air  straight down: desert, and one straight line through it; a neat grid on one side, a dense
//                   patchwork on the other; the shadow of an aircraft sliding across
//   2 The convoy    black SUVs nose to tail on the road into the city, police trucks ahead and behind, dust
//   3 The bridge    lanes of stopped cars under a hard sun, the SUVs stuck among them; only the heat moves
//   4 Dusk          a clean band of sky, the land a black line; a file of soldiers walks down below it, one by one
//   5 Night vision  the same ground in green, through a tube: bright figures, a dark opening in the rock
//   6 Thermal       the tunnel in section, bodies white-hot in single file
//   7 The table     a long table under one lamp, a man standing at the end of it
{
  const DUST = sprite([[0, 'rgba(214,190,150,.6)'], [.5, 'rgba(214,190,150,.2)'], [1, 'rgba(214,190,150,0)']]);

  // A car in profile, nose to the right. kind: 0 a saloon, 1 an SUV, 2 a pick-up with men standing in the back.
  function car(ctx, x, y, s, col, kind = 0, lit = false) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col;
    ctx.fillRect(-s, -s * .42, s * 2, s * .32);
    if (kind === 1) { ctx.beginPath(); ctx.moveTo(-s * .95, -s * .42); ctx.lineTo(-s * .85, -s * .8); ctx.lineTo(s * .4, -s * .8); ctx.lineTo(s * .7, -s * .42); ctx.fill(); }
    else if (kind === 2) { ctx.beginPath(); ctx.moveTo(-s * .1, -s * .42); ctx.lineTo(0, -s * .75); ctx.lineTo(s * .45, -s * .75); ctx.lineTo(s * .7, -s * .42); ctx.fill(); for (let i = 0; i < 3; i++) human(ctx, -s * (.8 - i * .28), -s * .42, s * .62, { color: col }); }
    else { ctx.beginPath(); ctx.moveTo(-s * .6, -s * .42); ctx.lineTo(-s * .4, -s * .7); ctx.lineTo(s * .3, -s * .7); ctx.lineTo(s * .6, -s * .42); ctx.fill(); }
    ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(-s * .58, -s * .1, s * .17, 0, TAU); ctx.arc(s * .58, -s * .1, s * .17, 0, TAU); ctx.fill();
    if (lit) { ctx.fillStyle = '#fff3c4'; ctx.fillRect(s * .92, -s * .36, s * .1, s * .09); }
    ctx.restore();
  }
  // A soldier: a walker with a helmet and a rifle held low across the body.
  function soldier(ctx, x, y, s, col, walk) {
    human(ctx, x, y, s, { color: col, walk });
    ctx.fillStyle = col; ctx.fillRect(x - s * .1, y - s * 1.01, s * .2, s * .09); ctx.fillRect(x + s * .04, y - s * .96, s * .09, s * .05);
    ctx.save(); ctx.translate(x, y - s * .58); ctx.rotate(.35); ctx.fillRect(-s * .08, -s * .02, s * .52, s * .05); ctx.restore();
  }

  // ---- 1. From the air ----
  function air(ctx, w, h, k, t) {
    const m = Math.min(w, h), by = h * .5, pan = k * w * .25;
    ctx.fillStyle = '#d2b98c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(170,140,96,${.1 + hash(i) * .16})`; const d = m * (.05 + hash(i + 3) * .2); ctx.beginPath(); ctx.ellipse(((hash(i + 6) * 1.4 * w - pan) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * .2, hash(i + 9) * h, d, d * .4, hash(i) * 3, 0, TAU); ctx.fill(); }
    // north of the line: a grid of roofs, some with pools. South: small houses at every angle on dirt streets.
    const g = m * .05;
    for (let x = -g * 2 - (pan % (g * 1.5)); x < w + g; x += g * 1.5) for (let y = g * .5; y < by - g * 1.2; y += g * 1.35) {
      const id = Math.round((x + pan) / (g * 1.5)) * 31 + Math.round(y / g) * 7;
      ctx.fillStyle = hash(id) > .5 ? '#e9e1d2' : '#cfc2ab'; ctx.fillRect(x, y, g * .8, g * .6);
      ctx.fillStyle = 'rgba(60,44,24,.3)'; ctx.fillRect(x + g * .08, y + g * .6, g * .8, g * .08);
      if (hash(id + 3) > .6) { ctx.fillStyle = '#4fb2c8'; ctx.fillRect(x + g * .9, y + g * .15, g * .3, g * .22); }
    }
    const q = m * .03;
    for (let x = -q * 2 - (pan % (q * 1.1)); x < w + q; x += q * 1.1) for (let y = by + q * 1.4; y < h; y += q) {
      const id = Math.round((x + pan) / (q * 1.1)) * 17 + Math.round(y / q) * 5; if (hash(id) < .22) continue;
      ctx.save(); ctx.translate(x + hash(id + 1) * q * .3, y + hash(id + 2) * q * .3); ctx.rotate((hash(id + 3) - .5) * .5);
      ctx.fillStyle = ['#b9a27c', '#c7b08a', '#a8906a', '#d6c6a4', '#9fb0a8', '#c98f6a'][Math.floor(hash(id + 4) * 6)]; ctx.fillRect(0, 0, q * .7, q * .55); ctx.restore();
    }
    // the fence and its shadow
    ctx.fillStyle = 'rgba(40,28,14,.45)'; ctx.fillRect(0, by + m * .008, w, m * .014);
    ctx.fillStyle = '#3b2c1c'; ctx.fillRect(0, by, w, m * .008);
    ctx.fillStyle = '#c9b086'; ctx.fillRect(0, by - m * .05, w, m * .034); ctx.fillStyle = '#8d7650'; ctx.fillRect(0, by - m * .036, w, m * .003);
    // an aircraft's shadow, crossing from one country to the other
    const sx = w * mix(-.1, 1.05, k), sy = h * mix(.2, .82, k), s = m * .05;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(.5); ctx.fillStyle = 'rgba(30,20,10,.4)'; ctx.fillRect(-s, -s * .08, s * 2, s * .16); ctx.fillRect(-s * .15, -s, s * .3, s * 2); ctx.fillRect(-s * .95, -s * .3, s * .14, s * .6); ctx.restore();
  }

  // ---- 2. The convoy ----
  function convoy(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .7;
    sky(ctx, w, h, [[0, '#9fb7c4'], [.7, '#dcd3bd'], [1, '#e6d5b0']], 0, gy);
    ridge(ctx, w, h, h * .52, h * .12, 2.4, 6, '#b7a688');
    // the city on the hillside: a crust of small pale blocks
    for (let i = 0; i < 260; i++) { const x = hash(i) * w, y = h * (.5 + hash(i + 300) * .16); ctx.fillStyle = hash(i + 7) > .5 ? '#d8cbb0' : '#a8997c'; ctx.fillRect(x, y, m * .012, m * .007); }
    fog(ctx, w, h * .62, h * .08, [230, 213, 176], .7);
    ctx.fillStyle = '#c4ad82'; ctx.fillRect(0, gy, w, h - gy);
    ctx.fillStyle = '#6f6658'; ctx.fillRect(0, gy + m * .012, w, m * .05);
    ctx.fillStyle = 'rgba(240,230,200,.5)'; for (let x = -((k * w * 2.4) % (m * .12)); x < w; x += m * .12) ctx.fillRect(x, gy + m * .036, m * .05, m * .004);
    const s = m * .045, lead = w * mix(.25, .95, k), gap = s * 2.7;
    for (let i = 0; i < 7; i++) {
      const x = lead - i * gap, y = gy + m * .05, kind = i === 0 || i === 6 ? 2 : 1;
      for (let j = 0; j < 4; j++) { const u = ((t * .7 + j / 4 + i * .13) % 1), d = s * (.6 + u * 2); ctx.globalAlpha = (1 - u) * .7; ctx.drawImage(DUST, x - s - u * s * 4 - d, y - d * .9 - u * s, d * 2, d * 2); }
      ctx.globalAlpha = 1;
      car(ctx, x, y, s, kind === 2 ? '#22262b' : '#0b0c0e', kind, true);
    }
  }

  // ---- 3. The bridge ----
  function bridge(ctx, w, h, k, t) {
    const m = Math.min(w, h), dy = h * .62;
    sky(ctx, w, h, [[0, '#8fb0c4'], [1, '#e9dcc0']], 0, dy);
    ctx.fillStyle = 'rgba(255,250,230,.9)'; ctx.beginPath(); ctx.arc(w * .78, h * .14, m * .035, 0, TAU); ctx.fill(); glow(ctx, w * .78, h * .14, m * .4, [255, 244, 210], .5);
    ridge(ctx, w, h, h * .5, h * .06, 3, 9, '#c0ae8e');
    // the deck, its piers, the checkpoint roof and two flags
    ctx.fillStyle = '#8a8274'; ctx.fillRect(0, dy, w, m * .035); ctx.fillStyle = '#6a6358'; for (let x = w * .08; x < w; x += w * .2) ctx.fillRect(x, dy + m * .035, m * .05, h);
    ctx.fillStyle = '#b9ad94'; ctx.fillRect(0, dy + m * .035, w, 2);
    ctx.fillStyle = '#4b4a46'; ctx.fillRect(w * .72, dy - m * .2, w * .3, m * .025); for (let i = 0; i < 4; i++) ctx.fillRect(w * (.74 + i * .07), dy - m * .18, m * .012, m * .18);
    [['#3b7a4a', .7], ['#b23a3a', .68]].forEach(([c, fx], i) => { ctx.fillStyle = '#4b4a46'; ctx.fillRect(w * fx, dy - m * .34, 2, m * .34); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(w * fx, dy - m * .34); ctx.lineTo(w * fx - m * .07, dy - m * .33 + Math.sin(t * 2 + i) * 3); ctx.lineTo(w * fx - m * .07, dy - m * .29 + Math.sin(t * 2 + i + 1) * 3); ctx.lineTo(w * fx, dy - m * .3); ctx.fill(); });
    // three lanes of cars, nose to tail, not moving; the black ones are in the middle lane
    const cols = ['#b24a3a', '#d8d2c4', '#4a6a8a', '#8a8f94', '#c9a54a', '#3d5a44', '#e6e2d8', '#6a4a3a'];
    for (let lane = 0; lane < 3; lane++) {
      const s = m * (.03 + lane * .008), y = dy - m * .004 + lane * m * .012;
      for (let i = 0, x = -s + lane * s * .8; x < w * .74; i++, x += s * 2.35) { const suv = lane === 1 && i >= 5 && i <= 9; car(ctx, x, y, s, suv ? '#0b0c0e' : cols[Math.floor(hash(i * 7 + lane * 31) * 8)], suv ? 1 : hash(i + lane) > .7 ? 1 : 0); }
    }
    // heat coming off the roofs
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 50; i++) { const x = hash(i) * w * .75, y = dy - m * (.07 + hash(i + 5) * .1), a = t * 3 + i; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * 5, y - m * .02, x + Math.sin(a + 1) * 3, y - m * .04); }
    ctx.stroke();
  }

  // The line of the land at dusk, and the path the file takes down behind it.
  const landY = (w, h, x) => h * .64 - h * .05 * noise1(x / w * 3 + 2) + (x > w * .5 ? (x - w * .5) / w * h * .1 : 0);

  // ---- 4. Dusk ----
  function dusk(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#0b1530'], [.45, '#3a3a6a'], [.7, '#b0605a'], [.86, '#f0a04a'], [1, '#f7c46a']], 0, h * .66);
    flecks(ctx, w, h, { n: 60, seed: 2, color: '#dfe6ff', bottom: .3, alpha: .7, size: 1.2 });
    // the file: each soldier walks right along the ridge, then down behind it
    const s = m * .075;
    for (let i = 0; i < 9; i++) {
      const u = k * 1.5 - i * .06, x = w * mix(.1, .62, c01(u)), sink = c01((u - .62) * 3.2), y = landY(w, h, x) + sink * s * 1.3;
      if (u > 0 && sink < 1) soldier(ctx, x, y + 2, s, '#05060a', u * 16 + i);
    }
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, landY(w, h, x) + (x > w * .6 ? -s * .1 : 0));
    ctx.lineTo(w, h); ctx.fill();
  }

  // ---- 5. Night vision ----
  function nightVision(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .68;
    sky(ctx, w, h, [[0, '#062b12'], [1, '#0f4a22']], 0, gy);
    ridge(ctx, w, h, h * .5, h * .14, 2, 13, '#145c2a');
    ctx.fillStyle = '#1b7436'; ctx.fillRect(0, gy, w, h - gy);
    // the rock face and the opening in it
    ctx.fillStyle = '#0d3f1c'; ctx.beginPath(); ctx.moveTo(w * .55, gy); ctx.lineTo(w * .62, h * .34); ctx.lineTo(w * .9, h * .3); ctx.lineTo(w, h * .4); ctx.lineTo(w, gy); ctx.fill();
    ctx.fillStyle = '#021006'; ctx.beginPath(); ctx.ellipse(w * .76, gy, m * .07, m * .1, 0, Math.PI, TAU); ctx.fill();
    for (let i = 0; i < 7; i++) { const u = c01(k * 1.3 - i * .07), x = w * mix(.08 + i * .0, .74, u) - i * m * .012, s = m * mix(.11, .06, u); if (u < 1) { glow(ctx, x, gy - s * .5, s * .9, [190, 255, 200], .25); soldier(ctx, x, gy + m * .02 * (1 - u), s, '#c8ffd0', u * 14 + i); } }
    flecks(ctx, w, h, { n: 500, seed: Math.floor(t * 20) + 1, color: '#b8ffc4', size: 1.4, alpha: .22 });
    for (let y = 0; y < h; y += 3) { ctx.fillStyle = 'rgba(0,20,6,.18)'; ctx.fillRect(0, y, w, 1); }
    // the tube
    const g = ctx.createRadialGradient(w / 2, h / 2, m * .42, w / 2, h / 2, m * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (w > h) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, (w - m * 1.24) / 2, h); ctx.fillRect(w - (w - m * 1.24) / 2, 0, (w - m * 1.24) / 2, h); }
  }

  // ---- 6. Thermal ----
  function thermal(ctx, w, h, k, t) {
    const m = Math.min(w, h), top = h * .4, bot = h * .66;
    ctx.fillStyle = '#3a3a3a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { ctx.fillStyle = `rgba(${90 + hash(i) * 60 | 0},${90 + hash(i) * 60 | 0},${90 + hash(i) * 60 | 0},.25)`; const d = m * (.03 + hash(i + 2) * .1); ctx.beginPath(); ctx.ellipse(hash(i + 4) * w, hash(i + 6) * h, d, d * .5, 0, 0, TAU); ctx.fill(); }
    // the tunnel in section: cold, dark, shored with frames
    ctx.fillStyle = '#0c0c0c'; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, top + noise1(x * .01) * m * .03); for (let x = w; x >= 0; x -= 16) ctx.lineTo(x, bot + noise1(x * .013 + 5) * m * .02); ctx.fill();
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; for (let x = w * .06; x < w; x += w * .12) { ctx.beginPath(); ctx.moveTo(x, top + m * .03); ctx.lineTo(x, bot); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const x = w * (mix(-.1, .75, k) - i * .075) + w * .2, s = (bot - top) * .62; if (x < -s || x > w + s) continue; glow(ctx, x, bot - s * .55, s * .8, [255, 255, 255], .28); soldier(ctx, x, bot + 2, s, '#fafafa', k * 12 + i * .37); }
    ctx.fillStyle = '#d0d0d0'; ctx.font = `400 ${Math.max(10, m * .018)}px 'IBM Plex Mono', monospace`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('WHT HOT', w - m * .05, h - m * .14);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(w / 2 - m * .03, h / 2); ctx.lineTo(w / 2 + m * .03, h / 2); ctx.moveTo(w / 2, h / 2 - m * .03); ctx.lineTo(w / 2, h / 2 + m * .03); ctx.stroke();
  }

  // ---- 7. The table ----
  function table(ctx, w, h, k, t) {
    const m = Math.min(w, h), fy = h * .74;
    ctx.fillStyle = '#060504'; ctx.fillRect(0, 0, w, h);
    const lx = w * .46, ly = h * .3;
    const g = ctx.createLinearGradient(0, ly, 0, fy); g.addColorStop(0, 'rgba(255,196,110,.34)'); g.addColorStop(1, 'rgba(255,196,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx - m * .03, ly); ctx.lineTo(lx + m * .03, ly); ctx.lineTo(lx + m * .42, fy); ctx.lineTo(lx - m * .42, fy); ctx.fill();
    ctx.fillStyle = '#1a140c'; ctx.fillRect(lx - 1, 0, 2, ly); ctx.beginPath(); ctx.moveTo(lx - m * .05, ly); ctx.lineTo(lx + m * .05, ly); ctx.lineTo(lx + m * .025, ly - m * .03); ctx.lineTo(lx - m * .025, ly - m * .03); ctx.fill();
    ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(lx, ly + 2, m * .008, 0, TAU); ctx.fill();
    // the table, the chairs along it, plates catching the lamp
    ctx.fillStyle = '#3a2a16'; ctx.fillRect(w * .14, fy - m * .11, w * .66, m * .02); ctx.fillStyle = '#1c140a'; ctx.fillRect(w * .16, fy - m * .09, m * .014, m * .09); ctx.fillRect(w * .78, fy - m * .09, m * .014, m * .09);
    for (let i = 0; i < 6; i++) { const x = w * (.2 + i * .1); ctx.fillStyle = '#0f0b06'; ctx.fillRect(x, fy - m * .2, m * .006, m * .2); ctx.fillRect(x, fy - m * .2, m * .05, m * .008); ctx.fillStyle = 'rgba(255,226,168,.5)'; ctx.beginPath(); ctx.ellipse(x + m * .025, fy - m * .112, m * .022, m * .004, 0, 0, TAU); ctx.fill(); }
    const come = smooth(seg(k, 0, .7));
    human(ctx, w * mix(1.02, .88, come), fy + m * .02, m * .3, { color: '#000', walk: come < 1 ? come * 3 : null, dir: -1, coat: .3 });
  }

  SCENES.border = {
    len: 1000,
    rest: .56,
    init(el, st) {
      st.k = kit(el, {
        label: 'The border fence from the air; a convoy of black SUVs; a jammed bridge; soldiers in silhouette walking down below the horizon at dusk; the same in green night vision, then white-hot thermal; a man at the end of a long table.',
        kicker: 'Below the line',
        beats: [
          [.01, .15, 'The border from the air: one straight line across the desert.'],
          [.17, .31, 'A convoy of black SUVs crosses into Ciudad Juárez to bring one prisoner back.'],
          [.33, .45, 'On the way home the bridge is jammed. Everybody waits.'],
          [.47, .65, 'Dusk. The team walks down towards a tunnel and sinks below the horizon, one by one.'],
          [.67, .79, 'Night vision.'],
          [.81, .91, 'Thermal.'],
          [.93, 1.01, 'The film’s opening card: “In Mexico, Sicario means hitman.”'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .16, air], [.16, .32, convoy], [.32, .46, bridge], [.46, .66, dusk], [.66, .8, nightVision], [.8, .92, thermal], [.92, 1, table]]);
      if (cross(st, 'under', p, .645)) Sound.thump(50, .7);
      st.k.beat(p);
    },
  };

  // A slow, very low drum, like a heartbeat, under a low drone.
  Sound.beds.border = function () {
    return this.bed(.6, (k) => {
      k.osc('sine', 41, .09); k.osc('sine', 61.5, .03);
      k.noise('lowpass', 160, .5, .06);
      k.every(1500, () => { const t0 = this.ctx.currentTime; this.blip(k.out, 70, 38, .3, .5, 'sine', t0); this.blip(k.out, 64, 36, .3, .32, 'sine', t0 + .28); });
    });
  };
}
