// Needle Drop, what the main road is made of. Every part takes its place as a parameter: the B-Side is built from the same pieces.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BUTTON, CAP, DESK, EQ, FLIGHT, GAP, MIXER, ONE, PADS, RPM, RUNWAY, RUSH, SLAB, SPEAKER, TWO, arc, at, beats, frac, node, type Deck } from './needle_plan.ts';

/** Two strokes back and forth, every eight beats: what the paw does to the floor. Degrees. */
export const scratch = (t: number, c: MotionContext): number => { const x = frac(beats(t, c) / 8) * 8; return x < 4 ? (3.2 + 1.2 * F.ease(0, 2, c.finalT)) * Math.sin(x * Math.PI) * Math.sin((x / 4) * Math.PI) : 0; };

/** A turntable: the record, what lies on its middle so that nobody runs straight across, and the sloping rim of the platter. */
export function deck(k: TrackKit, name: string, d: Deck, middle: () => void, scratched = false): void {
  k.cyl(d.r + 3.4, d.y - 0.06, { mat: 'platter', top: 'paint', tint: '#ffb070', at: [d.x, 0, d.z], r2: d.r + 0.2, sides: 72 });
  F.record(k, name, { at: [d.x, d.y, d.z], r: d.r, rpm: RPM, last: RPM * RUSH, thick: 0.4, mat: 'vinyl', ...(scratched ? { swing: scratch } : {}), build: () => { middle(); k.blocker(d.puck * 1.2, 26, d.puck * 1.2, { at: [0, 0, 0] }); } });
}
/** The velvet brush that keeps a record clean and a race honest: from the label out to the side `yaw`. */
export function brush(k: TrackKit, d: Deck, side: 1 | -1, to: number): void { const x0 = d.x + side * (d.puck + 0.6), L = Math.abs(to - x0); k.box(L, 18, 5, { mat: 'cushion', tint: '#d8264f', surf: 'slick', at: [(x0 + to) / 2, d.y + 0.15, d.z] }); }

/** The low brush: lies across the road, and the record goes on underneath. */
export function lowBrush(k: TrackKit, d: Deck, a: number): void { k.group({ at: at(d.x, d.z, d.road, a, d.y + 0.04), rot: a - 90 }, () => { for (const q of [-1, 1]) k.wedge(18, 0.55, 5, { mat: 'paint', tint: '#d8264f', at: [0, 0, q * 2.5], rot: q > 0 ? 180 : 0 }); k.box(18, 0.1, 0.8, { mat: 'lamp', tint: '#ffd9a0', at: [0, 0.5, 0], solid: false }); }); }

export function desk(k: TrackKit): void { k.box(DESK.x * 2, 14, DESK.z1 - DESK.z0, { mat: 'desk', at: [0, -14, (DESK.z0 + DESK.z1) / 2] }); k.box(DESK.x - MIXER.x, 14, DESK.z2 - DESK.z1, { mat: 'desk', at: [(DESK.x + MIXER.x) / 2, -14, (DESK.z1 + DESK.z2) / 2] }); }

export function runway(k: TrackKit): Road {
  const R = RUNWAY, y = R.y, q = (p: V3, w = R.w) => ({ p, w });
  // the barrier in front of the crowd, on the outside of both turns: into the first one gets fresh from the cannon, into the second in a crowd of eight
  const barrier = (B: V3[]) => B.slice(1).forEach((b, i) => { const a = B[i], o = { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.6, (a[2] + b[2]) / 2] as V3, rot: (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI }, L = Math.hypot(b[0] - a[0], b[2] - a[2]); k.box(0.7, 2.6, L + 0.1, { ...o, mat: 'gloss', tint: '#5a4cae', surf: 'slick' }); k.box(0.8, 0.4, L - 0.5, { ...o, at: [o.at[0], o.at[1] + 2.6, o.at[2]], mat: 'lamp', tint: i % 2 ? '#ff3dc4' : '#27d3d9', solid: false }); });
  barrier(arc(R.x + R.turn, R.back, R.turn + R.w + 0.4, -84, 84, y, y, 12)); barrier(arc(-R.r, R.bend, R.r + R.w + 0.4, 78, 140, y, y - 0.4, 11));
  return k.road([q([R.x, y, R.land]), q([R.x, y, 216]), ...arc(R.x + R.turn, R.back, R.turn, -90, 90, y, y, 20).map((p) => q(p)), q([0, y, 222]), q([0, y, 196]), ...arc(-R.r, R.bend, R.r, 90, 140, y, y - 0.4, 17).map((p) => q(p)), q([-28, 3, 131.7]), q([-44, 0.8, 118.3]), q([-52, 0.05, 111.6])], { mat: 'runway', thick: 1.2, side: 'panel' });
}

