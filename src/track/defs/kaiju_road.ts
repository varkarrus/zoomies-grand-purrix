// Fifty-Foot Kittens, the ground: land, streets, dock, stadium terraces, elevated line, Broadcasting House and its scratching post, the bay bridge.
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import { FRONT, stretches, type TownPlan } from './kaiju_places.ts';
import { arc, BAY, beside, boulevard, bridge, DOCK, downtown, HOUSE, lineA, lineB, POST, type Pt, SEA, spiral, terraces } from './kaiju_plan.ts';

/** A piece of level ground with vertical edges, from its outline in x and z. */
export function land(k: TrackKit, outline: [number, number][], top: number, deep: number, mat = 'pave', side = 'under'): void {
  k.extrude(outline, deep, { mat: side, top: mat, at: [0, top - deep / 2, 0], rot: [90, 0, 0], world: true });
}
/** The body of a street for cats, with a kerb one can slide along; what lies on it comes from `pave`. `deck` = it hangs in the air and has something to show from below. */
export function street(k: TrackKit, pts: Pt[], o: { deck?: boolean; kerb?: number; thick?: number; step?: number } = {}): Road {
  return k.road(pts, { mat: 'street', only: 'collision', side: 'under', thick: o.thick ?? (o.deck ? 1.2 : 0.5), curb: 'kerb', curbH: o.kerb ?? 0.35, curbW: 0.55, step: o.step });
}

/** The kerb of a street that was laid without: on one side (-1 = left, 1 = right), from `from` to `to` along it. */
export function kerb(k: TrackKit, road: Road, side: number, from: number, to: number, deep: number): void {
  const part = road.frames.filter((f) => f.s >= from - 0.1 && f.s <= to + 0.1), row = (f: { w: number }): [number, number][] => { const x = side * f.w, r: [number, number][] = [[x - side * 0.02, -0.1], [x - side * 0.02, 0.35], [x + side * 0.55, 0.35], [x + side * 0.55, -deep]]; return side > 0 ? r : r.reverse(); };
  k.sweep(part.map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as [number, number, number], w: f.w })), row, { mat: 'kerb', surf: 'road', smooth: false });
}
/** What one sees of a road that has only a body so far (`only: 'collision'`): its sides, its underside, and on top the stretches of its plan, each in its own paint. They lie exactly where one runs. */
export function pave(k: TrackKit, plan: TownPlan, roads: Record<string, Road>, thick: Record<string, number> = {}): void {
  for (const [name, r] of Object.entries(roads)) { const th = thick[name] ?? 1.2; k.add(G.sweep(r.frames, (f) => [[f.w, 0], [f.w, -th], [-f.w, -th], [-f.w, 0]], { caps: true }), { mat: 'flank', only: 'visual' }); }
  for (const q of stretches(plan)) {
    const r = roads[q.road], F = r?.frames; if (!F) continue; const to = Math.min(q.to, F[F.length - 1].s), n = Math.max(1, Math.round((to - q.from) / 0.9)); if (to <= q.from) continue;
    const at = (s: number, v: number): G.Frame => { const i = Math.max(1, F.findIndex((f) => f.s >= s - 1e-6)), a = F[i - 1], b = F[i], u = (s - a.s) / (b.s - a.s), m = (x: G.Frame['pos'], y: G.Frame['pos']): G.Frame['pos'] => x.clone().lerp(y, u); const pos = m(a.pos, b.pos); if (s > F[F.length - 1].s - 1.6) pos.y -= 0.02; /* where the next road begins, this one goes in under it */ return { pos, tan: m(a.tan, b.tan).normalize(), up: m(a.up, b.up).normalize(), right: m(a.right, b.right).normalize(), s: v, w: a.w + (b.w - a.w) * u }; };
    k.add(G.sweep(Array.from({ length: n + 1 }, (_, i) => at(q.from + ((to - q.from) * i) / n, ((to - q.from) * i) / n)), (f) => [[-f.w, 0], [f.w, 0]], { smooth: true }), { mat: q.mat, tint: q.tint, only: 'visual', id: 0.37 });
  }
}
/** Where the pier runs into the bend of the bridge road, measured along either of them. */
export const meets = (road: Road, side: number): number => road.frames.find((f) => (side > 0 ? f.pos.z + f.right.z * (f.w + 0.55) > 170.7 : f.pos.x > -154.3))!.s;

/** Nobody is pushed over the edge here, though everybody may leap. */
export function rail(k: TrackKit, pts: Pt[], h = 2.4): void { k.sweep(pts, [[-0.3, 0], [-0.3, h], [0.3, h], [0.3, 0]], { mat: '', only: 'collision', surf: 'slick' }); }

/** The same along one edge of a road: `side` -1 = left, 1 = right, as far as `on` says. */
export function edge(k: TrackKit, road: Road, side: number, on: (f: Road['frames'][number]) => boolean): void { rail(k, road.frames.filter(on).map((f) => ({ p: [f.pos.x + f.right.x * (f.w + 0.6) * side, f.pos.y + f.right.y * (f.w + 0.6) * side, f.pos.z + f.right.z * (f.w + 0.6) * side] }))); }

