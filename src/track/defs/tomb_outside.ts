// TOMB OF BASTET, under the sun: the desert, the avenue of cat sphinxes, the great sphinx that swallows the road, the pyramid, its steps and the dunes.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import { cyl as cylShape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { awake, gape } from './tomb_curse.ts';
import { CARN, CREAM, GOLD, INKY, LAPIS, TURQ, paint } from './tomb_look.ts';
import * as P from './tomb_plan.ts';

const { EAST, TOP, DOOR, PYR, STAIR } = P;
const FOOT = PYR.z - PYR.b; // z where the south face meets the sand

// ------------------------------------------------------------------------------------------------ ground

/** Long dunes with a crest line, flattened wherever the road needs it. */
function duneHeight(x: number, z: number): number {
  const a = Math.sin(x * 0.019 + Math.sin(z * 0.011) * 1.6 + 0.6), b = Math.sin(x * 0.041 - z * 0.027 + 2), c = Math.sin(z * 0.023 + Math.sin(x * 0.017) * 1.3);
  return 11 * (1 - Math.abs(a)) ** 1.6 + 3.2 * b + 5.5 * (1 - Math.abs(c)) ** 2 - 2;
}

/** Height of the sand at any place near the road. */
export function landscape(k: TrackKit): (x: number, z: number) => number {
  const road = k.curve(P.dunePts(), { step: 3 }).frames.map((f) => [f.pos.x, f.pos.z, f.pos.y] as const);
  /** Distance to the nearest road out here, and the height of that road. */
  const near = (x: number, z: number): [number, number] => {
    let d = Math.max(0, Math.hypot(x, Math.max(0, z - DOOR, -30 - z)) - 9), y = 0; // the avenue
    let e = 1e9, u = 0; for (const [rx, rz, ry] of road) { const q = Math.hypot(x - rx, z - rz) - 9; if (q < e) { e = q; u = ry; } } if (e < d || (e < 0 && d <= 0)) { d = Math.max(0, e); y = u; }
    const s = Math.hypot(Math.max(0, Math.abs(x - EAST) - 11), Math.max(0, STAIR[1] - z)); if (s < d && z > 60) { d = s; y = 0; } // beside the great steps
    const q = Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 30), Math.max(0, 26 - z)) - 0); if (q < d) { d = q; y = 0; } // round the sphinx
    return [d, y];
  };
  const h = (x: number, z: number): number => { const [d, y] = near(x, z), l = shore(x, z), t = P.smooth((d - 3) / 34) * P.smooth((l - 1) * 3.5); const land = P.mix(y - 0.35 - Math.min(0.4, d * 0.05) /* low enough not to show through the road, high enough to hop back onto it */, Math.max(-1.5, duneHeight(x, z)), t); return P.mix(-6, land, P.smooth((l - 0.86) / 0.2)); };
  return h;
}

/** The same out there, coarser. */
export const far = (x: number, z: number): number => { const e = Math.max(0, Math.max(-190 - x, x - 110, -150 - z, z - FOOT)); return duneHeight(x, z) * (1 + Math.min(1.4, e * 0.004)) - 3.5 * (1 - P.smooth(e / 60)) - 0.4; };

export function desert(k: TrackKit): void {
  const mat = 'dune', h = landscape(k);
  const end = DOOR + 6 * Math.ceil((FOOT + 6 - DOOR) / 6); // all on one grid of 6, or there are cracks where the pieces meet; one id, or the ink draws the seam
  k.terrain(-190, -150, 110, DOOR, 6, h, { mat, id: 0.37 }); k.terrain(20, DOOR, 110, end, 6, h, { mat, id: 0.37 }); k.terrain(-190, DOOR, -28, end, 6, h, { mat, id: 0.37 }); k.terrain(-28, DOOR, -22, DOOR + 18, 6, h, { mat, id: 0.37 }); // the slide passes close under the sphinx here
  k.deco(() => k.ball(2.4, { mat, at: [-28.4, -0.9, 101.6], scale: [1.3, 0.6, 1.7], id: 0.37 })); // a little drift where they end beside its haunch
  // farther out: coarse and only to look at, tucked a little under the fine sand
  // in patches small enough to stay whole (the kit cuts anything bigger into hundreds of pieces)
  const patch = (x0: number, z0: number, nx: number, nz: number, c: number) => { for (let i = 0; i < nx; i += 15) for (let j = 0; j < nz; j += 15) k.terrain(x0 + i * c, z0 + j * c, x0 + Math.min(nx, i + 15) * c, z0 + Math.min(nz, j + 15) * c, c, far, { mat }); };
  k.deco(() => { patch(-1120, -888, 45, 15, 50); patch(98, -140, 21, 24, 48); patch(-1186, -140, 21, 24, 48); patch(-240, PYR.z + PYR.b - 10, 10, 11, 48); });
}

