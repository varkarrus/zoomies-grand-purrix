// A headless browser for the tools, with a memory. Compiling a track's shaders takes a browser many seconds of processor time; one that starts from the
// same profile every time finds them ready. A profile can only be used by one browser at a time, so there is a row of them (node_modules/.cache/browsers)
// and everybody takes the first that is free. What a page stored in the last run is thrown away: every run meets a game that has never been played.
import { chromium } from 'playwright-core';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROW = fileURLToPath(new URL('../node_modules/.cache/browsers/', import.meta.url)), PLACES = 48;
export const EXE = [process.env.ZOOMIES_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
export const ARGS = ['--enable-gpu', '--ignore-gpu-blocklist', `--use-angle=${process.platform === 'win32' ? 'd3d11' : 'default'}`, '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling'];

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const read = (file) => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };
const drop = (path) => { try { rmSync(path, { recursive: true, force: true }); return true; } catch { return false; } };

/** Takes place `n` in the row, if nobody sits there. */
function take(n) {
  const lock = `${ROW}${n}.lock`;
  try { mkdirSync(lock); } catch {
    const pid = Number(read(`${lock}/pid`)); let age = 0; try { age = Date.now() - statSync(lock).mtimeMs; } catch { return false; }
    if (pid ? alive(pid) : age < 5000) return false; // somebody is there, or just sitting down
    if (!drop(lock)) return false; try { mkdirSync(lock); } catch { return false; }
  }
  try { writeFileSync(`${lock}/pid`, String(process.pid)); return true; } catch { return false; }
}
const leave = (n) => { drop(`${ROW}${n}.lock`); };
/** The shaders of a place that has been used before, for one that has not. */
function inherit(n) {
  const dir = `${ROW}${n}`; if (existsSync(dir)) return; mkdirSync(`${dir}/Default`, { recursive: true });
  const old = readdirSync(ROW).filter((x) => /^\d+$/.test(x) && Number(x) !== n && existsSync(`${ROW}${x}/ready`)); if (!old.length) return; const from = `${ROW}${old[Math.floor(Math.random() * old.length)]}`;
  for (const part of ['ShaderCache', 'GPUPersistentCache', 'GrShaderCache', 'Default/GPUCache', 'Default/Code Cache']) try { if (existsSync(`${from}/${part}`)) cpSync(`${from}/${part}`, `${dir}/${part}`, { recursive: true }); } catch { /* in use: it will make its own */ }
}

/** `options` as for a Playwright context (viewport, deviceScaleFactor ...). Returns the context and a way to end it. */
export async function browse(options = {}) {
  mkdirSync(ROW, { recursive: true }); let tries = 0;
  if (!process.env.ZOOMIES_FRESH) for (let n = 0; n < PLACES && tries < 3; n++) {
    if (existsSync(`${ROW}${n}.bad`) && Date.now() - statSync(`${ROW}${n}.bad`).mtimeMs < 600000) continue; if (!take(n)) continue; tries++;
    try {
      inherit(n); const dir = `${ROW}${n}`; for (const x of ['Local Storage', 'IndexedDB', 'Session Storage', 'WebStorage', 'Service Worker', 'File System']) if (!drop(`${dir}/Default/${x}`)) throw new Error('still in use');
      const context = await chromium.launchPersistentContext(dir, { executablePath: EXE, headless: true, args: ARGS, timeout: 20000, ...options }); for (const p of context.pages().slice(1)) await p.close();
      return { context, page: context.pages()[0] ?? (await context.newPage()), close: async () => { try { await context.close(); writeFileSync(`${dir}/ready`, ''); } finally { leave(n); } } };
    } catch (e) { try { writeFileSync(`${ROW}${n}.bad`, String(e)); } catch { /* never mind */ } leave(n); }
  }
  const browser = await chromium.launch({ executablePath: EXE, headless: true, args: ARGS }), context = await browser.newContext(options); return { context, page: await context.newPage(), close: () => browser.close() };
}