/** The two pieces of land: the bay side, and downtown with the marina cut out of it. */
export const SHORE: [number, number][][] = (() => {
  const ring = (a0: number, a1: number, n: number, r = 29.4): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [BAY.x + r * Math.sin(a), BAY.z + r * Math.cos(a)]; });
  return [[[-132, 146], [40, 146], [40, DOCK.from], [150, DOCK.from], [150, 212], [-132, 212]], [[34, DOCK.to], [48, DOCK.to], [48, 80], [68, 80], [68, DOCK.to], [178, DOCK.to], [178, -200], [34, -200], [34, -41], [79, -41], [88, -33], ...ring(156, 24, 12), [88, 32], [88, 8], [34, 8]]];
})();
export const onShore = (x: number, z: number): boolean => SHORE.some((P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; });
export function ground(k: TrackKit): void {
  k.quad([-206, SEA, 300], [262, SEA, 300], [262, SEA, -262], [-206, SEA, -262], { mat: 'sea' }); for (const P of SHORE) land(k, P, -0.12, 8);
}

export interface Roads { boulevard: Road; downtown: Road; terraces: Road; lineA: Road; lineB: Road; spiral: Road; bridge: Road }
export function roads(k: TrackKit): Roads {
  const R: Roads = {
    boulevard: street(k, boulevard), downtown: street(k, downtown), terraces: street(k, terraces, { thick: 16, step: 0.9 }), lineA: street(k, lineA, { deck: true }), lineB: street(k, lineB, { deck: true }),
    spiral: k.road(spiral, { mat: 'street', only: 'collision', side: 'under', thick: 1.2, step: 0.7 }), bridge: k.road(bridge, { mat: 'street', only: 'collision', side: 'under', thick: 1.2 }),
  };
  pave(k, FRONT, { street: R.boulevard, town: R.downtown, bowl: R.terraces, line: R.lineA, lineb: R.lineB, lane: R.spiral, span: R.bridge }, { street: 0.5, town: 0.5, bowl: 16 });
  // no kerb on the side of the post as long as the road lies on the roof: there one turns off to climb
  const S = R.spiral; kerb(k, S, 1, 0, S.length, 1.2); kerb(k, S, -1, S.frames.find((f) => f.pos.x < -138)!.s, S.length, 1.2);
  // for two laps the kerb of the bend goes past the pier; on the last lap that is where everybody comes from
  const B = R.bridge, pier = meets(B, 1), land0 = B.frames.find((f) => f.pos.x > -123)!.s; kerb(k, B, -1, 0, B.length, 1.2); kerb(k, B, 1, 0, pier, 1.2); kerb(k, B, 1, land0, B.length, 1.2);
  k.mover('pier kerb', { motion: (_t, p, q, c) => { q.identity(); const x = c.finalT < 0 ? 0 : F.ease(0, 1.4, c.finalT); p.set(0, x < 1 ? -1.7 * x : -900, 0); }, build: () => kerb(k, B, 1, pier, land0, 1.2) });
  // the bend comes at the end of a long way down: nobody is carried over its outer edge
  edge(k, B, 1, (f) => f.s < pier && f.pos.z > 116);
  // past the end of the stands nothing holds a fast cat any more: whoever went over the kerb there ran on below, under the line and into the bay
  const T = R.terraces.length; edge(k, R.terraces, -1, (f) => f.s > T - 30); edge(k, R.terraces, 1, (f) => f.pos.y > 0.4); edge(k, R.lineA, -1, () => true); for (const s of [-1, 1]) edge(k, R.lineB, s, (f) => f.pos.x < -90);
  edge(k, B, 1, (f) => f.pos.z > 58 && f.pos.z < 89); // where the gangway leaves the bridge on the last lap
  // Broadcasting House: the line runs into its front, which is carpeted for the purpose
  const { x0, x1, z0, z1, top } = HOUSE; k.box(x0 - x1, top + 8, z1 - z0, { mat: 'tower', tint: '#e2d6f0', at: [(x0 + x1) / 2, -8, (z0 + z1) / 2], top: 'roof', surf: 'slick' }); k.box(0.8, 20, 18, { mat: 'sisal', at: [x0 + 0.42, 14, -92] });
  // whoever misses the post runs a circle up here; the edge sends them back instead of into the bay
  for (const [w, d, x, z] of [[x0 - x1, 0.9, (x0 + x1) / 2, z1 - 0.7], [x0 - x1, 0.9, (x0 + x1) / 2, z0 + 0.7], [0.9, z1 - z0 - 2.4, x1 + 0.7, (z0 + z1) / 2]]) k.box(w, 1.5, d, { mat: 'kerb', at: [x, top - 0.02, z], surf: 'slick' }); rail(k, [{ p: [x0 - 2, top, z1 - 0.7] }, { p: [x1 + 0.7, top, z1 - 0.7] }], 4); rail(k, [{ p: [x1 + 0.7, top, z1 - 0.7] }, { p: [x1 + 0.7, top, z0 + 0.7] }], 4);
  // the post is wound with sisal where one arrives; round the back it is bare steel, or people would run round it for ever
  k.cyl(POST.r, 26, { mat: 'steel', at: [POST.x, top, POST.z], sides: 8, flat: true, rot: 30.5, top: 'landing', surf: 'slick' });
  for (const a of [98, 143, 188, 233]) k.group({ at: [POST.x, top, POST.z], rot: a }, () => k.box(5.5, 26.02 + (a - 98) * 0.0008,  0.8, { mat: 'sisal', at: [0, 0, 6.3], top: 'landing' }));
  k.box(0.8, 26, 3.9, { mat: 'sisal', at: [POST.x - 5.6, top, POST.z - 7.45], top: 'landing' }); // a fin across the gap between post and road: whoever only brushes the post runs into this and goes up all the same
  rail(k, arc(BAY.x, BAY.z, BAY.r - 9.4, 26, 154, 0, 0, 1)); rail(k, [{ p: [88, 0, 31] }, { p: [88, 0, 8] }]);
  rail(k, beside(6.9, 22), 4.2); rail(k, beside(-6.9, 18), 3);
  return R;
}
