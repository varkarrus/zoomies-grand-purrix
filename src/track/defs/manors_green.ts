// Bad Manors, part 7: the flower that eats cats (it spits them out again), and the green stair to the cellar.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ghost } from './manors_folk.ts';
import { easel } from './manors_hall.ts';
import { AMBER, CREAM, INK, MOSS, PALE, STONE, gloss, lamp, matte, stare } from './manors_look.ts';
import { DOWN, GREEN, ZL, beside } from './manors_plan.ts';
import { post } from './manors_things.ts';

const RAD = Math.PI / 180, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Q = new Quaternion();

export function roof(k: TrackKit): void {
  // under the leap: whoever does not glide comes down on the slates and slides in all the same
  const a = -18, b = -84, L = Math.hypot(a - b, 40 - GREEN - 1.2), tilt = Math.atan2(40 - GREEN - 1.2, a - b) / RAD; k.group({ at: [a, 40, ZL], rot: [tilt, -90, 0] }, () => { k.box(22, 2, L, { mat: 'slate', at: [0, -2, L / 2] }); k.deco(() => { for (const s of [-1, 1]) { k.box(1.4, 1.4, L, matte(PALE, [s * 11, -0.6, L / 2])); for (let i = 0; i < 6; i++) k.cone(0.7, 2, matte(PALE, [s * 11, 0.8, 6 + i * 11], { sides: 4 })); } for (const z of [16, 34, 52]) k.box(23, 5, 3, { mat: 'stone', tint: STONE, at: [0, -7, z] }); }); });
  k.deco(() => { for (const x of [-30, -52, -74]) { const y = 40 + ((x - a) * (40 - GREEN - 1.2)) / (a - b); k.box(4, y + 8, 18, { mat: 'stone', tint: STONE, at: [x, -9, ZL], grad: 0.4 }); } });
}

export function glasshouse(k: TrackKit, back = false): void {
  const part = DOWN.part('landing', 'crypt'); k.road([{ p: [-80, GREEN, ZL], w: 9 }, ...part], { mat: 'path', side: 'stone', thick: 1, curb: 'stone', curbH: 0.2, curbW: 0.7 });
  k.road(part.map(({ p, w }) => ({ p: [p[0], p[1] - 0.16, p[2]] as V3, w: Math.max(12.2, w) })), { mat: 'earth', side: 'stone', thick: 1, curb: 'stone', curbH: 2.4, curbW: 0.7 }); // the beds, and a low wall behind them to keep everybody in
  k.box(80, 24, 90, { mat: 'stone', tint: STONE, at: [-120, -40, -70], solid: false });
  const flare = (x: number, z: number): number => (x > -108 && z > -40 ? 1 + Math.max(0, (x + 108) / 22) * 0.8 : 1), hoop = (s: number): [number, number][] => { const w = 12.5 * s, h = 20 * s; return [[w, -1.5], [w, h * 0.55], [w * 0.7, h * 0.86], [0, h], [-w * 0.7, h * 0.86], [-w, h * 0.55], [-w, -1.5]]; };
  k.sweep(part, (f) => hoop(flare(f.pos.x, f.pos.z)), { mat: 'glass', smooth: false });
  k.deco(() => { // the iron it hangs on, and what holds it up now that the iron has rusted
    beside(part, 0, 4).forEach(({ at, yaw }, i) => { const s = flare(at[0], at[2]) * 1.02; k.group({ at, rot: yaw }, () => k.tube(hoop(s).map(([x, y]): V3 => [x, y, 0]), 0.3, gloss('#4f8f86', undefined, { sides: 5, straight: true, step: 30 }))); if (i > 1) for (const q of [-1, 1]) k.group({ at, rot: yaw }, () => k.tube([[q * 12 * s, -1, 1], [q * 12.4 * s, 6, 2.4], [q * 11 * s, 14, 0.6], [q * 6 * s, 18.6 * s, 2]], (t) => 0.55 - 0.4 * t, matte('#3f8f5a', undefined, { sides: 6, step: 3 }))); });
    for (const s of [-1, 1]) beside(part, s * 10.4, 2, 5).forEach(({ at, yaw }, i) => plant(k, (i * 2 + (s > 0 ? 1 : 0)) % 5, at, yaw + (s > 0 ? -90 : 90), 0.9 + ((i * 7) % 5) * 0.1));
  });
  for (const s of [-1, 1]) beside(part, s * 8.7, 6, 8).forEach(({ at, yaw }) => post(k, at, { rot: yaw + s * 90, scale: 0.9 })); beside(part, 0, 7, 6).forEach(({ at }, i) => k.light([at[0], at[1] + 9, at[2]], i % 2 ? '#8affb8' : '#ffb0e0', { intensity: 1.3, radius: 22 }));
  mouth(k, back); snappers(k); const g = beside(part, 9.6, 1, 14)[0]; k.mover('gardener', { motion: (t, p, q) => { p.set(g.at[0], g.at[1] + 0.8 + 0.3 * Math.sin(t * 1.4), g.at[2]); q.identity(); }, solid: false, castShadow: false, build: () => { ghost(k, [0, 0, 0], { rot: g.yaw - 90, scale: 1.5, hat: 'garden', arms: 'out', mood: 'smile' }); k.deco(() => k.group({ at: [0, 2.4, 0], rot: g.yaw - 90 }, () => { k.lathe([[0.9, 0], [0.8, 1.5]], gloss('#6ab8d8', [2.4, 0, 1.4], { sides: 10 })); k.tube([[3.1, 0.3, 1.4], [4, 1.4, 1.4]], 0.16, gloss('#6ab8d8', undefined, { sides: 5, step: 0.6 })); })); } });
  const e = beside(part, -9.4, 1, 9)[0]; easel(k, e.at, back ? 'GOOD\nMORNING.\nBITE.' : 'WATERING:\nMON, THU\nFEEDING:\nALWAYS', e.yaw + (back ? -30 : 150), 4.4);
}

