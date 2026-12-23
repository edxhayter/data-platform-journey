// Capture the tour's frames from the running site into site/assets/tour/*.webp.
//
// Re-run this when the look of the site changes. It needs Chrome and puppeteer-core,
// which this project does not install: point PUPPETEER at a copy of it.
//
//   python3 tools/scripts/serve.py 8080 site &
//   PUPPETEER=/path/to/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js \
//     node tools/scripts/capture-tour.mjs [http://127.0.0.1:8080/]
//
// Frames are 960 x 640 screenshots of the real site, with a ring drawn where a
// reader would click.

import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'site', 'assets', 'tour');
const URL = process.argv[2] ?? 'http://127.0.0.1:8080/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const puppeteer = (await import(process.env.PUPPETEER ?? 'puppeteer-core')).default;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => { try { localStorage.setItem('dataPlatformJourney.tourSeen', '1'); } catch {} });
await page.setViewport({ width: 960, height: 640, deviceScaleFactor: 1.5 });
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.waitForFunction(() => window.dataPlatformJourney?.cy);
await wait(800);

const shot = async (name) => {
  await page.screenshot({ path: path.join(OUT, `${name}.webp`), type: 'webp', quality: 80 });
  console.log('captured', name);
};

// A ring where the reader clicks, drawn over the page for one frame.
const ring = (x, y) => page.evaluate((x, y) => {
  const r = document.createElement('div');
  r.className = 'tour-click';
  Object.assign(r.style, {
    position: 'fixed', left: `${x - 18}px`, top: `${y - 18}px`, width: '36px', height: '36px',
    border: '3px solid #ff6b4a', borderRadius: '50%', background: 'rgba(255,107,74,0.18)', zIndex: 9999, pointerEvents: 'none',
  });
  document.body.append(r);
}, x, y);
const clearRing = () => page.evaluate(() => document.querySelectorAll('.tour-click').forEach((r) => r.remove()));
const centreOf = (selector) => page.$eval(selector, (e) => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
const nodePoint = (id) => page.evaluate((id) => {
  const cy = window.dataPlatformJourney.cy; const p = cy.getElementById(id).renderedPosition(); const r = cy.container().getBoundingClientRect();
  return { x: r.left + p.x, y: r.top + p.y };
}, id);
const clickOption = async (label) => {
  const handles = await page.$$('.qp-option');
  for (const h of handles) {
    if ((await h.evaluate((n) => n.querySelector('.qp-option-label').innerText.trim())) === label) { await h.click(); return h; }
  }
  throw new Error(`No option "${label}"`);
};
const settle = async () => { await wait(900); await page.evaluate(() => { const cy = window.dataPlatformJourney.cy; cy.stop(true, true); cy.elements().stop(true, true); }); await wait(200); };

// Step 1: answer a question.
await shot('answer-1');
await clickOption('Files through the day');
const opt = await clickOption('From systems like Salesforce');
const ob = await opt.boundingBox();
await ring(ob.x + 20, ob.y + ob.height / 2);
await shot('answer-2');
await clearRing();
await page.click('.qp-continue');
await settle();
await shot('answer-3');

// Step 2: compare the platforms.
let p = await nodePoint('c:file-loading');
await ring(p.x, p.y);
await shot('compare-1');
await clearRing();
await page.evaluate(() => window.dataPlatformJourney.store.openDeepDive('file-loading'));
await wait(700);
await shot('compare-2');
await page.evaluate(() => window.dataPlatformJourney.store.closeDeepDive());

// Step 3: change an answer, then zoom to fit. Answer a few more questions first.
for (const [q, a] of [['storage', ['open']], ['freshness', ['automatic', 'changes']], ['preparation', ['quality', 'python']]]) {
  await page.evaluate((q, a) => window.dataPlatformJourney.store.answer(q, a), q, a);
  await wait(450);
}
await settle();
await page.evaluate(() => { const cy = window.dataPlatformJourney.cy; cy.zoom(0.8); cy.center(cy.getElementById('q:preparation')); });
await wait(300);
p = await nodePoint('q:preparation');
await ring(p.x, p.y);
await shot('explore-1');
await clearRing();
await page.evaluate(() => window.dataPlatformJourney.store.openForReanswer('preparation'));
await wait(700);
await shot('explore-2');
await page.evaluate(() => window.dataPlatformJourney.store.cancelReanswer());
await settle();
p = await centreOf('#fit-button');
await ring(p.x, p.y);
await shot('explore-3');
await clearRing();
await page.click('#fit-button');
await wait(1500);
await shot('explore-4');

await browser.close();