/** Lamps laid over the desk, so that the road never stops where there is no record under it. Flat: nobody trips over them. */
export function lamps(k: TrackKit, along: V3[], w: number): void { k.road(along.map((p) => ({ p: [p[0], p[1] + 0.05, p[2]] as V3, w })), { mat: 'runway', side: 'panel', thick: 0.06 }); }

/** `back`: for whoever comes from the other side, the way out of the pit is at its other end. `wallEnd`: how far the wall with the meters goes. */
export function mixer(k: TrackKit, o: { back?: boolean; wallEnd?: number } = {}): void {
  const M = { ...MIXER, wallEnd: o.wallEnd ?? MIXER.wallEnd }, w = M.x * 2, slab = (z0: number, z1: number) => k.box(w, M.y, z1 - z0, { mat: 'gloss', top: 'panel', tint: '#8f86e0', at: [0, 0, (z0 + z1) / 2] });
  slab(M.z0, GAP.z0); slab(GAP.z1, M.z1); k.box(w, GAP.y, GAP.z1 - GAP.z0, { mat: 'gloss', top: 'circuit', at: [0, 0, (GAP.z0 + GAP.z1) / 2] });
  k.box(14.05, M.y, 39.9, { mat: 'gloss', tint: '#8f86e0', top: 'panel', at: [-M.x - 7, 0, -75.95] }); // the arm of deck one stands on this, and the headband ends on it
  k.box(0.5, M.y - 0.3, 21, { mat: 'carpet', at: [-M.x - 14.2, 0, -78] }); k.box(0.5, M.y - 0.3, 15, { mat: 'carpet', at: [-M.x - 0.2, 0, -45.5] }); // whoever slips off that arm claws up here, on either side of it
  k.wedge(w - 4, M.y - GAP.y, 22, { mat: 'panel', at: [-1, GAP.y, o.back ? GAP.z0 + 11 : GAP.z1 - 11], rot: o.back ? 180 : 0 }); // whoever falls in runs up here
  k.box(M.x - M.wall, M.top, M.wallEnd - M.z0, { mat: 'paint', tint: '#5b4fc4', at: [(M.x + M.wall) / 2 + 0.06, 0, (M.wallEnd + M.z0) / 2] });
}

export type Version = 'funk' | 'cats' | 'chip';
/** Three rows of pads (drums, band, tune), three columns (who plays it). Every hop lasts about a beat. */
export function pads(k: TrackKit, o: { at: V3; rot?: number; size?: number } = { at: [PADS.x, MIXER.y, PADS.z0] }): void {
  const s = o.size ?? PADS.size, C: [Version, string][] = [['funk', '#ff9a2b'], ['cats', '#ff3dc4'], ['chip', '#41e07a']];
  k.group({ at: o.at, rot: o.rot ?? 0 }, () => (['drums', 'music', 'lead'] as const).forEach((layer, r) => C.forEach(([v, color], c) => { const p: V3 = [(1 - c) * s, 0, (r + 0.5) * s]; k.box(s - 1.2, PADS.y, s - 1.2, { mat: 'lamp', tint: color, at: p, surf: { type: 'bounce', power: PADS.power } }); k.zone('trigger', [p[0], 2.5, p[2]], [s - 1, 5, s - 1], { name: `my-music:${layer}:${v}` }); })));
}

/** Fader caps that glide to and fro over the open mixer, both together. On the last lap both stand where nothing is left to leap over. */
export function sliders(k: TrackKit): void {
  const L = 21, cap = (name: string, x: number, z: number, last: number, tint: string) => k.mover(name, { motion: (t, p, q, c) => { const up = F.ease(0, 2, c.finalT); p.set(x, MIXER.y, z + 2.5 * (1 - up) * Math.sin((beats(t, c) / 8) * Math.PI * 2) + (last - z) * up); q.identity(); }, build: () => {
    k.box(12, 1.6, L, { mat: 'gloss', tint, at: [0, -1.6, 0] }); k.box(12.04, 0.5, 1.4, { mat: 'lamp', at: [0, -0.48, 0], solid: false });
    for (const q of [-1, 1]) { k.box(12.3, 0.5, 0.8, { mat: 'lamp', tint, at: [0, -0.52, q * (L / 2 - 0.42)], solid: false }); for (let i = 1; i < 5; i++) k.box(10, 0.1, 0.5, { mat: 'paint', tint: '#ffffff', at: [0, -0.06, q * (1.2 + i * 1.6)], solid: false }); }
  } });
  cap('slider A', CAP.a, GAP.z0 + L / 2 + 2.7, GAP.z0 + L / 2 + 1.8, '#ff4565'); cap('slider B', CAP.b, GAP.z1 - L / 2 - 2.7, GAP.z1 - L / 2 - 2.4, '#ffd23f');
}

