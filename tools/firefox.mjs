// The same kind of check as shot.mjs, in Firefox: starts a hidden copy with a profile of its own and talks WebDriver BiDi to it.
//   node tools/firefox.mjs "/?race=kitchen&auto=0.9&t=6" out.png [--eval "js"] [--wait 1500] [--size 1280x720] [--max 58]
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opt[args[i].slice(2)] = args[++i]) : pos.push(args[i]);
const [path, out] = pos, url = /^(https?|file):/.test(path) ? path : `http://127.0.0.1:5199${path}`, [w, h] = (opt.size ?? '1280x720').split('x').map(Number);
const exe = ['C:/Program Files/Mozilla Firefox/firefox.exe', 'C:/Program Files (x86)/Mozilla Firefox/firefox.exe', '/usr/bin/firefox', '/Applications/Firefox.app/Contents/MacOS/firefox'].find((p) => existsSync(p)); if (!exe) { console.log('no Firefox here'); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), 'zoomies-firefox-')), port = 9400 + (process.pid % 500);
writeFileSync(join(profile, 'user.js'), ['datareporting.policy.dataSubmissionEnabled:false', 'browser.shell.checkDefaultBrowser:false', 'app.update.auto:false', 'media.autoplay.default:0', 'media.volume_scale:"0.0"', 'browser.aboutwelcome.enabled:false', 'toolkit.telemetry.reportingpolicy.firstRun:false', 'network.captive-portal-service.enabled:false', 'network.connectivity-service.enabled:false'].map((l) => { const i = l.indexOf(':'); return `user_pref("${l.slice(0, i)}", ${l.slice(i + 1)});`; }).join('\n'));
const ff = spawn(exe, ['--headless', '--no-remote', '--profile', profile, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
const end = (code) => { if (process.platform === 'win32') spawn('taskkill', ['/PID', String(ff.pid), '/T', '/F'], { stdio: 'ignore' }); else ff.kill(); /* on Windows the real browser is a child of the process we started */ setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch { /* still letting go of its files */ } process.exit(code); }, 1200); };
const bomb = setTimeout(() => { console.log('[stopped] took too long'); end(1); }, Number(opt.max ?? 58) * 1000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws; for (let i = 0; i < 80 && !ws; i++) { await sleep(250); ws = await new Promise((r) => { const s = new WebSocket(`ws://127.0.0.1:${port}/session`); s.onopen = () => r(s); s.onerror = () => r(null); }); }
if (!ws) { console.log('Firefox did not answer'); end(1); }
let id = 0; const waiting = new Map(); ws.onmessage = (m) => {
  const d = JSON.parse(m.data); if (d.id !== undefined) { const p = waiting.get(d.id); waiting.delete(d.id); d.type === 'error' ? p.no(new Error(`${d.error}: ${d.message}`)) : p.ok(d.result); }
  else if (d.method === 'log.entryAdded' && (d.params.level === 'error' || opt.verbose)) console.log(`[${d.params.level}] ${d.params.text}`);
};
const call = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
const plain = (v) => (v?.type === 'object' ? Object.fromEntries(v.value.map(([k, x]) => [k, plain(x)])) : v?.type === 'array' ? v.value.map(plain) : v?.value ?? v?.type);
let code = 0;
try {
  await call('session.new', { capabilities: {} }); await call('session.subscribe', { events: ['log.entryAdded'] });
  const context = (await call('browsingContext.getTree')).contexts[0].context; await call('browsingContext.setViewport', { context, viewport: { width: w, height: h } });
  const run = async (js) => { const r = await call('script.evaluate', { expression: js, target: { context }, awaitPromise: true, resultOwnership: 'none' }); if (r.type === 'exception') throw new Error(r.exceptionDetails.text); return plain(r.result); };
  const t0 = Date.now(); if (opt.verbose) console.log('Firefox is up'); await call('browsingContext.navigate', { context, url, wait: 'none' }); let said = ''; while (!(await run('!!window.__ready').catch(() => false))) { await sleep(200); if (opt.verbose) { const now = await run('document.readyState + " " + (document.getElementById("boot")?.dataset.say ?? "")').catch((e) => e.message); if (now !== said) console.log(((Date.now() - t0) / 1000).toFixed(1), (said = now)); } } console.log(`ready after ${Date.now() - t0} ms in ${(await run('navigator.userAgent')).match(/Firefox\/\S+/)}`);
  if (opt.eval) console.log(await run(`(async () => { ${opt.eval} })()`)); await sleep(Number(opt.wait ?? 1500));
  if (out) { writeFileSync(resolve(out), Buffer.from((await call('browsingContext.captureScreenshot', { context })).data, 'base64')); console.log('wrote', resolve(out)); }
} catch (e) { console.log('failed:', e.message); code = 1; }
clearTimeout(bomb); ws.close(); end(code);
