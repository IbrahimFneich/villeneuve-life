// sixth: 6 December 1989, for the chapter on Polytechnique. An original memorial in greys. Nothing here shows the
// attack, the man who did it or anyone being hurt, and nothing in it makes a sudden sound.
//   .00-.22  dusk: snow on a hill, a long school building with lit windows, a few students walking up
//   .22-.42  an empty corridor; snow falls outside the window at its end
//   .42-.84  black: fourteen lights, one at a time, each with a name, then all of them held together
//   .84-1.0  the names fade; the lights rise and become the first flakes of a new snowfall over the hill at morning
// The names are real text (an ol), so they can be read, searched and spoken. The canvas takes each light's place
// from its line in the list. Building units are fractions of B, the building's length in pixels.
{
  const NAMES = ['Geneviève Bergeron', 'Hélène Colgan', 'Nathalie Croteau', 'Barbara Daigneault', 'Anne-Marie Edward', 'Maud Haviernick', 'Barbara Klucznik-Widajewicz', 'Maryse Laganière', 'Maryse Leclair', 'Anne-Marie Lemay', 'Sonia Pelletier', 'Michèle Richard', 'Annie St-Arneault', 'Annie Turcotte'];
  const grey = (v, a = 1) => rgba([v, v, v], a);

  function snow(c, w, h, t, n, a, fall = 1) {
    const r = rng(77);
    for (let i = 0; i < n; i++) {
      const s = r(), x0 = r(), y0 = r(), R = .7 + s * s * 2.6;
      const x = ((x0 + Math.sin(t * .3 + i) * .008 + t * .006 * s) % 1) * w, y = ((y0 + t * (.018 + .04 * s) * fall) % 1) * (h + 10) - 5;
      c.fillStyle = grey(250, a * (.35 + .6 * s)); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
    }
  }
  // Where the school stands, and the path to its door (k: 0 at the door, 1 at the lens).
  const place = (w, h) => { const B = Math.max(w * .74, h * .62), bx = w * .54 - B / 2, by = h * .5, door = [bx + B * .49, by + B * .115]; return { B, bx, by, door, path: (k) => [mix(door[0], w * .36, k * k) + Math.sin(k * 4) * w * .05 * k, mix(door[1], h * 1.04, k)] }; };
  // The hill never moves, so each of its two lights is painted once per screen size and then only copied.
  function hillAt(st, w, h, m) {
    const W = st.k.cv.width, H = st.k.cv.height, old = (st.hills ||= [])[m];
    if (old && old.width === W && old.height === H) return old;
    const n = document.createElement('canvas'), g = n.getContext('2d'); n.width = W; n.height = H; g.scale(W / w, H / h); hill(g, w, h, m);
    return (st.hills[m] = n);
  }
  function students(c, w, h, p) {
    const { path } = place(w, h);
    [.98, .82, .77, .56, .4, .3].forEach((k0, i) => { const k = k0 - seg(p, 0, .24) * .22; const [x, y] = path(k), H2 = h * (.022 + .085 * k * k); human(c, x + (i % 2 ? 1 : -1) * H2 * .2, y, H2, { walk: k * 26 + i * .3, dir: i % 3 ? 1 : -1, color: grey(14), coat: .7 }); c.fillStyle = grey(8); if (H2 > 12) c.fillRect(x + (i % 2 ? 1 : -1) * H2 * .2 - H2 * .19, y - H2 * .78, H2 * .15, H2 * .26); });
  }
  function hill(c, w, h, m) { // m: 0 dusk, 1 morning
    const v = (a, b) => (m ? b : a), { B, bx, by, door, path } = place(w, h);
    sky(c, w, h, [[0, grey(v(26, 186))], [.6, grey(v(92, 236))], [1, grey(v(120, 244))]]);
    c.fillStyle = grey(v(74, 212)); c.beginPath(); c.moveTo(0, h * .6);
    for (let x = 0; x <= w + 10; x += 10) c.lineTo(x, h * (.42 - .14 * Math.sin(c01(x / w) * Math.PI) + .02 * noise1(x * .02)));
    c.lineTo(w + 10, h * .6); c.fill();
    c.strokeStyle = grey(v(50, 180)); c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 150; i++) { const x = hash(i) * w, y = h * (.45 - .14 * Math.sin(x / w * Math.PI)), H = h * (.02 + .025 * hash(i + 200)); c.moveTo(x, y); c.lineTo(x, y - H); c.moveTo(x, y - H * .5); c.lineTo(x + H * .2, y - H * .8); c.moveTo(x, y - H * .4); c.lineTo(x - H * .2, y - H * .7); } c.stroke();
    fog(c, w, h * .46, h * .1, [v(110, 240), v(110, 240), v(110, 240)], .6);
    // the school: three long storeys, two taller blocks, snow on every ledge
    const lit = (i) => hash(i * 3.7) < .72;
    const block = (x, y, bw, bh, cols, rows, id) => {
      c.fillStyle = grey(v(38, 150)); c.fillRect(x, y, bw, bh); c.fillStyle = grey(v(176, 252)); c.fillRect(x - 2, y - 3, bw + 4, 4);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const on = lit(id + r * 41 + q); c.fillStyle = on ? grey(v(232, 196)) : grey(v(22, 108)); c.fillRect(x + bw * (q + .2) / cols, y + bh * (r + .26) / rows, bw / cols * .6, bh / rows * .46); }
    };
    const H = B * .115;
    block(bx + B * .16, by - H * .95, B * .2, H * 1.4, 10, 4, 500); block(bx + B * .62, by - H * .75, B * .16, H * 1.2, 8, 3, 900); block(bx, by, B, H, 46, 3, 0);
    c.fillStyle = grey(v(30, 130)); c.fillRect(bx + B * .44, by + H * .3, B * .1, H * .7); c.fillStyle = grey(v(250, 214)); c.fillRect(bx + B * .45, by + H * .5, B * .08, H * .5); c.fillStyle = grey(v(190, 254)); c.fillRect(bx + B * .43, by + H * .26, B * .12, 4);
    // the slope, and the path trodden up to the door
    const g = c.createLinearGradient(0, by + H, 0, h); g.addColorStop(0, grey(v(150, 250))); g.addColorStop(1, grey(v(78, 226)));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, h); c.lineTo(0, by + H * 1.3); c.quadraticCurveTo(door[0], by + H * .72, w, by + H * 1.25); c.lineTo(w, h); c.fill();
    c.fillStyle = grey(v(116, 208)); const L = [], R = []; for (let i = 0; i <= 20; i++) { const [x, y] = path(i / 20), q = 3 + i * i * .0042 * Math.min(w, h * .8) * .06 * 2; L.push([x - q, y]); R.unshift([x + q, y]); } poly(c, L.concat(R)); c.fill();
    // bare trees and lamps on the slope
    for (let i = 0; i < 6; i++) {
      const x = w * [.05, .17, .7, .82, .94, .6][i], y = h * [.8, .7, .74, .84, .7, .92][i], T = h * [.3, .2, .2, .33, .17, .13][i];
      if (i < 5) { c.strokeStyle = grey(v(20, 92)); const limb = (x, y, a, l, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.lineWidth = Math.max(.7, n * .9); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); if (n) { limb(X, Y, a - .3 - .3 * hash(n + i), l * .72, n - 1); limb(X, Y, a + .28 + .3 * hash(n * 3 + i), l * .7, n - 1); } }; limb(x, y, -Math.PI / 2, T * .3, 5); }
    }
  }
  function hall(c, w, h, t, p) {
    const k = seg(p, .2, .44), vx = w / 2, vy = h * .47, f = Math.min(h, w * 1.5) * .72, cam = k * 7, X = 1.75, F = 1.5, C = 1.35, far = 40;
    const at = (x, y, z) => { const q = f / Math.max(.5, z - cam); return [vx + x * q, vy + y * q]; };
    const quad = (a, b, d, e, col) => { c.fillStyle = col; poly(c, [at(...a), at(...b), at(...d), at(...e)]); c.fill(); };
    c.fillStyle = grey(20); c.fillRect(0, 0, w, h);
    for (let z = far - 2; z > cam - 2; z -= 2) {
      const d = c01((z - cam) / 34), s = (v) => grey(mix(v, 66, d)), z1 = z + 2, on = z % 4 === 0;
      quad([-X, F, z], [X, F, z], [X, F, z1], [-X, F, z1], s(on ? 92 : 62)); quad([-X, -C, z], [X, -C, z], [X, -C, z1], [-X, -C, z1], s(48));
      quad([-X, -C, z], [-X, F, z], [-X, F, z1], [-X, -C, z1], s(on ? 118 : 98)); quad([X, -C, z], [X, F, z], [X, F, z1], [X, -C, z1], s(on ? 126 : 106));
      if (on) { quad([-.5, -C, z], [.5, -C, z], [.5, -C, z1 - .3], [-.5, -C, z1 - .3], grey(246)); c.globalAlpha = .34; quad([-.42, F, z], [.42, F, z], [.42, F, z1 - .3], [-.42, F, z1 - .3], grey(226)); c.globalAlpha = 1; }
      for (let i = 0; i < 4; i++) { const a = z + i * .5; quad([-X, -.55, a + .03], [-X, F, a + .03], [-X, F, a + .47], [-X, -.55, a + .47], s(56 + 9 * hash(z * 4 + i))); quad([-X, -.4, a + .15], [-X, -.36, a + .15], [-X, -.36, a + .35], [-X, -.4, a + .35], s(22)); quad([-X, .3, a + .1], [-X, .42, a + .1], [-X, .42, a + .14], [-X, .3, a + .14], s(150)); }
      if (z % 8 === 0) { quad([X, -.75, z + .4], [X, F, z + .4], [X, F, z + 1.5], [X, -.75, z + 1.5], s(46)); quad([X, -.5, z + .7], [X, .2, z + .7], [X, .2, z + 1.2], [X, -.5, z + 1.2], s(178)); }
      else if (z % 8 === 4) quad([X, -.6, z + .2], [X, .35, z + .2], [X, .35, z + 1.8], [X, -.6, z + 1.8], s(150));
    }
    // the end wall and its tall window, with the weather going on behind it
    const a = at(-X, -C, far), b = at(X, F, far); c.fillStyle = grey(70); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    const u = at(-1.15, -1, far), v = at(1.15, 1.05, far), W = v[0] - u[0], H = v[1] - u[1]; c.fillStyle = grey(196); c.fillRect(u[0], u[1], W, H);
    c.fillStyle = grey(255); for (let i = 0; i < 26; i++) c.fillRect(u[0] + hash(i) * W * .96, u[1] + ((hash(i + 50) + t * .09) % 1) * H * .95, 1.4, 1.4);
    c.fillStyle = grey(50); c.fillRect(u[0] + W / 2 - 1, u[1], 2, H); c.fillRect(u[0], u[1] + H * .4, W, 2);
  }

  SCENES.sixth = {
    len: 600, rest: .8,
    init(el, st) {
      st.k = kit(el, {
        label: 'Snow at dusk over a long school building; an empty corridor; fourteen small lights, each beside a name; then morning, and new snow.',
        kicker: '6 December 1989',
        beats: [
          [.02, .2, 'Montréal, 6 December 1989. An engineering school at the end of term.'],
          [.235, .4, 'Villeneuve shot the film in black and white, and filmed every scene twice: once in French, once in English.'],
          [.47, .7, 'Fourteen women were killed that afternoon, because they were women.'],
          [.73, .84, 'The film is dedicated to them.'],
        ],
      });
      st.ol = st.k.add('ol', '');
      st.ol.setAttribute('aria-label', 'The fourteen women');
      st.ol.style.cssText = "position:absolute;z-index:2;top:11svh;left:50%;transform:translateX(-50%);margin:0;padding:0 0 0 1.6em;list-style:none;white-space:nowrap;color:#f2f2f2;font:300 min(2.5svh,5vw)/3.9svh 'Newsreader',serif";
      st.li = NAMES.map((n) => st.k.add('li', '', n, st.ol));
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), c = st.k.ctx;
      if (p < .22) { c.drawImage(hillAt(st, w, h, 0), 0, 0, w, h); students(c, w, h, p); snow(c, w, h, t, 230, .9); c.fillStyle = grey(0, smooth(seg(p, .19, .22))); c.fillRect(0, 0, w, h); }
      else if (p < .45) { hall(c, w, h, t, p); c.fillStyle = grey(0, Math.max(1 - smooth(seg(p, .22, .25)), smooth(seg(p, .39, .44)))); c.fillRect(0, 0, w, h); }
      else {
        c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
        const m = smooth(seg(p, .89, .97));
        if (m > 0) { c.globalAlpha = m; c.drawImage(hillAt(st, w, h, 1), 0, 0, w, h); c.globalAlpha = 1; snow(c, w, h, t, 200, m, .7); }
      }
      const gone = smooth(seg(p, .84, .89)), up = smooth(seg(p, .85, .98)), ox = st.ol.offsetLeft - st.ol.offsetWidth / 2, oy = st.ol.offsetTop;
      st.li.forEach((li, i) => {
        const a = smooth(seg(p, .44 + i * .019, .465 + i * .019)); li.style.opacity = (a * (1 - gone)).toFixed(3);
        if (!a) return;
        const x = ox + 6 + up * ((hash(i + 3) * .9 + .05) * w - ox) + Math.sin(t * .5 + i) * 8 * up, y = mix(oy + li.offsetTop + li.offsetHeight / 2, h * (.06 + .36 * hash(i + 21)), up);
        c.globalAlpha = a * (.5 - .3 * up); c.drawImage(st.glow ||= sprite([[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]), x - 13, y - 13, 26, 26);
        c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill();
      });
      c.globalAlpha = 1;
      st.k.beat(p);
    },
  };
}
// snow hush, close to silence, and nothing on top of it
Sound.beds.sixth = function () { return this.bed(7, (k) => { k.noise('lowpass', 420, .3, .022); }); };