/**
 * The speaker one climbs, because it is covered in carpet like all of them, and the case behind it that carries on to the equaliser.
 * `plain`: no lamps on it and no stack beside it.
 */
export function speaker(k: TrackKit, o: { plain?: boolean } = {}): void {
  const S = SPEAKER; k.group({ at: S.at, rot: S.yaw }, () => { k.box(S.w, S.h, S.d, { mat: 'carpet', at: [0, 0, -S.d / 2] }); });
  k.box(25, S.h - 0.05, 38, { mat: 'panel', at: [27.5, 0, EQ.z + 7] });
  if (o.plain) return;
  lamps(k, [[43, S.h, -98.6], [36, S.h, -99.8], [26, S.h, -101.6], [15.3, S.h, -103]], 6.4);
  k.box(18, 44, 10.5, { mat: 'gloss', surf: 'slick', tint: '#5b4fc4', at: [39.5, 0, -123] }); // the stack beside it: nobody gets behind the equaliser
}
/** How far a bar jumps on the beat: quick, but not at once, for whoever leaps off it takes its speed along. */
export const leap = (t: number, c: MotionContext, i: number): number => { const x = frac((beats(t, c) - i * 0.5) / 2) * 2; return 1.3 * F.ease(0, 0.32, x) * (1 - F.ease(0.4, 1.9, x)); };
/** `way` -1: the arrows on the bars point down the stairs. `pane`: how far the glass behind them goes. */
export function equaliser(k: TrackKit, way: 1 | -1 = 1, pane = 48): void {
  const E = EQ; for (let i = 0; i < E.n; i++) { const h = E.y0 + E.step * (i + 1), x = E.x0 - E.w * (i + 0.5); k.mover(`bar ${i}`, { motion: (t, p, q, c) => { p.set(x, h + leap(t, c, i) - 0.2, E.z); q.identity(); }, build: () => { k.box(E.w - 0.02, h - 0.4, E.d, { mat: 'led', tint: ['#41e07a', '#ffd23f', '#ff9a2b', '#ff4565'][i], at: [0, -h, 0] }); k.box(E.w - 0.02, 0.4, E.d, { mat: 'gloss', tint: '#5b4fc4', at: [0, -0.4, 0] }); for (const q of [-1, 1]) k.box(0.7, 0.1, E.d - 1, { mat: 'lamp', tint: ['#41e07a', '#ffd23f', '#ff9a2b', '#ff4565'][i], at: [q * (E.w / 2 - 0.6), 0.02, 0], solid: false }); k.box(E.w - 1, 1.7, 0.5, { mat: 'glass', at: [0, 0, E.d / 2 - 0.3] }); for (const q of [-1, 1]) for (const x of [-3, 3]) k.box(5.4, 0.1, 1.2, { mat: 'lamp', tint: ['#41e07a', '#ffd23f', '#ff9a2b', '#ff4565'][i], at: [x, 0.02 + q * 0.012, q * 1.7], rot: q * -42 * way, solid: false }); } }); }
  k.box(pane - BUTTON.x + 12, BUTTON.y + 8, 1.2, { mat: 'glass', at: [(pane + BUTTON.x - 12) / 2, 0, E.z - E.d / 2 - 0.65] }); // between the DJ and those who arrive too fast
  k.box(22, BUTTON.y, E.d + 3.8, { mat: 'panel', at: [BUTTON.x - 1.5, 0, BUTTON.z] }); lamps(k, [[BUTTON.x + 9.3, BUTTON.y, BUTTON.z], [BUTTON.x + 3, BUTTON.y, BUTTON.z], [BUTTON.x - 12, BUTTON.y, BUTTON.z]], 8.6); k.cyl(7, 1, { mat: 'lamp', tint: '#ff2a4a', at: [BUTTON.x - 2, BUTTON.y, BUTTON.z], r2: 6.4 });
}