// ------------------------------------------------------------------------------------------------ the sacred lake

const LAKE = { x: -56, z: -12, rx: 27.5, rz: 51 };
/** Below 1 = in the lake. */
const shore = (x: number, z: number): number => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
/** The straight line across it: jetty, solar barque, jetty. `at(t)` = t units along. */
const LINE = { x: -69.5, z: 52, yaw: 166 };
export const across = (t: number, side = 0, y = 0): V3 => { const a = (LINE.yaw * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); return [LINE.x + s * t - c * side, y, LINE.z + c * t + s * side]; };
export const DECK = 2.4;
export const pierPts = (): P.Pt[] => [across(83), across(93), across(103), [-39.5, 0, -61], [-30, 0, -67.5], [-19, 0, -67], [-10.5, 0, -61.5]].map((q, i) => ({ p: [q[0], [1.1, 1.1, 1.1, 0.9, 0.55, 0, 0][i], q[2]] as V3, w: 4 }));

/** Everybody else walks round the lake. The boat of the sun is moored across it, exactly where a cat in a hurry needs it. */
export function lake(k: TrackKit): void {
  k.cyl(1, 0.4, { mat: 'pool', at: [LAKE.x, -2.4, LAKE.z], scale: [LAKE.rx * 1.06, 1, LAKE.rz * 1.06], sides: 48 });
  const plank = (pts: P.Pt[]) => { k.road(pts, { mat: 'wood', thick: 0.6 }); k.deco(() => { for (const f of k.curve(pts, { step: 7 }).frames) for (const s of [-1, 1]) { const x = f.pos.x + f.right.x * s * 4.1, z = f.pos.z + f.right.z * s * 4.1; if (z > -34 || Math.hypot(x + 47.5, z + 34) < 37.5) k.cyl(0.45, 5.4, { mat: 'wood', at: [x, f.pos.y - 4.2, z], sides: 7 }); } }); }; // no posts in the road
  plank([[-4, 1.95], [5, 1.6], [12, 1.5], [17, 2.05], [21, 3]].map(([t, y]) => ({ p: across(t, 0, y), w: 4 }))); // it rises like a boarding plank: at racing speed it throws you across, slower cats have to leap
  plank([...pierPts().slice(0, 5), { p: [-23.4, 0.36, -68.6], w: 3.7 }]); // the planks end just inside the kerb: the last bend belongs to those who come round it
  k.extrude([[-56, -0.6], [-36, 0.55], [-32, 0.3], [-32, -2], [-56, -2]], 8.4, { mat: 'dune', at: [0, 0, -66.1] }); // sand has drifted against the pier, so that nobody who cuts the corner runs into its side
  k.mover('barque', { motion: (t, p, q) => { p.set(...across(51, 0, DECK + 0.22 * Math.sin(t * 1.1))); const a = (LINE.yaw * Math.PI) / 360; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => barque(k) });
}

/** The boat of the sun: 44 of deck, bow and stern curl up into cat tails. Local +z = where it points; the deck lies at y = 0. */
function barque(k: TrackKit): void {
  const half = (z: number): number => 5 * Math.sqrt(Math.max(0.05, 1 - (z / 34) ** 2)) + 0.4, keel = (z: number): number => (Math.abs(z) < 20 ? 0 : ((Math.abs(z) - 20) / 14) ** 2 * 5);
  const hull = Array.from({ length: 15 }, (_, i) => { const z = -32 + (i * 64) / 14; return { p: [0, keel(z), z] as V3, w: half(z) }; });
  k.sweep(hull, (f) => [[-f.w, 0.9], [-f.w * 0.9, -1.4], [-f.w * 0.45, -3.4], [0, -4], [f.w * 0.45, -3.4], [f.w * 0.9, -1.4], [f.w, 0.9]].map(([x, y]): [number, number] => [-x, y]), { mat: 'barque', step: 4, solid: false }); k.box(8.6, 0.6, 44, { mat: 'wood', at: [0, -0.6, 0] });
  k.deco(() => {
    for (const s of [-1, 1]) { k.sweep(hull.map((q) => ({ ...q, p: [s * q.w, q.p[1] + 0.9, q.p[2]] as V3 })), [[-0.35, 0], [0.35, 0]], { mat: 'gold', step: 4 }); k.tube([[0, 4.5, s * 32], [0, 9, s * 36.5], [0, 15, s * 36], [0, 18, s * 32], [0, 16.4, s * 29.4]], (t) => 1.7 - t * 0.7, { mat: 'gold', sides: 9 }); }
    for (const x of [-1, 1]) for (const z of [-7, 7]) k.cyl(0.42, 7.6, { mat: 'gold', at: [x * 4.2, 0, z], sides: 8 }); k.box(10.4, 0.9, 16.4, paint(LAPIS, [0, 7.4, 0])); k.box(11, 0.5, 17, { mat: 'gold', at: [0, 8.2, 0] }); k.ball(3.2, { mat: 'goldGlow', at: [0, 11.8, 0], scale: [1, 1, 0.35] }); // the sun rides on the roof
    for (const x of [-1, 1]) for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) k.tube([[x * 4.8, 1.2, -13 + i * 5.2], [x * 9.4, -3, -14.5 + i * 5.2]], 0.24, { mat: 'wood', sides: 5, straight: true });
  });
}

