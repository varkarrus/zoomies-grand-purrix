// 3:00 AM, the beginning: the kitchen as we left it. It holds together for exactly as long as the countdown.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { arch, chair, cookbook, dresser, grandstand, menu, mousehole, note, presents, sacks, table } from './kitchen.ts';
import { CEIL, TABLE, chequers, matte } from './kitchen_room.ts';
import { N, patched, runner } from './threeam_look.ts';
import { EDGE, KITCHEN, PLATES, SIDE, apart, dawn } from './threeam_plan.ts';

const RAD = Math.PI / 180, X = new Vector3(1, 0, 0), va = new Vector3();

/** A piece of the old floor: tiles on boards. x0..z1 is where it lay in the kitchen, `o` where its mover's origin is, so that the squares always fit. */
function slab(k: TrackKit, x0: number, x1: number, z0: number, z1: number, o: V3 = [0, 0, 0], tint: Hex | number = 1): void {
  const at = (y: number): V3 => [(x0 + x1) / 2 - o[0], y - o[1], (z0 + z1) / 2 - o[2]]; k.box(x1 - x0, 0.5, z1 - z0, { mat: 'floor', at: at(-0.5), world: true, uvAt: [o[0], o[2]], tint, id: 0.21 });
  k.box(x1 - x0 - 0.6, 1.5, z1 - z0 - 0.6, { mat: 'nightwood', at: at(-2), world: true, id: 0.23, surf: 'road' });
}
/** One loose square. */
const square = (k: TrackKit): void => { k.prop('square', () => { k.box(7, 0.5, 7, { mat: 'p-home-gloss', at: [0, -0.5, 0], round: 0.12 }); k.box(6.4, 1.1, 6.4, { mat: 'nightwood', at: [0, -1.6, 0], solid: false }); }); };
const PALE: Hex = '#cbb8ff', DARK: Hex = '#4a35a0';

// ------------------------------------------------------------------------------------------------- what still stands

export function shell(k: TrackKit): void {
  slab(k, -154, 154, -105, SIDE); slab(k, 84, 154, SIDE, EDGE); slab(k, -21, 42, SIDE, -42);
  k.wall([-151.5, -101.5], [151.5, -101.5], { mat: 'wall', h: CEIL, t: 3 }); k.wall([151.5, -101.5], [151.5, EDGE], { mat: 'wall', h: CEIL, t: 3 }); k.wall([-151.5, -49], [-151.5, -101.5], { mat: 'wall', h: CEIL, t: 3, openings: [{ at: 29, w: 19, h: 14.5 }] });
  k.deco(() => {
    for (const [w, x, z, r] of [[300, 0, -99.7, 0], [80.5, 149.7, -61.2, 90], [19.2, -149.7, -58.75, 90], [13.85, -149.7, -94.575, 90]]) { /* they end just before the cat flap, inside its frame */ k.box(w, 13, 0.6, { mat: 'wainscot', at: [x, 0, z], rot: r }); k.box(w, 0.9, 1.4, { mat: 'trim', at: [x, 13, z], rot: r }); k.box(w, 1.6, 1.3, { mat: 'trim', at: [x, 0, z], rot: r }); k.box(w, 0.5, 1.7, { mat: 'glowMint', at: [x, 1.6, z], rot: r }); k.box(w, 1.2, 1.6, { mat: 'trim', at: [x, CEIL - 5.4, z], rot: r }); }
    k.box(110, 3, 45, { mat: 'ceiling', at: [95, CEIL, -78.5], world: true, id: 0.4 }); for (const x of [42.5, 127]) k.box(45, 4, 5, { mat: 'timber', at: [x, CEIL - 4, -78.5], rot: 90 });
    // where the fridge stood, and where the clock hung. The wallpaper has kept their places
    k.box(0.1, 40, 25, { mat: 'p-home-paint', tint: '#cbb9f7', at: [149.94, 0, -83] }); k.box(0.12, 13, 25, { mat: 'p-home-paint', tint: '#7fc0cf', at: [149.36, 0, -83] }); for (let i = 0; i < 9; i++) k.ball(0.5 + (i % 3) * 0.3, matte(i % 2 ? '#a58fd0' : '#7d68b0', [147.6 - (i % 4) * 1.3, 0.3, -94 + i * 2.6], { seg: 6, squash: 0.5 }));
    k.group({ at: [149.9, 30, -48], rot: -90 }, () => { k.cyl(7, 0.1, { mat: 'p-home-paint', tint: '#cbb9f7', rot: [90, 0, 0], sides: 32 }); for (const q of [-1, 1]) k.add(H.flat([[-1.6, 0], [1.6, 0], [0.2, 3.6], [-0.2, 3.6]]), { mat: 'p-home-paint', tint: '#cbb9f7', at: [q * 4.4, 5, 0.06], rot: [0, 0, -q * 32] }); k.cyl(0.25, 1.4, { mat: 'p-home-metal', at: [0, 5.6, 0], rot: [90, 0, 0], sides: 8 }); });
  });
  k.group({ at: [149.2, 9.4, -83], rot: -90 }, () => note(k, [0, 12, 0.1], 9, 6.4, -5, '#ffe28a', N.red, 'gone for a\nmidnight snack.\n- the fridge')); k.sign({ at: [149.2, 22, -48], rot: -90, size: [8, 2], text: 'tick.', fg: N.violet, font: 'hand' });
}

