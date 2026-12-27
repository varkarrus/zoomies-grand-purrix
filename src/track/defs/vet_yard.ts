// Silent Pill, part 4: the car park. Fog, two parked vans, the carrier one starts from, a drain with a balloon, and the front of the practice.
import type { Hex, V3 } from '../../core/types.ts';
import * as S from '../props/street.ts';
import * as N from '../props/nature.ts';
import type { TrackKit } from '../kit.ts';
import { BOTTLE, DARK, INK, lamp, matte, metal, MINT, PALE, RED, STEEL_, vec } from './vet_look.ts';
import { band, bulb, plate, scrawl, studs } from './vet_parts.ts';
import { DOWN, LINE, WAITING, YARD } from './vet_plan.ts';

/** The carrier: it stands over the line, its door open, and it is much larger than one remembered. */
const CARRIER = { x0: LINE[0] - 1, x1: LINE[0] + 41, half: 12.6, h: 18 } as const;

/** `free`: no cat's eyes near these points. */
export function ground(k: TrackKit, o: { free?: V3[] } = {}): void {
  const y = -0.14, t = 2, slab = (x0: number, x1: number, z0: number, z1: number): void => { k.box(x1 - x0, t, z1 - z0, { mat: 'tarmac', at: [(x0 + x1) / 2, y - t, (z0 + z1) / 2] }); };
  slab(-190, 96, 118, 262); slab(96, 230, 214, 262); slab(143, 230, 160, 214); // the hole between them is the ramp to the cellar
  const i = YARD.marks.get('door')!; band(k, YARD, 'wet', 0, i); k.road([{ p: [94.9, 0, 172], w: 9 }, { p: [LINE[0], 0, 172], w: 9 }], { mat: 'wet', thick: 0.12, straight: true, step: 6 });
  studs(k, YARD, { every: 10, from: 0.02, to: 0.355, lift: -0.1, free: o.free });
  k.deco(() => { for (let n = 0; n < 9; n++) for (const z of [194, 146]) { if (z === 146 && n < 5) continue; const x = 86 - n * 22; k.box(0.9, 0.05, 26, { ...matte('#d8dfda'), at: [x, y, z + (z > 172 ? 8 : -6)], rot: 0 }); } });
  // the edge of the world is a hedge, and nobody has ever been behind it
  for (const [x0, z0, x1, z1] of [[-190, 214, 230, 214], [-132, 117, -132, 214]]) k.blocker(Math.max(4, x1 - x0), 60, Math.max(4, z1 - z0), { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2 + (z0 === z1 ? 14 : 0)] });
}

