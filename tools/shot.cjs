// Contact sheet for one scroll scene: opens the page in a hidden headless Chrome, scrolls the scene to a list of
// progress points, and writes one picture with every frame side by side, so a scene can be judged in one look.
//
//   python3 -m http.server 8110 --bind 127.0.0.1        (from the repo folder, once)
//   NODE_PATH=$(npm root -g) node tools/shot.cjs <scene> [--at .05,.2,.35,.5,.65,.8,.95] [--phone] [--full] [--base URL]
//
// <scene> is the data-scene name (flats, maze, shell…), or #id for the first pinned scene inside that section
// (#arrival is the opening title of Arrival, #life the timeline). --phone shoots at 390 wide instead of 1440.
// --full writes each frame at full size as well. Output: dev/shots/<scene>[-phone].png (dev/ is not in the repo).
// It also prints every page error and what one frame of the scene costs in milliseconds.
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('playwright not found: run with NODE_PATH=$(npm root -g)'); process.exit(2); }

const args = process.argv.slice(2);
const flag = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args[i + 1]; };
const scene = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--at' && args[args.indexOf(a) - 1] !== '--base');
const at = flag('--at', '.04,.18,.32,.46,.6,.74,.88,.98').split(',').map(Number);
const phone = args.includes('--phone');
const full = args.includes('--full');
const base = flag('--base', 'http://127.0.0.1:8110/');
if (!scene) { console.error('usage: node tools/shot.cjs <scene> [--at list] [--phone] [--full]'); process.exit(2); }

(async () => {
  const out = path.join(__dirname, '..', 'dev', 'shots');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const viewport = phone ? { width: 390, height: 780 } : { width: 1440, height: 900 };
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 1 : .5, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const sel = scene.startsWith('#') ? `${scene} .scene, ${scene}.scene` : `[data-scene="${scene}"]`;
  const found = await page.evaluate((q) => !!document.querySelector(q), sel);
  if (!found) { console.error(`nothing matches ${sel} on the page`); await browser.close(); process.exit(1); }
  const name = scene.replace('#', 'sec-');
  const shots = [];
  for (const p of at) {
    await page.evaluate(([s, q]) => {
      const el = document.querySelector(s);
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo(0, top + q * Math.max(0, el.offsetHeight - innerHeight));
    }, [sel, p]);
    await page.waitForTimeout(950);
    const buf = await page.screenshot({ type: 'png' });
    if (full) fs.writeFileSync(path.join(out, `${name}${phone ? '-phone' : ''}-${String(Math.round(p * 100)).padStart(3, '0')}.png`), buf);
    shots.push({ p, src: `data:image/png;base64,${buf.toString('base64')}` });
  }
  // What a frame costs, measured on a second page at twice the pixel density (a canvas of 2880 × 1800). Reading one
  // pixel back after each frame makes the browser finish painting before the clock stops; without that the
  // drawing calls only queue up and every scene looks free.
  const big = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const bp = await big.newPage();
  await bp.goto(base, { waitUntil: 'load' });
  await bp.waitForTimeout(700);
  const cost = await bp.evaluate(async (s) => {
    const h = window.LIFE && window.LIFE.hooks.find((k) => k.el.dataset.scene === s);
    if (!h || h.dead) return null;
    const top = h.el.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + .5 * Math.max(0, h.el.offsetHeight - innerHeight));
    await new Promise((r) => setTimeout(r, 900));
    const cv = h.el.querySelector('canvas');
    const ms = [];
    for (let i = 0; i <= 24; i++) {
      const t0 = performance.now();
      h.sc.frame(i / 24, 3 + i / 7, h.el, h.st);
      if (cv) cv.getContext('2d').getImageData(0, 0, 1, 1);
      ms.push(performance.now() - t0);
    }
    ms.shift(); // the first frame builds the cached layers
    const worst = ms.indexOf(Math.max(...ms));
    return { med: [...ms].sort((a, b) => a - b)[12], max: ms[worst], at: (worst + 1) / 24 };
  }, scene);
  await big.close();
  const sheet = await ctx.newPage();
  const cols = phone ? 4 : 2;
  await sheet.setViewportSize({ width: (phone ? 390 : 1440) * (phone ? cols : 1), height: 600 });
  await sheet.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;font:14px monospace;color:#fff">${shots.map((s) => `<figure style="margin:0;position:relative"><img src="${s.src}" style="display:block;width:100%"><figcaption style="position:absolute;left:4px;top:4px;background:#000;padding:1px 5px">p=${s.p}</figcaption></figure>`).join('')}</body>`);
  await sheet.waitForTimeout(300);
  const file = path.join(out, `${name}${phone ? '-phone' : ''}.png`);
  await sheet.screenshot({ path: file, fullPage: true });
  await browser.close();
  console.log(`sheet: ${file}`);
  console.log(cost === null ? 'frame cost: scene not running (missing or it threw)' : `frame cost: median ${cost.med.toFixed(1)} ms, worst ${cost.max.toFixed(1)} ms at p=${cost.at.toFixed(2)} (2880 × 1800, painting included; keep the median under 8)`);
  console.log(errors.length ? `page errors (${errors.length}):\n  ${[...new Set(errors)].join('\n  ')}` : 'page errors: none');
  process.exit(errors.length ? 1 : 0);
})();
