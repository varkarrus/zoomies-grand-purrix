// The desktop app: one window with the game in it. Everything the game needs is inside zoomies.html.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { mkdir, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { dirname, join } = require('node:path');

// The build checks itself with this: start in a hidden window with an empty save, run a race, save a picture of it under this name, quit.
const TEST = process.env.ZOOMIES_TEST;
if (TEST) app.setPath('userData', join(tmpdir(), `zoomies-test-${process.pid}`));

if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // the title music may start by itself
app.commandLine.appendSwitch('force_high_performance_gpu');
Menu.setApplicationMenu(null);

const FILE = join(app.getPath('userData'), 'window.json');
const load = () => { try { return JSON.parse(readFileSync(FILE, 'utf8')); } catch { return {}; } };
let win = null;

function open() {
  const last = load();
  win = new BrowserWindow({
    width: last.width ?? 1600, height: last.height ?? 900, x: last.x, y: last.y, minWidth: 640, minHeight: 360, fullscreen: !TEST && (last.fullscreen ?? true),
    title: 'ZOOMIES! Grand Purrix', icon: join(__dirname, 'icon.png'), backgroundColor: '#ffb52e', show: false, autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: !TEST },
  });
  const page = [join(__dirname, '..', 'dist', 'zoomies.html'), join(__dirname, 'zoomies.html')].find(existsSync);
  win.loadFile(page, TEST ? { search: 'race=kitchen&auto=0.9&t=9&seed=4&mute' } : undefined);
  if (TEST) test(); else win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11' || (k.key === 'Enter' && k.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (k.key === 'F12' && process.env.ZOOMIES_DEBUG) win.webContents.toggleDevTools();
  });
  win.on('close', () => { const b = win.getNormalBounds(); try { mkdirSync(dirname(FILE), { recursive: true }); writeFileSync(FILE, JSON.stringify({ ...b, fullscreen: win.isFullScreen() })); } catch { /* the window opens in the middle next time */ } });
}

async function test() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let trouble = 0; win.webContents.on('console-message', (e) => { if (e.level === 'error') { trouble++; console.log(`[page] ${e.message}`); } });
  for (let i = 0; i < 240 && !trouble; i++) { await wait(250); if (await win.webContents.executeJavaScript('!!window.__ready').catch(() => false)) break; }
  await wait(1500); const state = await win.webContents.executeJavaScript("window.__game ? `race time ${__game.session?.race.time.toFixed(1)}, ${__game.gfx.stats.calls} draws, shell ${!!window.zoomies}` : 'the game did not start'");
  await win.webContents.capturePage(); await wait(1200); writeFileSync(TEST, (await win.webContents.capturePage()).toPNG()); // the first picture of a hidden window is an old one
  console.log(`self-test: ${state}, ${trouble} errors`); app.exit(trouble || !/race time/.test(state) ? 1 : 0);
}

ipcMain.on('quit', () => app.quit());
ipcMain.on('fullscreen', (_e, on) => win?.setFullScreen(!!on));
// Photographs go straight into Pictures/Zoomies. The page chooses the name, not the place, and nothing that is there already gets written over.
ipcMain.handle('picture', async (_e, name, bytes) => {
  const [, stem, ext] = /^([^\\/:*?"<>|\x00-\x1f]{1,120})\.(png|jpg)$/.exec(name) ?? ['', 'Zoomies', 'png'], dir = join(app.getPath(TEST ? 'userData' : 'pictures'), 'Zoomies'); await mkdir(dir, { recursive: true });
  for (let n = 1; ; n++) { const file = `${stem}${n > 1 ? ` ${n}` : ''}.${ext}`; try { await writeFile(join(dir, file), Buffer.from(bytes), { flag: 'wx' }); return file; } catch (e) { if (e.code !== 'EEXIST') throw e; } }
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(open);
