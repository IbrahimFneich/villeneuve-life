// Enemy (2013). Six shots in sick yellow, ochre and brown-black, cut with dips to black:
//   1 The city     towers fading into smog, two of them twisting, tram wires, a tram going by
//   2 The lecture  a hall from the back, a small man at a board drawing the same loop, again and again
//   3 The film     a dark flat; on a laptop, a hotel lobby with a bellhop in the background: the watcher's own shape
//   4 The room     a hotel room side-on; two identical men walk towards each other until they are one outline
//   5 The walker   the skyline again: something on eight long legs steps between the towers, far above the roofs
//   6 The door     a corridor, a bedroom door; it opens on a spider as big as the room, backing against the wall
// The spider walks by scroll: every foot is planted at a place worked out from progress, so it is the same both ways.
{
  const SMOG = sprite([[0, 'rgba(214,180,70,.55)'], [.5, 'rgba(214,180,70,.2)'], [1, 'rgba(214,180,70,0)']]);
  const INK = '#171303';

  function skyline(ctx, w, h, pan, t, tram = true) {
    const m = Math.min(w, h);
    sky(ctx, w, h, [[0, '#a8892a'], [.55, '#d4b548'], [1, '#e3cc74']]);
    [[.7, 'rgba(120,98,30,.35)', .16, 21], [.6, 'rgba(84,68,18,.6)', .22, 43], [.46, '#3d3009', .3, 77]].forEach(([top, col, wd, seed], layer) => {
      for (let i = 0; i < 11; i++) {
        const x = ((hash(seed + i * 3) - pan * (.3 + layer * .35) + 2) % 1.25 - .12) * w, bw = m * wd * (.35 + hash(seed + i) * .5), y = h * (top - hash(seed + i + 9) * .26);
        ctx.fillStyle = col;
        if (layer === 1 && i % 5 === 0) { for (let f = 0; f < 26; f++) { const yy = y + (h - y) * (f / 26); ctx.beginPath(); ctx.ellipse(x + bw / 2 + Math.sin(f * .32) * bw * .14, yy, bw * .46, (h - y) / 26 * .62, 0, 0, TAU); ctx.fill(); } }
        else ctx.fillRect(x, y, bw, h - y);
        if (layer === 2) { ctx.fillStyle = 'rgba(227,204,116,.22)'; for (let j = 0; j < 22; j++) ctx.fillRect(x + hash(seed + i * 40 + j) * bw * .9, y + hash(seed + i * 40 + j + 500) * (h - y), bw * .05, m * .004); }
      }
      for (let i = 0; i < 5; i++) { const d = h * (.3 + hash(seed + i + 60) * .3); ctx.globalAlpha = .8; ctx.drawImage(SMOG, hash(seed + i + 70) * w - d, h * (.45 + hash(seed + i + 80) * .35) - d * .4 + Math.sin(t * .1 + i) * 4, d * 2, d * .8); }
      ctx.globalAlpha = 1;
    });
    if (!tram) return;
    // tram wires and a tram along the bottom of the picture
    const wy = h * .82; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(w, wy); ctx.moveTo(0, wy - m * .012); ctx.lineTo(w, wy - m * .012); ctx.stroke();
    for (let x = w * .1; x < w; x += w * .3) { ctx.fillStyle = INK; ctx.fillRect(x, wy - m * .03, 2, h); }
    const tx = ((pan * 2.4) % 1.5 - .25) * w, s = m * .16;
    ctx.fillStyle = INK; ctx.fillRect(tx, wy + m * .03, s, m * .06); ctx.fillStyle = '#d9b92e'; for (let i = 0; i < 6; i++) ctx.fillRect(tx + s * (.05 + i * .155), wy + m * .04, s * .11, m * .022);
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(tx + s * .5, wy + m * .03); ctx.lineTo(tx + s * .6, wy); ctx.stroke();
    ctx.fillStyle = INK; ctx.fillRect(0, wy + m * .09, w, h);
  }

  // ---- 2. The lecture ----
  function lecture(ctx, w, h, k, t) {
    const m = Math.min(w, h);
    ctx.fillStyle = '#2a2208'; ctx.fillRect(0, 0, w, h);
    const bx = w * .2, by = h * .12, bw = w * .6, bh = h * .34;
    ctx.fillStyle = '#12100a'; ctx.fillRect(bx, by, bw, bh); glow(ctx, w * .5, by + bh * .5, m * .7, [217, 185, 46], .1);
    // the loop on the board: drawn, wiped, drawn again
    const u = (k * 3) % 1, n = 220;
    ctx.strokeStyle = '#e9dc9a'; ctx.lineWidth = Math.max(1.5, m * .004); ctx.lineCap = 'round'; ctx.globalAlpha = 1 - seg(u, .88, 1); ctx.beginPath();
    for (let i = 0; i <= n * Math.min(1, u * 1.25); i++) { const a = (i / n) * TAU * 3, r = bh * (.12 + .1 * (i / n)) * (1 + .5 * Math.sin(a * .33)), x = bx + bw * .5 + Math.cos(a) * r * 1.9, y = by + bh * .5 + Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.globalAlpha = 1;
    human(ctx, bx + bw * mix(.2, .8, Math.min(1, u * 1.25)), by + bh + m * .06, m * .09, { color: INK, coat: .3 });
    ctx.fillStyle = '#1c1706'; ctx.fillRect(0, by + bh + m * .06, w, h);
    // the rows of seats, rising towards us, with a few heads
    for (let r = 0; r < 6; r++) {
      const y = h * (.6 + r * .075), s = m * (.03 + r * .008);
      ctx.fillStyle = `rgb(${34 - r * 4},${28 - r * 3},${9 - r})`; ctx.fillRect(0, y, w, h);
      ctx.fillStyle = '#0c0a03';
      for (let i = 0; i < 16; i++) if (hash(r * 20 + i) > .62) { const x = w * ((i + .5 + (r % 2) * .5) / 16); ctx.beginPath(); ctx.arc(x, y - s * .6, s * .5, 0, TAU); ctx.fill(); ctx.fillRect(x - s * .8, y - s * .2, s * 1.6, s); }
    }
  }

  // ---- 3. The film ----
  function film(ctx, w, h, k, t) {
    const m = Math.min(w, h), sw = Math.min(w * .7, m * .9), sh = sw * .58, sx = w / 2 - sw / 2, sy = h * .16, zoom = 1 + smooth(k) * .25;
    ctx.fillStyle = '#0a0803'; ctx.fillRect(0, 0, w, h);
    glow(ctx, w / 2, sy + sh / 2, sw, [217, 185, 46], .16);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip(); ctx.translate(w / 2, sy + sh / 2); ctx.scale(zoom, zoom); ctx.translate(-w / 2, -(sy + sh / 2));
    // on the screen: a hotel lobby in an old film
    sky(ctx, w, h, [[0, '#c9a94a'], [1, '#8c6f24']]);
    const fy = sy + sh * .78; ctx.fillStyle = '#5a4514'; ctx.fillRect(sx, fy, sw, sh);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#7a6020'; ctx.fillRect(sx + sw * (.08 + i * .21), sy, sw * .05, fy - sy); }
    ctx.fillStyle = '#4a380f'; ctx.fillRect(sx + sw * .58, fy - sh * .2, sw * .3, sh * .2);
    human(ctx, sx + sw * .3, fy + sh * .08, sh * .5, { color: '#2a1f06', coat: .4 }); human(ctx, sx + sw * .42, fy + sh * .1, sh * .52, { color: '#2a1f06', coat: 1 });
    // the bellhop at the back: small, and exactly the watcher's outline
    const bx = sx + sw * .7, bs = sh * .3; human(ctx, bx, fy - sh * .02, bs, { color: '#171303', coat: .3 }); ctx.fillStyle = '#171303'; ctx.fillRect(bx - bs * .09, bs * -1.03 + fy - sh * .02, bs * .18, bs * .06);
    ctx.strokeStyle = `rgba(255,236,160,${(seg(k, .45, .7) * .9).toFixed(3)})`; ctx.lineWidth = 1.5; ctx.strokeRect(bx - bs * .3, fy - sh * .02 - bs * 1.12, bs * .6, bs * 1.2);
    for (let y = sy; y < sy + sh; y += 3) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(sx, y, sw, 1); }
    ctx.restore();
    ctx.fillStyle = '#050402'; ctx.fillRect(sx - sw * .04, sy + sh, sw * 1.08, m * .025);
    // the watcher, from behind
    const s = m * .9; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); human(ctx, w * .5, h + s * .52, s, { color: '#000', coat: .3 }); ctx.restore();
  }

  // ---- 4. The room ----
  function room(ctx, w, h, k, t) {
    const m = Math.min(w, h), fy = h * .78, meet = smooth(seg(k, .05, .85));
    ctx.fillStyle = '#3a2f0c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d9c466'; ctx.fillRect(w * .38, h * .16, w * .24, h * .4); ctx.fillStyle = '#3a2f0c'; ctx.fillRect(w * .498, h * .16, w * .004, h * .4); ctx.fillRect(w * .38, h * .35, w * .24, h * .006);
    glow(ctx, w * .5, h * .36, m * .7, [217, 196, 102], .25);
    ctx.fillStyle = '#241c06'; ctx.fillRect(0, fy, w, h - fy);
    ctx.fillStyle = '#1b1504'; ctx.fillRect(w * .04, fy - m * .1, w * .2, m * .1); ctx.fillRect(w * .04, fy - m * .2, w * .015, m * .2); ctx.fillRect(w * .8, fy - m * .16, w * .1, m * .16);
    const s = m * .42, xa = w * mix(.2, .5, meet), xb = w * mix(.8, .5, meet);
    human(ctx, xa, fy + m * .03, s, { color: '#0d0a02', dir: 1, walk: meet < 1 ? meet * 4 : null, coat: .3 });
    ctx.globalAlpha = mix(1, .55, seg(meet, .85, 1)); human(ctx, xb, fy + m * .03, s, { color: '#0d0a02', dir: -1, walk: meet < 1 ? meet * 4 : null, coat: .3 }); ctx.globalAlpha = 1;
  }

  // ---- 5. The walker ----
  function walker(ctx, w, h, k, t) {
    const m = Math.min(w, h), gy = h * .93, L = h * .62, S = L * .55, X = w * mix(.12, .78, k), by = h * .2 + Math.sin(k * 40) * m * .006;
    skyline(ctx, w, h, .35 + k * .1, t, false);
    ctx.strokeStyle = ctx.fillStyle = '#0d0a02'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [-1.45, -1.05, -.62, -.22, .22, .62, 1.05, 1.45].forEach((o, i) => {
      const c = X / S + (i % 2 ? .5 : 0) + i * .13, n = Math.floor(c), f = c - n, sw = seg(f, .68, 1), lift = Math.sin(sw * Math.PI);
      const foot = (n + .5 + sw) * S - ((i % 2 ? .5 : 0) + i * .13) * S + o * L * .42, fy = gy - lift * L * .16;
      const kx = mix(X + o * L * .12, foot, .46), ky = by - L * (.16 + .12 * Math.abs(o)) - lift * L * .05;
      ctx.lineWidth = Math.max(1.5, m * .006); ctx.beginPath(); ctx.moveTo(X + o * L * .05, by); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = Math.max(1, m * .0035); ctx.beginPath(); ctx.moveTo(kx, ky); ctx.quadraticCurveTo(mix(kx, foot, .7), mix(ky, fy, .35), foot, fy); ctx.stroke();
    });
    ctx.beginPath(); ctx.ellipse(X - L * .07, by - L * .01, L * .11, L * .075, -.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(X + L * .05, by + L * .005, L * .055, L * .045, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { const d = h * (.35 + hash(i + 90) * .3); ctx.globalAlpha = .6; ctx.drawImage(SMOG, hash(i + 92) * w - d, h * (.3 + hash(i + 95) * .5) - d * .4, d * 2, d * .8); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK; ctx.fillRect(0, gy, w, h);
  }

  // ---- 6. The door ----
  function door(ctx, w, h, k, t) {
    const m = Math.min(w, h), open = smooth(seg(k, .15, .6)), dw = Math.min(w * .34, m * .5), dh = h * .7, dx = w / 2 - dw / 2, dy = h * .14;
    ctx.fillStyle = '#1a1505'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#231c07'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(dx - dw * .2, dy + dh); ctx.lineTo(dx + dw * 1.2, dy + dh); ctx.lineTo(w, h); ctx.fill();
    // the room beyond: yellow light, and what is in it
    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw * open, dh); ctx.clip();
    ctx.fillStyle = '#c9aa3c'; ctx.fillRect(dx, dy, dw, dh); ctx.fillStyle = '#8f7422'; ctx.fillRect(dx, dy + dh * .78, dw, dh);
    const back = smooth(seg(k, .55, .9)), cx = dx + dw * (.5 + back * .06), cy = dy + dh * (.42 - back * .05), R = dw * (.3 - back * .04);
    ctx.strokeStyle = ctx.fillStyle = '#0d0a02'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, j = i % 4, a = -1.2 + j * .62 + Math.sin(t * 3 + i) * .02 * (1 + back * 3); const kx = cx + side * R * (1.1 + j * .1), ky = cy - R * (.9 - j * .5) * (1 + back * .15), fx = cx + side * R * (1.55 - back * .2), fy = cy + R * (-.4 + j * .62) * 1.3; ctx.lineWidth = dw * .028; ctx.beginPath(); ctx.moveTo(cx + side * R * .3, cy + Math.sin(a) * R * .2); ctx.lineTo(kx, ky); ctx.stroke(); ctx.lineWidth = dw * .016; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(cx, cy - R * .3, R * .62, R * .7, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, cy + R * .5, R * .36, R * .3, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // the door leaf swinging in, and the frame
    ctx.fillStyle = '#2e2509'; ctx.fillRect(dx + dw * open, dy, dw * (1 - open), dh);
    ctx.fillStyle = '#d9b92e'; ctx.beginPath(); ctx.arc(dx + dw * open + dw * .08 * (1 - open), dy + dh * .52, m * .008, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#0d0a02'; ctx.lineWidth = Math.max(3, m * .012); ctx.strokeRect(dx, dy, dw, dh);
    const spill = ctx.createLinearGradient(0, dy + dh, 0, h); spill.addColorStop(0, `rgba(201,170,60,${(.4 * open).toFixed(3)})`); spill.addColorStop(1, 'rgba(201,170,60,0)'); ctx.fillStyle = spill; ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw * open, dy + dh); ctx.lineTo(dx + dw * open * 1.6, h); ctx.lineTo(dx - dw * .5, h); ctx.fill();
    human(ctx, dx - dw * .18, dy + dh + m * .03, dh * .78, { color: '#000', coat: .3 });
    const black = seg(k, .93, 1); if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  }

  SCENES.web = {
    len: 900,
    rest: .7,
    init(el, st) {
      st.k = kit(el, {
        label: 'A yellow, smog-filled city; a lecture hall; a man watching a film on a laptop; two identical men meeting in a hotel room; a giant spider striding over the towers; a bedroom door opening on a spider the size of the room.',
        kicker: 'The double',
        beats: [
          [.01, .15, 'The film opens on a card: “Chaos is order yet undeciphered.”'],
          [.17, .29, 'Toronto under a yellow sky. A history teacher gives the same lecture again.'],
          [.31, .41, 'In a small part in a rented film, he sees himself.'],
          [.43, .57, 'They meet in a hotel room. Same face, same voice, same scar.'],
          [.6, .82, 'Over the towers, something walks.'],
          [.85, .96, 'He opens the bedroom door.'],
        ],
      });
    },
    frame(p, t, el, st) {
      const { w, h } = st.k.size(), ctx = st.k.ctx;
      shots(ctx, w, h, p, t, [[0, .16, (c, a, b, k, tt) => skyline(c, a, b, k * .3, tt)], [.16, .3, lecture], [.3, .42, film], [.42, .58, room], [.58, .84, walker], [.84, 1, door]]);
      if (cross(st, 'door', p, .875) && Sound.live()) Sound.blip(Sound.master, 62, 55, 1.6, .35, 'sawtooth');
      st.k.beat(p);
    },
  };

  // A low room tone, and the slow dry tick of a radiator cooling.
  Sound.beds.web = function () {
    return this.bed(1, (k) => {
      k.osc('sine', 58, .07); k.noise('lowpass', 240, .5, .05);
      k.every(1700, () => { this.burst(k.out, 'bandpass', 2600, 6, .03, .12); });
    });
  };
}