/** Everything that makes the horizon Egyptian. The pyramids have ears as well. */
export function horizon(k: TrackKit): void {
  k.deco(() => {
    for (const [x, z, b, h] of [[-520, 560, 170, 135], [560, 700, 210, 160], [350, 380, 70, 54], [70, -640, 150, 122], [330, -560, 88, 70], [-60, -900, 230, 186]] as const) {
      k.add(pyr(b, h), { mat: 'pyramid', at: [x, -4, z], tint: 1.04 }); k.add(pyr(b * 0.12, h * 0.12), { mat: 'gold', at: [x, h * 0.885 - 4, z] });
      for (const s of [-1, 1]) k.cone(b * 0.05, b * 0.14, { mat: 'gold', sides: 4, at: [x + s * b * 0.05, h * 0.93 - 4, z], rot: [0, 45, -s * 14] });
    }
  });
  const palms: [number, number, number, number][] = [[31, 24, 0.5, 200], [48, -2, 0.62, 90], [-28, -28, 0.55, 20], [40, 34, 0.5, 300], [-131, -44, 0.62, 100], [-119, -4, 0.5, 200], [-27, 34, 0.52, 40], [-30, 49, 0.62, 140], [-27.5, 4, 0.5, 260], [-112, 60, 0.55, 10], [60, -40, 0.7, 60], [-33, -98, 0.6, 150], [-20, -98, 0.55, 250]];
  palms.forEach(([x, z, s, r], i) => N.palm(k, [x, groundAt(x, z), z], { scale: s, rot: r, seed: i % 3 }));
}
const groundAt = (x: number, z: number): number => (Math.abs(x) < 34 && z > -30 ? -0.6 : Math.max(-1.5, duneHeight(x, z) * 0.6) - 0.6);

function pyr(b: number, h: number) { const q = b * Math.SQRT2; return cone4(q, h); }
const cone4 = (r: number, h: number) => { const s = cylShape(r, h, { r2: 0, sides: 4, flat: true }); const c = Math.SQRT1_2; for (let i = 0; i < s.p.length; i += 3) { const x = s.p[i], z = s.p[i + 2]; s.p[i] = (x + z) * c; s.p[i + 2] = (z - x) * c; const nx = s.n[i], nz = s.n[i + 2]; s.n[i] = (nx + nz) * c; s.n[i + 2] = (nz - nx) * c; } return s; };

// ------------------------------------------------------------------------------------------------ the avenue

/** A pedestal, and a cat to lie on it, looking along +z. About 7 x 13, 9 high. */
export function sphinxProp(k: TrackKit): void {
  k.prop('pedestal', () => { k.box(8, 3.6, 15, { mat: 'block' }); k.box(8.8, 0.8, 15.8, paint(CREAM, [0, 3.4, 0])); });
  k.prop('sphinx', () => {
    const S = '#ffe2a6';
    k.deco(() => {
      k.group({}, () => {
        k.ball(1, { ...paint(S, [0, 2.1, -2.2]), scale: [2.7, 2.4, 4.6], seg: 14 }); for (const s of [-1, 1]) { k.ball(1, { ...paint(S, [s * 2, 1.7, -4.4]), scale: [1.4, 1.9, 2.3], seg: 10 }); k.box(1.5, 1.4, 6.6, { ...paint(S, [s * 1.45, 0, 4]), round: 0.6 }); }
        k.ball(1, { ...paint(S, [0, 2.8, 1.8]), scale: [2.4, 2.9, 2.2], seg: 12 });
        k.lathe([[4, 2.4], [3.7, 4], [3.2, 5.8], [2.7, 7.3], [1.8, 8.4], [0, 8.8]], { mat: 'nemes', at: [0, 0, 1.1], scale: [1, 1, 0.68], sides: 18, uvRot: 90 }); for (const s of [-1, 1]) k.box(1.5, 4.2, 0.9, { mat: 'nemes', at: [s * 2.1, 1.7, 2.9], rot: [6, 0, s * 7], round: 0.3, uvRot: 90 }); k.box(4.3, 0.6, 0.5, { mat: 'gold', at: [0, 7.5, 3.1], rot: [-20, 0, 0], round: 0.2 });
        k.ball(1, { ...paint(S, [0, 6.5, 2.9]), scale: [2.05, 1.75, 1.7], seg: 14 }); k.ball(1, { ...paint(S, [0, 5.95, 4.3]), scale: [1, 0.7, 0.75], seg: 10 }); k.ball(0.28, paint(CARN, [0, 6.35, 5]));
        for (const s of [-1, 1]) { k.cone(0.95, 2.3, { ...paint(S, [s * 1.2, 7.6, 2.4]), sides: 4, rot: [0, 45, -s * 10] }); k.ball(1, { ...paint(TURQ, [s * 0.95, 6.8, 4.25]), scale: [0.5, 0.36, 0.25], seg: 8 }); k.ball(1, { ...paint(INKY, [s * 0.95, 6.8, 4.45]), scale: [0.13, 0.33, 0.12], seg: 6 }); }
      });
    });
    k.blocker(5.4, 9, 12, { at: [0, -0.2, 0] });
  });
}

