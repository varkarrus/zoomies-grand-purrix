// The middle of PURRSPECTIVE, in the west and south: the house you run down, the endless stair around a tiny planet, the avenue of cats, the turning tower, the waterfall that falls upward.
import { Vector3 } from 'three';
import type { Motion, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arcade, dome, ears, facade, highHedge, house, kitty, opening, tower, tree } from './purrspective_house.ts';
import { guard, head, lift, PAD, target, totem, turned, way } from './purrspective_parts.ts';
import type { Pastel } from './purrspective_parts.ts';
import { last, RAD, split, spotAt, stance } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import type { Plan } from './purrspective_plan.ts';
import { prince } from './purrspective_wonders.ts';

/** Far below the clouds; everything that stands goes down this far. */
export const DEEP = -64;

/** Slender columns with a beam along one side of a road (1 = right). Only for the eye; `guard` does the holding. */
function colonnade(k: TrackKit, S: Spot[], q: 1 | -1, o: { h: number; mat: Pastel; every?: number; lean?: number; out?: number }): void {
  const len = last(S).s - S[0].s, n = Math.max(1, Math.round(len / (o.every ?? 7.5))), out = o.out ?? 1.1, w = S[0].w;
  k.deco(() => {
    for (let i = 0; i < n; i++) k.group(spotAt(S, (len * (i + 0.5)) / n, q * (w + out)), () => k.group({ rot: [o.lean ?? 0, 0, 0] }, () => { k.cyl(0.42, o.h, { mat: `${o.mat}W`, r2: 0.36, sides: 10 }); k.box(1.25, 0.4, 1.25, { mat: `${o.mat}W`, at: [0, o.h - 0.4, 0] }); k.box(1.25, 0.4, 1.25, { mat: `${o.mat}W` }); }));
    k.add(G.sweep(G.curve(S.map((x) => ({ p: x.p, up: x.up, w: x.w })), { step: 2.5 }), (f) => [[q * (f.w + out) - 0.6, o.h], [q * (f.w + out) - 0.6, o.h + 0.8], [q * (f.w + out) + 0.6, o.h + 0.8], [q * (f.w + out) + 0.6, o.h]], { caps: true }), { mat: `${o.mat}W` });
  });
}
/** Piers under a road, in pairs, down into the clouds. */
function piers(k: TrackKit, S: Spot[], every: number, mat: Pastel, thick = 1): void {
  const len = last(S).s - S[0].s, n = Math.max(1, Math.round(len / every)); for (let i = 0; i < n; i++) { const g = spotAt(S, (len * (i + 0.5)) / n), y = g.at[1] - thick, w = S[0].w - 1.2; k.group({ at: [g.at[0], DEEP, g.at[2]], rot: g.rot[1] }, () => k.deco(() => { for (const q of [-1, 1]) k.cyl(0.9, y - DEEP, { mat: `${mat}W`, at: [q * w, 0, 0], r2: 0.7, sides: 12 }); k.box(w * 2 + 2.6, 1.1, 2.4, { mat: `${mat}W`, at: [0, y - DEEP - 1.1, 0] }); })); }
}
export function west(k: TrackKit, L: Plan): void {
  westHouse(k, L); endlessStair(k, L); yawn(k); cushions(k, L); pilgrims(k, L); yarn(k, L); avenue(k, L); turningTower(k, L); upwardFall(k, L);
}

/** The road peels off the ceiling and runs down the front of a house. */
export function westHouse(k: TrackKit, L: Plan): void {
  way(k, L.screw, { edge: 'lip', hue: 'sky' });
  k.group({ at: [-29.3, DEEP, -58] }, () => {
    const h = 4 - DEEP; k.box(9.8, h, 36, { mat: 'skybW', top: 'skyb' }); k.box(10.8, 1, 37, { mat: 'milkW', at: [0, h - 1.6, 0] }); k.box(10.8, 1, 37, { mat: 'milkW', at: [0, 33, 0] });
    k.group({ at: [-4.9, 0, 0], rot: 270 }, () => { for (const x of [-13.4, 13.4]) for (let j = 0; j < 4; j++) opening(k, [x, 38 + j * 6.4, 0.05], 2, 3.8); facade(k, 32, 32, 5, 2, 3, 6, 6); });
    k.group({ at: [0, h, -11] }, () => { k.cyl(4.4, 1.2, { mat: 'roseW' }); dome(k, [0, 1.2, 0], 4.1, 'rose'); }); k.group({ at: [0, h, 4] }, () => tree(k, 8, 'leafMint')); k.group({ at: [0, h, 13] }, () => house(k, 6, 6, 3.4, 'milk', { roof: 'flat', trim: 'peach' }));
  });
}