/** Things that do well in the dark: 0 fern, 1 bell flower that shines, 2 mushrooms, 3 a pitcher with a lid, 4 something with an eye. */
export function plant(k: TrackKit, kind: number, at: V3, rot: number, s = 1): void {
  k.place(need(k, kind), { at: [at[0], at[1] - 0.1, at[2]], rot, scale: s });
}
function need(k: TrackKit, kind: number): string {
  const name = `m-plant${kind}`; if (!k.hasProp(name)) k.prop(name, () => k.deco(() => {
    const g = '#4faf6a', d = '#2f7f5a'; if (kind === 0) for (let i = 0; i < 8; i++) { const a = i * 45 * RAD, c = Math.cos(a), q = Math.sin(a); k.tube([[0, 0, 0], [c * 1.2, 2.6, q * 1.2], [c * 2.8, 3.1, q * 2.8], [c * 3.6, 2, q * 3.6]], (t) => 0.42 * Math.sin(Math.PI * (0.12 + 0.86 * t)) + 0.03, matte(i % 2 ? g : d, undefined, { sides: 4, step: 1 })); }
    if (kind === 1) for (const [x, z, h, c] of [[0, 0, 6, '#ff9ae0'], [1.3, 0.6, 4.2, '#ffd45a'], [-1.2, 0.8, 3.2, '#9ad8ff']] as [number, number, number, string][]) { k.tube([[x, 0, z], [x * 1.1, h * 0.7, z], [x * 1.2, h, z + 0.8], [x * 1.2, h - 0.6, z + 1.6]], 0.16, matte(d, undefined, { sides: 5, step: 0.9 })); k.lathe([[1.1, -1.7], [0.75, -1.1], [0.6, -0.3], [0.1, 0]], lamp(c, [x * 1.2, h - 0.6, z + 1.6], { sides: 9 })); k.ball(0.22, lamp('#ffffff', [x * 1.2, h - 2.3, z + 1.6], { seg: 6 })); }
    if (kind === 2) for (const [x, z, h, r] of [[0, 0, 3, 1.7], [1.8, 0.7, 1.8, 1.1], [-1.5, 0.9, 1.3, 0.9]]) { k.lathe([[0.42 * r * 0.6, 0], [0.3 * r * 0.6, h * 0.7], [0.4 * r * 0.6, h]], matte(CREAM, [x, 0, z], { sides: 8 })); k.ball(r, matte('#b85ad0', [x, h - 0.1, z], { seg: 12, part: 0.5, squash: 0.72 })); for (let i = 0; i < 5; i++) k.ball(r * 0.16, lamp('#ffe9ff', [x + Math.cos(i * 1.26) * r * 0.66, h + r * 0.42, z + Math.sin(i * 1.26) * r * 0.66], { seg: 5 })); }
    if (kind === 3) { k.tube([[0, 0, 0], [0.3, 1.4, 0], [0.9, 1.6, 0.4]], 0.24, matte(d, undefined, { sides: 5, step: 0.6 })); k.lathe([[0.2, 1], [1, 1.6], [1.25, 3], [0.85, 4.4], [1.35, 5.2], [1.1, 5.2], [0.6, 4.2]], matte('#d86a8a', [0.9, 0, 0.5], { sides: 12 })); k.ball(1.2, matte('#e88aa0', [0.9, 6.1, -0.5], { seg: 10, scale: [1, 0.2, 1.1], rot: [-34, 0, 0] })); for (const s of [-1, 1]) k.ball(0.2, gloss(INK, [0.9 + s * 0.4, 3.6, 1.55], { seg: 6 })); }
    if (kind === 4) { k.tube([[0, 0, 0], [-0.6, 2, 0.3], [0.3, 4, 0], [0, 5.6, 0.8]], (t) => 0.4 - 0.16 * t, matte(g, undefined, { sides: 6, step: 0.9 })); k.ball(1.2, matte('#fff6e0', [0, 5.9, 1.2], { seg: 12 })); k.ball(0.62, stare(AMBER, [0, 5.95, 1.95], { seg: 9 })); k.ball(0.26, matte(INK, [0, 5.95, 2.46], { seg: 6, squash: 1.6 })); for (let i = 0; i < 7; i++) k.ball(0.6, matte('#8a4ad0', [Math.cos(i * 0.9) * 1.35, 5.9 + Math.sin(i * 0.9) * 1.35, 0.9], { seg: 7, scale: [1, 1, 0.4] })); k.cone(1, 0.3, matte(g, [0, 0, 0], { sides: 8 })); }
  })); return name;
}