export function avenue(k: TrackKit): void {
  // the processional road: pale slabs between two gilded kerbs
  k.box(18.4, 1.2, DOOR + 20.02, { mat: 'avenue', at: [0, -1.2, (DOOR - 20.02) / 2], world: true }); // the dune road ends at -20
  for (const s of [-1, 1]) { k.box(1.5, 1.6, DOOR + 30, { ...paint(LAPIS, [s * 9.9, -1.2, (DOOR - 42) / 2]) }); k.box(0.5, 1.75, DOOR + 30, { ...paint(GOLD, [s * 9, -1.2, (DOOR - 42) / 2]) }); }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * 18.4, z = -27.5 + i * 17.3; k.place('pedestal', { at: [x, -0.6, z], rot: -s * 90 }); if (i === 3 && s < 0) gone(k, x, z); else k.place('sphinx', { at: [x, 3.6, z], rot: -s * 90 }); }
  papyrus(k);
  // the finish line: two obelisks and a linen banner
  for (const s of [-1, 1]) obelisk(k, [s * 13.4, -0.6, 0], 24);
  k.deco(() => { k.tube([[13.4, 24.4, 0], [6, 22.6, 0], [0, 22, 0], [-6, 22.6, 0], [-13.4, 24.4, 0]], 0.16, { mat: 'gold', sides: 6 }); for (let i = 0; i < 9; i++) { const x = 11 - i * 2.75, y = 21.9 + (x / 13.4) ** 2 * 2.4; k.extrude([[-1, 0], [1, 0], [0, -2.3]], 0.12, { ...paint([CARN, CREAM, LAPIS, GOLD, TURQ][i % 5], [x, y, 0]) }); } });
  k.box(14.9, 0.05, 1.3, { ...paint(CARN, [0, 0, 0.6]) }); k.box(14.9, 0.05, 1.3, { ...paint(LAPIS, [0, 0, -0.9]) }); // from one painted border to the other: they are just as high
}

/** An oval bed of papyrus round the first pedestal on the inside of the last bend. Whoever cuts the corner over the sand would run flat into the pedestal; the rim turns him aside like the bow of a ship. */
function papyrus(k: TrackKit): void {
  const x = -18.4, z = -31.5, a = 7.7, b = 12.5, oval = (r: number, y: number): P.Pt[] => Array.from({ length: 36 }, (_, i) => { const t = (i / 36) * Math.PI * 2; return { p: [x + Math.cos(t) * (a + r), y, z + Math.sin(t) * (b + r)] as V3 }; });
  k.cyl(1, 3.2, { mat: 'block', surf: 'slick', at: [x, -1.6, z], scale: [a, 1, b], sides: 44 }); k.sweep(oval(-0.3, 1.6), [[-0.6, 0], [-0.6, 0.5], [0.6, 0.5], [0.6, 0], [-0.6, 0]], { ...paint(CREAM, [x, 1.6, z]), surf: 'slick', closed: true, step: 1.5, smooth: false });
  for (const [t, r, s] of [[-90, 0.72, 0.36], [-62, 0.66, 0.3], [-118, 0.66, 0.32], [-142, 0.72, 0.36], [-38, 0.72, 0.28], [70, 0.86, 0.26], [112, 0.86, 0.3]] as const) { const q = (t * Math.PI) / 180; N.reeds(k, [x + Math.cos(q) * a * r, 1.6, z + Math.sin(q) * b * r], { scale: s, rot: t * 3, seed: Math.abs(t) % 3 }); }
}

