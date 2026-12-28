// SECOND BREAKFAST, part 9: under the house. Doors in the grass, a stair one slides down, a vault with three tuns of something, a pool and somebody beside it, and the cave with the hoard.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { CAVE, caveRight, CELLAR, cellarRight, flat, HOLE, RAD, shell, smooth, SPINE, TUNS } from './second_plan.ts';
import { CREAM, INK, lamp, OAK, onWall, ribs, shelves } from './second_parts.ts';

/** Where the top of a tun is, and which way it lies: `i` counts from the stairs, `u` along it from -1 to 1. */
export function tunAt(cellar: Road, i: number, u = 0, up = 0): V3 { const f = cellar.at(TUNS.s[i]), x = f.pos.x + f.right.x * TUNS.off + f.tan.x * TUNS.len * 0.5 * u, z = f.pos.z + f.right.z * TUNS.off + f.tan.z * TUNS.len * 0.5 * u; return [x, -24 + 2 * TUNS.r + 0.9 + up, z]; }

/** How high the loading deck beside the stairs is, `s` along the cellar; and a place in the middle of it. */
const deckY = (cellar: Road, s: number): number => { const [a, b] = TUNS.deck, y = cellar.at(a).pos.y; return y + (-13.6 - y) * Math.min(1, (s - a) / (b - a)); };
export function deckAt(cellar: Road, s: number): V3 { const f = cellar.at(s); return [f.pos.x + f.right.x * 15.4, deckY(cellar, s), f.pos.z + f.right.z * 15.4]; }

/** A tun on its cradle, flat on top as if it had been made to run on. */
function tun(k: TrackKit, at: V3, yaw: number, name: string, tint: Hex): void {
  const { r, len } = TUNS; k.group({ at: [at[0], -24, at[2]], rot: yaw }, () => {
    k.group({ at: [0, r + 0.7, 0] }, () => k.lathe([[0, -len / 2], [r * 0.86, -len / 2], [r, -len * 0.2], [r, len * 0.2], [r * 0.86, len / 2], [0, len / 2]], { mat: 'oak', tint, rot: [90, 0, 0], sides: 22, surf: 'slick' }));
    k.box(5.8, 0.9, len, { mat: 'boards', at: [0, 2 * r, 0] }); k.deco(() => { for (const z of [-0.36, -0.12, 0.12, 0.36]) k.torus(r * (Math.abs(z) > 0.3 ? 0.93 : 1.0), 0.2, { ...flat('#4a4452', [0, r + 0.7, z * len]), rot: [90, 0, 0], seg: 24, sides: 5 }); });
    for (const z of [-0.3, 0.3]) k.box(2 * r, 2, 1.2, flat(OAK, [0, 0, z * len], { surf: 'slick' }));
    k.blocker(2.4, 2 * r - 2.4, len - 4, { at: [0, 1.9, 0], surf: 'kill' }); // whoever climbs its round side can end up in the gravy
    k.sign({ at: [r + 0.12, r + 0.9, 0], rot: 90, size: [6.4, 2.4], text: name, font: 'hand', fg: CREAM }); // towards the road
  });
}

/** What he pays with. Heaps of it, and the tins that have not found a place on a heap yet. */
function hoard(k: TrackKit): void {
  for (const [x, z, r, h] of [[-59, 167, 18, 5.4], [-70, 152, 13, 6.4], [-60, 174, 15, 8], [-34, 172, 13, 6], [-74, 164, 12, 8.6]] as const) k.ball(1, { mat: 'heap', at: [x, -24.4, z], scale: [r, h, r], seg: 22, part: 0.5 });
  const near = (p: readonly (readonly number[])[], x: number, z: number): number => Math.min(...p.map((q) => Math.hypot(q[0] - x, q[2] - z)));
  const way = G.curve([...CELLAR.slice(9, 14), ...CELLAR.slice(14, 15)].map((p) => ({ p })), { step: 2 }).map((f) => [f.pos.x, 0, f.pos.z]), back = G.curve(SPINE.map((p) => ({ p })), { step: 2 }).map((f) => [f.pos.x, 0, f.pos.z]);
  const top = (x: number, z: number): number => Math.max(-24, ...([[-59, 167, 18, 5.4], [-70, 152, 13, 6.4], [-60, 174, 15, 8], [-34, 172, 13, 6], [-74, 164, 12, 8.6]] as const).map(([a, b, r, h]) => { const d = Math.hypot(x - a, z - b) / r; return d < 1 ? -24.4 + h * Math.sqrt(1 - d * d) : -24; }));
  for (let i = 0; i < 190; i++) { const x = k.rng.range(-88, -14), z = k.rng.range(134, 184); if (near(way, x, z) < 10.4 || near(back, x, z) < 9.5 || Math.hypot(x + 45, z - 152) < 11) continue; /* the last: his face stays free */ k.place(i % 9 === 0 ? 'open tin' : i % 5 ? 'tin' : 'stack', { at: [x, top(x, z) - 0.1, z], rot: [k.rng.range(-16, 16), k.rng.range(0, 360), k.rng.range(-16, 16)], scale: k.rng.range(0.8, 1.25), solid: false }); }
  k.light([-49, -13, 143], '#ffdf9a', { intensity: 1.2, radius: 24 }); for (const [x, z] of [[-30, 166], [-74, 160]] as const) k.light([x, -12, z], '#ffc84a', { intensity: 1.1, radius: 30 });
}

