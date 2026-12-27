// Behind the Scenes, the ground: the front's streets the other way round, the missing piece of the bridge on its cables, what is left of the spiral, Broadcasting House, and the way through the studio.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, BAY, HOLE, HOUSE, POST, type Pt, SEA, STADIUM } from './kaiju_plan.ts';
import { bay, bowl, cloths, east, floor, LIP, PIECE, planks, ring, rise, town, west } from './kaiju_back_plan.ts';
import { BACK } from './kaiju_places.ts';
import { edge, kerb, pave, rail, street } from './kaiju_road.ts';
import { paint } from './kaiju_beasts.ts';

export interface Roads { rise: Road; ring: Road; west: Road; east: Road; bowl: Road; town: Road; bay: Road; floor: Road; cloth: Road; planks: Road }

/** A safety net on posts beside a road, `h` high. One cannot climb it: the crew know their cats. */
function net(k: TrackKit, road: Road, side: number, h: number, on: (f: Road['frames'][number]) => boolean): void {
  const P = road.frames.filter(on), at = (f: Road['frames'][number], u = 0.35): Pt => ({ p: [f.pos.x + f.right.x * (f.w + u) * side, f.pos.y + f.right.y * (f.w + u) * side, f.pos.z + f.right.z * (f.w + u) * side], w: 1 });
  rail(k, P.map((f) => at(f)), h);
  k.sweep(P.map((f) => at(f)), [[0, 0.3], [0, h]], { mat: 'net', solid: false, smooth: false, straight: true }); k.tube(P.filter((_f, i) => i % 3 === 0 || i === P.length - 1).map((f) => { const p = at(f).p; return [p[0], p[1] + h, p[2]]; }), 0.13, { ...paint('#ffcf6a', [0, 0, 0]), sides: 4 });
  for (let i = 0; i < P.length; i += 7) { const p = at(P[i]).p; k.cyl(0.13, h + 0.3, { ...paint('#ffcf6a', p), sides: 5 }); }
}

/** The same kind of net from post to post, where there is no road to follow. */
function fence(k: TrackKit, at: V3[], h: number): void {
  const E = at.map((p): Pt => ({ p })); rail(k, E, h); k.sweep(E, [[0, 0.3], [0, h]], { mat: 'net', solid: false, smooth: false, straight: true }); k.tube(at.map((p): V3 => [p[0], p[1] + h, p[2]]), 0.13, { ...paint('#ffcf6a', [0, 0, 0]), sides: 4, straight: true }); for (const p of at) k.cyl(0.13, h + 0.2, { ...paint('#ffcf6a', p), sides: 5 });
}

/** Stunt mattresses beside the line, where one comes down from a long leap and not always on the line. `P` = x, z of their outer edge, which has a net, and z of the inner one, under the road; `legs` = where it stands on the ground. */
function mattress(k: TrackKit, P: [number, number, number][], legs: [number, number][], h = 4): void {
  const y = 13.9, under = y - 1.6;
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1], q = P[i], n = Math.max(1, Math.round((q[0] - p[0]) / 8)), f = (t: number): [number, number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    for (let j = 0; j < n; j++) {
      const u = f(j / n), v = f((j + 1) / n), s = G.shape(), A: V3 = [u[0], y, u[2]], B: V3 = [v[0], y, v[2]], C: V3 = [v[0], y, v[1]], D: V3 = [u[0], y, u[1]], low = (c: V3): V3 => [c[0], under, c[2]];
      G.quad(s, A, B, C, D); G.quad(s, low(D), low(C), low(B), low(A)); G.quad(s, low(C), low(D), D, C); G.quad(s, low(D), low(A), A, D); G.quad(s, low(B), low(C), C, B); k.add(s, { mat: 'ticking', tint: (i + j) % 2 ? '#5f8fe0' : '#f4f0e4', surf: 'road' });
    }
  }
  const E = P.map(([x, w]): V3 => [x, y, w + 0.3]); fence(k, E, h); if (h > 4) rail(k, E.map((p): Pt => ({ p })), h + 8); // beside the stadium nobody gets over it: the road below is the one of half a lap later
  for (const [x, z] of legs) k.box(0.8, under - SEA + 1, 0.8, { mat: 'steel', at: [x, SEA - 1, z], solid: false }); // legs, not ropes: a rope stands in the picture of everybody who comes down here
}