/** Four flights that always seem to climb, and end below where they began. A planet hangs in the light well. */
export function endlessStair(k: TrackKit, L: Plan): void {
  way(k, L.gate, { edge: ['line', 'lip'], thick: 1, hue: 'rose' }); guard(k, L.gate, 1, 8); const down = (d: number) => L.screw.filter((x) => x.s > last(L.screw).s - d); guard(k, down(34), 1, 7); guard(k, down(8), -1, 7); // on the right much earlier: that is where cats come down who fell through the trapdoor by mistake
  k.group({ at: [-49.6, -25, -57], rot: 270 }, () => { arcade(k, 24, 13.5, 3, [{ at: 0, w: 16.4, h: 11 }], { mat: 'lilacW', peaks: 1.5 }); for (const q of [-1, 1]) { k.box(3.8, -26 - DEEP, 3, { mat: 'lilacW', at: [q * 10.1, DEEP + 25, 0] }); k.group({ at: [q * 10.1, 13.5, 0] }, () => dome(k, [0, 0, 0], 1.9, 'rose')); } });
  colonnade(k, L.gate, 1, { h: 7, mat: 'milk' });
  L.flights.forEach((f, i) => {
    const [a, b] = i ? [f, []] : split(f, 12.6), under = i === 3 ? 1 : 5; // the inner side of the first flight is open where the planet is
    const hue = (['rose', 'sky', 'lilac', 'apricot'] as const)[i]; way(k, a, { mat: 'stairs', edge: [i ? 'lip' : 'line', 'lip'], thick: under, body: 'peachW', hue }); if (b.length) way(k, b, { mat: 'stairs', edge: 'lip', thick: under, body: 'peachW', hue });
    guard(k, f, 1, i === 3 ? 5.2 : 8); if (!i) guard(k, f.filter((x) => x.s > f[0].s + 19), -1, 2.4); // just too high to climb over and still low enough for a leap; the other flights stay open, that is where fast cats come down that flew past the planet
    if (i > (turned() ? 0 : 1)) guard(k, f.filter((x) => turned() || (i === 2 ? x.s > f[0].s + 33 : x.s < f[0].s + 14)), -1, turned() && i === 3 ? 7 : 2.4); // only not in the last corner: whoever cut it climbed over the kerb and dropped into the well. Uphill nobody comes from the planet, and every corner gets cut; from the lowest flight one could even leap across the well
    if (i < 3) colonnade(k, f, 1, { h: 7.2, mat: (['peach', 'mint', 'lilac'] as const)[i], lean: 11 });
  });
  for (const [x, z, top, mat, trim] of [[-118.4, -61.4, -8, 'peach', 'rose'], [-119, 0.4, -12, 'mint', 'peach'], [-57.2, 1.2, -16, 'lilac', 'mint']] as const) k.group({ at: [x, DEEP, z] }, () => tower(k, 4.4, top - DEEP, mat, { trim, windows: 8, gallery: (top - DEEP - 13) / (top - DEEP), spiral: [top - DEEP - 34, top - DEEP - 13] }));
  // the landing court on its columns, above the last flight. Toward the planet it is longer than it looks from above: whoever comes with a boost flies further
  k.group({ at: [-67, 0, -37] }, () => {
    k.extrude([[13, 13], [-21, 13], [-21, -6], [-13, -13], [13, -13]], 1, { mat: 'roseW', top: 'rose', at: [0, -25.5, 0], rot: [90, 0, 0] }); k.box(0.7, 2.1, 25.35, { mat: 'milkW', at: [12.7, -25.9, -0.325] }); k.box(34.1, 2.1, 0.7, { mat: 'milkW', at: [-4, -25.9, 12.7] }); k.box(0.7, 2.1, 18.35, { mat: 'milkW', at: [-20.7, -25.9, 3.175] });
    for (const [x, z, c] of [[9.4, 8.4, 'leafMint'], [-17.6, 9.6, 'leafRose']] as const) k.group({ at: [x, -25, z] }, () => tree(k, 6.5, c));
  });
  k.group({ at: [-76.2, -25, -25.5] }, () => highHedge(k, 13.2, 4.4, 'leafMint')); // or somebody jumps off beside the yawning cat, is breathed in, and has saved two flights
  target(k, [-66.5, -25, -40], [0, 0, 0], 8.5); for (let i = 0; i < 5; i++) for (const x of [-53, -68.4]) k.cyl(0.6, 6.4, { mat: 'roseW', at: [x, -32.2, -26 - i * 5.6], sides: 10 });
  // the planet: one tree, one house, one rose
  const c = L.planet.c, r = L.planet.r, put = (d: V3, ahead: V3, fn: () => void) => { const u = new Vector3(...d).normalize(); k.group({ at: [c[0] + u.x * r, c[1] + u.y * r, c[2] + u.z * r], rot: stance([u.x, u.y, u.z], ahead) }, fn); };
  k.ball(r, { mat: 'mint', at: c, seg: 48, only: 'collision' }); k.prop('planet', () => k.ball(r, { mat: 'mintW', seg: 64, solid: false }), { shadow: false }); k.place('planet', { at: c, solid: false }); // a round thing's own shadow has a ragged edge, so it throws none
  put([-0.85, 0.5, 0.2], [0, 0, 1], () => tree(k, 5.5, 'leafRose', { solid: false })); put([0.86, 0.52, -0.1], [0.3, 0, 1], () => k.deco(() => house(k, 2, 2.4, 1.5, 'peach', { roof: 'gable', trim: 'rose', rows: 1 })));
  put([0.62, 0.62, 0.55], [0, 0, 1], () => k.deco(() => { k.cyl(0.05, 0.8, { mat: 'leafMint' }); k.ball(0.3, { mat: 'roseW', at: [0, 0.9, 0], seg: 10 }); })); prince(k, c, r);
  // it has a moon of its own, low under the stairs in the west and high over the well in the east
  k.mover('moonlet', { solid: false, motion: (t, p, q) => { const a = t * 0.55; p.set(c[0] + Math.cos(a) * 20.5, c[1] + 7 * Math.cos(a), c[2] + Math.sin(a) * 20.5); q.set(0, Math.sin(-a / 2), 0, Math.cos(a / 2)); }, build: () => { k.ball(1.5, { mat: 'milkW', seg: 18 }); ears(k, [0, 1.15, 0], 0.95, 1.5, 'milkW'); } });
}