export function carrier(k: TrackKit): void {
  const { x0, x1, half: H, h } = CARRIER, L = x1 - x0, m = (x0 + x1) / 2, shellTint = '#d95f52', tray = '#d9d3c2';
  k.matLike('plastic', 'gloss', { surf: 'slick', glsl: `emissive += albedo*mix(${vec('#38403c')}, ${vec('#4a1c12')}, uWear.x);` });
  for (const s of [-1, 1]) {
    k.box(L, 6.6, 1.4, { mat: 'plastic', tint: tray, at: [m, -0.1, LINE[2] + s * (H + 0.7)], round: 0.4 }); k.box(L + 1.6, 1.3, 2.6, { mat: 'plastic', tint: tray, at: [m, 6.4, LINE[2] + s * (H + 0.8)], round: 0.5 });
    for (let i = 0; i <= 12; i++) k.box(1.1, 3.6, 1, { mat: 'plastic', tint: shellTint, at: [x0 + 1 + (i * (L - 2)) / 12, 7.4, LINE[2] + s * (H + 0.5)] }); // the slots one looks out of
    for (let i = 0; i < 3; i++) k.box(2.2, 3.4, 0.8, { ...metal('#cfd6d2', [x0 + 7 + i * 14, 5.2, LINE[2] + s * (H + 2.2)]), solid: false, round: 0.3 }); // clasps
  }
  // the lid: a round tunnel
  const lid = (r: number): [number, number][] => Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12), c = Math.cos(a), s = Math.sin(a), p = (v: number): number => Math.sign(v) * Math.abs(v) ** 0.62; return [-p(c) * (H + r), 10.8 + p(s) * (h - 10.8 + r)]; });
  k.sweep([{ p: [x1, 0, LINE[2]] }, { p: [x0, 0, LINE[2]] }], [...lid(1.4)], { mat: 'plastic', tint: shellTint, straight: true, step: 7 }); k.sweep([{ p: [x1, 0, LINE[2]] }, { p: [x0, 0, LINE[2]] }], [...lid(0)].reverse(), { mat: 'plastic', tint: '#a84a44', straight: true, step: 7 });
  for (let i = 0; i < 4; i++) k.sweep([{ p: [x0 + 4 + i * 11.2, 0, LINE[2]] }, { p: [x0 + 1.6 + i * 11.2, 0, LINE[2]] }], lid(2.1), { mat: 'plastic', tint: '#c24f45', straight: true, step: 3, solid: false });
  k.tube([[m - 9, h + 1, LINE[2]], [m - 8, h + 4.6, LINE[2]], [m + 8, h + 4.6, LINE[2]], [m + 9, h + 1, LINE[2]]], 0.9, { mat: 'plastic', tint: tray, sides: 9, solid: false });
  // its back: somebody has been in a hurry before. The hole has ears
  const out: [number, number][] = [[-H - 1.4, 0], [H + 1.4, 0], [H + 1.4, 10.8], ...lid(1.4).reverse().slice(1, -1).reverse().map(([a, b]): [number, number] => [-a, b]), [-H - 1.4, 10.8]];
  const ear = (s: number): [number, number][] => (s < 0 ? [[-9.4, 9.6], [-8.6, 15.2], [-4.6, 12.6]] : [[4.6, 12.6], [8.6, 15.2], [9.4, 9.6]]), hole: [number, number][] = [[-10.8, -0.05], [-11.2, 4], ...ear(-1), ...ear(1), [11.2, 4], [10.8, -0.05]];
  k.extrude(out.map(([a, b]) => [a, Math.max(b, -0.1)]), 1.2, { mat: 'plastic', tint: '#c24f45', at: [x1 + 0.6, 0, LINE[2]], rot: 90, holes: [hole.map(([a, b]): [number, number] => [a, Math.max(0.02, b)])] });
  // the door, wide open, and its rim
  for (const s of [-1, 1]) k.box(1.6, h - 1, 1.5, { mat: 'plastic', tint: tray, at: [x0 - 0.4, 0, LINE[2] + s * (H + 0.2)], round: 0.4 }); k.box(1.6, 2, 2 * H + 2, { mat: 'plastic', tint: tray, at: [x0 - 0.4, h - 1.6, LINE[2]], round: 0.4 });
  k.group({ at: [x0 - 1.4, 0.4, LINE[2] - H - 0.6], rot: -62 }, () => k.deco(() => { const W = 2 * H - 3, T = h - 3, bar = (a: V3, b: V3, r = 0.24): void => { k.tube([a, b], r, { ...metal('#dfe6e4'), sides: 6, straight: true, step: 40 }); }; for (const y of [0, T]) bar([0, y, 0], [0, y, -W], 0.5); for (const z of [0, -W]) bar([0, 0, z], [0, T, z], 0.5); for (let i = 1; i < 12; i++) bar([0, 0, (-W * i) / 12], [0, T, (-W * i) / 12]); for (let i = 1; i < 8; i++) bar([0, (T * i) / 8, 0], [0, (T * i) / 8, -W]); }));
  k.blocker(1, h, 2 * H - 3, { at: [x0 - 1.4 - 0.47 * (H - 1.5) * 1.88, 0, LINE[2] - H - 0.6 - 0.88 * (H - 1.5) + 0.2], rot: 28 - 0 });
  plate(k, 'I DON’T WANT TO GO', [x0 - 1.32, h - 0.6, LINE[2]], -90, [15, 1.7], { fg: INK, bg: '#f2e6c0', font: 'hand' });
  plate(k, 'JUST A CAR RIDE', [m, 3.2, LINE[2] - H - 0.12 + 0.2], 0, [14, 2.4], { fg: RED, bg: '#f4ecd6', font: 'hand' }); plate(k, 'THIS WAY UP', [m + 10, 3, LINE[2] + H + 1.5], 0, [9, 2.2], { fg: BOTTLE });
  k.light([m, 14, LINE[2]], '#fff0c8', { radius: 26, intensity: 0.9 }); bulb(k, [m, h - 0.6, LINE[2]], '#fff3d0', 0.8);
}

