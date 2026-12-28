// Maelström (2000). Five shots, cut with dips to black:
//   1 The narrator  a cellar, one hanging lamp, a wet block; on it a huge old fish, alive; behind it a man and a cleaver
//   2 The street    night, heavy rain; headlights come through, someone is crossing; the car goes on; a hat on the road
//   3 The quay      grey dawn; the car runs off the edge into the river, and the picture goes under with it
//   4 Under water   the car on the bottom, a diver coming down with a lamp, and fish circling until they are a well
//   5 The block     the fish again, with one more thing to say; the cleaver comes down and the picture cuts to black
// The fish breathes by time; everything else is the scroll. Nothing violent is drawn: only the hat, and the cut.
{
  const LAMP = sprite([[0, 'rgba(255,214,150,.55)'], [.5, 'rgba(255,190,110,.16)'], [1, 'rgba(255,190,110,0)']]);
  const BUB = sprite([[0, 'rgba(220,244,240,0)'], [.7, 'rgba(220,244,240,.1)'], [.9, 'rgba(220,244,240,.7)'], [1, 'rgba(220,244,240,0)']]);

  // The fish on the block, head to the left: heavy head, underslung jaw that works, plates along the back.
  function fish(ctx, x, y, s, t, gape) {
    const breath = .5 + .5 * Math.sin(t * 1.7), jaw = s * (.03 + breath * .035 + gape * .14);
    ctx.fillStyle = '#4c554c'; ctx.beginPath(); ctx.moveTo(x - s, y - s * .04); ctx.quadraticCurveTo(x - s * .7, y - s * .34, x - s * .1, y - s * .3); ctx.quadraticCurveTo(x + s * .6, y - s * .22, x + s * .9, y - s * .04); ctx.lineTo(x + s * 1.18, y - s * .22); ctx.lineTo(x + s * 1.12, y + s * .02); ctx.lineTo(x + s * 1.2, y + s * .16); ctx.lineTo(x + s * .9, y + s * .06); ctx.quadraticCurveTo(x + s * .3, y + s * .2, x - s * .5, y + s * .16); ctx.lineTo(x - s * .92, y + s * .08); ctx.fill();
    ctx.fillStyle = '#2f372f'; ctx.beginPath(); ctx.moveTo(x - s * .98, y + s * .02); ctx.quadraticCurveTo(x - s * .7, y + s * .1 + jaw, x - s * .4, y + s * .14); ctx.lineTo(x - s * .5, y + s * .02); ctx.fill();
    ctx.fillStyle = '#737d70'; for (let i = 0; i < 11; i++) { const px = x - s * .3 + i * s * .1; ctx.beginPath(); ctx.moveTo(px, y - s * (.29 - i * .008)); ctx.lineTo(px + s * .05, y - s * (.36 - i * .01)); ctx.lineTo(px + s * .1, y - s * (.28 - i * .008)); ctx.fill(); }
    ctx.strokeStyle = 'rgba(20,26,20,.6)'; ctx.lineWidth = Math.max(1, s * .012); ctx.beginPath(); ctx.arc(x - s * .42, y - s * .05, s * .16 + breath * s * .01, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#d9c98a'; ctx.beginPath(); ctx.arc(x - s * .7, y - s * .12, s * .045, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0f0c'; ctx.beginPath(); ctx.arc(x - s * .7, y - s * .12, s * .024, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s * .71, y - s * .13, s * .008, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,.16)'; ctx.beginPath(); ctx.ellipse(x - s * .1, y - s * .2, s * .7, s * .05, -.05, 0, TAU); ctx.fill();
  }
  function cellar(ctx, w, h, k, t, chop) {
    const m = Math.min(w, h), by = h * .66, s = Math.min(m * .34, w * .36), cx = w * .5;
    ctx.fillStyle = '#080a09'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(30,36,32,${.3 + hash(i) * .3})`; ctx.fillRect(w * i / 9, 0, w / 9 - 2, by); }
    // the man behind the block: a bulk in an apron, one arm up
    const up = chop === null ? .25 + .05 * Math.sin(t * .6) : mix(.9, -.35, smooth(seg(chop, 0, 1)));
    ctx.fillStyle = '#27302b'; ctx.beginPath(); ctx.ellipse(cx + s * .5, by - s * .7, s * .46, s * .8, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + s * .5, by - s * 1.6, s * .2, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(cx + s * .86, by - s * 1.2); ctx.rotate(-1.2 - up); ctx.fillRect(0, -s * .09, s * .8, s * .18);
    ctx.fillStyle = '#9aa39c'; ctx.fillRect(s * .72, -s * .36, s * .5, s * .34); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(s * .56, -s * .06, s * .2, s * .07); ctx.restore();
    ctx.drawImage(LAMP, cx - m * .7, -m * .2, m * 1.4, m * 1.6);
    ctx.strokeStyle = '#1e2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx + Math.sin(t * .5) * 3, h * .12); ctx.stroke(); ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(cx + Math.sin(t * .5) * 3, h * .13, m * .012, 0, TAU); ctx.fill();
    // the block, wet, and the fish on it
    ctx.fillStyle = '#5a4630'; ctx.fillRect(cx - s * 1.5, by, s * 3, s * .22); ctx.fillStyle = '#3a2c1c'; ctx.fillRect(cx - s * 1.4, by + s * .22, s * .25, h); ctx.fillRect(cx + s * 1.15, by + s * .22, s * .25, h);
    ctx.fillStyle = 'rgba(200,230,220,.16)'; ctx.fillRect(cx - s * 1.5, by, s * 3, s * .03);
    fish(ctx, cx, by - s * .17, s, t, chop === null ? seg(k, .5, .9) * .4 : 1 - seg(chop, .5, 1) * .6);
    ctx.fillStyle = 'rgba(200,230,220,.5)'; for (let i = 0; i < 5; i++) { const u = (t * .35 + i * .21) % 1; ctx.fillRect(cx - s * 1.3 + i * s * .6, by + s * .22 + u * (h - by), 2, 5); }
  }

  // ---- 2. The street ----
  function street(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .66;
    sky(ctx, w, h, [[0, '#04070c'], [1, '#101a26']], 0, gy);
    for (let i = 0; i < 12; i++) { const x = hash(i) * w, bw = m * (.1 + hash(i + 3) * .14), top = gy - m * (.2 + hash(i + 5) * .34); ctx.fillStyle = '#0a111a'; ctx.fillRect(x, top, bw, gy - top); ctx.fillStyle = '#d9b869'; for (let j = 0; j < 5; j++) if (hash(i * 9 + j) > .55) ctx.fillRect(x + bw * (.15 + (j % 3) * .28), top + (gy - top) * (.15 + Math.floor(j / 3) * .3 + hash(i + j) * .2), bw * .12, m * .02); }
    const g = ctx.createLinearGradient(0, gy, 0, h); g.addColorStop(0, '#16222e'); g.addColorStop(1, '#05080c'); ctx.fillStyle = g; ctx.fillRect(0, gy, w, h);
    // the lamp and its pool of light on the wet road
    const lx = w * .46; ctx.fillStyle = '#05080c'; ctx.fillRect(lx, gy - m * .4, 3, m * .4); ctx.fillRect(lx, gy - m * .4, m * .06, 3);
    ctx.drawImage(LAMP, lx + m * .06 - m * .3, gy - m * .4 - m * .1, m * .6, m * .9);
    ctx.fillStyle = 'rgba(255,200,120,.16)'; ctx.beginPath(); ctx.ellipse(lx + m * .06, gy + m * .1, m * .28, m * .05, 0, 0, TAU); ctx.fill();
    // the car: its lights come from the right, pass, and leave to the left
    const cx = w * mix(1.25, -.35, k), cy = gy + m * .12, s = m * .11;
    ctx.save(); ctx.globalAlpha = .55; ctx.translate(cx - s, cy - s * .3); ctx.scale(-1, 1); ctx.drawImage(LAMP, 0, -m * .14, m * .8, m * .28); ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#05080c'; ctx.fillRect(cx - s, cy - s * .44, s * 2, s * .34); ctx.beginPath(); ctx.moveTo(cx - s * .5, cy - s * .44); ctx.lineTo(cx - s * .3, cy - s * .74); ctx.lineTo(cx + s * .4, cy - s * .74); ctx.lineTo(cx + s * .65, cy - s * .44); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillRect(cx - s * 1.02, cy - s * .36, s * .08, s * .1); ctx.fillStyle = '#e2342a'; ctx.fillRect(cx + s * .95, cy - s * .36, s * .07, s * .1);
    ctx.fillStyle = 'rgba(226,52,42,.25)'; ctx.fillRect(cx + s, cy, s * 1.6, 3);
    // someone crossing under the lamp. After the car has gone by, only the hat.
    const px = lx + m * .1, py = gy + m * .09;
    if (cx > px + s) human(ctx, px - seg(k, 0, .4) * m * .06 + m * .06, py, m * .13, { walk: k * 8, color: '#020406', coat: 1, dir: -1 });
    else { ctx.fillStyle = '#020406'; ctx.beginPath(); ctx.ellipse(px, py, m * .03, m * .008, 0, 0, TAU); ctx.fill(); ctx.fillRect(px - m * .016, py - m * .016, m * .032, m * .016); }
    flecks(ctx, w, h, { n: 380, seed: 31, color: 'rgba(190,210,230,.4)', size: 1, fall: 2, drift: -.3, len: m * .05, t });
  }

  function underwater(ctx, w, h, t, top = 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, w, h - top); ctx.clip();
    sky(ctx, w, h, [[0, '#3f9a8e'], [.5, '#17564f'], [1, '#062421']], top, h);
    for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(180,240,225,.07)'; const x = w * (i / 7) + Math.sin(t * .4 + i) * w * .02; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + w * .06, top); ctx.lineTo(x + w * .16 + Math.sin(t * .6 + i) * 10, h); ctx.lineTo(x + w * .04, h); ctx.fill(); }
    ctx.restore();
  }
  function sunkCar(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#04100f';
    ctx.fillRect(-s, -s * .44, s * 2, s * .34); ctx.beginPath(); ctx.moveTo(-s * .5, -s * .44); ctx.lineTo(-s * .3, -s * .74); ctx.lineTo(s * .4, -s * .74); ctx.lineTo(s * .65, -s * .44); ctx.fill();
    ctx.beginPath(); ctx.arc(-s * .6, -s * .1, s * .17, 0, TAU); ctx.arc(s * .6, -s * .1, s * .17, 0, TAU); ctx.fill(); ctx.restore();
  }

  // ---- 3. The quay ----
  function quay(ctx, w, h, k, t) {
    const m = Math.min(w, h), dive = smooth(seg(k, .5, 1)), wl = mix(h * .6, -h * .1, dive), qx = w * .56, s = m * .12;
    sky(ctx, w, h, [[0, '#7f8a8c'], [1, '#b9c0bd']], 0, h * .6);
    ridge(ctx, w, h, mix(h * .52, h * -.2, dive), h * .06, 5, 3, '#59666a');
    // the quay, the bollards, and the car going over
    ctx.fillStyle = '#2b3336'; ctx.fillRect(qx, wl - m * .14, w, h); for (let i = 0; i < 3; i++) ctx.fillRect(qx + m * (.05 + i * .2), wl - m * .17, m * .025, m * .03);
    const go = seg(k, .05, .45), fall = smooth(seg(k, .28, .62)), cx = mix(w * .95, qx - s * .6, go), cy = wl - m * .14 + fall * (h * .5 + m * .14);
    underwater(ctx, w, h, t, wl);
    sunkCar(ctx, cx, cy, s, -fall * 1.1);
    ctx.fillStyle = 'rgba(200,214,212,.5)'; ctx.fillRect(0, wl, qx, 2);
    const sp = seg(k, .3, .42) * (1 - seg(k, .42, .6));
    if (sp > 0) for (let i = 0; i < 12; i++) { const a = -Math.PI * (i / 11), r = m * .16 * sp * (1 + hash(i) * .5); ctx.fillStyle = `rgba(230,240,238,${(.8 * (1 - seg(k, .42, .6))).toFixed(3)})`; ctx.beginPath(); ctx.arc(qx - s * .6 + Math.cos(a) * r, wl + Math.sin(a) * r * 1.2, m * .008, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 14; i++) { const u = (t * .3 + i / 14) % 1, d = m * (.006 + hash(i) * .012); ctx.globalAlpha = seg(k, .4, .5) * (1 - u); ctx.drawImage(BUB, cx + (hash(i + 4) - .5) * s * 1.4 - d, cy - u * h * .4 - d, d * 2, d * 2); }
    ctx.globalAlpha = 1;
  }

  // ---- 4. Under water ----
  function deep(ctx, w, h, k, t) {
    const m = Math.min(w, h), well = smooth(seg(k, .45, .95)), by = h * .9;
    underwater(ctx, w, h, t);
    ctx.fillStyle = '#041a18'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, by - noise1(x * .006) * m * .06); ctx.lineTo(w, h); ctx.fill();
    ctx.globalAlpha = 1 - well; sunkCar(ctx, w * .22, by - m * .01, m * .13, -.5);
    // the diver, coming down with a lamp
    const dx = w * mix(.9, .5, smooth(k)), dy = h * mix(.05, .52, smooth(seg(k, 0, .6)));
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(-2.3); ctx.drawImage(LAMP, 0, -m * .1, m * .5, m * .2); ctx.restore();
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(.9); human(ctx, 0, m * .05, m * .1, { color: '#020a09', walk: k * 9 }); ctx.fillStyle = '#d9622b'; ctx.fillRect(-m * .012, -m * .03, m * .024, m * .04); ctx.restore();
    ctx.globalAlpha = 1;
    // the shoal: fish on rings that turn, and close into a well seen from above
    const cx = w * .5, cy = h * mix(.5, .52, well);
    if (well > 0) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * .5 * well + 1); g.addColorStop(0, `rgba(1,8,8,${well.toFixed(3)})`); g.addColorStop(.6, `rgba(3,26,24,${(well * .7).toFixed(3)})`); g.addColorStop(1, 'rgba(3,26,24,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
    for (let i = 0; i < 170; i++) {
      const ring = i % 6, ra = m * mix(.5 + ring * .05, .07 + ring * .075, well) * (1 + .1 * Math.sin(i)), ecc = mix(.28, .9, well);
      const a = i * 2.399 + (t * .25 + k * 6) * (1.6 - ring * .18), x = cx + Math.cos(a) * ra * (w > h ? 1.25 : .8), y = cy + Math.sin(a) * ra * ecc, s = m * (.011 + hash(i) * .012) * mix(1, .7 + ring * .12, well);
      const dir = Math.atan2(Math.cos(a) * ecc, -Math.sin(a));
      ctx.save(); ctx.translate(x, y); ctx.rotate(dir); ctx.fillStyle = hash(i + 7) > .8 ? '#e3c877' : '#bfe6dc'; ctx.globalAlpha = .5 + hash(i + 3) * .5;
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * .32, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * .8, 0); ctx.lineTo(-s * 1.5, -s * .4); ctx.lineTo(-s * 1.5, s * .4); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  SCENES.whirl = {
    len: 850,
    rest: .08,
    init(el, st) {
      st.k = kit(el, {
        label: 'A huge old fish on a fishmonger’s block under a lamp; a rainy street at night with a car passing and a hat left on the road; a car sinking in a river; a diver and a whirlpool of fish; the cleaver coming down.',
        kicker: 'Told by a fish',
        beats: [
          [.01, .19, 'The story is told by a fish on a fishmonger’s block.'],
          [.21, .37, 'Bibiane is 25. One night she hits a man with her car, and drives on.'],
          [.39, .55, 'She gets rid of the car by driving it into the river.'],
          [.57, .83, 'Then she meets the dead man’s son. He is a diver.'],
          [.85, .97, 'The fish has one more thing to say.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .2, (c, a, b, k, tt) => cellar(c, a, b, k, tt, null)], [.2, .38, street], [.38, .56, quay], [.56, .84, deep], [.84, 1, (c, a, b, k, tt) => cellar(c, a, b, k, tt, seg(k, .55, .9))]]);
      if (p >= .985) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); }
      if (cross(st, 'splash', p, .44) && Sound.live()) Sound.burst(Sound.master, 'lowpass', 900, .6, .7, .35);
      if (cross(st, 'chop', p, .985) && Sound.live()) { Sound.burst(Sound.master, 'lowpass', 500, 1, .12, .6); Sound.blip(Sound.master, 120, 60, .12, .4); }
      st.k.beat(p);
    },
  };

  // A cellar: slow drips and a low water tone.
  Sound.beds.whirl = function () {
    return this.bed(1, (k) => {
      k.osc('sine', 62, .07); k.noise('lowpass', 300, .5, .05);
      k.every(1900, () => { this.blip(k.out, 1500 + Math.random() * 500, 700, .09, .1); });
    });
  };
}
