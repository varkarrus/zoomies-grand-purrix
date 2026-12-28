// RETURN TICKET, part 4: Lost Property. The bridge over the express has given in to its gap, so everybody is handed in at the counter, sorted, and handed out again at the hatch.
import type { Hex, V3 } from '../../core/types.ts';
import * as SP from '../props/street.ts';
import { BED, DECK } from './subway_line.ts';
import { deck, KJ, RX } from './subway_far.ts';
import { heapY } from './subway_life.ts';
import { block, BLUE, lane, NAVY, P, RED, YELLOW } from './subway_places.ts';
import type { BackKit } from './subway_back_kit.ts';

const Z = KJ.z1, R = 22, ZB = Z - R, XA = 43, XB = 3, Y1 = 21, Y2 = 24, CX = XB - R;
const bow = (cx: number, from: number, to: number, n: number, y: (f: number) => number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, a = ((from + (to - from) * f) * Math.PI) / 180; return [cx + Math.cos(a) * R, y(f), Z - Math.sin(a) * R]; });
/** Height of the belt over the tunnels. */
const beltY = (x: number): number => DECK + ((XA - x) / (XA - XB)) * (Y1 - DECK);
/** The first bend, the belt, the second bend, the slide out of the hatch. */
export const LOST = { in: bow(XA, 0, 90, 5, () => DECK), belt: [30, 16.5].map((x): V3 => [x, beltY(x), ZB]), out: bow(XB, 90, 180, 5, (f) => Y1 + (Y2 - Y1) * f), slide: [[CX, Y2, Z], [CX, 14.1, Z + 34]] as V3[] };
/** SMALL PARCELS: off to the right, round the back of the shelves, and down to the rats. Below lies everything that nobody ever fetched, in one big heap: that is the slide. */
export const CHUTE: V3[] = [[65.6, 13.92, -471], [65.65, 13.9, -482], [68.7, 13.8, -489.3], [76, 13.6, -492.35], [83.3, 13.4, -489.3], [86.35, 13, -482], [86.3, 12.8, -469.2]];
export const YARD: V3[] = [[86, -465], [83.6, -455], [79.4, -445], [76.6, -435], [75.8, -426], [71.4, -416], [62, -411.4], [48, -410.8]].map(([x, z]): V3 => [x, heapY(x, z), z]);
/** ROOF PARCELS: out over the mouth of the tunnel and onto the last train but one. */
export const LEDGE: V3[] = [[28.6, 16.4, -491.4], [19.6, 17.8, -487.4], [12, 18.6, -481.4], [7.4, 18.9, -475], [5.7, 18.9, -468.6]];

