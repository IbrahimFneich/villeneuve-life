// Un 32 août sur terre (1998). Five shots, cut with dips to black:
//   1 The road     night, a two-lane highway through flat fields, one pair of headlights; the car leaves the road,
//                  rolls, and comes to rest on its roof with one light still on; dawn grows
//   2 Morning      a small figure climbs up to the road and walks along it; the date changes to one that does not exist
//   3 The flight   a jet and its trail across a very large sky; far below, the land goes from green to ochre to white
//   4 The flats    white ground to a hard horizon, violet mountains, blue sky; a yellow taxi leaves two people there
//   5 White        the two of them walking, smaller and smaller, until the white is everything
{
  const BEAM = sprite([[0, 'rgba(255,240,200,.55)'], [1, 'rgba(255,240,200,0)']]);

  function saloon(ctx, x, y, s, col, rot = 0) {
    ctx.save(); ctx.translate(x, y - s * .3); ctx.rotate(rot); ctx.translate(0, s * .3); ctx.fillStyle = col;
    ctx.fillRect(-s, -s * .44, s * 2, s * .32); ctx.beginPath(); ctx.moveTo(-s * .55, -s * .44); ctx.lineTo(-s * .35, -s * .72); ctx.lineTo(s * .35, -s * .72); ctx.lineTo(s * .62, -s * .44); ctx.fill();
    ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(-s * .6, -s * .1, s * .16, 0, TAU); ctx.arc(s * .6, -s * .1, s * .16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff1c4'; ctx.fillRect(s * .93, -s * .38, s * .08, s * .1);
    ctx.restore();
  }

  // ---- 1. The road ----
  function road(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .7, dawn = smooth(seg(k, .6, 1)), s = m * .07;
    sky(ctx, w, h, [[0, `rgb(${mix(4, 40, dawn) | 0},${mix(7, 52, dawn) | 0},${mix(16, 84, dawn) | 0})`], [1, `rgb(${mix(10, 226, dawn) | 0},${mix(16, 150, dawn) | 0},${mix(30, 110, dawn) | 0})`]], 0, gy);
    ctx.globalAlpha = 1 - dawn; flecks(ctx, w, h, { n: 200, seed: 4, color: '#e6ecff', bottom: .62, size: 1.3 }); ctx.globalAlpha = 1;
    ridge(ctx, w, h, gy, h * .02, 6, 3, '#0a1110');
    ctx.fillStyle = `rgb(${mix(10, 44, dawn) | 0},${mix(16, 58, dawn) | 0},${mix(14, 40, dawn) | 0})`; ctx.fillRect(0, gy, w, h);
    ctx.fillStyle = '#15181a'; ctx.fillRect(0, gy + m * .03, w, m * .07); ctx.fillStyle = 'rgba(240,230,190,.7)'; for (let x = -((k * w * 2) % (m * .14)); x < w; x += m * .14) ctx.fillRect(x, gy + m * .063, m * .06, m * .004);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#0c1210'; ctx.fillRect(((hash(i) - k * .8 + 2) % 1.2 - .1) * w, gy - m * .09, 3, m * .12); }
    // the car: along the road, across the line, off the edge, over, and still
    const drive = seg(k, 0, .42), off = smooth(seg(k, .34, .52)), roll = smooth(seg(k, .44, .62));
    const x = w * mix(.05, .56, drive) + off * w * .1, y = gy + m * .09 + off * m * .13;
    if (roll < 1) { ctx.save(); ctx.translate(x + s, y - s * .32); ctx.rotate(off * .25); ctx.globalAlpha = .8; ctx.drawImage(BEAM, 0, -m * .1, m * .7, m * .2); ctx.restore(); ctx.globalAlpha = 1; }
    saloon(ctx, x, y, s, '#1b2126', roll * Math.PI + off * .2 * (1 - roll));
    if (roll >= 1) { ctx.save(); ctx.translate(x - s, y - s * .3); ctx.rotate(Math.PI - .05); ctx.globalAlpha = .5 * (1 - dawn * .7); ctx.drawImage(BEAM, 0, -m * .06, m * .4, m * .12); ctx.restore(); ctx.globalAlpha = 1; }
  }

  // ---- 2. Morning ----
  function morning(ctx, w, h, k, t, st) {
    const m = Math.min(w, h), gy = h * .7;
    sky(ctx, w, h, [[0, '#5d7fa8'], [.7, '#e9b98c'], [1, '#f6dcae']], 0, gy);
    glow(ctx, w * .8, gy, m * .5, [255, 230, 170], .7);
    ridge(ctx, w, h, gy, h * .02, 6, 3, '#3f5a44');
    ctx.fillStyle = '#6f8a52'; ctx.fillRect(0, gy, w, h); ctx.fillStyle = '#3a4046'; ctx.fillRect(0, gy + m * .03, w, m * .07);
    ctx.fillStyle = 'rgba(240,230,190,.8)'; for (let x = -((k * w * .4) % (m * .14)); x < w; x += m * .14) ctx.fillRect(x, gy + m * .063, m * .06, m * .004);
    saloon(ctx, w * mix(.3, .1, k), gy + m * .22, m * .07, '#1b2126', Math.PI);
    const up = seg(k, 0, .3), px = w * mix(.34, .7, k), py = mix(gy + m * .2, gy + m * .06, smooth(up));
    human(ctx, px, py, m * .07, { walk: k * 14, color: '#b23a2e', coat: 1 });
    st.k.read(0, k < .5 ? '31 août' : '32 août');
  }

  // ---- 3. The flight ----
  function flight(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .86;
    sky(ctx, w, h, [[0, '#1d5fa3'], [.7, '#8fc3e6'], [1, '#d9ecf5']], 0, gy);
    const x = w * mix(.02, .9, k), y = h * mix(.5, .3, k), s = m * .03;
    const g = ctx.createLinearGradient(0, 0, x, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(2, m * .006); ctx.beginPath(); ctx.moveTo(0, h * .5 + (h * .5 - y) * .02); ctx.lineTo(x - s, y); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.fillStyle = '#f4f7f9'; ctx.fillRect(-s, -s * .09, s * 2, s * .18); ctx.beginPath(); ctx.moveTo(-s * .2, 0); ctx.lineTo(-s * .8, s * .7); ctx.lineTo(-s * .5, s * .7); ctx.lineTo(s * .3, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 1.2, -s * .5); ctx.lineTo(-s * .9, -s * .5); ctx.lineTo(-s * .7, 0); ctx.fill(); ctx.restore();
    // the ground, a long way down: fields, then dry country, then salt
    const c = k < .5 ? mixc([84, 122, 70], [196, 158, 96], k * 2) : mixc([196, 158, 96], [238, 241, 242], (k - .5) * 2);
    ctx.fillStyle = rgba(c); ctx.fillRect(0, gy, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) ctx.fillRect(((hash(i) - k * 1.5 + 3) % 1.1 - .05) * w, gy + hash(i + 4) * (h - gy), m * (.03 + hash(i + 8) * .08), 2);
    fog(ctx, w, gy, h * .05, [217, 236, 245], .8);
  }

  function flats(ctx, w, h, t, hz) {
    sky(ctx, w, h, [[0, '#1b62b0'], [.7, '#6fb0e0'], [1, '#bfe0f2']], 0, hz);
    ridge(ctx, w, h, hz, h * .07, 3, 41, '#8f86b8'); ridge(ctx, w, h, hz, h * .04, 5, 47, '#a9a2cc');
    const g = ctx.createLinearGradient(0, hz, 0, h); g.addColorStop(0, '#f6f8f8'); g.addColorStop(1, '#dfe6e8'); ctx.fillStyle = g; ctx.fillRect(0, hz, w, h);
    ctx.strokeStyle = 'rgba(150,170,180,.25)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i / 15 - .5) * 2.6; ctx.moveTo(w / 2 + Math.tan(a) * (h - hz) * .02, hz); ctx.lineTo(w / 2 + Math.tan(a) * (h - hz) * 1.4, h); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); for (let i = 0; i < 30; i++) { const x = hash(i) * w, a = t * 2 + i; ctx.moveTo(x, hz + 2); ctx.quadraticCurveTo(x + Math.sin(a) * 6, hz - 4, x + Math.sin(a + 1) * 4, hz - 9); } ctx.stroke();
  }

  // ---- 4. The flats ----
  function arrive(ctx, w, h, k, t) {
    const m = Math.min(w, h), hz = h * .56, back = smooth(seg(k, .55, 1)), gy = hz + (h - hz) * mix(.55, .2, back), s = m * mix(.075, .022, back);
    flats(ctx, w, h, t, hz);
    const inn = smooth(seg(k, 0, .28)), out = smooth(seg(k, .45, .8)), tx = w * (mix(-.2, .5, inn) - out * .8);
    ctx.fillStyle = 'rgba(80,100,110,.25)'; ctx.beginPath(); ctx.ellipse(tx, gy + s * .04, s * 1.2, s * .1, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(tx, gy); ctx.scale(out > 0 ? -1 : 1, 1); saloon(ctx, 0, 0, s, '#e8b61e'); ctx.fillStyle = '#1b1b1b'; ctx.fillRect(-s * .12, -s * .8, s * .24, s * .08); ctx.restore();
    const outA = seg(k, .3, .42); if (outA <= 0) return;
    const px = w * .5 + s * 1.5; ctx.globalAlpha = outA;
    human(ctx, px, gy + s * .1, s * .95, { color: '#b23a2e', coat: 1 }); human(ctx, px + s * .6, gy + s * .1, s, { color: '#20303c' });
    ctx.globalAlpha = 1;
  }

  // ---- 5. White ----
  function white(ctx, w, h, k, t) {
    const m = Math.min(w, h), hz = h * .56, s = m * mix(.022, .008, k), gy = hz + (h - hz) * mix(.2, .06, k), px = w * mix(.5, .56, k);
    flats(ctx, w, h, t, hz);
    human(ctx, px, gy, s * .95, { walk: k * 20, color: '#b23a2e', coat: 1 }); human(ctx, px + s * .7, gy, s, { walk: k * 20 + .4, color: '#20303c' });
    const a = smooth(seg(k, .45, 1)); ctx.fillStyle = `rgba(246,248,248,${a.toFixed(3)})`; ctx.fillRect(0, 0, w, h);
  }

  SCENES.flats = {
    len: 800,
    rest: .72,
    init(el, st) {
      st.k = kit(el, {
        label: 'A car leaves a night road and rolls into a field; at dawn a small figure walks away along the road; a jet crosses a huge sky; a yellow taxi leaves two people on white salt flats under a hard blue sky.',
        kicker: 'The 32nd of August',
        readout: ['Date'],
        beats: [
          [.01, .19, 'A highway at night. Simone’s car leaves the road.'],
          [.21, .35, 'She walks away from it, and decides to have a child.'],
          [.37, .49, 'Her best friend agrees to be the father, on one condition: it has to happen in a desert.'],
          [.51, .83, 'So they leave for Salt Lake City, and the salt flats of Utah.'],
          [.85, .97, 'The title is a date: the 32nd of August, on Earth.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      if (p < .2) st.k.read(0, '31 août'); else if (p >= .36) st.k.read(0, '32 août');
      shots(ctx, w, h, p, t, [[0, .2, road], [.2, .36, (c, a, b, k, tt) => morning(c, a, b, k, tt, st)], [.36, .5, flight], [.5, .84, arrive], [.84, 1, white]]);
      if (cross(st, 'date', p, .28)) Sound.tick();
      st.k.beat(p);
    },
  };

  // Wind over a plain, very soft.
  Sound.beds.flats = function () {
    return this.bed(3, (k) => {
      const [, f] = k.noise('bandpass', 600, .5, .07);
      k.lfo(f.frequency, .05, 220);
    });
  };
}
