// Things in the sky of PURRSPECTIVE that cannot be: a triangle that only the start can see, a lake that hangs from nothing, planets for one, balloons with a mind of their own.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ears, house, kitty, lamp, PANES, sleepy, tower, tree } from './purrspective_house.ts';
import { paw } from './purrspective_life.ts';
import type { Pastel } from './purrspective_look.ts';
import { stance } from './purrspective_path.ts';

export function wonders(k: TrackKit): void { tribar(k, [0, 3.7, -7.6], [139, 39, 217], 48, 8.8); hangingLake(k); planets(k); balloons(k); }

type P2 = [number, number];
/**
 * The impossible triangle. Three beams at right angles whose ends lie one behind the other for whoever looks from `eye`; bits of the near end are
 * painted like the far beam that seems to come out of it. Drawn for an eye that is infinitely far away, then bent so that it works from `eye`.
 */
export function tribar(k: TrackKit, eye: V3, at: V3, L: number, t: number): void {
  const E = new Vector3(...eye), O = new Vector3(...at), W = E.clone().sub(O), D = W.length(); W.normalize(); const U = new Vector3(0, 1, 0).cross(W).normalize(), V = W.clone().cross(U), a = Math.sqrt(2 / 3), b = Math.sqrt(1 / 3);
  const axis = (deg: number) => { const r = (deg * Math.PI) / 180; return U.clone().multiplyScalar(a * Math.cos(r)).addScaledVector(V, a * Math.sin(r)).addScaledVector(W, b); }, X = axis(0), Y = axis(120), Z = axis(240);
  const put = (x: number, y: number, z: number): V3 => { // in the picture, then along the line of sight
    const q = X.clone().multiplyScalar(x - (L * 2) / 3).addScaledVector(Y, y - L / 3).addScaledVector(Z, z), u = q.dot(U), v = q.dot(V), s = 1 / (1 + q.dot(W) / D); const p = O.clone().addScaledVector(U, u).addScaledVector(V, v).sub(E).multiplyScalar(s).add(E); return [p.x, p.y, p.z];
  };
  const faces: Record<'x' | 'y' | 'z', G.Shape> = { x: G.shape(), y: G.shape(), z: G.shape() }, N = { x: X, y: Y, z: Z };
  // a flat piece on one of the six kinds of plane; `tone` = whose colour (and light) it wears
  const face = (tone: 'x' | 'y' | 'z', P: V3[], back = false) => { const s = faces[tone], n = N[tone], q = back ? -1 : 1, i0 = s.p.length / 3; P.forEach((p) => G.vert(s, ...put(...p), n.x * q, n.y * q, n.z * q, 0, 0)); const [A, B, C] = P.slice(0, 3).map((p) => new Vector3(...put(...p))), out = B.sub(A).cross(C.sub(A)).dot(n) * q > 0; for (let i = 1; i < P.length - 1; i++) s.i.push(i0, i0 + (out ? i : i + 1), i0 + (out ? i + 1 : i)); };
  const M = L - t;
  // beam along x, beam along y, beam along z: what the eye sees of them
  face('y', [[0, t, 0], [M, t, 0], [M, t, t], [0, t, t]]); face('z', [[0, 0, t], [L, 0, t], [L, t, t], [0, t, t]]); face('x', [[L, 0, 0], [L, L, 0], [L, L, t], [L, 0, t]]); face('z', [[M, t, t], [L, t, t], [L, M, t], [M, M, t]]);
  face('y', [[M, L, 0], [L, L, 0], [L, L, L], [M, L, L]]); face('z', [[M, M, L], [L, M, L], [L, L, L], [M, L, L]]);
  // the side of the last beam, cut for the first one, which seems to pass in front of it
  face('x', [[L, L, t], [L, L, L - 2 * t], [L, M, L - 2 * t], [L, M, t]]); face('x', [[L, L, L - t], [L, L, L - 2 * t], [L, M, L - 2 * t]]); face('y', [[L, L, L], [L, L, L - t], [L, M, L - 2 * t], [L, M, L - t]]); face('z', [[L, L, L], [L, M, L - t], [L, M, L]]);
  // and what it never sees
  face('y', [[0, 0, 0], [L, 0, 0], [L, 0, t], [0, 0, t]], true); face('z', [[0, 0, 0], [L, 0, 0], [L, t, 0], [0, t, 0]], true); face('x', [[0, 0, 0], [0, t, 0], [0, t, t], [0, 0, t]], true); face('x', [[M, t, 0], [M, L, 0], [M, L, t], [M, t, t]], true); face('z', [[M, t, 0], [L, t, 0], [L, L, 0], [M, L, 0]], true);
  face('y', [[M, M, t], [L, M, t], [L, M, L], [M, M, L]], true); face('x', [[M, M, t], [M, L, t], [M, L, L], [M, M, L]], true);
  k.prop('tribar', () => { for (const [n, c] of [['x', '#ee94a4'], ['y', '#fff3e4'], ['z', '#f6bda4']] as const) k.add(faces[n], { mat: 'mirage', tint: c, solid: false }); }, { shadow: false }); k.place('tribar', { at: [0, 0, 0], solid: false });
}