/** The south side of the practice, as far as the fog lets one see it. */
export function front(k: TrackKit, o: { hole?: { x: number; w: number; h: number }; bye?: string } = {}): void {
  const z = WAITING.z1 + 2.1, tint = '#a9b6b2';
  k.matLike('render', 'paint', { tex: 'plaster', color: '#ffffff', color3: '#cfd8d2', scale: 16, surf: 'slick', foot: 'stone' });
  k.wall([-132, z + 0.9], [54, z + 0.9], { mat: 'render', tint, h: 40, t: 1.8, y: -1, openings: [{ at: 132 - 78, w: 20, h: 17, frame: 'frame', frameW: 1.2 }, { at: 34, w: 14, h: 12, y: 12, frame: 'frame', frameW: 1.1 }, { at: 90, w: 20, h: 13, y: 12, frame: 'frame', frameW: 1.1 }, o.hole ? { at: 132 + o.hole.x, w: o.hole.w, h: o.hole.h + 1 } : { at: 126, w: 20, h: 13, y: 12, frame: 'frame', frameW: 1.1 }] });
  for (const [x, w] of [[-98, 14], [-42, 20], [-6, 20]]) { if (o.hole && x === -6) continue; k.box(w, 13, 0.4, { mat: 'glass', at: [x, 11, z + 0.8] }); k.box(w - 1, 12, 0.3, { ...lamp('#8fae8a', [x, 11.4, z - 0.02]), solid: false }); }
  k.wall([54, z + 0.9], [176, z + 0.9], { mat: 'render', tint: '#97a5a6', h: 62, t: 1.8, y: -1, openings: [{ at: 56, w: 28, h: 27 }] }); k.wall([-131, 116], [-131, 18], { mat: 'render', tint, h: 40, t: 1.8, y: -1 });
  k.wall([92, 160], [216, 160], { mat: 'render', tint: '#8f9c9a', h: 29, t: 1.8, y: -1 }); k.wall([92, 119], [92, 160], { mat: 'render', tint: '#8f9c9a', h: 29, t: 1.8, y: -1 }); k.box(126, 1.6, 43, { mat: 'render', tint: '#7f8c8a', at: [154, 28, 139.4] }); // the laundry: the chute runs down inside it
  k.deco(() => {
    k.box(190, 2.4, 5, { ...matte('#6f7f7e', [-38, 38.4, z + 1]) }); k.box(126, 2.4, 5, { ...matte('#5f6e70', [115, 60, z + 1]) });
    // the cross on the corner, and what is left of the name below it
    k.group({ at: [-44, 46, z + 2] }, () => { k.box(1.6, 17, 1.6, matte(DARK, [0, -8, 0])); for (const [w, h] of [[7, 21], [21, 7]]) { k.box(w, h, 2.2, { ...matte('#2f5f55', [0, 9.5 + (21 - h) / 2 - 1.5, 0]) }); k.box(w - 1.6, h - 1.6, 2.5, { ...lamp(h > w ? '#7dffc0' : '#7dffbf', [0, 9.5 + (21 - h) / 2 - 0.7, 0]), id: 0.4 }); } });
    k.box(31, 1, 9, { ...matte(BOTTLE, [-78, 19.4, z + 5]) }); for (const s of [-1, 1]) k.cyl(0.6, 19.4, { ...metal(STEEL_, [-78 + s * 14, 0, z + 8.4]), sides: 8 });
    k.box(23, 0.06, 10, { ...matte('#3f5a52', [-78, 0.02, z + 5]), solid: false }); k.sign({ at: [-78, 0.12, z + 5], rot: [-90, 0, o.bye ? 180 : 0], size: [20, 6.4], text: o.bye ?? 'OH. IT IS YOU.', fg: '#cfe0c4', font: 'hand' });
  });
  plate(k, 'WE LOVE ANIMALS\n(they are locked in)', [-42, 27.6, z + 1.95], 0, [22, 5.4], { fg: BOTTLE, bg: PALE });
  k.sign({ at: [-78, 24.6, z + 9.3], size: [29, 7.4], text: 'V E T', fg: '#ff5a50', font: 'display', glow: 1.5, bg: '#1d2a2c' }); scrawl(k, 'open. always.', [-78, 18, z + 1.92], 0, [12, 2], BOTTLE);
  plate(k, 'PLEASE WIPE\nALL FOUR', [-62, 8, z + 1.95], 0, [8, 4.4], { fg: INK, bg: MINT }); k.light([-78, 15, z + 10], '#ff8a78', { radius: 32, intensity: 1.1 }); k.light([-44, 54, z + 12], '#8fffd0', { radius: 46, intensity: 1.2 });
}