/** Where the last flight runs in under the court, a stone cat is yawning, and the road goes into its mouth. A feather used here would end on the court, back at the foot of the stairs: so whoever flies at the face is breathed in and comes down in the tunnel.
 *  It breathes out as well, higher up, where nobody gets from below: whoever leaves the trapdoor too early or brakes on the way down is blown onto the court, instead of into the gap beside it or to the end of the stairs with four flights saved. */
export function yawn(k: TrackKit, breath = true): void {
  if (breath) {
  k.zone('cannon', [-60.5, -19.3, -22.4], [21, 12.6, 2.9], { path: [[-61, -23.5, -20.9], [-60.9, -27.7, -22], [-60.8, -29.6, -27.5], [-60.7, -30.8, -33.5]], power: 0.8 });
  const over: V3[] = [[-60.5, -6.5, -26.5], [-62.5, -13.5, -32], [-65.5, -20.5, -36.5], [-70, -24.5, -41]], aside: V3[] = [[-55, -7, -38.5], [-60, -13, -39.5], [-65, -20, -41], [-70, -24.5, -42.5]];
  for (const [c, size, path] of [[[-60, -8, -17.3], [24, 4, 12.6], over], [[-67, -8, -2.5], [38, 4, 17], over], [[-48.3, -8, -34.8], [10.6, 4, 22.4], aside]] as [V3, V3, V3[]][]) k.zone('cannon', c, size, { path, power: 1 });
  }
  // petals float out of its nose and are drawn in again, so that the breath can be seen before it is felt. The nose and not the mouth: there they would hang in front of the camera
  for (let i = 0; i < 8; i++) { const a = i * 2.4, w = 5.5 + 3 * ((i * 0.618) % 1); k.mover(`petal ${i}`, { solid: false, motion: (t, p, q) => { const u = 0.5 - 0.5 * Math.cos(t * 1.3 - i * 0.2), out = u * u; p.set(-61 + Math.cos(a) * w * out, -20.4 + (1 + Math.sin(a) * w * 0.45) * out + 0.4 * u * Math.sin(t * 1.9 + i), -24.35 + 11 * u); q.set(Math.sin(t * 0.9 + i * 2), Math.cos(t * 0.7 + i), 0.4, 1).normalize(); }, build: () => k.ball(0.42, { mat: 'leafRose', squash: 0.25, seg: 10 }) }); }
  k.group({ at: [-61, -25, -24.35] }, () => {
    const half: [number, number][] = [[8.3, 1.2], [8.7, 4.2], [8.1, 7.4], [7.9, 13.4], [3.4, 11], [0, 11.3]]; k.extrude([...half, ...half.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])], 0.9, { mat: 'peachW' });
    k.deco(() => {
      for (const q of [-1, 1]) {
        k.extrude([[q * 7.2, 8.5], [q * 7.1, 11.8], [q * 4.4, 10.4]], 0.1, { mat: 'roseW', at: [0, 0, 0.45] }); k.cyl(2.3, 0.12, { mat: 'milkW', at: [q * 1.7, 2.7, 0.44], rot: [90, 0, 0], sides: 32 }); k.cone(0.6, 1.6, { mat: 'milkW', at: [q * 3.4, -0.9, 0.1], rot: [180, 0, 0], sides: 14 });
        k.group({ at: [q * 4.1, 7, 0.5], rot: [90, 0, 0] }, () => { k.torus(1.6, 0.2, { mat: 'dark', arc: 180, rot: -90, sides: 8 }); for (const x of [-1.6, 1.6]) k.ball(0.2, { mat: 'dark', at: [x, 0, 0], seg: 8 }); });
        for (const j of [0, 1, 2]) { k.cyl(0.07, 4.2, { mat: 'dark', at: [q * 4.6, 2.3 + j * 0.8, 0.55], rot: [0, 0, q * (j * 9 - 99)], sides: 6 }); k.extrude([[q * 8.05, 2.2 + j * 2.1], [q * 8.05, 3.3 + j * 2.1], [q * (4 - j * 0.5), 2.9 + j * 2.1]], 0.1, { mat: 'roseW', at: [0, 0, -0.45] }); } // whiskers in front, a tabby from behind
      }
      k.extrude([[0.85, 5.1], [-0.85, 5.1], [0, 4.1]], 0.3, { mat: 'roseW', at: [0, 0, 0.5] }); k.box(0.18, 3, 0.1, { mat: 'dark', at: [0, 1.2, 0.56] });
    });
  });
}