/** Above the waterfall that falls upward there has to be a lake that it falls into. It hangs in the zenith, trees and all, and somebody has a house there. */
function hangingLake(k: TrackKit): void {
  const panes = PANES.length; k.prop('lake', () => {
    k.lathe([[0, -15], [4, -13], [9, -9], [16, -5], [22, -1.6], [23, 0], [21, 0.9], [19.6, 0.9]], { mat: 'peachW', sides: 36 }); k.lathe([[19.6, 0.9], [18.4, 0.9], [18.2, 0.4]], { mat: 'milkW', sides: 36 }); k.cyl(18.4, 0.1, { mat: 'still', at: [0, 0.35, 0], sides: 36 });
    for (const [a, r, h, c, kind] of [[0.3, 21, 13, 'leafRose', 'cat'], [1.1, 20.6, 8, 'leafMint', 'flame'], [2.6, 21, 10, 'leafGold', 'cat'], [4.6, 21, 11, 'leafMint', 'cloud'], [5.4, 20.8, 7, 'leafRose', 'balls']] as const) k.group({ at: [Math.sin(a) * r, 0.8, Math.cos(a) * r] }, () => tree(k, h, c, { solid: false, kind }));
    k.group({ at: [-15, 0.9, -13.5], rot: 48 }, () => house(k, 8, 7, 7, 'lilac', { roof: 'dome', trim: 'rose', door: true })); k.group({ at: [-20.3, 0.8, 1] }, () => tower(k, 1.6, 17, 'skyb', { trim: 'milk', cap: 'point', windows: 2 })); k.group({ at: [3, 0.4, 2] }, () => { k.lathe([[0, -0.2], [3.2, 0], [2.6, 0.7], [0, 1]], { mat: 'mint', sides: 20 }); tree(k, 6, 'leafSky', { solid: false, kind: 'cat' }); });
    k.group({ at: [-6, 0.45, 7], rot: 30 }, () => { k.extrude([[-2.2, 0.7], [-1.5, 0], [1.5, 0], [2.2, 0.7]], 1.3, { mat: 'roseW' }); k.cyl(0.07, 3.4, { mat: 'trunk', at: [0, 0.5, 0], sides: 5 }); k.extrude([[0.1, 1.3], [1.9, 1.3], [0.1, 3.8]], 0.06, { mat: 'milkW' }); });
  }, { shadow: false }); PANES.length = panes; k.place('lake', { at: [-52, 172, -212], rot: [180, 20, 0], solid: false });
  // two threads of water find their way up to it
  k.deco(() => { for (const [x, z, y, w] of [[-73, -195.6, 6, 3.4], [-60, -206, 44, 2]] as const) { const n = 14, P = (i: number): V3 => { const u = i / n; return [x + (-52 - x) * u * u + Math.sin(u * 5) * 2.4 * u, y + (170 - y) * u, z + (-206 - z) * u * u]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), s = G.shape(), h = w / 2; for (const q of [1, -1]) { const L = (170 - y) / n; G.quad(s, ...((q > 0 ? [[a[0] - h, a[1], a[2]], [a[0] + h, a[1], a[2]], [b[0] + h, b[1], b[2]], [b[0] - h, b[1], b[2]]] : [[a[0] + h, a[1], a[2]], [a[0] - h, a[1], a[2]], [b[0] - h, b[1], b[2]], [b[0] + h, b[1], b[2]]]) as [V3, V3, V3, V3]), [0, i * L, w, (i + 1) * L]); } k.add(s, { mat: 'fall' }); } } });
}