/** Three theatre flats: the rest of the kitchen was only painted. */
export function flats(k: TrackKit, gone = apart): void {
  for (let i = 0; i < 3; i++) {
    const x = -111 + i * 78; k.mover(`flat${i}`, {
      motion: (t, p, q, c) => { const u = Math.max(gone(t, c, i * 0.45, 3.4), c.finalT < 0 ? 0 : 0.05), f = Math.min(1, u / 0.4), d = Math.max(0, (u - 0.3) / 0.7); p.set(x + d * (i - 1) * 26, -64 * d ** 1.5 + (u >= 1 ? Math.sin(t * 0.3 + i) * 2 : 0), i ? -30 + d * 34 : -30); q.setFromAxisAngle(X, (i ? f * f * 96 + d * (34 + i * 13) : d * 9) * RAD); }, // the first one drops like a curtain: there is a bed behind it
     
      build: () => k.group({ rot: 180 }, () => {
        k.box(78, CEIL, 0.5, { mat: 'wall', world: true, id: 0.5 }); k.deco(() => {
          k.box(77.9, 13, 0.4, { mat: 'wainscot', at: [0, 0, 0.4] }); k.box(77.8, 0.9, 1, { mat: 'trim', at: [0, 13, 0.6] }); k.box(77.8, 1.6, 1, { mat: 'trim', at: [0, 0, 0.6] }); k.box(77.8, 1.2, 1.2, { mat: 'trim', at: [0, CEIL - 5.4, 0.6] });
          for (const q of [-38, -13, 13, 38]) k.box(1.6, CEIL, 1.4, { mat: 'nightwood', at: [q, 0, -0.9] }); for (const y of [0.4, 23, CEIL - 2]) k.box(77.9, 1.6, 1.3, { mat: 'nightwood', at: [0, y, -0.87] }); for (const q of [-25.5, 25.5]) k.box(1.4, 32, 1.2, { mat: 'nightwood', at: [q - 11, 1, -0.84], rot: [0, 0, -44] }); // one behind the other
        });
        H.windowFrame(k, [i === 1 ? 12 : -8, 17, 0.35], { view: 'night', scale: 1.7, color: '#cdbcff', solid: false }); k.sign({ at: [0, 32, -0.4], rot: 180, size: [23, 8], text: `KITCHEN\nWALL ${i + 2} OF 4`, fg: '#1c1036', font: 'pixel' });
      }),
    });
  }
}

/** The floor on the right and the ceiling above: whole at first, then one piece after the other lets go. */
export function pieces(k: TrackKit, gone = apart): void {
  const S: [number, number, number, number, number, number][] = [[-154, -112, SIDE, -28, 0.9, 30], [-112, -63, SIDE, -28, 0.35, 22], [-63, -21, SIDE, -28, 0, 34], [-21, 42, -42, -28, 0.55, 27], [42, 84, SIDE, -28, 0.15, 19]];
  S.forEach(([x0, x1, z0, z1, late, deep], i) => { const o: V3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2], ax = new Vector3(Math.sin(i * 2.1), 0, Math.cos(i * 2.1)).normalize(); k.mover(`floor${i}`, { motion: (t, p, q, c) => { const u = gone(t, c, late, 2.4); p.set(o[0] + u * (i - 2) * 5, -deep * u * u + u * Math.sin(t * 0.5 + i) * 1.2, o[2] + u * (8 + i * 3)); q.setFromAxisAngle(ax, u * (9 + i * 4 + 2 * Math.sin(t * 0.37 + i * 2)) * RAD); }, build: () => slab(k, x0, x1, z0, z1, o) }); });
  for (let i = 0; i < 2; i++) { const x = -102.5 + i * 95; k.mover(`ceiling${i}`, { solid: false, motion: (t, p, q, c) => { const u = gone(t, c, 0.2 + i * 0.4, 5); p.set(x - u * 12, CEIL + u * (34 - i * 8), -78.5 - u * 16); q.setFromAxisAngle(va.set(0.7, 0, i ? 0.7 : -0.7), u * (17 + 3 * Math.sin(t * 0.3 + i)) * RAD); }, build: () => { k.box(95, 3, 45, { mat: 'ceiling', world: true, id: 0.4 }); k.box(45, 4, 5, { mat: 'timber', at: [i ? 6 : -10, -4, 0], rot: 90 }); } }); }
}