/** One of the eight has been lying there for four thousand years and has gone to see about some fish. */
function gone(k: TrackKit, x: number, z: number): void {
  k.group({ at: [x + 3.4, 3.6, z], rot: 158 }, () => { k.deco(() => { for (const s of [-1, 1]) k.box(0.4, 5.2, 0.4, { mat: 'wood', at: [s * 3.4, 0, -0.3], rot: [-6, 0, 0] }); k.box(8.6, 4, 0.3, { mat: 'linen', at: [0, 1.7, 0] }); for (const y of [1.6, 5.4]) k.box(9, 0.4, 0.5, { mat: 'wood', at: [0, y, 0] }); }); k.sign({ at: [0, 3.7, 0.2], size: [7.8, 3.2], text: 'BACK IN\n5 MINUTES', fg: '#7a2a1c', font: 'serif' }); });
  const lie: V3 = [-41, -0.7, 35], rot = 200, h = landscape(k); k.place('sphinx', { at: lie, rot });
  k.deco(() => {
    // it left by the back: paw prints across the sand, as wide apart as its legs
    const way = k.curve([{ p: [x - 8.5, 0, z + 1] }, { p: [-31, 0, 27.5] }, { p: [-35.4, 0, 33.4] }, { p: [-36.4, 0, 41] }, { p: [-38.2, 0, 44] }], { step: 1.7 }).frames;
    way.forEach((f, i) => { const s = i % 2 ? 1 : -1, px = f.pos.x + f.right.x * s * 1.3, pz = f.pos.z + f.right.z * s * 1.3; k.group({ at: [px, h(px, pz) - 0.12, pz], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI }, () => { k.cyl(0.62, 0.3, { ...paint('#c98f4e', [0, 0, 0]), sides: 10 }); for (const t of [-0.75, -0.26, 0.26, 0.75]) k.cyl(0.24, 0.3, { ...paint('#c98f4e', [t, 0, 0.95 - Math.abs(t) * 0.42]), sides: 7 }); }); });
    // a rod, a float, and what has bitten so far: one sandal
    k.group({ at: lie, rot }, () => {
      const tip: V3 = [-1.2, 8.2, 19]; k.tube([[0.4, 1, 6.4], [-0.3, 4.4, 12], tip], (t) => 0.26 - t * 0.16, { mat: 'wood', sides: 6 }); k.tube([tip, [-1.25, 2, 19.2], [-1.3, -1.3, 19.3]], 0.05, { ...paint('#fffaf0', [0, 0, 0]), sides: 4 }); k.ball(0.5, paint(CARN, [-1.3, -1.2, 19.3])); k.ball(0.4, paint(CREAM, [-1.3, -0.85, 19.3]));
      k.cyl(1.2, 1.8, { mat: 'wood', at: [5.4, 0.1, 2.6], r2: 1.45, sides: 12 }); k.torus(1.42, 0.12, { mat: 'gold', at: [5.4, 1.8, 2.6], seg: 14, sides: 5 }); k.box(0.95, 0.24, 2.4, { ...paint('#a8683a', [5.4, 1.5, 2.8]), rot: [-52, 20, 0], round: 0.1 });
    });
  });
}

export function obelisk(k: TrackKit, at: V3, h: number): void {
  k.group({ at }, () => { k.box(5.2, 1.6, 5.2, { mat: 'block' }); k.cyl(2.7, h, { r2: 1.9, sides: 4, flat: true, mat: 'relief', at: [0, 1.6, 0], rot: 45 }); k.cyl(1.9, 2.8, { r2: 0, sides: 4, flat: true, mat: 'gold', at: [0, 1.6 + h, 0], rot: 45 }); });
}

// ------------------------------------------------------------------------------------------------ the great sphinx

/** She lies in front of the pyramid; the road runs between her paws and in at the door in her chest. Local +z looks at the start. */
export function greatSphinx(k: TrackKit, o: { awake?: boolean; paw?: number } = {}): void { // awake from the start, and the paw on that side (+1 = east) is not where it was
  const S = '#ffd896'; k.group({ at: [0, 0, DOOR], rot: 180 }, () => {
    for (const s of [-1, 1]) {
      if (s !== o.paw) k.box(9, 7.4, 46, { ...paint(S, [s * 16.4, -0.6, 21]), round: 2.6 }); if (s !== o.paw) k.box(11.4, 8.6, 13, { ...paint(S, [s * 16.4, -0.6, 42]), round: 3.4 });
      if (s !== o.paw) k.deco(() => { for (const q of [-1.9, 1.9]) k.tube([65, 40, 15, -5, -30, -55].map((a): V3 => { const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180); return [s * 16.4 + q, (a > 0 ? 4.6 : 2.8) + 3.44 * d, 45.1 + 3.44 * c]; }), 0.24, { ...paint('#c08c4c', [0, 0, 0]), sides: 5 }); }); // the lines between her toes
      k.deco(() => { k.ball(1, { ...paint(S, [s * 21, 12, -52]), scale: [12.5, 10, 18], seg: 26 }); k.box(11, 9, 30, { ...paint(S, [s * 33, -1, -38]), round: 3.6 }); k.ball(1, { ...paint(S, [s * 21, 9, -5]), scale: [9, 13, 12], seg: 24 }); }); // hips, hind paws, shoulders: all of them clear of the slide
    }
    // chest with the door
    k.extrude([[-21, -1], [-21, 17], [-15, 23], [15, 23], [21, 17], [21, -1], [9.6, -1], [8.2, 12.6], [-8.2, 12.6], [-9.6, -1]], 9, { mat: 'block', at: [0, 0, -3.5] });
    k.deco(() => { // the frame of the door
      for (const s of [-1, 1]) k.box(1.8, 13.4, 1.6, { ...paint(LAPIS, [s * 9.7, -0.4, 1.2]), rot: [0, 0, s * 6] }); k.box(20.4, 2.2, 1.8, paint(LAPIS, [0, 12.4, 1.2])); k.box(22.4, 0.9, 2.4, { mat: 'gold', at: [0, 14.5, 1.3] });
    });
    // body
    k.sweep([{ p: [0, 0, -2] }, { p: [0, 0, -58] }], (f) => Array.from({ length: 13 }, (_, i): [number, number] => { const a = Math.PI * (1 - i / 12); const g = 1 + 0.12 * Math.sin((f.s / 56) * Math.PI); return [Math.cos(a) * 24 * g, -1 + Math.sin(a) ** 0.7 * 23 * g]; }), { ...paint(S, [0, 0, 0]), step: 4 });
    head(k, S, o.awake);
  });
}