/** A pool that is not on any plan of the house, a tub for a boat, and somebody in it who has a ring and would like everybody to know that it is his. */
function pool(k: TrackKit, road: Road): void {
  const f = road.at(157), at = (off: number, s = 0, y = 0): V3 => [f.pos.x + f.right.x * off + f.tan.x * s, -24 + y, f.pos.z + f.right.z * off + f.tan.z * s]; k.cyl(1, 0.2, { mat: 'pond', at: at(24, 0, -0.1), scale: [13.4, 1, 10], sides: 28, surf: 'soft' }); k.deco(() => { for (let i = 0; i < 22; i++) { const a = (i / 22) * 2 * Math.PI; k.ball(1 + 0.4 * (i % 3), { mat: 'cave', at: [at(24)[0] + Math.sin(a) * 13.8, -24.1, at(24)[2] + Math.cos(a) * 10.4], squash: 0.7, seg: 8 }); } });
  const [x, , z] = at(17.4, -5); k.mover('tub', { solid: false, motion: (t, p, q) => { p.set(x + 1.6 * Math.sin(t * 0.3), -24 + 0.2 + 0.18 * Math.sin(t * 1.7), z + 1.2 * Math.cos(t * 0.23)); const a = (Math.atan2(-f.right.x, -f.right.z) + 0.3 * Math.sin(t * 0.21)) / 2; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => { k.lathe([[0, 0.3], [1.9, 0.3], [2.4, 2], [2.7, 2], [2.1, -0.4], [0, -0.4]], { mat: 'oak', sides: 16 }); k.star('the one in the cellar', 'pale', { at: [0, 0.5, 0], scale: 2.3, act: (t) => (t % 9 < 6 ? 'sit' : 'talk') }); } });
  k.light(at(17, -4, 7), '#7fe0e8', { intensity: 1.7, radius: 26 }); k.sign({ at: at(35.6, 0, 6.4), rot: Math.atan2(-f.right.x, -f.right.z) / RAD, size: [10, 3.4], text: 'NOT ON THE PLANS', font: 'hand', fg: '#bff4f0', glow: 0.5 });
}

/** `back`: for those who come the other way. The stairs are left out, boosts and pads look round. */
export function cellar(k: TrackKit, road: Road, o: { back?: { bare: readonly [number, number] } } = {}): void {
  const turn = o.back ? 180 : 0;
  const passage = shell(k, CELLAR.slice(0, 11), { half: 11, right: cellarRight, h: (s) => 8 + 7 * smooth(70, 96, s) * smooth(206, 180, s), vault: 6, floor: 'flags', wall: 'stone', skin: 3, sink: (s) => 0.012 * Math.max(0, s - 136), bare: o.back?.bare });
  ribs(k, passage, [3, 16, 29, 42], 14, 8, 6, { mat: 'oak' }); shelves(k, passage, 'L', 11.1, { deep: 2.8, levels: [0.4, 4.4], from: 82, to: 206, goods: [['cheese', 0.85], ['bottle', 0.85], ['bottle', 0.85], ['crock', 0.85], ['ham', 0.75], ['pickles', 1], ['tin', 0.7]], step: 3.1 });
  // the doors in the grass, thrown open
  const m = CELLAR[0]; k.group({ at: [m[0], m[1], m[2] + 4] }, () => {
    const n = 14, arch: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [Math.cos(a) * 11, 6 + Math.sin(a) * 7]; }); k.extrude([[-17, -3], [17, -3], [17, 9], [11, 15.4], [0, 17.6], [-11, 15.4], [-17, 9]], 2.4, { mat: 'stone', at: [0, 0, 0], surf: 'slick', holes: [[[-11, -2.9], ...arch.reverse(), [11, -2.9]]] });
    for (const s of [-1, 1]) k.group({ at: [s * 11.4, -0.4, -1.4], rot: [0, s * 62, 0] }, () => { k.box(9.6, 13, 0.8, { mat: 'panel', tint: '#5fae78', at: [s * 4.8, 0, 0], surf: 'slick' }); k.deco(() => { for (const y of [3, 9.6]) k.box(8.4, 0.7, 1.1, flat('#4a4452', [s * 4.8, y, 0])); k.torus(0.9, 0.2, { mat: 'gloss', tint: '#ffc84a', at: [s * 8.2, 6.4, -0.7], rot: [90, 0, 0], seg: 12, sides: 5 }); }); });
    k.sign({ at: [0, 15.2, -1.5], rot: 180, size: [11, 3], text: 'CELLAR', font: 'display', fg: '#fff3d8', bg: '#3f6f4a', border: '#fff3d8', shape: 'round' });
  });
  // what is kept down here; on every one there is a mat, and all the mats have been waxed
  const names = ['CREAM\n(VINTAGE)', 'GRAVY\nDO NOT SWIM', 'MORE\nGRAVY'], tints: Hex[] = ['#ffe9d0', '#ffd0a4', '#ffe2c0'];
  TUNS.s.forEach((s, i) => { const f = passage.at(s); tun(k, tunAt(road, i), Math.atan2(f.tan.x, f.tan.z) / RAD, names[i], tints[i]); });
  for (const i of [0, 1, 2]) { const f = passage.at(TUNS.s[i]); k.boostPad(tunAt(road, i, -0.2, 0.08), Math.atan2(f.tan.x, f.tan.z) / RAD + turn, { w: 3.6, l: 4.4 }); }
  // and a loading deck, which comes down more slowly than the stairs beside it
  for (const s of turn ? [78] : [54, 78]) { const [a, p, b] = [s - 2, s, s + 2].map((q) => deckAt(passage, q)), dx = b[0] - a[0], dz = b[2] - a[2]; k.boostPad([p[0], p[1] + 0.12, p[2]], [Math.atan2(a[1] - b[1], Math.hypot(dx, dz)) / RAD * (turn ? -1 : 1), Math.atan2(dx, dz) / RAD + turn, 0], { w: 4, l: 5 }); }
  if (!turn) { const f = passage.at(147), at: V3 = [f.pos.x + f.right.x * 7, f.pos.y + 0.12, f.pos.z + f.right.z * 7]; k.boostPad(at, Math.atan2(f.tan.x, f.tan.z) / RAD, { w: 4, l: 5 }); } // where one lands
  const d = [...passage.frames.filter((f) => f.s >= TUNS.deck[0] && f.s <= TUNS.deck[1]), passage.at(TUNS.deck[1] + 0.7)].map((f) => ({ ...f, pos: f.pos.clone().setY(deckY(passage, f.s)) }));
  k.add(G.sweep(d, (f) => [[11.2, -0.05], [Math.max(21, cellarRight(f.s) + 3.4), 0]], { smooth: true }), { mat: 'boards' }); /* up to the wall one sees: beside it there was a slit into the hollow */ k.add(G.sweep(d, () => [[11.2, -12], [11.2, -0.05]], { smooth: true }), { mat: 'oak', surf: 'slick' });
  if (!turn) { const f = passage.at(TUNS.deck[1] + 0.4), y = f.pos.y - 0.8, w = 16.2; k.box(w, deckAt(passage, TUNS.deck[1])[1] - y - 0.1, 1, { mat: 'oak', at: [f.pos.x + f.right.x * (11.2 + w / 2), y, f.pos.z + f.right.z * (11.2 + w / 2)], rot: Math.atan2(f.tan.x, f.tan.z) / RAD, surf: 'slick' }); } // and its end: nobody gets in underneath
  { // behind the tuns there is a bench up to the wall: there used to be a slit as deep as a tun, and whoever dropped into it was a while getting out
    const y = -15.3, b = passage.frames.filter((f) => f.s > 85 && f.s < 131).map((f) => ({ ...f, pos: f.pos.clone().setY(y) })), e = b[b.length - 1]; k.add(G.sweep(b, () => [[18.6, -9.4], [18.6, 0], [25.4, 0]], { smooth: false }), { mat: 'boards' });
    k.box(6.9, 9.35, 0.6, { mat: 'oak', at: [e.pos.x + e.right.x * 22, y - 9.4, e.pos.z + e.right.z * 22], rot: Math.atan2(e.tan.x, e.tan.z) / RAD, surf: 'slick' });
  }
  for (const s of [22, 60, 92, 122, 150, 184]) { const { at } = onWall(passage, s, 'L', 9.4, 9.5); lamp(k, [at[0], at[1] + 3, at[2]], 2.4, { light: 20 }); }

  // the cave, from here to the hole in the garden
  shell(k, CAVE, { half: 12, right: caveRight, h: 10, vault: 12, floor: 'flags', wall: 'cave' });
  const z = (HOLE.z0 + HOLE.z1) / 2, floor = CELLAR.slice(13).map((p) => ({ p })); k.sweep([{ p: [HOLE.x0 - 1, -21.6, 159.4] }, ...floor.slice(1)], [[-13.4, 0], [13.4, 0]], { mat: 'flags' });
  for (const s of [-1, 1]) { k.box(HOLE.x1 - HOLE.x0 + 2, 26.6, 2, { mat: 'cave', at: [(HOLE.x0 + HOLE.x1) / 2, -27, z + s * 13.4], surf: 'slick' }); k.box(76 - HOLE.x1, 13, 2, { mat: 'stone', at: [(76 + HOLE.x1) / 2, -11.6, z + s * 11.4], surf: 'slick' }); k.box(76 - HOLE.x1, 0.5, 2.6, flat(CREAM, [(76 + HOLE.x1) / 2, 1.4, z + s * 11.4])); }
  // on the way out: lanterns in the rock, two notices, and tins that somebody has dropped in a hurry
  const near = HOLE.z0 + 0.6, right = HOLE.z1 - 0.6; for (const [x, y, q] of [[12, -8.6, near], [25, -4.6, right], [37, -3.4, near]] as const) { const out = q === near ? 1 : -1; k.deco(() => { k.box(0.4, 0.4, 2, flat(OAK, [x, y + 1.5, q + out * 0.8])); k.ball(0.95, { mat: 'glow', tint: '#ffd27a', at: [x, y, q + out * 1.6], seg: 10 }); k.cone(1.2, 0.8, { mat: 'gloss', tint: '#ffc84a', at: [x, y + 0.7, q + out * 1.6], sides: 10 }); }); k.light([x, y - 0.4, q + out * 3], '#ffb84a', { intensity: 1.3, radius: 21 }); }
  k.sign({ at: [22, -9, near + 0.1], rot: 0, size: [11, 4], text: 'PLEASE TIPTOE\nall four', font: 'hand', fg: INK, bg: '#ffe08a', border: INK }); k.sign({ at: [15.4, -11, right - 0.1], rot: 180, size: [12, 4.2], text: 'CARROTS: DO NOT PULL\nthey hold up the lawn', font: 'hand', fg: INK, bg: CREAM, border: INK });
  for (let i = 0; i < 9; i++) { const x = 8 + i * 3.7, s = i % 2 ? 1 : -1, q = i % 2 ? right - 1.7 : near + 1.7; k.place(i % 4 === 1 ? 'open tin' : 'tin', { at: [x, road.frames.reduce((b, f) => (Math.abs(f.pos.x - x) + (f.pos.z < 150 ? 99 : 0) < Math.abs(b.pos.x - x) + (b.pos.z < 150 ? 99 : 0) ? f : b)).pos.y, q], rot: [0, 90 + s * i * 9, -18], scale: 1, solid: false }); }
  hoard(k); pool(k, passage);
  // the arch between the vault and the cave, and a sill, because their floors meet at an angle
  const e = passage.at(passage.length); k.group({ at: [e.pos.x, -24, e.pos.z], rot: Math.atan2(e.tan.x, e.tan.z) / RAD }, () => { const arch = Array.from({ length: 15 }, (_, i): [number, number] => { const a = (i / 14) * Math.PI; return [Math.cos(a) * 10.9, 7.6 + Math.sin(a) * 5.8]; }); k.extrude([[-19, -1], [19, -1], [19, 24], [-19, 24]], 1.6, { mat: 'stone', at: [0, 0, -0.4], surf: 'slick', holes: [[[-10.9, -0.98], ...arch.reverse(), [10.9, -0.98]]] }); k.box(22, 0.5, 4, { mat: 'flags', at: [0, -0.56, 0], world: true }); k.box(3, 24, 5, { mat: 'cave', at: [12.9, -1, 2.8], surf: 'slick' }); /* on the left vault and cave part company: without this one sees daylight between them */ });
  const n = onWall(passage, 200, 'L', 13.4, 10); k.sign({ at: n.at, rot: n.rot, size: [10, 3.6], text: 'THE LODGER\nplease let him sleep', font: 'hand', fg: INK, bg: '#ffe08a', border: INK });
}
