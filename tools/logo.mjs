// The logo as a picture with a transparent background, for the README and the trailer page.   node tools/logo.mjs docs/pictures/logo.png [--width 1200]
// Needs the dev server (or ZOOMIES_URL), like the other cameras.
import { browse } from './browser.mjs';

const args = process.argv.slice(2), out = args[0] ?? 'docs/pictures/logo.png', at = args.indexOf('--width'), width = at >= 0 ? Number(args[at + 1]) : 1200, base = process.env.ZOOMIES_URL || 'http://127.0.0.1:5199';
const { page, close } = await browse({ viewport: { width: width + 200, height: width }, deviceScaleFactor: 1 });
try {
  await page.route('**/logo-page', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="module" src="/@vite/client"></script><body style="margin:80px;background:none"></body>' }));
  await page.goto(`${base}/logo-page`); await page.evaluate(async (w) => {
    await import('/node_modules/@fontsource/bagel-fat-one/index.css'); const { Logo } = await import('/src/ui/logo.ts'), logo = new Logo();
    logo.root.id = 'shot'; logo.root.style.cssText = `width:${w}px;max-width:none;position:static;display:block;overflow:visible`; document.body.append(logo.root); logo.root.querySelectorAll('.zz').forEach((z) => z.remove()); await document.fonts.load('40px "Bagel Fat One"'); await document.fonts.ready;
  }, width);
  await page.waitForTimeout(400); const b = await page.locator('#shot').boundingBox(), m = 40;
  await page.screenshot({ path: out, omitBackground: true, clip: { x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m } }); console.log(out);
} finally { await close(); }