/** What we remember: the arch, the dresser, the egg boxes full of cats. */
export function memories(k: TrackKit, gate: { rot: number; text: string } = { rot: 90, text: 'BREAKFAST?\nNOT YET.' }): void {
  k.group({ at: [-45, 0, -78], rot: gate.rot }, () => patched(k, { sign: (orig, ...a) => { const o = a[0] as unknown as { text?: string }; return orig({ ...o, text: o.text === 'BREAKFAST\nDASH' ? gate.text : o.text } as never); } }, () => arch(k)));
  k.group({ at: [4, 0, -95] }, () => dresser(k)); k.group({ at: [8, 0, -67], rot: 180 }, () => grandstand(k)); k.group({ at: [-26, 0, -91], rot: -16 }, () => presents(k)); k.group({ at: [86, 0, -99.4] }, () => sacks(k)); k.group({ at: [-33.4, 0.2, -98.3] }, () => mousehole(k)); k.group({ at: [55, 17, -99.4] }, () => menu(k));
  runner(k, KITCHEN.slice(0, 3).map(([p]) => ({ p, w: 8.5 })).concat([{ p: [71, 0, -77.7], w: 8.5 }]).map((q, i) => (i ? q : { p: [-146, 0, -78] as V3, w: 8.5 })), { ends: 3, lift: 0.1 }); runner(k, [{ p: [69, 0, -77.7], w: 6.4 }, { p: [77, 0, -76.6], w: 6.4 }, ...KITCHEN.slice(4).map(([p]) => ({ p, w: 6 })), { p: [104.8, 0, EDGE + 1.4], w: 6 }], { ends: 3 });
  chequers(k, [-45, 0.14, -78], 4, 17);
  k.light([14, 17, -88], '#ffb27a', { intensity: 1.3, radius: 46, flicker: 'candle' }); k.light([-52, 13, -84], '#ffc89a', { intensity: 0.9, radius: 36 }); k.light([44, 6, -48], N.mint, { intensity: 1, radius: 44, flicker: 'pulse' }); k.light([124, 17, -62], N.pink, { intensity: 1.2, radius: 50 });
}

// ------------------------------------------------------------------------------------------------- and then the floor stops