export interface Cushion { c: V3; r: [number, number]; mat: Pastel; ears: number[]; from: V3; to: V3; path: V3[]; secs?: number }
/** Nobody can brake during a boost, so whoever comes through the trapdoor or over the planet with one flies too far, always into the same two corners of the well. A big cushion floats in each and tosses the cat up onto the next flight.
 *  Three more lie round the turning tower, in the gap before its ring, in the one behind it and beside the pier: whoever is knocked off there is put back, a little late. `own` = others in their place, for a race that comes from the other side. */
export function cushions(k: TrackKit, L: Plan, own?: Cushion[]): void {
  const [, second, third] = L.flights, over = (f: Spot[], ...P: V3[]): V3[] => P.map(([d, right, h]) => spotAt(f, d, right, h).at);
  const list: Cushion[] = own ?? [ // from, to: the box that catches; it ends below the stairs and beside the planet
    { c: [-98.5, -35, -49.5], r: [10, 6.8], mat: 'lilac', ears: [-1, -0.2], from: [-111, -35, -56], to: [-88, -31.4, -43.2], path: [[-103.6, -29.3, -43.4], [-105.4, -23.8, -41.6], ...over(second, [14, -2, 6.5], [22, 0, 4.4], [28, 0, 1])] },
    { c: [-104, -37, -11.4], r: [7, 7], mat: 'rose', ears: [1.7, 2.6], from: [-111, -37, -19.5], to: [-95, -31.5, -6], path: [[-103.6, -27, -12.4], ...over(third, [10, -2, 6.5], [18, 0, 4.4], [24, 0, 1])] },
    { c: [-44, -38, -117.1], r: [8, 5.4], mat: 'rose', ears: [1.9, -1.9], from: [-53, -38, -124], to: [-35, -34.8, -110.5], path: [[-43.5, -30.5, -115.8], [-43.4, -27.4, -118.6], [-42.6, -28.8, -122.8], [-41.1, -31.9, -127.6]], secs: 1.1 },
    { c: [-44, -38, -169], r: [8, 4.6], mat: 'sand', ears: [1.3, -1.3], from: [-53, -38, -177], to: [-35, -34.8, -163], path: [[-43, -31, -168.6], [-43.3, -27.6, -170.8], [-43.7, -29, -174.6], [-44, -31.9, -179.4]], secs: 1.1 },
    { c: [-4, -38, -167.7], r: [12.5, 9], mat: 'lilac', ears: [1.8, 2.6], from: [-19, -38, -176], to: [10, -34.8, -156], path: [[-11, -31, -167], [-19, -25.5, -160], [-20.5, -24.3, -150.5], [-16, -26.9, -146.4], [-8.8, -31.8, -145]] },
  ];
  list.forEach(({ c, r: [rx, rz], mat, ears, from, to, path, secs = 1.35 }, i) => {
    k.zone('cannon', [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], [to[0] - from[0], to[1] - from[1], to[2] - from[2]], { path, power: secs });
    k.mover(`cushion ${i}`, { solid: false, motion: (t, p, q) => { p.set(c[0], c[1] + 0.35 * Math.sin(t * 1.1 + i * 2), c[2]); q.set(0.02 * Math.sin(t * 0.8 + i), 0, 0.02 * Math.cos(t * 0.7), 1).normalize(); }, build: () => {
      k.group({ scale: [rx, 1, rz] }, () => { k.lathe([[0, -1.3], [0.66, -1.2], [0.91, -0.75], [1, 0], [0.91, 0.75], [0.66, 1.2], [0.23, 1.15], [0.1, 0.8], [0, 0.75]], { mat, sides: 40 }); k.torus(1, 0.035, { mat: 'coral', seg: 48, sides: 8, scale: [1, 7, 1] }); });
      k.ball(0.75, { mat: 'coral', at: [0, 0.8, 0], squash: 0.5, seg: 16 }); for (const a of ears) k.cone(1.5, 2.8, { mat, at: [rx * 0.86 * Math.sin(a), 0, rz * 0.86 * Math.cos(a)], rot: 45, sides: 4 });
    } });
  });
}