/** The flower. It is as wide as a house, it opens when somebody comes flying, and it has asked not to be fed between meals. */
export function mouth(k: TrackKit, back = false): void {
  const c: V3 = [-85, GREEN + 14, ZL], n = 9; k.mover('petals', { motion: (t, p, q) => { p.set(...c); q.setFromAxisAngle(X, 0.09 * Math.sin(t * 0.74) + 0.03 * Math.sin(t * 2.96)); }, solid: false, build: () => k.deco(() => { for (let i = 0; i < n; i++) { const a = (i / n) * 360 + 20; k.group({ rot: [0, 90, 0] }, () => k.group({ rot: [0, 0, a] }, () => { k.ball(1, matte(i % 2 ? '#e0408a' : '#f05a9a', [0, 30, 4 + (i % 2) * 1.4], { seg: 16, rot: [22, 0, 0], scale: [9.6, 15, 1.6] })); k.ball(1, matte('#ff9ac8', [0, 28, 5.8 + (i % 2) * 1.4], { seg: 10, rot: [22, 0, 0], scale: [3.4, 10, 0.8] })); for (const [x, y] of [[-4, 24], [4.4, 27], [-3.6, 33], [3.4, 36]]) k.ball(1.1, lamp('#ffe27a', [x, y, 3.2 + (i % 2) * 1.4 + (y - 20) * 0.38], { seg: 7, scale: [1, 1, 0.4] })); })); } }) });
  k.deco(() => {
    k.group({ at: c, rot: 90 }, () => { k.torus(1, 0.16, matte('#8a1f5a', undefined, { rot: [90, 0, 0], scale: [22.6, 19.6, 19.6], seg: 36, sides: 7 })); for (let i = 0; i < 13; i++) { const a = (18 + i * 12) * RAD; k.cone(1.3, 4.4, lamp('#fff4d8', [Math.cos(a) * 21, Math.sin(a) * 18.4, 2.4], { sides: 7, rot: [0, 0, (a / RAD) + 90] })); } });
    for (const s of [-1, 1]) { k.tube([[-86, GREEN + 34, ZL + s * 6], [-80, GREEN + 47, ZL + s * 8], [-76, GREEN + 50, ZL + s * 9]], 0.8, matte(MOSS, undefined, { sides: 6, step: 4 })); k.ball(4, matte('#fff6e0', [-74.6, GREEN + 51, ZL + s * 9.4], { seg: 16 })); k.ball(2.1, stare(AMBER, [-71.8, GREEN + 50.2, ZL + s * 9], { seg: 12 })); k.ball(1, matte(INK, [-70, GREEN + 49.8, ZL + s * 8.8], { seg: 8, squash: 1.7 })); k.ball(4.2, matte('#d83a86', [-75, GREEN + 51.4, ZL + s * 9.4], { seg: 14, part: 0.42, rot: [0, 90, 0] })); }
    k.box(5, 0.5, 15, matte('#ff6a9a', [-79, GREEN + 0.02, ZL], { round: 0.2 })); // the tongue is also the doormat
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.tube([[-82, GREEN + 2 + i * 3, ZL + s * 21], [-90 - i * 3, 4 - i, ZL + s * (26 + i * 2)], [-96 - i * 4, -8, ZL + s * (22 + i * 5)]], (t) => 1.5 - 0.9 * t, matte(i % 2 ? '#3f8f5a' : '#2f7f5a', undefined, { sides: 6, step: 6 }));
  });
  for (const s of [-1, 1]) k.group({ at: [-76, GREEN - 0.4, ZL + s * 13.6], rot: back ? -90 : 90 }, () => { k.deco(() => { for (const x of [-2, 2]) k.box(0.4, 7, 0.4, matte('#8a5a4a', [x, 0, 0])); k.box(8.4, 3.6, 0.4, matte(CREAM, [0, 4.4, 0.2], { round: 0.15 })); k.sign({ at: [0, 6.2, 0.45], size: [7.8, 3.2], text: s > 0 ? 'PLEASE DO\nNOT FEED' : 'IT HAS\nEATEN', fg: '#7a1040', font: 'display' }); }); });
  k.light([-78, GREEN + 14, ZL], '#ff8ac0', { intensity: 1.8, radius: 34 });
}

