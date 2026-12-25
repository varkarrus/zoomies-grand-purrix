// Puts pictures, or parts of them, side by side:   node tools/crop.mjs out.png [--scale 2] [--cols 2] a.png b.png@x,y,w,h ...
import { chromium } from 'playwright-core';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i]) : pos.push(args[i]);
const [out, ...list] = pos, scale = Number(opt.scale ?? 1), cols = Number(opt.cols ?? Math.min(list.length, 2));
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p)), browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const pics = list.map((s) => { const m = s.match(/^(.*?)(?:@([\d.,]+))?$/); return { src: `data:image/${/jpe?g$/i.test(m[1]) ? 'jpeg' : 'png'};base64,${readFileSync(m[1]).toString('base64')}`, box: m[2]?.split(',').map(Number), name: s.replace(/^.*[\\/]/, '') }; });
await page.setContent(`<body style="margin:0;background:#222;font:14px sans-serif;color:#fff"><div id="g" style="display:inline-grid;grid-template-columns:repeat(${cols},auto);gap:8px"></div></body>`);
await page.evaluate(async ({ pics, scale }) => {
  for (const p of pics) {
    const im = new Image(); im.src = p.src; await im.decode(); const [x, y, w, h] = p.box ?? [0, 0, im.width, im.height], c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = scale < 3; g.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); const d = document.createElement('div'); d.append(p.name, document.createElement('br'), c); document.getElementById('g').append(d);
  }
}, { pics, scale });
await (await page.$('#g')).screenshot({ path: resolve(out) }); await browser.close(); console.log('wrote', resolve(out));