export function lost(k: BackKit): void {
  const S = { mat: 'metro', surf: 'slick' as const }, T = 44, z0 = Z - 1.5, G = { mat: 'ghost', tint: '#c9b8d8' as Hex, surf: 'slick' as const };
  // the wall under the clock, with everything that goes in and out of it: hatch, tunnels, parcels
  const w = (x0: number, x1: number, y0: number, y1: number) => block(k, x0, x1, y0, y1, z0, Z, S);
  w(-38, -28.4, BED, T); w(-28.4, -9.6, BED, Y2 - 0.3); w(-28.4, -9.6, 36, T); w(-9.6, -1, BED, T); w(-1, 0, 13, T); w(11.2, 29.7, 13, 18.4); w(0, 11.2, 29, T); w(11.2, 31.2, 18.4, T); w(29.7, 31.2, BED, 18.4); w(31.2, 55.4, BED, T); w(55.4, 74.6, BED, DECK - 0.8); w(55.4, 74.6, 29, T); w(74.6, 81.4, BED, T); w(81.4, RX + 26, BED, 12); w(81.4, RX + 26, 22, T);
  // over the tracks: the deck runs on, straight at the counter. Where the bridge went off to the left there is a barrier, and beyond it the gap
  deck(k, [[RX, DECK, -400], [RX, DECK, -430], [RX, DECK, Z]], false);
  for (const s of [-1, 1]) { k.box(0.3, 6, 68, { mat: 'glass', surf: 'slick', at: [RX + s * 9.4, DECK, -435.8] }); k.box(0.8, 0.4, 68, { mat: 'steel', tint: '#dfe5ee', at: [RX + s * 9.4, DECK + 6, -435.8], solid: false }); if (s < 0) k.box(0.6, 1, 68, { mat: 'paint', tint: YELLOW, at: [RX + s * 9.4, DECK, -435.8], solid: false }); }
  deck(k, ([[KJ.rx, KJ.ramp1 - 4], [-12, -439], [2, -444.6], [9, KJ.zb]] as const).map(([x, z]): V3 => [x, DECK - 0.07, z]), false); k.box(0.5, 9, 18, { ...P(NAVY), at: [-3.5, DECK, -443], rot: -14, surf: 'slick' });
  k.deco(() => { for (const x of [-14, 0]) k.cyl(1.2, DECK - BED - 1, { mat: 'metro', at: [x, BED, -442], sides: 14 }); for (const z of [-428, -454]) for (const s of [-1, 1]) k.cyl(1.1, DECK - BED - 1, { mat: 'metro', at: [RX + s * 7, BED, z], sides: 14 }); });
  // the sorting hall
  const X0 = -44, X1 = RX + 26, B = -522; block(k, X0, X1, 12, 13, B, z0, { mat: 'boards' });
  block(k, X0, X1, 44, 45, B, z0, { mat: 'ghost', tint: '#8f86b0' }); block(k, X0, X1, 13, 44, B - 1, B, G); block(k, X0 - 1, X0, 13, 44, B, z0, G); block(k, X1, X1 + 1, 13, 44, B, z0, G);
  // the road: linoleum, a belt that runs our way, linoleum, a slide
  const w0 = 8, road = (pts: V3[]) => k.road(pts.map((p) => ({ p, w: w0 })), { mat: 'floor', side: 'plasterSolid', thick: 0.9, step: 2.5 });
  road([[RX, DECK, Z + 0.4], ...LOST.in]); road([...LOST.out, [CX, Y2, Z + 0.3]]); lane(k, [[RX, DECK, -409], [RX, DECK, -430], [RX, DECK, -455], ...LOST.in], 7, { id: 3 }); lane(k, LOST.out, 7, { id: 3 });
  k.mat('belt', { color: '#5a4a72', spec: 0.2, foot: 'cloth', glsl: 'float d = abs(uv.x), q = fract((uv.y - time*9.)/5. + d*.1), c = fract((uv.y - time*9.)/1.25); albedo *= .86 + .2*smoothstep(0., .15, c); albedo = mix(albedo, vec3(1.,.66,.16), step(q, .2)*step(d, 6.6)); albedo = mix(albedo, vec3(.95,.9,.8), step(7.4, d)); emissive += albedo*.12;' });
  k.road([[XA, DECK, ZB], ...LOST.belt, [XB, Y1, ZB]].map((p) => ({ p: p as V3, w: w0 })), { mat: 'belt', side: 'rust', thick: 0.9, step: 2.5, straight: true, surf: { type: 'road', push: [-9, 1.55, 0], foot: 'cloth' } });
  k.road(LOST.slide.map((p) => ({ p, w: w0 })), { mat: 'boards', side: 'wood', thick: 0.6, straight: true, step: 4, surf: 'ramp' }); k.mat('slide', { color: '#e2503f', spec: 0.5, glsl: 'float d = abs(uv.x), c = fract(uv.y/6. + d*.12); albedo = mix(albedo, vec3(1.,.93,.78), step(c, .2)*step(d, 4.4)); albedo *= 1. - .18*smoothstep(.06, .02, abs(fract(uv.x/3.2) - .5));' }); lane(k, LOST.slide, 6.4, { mat: 'slide', color: YELLOW, straight: true });
  for (const s of [-1, 1]) k.sweep(LOST.slide.map((p) => ({ p })), [[s * 8.6 - 0.45, -0.6], [s * 8.6 - 0.45, 1.6], [s * 8.6 + 0.45, 1.6], [s * 8.6 + 0.45, -0.6]], { mat: 'paint', tint: YELLOW, straight: true, smooth: false, surf: 'slick', caps: true });
  k.wedge(17.2, 9.2, 33, { mat: 'boards', at: [CX, 13.9, Z + 17], rot: 180 }); // the slide is solid down to the deck: nobody wanders in under it
  block(k, -28.6, -9.4, 0, 13.5, -447, -433.8, { mat: 'metro' }); block(k, -28.6, -9.4, 13.4, DECK - 0.01, -437, -434, { mat: 'floor' });
  // shelves along the road, so that nothing gets lost twice. They have two gaps: one on the right for small parcels, one on the left for those that travel on the roof
  const all = [[RX, DECK, Z] as V3, ...LOST.in, ...LOST.belt, [XB, Y1, ZB] as V3, ...LOST.out.slice(1)], F = k.curve(all.map((p) => ({ p })), { step: 1.5 }), at = (i: number): V3 => F.frames[i].pos.toArray() as V3, H = 8.6, D = 1.2;
  const rack = (s: number, pts: V3[]) => { const x = (d: number) => s * (w0 + 0.5 + d), prof = (a: number, b: number, y0: number, y1: number): [number, number][] => { const l = Math.min(x(a), x(b)), r = Math.max(x(a), x(b)); return [[l, y0], [l, y1], [r, y1], [r, y0], [l, y0]]; }, q = pts.map((p) => ({ p })), o = { step: 2.5, smooth: false } as const;
    k.sweep(q, prof(0, D + 1.4, -1.2, H + 3), { ...o, mat: '', only: 'collision', surf: 'slick', caps: true /* or one runs in at its end and all the way round inside */ }); k.deco(() => { k.sweep(q, prof(D, D + 0.3, -1.2, H), { ...o, mat: 'wood' }); for (const y of [0, 2.8, 5.6, H]) k.sweep(q, prof(0, D + 0.2, y - 0.28, y), { ...o, mat: 'wood' }); k.sweep(q, prof(-0.1, 0.06, 0.02, 0.5), { ...o, mat: 'paint', tint: YELLOW }); }); };
  const span = (from: (p: V3) => boolean, to: (p: V3) => boolean): V3[] => { const a = F.frames.findIndex((_, i) => from(at(i))), e = F.frames.findIndex((_, i) => i > a && to(at(i))), b = e < 0 ? F.frames.length - 1 : e; const out: V3[] = []; for (let i = a; i < b; i += 2) out.push(at(i)); out.push(at(b)); return out; };
  rack(1, span((p) => p[2] < -486.2, () => false)); const left = [span((p) => p[2] < z0 - 0.4, (p) => p[0] < 33), span((p) => p[0] < 7, () => false)]; for (const l of left) rack(-1, l);
  // what is on them
  const col: Hex[] = [RED, BLUE, YELLOW, '#3f9e5f', '#8a4a9e', '#f08a4a']; let n = 0;
  for (let i = 3; i < F.frames.length - 2; i += 3) for (const s of [-1, 1]) { const p = at(i); if (s < 0 ? p[0] < 34 && p[0] > 0.5 : p[0] > 40 && p[2] > -487.6) continue; /* no shelf, nothing on it */ const f = F.frames[i], r: V3 = [-f.tan.z, 0, f.tan.x], l = Math.hypot(r[0], r[2]), o = s * (w0 + 1.15), yaw = (Math.atan2(-s * r[0], -s * r[2]) * 180) / Math.PI;
    for (const y of [0, 2.8, 5.6]) { n++; const q: V3 = [p[0] + (r[0] / l) * o, p[1] + y, p[2] + (r[2] / l) * o], kind = (n * 7) % 11; if (kind < 5) k.place('glove', { at: [q[0], q[1] + 0.9, q[2]], rot: yaw, tint: col[n % 6], solid: false }); else if (kind < 9) k.deco(() => k.box(1.6 + (n % 3) * 0.4, 1.2 + (n % 4) * 0.3, 1, { mat: 'wood', tint: ['#ffd9a8', '#e8b98a', '#c9d6ff'][n % 3] as Hex, at: q, rot: yaw })); } }
  // the ways through the gaps
  const side = (pts: V3[], wd: number, h: number) => { for (const s of [-1, 1]) k.sweep(pts.map((p) => ({ p })), [[s * (wd + 0.2) - 0.2, -0.5], [s * (wd + 0.2) - 0.2, h], [s * (wd + 0.2) + 0.2, h], [s * (wd + 0.2) + 0.2, -0.5]], { mat: 'wood', smooth: false, surf: 'slick', step: 2 }), k.sweep(pts.map((p) => ({ p })), [[s * (wd + 0.2) - 0.34, h - 0.5], [s * (wd + 0.2) - 0.34, h + 0.1], [s * (wd + 0.2) + 0.34, h + 0.1], [s * (wd + 0.2) + 0.34, h - 0.5]], { mat: 'paint', tint: YELLOW, smooth: false, solid: false, step: 2 }); };
  k.road(CHUTE.map((p) => ({ p, w: 4 })), { mat: 'boards', side: 'wood', thick: 0.4, step: 2 });
  // its walls begin where the shelves end, and a fence closes the corner between it and the road: nobody gets in behind it
  side([...[222, 245, 270, 295, 320, 342].map((d): V3 => { const a = (d * Math.PI) / 180; return [76 + 10.35 * Math.cos(a), 13.8 - (d - 222) * 0.0055, -482 + 10.35 * Math.sin(a)]; }), ...CHUTE.slice(5)], 4, 4.4); k.wall([73.8, z0], [71.5, -486.2], { mat: 'wood', y: 12.9, h: 5.3, t: 0.4, surf: 'slick' });
  k.road(LEDGE.map((p) => ({ p, w: 4.4 })), { mat: 'boards', side: 'wood', thick: 0.4, step: 2 }); side(LEDGE.slice(2), 4.4, 2.6);
  block(k, 59.5, 67.5, 12.9, 13.76, -496, -487, { mat: 'boards' }); k.wall([66, -491.1], [60.2, -496.3], { mat: 'wood', y: 12.9, h: 9.8, t: 0.8, surf: 'slick' }); // the post between the shelves and the chute
  const under: [number, number][] = [[31.4, -472.4], [31.4, -485.5], [3, -485.5], [-6.9, -481], [-11, -472.4]]; for (let i = 1; i < under.length; i++) k.wall(under[i - 1], under[i], { mat: 'boards', y: 12.9, h: 4, t: 0.4, surf: 'slick' }); // whoever drops off the ledge walks out under it, and not in under the belt
  // words
  k.plate([RX, DECK + 12.6, Z + 0.4], 0, 18, 3.4, 'LOST PROPERTY', BLUE); k.plate([RX - 5, DECK + 12.4, -500], 0, 16, 3.4, 'ANYTHING TO DECLAW?', RED); k.own({ at: [RX - 16, DECK + 12.4, -499.6], size: [5, 4.4], icon: 'arrowL', fg: YELLOW, glow: 0.7 });
  k.plate([74, DECK + 7.4, -480.5], -30, 8.4, 2.4, 'SMALL PARCELS', '#3f9e5f'); k.plate([20, 27.4, -484.2], 90, 7.4, 2.4, 'ROOF PARCELS', '#8a4a9e');
  k.own({ at: [CX, 34.6, Z + 0.3], size: [18, 2.4], text: 'HANDED OUT AGAIN', font: 'display', fg: '#fff8e6' });
  k.deco(() => { block(k, CX - 9.6, CX + 9.6, 32.9, 36.1, Z, Z + 0.2, P(BLUE)); for (const s of [-1, 1]) block(k, CX + s * 9.6 - 0.5, CX + s * 9.6 + 0.5, Y2 - 0.3, 33, Z, Z + 0.4, { mat: 'gloss', tint: YELLOW }); for (const x of [-34, 24]) SP.suitcase(k, [x, 13, -514], { scale: 0.9, n: 4, rot: 20, solid: false }); });
  k.plate([-5.4, DECK + 8, -441], 218, 15, 3.4, 'THE GAP HAS GROWN', YELLOW, NAVY);
  for (const [x, z, y] of [[RX, -480, 34], [44, -494, 34], [10, -494, 38], [CX, -482, 40]] as const) k.light([x, y, z], '#ffd08a', { intensity: 1.4, radius: 40 });
}

/** Whoever ends up in the mouth of the tunnel is a parcel too. */
export const SORTED = { path: [[12, 6, -487], [16, 12, -503], [27, 25, -506], [35, 25, -500], [33, 16.4, -492]] as V3[], power: 1.7 };
export function sorted(k: BackKit): void { k.zone('cannon', [14.4, 4, -479], [30, 18, 8], { path: SORTED.path, power: SORTED.power }); k.deco(() => k.torus(3.4, 0.6, { mat: 'hazard', at: [19, 13.1, -504.4], seg: 24, sides: 6 })); }
