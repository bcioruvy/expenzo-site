// Renders the favicon PNGs and the Open Graph image from favicon.svg and og-template.html.
// Run from the repo root: node scripts/make-images.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
// Use the project's Playwright if there is one, else the globally installed copy.
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(resolve(execSync('npm root -g').toString().trim(), 'playwright')); }
const { chromium } = pw;
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

for (const [size, out] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png']]) {
  await page.setViewportSize({ width: size, height: size });
  // The touch icon is square-cornered: iOS rounds it itself.
  const rx = out.startsWith('apple') ? 0 : 24;
  await page.goto(pathToFileURL(resolve(root, 'favicon.svg')).href);
  await page.evaluate((rx) => {
    const svg = document.querySelector('svg');
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    svg.querySelector('rect').setAttribute('rx', rx);
    document.documentElement.style.margin = '0';
  }, rx);
  await page.screenshot({ path: resolve(root, out), omitBackground: true });
}

await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(pathToFileURL(resolve(root, 'scripts/og-template.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(root, 'og.jpg'), type: 'jpeg', quality: 82 });
await browser.close();
console.log('wrote favicon-32.png, apple-touch-icon.png, og.jpg');