/** Planets of the size that suits a cat: one house, or one lamp and somebody who sleeps under it. They turn, slowly, each about an axis of its own. */
export function planets(k: TrackKit): void {
  const list: { c: V3; r: number; mat: Pastel; kind: 0 | 1 | 2; tilt: number }[] = [
    { c: [131, 34, -176], r: 6.4, mat: 'lilac', kind: 0, tilt: 0.5 }, { c: [118, 6, -222], r: 5, mat: 'peach', kind: 1, tilt: -0.6 }, { c: [122, 47, -118], r: 4.4, mat: 'mint', kind: 2, tilt: 0.9 }, { c: [66, 58, -226], r: 6, mat: 'sand', kind: 0, tilt: -0.4 },
    { c: [104, 2, -108], r: 4.2, mat: 'skyb', kind: 1, tilt: 1.2 }, { c: [27, 52, -243], r: 4.6, mat: 'rose', kind: 2, tilt: 0.3 }, { c: [-150, 12, -118], r: 5.4, mat: 'sand', kind: 1, tilt: 0.7 }, { c: [-146, 22, 26], r: 6, mat: 'rose', kind: 0, tilt: -0.7 },
  ];
  list.forEach(({ c, r, mat, kind, tilt }, i) => k.mover(`planet ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => {
    p.set(c[0], c[1] + Math.sin(t * 0.5 + i * 2) * 0.8, c[2]); const a = t * 0.16 + i * 1.7, s = Math.sin(a / 2), w = Math.cos(a / 2), x = Math.sin(tilt / 2), cw = Math.cos(tilt / 2); q.set(x * w, cw * s, x * s, cw * w); // lean over, then turn
  }, build: () => {
    k.ball(r, { mat, seg: 26 }); const at = (lat: number, lon: number, fn: () => void) => k.group({ rot: [0, lon, 0] }, () => k.group({ rot: [lat, 0, 0] }, () => k.group({ at: [0, r - 0.05, 0] }, fn)));
    if (kind === 0) { at(8, 0, () => house(k, r * 0.62, r * 0.55, r * 0.5, mat === 'rose' ? 'milk' : 'peach', { roof: 'gable', trim: 'rose', far: true })); at(70, 120, () => tree(k, r * 1.15, 'leafMint', { solid: false, kind: 'cat' })); at(100, 260, () => tree(k, r * 0.9, 'leafGold', { solid: false, kind: 'flame' })); at(150, 40, () => tree(k, r, 'leafRose', { solid: false, kind: 'cat' })); }
    else if (kind === 1) { at(0, 0, () => tree(k, r * 1.7, 'leafRose', { solid: false, kind: 'cat' })); at(34, 60, () => k.group({ scale: r * 0.26 }, () => kitty(k, 'curl', 'milkW'))); at(120, 200, () => lamp(k, [0, 0, 0], r * 0.7)); }
    else { at(0, 0, () => lamp(k, [0, 0, 0], r * 0.95)); at(28, 30, () => k.group({ scale: r * 0.28 }, () => kitty(k, 'sit', 'peachW'))); at(140, 90, () => tree(k, r * 1.1, 'leafSky', { solid: false, kind: 'balls' })); }
  } }));
}

/** Three balloons. Nobody steers. */
function balloons(k: TrackKit): void {
  const list: { c: V3; r: number; w: number; mat: Pastel; band: Pastel; turn: number }[] = [
    { c: [92, 44, 66], r: 14, w: 0.06, mat: 'rose', band: 'milk', turn: 200 }, { c: [-158, 12, -40], r: 16, w: -0.05, mat: 'sand', band: 'lilac', turn: 70 }, { c: [128, 26, -60], r: 18, w: 0.045, mat: 'lilac', band: 'peach', turn: 260 },
  ];
  list.forEach(({ c, r, w, mat, band, turn }, i) => k.mover(`balloon ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => {
    const a = t * w * 3 + i * 2; p.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(t * 0.4 + i) * 2, c[2] + Math.sin(a) * r); const y = ((turn + 28 * Math.sin(t * 0.17 + i)) * Math.PI) / 360, l = 0.04 * Math.sin(t * 0.6 + i); q.set(0, Math.sin(y), l, Math.cos(y)).normalize();
  }, build: () => {
    k.lathe([[1.5, -7], [2.6, -5.4], [4.5, -2.6], [5.4, 0], [5, 2.6], [3.4, 4.6], [1.4, 5.5], [0, 5.7]], { mat, sides: 28 }); k.lathe([[1.4, -7.3], [1.75, -7.3], [1.75, -6.8], [1.55, -6.8]], { mat: `${band}W`, sides: 16 }); ears(k, [0, 3.7, 0], 3.6, 5.8, mat, 'milkW'); sleepy(k, [0, 0.4, 0], 5.35);
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) k.tube([[x * 1.05, -7.2, z * 1.05], [x * 0.8, -10.2, z * 0.8]], 0.05, { mat: 'trunk', sides: 4, straight: true, step: 3 }); k.cyl(1, 1.4, { mat: 'sandW', r2: 1.25, at: [0, -11.5, 0], sides: 14 }); k.torus(1.25, 0.14, { mat: `${band}W`, at: [0, -10.1, 0], seg: 16, sides: 5 });
    k.group({ at: [0, -10.7, 0.2], scale: 0.95 }, () => kitty(k, 'sit', i === 1 ? 'dark' : 'milkW'));
  } }));
}