/** Things in the fog. */
export function lot(k: TrackKit): void {
  S.van(k, [2, -0.14, 200], { rot: 176, scale: 0.92, color: '#7a8a8e', color2: '#c8cfc8', topper: 'none', text: 'TAXI FOR\nONE (1) CAT' }); S.van(k, [96, -0.14, 236], { rot: 183, scale: 0.92, color: '#8f6a64', color2: '#d8cfc0', topper: 'luggage' });
  k.deco(() => { for (const x of [-4.4, 8.6]) { k.ball(1.3, { ...lamp('#fff6d0', [x, 5.2, 177.6]), seg: 10 }); } });
  for (const [x, z, s] of [[-116, 196, 1.15], [-122, 146, 0.95], [-60, 208, 1.0], [60, 212, 0.9], [-24, 212, 1.1]]) N.spookyTree(k, [x, -0.14, z], { scale: s, rot: 180 + x, eyes: x === -116, tint: '#6f7a80' });
  // a line of birds on the wire. Nobody has ever seen them arrive
  k.deco(() => { for (const x of [-34, 30]) { k.cyl(0.9, 40, { ...matte('#4a5054', [x, 0, 190]), sides: 7 }); k.box(9, 0.8, 0.8, matte('#4a5054', [x, 36, 190], { rot: 90 })); } for (const dz of [-3.6, 3.6]) k.tube([[-110, 37, 190 + dz], [-72, 34.4, 190 + dz], [-34, 37, 190 + dz], [-2, 34, 190 + dz], [30, 37, 190 + dz], [100, 33, 190 + dz]], 0.14, { ...matte('#2f3438'), sides: 4, step: 6 }); });
  k.prop('crow', () => k.deco(() => { const c = matte('#2a2c38'); k.ball(1, { ...c, scale: [0.75, 1.05, 0.8], at: [0, 0.2, 0], seg: 8 }); k.ball(0.58, { ...c, at: [0, 1.45, 0.25], seg: 8 }); k.cone(0.24, 0.8, { ...matte('#c98a3a', [0, 1.4, 0.7]), rot: [90, 0, 0], sides: 4 }); k.cone(0.42, 1.8, { ...c, at: [0, 0.1, -0.4], rot: [-112, 0, 0], sides: 4 }); for (const s of [-1, 1]) k.ball(0.12, { ...lamp('#fff6d0', [s * 0.26, 1.6, 0.72]), seg: 5 }); }), { shadow: false }); const wire = (x: number): number => { const f = x < -34 ? (x + 72) / 38 : (x + 2) / 32; return 34.2 + 2.8 * f * f; }; for (let i = 0; i < 26; i++) { const x = -66 + i * 3.45 + k.rng.range(-0.8, 0.8); if (Math.abs(x + 34) < 2) continue; k.place('crow', { at: [x, wire(x) + 0.75, 186.4 + (i % 2) * 7.2], rot: 180 - (x - 10) * 0.35 }); }
  // the storm drain on the outside of the bend. A paw holds the string; what it says is quite friendly
  k.deco(() => { k.group({ at: [-91.5, -0.1, 178], rot: 122 }, () => { k.box(17, 3.4, 5, { ...matte('#aeb8b6', [0, 0, -2.6]), round: 0.5 }); k.box(11, 2.2, 0.5, matte('#0d0c14', [0, 0.35, 0.02])); for (const s of [-1, 1]) k.ball(0.42, { ...lamp('#ffd84a', [s * 1.15 - 1.4, 1.55, 0.3]), seg: 8 }); k.group({ at: [2.2, 0.7, 0.3], rot: [-38, 14, 0] }, () => { k.cyl(0.62, 3.4, { ...matte('#f7f2ea', [0, 0, 0]), r2: 0.7, sides: 9, rot: [62, 0, 0] }); k.ball(0.95, { ...matte('#ffffff', [0, 1.6, 3.2]), seg: 10, squash: 0.85 }); }); }); });
  plate(k, 'FREE BALLOON\n(we all want one)', [-101, 5.4, 189.5], 122, [10, 3.8], { fg: RED, bg: '#f4ecd6', font: 'hand' }); k.deco(() => k.cyl(0.4, 4, { ...matte('#6a5a4a', [-101.4, 0, 189.8]), sides: 6 }));
  // the way down to the cellar: concrete, a rail of lamps on either side
  band(k, DOWN, 'slab', DOWN.marks.get('ramp')!, DOWN.pts.length - 1, { thick: 1.6 });
  const wall = DOWN.pts.slice(DOWN.marks.get('ramp')!).map((q) => ({ p: q.p, w: q.w })); for (const s of [-1, 1]) k.sweep(wall, (f) => { const u = s * (f.w + 0.1), t = Math.max(0.5, 1.1 - f.pos.y); const r: [number, number][] = [[u, -1.6], [u, t], [u + s * 1.4, t], [u + s * 1.4, -1.6]]; return s > 0 ? r : r.reverse(); }, { mat: 'slabwall', smooth: false, step: 3 });
  const from = 0.585; for (const s of [-1, 1]) for (const [i, { at: [x, y, z], yaw }] of DOWN.beside(k, s * 8.1, 9, from, 0.93).entries()) k.group({ at: [x, y + Math.min(5.4, 0.9 - y * 0.42), z], rot: yaw - s * 90 }, () => k.deco(() => { k.box(2.8, 1.8, 0.5, { ...metal('#7a6a66', [0, -0.9, 0]) }); k.ball(0.8, { ...lamp((i + (s > 0 ? 1 : 0)) % 2 ? '#ff5a3a' : '#ffc27a', [0, 0, 0.5]), scale: [1.35, 0.8, 0.7], seg: 10 }); k.box(0.22, 1.7, 0.4, { ...metal('#5a4a48', [0, -0.85, 1]) }); }));
  const say = (f: number, d: number, up: number, text: string, size: [number, number], fg: Hex): void => { const { at: [x, y, z], yaw } = DOWN.beside(k, d, 1000, f, f + 1e-4)[0]; scrawl(k, text, [x, y + up, z], yaw - Math.sign(d) * 90, size, fg, 'brush'); }; // straight letters on a round wall: a little in front of it
  say(0.64, 7.5, 9.2, 'DON’T LOOK BACK\n(there is a queue)', [12, 4.6], '#ffcf9a'); say(0.705, -7.5, 7.4, 'daylight: 1 per cat', [11, 2.6], '#ffb46a'); say(0.755, 7.4, 6, 'nearly nearly nearly', [11, 2], '#ffcf9a'); k.light([143, -4, 193], '#ff8a4a', { radius: 24, intensity: 1.3 });
  plate(k, 'STAFF ONLY\n(cats are staff)', [118, 5.4, 200.4], 200, [11, 4], { fg: RED, bg: PALE }); k.deco(() => { for (const s of [-1, 1]) k.cyl(0.25, 5.4, { ...matte('#6a5a4a', [118 + s * 3.6, 0, 200.2 - s * 1.3]), sides: 5 }); });
}
