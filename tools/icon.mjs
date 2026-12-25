// Draws the app icon with the game's own portrait artist: desktop/icon.png (512) and desktop/icon.ico (16 to 256). Needs the dev server.
import { chromium } from 'playwright-core';
import { existsSync, writeFileSync } from 'node:fs';

const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath: exe, headless: true }), page = await browser.newPage({ viewport: { width: 640, height: 640 } });
await page.goto('http://127.0.0.1:5199/dev/index.html').catch(() => undefined);
const pngs = await page.evaluate(async () => {
  const { catHead } = await import('/src/ui/portrait.ts'); const head = catHead('biscuit', {});
  const rays = Array.from({ length: 12 }, (_, i) => `<path d="M256 292L${256 + 520 * Math.cos((i * 30 - 6) * Math.PI / 180)} ${292 + 520 * Math.sin((i * 30 - 6) * Math.PI / 180)}L${256 + 520 * Math.cos((i * 30 + 9) * Math.PI / 180)} ${292 + 520 * Math.sin((i * 30 + 9) * Math.PI / 180)}Z" fill="#ffe27a"/>`).join('');
  const inner = head.replace(/^<svg/, '<svg x="-6" y="4" width="524" height="500"');
  const flag = Array.from({ length: 18 }, (_, i) => `<rect x="${(i % 9) * 60 - 14}" y="${428 + Math.floor(i / 9) * 44}" width="60" height="44" fill="${(i + Math.floor(i / 9)) % 2 ? '#2a1f3d' : '#fff6e4'}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs><clipPath id="r"><rect x="14" y="14" width="484" height="484" rx="108"/></clipPath></defs>
    <g clip-path="url(#r)"><rect width="512" height="512" fill="#ff4a6b"/><g opacity=".0"></g>${rays.replaceAll('#ffe27a', '#ff6f86')}<g transform="rotate(-4 256 470)">${flag}</g>${inner}</g><rect x="14" y="14" width="484" height="484" rx="108" fill="none" stroke="#2a1f3d" stroke-width="22"/></svg>`;
  const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(svg)}`; await im.decode();
  return Object.fromEntries([16, 24, 32, 48, 64, 128, 256, 512].map((s) => {
    let c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(im, 0, 0, 1024, 1024); // halve until it fits: small icons stay crisp
    for (let n = 1024; n > s;) { const m = Math.max(s, n / 2), d = document.createElement('canvas'); d.width = d.height = m; const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, m, m); c = d; n = m; }
    return [s, c.toDataURL('image/png').split(',')[1]];
  }));
});
await browser.close();
writeFileSync('desktop/icon.png', Buffer.from(pngs[512], 'base64'));
const sizes = [16, 24, 32, 48, 64, 128, 256], data = sizes.map((s) => Buffer.from(pngs[s], 'base64')), head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4); let at = head.length;
sizes.forEach((s, i) => { const o = 6 + 16 * i; head.writeUInt8(s % 256, o); head.writeUInt8(s % 256, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(data[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += data[i].length; });
writeFileSync('desktop/icon.ico', Buffer.concat([head, ...data])); console.log('wrote desktop/icon.png and desktop/icon.ico');
