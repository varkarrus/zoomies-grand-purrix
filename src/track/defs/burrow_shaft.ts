// BACKYARD BURROW: the geyser. A round shaft of 124 units, straight up through every floor of the track to a hole in the lawn. On the front one is shot up it; it is as smooth inside as a road, for whoever runs down.
import type { Hex, V3 } from '../../core/types.ts';
import { shape, vert } from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ant, crystals, mole } from './burrow_folk.ts';
import { flat } from './burrow_look.ts';
import { papered } from './burrow_rock.ts';
import { LAKE, LAVA, SHAFT } from './burrow_plan.ts';
import { grain } from './burrow_plan.ts';
import { bone, slipper } from './garden_things.ts';

const RAD = Math.PI / 180;
/** Which way the door at the bottom looks (degrees round the shaft, 0 = +z), and its half width and height on the inside. */
export const DOOR = { deg: Math.atan2(LAKE.off(LAKE.len - 16)[0] - SHAFT.x, LAKE.off(LAKE.len - 16)[2] - SHAFT.z) / RAD, w: 10.5, h: 13 };

export interface ShaftOptions { /** Leave the arch at the bottom open (the road in, or the road out). */ door?: boolean; /** What its inside looks like. */ mat?: string; from?: number; to?: number; /** Its inside. Without it there is only the pillar round it. */ skin?: boolean }
/** The tube itself, and the pillar of rock round it where it stands in the cavern. Straight, `SHAFT.r` wide inside, no ledges. */
export function shaft(k: TrackKit, o: ShaftOptions = {}): void {
  const { x, z, r, rock } = SHAFT, foot = o.from ?? SHAFT.foot - 1, top = o.to ?? SHAFT.top - 2, N = 48, open = (a: number, y: number): boolean => { if (o.door === false) return false; const d = (((a / RAD - DOOR.deg + 540) % 360) - 180) * RAD, w = Math.abs(Math.sin(d)) * r, h = y - SHAFT.foot; return Math.cos(d) > 0 && w < DOOR.w && h < DOOR.h * Math.sqrt(Math.max(0, 1 - (w / DOOR.w) ** 4)); };
  const wall = (R: (a: number, y: number) => number, y0: number, y1: number, n: number, out: boolean, dy: number): Shape => {
    const s = shape(), m = Math.max(1, Math.round((y1 - y0) / dy)); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI, y = y0 + ((y1 - y0) * j) / m, q = R(i === n ? 0 : a, y), f = out ? 1 : -1; vert(s, x + Math.sin(a) * q, y, z + Math.cos(a) * q, f * Math.sin(a), 0, f * Math.cos(a), a * r, y); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (j + 0.5)) / m, a = ((i + 0.5) / n) * 2 * Math.PI; if (open(a, y)) continue; const p = j * (n + 1) + i, q = p + n + 1; if (out) s.i.push(p, p + 1, q + 1, p, q + 1, q); else s.i.push(p, q + 1, p + 1, p, q, q + 1); }
    return s;
  };
  if (o.skin !== false) { k.add(wall(() => r, foot, SHAFT.foot + 16, N, false, 1.4), { mat: o.mat ?? 'strata' }); k.add(wall(() => r, SHAFT.foot + 16, top, N, false, 9), { mat: o.mat ?? 'strata' }); }
  k.add(papered(wall((a, y) => r + rock + 2.5 * grain(Math.sin(a) * 3 + 9, y * 0.12, Math.cos(a) * 3 + 9) + 5 * Math.max(0, 1 - (y - LAVA) / 16) ** 2, LAVA - 3, -14, 32, true, 3.2)), { mat: 'rockface' });
}

/**
 * What one passes on the way up, as in any lift: every floor of the track has its sign, and there is somebody in the window. All of it three times round, since nobody knows which way he will be looking. For the front only, where one flies past in the middle: nothing here can be touched,
 * but whoever runs down in here will want the walls to himself.
 */
