// Whole-page check, in a hidden headless Chrome. Run it before every change goes out.
//
//   python3 -m http.server 8110 --bind 127.0.0.1                      (from the repo folder, once)
//   NODE_PATH=$(npm root -g) node tools/check.cjs [--base URL] [--shots]
//
// It opens the page three ways (1440 wide, a 390-wide phone, and 1440 wide with reduced motion), scrolls from top
// to bottom, and fails if it finds: a page error, a file that did not load, a request to a host other than the two
// font hosts, sideways scrolling, a broken picture, a scene that is not registered or that threw, a chapter whose
// numbers are missing, a film title that is missing or wider than the screen, release notes that do not match
// the version, or a cursor dot that does not follow the mouse. --shots also saves one picture per section
// in dev/shots/ (dev/ is not in the repo).
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('playwright not found: run with NODE_PATH=$(npm root -g)'); process.exit(2); }

const args = process.argv.slice(2);
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'http://127.0.0.1:8110/';
const shots = args.includes('--shots');
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

(async () => {
  const out = path.join(__dirname, '..', 'dev', 'shots');
  if (shots) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const problems = [];
  const runs = [
    ['desk', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? .5 : 1 }],
    ['phone', { viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }],
    ['still', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? .5 : 1, reducedMotion: 'reduce' }],
  ];
  for (const [tag, opts] of runs) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const bad = (m) => problems.push(`${tag}: ${m}`);
    page.on('pageerror', (e) => bad(`page error: ${String(e).split('\n')[0]}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad(`console: ${m.text().slice(0, 200)}`); });
    page.on('response', (r) => { if (r.status() >= 400) bad(`${r.status()} ${r.url().replace(base, '')}`); });
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(base) && !/^(data|blob):/.test(u) && !FONT_HOSTS.includes(new URL(u).host)) bad(`other host: ${new URL(u).host}`); });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    // The cursor: with a mouse a dot follows it, swells on a button and hides the arrow. A phone has no dot.
    if (tag === 'phone') { if (await page.evaluate(() => !!document.querySelector('.cur'))) bad('the cursor dot is drawn on a phone'); }
    else {
      const box = await page.locator('#menu-btn').boundingBox();
      await page.mouse.move(box.x - 200, box.y + 200);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(300);
      const cur = await page.evaluate(() => { const d = document.querySelector('.cur-dot'); return d ? `${getComputedStyle(d).opacity} ${d.classList.contains('on')} ${getComputedStyle(document.body).cursor}` : 'missing'; });
      if (cur !== '1 true none') bad(`cursor dot on the menu button: expected "1 true none" (shown, swollen, arrow hidden), got "${cur}"`);
    }
    const ids = await page.evaluate(() => [...document.querySelectorAll('main > [id]')].map((s) => s.id));
    for (const id of ids) {
      await page.evaluate((i) => { const el = document.getElementById(i); const top = el.getBoundingClientRect().top + scrollY; scrollTo(0, top + Math.min(el.offsetHeight * .5, innerHeight * 1.6)); }, id);
      await page.waitForTimeout(shots ? 900 : 250);
      if (shots) await page.screenshot({ path: path.join(out, `page-${tag}-${id}.png`) });
    }
    // Every film title must be there and fit across the screen once its opener has finished drawing.
    const cut = await page.evaluate(async () => {
      const out = [];
      for (const op of document.querySelectorAll('.chapter .opener')) {
        scrollTo(0, op.getBoundingClientRect().top + scrollY + .6 * Math.max(0, op.offsetHeight - innerHeight));
        await new Promise((res) => setTimeout(res, 300));
        const b = op.querySelector('.op-title')?.getBoundingClientRect();
        if (!b || b.width < 40 || b.left < 0 || b.right > innerWidth) out.push(`${op.closest('.chapter').id}${b ? ` (${Math.round(b.left)} to ${Math.round(b.right)} of ${innerWidth})` : ' (no title)'}`);
      }
      return out;
    });
    cut.forEach((s) => bad(`film title missing or wider than the screen: ${s}`));
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const L = window.LIFE || { hooks: [], NOTES: [] };
      return {
        over: document.documentElement.scrollWidth - innerWidth,
        broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
        missing: [...document.querySelectorAll('[data-scene]')].map((e) => e.dataset.scene).filter((n) => !L.hooks.some((h) => h.el.dataset.scene === n)),
        dead: L.hooks.filter((h) => h.dead).map((h) => h.el.dataset.scene),
        chapters: [...document.querySelectorAll('.chapter')].filter((c) => !(+c.dataset.min > 0) || !c.dataset.year || !c.querySelector('.credits')).map((c) => c.id),
        beds: [...document.querySelectorAll('[data-sound]')].map((e) => e.dataset.sound).filter((n) => !window.Sound.beds[n]),
        ver: L.VER, first: L.NOTES[0] && L.NOTES[0][0], notes: L.NOTES.map((n) => n[0]),
        films: document.querySelectorAll('#tbl tbody tr').length, crew: document.querySelectorAll('#crew li').length,
      };
    });
    if (r.over > 1) bad(`the page scrolls sideways by ${r.over}px`);
    r.broken.forEach((s) => bad(`broken picture: ${s}`));
    r.missing.forEach((s) => bad(`scene not registered: ${s}`));
    r.dead.forEach((s) => bad(`scene threw: ${s}`));
    r.chapters.forEach((s) => bad(`chapter with missing numbers or credits: ${s}`));
    [...new Set(r.beds)].forEach((s) => bad(`no sound bed called: ${s}`));
    if (r.ver !== r.first) bad(`version is ${r.ver} but the newest release note is ${r.first}`);
    if (new Set(r.notes).size !== r.notes.length) bad('two release notes carry the same version');
    if (r.films !== 12) bad(`filmography lists ${r.films} films, expected 12`);
    if (tag === 'desk') console.log(`sections ${ids.length} · films ${r.films} · regulars in the company ${r.crew} · version ${r.ver}`);
    await ctx.close();
  }
  await browser.close();

  // --sound: nobody can listen to a check, so this at least proves that every sound starts, that no one-shot
  // throws, and that no bed is far louder or far quieter than the rest. It says nothing about how they sound.
  if (args.includes('--sound')) {
    const loud = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
    const page = await (await loud.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    page.on('pageerror', (e) => problems.push(`sound: page error: ${String(e).split('\n')[0]}`));
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(800);
    await page.click('#sound');
    const r = await page.evaluate(async () => {
      const S = window.Sound, an = S.ctx.createAnalyser(), buf = new Float32Array(2048), levels = {}, errs = [];
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      an.fftSize = 2048; S.master.connect(an);
      for (const name of Object.keys(S.beds)) {
        try { S.chapter(name); } catch (e) { errs.push(`bed ${name}: ${e.message}`); continue; }
        await wait(2800);
        let sum = 0, n = 0;
        for (let i = 0; i < 14; i++) { an.getFloatTimeDomainData(buf); for (const v of buf) { sum += v * v; n++; } await wait(70); }
        levels[name] = Math.sqrt(sum / n);
      }
      S.chapter(null);
      for (const h of window.LIFE.hooks) for (let p = 0; p <= 1.0001; p += .02) { try { h.sc.frame(p, p * 10, h.el, h.st); } catch (e) { errs.push(`scene ${h.el.dataset.scene} with sound on: ${e.message}`); break; } }
      await wait(400);
      return { levels, errs, state: S.ctx.state };
    });
    await loud.close();
    r.errs.forEach((e) => problems.push(`sound: ${e}`));
    if (r.state !== 'running') problems.push(`sound: the audio context is ${r.state}, so nothing was measured`);
    const names = Object.keys(r.levels), sorted = names.map((n) => r.levels[n]).sort((a, b) => a - b), mid = sorted[Math.floor(sorted.length / 2)];
    console.log(`sound levels (RMS at the output; the middle one is ${mid.toFixed(4)}):`);
    names.forEach((n) => {
      const v = r.levels[n], odd = v > mid * 2.5 ? 'much louder than the rest' : v < mid / 4 ? 'much quieter than the rest' : '';
      console.log(`  ${n.padEnd(10)} ${v.toFixed(4)} ${'#'.repeat(Math.min(60, Math.round(v * 800)))} ${odd}`);
      if (odd) problems.push(`sound: ${n} is ${odd} (${v.toFixed(4)} against ${mid.toFixed(4)})`);
    });
  }

  const uniq = [...new Set(problems)];
  console.log(uniq.length ? `FAILED (${uniq.length}):\n  ${uniq.join('\n  ')}` : 'OK: no problems at 1440, at 390 or with reduced motion');
  process.exit(uniq.length ? 1 : 0);
})();