/** Little hooded cats, one behind the other, on top of the colonnade. They have been climbing for ever, and come out of the gate again below where they went in. */
export function pilgrims(k: TrackKit, L: Plan): void {
  const [x, y, z] = [-49.6, -17.2, -65.3], end: V3 = [-57.2, -22.4, 1.2], P: V3[] = [[x, y, z]], S = [0]; k.box(4, 0.8, 1.2, { mat: 'milkW', at: [x - 3, y - 0.8, z], solid: false }); opening(k, [x - 1.52, y, z], 1.5, 2.9, 270);
  [L.gate, ...L.flights.slice(0, 3)].forEach((f, i) => { const len = last(f).s - f[0].s; for (let s = i ? 2 : 0.1; s < len; s += 2) P.push(spotAt(f, s, (i ? 7 : f[0].w + (last(f).w - f[0].w) * (s / len)) + 1.1, i ? 8 : 7.8).at); });
  P.push(end); P.forEach((p, i) => { if (i) S.push(S[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[2] - P[i - 1][2])); }); k.group({ at: [end[0], end[1], end[2]], rot: 225 }, () => { opening(k, [0, 0, 4.42], 1.7, 2.9); k.box(3, 0.8, 2.6, { mat: 'lilacW', at: [0.4, -0.82, 5], solid: false }); });
  for (const f of L.flights.slice(0, 3)) { const g = spotAt(f, 0.01, 8.1, 8); k.group({ at: g.at, rot: g.rot[1] }, () => k.deco(() => k.box(1.9, 1.1, 2.2, { mat: 'milkW', at: [0, -1.22, 0] }))); } // where two beams meet
  const n = 15, all = last(S), robes = ['lilacW', 'peachW', 'mintW', 'roseW'] as const;
  for (let i = 0; i < n; i++) { const kitten = i % 5 === 3, size = kitten ? 0.75 : 1.3; k.mover(`pilgrim ${i}`, {
    solid: false, motion: (t, p, q) => {
      const s = (t * 2.2 + ((i - (kitten ? 0.75 : 0)) * all) / n + all) % all; let j = 1; while (j < S.length - 1 && S[j] < s) j++; const a = P[j - 1], b = P[j], u = (s - S[j - 1]) / (S[j] - S[j - 1] || 1), step = t * (kitten ? 11 : 6) + i;
      p.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.14 * Math.abs(Math.sin(step)), a[2] + (b[2] - a[2]) * u); const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / 2, roll = 0.05 * Math.cos(step); q.set(Math.sin(yaw) * Math.sin(roll), Math.sin(yaw) * Math.cos(roll), Math.cos(yaw) * Math.sin(roll), Math.cos(yaw) * Math.cos(roll));
    }, build: () => k.group({ scale: size }, () => { k.lathe([[0.6, 0], [0.52, 0.5], [0.3, 1.25], [0, 1.4]], { mat: robes[i % 4], sides: 12 }); k.ball(0.42, { mat: 'milkW', at: [0, 1.6, 0.06], seg: 12 }); for (const e of [-1, 1]) k.cone(0.16, 0.34, { mat: 'milkW', at: [e * 0.22, 1.9, 0.02], sides: 6 }); }),
  }); }
}