export function roads(k: TrackKit): Roads {
  const open = { mat: 'street', only: 'collision', side: 'under', thick: 1.2 } as const, R: Roads = {
    rise: k.road(rise, open), ring: k.road(ring, { mat: 'street', only: 'collision', side: 'under', thick: 1.2, step: 0.7 }), west: street(k, west, { deck: true }), east: street(k, east, { deck: true }), bowl: street(k, bowl, { thick: 16, step: 0.9 }), town: street(k, town), bay: street(k, bay),
    floor: k.road(floor, { mat: 'street', only: 'collision', side: 'under', thick: 0.5 }), cloth: k.road(cloths, { mat: 'green', side: 'green', thick: 0.5 }), planks: k.road(planks, { mat: 'wood', side: 'wood', thick: 0.5 }),
  };
  pave(k, BACK, { street: R.bay, town: R.town, bowl: R.bowl, line: R.east, lineb: R.west, lane: R.ring, span: R.rise, pier: R.floor }, { street: 0.5, town: 0.5, bowl: 16, pier: 0.5 });
  // the first fork: right to the bridge, straight on to the pier. Kerbs only where there is no street behind them
  const B = R.rise, pier = B.frames.find((f) => f.pos.z < 170.4)!.s, F = R.floor, left = F.frames.find((f) => f.pos.x < -156)!.s;
  kerb(k, B, 1, 0, B.length, 1.2); kerb(k, B, -1, pier, B.length, 1.2); kerb(k, F, -1, 0, F.length, 0.5); kerb(k, F, 1, left, F.length, 0.5);
  edge(k, B, -1, (f) => f.s > pier && f.pos.z > 100); edge(k, B, 1, (f) => f.pos.z > 100 && f.pos.x < -104 /* from the straight on: nobody runs into the end of it */); edge(k, F, -1, (f) => f.pos.x < -132 && f.pos.x > -204); edge(k, F, 1, (f) => f.s > left && f.pos.x > -204);
  for (const s of [-1, 1]) { kerb(k, R.ring, s, 0, R.ring.length, 1.2); kerb(k, R.cloth, s, 0, R.cloth.length, 0.5); kerb(k, R.planks, s, 0, R.planks.length, 0.5); }
  edge(k, R.ring, -1, (f) => f.pos.z < -62 && f.pos.x < -134); // outside of the quarter turn
  // the line runs across the street that one is on a lap later, and past the stadium: nets on both sides, and round the inside of the terraces
  net(k, R.east, 1, 6, (f) => f.pos.x > 46); rail(k, R.east.frames.filter((f) => f.pos.x > 87).map((f): Pt => ({ p: [f.pos.x - f.right.x * (f.w + 0.6), 14, f.pos.z - f.right.z * (f.w + 0.6)] })), 16); net(k, R.east, -1, 5, (f) => f.pos.x > 101 && f.s < R.east.length - 0.5); // the hole is where the camera's cable leaves; whoever is not on the cable stays on the line
  net(k, R.bowl, -1, 9, (f) => f.s > 0.8 && f.s < R.bowl.length - 50); net(k, R.bowl, -1, 14, (f) => f.s > R.bowl.length - 51); net(k, R.town, -1, 9, (f) => f.s < 14); net(k, R.bowl, 1, 6, (f) => f.s < 34);
  net(k, R.west, 1, 3, (f) => f.pos.x > -64 && f.pos.x < HOLE.to - 3);
  mattress(k, [[-78, -100, -84], [-44, -100, -82], [HOLE.to - 4, -82.9, -80]], [[-77.4, -99.3], [-60, -99.3], [-44, -99.3]]); mattress(k, [[54, -113, -88], [80, -113, -88], [88, -100.6, -88]], [[54.7, -112.3], [87.2, -99.6]], 8);
  fence(k, [[-160, HOUSE.top, HOUSE.z1 - 0.7], [-166.5, HOUSE.top, HOUSE.z1 - 0.7], [-173, HOUSE.top, HOUSE.z1 - 0.7]], 13); // the same on the edge of the roof
  fence(k, [...[PIECE.from - 6, PIECE.from - 16, PIECE.from - 26, PIECE.to - 0.4].map((z): V3 => [PIECE.x + PIECE.w + 0.5, PIECE.y, z]), [-142, 58, -34], ...[-42, -48, -54, -60].map((z): V3 => [-138.3, POST.top, z])], 8); // nobody leaves before the flying scene
  for (const s of [-1, 1]) { net(k, R.planks, s, s > 0 ? 13 : 3 /* the bridge is on this side, and nobody is to glide over from it */, (f) => f.s > 3 && f.s < R.planks.length - (s > 0 ? 0.5 : 4)); net(k, R.floor, s, 4, (f) => f.pos.x < -222); }
  k.cyl(25.2, 0.24, { mat: 'field', at: [STADIUM.x, -0.1, STADIUM.z], sides: 40, surf: 'kill' }); k.box(27, 0.24, 40, { mat: 'field', at: [99.5, -0.14, -90], surf: 'kill' }); // she is asleep, and nobody runs across her
  k.wedge(13, 1.3, 6, { mat: 'kerb', top: 'landing', at: [HOLE.to - 3.1, 14.02, -74.3], rot: 90, surf: 'ramp' }); // the bent end of the line before the hole
  house(k); piece(k); k.box(17, 0.8, 38, { mat: 'canvas', at: [-238, 6.7, 113] });
  // two loaves along the edges of the table
  for (const s of [-1, 1]) { rail(k, [{ p: [-238 + s * 8.2, 7.5, 131] }, { p: [-238 + s * 8.2, 7.5, 96] }], 3.4); k.cyl(0.75, 34, { mat: 'paint', tint: '#dc9a4e', at: [-238 + s * 8, 8, 130.4], rot: [-90, 0, 0], sides: 9, solid: false }); for (let i = 0; i < 9; i++) k.box(0.9, 0.16, 0.5, { mat: 'paint', tint: '#f6dcae', at: [-238 + s * 8, 8.7, 127.4 - i * 3.6], rot: [0, 35, 0], solid: false }); }
  rail(k, R.town.frames.filter((f) => f.pos.x > 80 && f.pos.z > -46 && f.pos.z < 40).map((f): Pt => ({ p: [f.pos.x + f.right.x * (f.w + 0.6), 0, f.pos.z + f.right.z * (f.w + 0.6)] })), 5); rail(k, [{ p: [88, 0, 31] }, { p: [88, 0, 8] }]); // the marina is deep
  for (const s of [-1, 1]) rail(k, [{ p: [-238 + s * 12.4, 0, 149] }, { p: [-238 + s * 7.6, 0, 136] }], 4); // whoever drifts too wide still meets the cheese
  return R;
}