export function floors(k: TrackKit): void {
  const { x, z, r } = SHAFT, at = (deg: number, y: number, d: number): V3 => [x + Math.sin(deg * RAD) * d, y, z + Math.cos(deg * RAD) * d];
  const plate = (y: number, n: string, name: string, more: string, tint: Hex): void => { for (const deg of [180, 300, 60]) k.group({ at: at(DOOR.deg + deg, y, 11.2), rot: DOOR.deg + deg + 180 }, () => { k.deco(() => { k.box(16, 5.8, 0.4, flat('#fff6df', [0, 0, 0])); for (const q of [-0.35, 5.75]) k.box(16.8, 0.6, 0.8, { mat: 'beamwood', at: [0, q, 0] }); k.box(4.6, 4.9, 0.2, flat(tint, [-5.2, 0.45, 0.25])); }); k.sign({ at: [-5.2, 2.9, 0.5], size: [4.2, 4.4], text: n, font: 'display', fg: '#fffaf0' }); k.sign({ at: [2.5, 3.6, 0.35], size: [10, 3], text: name, font: 'display', fg: '#6e2c34' }); k.sign({ at: [2.5, 1.35, 0.35], size: [9.6, 1.5], text: more, font: 'hand', fg: '#6e2c34' }); }); };
  const windows = (y: number, ...who: (() => void)[]): void => who.forEach((w, i) => { const deg = DOOR.deg + 240 + i * 120; k.group({ at: at(deg, y + i * 2 - 2, r - 0.5), rot: deg + 180 }, () => { k.deco(() => { k.cyl(3.5, 0.2, { mat: 'nightlight', at: [0, 3, 0], rot: [90, 0, 0], sides: 20 }); k.torus(3.6, 0.5, { mat: 'fossil', at: [0, 3, 0.2], rot: [90, 0, 0], seg: 20, sides: 6 }); k.box(6, 0.5, 2.6, { mat: 'beamwood', at: [0, -0.5, 1.3] }); }); k.group({ at: [0, 0, 1.3] }, w); }); });
  plate(-93, '-4', 'LAVA', 'barbecue, no swimming', '#d8431f'); plate(-74, '-3', 'CATNIP', 'mind your head. please.', '#1f9a5a'); plate(-54, '-2', 'ANTS', '40 001 residents', '#c98a1f'); plate(-34, '-1', 'OLD CAT', 'still asleep', '#7a5a8a'); plate(-14, '0', 'LAWN', 'dog: see above', '#4f9a3f');
  windows(-83, () => mole(k, { at: [0, 0, 0], arm: 'up', vest: '#ff7a3c', scale: 1.15 }), () => crystals(k, { at: [0, 0, 0], n: 7, scale: 1.1 }), () => mole(k, { at: [0, 0, 0], arm: 'out', vest: '#8fce58', scale: 1.15 }));
  windows(-64, () => ant(k, { at: [0, 0, 0], rot: 60, load: 'egg', scale: 1.5 }), () => ant(k, { at: [0, 0, 0], rot: -60, load: 'case', scale: 1.5 }), () => ant(k, { at: [0, 0, 0], rot: 20, load: 'leaf', scale: 1.5 }));
  windows(-44, ...[50, -20, 90].map((rot) => () => bone(k, { at: [0, 2.6, 0], rot: [0, 0, rot], l: 5 })));
  windows(-24, () => mole(k, { at: [0, 0, 0], arm: 'out', specs: true, hat: null, vest: '#ff9a7a', scale: 1.05 }), () => slipper(k, { at: [0, 0.2, 0], rot: 30, scale: 1.8, tint: '#ff8fba', pom: '#fffaf0' }), () => mole(k, { at: [0, 0, 0], arm: 'up', hat: null, vest: '#8fce58', scale: 0.9 }));
}

/** Whoever steps on the bottom of it leaves by the top: over the lawn, down onto the last road home. */
export const FLIGHT: V3[] = [[SHAFT.x, -112, SHAFT.z], [SHAFT.x, -60, SHAFT.z], [SHAFT.x, -8, SHAFT.z], [SHAFT.x + 0.5, 14, SHAFT.z], [SHAFT.x + 6, 24, SHAFT.z], [SHAFT.x + 15, 18, SHAFT.z], [SHAFT.x + 22, 9, SHAFT.z - 0.4]];
export function geyser(k: TrackKit): void { k.cyl(SHAFT.r + 1, 1, { mat: 'crust', at: [SHAFT.x, SHAFT.foot - 1.1, SHAFT.z], sides: 36 }); k.zone('cannon', [SHAFT.x, SHAFT.foot + 8, SHAFT.z], [16, 18, 16], { path: FLIGHT, power: 2.8 }); }