const HEAD: V3 = [0, 26.6, DOOR - 5], HS = 0.84; // centre of her head in the world, and its scale
/** An ear of hers; `at` = its base. */
function ear(k: TrackKit, at: V3, s = 1): void {
  k.cone(6, 10.5, { ...paint('#ffd896', at), sides: 4, rot: [0, 45, -s * 14] }); k.cone(3.9, 7.4, { ...paint(CARN, [at[0] - s * 0.1, at[1] + 0.8, at[2] + 2.1]), sides: 4, rot: [4, 45, -s * 14] });
}

function head(k: TrackKit, S: string, up = false): void {
  const face = (fn: () => void) => k.group({ at: [0, HEAD[1], DOOR - HEAD[2]], scale: HS }, fn); // inside the group of the sphinx: +z = toward the start
  k.deco(() => face(() => {
    k.cyl(11, 12, { ...paint(S, [0, -13, -3]), r2: 9, sides: 20 });
    // the striped cloth: a flared outline, wider at the bottom, with room for the ears
    k.extrude([[-9, 12.6], [0, 14.4], [9, 12.6], [14.6, 7], [17.6, -1], [20.6, -12], [22, -21.5], [12, -21.5], [10.5, -10], [-10.5, -10], [-12, -21.5], [-22, -21.5], [-20.6, -12], [-17.6, -1], [-14.6, 7]], 7, { mat: 'nemes', at: [0, 0, -4], uvRot: 90 });
    for (const s of [-1, 1]) k.box(8, 20, 4, { mat: 'nemes', at: [s * 15.6, -22, 2.4], rot: [5, 0, s * 5], round: 1.4, uvRot: 90 });
    k.ball(1, { ...paint(S, [0, 0, 1]), scale: [14.2, 11.6, 12], seg: 30 });
    k.extrude([[-13.6, 6.4], [-9, 9.6], [0, 11.3], [9, 9.6], [13.6, 6.4], [13.2, 8.8], [8.6, 12], [0, 13.8], [-8.6, 12], [-13.2, 8.8]], 9.5, { mat: 'gold', at: [0, 0, 1.2] });
    // instead of a cobra: a fish, rearing
    k.tube([[0, 11, 5.6], [0, 13.6, 7.4], [0, 16.6, 6.6], [0, 18.4, 7.8]], (t) => 1.5 * (1 - t * 0.35), { mat: 'gold', sides: 9 }); k.ball(1, { mat: 'gold', at: [0, 18.8, 8.6], scale: [1.2, 1.5, 2.1], seg: 12 }); for (const s of [-1, 1]) k.ball(0.42, { ...paint(CARN, [s * 1, 19.3, 9.4]) });
    for (const s of [-1, 1]) {
      k.ball(1, { ...paint(S, [s * 3.5, -3.8, 11.4]), scale: [4.6, 3.6, 4], seg: 16 }); if (s > 0) ear(k, [9.4, 7.6, -0.5]);
      k.ball(1, { ...paint(INKY, [s * 6.3, 2.2, 10.5]), scale: [4, 3, 1.5], seg: 18 }); k.ball(1, { mat: 'eye', at: [s * 6.2, 2.1, 11.2], scale: [3.3, 2.4, 1.5], seg: 18 }); k.ball(1, { ...paint(INKY, [s * 6, 2.1, 12.35]), scale: [0.75, 2.1, 0.8], seg: 10 });
      k.tube([[s * 9.4, 1.7, 10.2], [s * 11.4, 0.4, 8.6], [s * 12.6, 0.2, 7]], 0.5, { ...paint(INKY, [0, 0, 0]), sides: 6 });
      for (const q of [-1, 0, 1]) k.tube([[s * 6.6, -3.6 + q * 0.7, 13.2], [s * 12.5, -3.2 + q * 1.9, 13.6], [s * 18, -4 + q * 3.4, 11.5]], (t) => 0.32 * (1 - t * 0.7), { mat: 'gold', sides: 5 });
    }
    k.ball(1, { ...paint(CARN, [0, -1.6, 15]), scale: [2, 1.3, 1.1], seg: 12 });
    k.ball(1, { ...paint('#5a1f2c', [0, -6.4, 7.6]), scale: [6, 4.4, 5.4], seg: 18 }); // the dark of her mouth, behind the jaw
  }));
  const turn = new Quaternion(0, 1, 0, 0), x1 = new Vector3(1, 0, 0), z1 = new Vector3(0, 0, 1), q0 = new Quaternion(), at = (p: Vector3, x: number, y: number, z: number) => p.set(HEAD[0] - x * HS, HEAD[1] + y * HS, HEAD[2] - z * HS);
  // eyelids: closed for two laps, with the smile of somebody who dreams of fish
  // one ear is awake, always
  k.mover('ear', { solid: false, motion: (t, p, q) => { const u = t % 4.7, v = u < 0.7 ? Math.sin(u * 27) * (1 - u / 0.7) * 0.24 : 0; at(p, -9.4, 7.6, -0.5); q.copy(turn).multiply(q0.setFromAxisAngle(z1, v)); }, build: () => k.group({ scale: HS }, () => ear(k, [0, 0, 0], -1)) });
  k.mover('lids', { solid: false, motion: (_t, p, q, c) => { const u = up ? 1 : awake(c); at(p, 0, u * 1.6, -u * 4.4); q.copy(turn).multiply(q0.setFromAxisAngle(x1, -u * 0.25)); }, build: () => k.group({ scale: HS }, () => { for (const s of [-1, 1]) { k.ball(1, { ...paint(S, [s * 6.3, 2.3, 10.7]), scale: [4.4, 3.4, 2.75], seg: 20 }); k.tube([[s * 2.4, 1.6, 12.4], [s * 4.3, 0.1, 13.05], [s * 6.3, -0.4, 13.2], [s * 8.3, 0.1, 12.95], [s * 10.2, 1.6, 12]], 0.42, { ...paint(INKY, [0, 0, 0]), sides: 7 }); } }) });
  // lower jaw with the false beard of a pharaoh
  k.mover('jaw', { solid: false, motion: (_t, p, q, c) => { at(p, 0, -5.2, 4); q.copy(turn).multiply(q0.setFromAxisAngle(x1, gape(c) * 0.62)); }, build: () => k.group({ scale: HS }, () => { k.ball(1, { ...paint(S, [0, -1.9, 6.2]), scale: [5.4, 2.6, 5.2], seg: 18 }); k.ball(1, { ...paint('#e8837a', [0, -0.2, 7]), scale: [3, 1.1, 3.6], seg: 14 }); k.tube([[0, -3.6, 9.4], [0, -7.4, 10], [0, -10.4, 11.6]], (t) => 1.25 + t * 0.35, { mat: 'nemes', sides: 10 }); }) });
}

