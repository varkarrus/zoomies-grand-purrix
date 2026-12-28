// 3:00 AM, sideways: the island floats on its edge, the worktop hangs overhead, and the toaster is loaded.
import { Matrix4, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import { island, worktop } from './kitchen.ts';
import { TOP, matte } from './kitchen_room.ts';
import { N, patched, rugRoad, runner } from './threeam_look.ts';
import { ISLAND, TOAST, TUMBLE, basis, ease, islandPts, mix, outPts, rolled, twistPts } from './threeam_plan.ts';

/** While `fn` runs, these materials hold on to paws. */
export function sticky(k: TrackKit, names: string[], fn: () => void): void { const was = names.map((n) => `${n}~`); names.forEach((n, i) => { k.matLike(was[i], n, {}); k.matLike(n, n, { surf: { type: 'sticky', foot: 'wood' } }); }); fn(); names.forEach((n, i) => k.matLike(n, was[i], { surf: 'road' })); }

/** The rug turns over on its side, runs along the island, and goes over the edge onto the cupboard doors, which are a floor today. */
export function side(k: TrackKit, all = [...twistPts(), ...islandPts(1, -72)], end?: Parameters<typeof rugRoad>[1]): void { // `end`: the plain rug it goes over into, if not straight on
  const R = rugRoad(k, all, { surf: 'sticky', step: 1.2, ends: 0 }); rugRoad(k, end ?? islandPts(-72, -94), { ends: 2, after: end && R });
  sticky(k, ['block'], () => k.group({ at: ISLAND.at, rot: ISLAND.rot }, () => patched(k, { spectator: () => k, add: (orig, ...a) => { const o = a[1] as unknown as Prim; return o.mat === 'runner' || o.mat === 'p-home-sheer' ? k : orig(...a); }, place: (orig, ...a) => { const o = a[1] as unknown as { at: V3 }; return orig(a[0], ((a[0] as unknown as string) === 'home-cheese' ? { ...o, at: [o.at[0], o.at[1], -8.2], scale: 1.3 } : o) as never); } /* off the rug with it */ }, () => island(k))));
}

// ------------------------------------------------------------------------------------------------- the worktop overhead

/** It hangs upside down: its x runs back along the road, its top looks at the ground. */
const AZ = (10.5 * Math.PI) / 180, WX: V3 = [-Math.sin(AZ), 0, Math.cos(AZ)], WZ: V3 = [Math.cos(AZ), 0, Math.sin(AZ)], WY: V3 = [0, -1, 0], TOPY = 54;
const WO: V3 = [-75 - 72 * WX[0] - 90 * WZ[0], TOPY + TOP, 92 - 72 * WX[2] - 90 * WZ[2]];
export const onWorktop = (x: number, z: number, y = TOP): V3 => [WO[0] + x * WX[0] + z * WZ[0], WO[1] - y, WO[2] + x * WX[2] + z * WZ[2]];
export const OVERHEAD = { from: 80, to: -8 };
export function overhead(k: TrackKit, line = [[74, 90], [50, 90.2], [30, 90.6], [10, 91], [OVERHEAD.to - 0.5, 91.4]], pads = [[40, 90.4], [14, 90.9]], from = OVERHEAD.from): void {
  const inv = new Matrix4().makeBasis(new Vector3(...WX), new Vector3(...WY), new Vector3(...WZ)).setPosition(...WO).invert(), v = new Vector3(), long = from - OVERHEAD.to, mid = (from + OVERHEAD.to) / 2, inside = (p: V3): boolean => { v.set(...k.toWorld(p)).applyMatrix4(inv); return v.x > OVERHEAD.to + 2 && v.x < from - 2; };
  const wide = (s: Shape): number => { let a = Infinity, b = -Infinity; for (let i = 0; i < s.p.length; i += 3) { a = Math.min(a, s.p[i]); b = Math.max(b, s.p[i]); } return b - a; };
  k.group({ at: WO, rot: basis(WX, WY, WZ) }, () => {
    sticky(k, ['block'], () => { k.box(long, 1, 16.4, { mat: 'block', at: [mid, 8, 92], world: true, uvRot: 90 }); for (const [x, z, l] of [[(from + 18) / 2, 78.2, from - 18], [(from + 16) / 2, 104.9, from - 16]]) k.box(l, 1, 11, { mat: 'block', tint: '#c9b4ff', at: [x, 8.02, z], round: 0.3 }); }); /* and its leaves, folded out, for those who leave the jelly a little crooked */ k.deco(() => { for (const x of [25, 41, 57, 73]) if (x < from) for (const z of [83.8, 99.9]) { k.box(3, 0.16, 2, { mat: 'p-home-metal', tint: '#d9933a', at: [x, 9, z] }); k.cyl(0.24, 3, { mat: 'p-home-metal', tint: '#ffb84a', at: [x - 1.5, 9.12, z], rot: [0, 0, -90], sides: 6 }); } }); k.box(long - 2, 8, 13, { mat: 'cabinet', tint: '#6fc0c8', at: [mid, 0, 93], surf: 'slick' }); k.box(long, 0.6, 16.8, { mat: 'blockEdge', at: [mid, 7.6, 92], solid: false });
    for (let i = 0; i < Math.floor(long / 8); i++) { const x = OVERHEAD.to + 5.5 + i * 7.7; k.deco(() => { k.box(6.9, 6.2, 0.5, matte(i % 2 ? '#8a6be0' : '#5fd0d0', [x, 1, 86.3])); k.box(4.9, 4.2, 0.3, matte(i % 2 ? '#a68bf0' : '#8fe6e0', [x, 2, 86.1])); k.ball(0.5, { mat: 'glowGold', at: [x + (i % 2 ? 2.6 : -2.6), 4.4, 85.8], seg: 8 }); }); }
    patched(k, { spectator: () => k, mover: () => 0, knockKind: () => k, light: () => k, sign: (orig, ...a) => (inside((a[0] as unknown as { at: V3 }).at) ? orig(...a) : k), place: (orig, ...a) => (inside((a[1] as unknown as { at: V3 }).at) ? orig(...a) : k), add: (orig, ...a) => { const o = a[1] as unknown as Prim, s = a[0] as unknown as Shape; return o.mat === 'runner' || o.mat === 'ramp' || wide(s) > 24 || !inside(o.at ?? [s.p[0], s.p[1], s.p[2]]) ? k : orig(a[0], { ...o, solid: false } as never); } }, () => worktop(k));
  });
  const P = line.map(([x, z]) => ({ p: onWorktop(x, z), w: 5, up: [0, -1, 0] as V3 })); runner(k, P, { ends: 3, lift: 0.08 });
  for (const [x, z] of pads) k.group({ at: onWorktop(x, z, TOP + 0.09), rot: basis([-WZ[0], 0, -WZ[2]], [0, -1, 0], [-WX[0], 0, -WX[2]].map((q) => q + 0) as V3) }, () => k.boostPad([0, 0, 0], 0, { w: 7 }));
  k.box(90, 2, 130, { mat: 'dark', at: [-75, 92, 70], only: 'collision', surf: 'kill' }); // falling up ends somewhere, too
  k.light(onWorktop(34, 90, 17), N.mint, { intensity: 1.2, radius: 34 });
}

/**
 * A flight that turns people over as evenly as a barrel rolls. Whoever is being shot turns by the first pull there is at a place, and all at once if it says the opposite: so a row of pulls lies along this flight, each a little further round than the one before, the
 * last at `by` of its length. Build it before every other pull there. `wide`: at the beginning, where everybody comes from somewhere else, and later on, where they all fly along the same line and others may pass close by.
 */
export function barrel(k: TrackKit, path: V3[], from: 1 | -1, side: 1 | -1, by = 0.7, wide = [24, 7], n = 11): void {
  const C = k.curve(path.map((p) => ({ p })), { step: 1 }), l = (C.length * by) / n;
  for (let i = 0; i < n; i++) { const u = Math.min(1, i / 6), f = C.at((i + 0.5) * l), t = f.tan, x = new Vector3(0, 1, 0).cross(t).normalize(), y = t.clone().cross(x); k.zone('gravity', [f.pos.x, f.pos.y, f.pos.z], [mix(wide[0], wide[1], u), mix(12, Math.min(6, wide[1]), u), l + 1], { rot: basis([x.x, x.y, x.z], [y.x, y.y, y.z], [t.x, t.y, t.z]), dir: rolled([t.x, t.y, t.z], from, side, (180 * (i + 1)) / (n + 1)) }); }
}

/** The same flight as a piece of a side way, without its first point. */
export const rolling = (path: V3[], from: 1 | -1, side: 1 | -1, by = 0.7, w = 4): RouteNode[] => {
  const S = path.map(() => 0); for (let i = 1; i < path.length; i++) S[i] = S[i - 1] + Math.hypot(...path[i].map((q, j) => q - path[i - 1][j])); const L = S[path.length - 1] * by;
  return path.slice(1).map((p, i) => { const a = path[i], b = path[Math.min(i + 2, path.length - 1)]; return { p, w, air: true, up: rolled([b[0] - a[0], b[1] - a[1], b[2] - a[2]], from, side, 180 * Math.min(1, S[i + 1] / L)) }; });
};

/** The way up there: a long jelly on a tray beside the road, and a place where falling goes the other way. */
export const LEAPJELLY: V3 = [-69, 5.4, 109.6];
export function upstairs(k: TrackKit, jelly = true): void {
  // The tray begins where the left edge of the turning road is lowest: whoever drops off there comes down on it, and gets up on the jelly all the same
  const [x, y, z] = LEAPJELLY, bow = (cx: number, cz: number, r: number, a0: number, a1: number): [number, number][] => Array.from({ length: 9 }, (_, i): [number, number] => { const a = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }), lie = (o: [number, number][]): [number, number][] => o.map(([a, b]): [number, number] => [a, -b]).reverse();
  const tray: [number, number][] = [[-57.4, 86.8], [-57.4, 92], [-61, 104], [-63.2, 110], [-63.4, 123.8], ...bow(-72.6, 125, 6.4, 40, 180), [-79, 90], [-77, 86.8]], quiver: [number, number][] = [[-57.8, 87.4], [-57.8, 90], [-59.4, 93], [-62.6, 96], [-63.6, 99], ...bow(-70, 107, 6.4, 0, 180), [-76.4, 97], [-77.6, 93], [-77.6, 89], [-76, 87.4]];
  k.extrude(lie(tray), 0.9, { mat: 'p-home-gloss', tint: N.lilac, rot: [-90, 0, 0], at: [0, y - 0.9, 0], surf: 'road' }); k.deco(() => { k.tube(tray.map(([a, b]): V3 => [a, y - 0.32, b]), 0.3, { mat: 'chromeg', closed: true, sides: 6, step: 2 }); k.tube([[-79, y - 0.32, 110], [-80.8, y + 0.1, 109.4], [-80.8, y + 0.1, 101.6], [-79, y - 0.32, 101]], 0.45, { mat: 'chromeg', sides: 6 }); });
  if (jelly) k.extrude(lie(quiver), 0.62, { mat: 'jelly', rot: [-90, 0, 0], at: [0, y, 0], surf: { type: 'bounce', power: 40, foot: 'cloth' } });
  // closed below the edge of the road, so that nobody slips under it
  const F = k.curve([...outPts().slice(-2), ...twistPts().slice(1), ...islandPts(1, -20)], { step: 1.5 }).frames.filter((f) => f.pos.z > 86.4 && f.pos.z < 124), E = F.map((f): V3 => [f.pos.x - f.right.x * f.w - f.up.x * 0.3, f.pos.y - f.right.y * f.w - f.up.y * 0.3, f.pos.z - f.right.z * f.w - f.up.z * 0.3]);
  for (const [near, surf] of [[false, 'slick'], [true, 'road']] as const) { const s = G.shape(); for (let i = 0; i < E.length - 1; i++) if (E[i][2] > 106 === near) G.quad(s, [E[i + 1][0], y - 0.9, E[i + 1][2]], [E[i][0], y - 0.9, E[i][2]], E[i], E[i + 1]); k.add(s, { mat: 'p-home-gloss', tint: N.lilac, surf }); }
  rugRoad(k, [{ p: [-57.6, 5.55, 133], w: 3 }, { p: [-61.2, 5.5, 127.6], w: 3 }, { p: [-65.2, 5.62, 121.6], w: 3 }, { p: [-67.6, 5.7, 115.4], w: 3 }] /* from under the big one */, { tint: '#ff5fa8' });
  if (!jelly) return;
  // Falling goes up here. Deep, so that whoever misses the jelly falls up all the same, but not where one stands on the tray: whoever steps down from the sticky road takes its `up` from the zone
  for (const [z0, z1, y0, y1, x1] of [[13, 84, -25, 57, -58], [84, 121, 8.4, 57, -61], [84, 121, -25, 3.4, -62]]) k.zone('gravity', [(x1 - 89) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 + 89, y1 - y0, z1 - z0], { dir: [0, -1, 0] });
  k.mat('updraft', { color: N.mint, shade: 'holo', alpha: 0.5, scale: 1, double: true, glsl: 'float u = fract(uv.x/5.6), y = uv.y - time*11. + abs(u - .5)*3.2, r = fract(y/6.5), ar = smoothstep(.0, .05, r)*smoothstep(.24, .17, r)*smoothstep(.42, .34, abs(u - .5)); alpha *= (ar*2.6 + .10)*smoothstep(50., 30., wpos.y)*smoothstep(6., 12., wpos.y);' });
  k.deco(() => k.cyl(5.4, 46, { mat: 'updraft', at: [x, 6, z - 2], open: true, sides: 20 }));
}

/** Two slices, golden, and an opinion about gravity. Where the slots for the slices are, measured from the muzzle. */
const SLOTS = [-9, -5.8], Y = new Vector3(0, 1, 0);
export function toaster(k: TrackKit, at = TOAST.at, yaw = 0, idle = false): void { // `idle`: only to look at, nobody runs up to it
  const [x, top, z] = at, h = 15, sn = Math.sin((yaw * Math.PI) / 180), cs = Math.cos((yaw * Math.PI) / 180); k.mat('coil', { color: '#ff6a1a', shade: 'glow', emissive: 1.2 }); k.group({ at: [x, top - h, z], rot: yaw }, () => {
    k.mat('toastbody', { color: '#a58fe0', color2: '#ffffff', spec: 1 }); k.box(TOAST.w, h - 0.6, TOAST.l, { mat: 'toastbody', at: [0, 0, 0], round: 3, surf: 'road', id: 0.62 }); k.box(TOAST.w - 1, 0.6, TOAST.l - 1, { mat: 'enamel', at: [0, h - 0.6, 0], tint: '#ff9ac4', id: 0.63 });
    k.deco(() => {
      k.box(TOAST.w + 0.6, 2.5, TOAST.l + 0.6, { mat: 'handblack', at: [0, -0.1, 0], round: 1 }); for (const q of [-1, 1]) k.box(0.4, 7.4, 15, { mat: 'fridge', at: [q * (TOAST.w / 2 + 0.05), 3.8, 0], round: 0.19 });
      for (const [z0, d] of [[0.6, 4.6], ...SLOTS.map((q) => [q, 2.3])]) { k.box(12.4, 0.12, d, { mat: 'coil', at: [0, h - 0.05, z0] }); for (let i = 0; i < 7; i++) k.box(0.35, 0.2, d + 0.1, { mat: 'handblack', at: [-5.4 + i * 1.8, h + 0.02, z0] }); }
      k.box(5, 1.3, 1.6, { mat: 'handblack', at: [0, 9, TOAST.l / 2 + 0.8], round: 0.5 }); k.box(0.7, 8, 0.3, { mat: 'handblack', at: [0, 4, TOAST.l / 2 + 0.1] }); // the lever
      for (const q of [-1, 1]) k.box(0.6, 0.14, 13, { mat: 'glowMint', at: [q * 6.8, h, 4] });
    }); if (!idle) k.sign({ at: [0, h + 0.08, 6.4], rot: [-90, 180, 0], size: [9, 5], icon: 'chevrons', fg: N.red, glow: 0.8 }); for (const q of [-1, 1]) k.sign({ at: [q * (TOAST.w / 2 + 0.32), 7.4, 0], rot: q * 90, size: [14, 5], text: 'POW!', fg: '#ffe9f2', font: 'display' });
  });
  // two slices take turns, and somebody has burnt the timetable into them. They stand behind the muzzle, so that one can read them all the way from the island
  SLOTS.forEach((q, i) => k.mover(`slice${i}`, { solid: false, motion: (t, p, r) => { const c = (((t * 0.36 + i * 0.5) % 1) + 1) % 1, up = c < 0.05 ? c / 0.05 : c < 0.5 ? 1 + 0.07 * Math.sin((c - 0.05) * 60) * Math.exp((0.05 - c) * 14) : c < 0.6 ? 1 - ease((c - 0.5) / 0.1) : 0; p.set(x + q * sn, top - 13 + up * 12.2, z + q * cs); r.setFromAxisAngle(Y, (yaw * Math.PI) / 180); }, build: () => {
    k.extrude([[-6.6, 0], [6.6, 0], [6.6, 8], [7.6, 9.8], [6.4, 12.4], [-6.4, 12.4], [-7.6, 9.8], [-6.6, 8]], 1.9, { mat: 'p-home-paint', tint: '#e8a24e' }); k.extrude([[-5.8, 0.8], [5.8, 0.8], [5.8, 8], [6.6, 9.8], [5.6, 11.6], [-5.6, 11.6], [-6.6, 9.8], [-5.8, 8]], 2.1, { mat: 'p-home-paint', tint: '#ffd894' });
    k.sign({ at: [0, 6.6, 1.1], size: [11, 5], text: i ? 'TO BED' : 'NEXT STOP', fg: '#6a2410', font: 'display' }); k.sign({ at: [0, 2.7, 1.1], size: [7, 3.4], icon: 'arrowL', fg: '#6a2410' });
  } }));
  k.zone('cannon', [x, top + 2.4, z], [TOAST.w, 6, 7], { path: TOAST.path, power: TOAST.time }); k.zone('cannon', [x + 2, top + 17, z], [44, 27, 34], { path: [...TOAST.from, ...TOAST.path.slice(3)], power: 1.15 }); // the upper one is for those who fall off the worktop before its end
  k.light([x, top + 5, z], '#ff7a2a', { intensity: 1.6, radius: 30, flicker: 'pulse' });
}

export function gravity(k: TrackKit): void {
  side(k); overhead(k); barrel(k, [TUMBLE.from, ...TUMBLE.path], -1, 1, 0.7, [24, 2.4]); k.zone('cannon', [-54, 54, 9.4], [34, 22, 6], { rot: -10.5, path: TUMBLE.path, power: TUMBLE.time }); // right at the end of the worktop, before down is down again; on the left no wider than that, or it catches those who leap up from the road beside it
  upstairs(k); toaster(k); k.light([-72, 34, 60], N.pink, { intensity: 1.2, radius: 44 });
}
