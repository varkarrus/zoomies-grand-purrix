// Builds the game.
//   node tools/build.mjs              dist/zoomies.html (one file, opens with a double-click) and dist/web/ (the same as a website)
//                                     dist/update.json belongs into a release beside zoomies.html: downloaded games look there for something newer (desktop/update.cjs)
//   node tools/build.mjs --desktop    and release/ZOOMIES-<system>/ with a real program in it (--platform darwin|linux|win32, --arch x64|arm64)
//   node tools/build.mjs --site       and the trailer with its page in dist/web/trailer/: what .github/workflows/publish.yml puts online
//   --zip                             with --desktop on Windows: release/ZOOMIES-Grand-Purrix-Windows.zip, to give away
//   --no-check, --no-test             skip the type check and the count of the golden sardines, or the race that the finished program has to run
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), flag = (n) => args.includes(`--${n}`), opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const node = (script, ...a) => new Promise((ok, no) => { const p = spawn(process.execPath, [join(root, script), ...a], { cwd: root, stdio: 'inherit' }); p.on('exit', (c) => (c ? no(new Error(`${script} stopped with code ${c}`)) : ok())); });
const size = (f) => `${(statSync(f).size / 1e6).toFixed(1)} MB`;
const move = async (from, to) => { for (let i = 0; ; i++) { try { renameSync(from, to); return; } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 250)); } } }; // Windows lets go of a folder a moment after the program in it has ended

const jobs = [node('node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'), node('node_modules/vite/bin/vite.js', 'build', '--mode', 'single', '--logLevel', 'error')];
if (!flag('no-check')) jobs.push(node('node_modules/typescript/bin/tsc', '--noEmit'), node('tools/ways.ts', '--check'));
await Promise.all(jobs);
// The licence of the game, and what is not ours with the words that have to travel with it: three.js draws the triangles, two fonts do the talking.
const theirs = ['three', '@fontsource/bagel-fat-one', '@fontsource/nunito'].map((p) => { const at = join(root, 'node_modules', p), { version } = JSON.parse(readFileSync(join(at, 'package.json'), 'utf8')); return `${p} ${version}\n${'='.repeat(60)}\n\n${readFileSync(join(at, 'LICENSE'), 'utf8').trim()}\n`; }).join('\n\n');
const notes = `ZOOMIES! Grand Purrix\n${'='.repeat(60)}\n\n${readFileSync(join(root, 'LICENSE'), 'utf8').trim()}\n\n\nThe game contains work by other people, with thanks. These parts keep their own licences:\n\n${theirs}`; writeFileSync(join(root, 'dist/web/licences.txt'), notes);
appendFileSync(join(root, 'dist/zoomies.html'), `\n<!--\n${notes.replace(/--+/g, (x) => '='.repeat(x.length))}-->\n`);
const pack = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')), game = readFileSync(join(root, 'dist/zoomies.html')), { SHELL } = createRequire(import.meta.url)('../desktop/update.cjs');
writeFileSync(join(root, 'dist/update.json'), JSON.stringify({ version: pack.version, size: game.length, sha256: createHash('sha256').update(game).digest('hex'), shell: SHELL }));
if (flag('site')) { cpSync(join(root, 'trailer'), join(root, 'dist/web/trailer'), { recursive: true }); renameSync(join(root, 'dist/web/trailer/sitemap.xml'), join(root, 'dist/web/sitemap.xml')); } // the list of pages for search engines counts from the folder it lies in
console.log(`dist/zoomies.html  ${size(join(root, 'dist/zoomies.html'))}\ndist/web/          a folder for any web server`);

if (flag('desktop')) {
  const { packager } = await import('@electron/packager'), stage = join(root, 'dist/desktop'), platform = opt('platform', process.platform), arch = opt('arch', process.arch);
  rmSync(stage, { recursive: true, force: true }); mkdirSync(stage, { recursive: true }); for (const f of ['main.cjs', 'preload.cjs', 'update.cjs', 'icon.png']) copyFileSync(join(root, 'desktop', f), join(stage, f)); cpSync(join(root, 'dist/zoomies.html'), join(stage, 'zoomies.html'));
  // a program looks for newer versions where it was built: on GitHub that is the repository doing it, so a fork renews itself from the fork
  const updates = `${process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}` : pack.repository}/releases`;
  writeFileSync(join(stage, 'package.json'), JSON.stringify({ name: 'zoomies', productName: 'ZOOMIES', version: pack.version, description: pack.description, main: 'main.cjs', updates }, null, 2));
  const electron = JSON.parse(readFileSync(join(root, 'node_modules/electron/package.json'), 'utf8')).version;
  const [out] = await packager({ dir: stage, out: join(root, 'release'), name: 'ZOOMIES', platform, arch, electronVersion: electron, asar: true, overwrite: true, prune: false, icon: join(root, 'desktop/icon'), quiet: true, win32metadata: { CompanyName: '', FileDescription: 'ZOOMIES! Grand Purrix', ProductName: 'ZOOMIES! Grand Purrix' } });
  writeFileSync(join(out, 'licences.txt'), notes); if (platform === 'win32') writeFileSync(join(out, 'How to play.txt'), readFileSync(join(root, 'desktop/How to play.txt'), 'utf8').replace(/\r?\n/g, '\r\n'));
  const exe = join(out, platform === 'win32' ? 'ZOOMIES.exe' : platform === 'darwin' ? 'ZOOMIES.app' : 'ZOOMIES'); if (!existsSync(exe)) { console.log(`packed into ${out}, but the program is missing`); process.exit(1); }
  if (platform === 'win32' && process.platform === 'win32') { // a shortcut beside the README, so that nobody has to dig for the program
    const q = (x) => `'${x.replaceAll("'", "''")}'`, r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', `$s = (New-Object -ComObject WScript.Shell).CreateShortcut(${q(join(root, 'Play ZOOMIES.lnk'))}); $s.TargetPath = ${q(exe)}; $s.WorkingDirectory = ${q(out)}; $s.Description = 'ZOOMIES! Grand Purrix'; $s.Save()`], { encoding: 'utf8' }); if (r.status) console.log('no shortcut:', r.stderr);
  }
  console.log(exe); if (!flag('no-test') && platform === process.platform && platform !== 'darwin') { const p = spawn(exe, [], { env: { ...process.env, ZOOMIES_TEST: join(root, 'dist/desktop.png') }, stdio: 'inherit' }), code = await new Promise((r) => p.on('exit', r)); console.log(code ? 'The program did NOT pass its self-test' : 'The program passed its self-test (picture: dist/desktop.png)'); process.exitCode = code; }
  if (flag('zip') && platform === 'win32' && process.platform === 'win32' && !process.exitCode) { // everything in one folder with the name of the game; Windows brings a tar that can write zips
    const top = join(root, 'release/ZOOMIES Grand Purrix'), zip = join(root, 'release/ZOOMIES-Grand-Purrix-Windows.zip'); rmSync(zip, { force: true }); await move(out, top);
    try { const r = spawnSync(join(process.env.SystemRoot, 'System32/tar.exe'), ['-a', '-c', '-f', zip, '-C', join(root, 'release'), 'ZOOMIES Grand Purrix'], { encoding: 'utf8' }); if (r.status) throw new Error(`tar: ${r.error ?? r.stderr}`); } finally { await move(top, out); }
    console.log(`release/ZOOMIES-Grand-Purrix-Windows.zip  ${size(zip)}`);
  }
}
