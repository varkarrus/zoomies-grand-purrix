// Movement laboratory: drives one cat through small scripted experiments and prints what it can do.
//   node tools/lab.ts [cc]
// The numbers in docs/TRACK_GUIDE.md come from here.
import { Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { emptyInput } from '../src/core/types.ts';
import type { CC, CatInput, RailData, SimEvent, TrackData } from '../src/core/types.ts';
import { Cat } from '../src/sim/cat.ts';
import type { CatEnv } from '../src/sim/cat.ts';
import { DT, T } from '../src/sim/tuning.ts';
import { World } from '../src/sim/world.ts';
import { TrackKit } from '../src/track/kit.ts';

const cc = (Number(process.argv[2]) || 150) as CC, verbose = process.argv.includes('-v');
const info = { id: 'lab', name: 'Lab', tagline: '', cup: 'school', order: 0, music: 'school', ambience: 'void', difficulty: 1, colors: ['#ffffff', '#ffffff', '#ffffff'] } as const;

class Lab implements CatEnv {
  world: World; rails: RailData[]; zones: TrackData['zones']; ctx = { leaderLap: 1, finalT: -1 }; killY = -200; log: SimEvent[] = []; cat: Cat; t = 0; inp: CatInput = emptyInput();
  constructor(build: (k: TrackKit) => void, at: [number, number, number] = [0, 0, 0], stats = ROSTER[0]) {
    const k = new TrackKit({ ...info, colors: [...info.colors] }, {}); k.mat('m', { color: '#888888' }); k.mat('sisal', { color: '#bb9966', surf: 'scratch' }); build(k); k.start([0, 0, 0], 0); k.main([{ p: [0, 0, 0] }, { p: [0, 0, 10] }, { p: [5, 0, 10] }, { p: [5, 0, 0] }]);
    const tr = k.finish(); this.world = new World(tr); this.world.step(0, DT, { leaderLap: 1, finalT: -1 }); this.world.step(0, DT, { leaderLap: 1, finalT: -1 }); this.rails = tr.rails; this.zones = tr.zones; this.cat = new Cat(0, { ...stats, stats: { speed: 3, accel: 3, handling: 3, leap: 3, weight: 3 } }, cc); this.cat.place(new Vector3(...at), 0);
  }
  emit(e: SimEvent): void { this.log.push(e); if (verbose) console.log('   ', this.t.toFixed(2), JSON.stringify(e)); }
  respawnPoint(_c: number, p: Vector3, f: Vector3, u: Vector3): void { p.set(0, 0, 0); f.set(0, 0, 1); u.set(0, 1, 0); }
  run(sec: number, fn: (i: CatInput, c: Cat, t: number) => boolean | void): number { const t0 = this.t; while (this.t - t0 < sec) { this.t += DT; this.world.step(this.t, DT, { leaderLap: 1, finalT: -1 }); Object.assign(this.inp, emptyInput(), { throttle: 1 }); if (fn(this.inp, this.cat, this.t - t0)) break; this.cat.step(this.inp, DT, this); } return this.t - t0; }
  /** Runs up to full speed first. */
  full(v = 0.98): this { this.run(6, (_i, c) => c.spd > c.par.top * v); this.log.length = 0; return this; }
  has(t: SimEvent['t']): boolean { return this.log.some((e) => e.t === t); }
}
const flat = (k: TrackKit) => { k.box(400, 2, 1200, { mat: 'm', at: [0, -2, 400] }); };
const out = (name: string, v: string) => console.log(name.padEnd(34), v); const n1 = (x: number) => x.toFixed(1), n2 = (x: number) => x.toFixed(2);

{ const L = new Lab(flat); const t = L.run(8, (_i, c) => c.spd > c.par.top * 0.95); out('0 to 95% speed', `${n2(t)} s, ${n1(L.cat.pos.z)} units; top ${n1(L.cat.par.top)}`); }
for (const [name, hold, glide] of [['full leap', 1, false], ['tap hop', 0.05, false], ['leap + glide', 1, true]] as const) { const L = new Lab(flat).full(); const z = L.cat.pos.z; let top = 0; const t = L.run(8, (i, c, t) => { i.jump = glide ? true : t < hold && c.vel.y >= 0 || t < 0.03; top = Math.max(top, c.pos.y); return t > 0.2 && c.state === 'ground'; }); out(name, `height ${n2(top)}, distance ${n1(L.cat.pos.z - z)}, air ${n2(t)} s`); }
for (const drop of [5, 10, 20]) for (const glide of [false, true]) { const L = new Lab((k) => { k.box(40, drop, 400, { mat: 'm', at: [0, -drop, 120] }); k.box(400, 2, 1200, { mat: 'm', at: [0, -drop - 2, 400] }); }).full(); L.run(20, (_i, c) => c.pos.z > 318); const z = 320; L.run(9, (i, c, t) => { i.jump = glide || t < 0.3; return t > 0.3 && c.state === 'ground'; }); out(`leap off a ${drop}-high edge${glide ? ' + glide' : ''}`, `lands ${n1(L.cat.pos.z - z)} beyond the edge`); }
{ const L = new Lab(flat).full(); for (const [nm, dr] of [['steering radius at full speed', false], ['tightest drift', true]] as const) { const L2 = new Lab(flat).full(); let x0 = Infinity, x1 = -Infinity; L2.run(6, (i, c, t) => { i.steer = 1; i.drift = dr; if (t > 0.6) { x0 = Math.min(x0, c.pos.x); x1 = Math.max(x1, c.pos.x); } }); out(nm, `${n1((x1 - x0) / 2)} units (speed ${n1(L2.cat.spd)})`); } const L3 = new Lab(flat).full(); let x0 = Infinity, x1 = -Infinity; L3.run(9, (i, c, t) => { i.steer = t < 0.1 ? 1 : -1; i.drift = true; if (t > 0.6) { x0 = Math.min(x0, c.pos.x); x1 = Math.max(x1, c.pos.x); } }); out('widest drift', `${n1((x1 - x0) / 2)} units`); void L; }
for (const s of ['m', 'sisal']) for (const [nm, lead] of [['caught rising', 0.12], ['caught at the top', 0.4], ['caught falling', 0.75]] as const) { // wall on the right (x < 0)
  const L = new Lab((k) => { k.box(60, 2, 200, { mat: 'm', at: [0, -2, 80] }); k.box(2, 90, 600, { mat: s, at: [-5, -40, 400] }); }, [-2.6, 0, 0]).full(); L.run(20, (_i, c) => c.pos.z > 174); let z0 = 0, y0 = 0, top = -99, zend = 0, ye = 0; const at: string[] = []; L.run(9, (i, c, t) => { i.jump = t < 0.3; i.steer = c.state === 'wallrun' ? 0.35 : t > lead - 0.1 ? 0.6 : 0; if (c.state === 'wallrun') { if (!z0) { z0 = c.pos.z; y0 = c.pos.y; } top = Math.max(top, c.pos.y); zend = c.pos.z; ye = c.pos.y; const m = Math.floor((zend - z0) / 20); if (m > at.length && m < 6) at.push(`${n1(c.pos.y - y0)} at ${m * 20}`); } return (!!z0 && c.state !== 'wallrun') || c.pos.y < -30; });
  out(`wall-run ${s}, ${nm}`, z0 ? `caught at height ${n1(y0)}; change ${at.join(', ')}; let go after ${n1(zend - z0)} at ${n1(ye - y0)}` : 'never started'); }
for (const gap of [6, 8, 10, 12, 14]) { // two facing walls: leap to the right one, then wall-jump to the left one
  const L = new Lab((k) => { k.box(60, 2, 200, { mat: 'm', at: [0, -2, 80] }); k.box(2, 90, 700, { mat: 'm', at: [-5, -40, 420] }); k.box(2, 90, 700, { mat: 'm', at: [-3 + gap, -40, 540] }); }, [-2.6, 0, 0]).full(); L.run(20, (_i, c) => c.pos.z > 174); let zj = 0, y = 0, res = 'missed'; L.run(6, (i, c, t) => { i.jump = t < 0.3 || (zj > 0 && c.pos.z - zj < 8); i.steer = zj ? -0.5 : t > 0.1 ? 0.5 : 0; if (!zj && c.state === 'wallrun' && c.wallT > 0.9) { zj = c.pos.z; y = c.pos.y; i.jump = true; } if (zj && c.state === 'wallrun' && c.wallSide < 0) { res = `caught after ${n1(c.pos.z - zj)} forward, ${n1(c.pos.y - y)} up`; return true; } return c.pos.y < -30; }); out(`wall to wall, ${gap} apart`, res); }
for (const h of [3, 4, 5, 6, 7, 8, 9, 10, 12, 14]) { // leap at a block
  const res: string[] = []; for (const [mode, d] of [['late', 0], ['perfect', 1]] as const) { const L = new Lab((k) => { flat(k); k.box(30, h, 200, { mat: 'm', at: [0, 0, 300] }); }).full(); let best = 0, tm = 0; for (const lead of [4, 7, 10, 13, 16]) { const X = new Lab((k) => { flat(k); k.box(30, h, 200, { mat: 'm', at: [0, 0, 300] }); }).full(); X.run(20, (_i, c) => c.pos.z > 200 - lead); let pressed = false; const t = X.run(4, (i, c, t) => { i.jump = t < 0.3 && !pressed; if (d && !pressed && c.ledgeEta >= 0 && c.ledgeEta < 0.06 && t > 0.05) pressed = true; if (pressed) i.jump = true; return c.pos.y > h - 0.05 && c.state === 'ground' && c.pos.z > 230; }); if (X.cat.pos.y > h - 0.1 && (!best || t < tm)) { best = lead; tm = t; } } void L; res.push(best ? `${mode}: ${n2(tm)} s (leap ${best} before)` : `${mode}: no`); } out(`ledge ${h} high`, res.join('   ')); }
{ for (const gap of [4, 5, 6, 7, 8, 10]) { const L = new Lab((k) => { flat(k); k.box(30, 60, 10, { mat: 'm', at: [0, 0, 205] }); k.box(30, 60, 10, { mat: 'm', at: [0, 6, 195 - gap] }); }).full(); let top = 0, last = -1; L.run(20, (_i, c) => c.pos.z > 190); L.run(8, (i, c, t) => { if (t < 0.25) i.jump = true; if (c.state === 'climb' && c.stateT > 0.16 && t - last > 0.2) { i.jump = true; last = t; } top = Math.max(top, c.pos.y); return c.pos.y > 55; }); out(`chimney ${gap} wide`, `reached height ${n1(top)} in ${n2(L.t)} s`); } }
{ const L = new Lab((k) => { k.box(60, 2, 200, { mat: 'm', at: [0, -2, 80] }); k.rail([[0, 1, 185], [0, 3, 230], [0, 1, 280]], { mat: 'm' }); }).full(); L.run(20, (_i, c) => c.pos.z > 172); let on = 0, off = 0; L.run(5, (i, c, t) => { i.jump = t < 0.12; if (c.state === 'rail') { if (!on) on = c.pos.z; off = c.pos.z; } return !!on && c.state !== 'rail'; }); out('rail', on ? `caught at z ${n1(on)}, left at ${n1(off)}, speed ${n1(L.cat.speed)}` : 'missed'); }
for (const p of [24, 30, 36, 42]) { const L = new Lab((k) => { flat(k); k.bouncePad([0, 0, 240], { r: 4, power: p }); }).full(); L.run(20, (_i, c) => c.state === 'air' && c.pos.z > 230); let top = 0; const z = L.cat.pos.z; L.run(5, (_i, c, t) => { top = Math.max(top, c.pos.y); return t > 0.3 && c.state === 'ground'; }); out(`bounce power ${p}`, `height ${n1(top)}, distance ${n1(L.cat.pos.z - z)}`); }
void T;