// ------------------------------------------------------------------------------------------------ the pyramid

/** `up`: the great steps are run upwards. Then the course they end on is cut out for them: its face stands before the last two steps, no matter downwards, but coming up everybody had to haul himself over it. */
export function pyramid(k: TrackKit, up = false): void {
  const { x, z, b, rise, step } = PYR, n = Math.floor(b / step) - 1, t = step + 3, notch = 12.5; // hollow rings of stone; the shaft comes out through a notch in the south face
  for (let i = -1; i < n; i++) {
    const o = b - i * step, y = i * rise, id = (i & 1) * 0.3 + 0.2, tint = 1 - (i % 3) * 0.025; const south: [number, number][] = i < 0 ? [[-o, -52], [24, o]] : i >= (up ? 3 : 4) && y < 66 ? [[-o, EAST - notch], [EAST + notch, o]] : [[-o, o]];
    for (const [a, c] of south) k.box(c - a, rise, t, { mat: 'pyramid', at: [x + (a + c) / 2, y, z - o + t / 2], world: true, id, tint });
    k.box(o * 2, rise, t, { mat: 'pyramid', at: [x, y, z + o - t / 2], world: true, id, tint }); for (const s of [-1, 1]) k.box(t, rise, o * 2 - t * 2, { mat: 'pyramid', at: [x + s * (o - t / 2), y, z], world: true, id, tint });
  }
  const y = n * rise, o = b - n * step; k.add(cone4(o * Math.SQRT2, o * 0.9), { mat: 'gold', at: [x, y, z] }); k.deco(() => { for (const s of [-1, 1]) k.cone(7, 20, { mat: 'gold', sides: 4, at: [x + s * 7.5, y + 2, z], rot: [0, 45, -s * 12] }); });
}

