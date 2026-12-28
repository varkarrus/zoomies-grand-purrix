// Case Closed, part 5: the ways, and what lies on them. The main road of the map is the one through the drain, which opens with the last lap; before that Gutter Lane stands in for it. Afloat or dry, it is the same road, six units higher or lower.
import type { MotionContext, RouteNode, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { Rot, TrackKit } from '../kit.ts';
import { PAD } from './noir_look.ts';
import { berth, FLOATS } from './noir_back_lane.ts';
import { ALLEY, CHUTE, CORNER, DESCENT, DOME, EAST, flood, IN, JUMP, LEAP, LETTERS, MOUTH, NEXT, NORTH, STAIRS, TOP, topOf, turned, VENT, WIRE, type DRAIN } from './noir_back_plan.ts';
import { floor } from './noir_club.ts';
import { CLUB, LINE, RAD, STREET, YARD, type Step } from './noir_plan.ts';
import { BEND, MARQUEE } from './noir_street.ts';
import { stream } from './noir_town.ts';

/** Which way round is down. A pipe that turns while it falls rolls a little; and a hair beside the seam between two of its boards. */
export function lowest(p: Pipe, s: number): number { let b = 0, y = Infinity; for (let a = -60; a <= 60; a += 2) { const h = p.at(s, a).at[1]; if (h < y) { y = h; b = a; } } return b + 1.3; }
/** The way round the drain: from where to where along its long part, and how far round it has come at `s`. */
const SPIRAL = [58, 262] as const, twist = (s: number): number => 360 * Math.max(0, Math.min(1, (s - SPIRAL[0]) / (SPIRAL[1] - SPIRAL[0])));
const edge = (N: RouteNode[], by = 1.2): RouteNode[] => N.map((q) => ({ ...q, w: (q.w ?? 8) - by }));

export function ways(k: TrackKit, D: Record<keyof typeof DRAIN, Pipe>): void {
  const along = (P: Step[], every = 9): RouteNode[] => edge(k.curve(P).nodes(every)), club = along(turned(CLUB.pts)), north = along(NORTH), tag = (N: RouteNode[], i: number, t: string): RouteNode[] => N.map((q, j) => (j === (i < 0 ? N.length + i : i) ? { ...q, tag: t } : q));
  const near = (N: RouteNode[], p: V3): number => { let b = 0, d = Infinity; N.forEach((q, i) => { const e = Math.hypot(q.p[0] - p[0], q.p[2] - p[2]); if (e < d) { d = e; b = i; } }); return b; };
  // up the letters: leap well before each face, pull up, run
  const stairs = LETTERS.flatMap(({ x, z }, i): RouteNode[] => [{ p: [x + 7.4, topOf(i) - 6, z + 1], w: 6.4, jump: 'hold', ...(i ? {} : { tag: 'letters' }) }, { p: [x - 2.4, topOf(i), z], w: 6.4, ...(i === 3 ? { tag: 'roof' } : {}) }]);
  const down = along(DESCENT), finish = near(north, LINE), home = north.slice(0, finish - 1), alley = turned(ALLEY.pts).filter((q) => q.p[2] > 16), drain = (['fall', 'dive', 'long', 'rise', 'vent'] as const).flatMap((n) => { const N = D[n].nodes({ from: 6, to: D[n].length - 4, w: 6, every: 9, deg: (s) => lowest(D[n], s) }); if (n !== 'long') return N; const at = (s: number): number => Math.round(((s - 6) / (D[n].length - 10)) * (N.length - 1)); return tag(tag(N, at(SPIRAL[0] - 9), 'plughole'), at(SPIRAL[1] + 9), 'daylight'); });
  const road: RouteNode[] = [
    { p: LINE, w: 7 }, { p: [104, 4, LINE[2]], w: 6.8 }, ...tag(club, 0, 'inside').slice(0, -1), { p: [IN[0] - 2, IN[1] + 0.1, IN[2] - 0.4], w: 6.4 }, ...stairs,
    { p: [DOME.x + 1.4, DOME.y + 0.5, DOME.z], w: 5, air: true, tag: 'umbrella' }, { p: [LEAP[0] - 5, LEAP[1], LEAP[2] + 1.6], w: 6, tag: 'high' }, ...down.slice(near(down, LEAP) + 2, -1), { p: [JUMP[0], JUMP[1], JUMP[2] - 14], w: 6.8 }, { p: [JUMP[0], JUMP[1], JUMP[2] + 0.2], w: 6.8, air: true, tag: 'over' }, { p: [JUMP[0], alley[0].p[1], 9], w: 7, tag: 'landing' },
    { p: [TOP[0], TOP[1], 27], w: 6.6, tag: 'top' }, { p: [TOP[0], TOP[1], 44], w: 6.4 }, { p: [TOP[0], TOP[1], MOUTH[2] - 6], w: 6, tag: 'drain' }, ...drain, { p: [VENT[0], VENT[1] - 11, VENT[2] - 9], w: 6.4 }, { p: [VENT[0], VENT[1] - 11, VENT[2] - 24], w: 6.6 }, ...tag(home, 0, 'gate'),
  ]; k.main(road.map((q, i, L) => (i > L.length - home.length - 1 && Math.hypot(q.p[0] - 212, q.p[2] + 62) < 4.6 ? { ...q, tag: 'crossing' } : i > L.length - home.length - 1 && Math.abs(q.p[2] + 22) < 4.5 ? { ...q, tag: 'bridge' } : q)));

  const lane = along(EAST), first = FLOATS[0].s, last = FLOATS[FLOATS.length - 1], R = k.curve(EAST), sAt = (q: RouteNode): number => { let b = 0, d = Infinity; for (let s = 0; s < R.length; s += 2) { const f = R.at(s).pos, e = Math.hypot(f.x - q.p[0], f.z - q.p[2]); if (e < d) { d = e; b = s; } } return b; };
  const rafts = FLOATS.flatMap((r, i): RouteNode[] => { const m = berth(k, r), w = r.w - 1; return [{ p: m.on(2.4), w }, ...(r.l > 28 ? [{ p: m.on(r.l / 2), w }] : []), { p: m.on(r.l - 1.2), w, ...(i < FLOATS.length - 1 ? { jump: 'tap' as const } : {}) }]; });
  k.alt('lane', { from: 'top', to: 'gate', when: 'early', instead: true, ebb: 6 }, [...lane.slice(1).filter((q) => sAt(q) < first - 4), ...rafts, ...lane.filter((q) => sAt(q) > last.s + last.l + 5).slice(0, -1)]);

  // along the washing, over the roof, and in between the walls from above
  k.alt('washing', { from: 'roof', to: 'landing', weight: 0.35, skill: 0.45 }, [{ p: [CORNER.x1 - 4, NEXT.y, CORNER.z0 - 5.6], w: 3 }, { p: [CORNER.x1 - 8, NEXT.y, CORNER.z0 - 2.6], w: 2.4, jump: 'tap' }, ...[...WIRE, ...CHUTE].map((p, i, L): RouteNode => ({ p, w: 2, ...(i < L.length - 1 ? { rail: true } : { air: true }) }))]);
  // with the fish: through the kitchen, over the yard, up the carpet
  const yard = edge(k.curve(turned(YARD.pts)).nodes(8), 1.4); k.alt('kitchen', { from: 'inside', to: 'high', weight: 0.3, skill: 0 }, [...yard.slice(1, -1), { p: [LEAP[0] + 6, 22, LEAP[2] - 4], w: 4 }, { p: [LEAP[0] + 1, 22, LEAP[2] - 4], w: 4, climb: true }, { p: [LEAP[0] - 2.4, LEAP[1], LEAP[2] - 3], w: 4 }]);
  // round and round in the drain: the pads are up on the walls
  const L = D.long; k.alt('spiral', { from: 'plughole', to: 'daylight', when: 'final', settle: 4, weight: 0.45, skill: 0.4 }, Array.from({ length: 25 }, (_, i): RouteNode => { const s = SPIRAL[0] + ((SPIRAL[1] - SPIRAL[0]) * (i + 0.5)) / 25, q = L.at(s, lowest(L, s) + twist(s)); return { p: q.at, up: q.up, w: 4 }; }));
  // over the door of the pictures, from the other side
  const on = (a: number, r = 25.2): V3 => [BEND[0] + Math.sin(a * RAD) * r, MARQUEE, BEND[2] - Math.cos(a * RAD) * r]; k.alt('marquee', { from: 'bridge', to: 0.985, weight: 0.45, skill: 0.3 }, [{ p: [208.6, 3.7, -36], w: 4 }, { p: [204.2, 3.9, -48], w: 3 }, { p: [202, 4.1, -57], w: 2.4 }, { p: [201.4, 7.5, -71], w: 1.8, jump: 'hold' }, { p: on(87), w: 2.6 }, { p: on(66), w: 2.6 }, { p: on(44), w: 2.6 }, { p: on(22), w: 2.6 }, { p: on(-11), w: 2.6, air: true }, { p: [144, 4, -114], w: 5 }]);
  extras(k, D);
}

/** Boxes, treats, pads and streams. */
function extras(k: TrackKit, D: Record<keyof typeof DRAIN, Pipe>): void {
  const boxes = (at: V3, dir: number, count = 5, gap = 2.8): void => { k.items(at, dir, { count, gap }); }, pad = (at: V3, dir: Rot, w = 6): void => { k.boostPad(at, dir, { w, l: 7, ...PAD }); }, L = D.long, seat = (p: Pipe, s: number, deg: number, lift: number, fn: () => void): void => { const q = p.at(s, lowest(p, s) + deg, lift); k.group({ at: q.at, rot: q.rot }, fn); };
  const round = (yaw: number): void => { k.boostPad([0, 0, 0], yaw, { w: 4, l: 5.5, ...PAD }); }; // narrow and a little up: the floor of a pipe is not flat
  boxes([57, floor(57), -122], -90); boxes([JUMP[0], JUMP[1], JUMP[2] - 21], 0); boxes(NORTH[14].p, 180); boxes([-40, YARD.at('bins')[1] - 0.2, -153.5], -90, 3); seat(L, 46, 0, 0, () => boxes([0, 0, 0], 0, 5, 2.4));
  pad([LINE[0] - 14, 4.04, LINE[2]], -90); pad([JUMP[0], JUMP[1] + 0.05, JUMP[2] - 9], 0); const q = NORTH[33]; pad([q.p[0], q.p[1] + 0.06, q.p[2]], 180); for (const [s, deg] of [[24, 0], [290, 0]] as const) seat(L, s, deg, 0.2, () => round(0)); for (const s of [92, 126, 160, 194, 228]) seat(L, s, twist(s), 0.2, () => round(11));
  // treats: up the letters, down the fire escape, once round the drain
  k.kibble([[20, topOf(0) - 5.6, -125], [4, topOf(1) - 5.6, -128], [-12, topOf(2) - 5.6, -131], [NEXT.x1, topOf(3) - 5.6, -134]], 4, 7.2); k.kibble(DESCENT.slice(12, 40).map((p) => p.p), 9); for (let i = 0; i < 14; i++) { const s = 100 + i * 11.6, p = L.at(s, lowest(L, s) + twist(s), 1); k.kibble([p.at, p.at], 1, 0); }
  k.kibble(WIRE.slice(1), 5, 1.6); for (const r of FLOATS.filter((f) => f.keel === undefined)) { const m = berth(k, r); k.kibble([m.on(6), m.on(r.l - 6)], 4); }
  // the last of the rain still runs down the fire escape, and carries everybody along; and down both kerbs of Main Street, where it does the opposite. On the second lap it has all run off
  const runs = (_t: number, c: MotionContext): boolean => flood(c) > 0.5, S = STAIRS.part('landing', 'roofs'), [a, b] = [S[0].p, S[S.length - 1].p]; stream(k, turned(S), 0, 4); k.zone('current', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1, a[2]], [Math.abs(b[0] - a[0]), 16, 8], { dir: [-7, 0, 0], when: runs });
  for (const s of [5.7, -5.7]) stream(k, STREET.part('south', 'gate'), s, 1.7); k.zone('current', [217.7, 4, -56], [3.6, 4, 56], { dir: [0, 0, 6], when: runs }); k.zone('current', [206.3, 4, -56], [3.6, 4, 56], { dir: [0, 0, 6], when: runs });
  // over the parapet, from the highest roof: the whole town is in the picture
  k.zone('camera', [LEAP[0] - 12, 46, LEAP[2]], [36, 20, 26], { cam: { dist: 1.2, fov: 1.06, pitch: 4 } });
  k.flyover({ from: [168, 13, -119], to: [128, 21, -122], lookFrom: [88, 18, -122], lookTo: [88, 27, -122], dur: 3.2 }, { from: [44, 26, -112], to: [6, 44, -112], lookFrom: [0, 20, -130], lookTo: [-50, 37, -134], dur: 3.2 }, { from: [-128, 20, 44], to: [-60, 16, 62], lookFrom: [-60, -4, 62], lookTo: [40, -4, 58], dur: 3.4 });
}
