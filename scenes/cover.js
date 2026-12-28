// The cover: the approach. One person walks across a plain towards something far too large, standing in fog.
// Scroll is the walk: the shape grows from a mark on the horizon until it is all there is, and the page goes dark.
// Time only moves the fog. The shape is a tall lens hanging just above the ground; it is nobody's ship in particular.
{
  const MIST = sprite([[0, 'rgba(150,158,166,.5)'], [.5, 'rgba(150,158,166,.16)'], [1, 'rgba(150,158,166,0)']]);
  const GLOW = sprite([[0, 'rgba(240,138,60,.3)'], [.4, 'rgba(240,138,60,.09)'], [1, 'rgba(240,138,60,0)']]);
  const puffs = (() => { const r = rng(7); return Array.from({ length: 22 }, () => ({ x: r(), y: r(), s: .5 + r(), v: .4 + r(), ph: r() * 9 })); })();

  SCENES.approach = {
    len: 380,
    rest: .14,
    init(el, st) { st.cv = el.querySelector('.cv'); st.ctx = st.cv.getContext('2d'); },
    frame(p, t, el, st) {
      const { cv, ctx } = st;
      fit(cv);
      const dpr = cv.width / Math.max(1, cv.clientWidth), w = cv.clientWidth, h = cv.clientHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k = c01(p), z = smooth(seg(k, .04, .96)); // z: how much of the walk is done
      const hz = h * mix(.7, .8, z), cx = w / 2;

      sky(ctx, w, h, [[0, '#07090c'], [.4, '#12161a'], [.74, '#272b2f'], [1, '#0b0d0f']], 0, hz);
      // a little warmth behind it, low on the horizon: the only colour on the cover
      const gr = h * mix(.9, 1.6, z);
      ctx.drawImage(GLOW, cx - gr, hz - gr * .75, gr * 2, gr * 1.5);

      // far ridges, sinking as we come down onto the plain
      ctx.fillStyle = '#15181b';
      ctx.beginPath(); ctx.moveTo(0, hz);
      for (let x = 0; x <= w; x += 8) ctx.lineTo(x, hz - h * .05 * (noise1(x / w * 5 + 3) + .5 * noise1(x / w * 17)) * (1 - z * .7));
      ctx.lineTo(w, hz); ctx.closePath(); ctx.fill();

      // the shape: nine times taller at the end of the walk than at the start
      const H = h * .44 * Math.pow(9, z), W = H * .2, by = hz - h * .03 * (1 + z * 4);
      const g = ctx.createLinearGradient(cx - W / 2, 0, cx + W / 2, 0);
      g.addColorStop(0, '#040506'); g.addColorStop(.62, '#0a0c0e'); g.addColorStop(1, '#15191c');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, by - H / 2, W / 2, H / 2, 0, 0, TAU); ctx.fill();

      // the plain, and the dark the shape lays on it
      const gg = ctx.createLinearGradient(0, hz, 0, h);
      gg.addColorStop(0, '#22262a'); gg.addColorStop(.25, '#14171a'); gg.addColorStop(1, '#07080a');
      ctx.fillStyle = gg; ctx.fillRect(0, hz, w, h - hz);
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      ctx.beginPath(); ctx.ellipse(cx, hz + (h - hz) * .1, W * .9, Math.max(2, (h - hz) * .05 * (1 + z)), 0, 0, TAU); ctx.fill();

      // fog: slow banks across the foot of the shape, thinning as we get close
      fog(ctx, w, hz, h * .09, [120, 128, 136], .5 * (1 - z * .6));
      ctx.globalAlpha = .9 * (1 - z * .75);
      puffs.forEach((f) => {
        const s = h * (.28 + f.s * .5), x = ((f.x + t * .004 * f.v + z * .25 * (f.x - .5)) % 1.3 - .15) * w, y = hz - s * .45 + (f.y - .5) * h * .16 + Math.sin(t * .1 + f.ph) * 6;
        ctx.drawImage(MIST, x - s, y, s * 2, s * .8);
      });
      ctx.globalAlpha = 1;

      // the walker, seen from behind: almost the same size all the way, which is the point
      const hh = h * mix(.03, .042, z);
      human(ctx, cx, h * .94, hh, { walk: k * 46, color: '#020203', coat: .6 });
      ctx.fillStyle = 'rgba(0,0,0,.4)';
      ctx.beginPath(); ctx.ellipse(cx, h * .94 + 1, hh * .3, hh * .05, 0, 0, TAU); ctx.fill();

      const dark = seg(k, .86, .98);
      if (dark > 0) { ctx.fillStyle = `rgba(7,8,10,${dark.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
    },
  };
}