/** Somebody on the ceiling has dropped their knitting. It rolls down the endless stair along the outer kerb, where only those are who took the corner too fast; the thread shows where. It leaves before the place where cats come down from the planet. One ball has a passenger. */
export function yarn(k: TrackKit, L: Plan): void {
  const r = 1.5, v = 14, n = 3, P: V3[] = [], leave = 13; let far = 0;
  L.flights.slice(0, 3).forEach((f, i) => { for (let s = i ? 0 : 3; s <= (i === 2 ? leave : last(f).s - f[0].s); s += 2, far += 2) P.push(spotAt(f, s, 4.1 + 0.7 * Math.sin(far / 8)).at); });
  const S = [0]; P.forEach((p, i) => { if (i) S.push(S[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[2] - P[i - 1][2])); }); const all = last(S), drop = 2.2, roll = all / v, T = drop + roll + 2.8, off = spotAt(L.flights[2], leave + 7, 12).at, end = last(P), away = Math.atan2(off[0] - end[0], off[2] - end[2]);
  k.deco(() => k.tube(P.map(([x, y, z]): V3 => [x, y + 0.09, z]), 0.1, { mat: 'lilacW', sides: 5, step: 1.4 }));
  const at = (d: number, o: Vector3): void => { let j = 1; while (j < S.length - 1 && S[j] < d) j++; const a = P[j - 1], b = P[j], u = Math.min(1, Math.max(0, (d - S[j - 1]) / (S[j] - S[j - 1]))); o.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); };
  const a = new Vector3(), b = new Vector3(), when = (i: number, t: number) => (t + (i * T) / n) % T;
  /** Where ball i is, which way it goes, and how far it has rolled. Its passenger leaves in the other direction. */
  const go = (i: number, t: number, p: Vector3, up: boolean): [number, number] => {
    const w = when(i, t); let d = (w - drop) * v, yaw = away;
    if (w < drop) { at(0, p); p.y += 84 * (1 - (w / drop) ** 2); d = 0; }
    else if (d < all) { const s = w - drop; at(d, p); p.y += s < 0.7 ? 9 * (s / 0.7) * (1 - s / 0.7) : s < 1.1 ? 2.6 * ((s - 0.7) / 0.4) * (1 - (s - 0.7) / 0.4) : 0; }
    else { const s = w - drop - roll; p.set(end[0] + Math.sin(away) * v * s, end[1] + 11 * s + (up ? 9 : -12) * s * s, end[2] + Math.cos(away) * v * s); }
    if (d < all) { at(Math.max(0, d - 2), a); at(Math.max(4, d + 2), b); yaw = Math.atan2(b.x - a.x, b.z - a.z); } return [yaw, d];
  };
  for (let i = 0; i < n; i++) {
    const motion: Motion = (t, p, q) => { const [yaw, d] = go(i, t, p, false), h = yaw / 2, g = d / r / 2; p.y += r; q.set(Math.sin(g) * Math.cos(h), Math.cos(g) * Math.sin(h), -Math.sin(g) * Math.sin(h), Math.cos(g) * Math.cos(h)); };
    const wraps = (list: number[], mat: string) => { for (const j of list) k.torus(r * 0.99, 0.09, { mat, rot: [j * 47, j * 83, j * 29], seg: 26, sides: 5 }); };
    k.mover(`yarn ${i}`, { solid: false, motion, hazard: { kind: 'spin', radius: r, when: (t) => { const w = when(i, t); return w > drop && w < drop + roll; } }, build: () => { k.ball(r, { mat: 'lilacW', seg: 20 }); wraps([1, 2, 4, 5, 7, 8, 10], 'lilacW'); } });
    k.mover(`yarn ${i} light`, { solid: false, motion, avoid: 2.4, build: () => wraps([0, 3, 6, 9], 'milkW') }); // bots keep further away from it than it bites
  }
  k.mover('yarn passenger', { solid: false, motion: (t, p, q) => { const [yaw] = go(0, t, p, true), h = yaw / 2, w = 0.09 * Math.sin(t * 7); p.y += r * 1.93; q.set(Math.sin(h) * Math.sin(w), Math.sin(h) * Math.cos(w), Math.cos(h) * Math.sin(w), Math.cos(h) * Math.cos(w)); }, build: () => k.group({ scale: 1.25 }, () => kitty(k, 'sit', 'milkW')) });
}

