// Pictures of a track.   node tools/look.mjs <track> <outdir> [what...]
//   (nothing)            map.png, tilt.png, main-a.png, main-b.png (12 racing-camera views each) and one sheet per alternative
//   at:240  at:240:alt   one racing-camera view at that distance along the main route (or an alternative)
//   sheet:100:300        12 views between two distances (sheet:100:300:9:altname)
//   map:0:x0:z0:x1:z1    a zoomed map (first number = tilt in degrees; add :cut height to hide what is above)
//   cam:px,py,pz,tx,ty,tz[,fov]    any camera
//   time:12              race time for moving things (before the views that need it); time:80:3:12 = lap 3, 12 s into the final lap
//   wear:night           from here on in this look of the style (wear: = the style itself); without it every view wears what its lap says
//   fly:0:0.5            flyover shot 0, halfway through
//   js:<code>            anything else (see dev/track.ts)
import { spawnSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const [id, dir, ...rest] = process.argv.slice(2); if (!id || !dir) { console.error('usage: node tools/look.mjs <track> <outdir> [what...]'); process.exit(1); } mkdirSync(dir, { recursive: true });
const jobs = []; const add = (name, js) => jobs.push({ name, js }); let pre = '';
if (!rest.length) { add('map', 'map(0)'); add('tilt', 'map(50)'); add('main-a', 'sheet(0, track.routes[0].length/2, 12)'); add('main-b', 'sheet(track.routes[0].length/2, track.routes[0].length, 12)'); add('alts', '(()=>{const a=track.routes.slice(1); if(!a.length) return "no alternatives"; sheet(0, a[0].length, 9, a[0].id); return a.map(r=>r.id).join(", ")})()'); }
rest.forEach((r, i) => { const [k, ...a] = r.split(':'); const n = `${i}-${k}`; const q = (x) => (x === undefined ? 'undefined' : isNaN(Number(x)) ? JSON.stringify(x) : x);
  if (k === 'at') add(`${n}-${a.join('-')}`, `at(${a.map(q).join(',')})`); else if (k === 'sheet') add(`${n}-${a.join('-')}`, `sheet(${a.map(q).join(',')})`); else if (k === 'map') add(n, a.length >= 5 ? `map(${a[0]}, [${a.slice(1, 5).join(',')}]${a[5] ? ',' + a[5] : ''})` : `map(${a[0] ?? 0}${a[1] ? ', undefined,' + a[1] : ''})`); else if (k === 'cam') add(n, `cam(${a.join(':')})`); else if (k === 'time') { pre += `setTime(${a.join(',')});`; return; } else if (k === 'wear') { pre += `wear(${JSON.stringify(a[0] ?? '')});`; return; } else if (k === 'fly') add(`${n}-${a.join('-')}`, `fly(${a.join(',')})`); else if (k === 'js') add(n, a.join(':')); else { console.error('unknown: ' + r); process.exit(1); }
  jobs[jobs.length - 1].js = pre + jobs[jobs.length - 1].js; pre = ''; });
const tmp = join(dir, '_look.png'), steps = jobs.length > 1 ? jobs.map((j) => j.js).join(';;') : jobs[0].js;
const r = spawnSync(process.execPath, [new URL('./shot.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replaceAll('%20', ' '), `dev/track.html?id=${id}`, tmp, '--size', '1920x1200', jobs.length > 1 ? '--steps' : '--eval', steps, '--timeout', '45000'], { stdio: 'inherit' });
jobs.forEach((j, i) => { try { const to = join(dir, `${j.name.replace(/[^\w.-]/g, '_')}.png`); renameSync(jobs.length > 1 ? tmp.replace('.png', `.${i}.png`) : tmp, to); console.log(to); } catch { console.error(`missing picture for ${j.name}`); } }); process.exit(r.status ?? 0);