/** At the feet of the two banisters. */
export const LANDINGS: V3[][] = [[[EAST - 12, 0.04, 90.3], [EAST - 12, 0.06, 80], [EAST - 11.3, 0.46, 70.5]], [[EAST + 12, -0.04, 90.3], [EAST + 11.6, 0, 80], [EAST + 7.4, 0.3, 69]]];
/** Down the face of the pyramid, in the sun at last. `up`: as in `pyramid`; the slab of the terrace ends where the steps do, instead of sticking out over the last one. */
export function greatSteps(k: TrackKit, up = false): void {
  const w = 21, run = STAIR[0] - STAIR[1], z0 = STAIR[0] - (up ? 0 : 1), d = STAIR[0] + 13 - z0;
  k.box(w + 6, 1.4, d, { mat: 'avenue', at: [EAST, TOP - 1.4, z0 + d / 2], world: true, surf: up ? { type: 'sticky', foot: 'stone' } : undefined /* or cats hop over the crest and off the golden wall behind it */ }); k.box(w + 6, TOP - 1.4, 9, { mat: 'pyramid', at: [EAST, 0, STAIR[0] + 4.5], world: true });
  k.deco(() => k.box(w + 6, 0.1, d - 0.1, { mat: 'avenue', at: [EAST, TOP - 0.05, z0 + d / 2 + 0.05], world: true })); // the course of the pyramid behind it is exactly as high as the terrace
  k.stairs({ mat: 'avenue', w, rise: TOP, run, steps: 40, at: [EAST, 0, STAIR[1]] });
  for (const s of [-1, 1]) {
    k.group({ at: [EAST + s * (w / 2 + 1.5), 0, STAIR[1]] }, () => { k.wedge(3, TOP + 1.6, run, { mat: 'pyramid', h0: 1.6, at: [0, 0, run / 2] }); });
    k.rail([[EAST + s * (w / 2 + 1.5), TOP + 1.9, STAIR[0] - 1], [EAST + s * (w / 2 + 1.5), 1.9, STAIR[1] + 1]], { mat: 'gold', r: 0.4, straight: true });
  }
  // whoever slides down a banister deserves a landing: flagstones instead of deep sand, and a sun disc (tomb_ways). One leads back onto the road, the other towards the boat
  for (const q of LANDINGS) k.road(q.map((p) => ({ p, w: 2.7 })), { mat: 'block', thick: 0.9 });
}

export function duneRoad(k: TrackKit): ReturnType<TrackKit['road']> {
  const way = k.road(P.dunePts(), { mat: 'avenue', thick: 0.8, curb: 'block', curbH: 0.35, curbW: 0.9 });
  // On the outside of the last bend a wall rises from the sand and joins the row of pedestals: whoever comes round too wide slides along it into the avenue, and nobody meets the first pedestal head-on.
  const bend = way.frames.filter((f) => f.pos.x > -44 && (f.pos.z < -31 || f.pos.z > 1e3)).map((f): P.Pt => ({ p: [f.pos.x, f.pos.y, f.pos.z], w: f.w })); bend.push({ p: [0, 0, -31.2], w: 9 }); // right into the pedestal, and behind its front: one step short of it there was a gap, and a hollow under the drift behind it
  const L = k.curve(bend, { step: 2 }).length, out = (s: number): number => 8.5 + 1.35 + 0.9 * P.smooth((s - L + 7) / 6), top = (s: number): number => 0.1 + 2.95 * P.smooth(s / 18);
  k.sweep(bend, (f) => { const h = top(f.s), x = out(f.s); return [[-x - 1.6, h], [-x, h], [-x, -3]]; }, { mat: 'block', surf: 'slick', step: 2, smooth: false, caps: true });
  k.sweep(bend, (f) => { const h = top(f.s) - 0.15, x = out(f.s); return [[-x - 1.6, h], [-x - 1.6, h + 0.8], [-x + 0.3, h + 0.8], [-x + 0.3, h], [-x, h]]; }, { ...paint(CREAM, [0, 0, 0]), surf: 'slick', step: 2, smooth: false, caps: true });
  // The desert has piled up behind it and against the pedestal: whoever flew over the wall runs up the drift and is back on the road
  k.sweep(bend, (f) => { const g = P.smooth(f.s / 14), e = P.smooth((f.s - L + 17) / 15), x = out(f.s); return [[-x - 17, -2.4], [-x - 10, P.mix(-1.8, P.mix(-0.5, 2.7, e), g)], [-x - 5, P.mix(-1.6, P.mix(top(f.s) - 1.5, 3.1, e), g)], [-x - 1.5, P.mix(-1.4, top(f.s) + 0.58, g)]]; }, { mat: 'dune', id: 0.37, step: 3 });
  return way;
}