/** The tiny planet has a gardener: a porcelain cat with a golden scarf, who looks after one rose and sees more sunsets than anybody. The way over the top (towards +z) stays free. */
export function prince(k: TrackKit, c: V3, r: number): void {
  const put = (d: V3, ahead: V3, fn: () => void): void => { const u = new Vector3(...d).normalize(); k.group({ at: [c[0] + u.x * r, c[1] + u.y * r, c[2] + u.z * r], rot: stance([u.x, u.y, u.z], ahead) }, () => k.deco(fn)); };
  put([0.72, 0.5, 0.5], [1, 0, 0.2], () => k.group({ scale: 1.7 }, () => { kitty(k, 'sit', 'milkW'); k.torus(0.3, 0.09, { mat: 'leafGold', at: [0, 0.98, 0.02], seg: 14, sides: 6 }); k.box(0.16, 0.7, 0.05, { mat: 'leafGold', at: [-0.42, 0.62, -0.2], rot: [0, 0, 62] }); }));
  put([-0.7, 0.66, -0.35], [-1, 0, 0.6], () => k.group({ scale: 1.5 }, () => kitty(k, 'curl', 'peachW')));
  put([-0.6, 0.55, 0.62], [0, 0, 1], () => tree(k, 4.6, 'leafGold', { solid: false, kind: 'cat' })); put([0.62, 0.7, -0.42], [0, 0, 1], () => lamp(k, [0, 0, 0], 2.4)); put([0.9, -0.1, 0.42], [0, 1, 0], () => tree(k, 5, 'leafSky', { solid: false, kind: 'balls' })); put([0.3, -0.75, 0.6], [1, 0, 0], () => tree(k, 6, 'leafRose', { solid: false, kind: 'cloud' }));
  // somebody has walked over the top before you
  for (let i = 0; i < 9; i++) { const a = (i - 5) * 0.115; put([i % 2 ? 0.05 : -0.05, Math.cos(a), Math.sin(a)], [0, 0, 1], () => k.group({ at: [0, 0.015, 0], rot: [-90, 180, 0] }, () => paw(k, [0, 0, 0], 0.8, 'leafMint'))); }
  // a meadow whose flowers are paws
  for (let i = 0; i < 74; i++) {
    const y = 1 - (2 * (i + 0.5)) / 74, a = i * 2.39996, s = Math.sqrt(1 - y * y), d: V3 = [Math.cos(a) * s, y, Math.sin(a) * s]; if (y > 0 && Math.abs(d[0]) < 0.3) continue;
    put(d, [Math.sin(i), 0.3, Math.cos(i)], () => { const h = 0.9 + 0.6 * ((i * 0.618) % 1); if (i % 4 === 3) { for (const q of [-1, 1]) k.cone(0.34, 1.05, { mat: 'leafMint', at: [q * 0.34, -0.06, 0], rot: [0, 0, q * -16], sides: 6 }); return; } k.cyl(0.07, h, { mat: 'leafMint', sides: 4, open: true }); k.group({ at: [0, h + 0.36, 0], rot: [-28, 0, 0] }, () => { for (const r of [0, 180]) k.group({ rot: r }, () => paw(k, [0, 0, -0.03], 0.76, (['roseW', 'milkW', 'leafGold'] as const)[i % 3], undefined, true)); }); });
  }
}