/** Four of its children, by the road. They snap at everything and have never caught anybody. */
function snappers(k: TrackKit): void {
  const part = DOWN.part('landing', 'crypt'), at = [...beside(part, 11.4, 13, 12), ...beside(part, -11.4, 13, 18)].slice(0, 5);
  at.forEach(({ at: [x, y, z], yaw }, i) => { const side = i < at.length / 2 ? -90 : 90; for (const up of [1, -1]) k.mover(`snap${i}${up > 0 ? 'a' : 'b'}`, { motion: (t, p, q) => { const u = (t * 0.9 + i * 0.37) % 1.6, open = u < 1.2 ? Math.min(1, u * 1.6) : Math.max(0, 1 - (u - 1.2) * 14), lean = 1.6 * Math.sin(t * 0.9 + i), r = (yaw + side) * RAD; p.set(x + Math.sin(r) * (1 + lean * 0.5), y + 6.6 + 0.5 * Math.sin(t * 1.7 + i), z + Math.cos(r) * (1 + lean * 0.5)); q.setFromAxisAngle(Y, r).multiply(Q.setFromAxisAngle(X, up * -0.62 * open)); }, solid: false, castShadow: false, build: () => k.deco(() => { k.ball(2.1, matte(up > 0 ? '#5fc070' : '#4aa85f', [0, 0, 1.6], { seg: 12, scale: [1, 0.42 * up, 1.1], part: 0.5 })); k.ball(1.8, matte('#e0406a', [0, 0.02 * up, 1.6], { seg: 12, scale: [1, 0.12, 1.1] })); for (let j = 0; j < 6; j++) { const a = (-64 + j * 25.6) * RAD; k.cone(0.24, 0.9, matte('#fff6e0', [Math.sin(a) * 1.9, 0, 1.6 + Math.cos(a) * 2.1], { sides: 5, rot: [up > 0 ? 180 : 0, 0, 0] })); } if (up > 0) for (const s of [-1, 1]) { k.ball(0.5, matte('#fff6e0', [s * 0.8, 1.1, 1.6], { seg: 8 })); k.ball(0.24, matte(INK, [s * 0.8, 1.2, 2.04], { seg: 6 })); } }) }); k.deco(() => k.tube([[x, y - 0.5, z], [x - Math.sin((yaw + side) * RAD) * 1.4, y + 3, z - Math.cos((yaw + side) * RAD) * 1.4], [x + Math.sin((yaw + side) * RAD), y + 6.4, z + Math.cos((yaw + side) * RAD)]], (t) => 0.8 - 0.3 * t, matte('#3f9a55', undefined, { sides: 7, step: 1.4 }))); });
}