/** The long straight to the tower: stone cats on both sides, and every one of them looks at you. */
export function avenue(k: TrackKit, L: Plan): void {
  way(k, L.quay, { edge: 'lip', thick: 2, body: 'sandW', hue: 'gold' }); piers(k, L.quay, 17, 'sand', 2); const kinds = ['totem', 'totemPeach', 'totemMint'] as const;
  for (let i = 0; i < (turned() ? 3 : 4); i++) for (const q of [-1, 1]) { const g = spotAt(L.quay, 9 + i * 13, q * 10.4); k.group({ at: g.at, rot: g.rot[1] - q * 90 }, () => { k.group({ at: [0, DEEP + 32.4, 0] }, () => k.cyl(2.5, -32.4 - DEEP - 0.4, { mat: 'sandW', r2: 2.9, sides: 16, solid: false })); k.box(6, 0.8, 6, { mat: 'sandW', top: 'sand', at: [0, -0.8, 0] }); totem(k, 1.5, kinds[(i + (q > 0 ? 1 : 0)) % 3], { plinth: 'milk' }); }); }
}

/** A plaza on a slender tower. The ring around it turns a quarter, waits, turns again; wherever its arms point, there is a bridge. */
export function turningTower(k: TrackKit, L: Plan): void {
  const [x, y, z] = L.T;
  k.group({ at: L.T }, () => {
    k.cyl(20, 1.2, { mat: 'way', at: [0, -1.2, 0], sides: 64 }); k.lathe([[19.6, -1.2], [17, -3.2], [9, -7], [6.4, -13], [6, DEEP - y]], { mat: 'lilacW', sides: 32, solid: false }); k.torus(9.2, 0.35, { mat: 'milkW', at: [0, -7.2, 0], solid: false });
    k.deco(() => { for (const [r, w] of [[19.3, 1], [13.4, 0.5], [5.3, 1.3]]) k.lathe([[r, 0.03], [r - w, 0.03]], { mat: 'mint', sides: 64 }); });
    k.cyl(3.1, 8.6, { mat: 'lilacW', r2: 2.3, sides: 20 }); k.cyl(4, 1, { mat: 'milkW', sides: 24 }); k.cyl(3.1, 0.8, { mat: 'milkW', at: [0, 7.9, 0], sides: 24 }); head(k, [0, 12.1, 0], 4.2, 'totem'); k.blocker(8, 8, 8, { at: [0, 8.4, 0] });
  });
  k.mover('dial', {
    motion: (t, p, q) => { p.set(x, y, z); const n = Math.floor(t / 4.6), s = Math.min(1, Math.max(0, ((t / 4.6 - n) * 4.6) / 2.2)), a = ((n + s * s * (3 - 2 * s)) * Math.PI) / 4; q.set(0, Math.sin(a), 0, Math.cos(a)); },
    build: () => {
      k.lathe([[24, 0], [20.25, 0]], { mat: 'mint', sides: 64 }); k.lathe([[20.25, 0], [20.25, -1.2], [24, -1.2], [24, 0]], { mat: 'mintW', sides: 64 }); // a slick rim, or whoever forgets to hop sticks to it
      for (const s of [1, -1]) { for (const [y, only] of [[-1.2, 'collision'], [-1.16, 'visual']] as const) k.box(12, 1.2, 5.8, { mat: 'mintW', top: 'mint', at: [0, y, s * 26.4], only }); /* drawn a finger higher than the ring it is stuck to */ for (const e of [-1, 1]) { k.box(0.6, 1.1, 5.8, { mat: 'lip', at: [e * 5.8, 0, s * 26.4], solid: false }); k.group({ at: [e * 7.6, -1.2, s * 23.4] }, () => k.deco(() => { k.cyl(1.1, 5.4, { mat: 'mintW', sides: 14 }); dome(k, [0, 5.4, 0], 1.25, 'rose'); })); } }
    },
  });
  // the pier on the east side and the slender tower the rail winds around
  const tip = L.pier[L.pier.length - 1], past = [...L.pier, { ...tip, p: [tip.p[0] + 3, tip.p[1], tip.p[2]] as V3, s: tip.s + 3 }]; // the guards go on beside the first bit of the rail, or slow cats climb over the lip and past it
  way(k, L.pier, { edge: 'lip', hue: 'gold' }); for (const q of [-1, 1] as const) guard(k, past, q, 5); k.box(0.6, 1.1, 8.4, { mat: 'lip', at: [x + 29.9, y, z - 14.6] }); // a kerb in the corner where cats bump against the side and back up
  k.boostPad([x + 38, y, z], turned() ? 270 : 90, { w: 4, l: 6, ...PAD }); k.rail(L.rail, { mat: 'coral', r: 0.25 }); piers(k, L.pier.slice(0, 5), 20, 'milk');
  k.group({ at: [10.6, DEEP, -156.6], rot: 60 }, () => { tower(k, 4.2, 7 - DEEP, 'peach', { trim: 'rose', windows: 6 }); for (let i = 0; i < 6; i++) k.torus(4.35, 0.22, { mat: 'milkW', at: [0, 34 + i * 6, 0], solid: false }); });
  // half way up the rail: a landing on a bracket, with a way in for whoever lives there
  way(k, L.landing, { edge: 'lip', hue: 'gold' }); for (const q of [-1, 1] as const) guard(k, L.landing, q, 5);
  k.group({ at: [10.6, L.landing[0].p[1], -156.6], rot: 295 }, () => {
    k.box(3.6, 0.7, 9, { mat: 'peachW', top: 'peach', at: [0, -0.95, 8.2] }); opening(k, [0, -0.25, 4.2], 1.7, 3.2);
    k.deco(() => k.extrude([[3.6, -1], [17.2, -1], ...Array.from({ length: 11 }, (_, i): [number, number] => [17.2 - 13.6 * Math.sin(i * 9 * RAD), -1.7 - 11 * (1 - Math.cos(i * 9 * RAD))])], 2.2, { mat: 'peachW', rot: 270 }));
  });
}

