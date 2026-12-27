// The desktop app: one window with the game in it. Everything the game needs is inside zoomies.html; update.cjs decides which one that is.
const { app, BrowserWindow, ipcMain, Menu, net, shell } = require('electron');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { mkdir, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { dirname, join } = require('node:path');
const { updates } = require('./update.cjs');

// The build checks itself with this: start in a hidden window with an empty save, run a race, save a picture of it under this name, quit.
// tools/updates.mjs also brings a folder that stays from one start to the next, and a GitHub of its own.
const { ZOOMIES_TEST: TEST, ZOOMIES_DATA: DATA, ZOOMIES_FEED: FEED } = process.env;
if (TEST) app.setPath('userData', DATA ?? join(tmpdir(), `zoomies-test-${process.pid}`));

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // the title music may start by itself
app.commandLine.appendSwitch('force_high_performance_gpu');
Menu.setApplicationMenu(null);

const FILE = join(app.getPath('userData'), 'window.json');
const load = () => { try { return JSON.parse(readFileSync(FILE, 'utf8')); } catch { return {}; } };
const builtin = [join(__dirname, '..', 'dist', 'zoomies.html'), join(__dirname, 'zoomies.html')].find(existsSync);
// Where newer versions come from is written into the program when it is built (tools/build.mjs). Started from the project folder there is no such place, and nothing is asked.
const home = (() => { if (TEST) return FEED; try { return require('./package.json').updates; } catch { return null; } })();
const up = home ? updates({ dir: join(app.getPath('userData'), 'updates'), builtin, version: app.getVersion(), home, fetch: (url, o) => net.fetch(url, o) }) : null;
let win = null, opened = 0, runs = false, trouble = false, looked = false;

/** Opens the game: the newest one there is on this computer. */
function show() {
  const n = (opened = Date.now()); runs = trouble = false;
  win.loadFile(up ? up.page() : builtin, TEST ? { search: 'race=kitchen&auto=0.9&t=9&seed=4&mute' } : undefined).catch(() => { if (opened === n) trouble = true; });
  if (up) setTimeout(() => { if (opened === n && trouble && !runs) instead(); }, 25e3); // so broken that it cannot even say so
}
/** This version does not get up: back to the one before. */
const instead = () => { if (up?.failed() && !win.isDestroyed()) show(); };
const tell = () => { if (win && !win.isDestroyed()) win.webContents.send('updates', up.state()); };
const look = async (asked) => { const job = up.check(asked); tell(); await job; tell(); };

function open() {
  const last = load();
  win = new BrowserWindow({
    width: last.width ?? 1600, height: last.height ?? 900, x: last.x, y: last.y, minWidth: 640, minHeight: 360, fullscreen: !TEST && (last.fullscreen ?? true),
    title: 'ZOOMIES! Grand Purrix', icon: join(__dirname, 'icon.png'), backgroundColor: '#ffb52e', show: false, autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: !TEST },
  });
  win.webContents.on('console-message', (e) => { if (e.level === 'error') trouble = true; });
  win.webContents.on('render-process-gone', (_e, { reason }) => { if (reason !== 'clean-exit' && reason !== 'killed' && !runs) instead(); });
  if (TEST) test(); else win.once('ready-to-show', () => win.show());
  show();
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11' || (k.key === 'Enter' && k.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (k.key === 'F12' && process.env.ZOOMIES_DEBUG) win.webContents.toggleDevTools();
  });
  win.on('close', () => {
    if (up && !runs && !trouble && Date.now() - opened < 8000) up.left(); // somebody changed their mind
    const b = win.getNormalBounds(); try { mkdirSync(dirname(FILE), { recursive: true }); writeFileSync(FILE, JSON.stringify({ ...b, fullscreen: win.isFullScreen() })); } catch { /* the window opens in the middle next time */ }
  });
}

async function test() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), page = (js) => win.webContents.executeJavaScript(js).catch(() => null); let errors = 0; win.webContents.on('console-message', (e) => { if (e.level === 'error') { errors++; console.log(`[page] ${e.message}`); } });
  for (let i = 0; i < 240 && (FEED || !errors); i++) { await wait(250); if (await page('!!window.__ready')) break; }
  await wait(1500); const state = await page("window.__game ? `race time ${__game.session?.race.time.toFixed(1)}, ${__game.gfx.stats.calls} draws, shell ${!!window.zoomies}` : 'the game did not start'");
  await win.webContents.capturePage(); await wait(1200); writeFileSync(TEST, (await win.webContents.capturePage()).toPNG()); // the first picture of a hidden window is an old one
  if (up) { for (let i = 0; i < 300 && (up.state().status === 'looking' || !looked); i++) await wait(100); const js = await page('window.__trial?.()'); await win.webContents.session.flushStorageData(); await wait(400); console.log(`updates: ${JSON.stringify({ ...up.state(), pages: undefined, page: js })}`); }
  console.log(`self-test: ${state}, ${errors} errors`); app.exit(errors || !/race time/.test(state) ? 1 : 0);
}

ipcMain.on('quit', () => app.quit());
ipcMain.on('fullscreen', (_e, on) => win?.setFullScreen(!!on));
ipcMain.on('alive', () => { runs = true; if (!up) return; up.alive(); if (!looked) { looked = true; setTimeout(look, TEST ? 0 : 4000); } });
ipcMain.on('failed', () => instead());
// What the page may ask for: how things stand, a look at GitHub now, the switch, and the new version at once
ipcMain.handle('updates', (_e, what, on) => {
  if (!up) return null; if (what === 'look') void look(true); if (what === 'auto') { up.auto(on); if (on) void look(); }
  if (what === 'now' && up.state().status === 'ready') setTimeout(show, 50); return up.state();
});
// Photographs go straight into Pictures/Zoomies. The page chooses the name, not the place, and nothing that is there already gets written over.
ipcMain.handle('picture', async (_e, name, bytes) => {
  const [, stem, ext] = /^([^\\/:*?"<>|\x00-\x1f]{1,120})\.(png|jpg)$/.exec(name) ?? ['', 'Zoomies', 'png'], dir = join(app.getPath(TEST ? 'userData' : 'pictures'), 'Zoomies'); await mkdir(dir, { recursive: true });
  for (let n = 1; ; n++) { const file = `${stem}${n > 1 ? ` ${n}` : ''}.${ext}`; try { await writeFile(join(dir, file), Buffer.from(bytes), { flag: 'wx' }); return file; } catch (e) { if (e.code !== 'EEXIST') throw e; } }
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
if (app.requestSingleInstanceLock()) app.whenReady().then(open); else app.quit(); // one at a time: two would argue about the save