/** Where the squares hang now. The two big ones carry the road. */
export function squares(k: TrackKit): void {
  square(k); PLATES.forEach((q, i) => { k.group({ at: q.at, rot: q.rot }, () => {
    const s = [G.shape(), G.shape()], nx = q.w / 7, nz = q.l / 7; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const x = (a - nx / 2) * 7, z = (b - nz / 2) * 7; G.quad(s[(a + b + i) & 1], [x, 0.03, z + 7], [x + 7, 0.03, z + 7], [x + 7, 0.03, z], [x, 0.03, z], [0, 0, 7, 7]); }
    k.deco(() => { k.add(s[0], { mat: 'tileA', id: 0.21 }); k.add(s[1], { mat: 'tileB', id: 0.22 }); }); k.box(q.w, 0.5, q.l, { mat: 'nightwood', at: [0, -0.5, 0], id: 0.23, surf: { type: 'road', foot: 'stone' } }); k.box(q.w - 0.6, 1.4, q.l - 0.6, { mat: 'nightwood', at: [0, -1.9, 0], solid: false });
  }); });
  const [a, b] = PLATES; /* it leans as its plate does, or half of it would lie under the tiles */ k.group({ at: a.at, rot: a.rot }, () => runner(k, [{ p: [-1, 0, -12.6], w: 6 }, { p: [0, 0, 0], w: 6 }, { p: [1.6, 0, 12.6], w: 6 }], { ends: 3 })); runner(k, [{ p: [b.at[0] - 0.9, b.at[1] - 0.2, b.at[2] - 9.6], w: 6 }, { p: [b.at[0], b.at[1], b.at[2]], w: 6 }, { p: [111.9, 4, 44.2], w: 6 }], { ends: 1 });
  // the rest hang about; nobody will ever sort them again
  const r = k.rng, put = (at: V3, tilt: number, scale = 1): void => { k.place('square', { at, rot: [r.range(-tilt, tilt), r.range(0, 360), r.range(-tilt, tilt)], tint: r.next() < 0.5 ? PALE : DARK, scale, solid: false }); };
  for (let i = 0; i < 16; i++) put([84 + i * 4.6, -r.range(2.5, 6) - (i % 3) * 2.4, EDGE + r.range(2, 13)], 14); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; put([106 + s * r.range(17, 44) + (s > 0 ? 9 : 0), r.range(-9, 13), r.range(-16, 40)], 26, r.range(0.7, 1)); } for (let i = 0; i < 30; i++) put([r.range(-140, 84), -r.range(3, 16), SIDE + r.range(4, 30)], 22, r.range(0.7, 1));
  // on the last lap the gaps close
  for (const [i, [x, y, z, l]] of ([[105.4, 0.4, -16.8, 8.6], [108.8, 2.9, 19.8, 8.6]] as const).entries()) k.mover(`gap${i}`, { motion: (t, p, q, c) => { const u = 1 - dawn(c, 1 + i * 1.5, 5); p.set(x - u * 26, y - u * 19 + u * Math.sin(t * 0.8 + i) * 1.4, z + u * 9); q.setFromAxisAngle(X, (-3.4 + u * 24) * RAD); }, build: () => { k.box(21, 0.5, l, { mat: 'tileA', at: [0, -0.5, 0], surf: 'road' }); k.box(20.4, 1.4, l - 0.5, { mat: 'nightwood', at: [0, -1.9, 0], solid: false }); } });
  k.light([112, -7, 14], N.mint, { intensity: 1.2, radius: 42, flicker: 'pulse' });
}

// ------------------------------------------------------------------------------------------------- the table route

/** The dining table went up without its legs. In its own coordinates it is still the old one (x 91..135, z -36..46, top 7.6). */
const TILT = 14, LIFT: V3 = [113, 14, -34];
export const lifted = (k: TrackKit, fn: () => void): void => k.group({ at: LIFT, rot: [-TILT, 0, 0] }, () => k.group({ at: [-113, -TABLE, 36] }, fn));
export const onTable = (x: number, z: number, y = 0): V3 => { const s = Math.sin(TILT * RAD), c = Math.cos(TILT * RAD), d = z + 36; return [x, LIFT[1] + d * s + y * c, LIFT[2] + d * c - y * s]; };
function floatingTable(k: TrackKit): void {
  k.group({ at: [112.8, 0, -67], rot: 27 }, () => cookbook(k)); k.group({ at: [121.8, 0, -48.6], rot: -63 }, () => { chair(k, '#ff5f9e', { soft: true }); k.lathe([[0, 0], [4.3, 0], [4.4, 0.25], [3.6, 0.5], [0, 0.55]], { mat: 'jelly', at: [0.4, 4.3, 0.5], sides: 20, surf: { type: 'bounce', power: 41, foot: 'cloth' } }); });
  lifted(k, () => {
    patched(k, { add: (orig, ...a) => { const o = a[1] as unknown as Prim, x = o.at?.[0]; if (x === 93.5 || x === 132.5 || (o.mat === 'woodFlat' && x === 113)) return k; return orig(a[0], (o.mat === 'runner' ? { ...o, tint: N.pink } : o) as never); } }, () => table(k));
    k.boostPad([118.4, TABLE + 0.07, -16.8], -19.4, { w: 6 }); k.boostPad([107, TABLE + 0.07, 15.5], -19.4, { w: 6 }); /* whoever was hit on the way still gets across */ k.boostPad([100.3, TABLE + 0.07, 34], -19.4, { w: 7 });
  });
}

/** Everything up to the hallway door. */
export function tiles(k: TrackKit): void {
  k.mat('tileA', { color: PALE, spec: 0.7, scale: 1, glsl: 'float e = min(min(fract(uv.x/7.), 1. - fract(uv.x/7.)), min(fract(uv.y/7.), 1. - fract(uv.y/7.))); albedo *= mix(.35, 1., smoothstep(.012, .03, e));' }); k.matLike('tileB', 'tileA', { color: DARK });
}
export function start(k: TrackKit): void {
  tiles(k); shell(k); flats(k); pieces(k); memories(k); squares(k); floatingTable(k);
}
