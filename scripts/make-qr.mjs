#!/usr/bin/env node
// Makes the printable QR code and poster that open the app.
//   node scripts/make-qr.mjs            → print/reach-app-qr.svg, .png, poster.html, poster.pdf, poster.png
// The QR points at APP_URL (default: the GitHub Pages address). If the app moves to
// a custom domain, set APP_URL and run this again BEFORE printing more posters.
import QRCode from 'qrcode';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const APP_URL = process.env.APP_URL ?? 'https://lgfirimar.github.io/reach-prenatal/';
const OUT = 'print';
mkdirSync(OUT, { recursive: true });

// Error correction H (30%) keeps it readable when printed small, creased or partly covered.
const opts = { errorCorrectionLevel: 'H', margin: 2, color: { dark: '#112639', light: '#ffffff' } };
const svg = await QRCode.toString(APP_URL, { ...opts, type: 'svg' });
writeFileSync(`${OUT}/reach-app-qr.svg`, svg);
await QRCode.toFile(`${OUT}/reach-app-qr.png`, APP_URL, { ...opts, width: 1200 });

const logo = 'data:image/png;base64,' + readFileSync('public/logo-full.png').toString('base64');
const poster = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>REACH Midwives app poster</title>
<style>
  @page { size: letter; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Lato, "Segoe UI", Roboto, Arial, sans-serif; color: #112639; }
  .page { inline-size: 8.5in; block-size: 11in; padding: 0.6in; display: flex; flex-direction: column; align-items: center;
    border-block-start: 0.12in solid #134b7d; border-block-end: 0.3in solid #c0e9db; background: #fff; }
  img.logo { inline-size: 1.9in; }
  h1 { color: #386d9c; font-size: 32pt; margin: 0.2in 0 0.05in; text-align: center; }
  .sub { font-size: 16pt; margin: 0 0 0.25in; text-align: center; }
  .qr { inline-size: 3.9in; block-size: 3.9in; padding: 0.1in; border: 3px solid #386d9c; border-radius: 6px; }
  .qr svg { inline-size: 100%; block-size: 100%; display: block; }
  ul { list-style: none; padding: 0; margin: 0.25in 0 0; font-size: 15pt; line-height: 1.5; text-align: center; }
  .url { margin-block-start: auto; font-size: 11pt; color: #45566a; }
  .sos { font-weight: 700; color: #b3261e; font-size: 16pt; margin-block-start: 0.2in; }
</style></head>
<body><div class="page">
  <img class="logo" src="${logo}" alt="REACH Midwives">
  <h1>Scan for the REACH app</h1>
  <p class="sub">Free · No account · Works without internet</p>
  <div class="qr">${svg}</div>
  <ul>
    <li>Your next steps at the clinic</li>
    <li>What is free · What to bring</li>
    <li>What to do in an emergency</li>
  </ul>
  <p class="sos">Emergency? Call 911.</p>
  <p class="url">${APP_URL}</p>
</div></body></html>`;
writeFileSync(`${OUT}/poster.html`, poster);

// PDF + PNG of the poster (needs Playwright; skipped if not installed).
try {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await p.goto('file://' + process.cwd() + `/${OUT}/poster.html`);
  await p.pdf({ path: `${OUT}/poster.pdf`, format: 'Letter', printBackground: true });
  await p.screenshot({ path: `${OUT}/poster.png` });
  await b.close();
} catch (e) {
  console.warn('Poster PDF/PNG skipped (Playwright not available):', e.message);
}
console.log('QR for', APP_URL, '→', OUT + '/');