/** Broadcasting House from the other side: one arrives on its roof over the planks and leaves it over the eastern edge. */
function house(k: TrackKit): void {
  const { x0, x1, z0, z1, top } = HOUSE, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, door = [-178.6, -160]; k.box(x0 - x1, top + 8, z1 - z0, { mat: 'tower', tint: '#e2d6f0', at: [cx, -8, cz], top: 'roof', surf: 'slick' }); k.box(0.8, 20, 18, { mat: 'sisal', at: [x0 + 0.42, 14, -92] });
  const low = (w: number, d: number, x: number, z: number): void => { k.box(w, 1.5, d, { mat: 'kerb', at: [x, top - 0.02, z], surf: 'slick' }); };
  low(x0 - x1, 0.9, cx, z0 + 0.7); low(x0 - door[1], 0.9, (x0 + door[1]) / 2, z1 - 0.7); low(0.9, z1 - z0 - 16, x1 + 0.7, cz - 7);
  rail(k, [{ p: [x1 + 0.7, top, z1 - 15] }, { p: [x1 + 0.7, top, z0 + 0.7] }], 4); rail(k, [{ p: [door[1], top, z1 - 0.7] }, { p: [x0 - 2, top, z1 - 0.7] }], 4);
  k.cyl(POST.r, 26, { mat: 'steel', at: [POST.x, top, POST.z], sides: 8, flat: true, rot: 30.5, top: 'landing', surf: 'slick' }); for (const a of [98, 143, 188, 233, 278]) k.group({ at: [POST.x, top, POST.z], rot: a }, () => k.box(5.5, 26.02 + (a - 98) * 0.0008, 0.8, { mat: 'sisal', at: [0, 0, 6.3], top: 'landing' }));
  k.group({ at: [POST.x, POST.top, POST.z], rot: -57 }, () => k.box(11, 1.2, 9, { mat: 'landing', at: [0, -1.25, 11] })); k.box(12.6, 1.2, 21.4, { mat: 'landing', at: [-144.2, POST.top - 1.3, -52.2] }); // from the top of the post to the runway
  k.wedge(15, 1.6, 7, { mat: 'kerb', top: 'landing', at: [LIP.x - 3.4, LIP.y + 0.02, -92], rot: 90, surf: 'ramp' });
}

/** The piece of bridge that is missing from the bay, and the mat one climbs up to it. */
function piece(k: TrackKit): void {
  const { x, from, to, y, w, mat } = PIECE, n = from - to, P = k.road([{ p: [x, y, from], w }, { p: [x, y, (from + to) / 2], w }, { p: [x, y, to], w }], { mat: 'street', only: 'collision', side: 'under', thick: 1.2, curb: 'kerb', curbH: 0.35, curbW: 0.55 }); pave(k, BACK, { piece: P });
  k.box(w * 2 + 1.1, y - mat, 0.8, { mat: 'doormat', at: [x, mat, from + 0.42] });
  for (const s of [-1, 1]) { k.box(0.8, 2.6, n, { mat: 'steel', at: [x + s * (w - 0.6), y - 3.8, (from + to) / 2], solid: false }); rail(k, [{ p: [x + s * (w + 0.5), y, from - 1] }, { p: [x + s * (w + 0.5), y, to + 1] }], 1.4); }
  for (let i = 0; i < 5; i++) k.box(w * 2, 1, 1, { mat: 'steel', at: [x, y - 3.4, from - 4 - (i * (n - 8)) / 4], solid: false });
}
