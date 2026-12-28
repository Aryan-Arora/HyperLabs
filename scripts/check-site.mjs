/*
  End-to-end checks against the built site.

    npm run build && npm test            everything
    npm test -- 390 1280                 only these widths
    npm test -- behaviour                links, keyboard, reduced motion, no WebGL, forms

  Needs Chrome or Chromium; set CHROME_PATH if it is not found. Each group runs in its own browser context.
*/
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { preview } from 'astro';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const args = process.argv.slice(2);
const widths = args.map(Number).filter(Boolean);
const only = args.length > 0;
const executablePath = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));

const server = await preview({ root: '.', server: { port: 4329 }, logLevel: 'error' });
const url = `http://localhost:${server.port}/`;
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });

let failed = 0;
const check = (group, name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? '  ok ' : 'FAIL '} [${group}] ${name}${ok || !detail ? '' : `: ${detail}`}`);
};

async function open(group, options = {}, init) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'load' });
  return { page, errors, done: () => { check(group, 'no console errors or failed requests', errors.length === 0, errors.join(' | ')); return context.close(); } };
}

/** Scrolls through the page so every scene mounts and every entrance runs. */
async function walk(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(90);
  }
}

const atWidth = (width) => async () => {
  const group = `${width}px`;
  const { page, done } = await open(group, { viewport: { width, height: width < 768 ? 844 : 800 }, hasTouch: width < 768, isMobile: width < 768 });
  await walk(page);
  // Views render only while they are on screen, so stop at each one until its first frame is there.
  for (const view of await page.locator('canvas[data-scene]').all()) {
    await view.evaluate((c) => c.scrollIntoView({ inline: 'center', block: 'center', behavior: 'instant' }));
    await view.evaluate((c) => c.dataset.live || new Promise((done) => { c.addEventListener('stage:ready', done, { once: true }); setTimeout(done, 20_000); }));
  }
  await page.evaluate(() => document.querySelector('[data-phone="centre"]').scrollIntoView({ inline: 'center', behavior: 'instant' }));
  await page.waitForTimeout(1200);

  const canvases = await page.evaluate(() => [...document.querySelectorAll('canvas[data-scene]')].map((c) => {
    if (!c.dataset.live) return `${c.dataset.scene} never rendered`;
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    const seen = new Set();
    let solid = 0;
    for (let i = 0; i < data.length; i += 68) if (data[i + 3] > 200) { solid++; seen.add((data[i] >> 4) * 256 + (data[i + 1] >> 4) * 16 + (data[i + 2] >> 4)); }
    return solid > 400 && seen.size > 6 ? '' : `${c.dataset.scene} looks blank`;
  }).filter(Boolean));
  check(group, 'all 9 canvases show a rendered model', canvases.length === 0, canvases.join(', '));

  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(group, 'no sideways overflow', wide <= 0, `${wide}px`);

  // Every visible line of text must sit inside the window and inside any box that would cut it off.
  const clipped = await page.evaluate(() => {
    const cut = [];
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      const parent = node.parentElement;
      if (!node.data.trim() || !parent.checkVisibility() || parent.closest('.hush, [data-phones], .trap, dialog, .skip, script, style, option, svg')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const text = range.getBoundingClientRect();
      let box = { left: 0, right: innerWidth };
      for (let e = parent; e; e = e.parentElement) {
        const { overflowX } = getComputedStyle(e);
        if (overflowX === 'auto' || overflowX === 'scroll') { box = null; break; } // can be scrolled into view
        if (overflowX !== 'visible') { box = e.getBoundingClientRect(); break; }
      }
      if (box && (text.left < box.left - 1 || text.right > box.right + 1)) cut.push(node.data.trim().slice(0, 30));
    }
    return cut;
  });
  check(group, 'no clipped text', clipped.length === 0, clipped.join(' | '));

  const captions = await page.evaluate(() => [...document.querySelectorAll('[data-phones] .caption > span')].filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.innerText));
  check(group, 'Reel captions fit their screens', captions.length === 0, captions.join(' | '));

  await page.waitForTimeout(800);
  const waiting = await page.evaluate(() => [...document.querySelectorAll('[data-phone], [data-chart], [data-steps] > li')].filter((e) => getComputedStyle(e).opacity !== '1' || getComputedStyle(e).clipPath !== 'none').length);
  check(group, 'every entrance has finished', waiting === 0, `${waiting} still hidden`);

  const small = await page.evaluate(() => [...document.querySelectorAll('a, button, input, select, textarea')].filter((e) => {
    if (!e.offsetParent || e.closest('.trap, .skip, dialog')) return false;
    const box = e.matches('.card .link') ? e.closest('.card') : e;
    const r = box.getBoundingClientRect();
    return r.height < 43.5 || r.width < 43.5;
  }).map((e) => (e.innerText || e.name).slice(0, 24)));
  check(group, 'controls are at least 44px', small.length === 0, small.join(' | '));

  await page.addScriptTag({ path: axePath });
  const axe = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }));
  check(group, 'axe finds no accessibility violations', axe.violations.length === 0, axe.violations.map((v) => `${v.id} (${v.nodes.map((n) => n.target).slice(0, 3)})`).join(', '));

  if (width < 700) {
    const status = page.locator('[data-reel-status]');
    check(group, 'the featured Reel comes first', await page.evaluate(() => Math.abs(document.querySelector('[data-phone="centre"]').getBoundingClientRect().left + document.querySelector('[data-phone="centre"]').offsetWidth / 2 - innerWidth / 2) < 3));
    await page.locator('[data-reel="1"]').click();
    await page.waitForFunction(() => document.querySelector('[data-reel-status]').textContent.startsWith('Reel 2'), null, { timeout: 5000 }).catch(() => undefined);
    check(group, 'Next moves to the second Reel', (await status.textContent()).startsWith('Reel 2'));
  }
  if (width < 768) {
    await page.locator('[data-menu-open]').click();
    check(group, 'menu opens', await page.locator('[data-menu]').evaluate((d) => d.open));
    await page.locator('[data-menu-close]').click();
    check(group, 'Close returns focus to the opener', await page.evaluate(() => document.activeElement.matches('[data-menu-open]')));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    check(group, 'Escape closes the menu and returns focus', await page.evaluate(() => !document.querySelector('[data-menu]').open && document.activeElement.matches('[data-menu-open]')));
    await page.locator('[data-menu-open]').click();
    await page.locator('[data-menu-link]', { hasText: 'Results' }).click();
    await page.waitForFunction(() => Math.abs(document.querySelector('#results').getBoundingClientRect().top) < 120, null, { timeout: 8000 }).catch(() => undefined);
    await page.waitForTimeout(500);
    check(group, 'a menu link closes the menu and goes to its section', await page.evaluate(() => !document.querySelector('[data-menu]').open && Math.abs(document.querySelector('#results').getBoundingClientRect().top) < 80));
  }
  await done();
};

async function links() {
  const { page, done } = await open('links');
  const found = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), external: a.target === '_blank', rel: a.rel })));
  const has = (part, n) => check('links', `${n} × ${part}`, found.filter((l) => l.href.includes(part)).length === n);
  for (const id of ['DhdMEXHoufy', 'Df4C6echFHm', 'Dg0E3j2zbgM', 'DgXAr84BkYt', 'DgPi_0YgQD9']) has(`instagram.com/reel/${id}/`, 1);
  for (const site of ['www.drnitikagrover.in', 'www.hostiggo.com', 'www.prabhaveepfsi.org']) has(site, 2); // website and logo
  has('instagram.com/noddapaws/', 1);
  const broken = await page.evaluate(() => [...document.querySelectorAll('a[href*="#"]')].map((a) => a.getAttribute('href').split('#')[1]).filter((id) => !document.getElementById(id)));
  check('links', 'every in-page link has a target', broken.length === 0, broken.join(', '));
  check('links', 'external links use rel="noopener"', found.filter((l) => l.external).every((l) => l.rel.includes('noopener')));

  // Keyboard order: skip link, then the header, then down the page without going backwards between sections.
  const order = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      const e = document.activeElement;
      const sections = [...document.querySelectorAll('.skip, header, main section, footer')];
      return e === document.body ? -1 : sections.findIndex((s) => s.contains(e));
    });
    if (at === -1) break;
    order.push(at);
  }
  check('links', 'focus moves down the page in order', order.length > 30 && order.every((n, i) => i === 0 || n >= order[i - 1]), order.join(','));
  await done();
}

async function reducedMotion() {
  const { page, done } = await open('reduced motion', { reducedMotion: 'reduce' });
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-phone], [data-chart], [data-steps] > li')].filter((e) => getComputedStyle(e).opacity !== '1' || getComputedStyle(e).clipPath !== 'none' || getComputedStyle(e).transform !== 'none').length);
  check('reduced motion', 'nothing waits for an animation', hidden === 0, `${hidden} hidden`);
  check('reduced motion', 'no smooth scrolling', await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior === 'auto'));
  await done();
}

async function noWebGL() {
  const { page, errors, done } = await open('no WebGL', {}, () => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webgl/.test(type) ? null : real.call(this, type, ...rest);
    };
  });
  const three = [];
  page.on('request', (r) => /mount|knight\.glb/.test(r.url()) && three.push(r.url()));
  await walk(page);
  await page.waitForTimeout(900);
  const stills = await page.evaluate(() => [...document.querySelectorAll('.object img, .shell img, .glass img')].filter((i) => i.complete && i.naturalWidth > 0 && getComputedStyle(i).opacity === '1' && getComputedStyle(i).visibility === 'visible').length);
  check('no WebGL', 'all 9 stills are visible', stills === 9, `${stills}`);
  check('no WebGL', 'the 3D bundle is not downloaded', three.length === 0, three.join(', '));
  void errors;
  await done();
}

async function contact() {
  const { page, done } = await open('contact', { permissions: ['clipboard-read', 'clipboard-write'] });
  const button = page.locator('[data-contact-form] [type="submit"]');
  const live = await page.locator('[data-contact-form]').getAttribute('data-endpoint');
  await button.click();
  check('contact', 'empty form: errors shown, first field focused', (await page.locator('.error:visible').count()) === 4 && (await page.evaluate(() => document.activeElement.id)) === 'c-name');
  await page.fill('#c-name', 'Test Person');
  await page.fill('#c-email', 'not-an-email');
  await page.selectOption('#c-service', { index: 2 });
  await page.fill('#c-brief', 'A new website, please.');
  await button.click();
  check('contact', 'bad email is caught and input is kept', (await page.locator('.error:visible').count()) === 1 && (await page.inputValue('#c-brief')) === 'A new website, please.');
  await page.fill('#c-email', 'test@example.com');
  if (!live) {
    check('contact', 'the button says it copies', (await button.textContent()) === 'Copy project brief');
    const sent = [];
    page.on('request', (r) => sent.push(r.url()));
    await button.click();
    await page.waitForTimeout(300);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    check('contact', 'the brief is on the clipboard and shown as text', copied.includes('A new website, please.') && copied === (await page.inputValue('#c-copy')));
    check('contact', 'nothing was sent', sent.length === 0, sent.join(', '));
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
    await button.click();
    await page.waitForTimeout(200);
    check('contact', 'clipboard blocked: the text is selected instead', await page.evaluate(() => { const t = document.activeElement; return t.id === 'c-copy' && t.selectionEnd - t.selectionStart === t.value.length; }));
  }

  // The same form with an endpoint: success only after a 2xx.
  let status = 500;
  await page.route('**/enquiry-test', (r) => r.fulfill({ status, body: '{}' }));
  await page.reload();
  const { page: second, done: end } = await open('contact endpoint', {}, () => {
    document.addEventListener('DOMContentLoaded', () => { document.querySelector('[data-contact-form]').dataset.endpoint = '/enquiry-test'; }, { capture: true });
    new MutationObserver((_, o) => { const f = document.querySelector('[data-contact-form]'); if (f) { f.dataset.endpoint = '/enquiry-test'; o.disconnect(); } }).observe(document, { childList: true, subtree: true });
  });
  await second.route('**/enquiry-test', (r) => r.fulfill({ status, body: '{}' }));
  await second.fill('#c-name', 'Test Person');
  await second.fill('#c-email', 'test@example.com');
  await second.selectOption('#c-service', { index: 1 });
  await second.fill('#c-brief', 'Reels for a launch.');
  await second.locator('[data-contact-form] [type="submit"]').click();
  await second.waitForTimeout(400);
  check('contact endpoint', 'server error: says so and keeps the brief', (await second.textContent('[data-status]')).includes('didn’t send') && (await second.inputValue('#c-brief')) === 'Reels for a launch.');
  status = 200;
  await second.locator('[data-contact-form] [type="submit"]').click();
  await second.waitForTimeout(400);
  check('contact endpoint', '200: confirms and clears the form', (await second.textContent('[data-status]')).startsWith('Sent.') && (await second.inputValue('#c-brief')) === '');
  await second.context().close();
  void end;
  await done();
}

async function demo() {
  const { page, done } = await open('enquiry example');
  const sent = [];
  await page.locator('[data-demo]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  page.on('request', (r) => !/\.(webp|glb|js|jpg|png)$/.test(r.url()) && sent.push(r.url()));
  await page.locator('input[value="quote"]').check();
  await page.waitForTimeout(1500);
  check('enquiry example', 'switches to the quote and announces it', (await page.locator('[data-flow="quote"]').isVisible()) && (await page.locator('[data-flow="appointment"]').isHidden()) && (await page.textContent('[data-demo-status]')).includes('Prepare the quote'));
  check('enquiry example', 'sends nothing', sent.length === 0, sent.join(', '));
  await done();
}

// Rendering is CPU-bound without a GPU, so the widths run one at a time while the light checks run beside them.
const renders = (only ? widths : [320, 390, 768, 1280, 1440]).map(atWidth);
const light = only && !args.includes('behaviour') ? [] : [links, reducedMotion, noWebGL, contact, demo];
const lane = async (jobs) => { for (const job of jobs) await job(); };
await Promise.all([lane(renders), lane(light)]);

await browser.close();
await server.stop();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