/** Water remembers falling the other way round. */
function upwardFall(k: TrackKit, L: Plan): void {
  way(k, L.pool, { mat: 'pool', edge: 'lip' }); way(k, L.fall, { mat: 'fall', edge: 'lip', joins: [L.lower] }); way(k, L.river, { mat: 'river', edge: 'lip', joins: [L.lower] }); way(k, lift(L.lower, 0.07).map((x) => ({ ...x, w: x.w * (1 - 0.5 * Math.max(0, 1 - (x.s - L.lower[0].s) / 9) ** 2) })), { edge: 'lip', joins: [L.fall, L.river], hue: 'sky' }); // a hair above the water it leaves, and it begins as a tongue
  cliffs(k); drops(k);
}
/** Cliffs like stacked blocks; water climbs them on both sides. `west` = also those beyond the fall: the Backside has a road there. */
export function cliffs(k: TrackKit, west = true): void {
  k.group({ at: [-44, DEEP, 0] }, () => {
    const f = -204.5; for (const [x, w, h, d, m] of [[0, 40, 92, 16, 'skyb'], [-29, 20, 70, 22, 'lilac'], [-45.5, 13, 50, 26, 'skyb'], [31, 30, 100, 14, 'lilac'], [-25, 10, 80, 12, 'skyb']] as const) if (west || x >= 0) k.box(w, h, d, { mat: `${m}W`, top: m, at: [x, 0, f - d / 2 + (x < -28 ? 9 : x < 0 ? 8.5 : x > 20 ? -7.5 : 0)] });
    if (west) k.deco(() => { for (const [x, w, z, h] of [[-29, 7, f + 9.1, 70], [-45, 5, f + 9.1, 50]] as const) k.quad([x - w / 2, 14, z], [x + w / 2, 14, z], [x + w / 2, h, z], [x - w / 2, h, z], { mat: 'fall' }); });
    if (west) { k.group({ at: [-29, 70, f - 1] }, () => tree(k, 9, 'leafRose')); k.group({ at: [-45, 50, f - 2] }, () => house(k, 8, 8, 6, 'peach', { roof: 'dome', trim: 'rose' })); } k.group({ at: [-4, 92, f - 8] }, () => tree(k, 11, 'leafMint')); k.group({ at: [32, 100, f - 7] }, () => house(k, 11, 9, 8, 'mint', { roof: 'step' }));
    k.cyl(17, 44, { mat: 'milkW', at: [0, 3 - 16, -186], sides: 40, arc: 360, solid: false }); k.cyl(16.2, 0.1, { mat: 'still', at: [0, 31 + 0.02, -186], sides: 40, solid: false });
  });
}
/** Drops that fly up with you, or (-1) down. */
export function drops(k: TrackKit, way: 1 | -1 = 1): void {
  k.mover('drops', { solid: false, motion: (t, p, q) => { p.set(-44, -24 + way * (((t * 26) % 12) - 6), -201.6); q.identity(); }, build: () => { for (let i = 0; i < 14; i++) { const r = k.rng.range(0.07, 0.16), x = (i % 2 ? 1 : -1) * k.rng.range(4.6, 7.6), y = k.rng.range(0, 12), z = k.rng.range(-0.8, 1.2); for (const again of [0, 12, 24]) k.ball(r, { mat: 'milkW', at: [x, y + again, z], seg: 14 }); } } });
}