export function arm(k: TrackKit, along: V3[], w: number): Road { return k.road(along.map((p, i) => ({ p, w: i === 0 ? w + 1 : w })), { mat: 'arm', side: 'metal', thick: 1.2, surf: 'road' }); }
/** Closes the space under a road that climbs, from `s0` to `s1` along it, so that nobody creeps in and hits his head. `side` 0 = all of it, 1 or -1 = only a skirt along that edge. */
export function skirt(k: TrackKit, R: Road, s0: number, s1: number, o: { mat: string; tint?: string; side?: 0 | 1 | -1 }): void {
  const q = o.side ?? 0, edge = (s: number) => { const f = R.at(s); return { p: f.pos.clone().addScaledVector(f.right, q * f.w), w: f.w, x: f.right.x * q, z: f.right.z * q }; };
  for (let s = s0; s < s1; s += 9) { const a = edge(s), c = edge(Math.min(s1, s + 9)), h = Math.min(a.p.y, c.p.y) - 1.3; if (h > 0.4) k.box(q ? 0.6 : a.w * 2 - 0.4, h, Math.hypot(c.p.x - a.p.x, c.p.z - a.p.z) + 0.3, { mat: o.mat, tint: o.tint, surf: 'slick', at: [(a.p.x + c.p.x) / 2 - a.x * 0.4, 0, (a.p.z + c.p.z) / 2 - a.z * 0.4], rot: (Math.atan2(c.p.x - a.p.x, c.p.z - a.p.z) * 180) / Math.PI }); }
}

export function mainRoute(k: TrackKit, run: Road, one: Road): void {
  const R = RUNWAY, rw = run.nodes(12), y = ONE.y, i0 = rw.reduce((b, n, i) => (Math.abs(n.p[0]) < 2 && Math.abs(n.p[2] - R.line) < Math.abs(rw[b].p[2] - R.line) ? i : b), 0);
  const tail = rw.slice(0, i0), head = rw.slice(i0 + 1), M = MIXER.y, S = SPEAKER, E = EQ, up = (d: number): V3 => { const a = (S.yaw * Math.PI) / 180; return [S.at[0] + Math.sin(a) * d, 0, S.at[2] + Math.cos(a) * d]; };
  const lap: RouteNode[] = [node([0, R.y, R.line], 9, { tag: 'line' }), ...head.map((q, i) => ({ ...q, w: 8, ...(i === 0 ? { tag: 'surf' } : {}) })),
    node([-74, 0, 93], 8, { tag: 'deck1' }), node([-92, y, 78], 8), ...arc(ONE.x, ONE.z, ONE.road, -40, -165, y, y, 18).map((p, i) => node(p, 7.5, i === 3 ? { tag: 'west' } : {})), node([-104, y, -52], 6),
    ...one.nodes(11).slice(0, -1).map((q, i) => ({ ...q, w: 5, ...(i === 0 ? { tag: 'arm1' } : {}) })), node([-26, M, -61], 6, { tag: 'plaza' }), node([-15, M, -54.5], 7), node([-8, M, -45], 7),
    node([-6, M, -36], 7, { tag: 'pads' }), node([-6, M + 0.5, -20], 7), node([-6, M + 0.5, -4], 7), node([-9, M, 11], 6, { tag: 'gap', jump: 'tap' }), node([CAP.a, M, 25], 5), node([CAP.a - 1.5, M, 35.5], 5, { jump: 'tap' }), node([CAP.b, M, 48], 5), node([CAP.b - 0.8, M, 58], 5, { jump: 'tap' }), ...SLAB.map((p, i) => node(p, 7, i === 0 ? { tag: 'slab' } : i === SLAB.length - 1 ? { air: true, tag: 'cross' } : {})),
    node([62, 0, 88], 8), node([88, y, 72], 7.5, { tag: 'deck2' }), ...arc(TWO.x, TWO.z, TWO.road, 25, 145, y, y, 18).map((p, i) => node(p, 7, i === 3 ? { tag: 'east' } : i === 5 ? { tag: 'far' } : {})),
    node([102, 0, -68], 7.5), node(up(24), 7), node(up(8), 6), node(up(0.7), 4, { climb: true }), node(up(-8).map((v, i) => (i === 1 ? S.h : v)) as V3, 5, { tag: 'stack' }), node([27, S.h, -101], 5, { tag: 'rim' }),
  ];
  for (let i = 0; i < E.n; i++) { const x = E.x0 - E.w * i, h = E.y0 + E.step * i; const z = E.z + Math.max(0, 4 - i * 2); lap.push(node([x + 7, h + (i ? 0.3 : 0), z], 5, { jump: 'hold' }), node([x - 5.5, h + E.step + 0.3, z - (i < 2 ? 1 : 0)], 5, i === 1 ? { tag: 'half' } : {})); }
  lap.push(node([E.x0 - E.w * E.n + 9, BUTTON.y + 0.3, E.z], 5, { tag: 'top' }), node([BUTTON.x + 6, BUTTON.y, BUTTON.z], 5, { air: true }), ...FLIGHT.slice(0, -1).map((p) => node(p, 5, { air: true })), node([R.x, R.y, R.land + 16], 7, { tag: 'landing' }), ...tail.filter((q) => q.p[2] > R.land + 25));
  k.main(lap); k.zone('cannon', [BUTTON.x - 1, BUTTON.y + 4, BUTTON.z], [13, 9, 20], { path: FLIGHT, power: 3 });
}
