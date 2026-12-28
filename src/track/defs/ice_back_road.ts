// BRAIN FREEZE: everything one runs on that the front does not have.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { lip } from './ice.ts';
import * as B from './ice_back_plan.ts';
import { C, flat, shine } from './ice_look.ts';
import { doughnuts, draught, gutter, soft, spring } from './ice_flight.ts';
import { at, field, kerb, pad, seam } from './ice_land.ts';
import * as P from './ice_plan.ts';
import { footing } from './tube_ends.ts';
import type { Stop } from './ice_plan.ts';

const { Y, Z, CHIMNEY, SUB } = P, RAD = Math.PI / 180, { STRAW, SIP, BITE, DOCK } = B;

// ---------------------------------------------------------------------------------------------------- the straw

/** Points of the main line over its lip: `deg` = how far round one has tipped. */
export const lipNode = (deg: number): RouteNode => { const a = deg * RAD; return { p: [CHIMNEY.x + STRAW.r + STRAW.lip * (1 - Math.sin(a)), STRAW.top - STRAW.lip * (1 - Math.cos(a)), CHIMNEY.z], up: [-Math.sin(a), Math.cos(a), 0], w: 6 }; };

export function straw(k: TrackKit): F.Pipe {
  const { x, z } = CHIMNEY, { r, lip: l, top } = STRAW, s = G.shape(), N = 72, M = 10;
  // the lip is round on every side: from wherever one comes, one arrives on the wall
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (j / M) * Math.PI / 2, b = (i / N) * 2 * Math.PI, q = r + l - l * Math.sin(a); G.vert(s, x + Math.sin(b) * q, top - l + l * Math.cos(a), z + Math.cos(b) * q, -Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b), b / (2 * Math.PI), -(j / M) * l * 1.57); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + N + 1; s.i.push(p, p + 1, q + 1, p, q + 1, q); } k.add(s, { mat: 'strawLip', id: 0.31 });
  k.lathe([[r + l + 7, 3.4], [r + l + 1.6, top - 0.5], [r + l, top]], { mat: 'drift', at: [x, 0, z], sides: 48, surf: 'rough' });
  // its wall, with a bite out of it
  const pipe = F.pipe(k, { along: SIP, r, up: [-1, 0, 0], when: () => false }), n = Math.round(pipe.length / 1.5), m = 48, w = G.shape(), end: number[] = [], foot = { from: pipe.length - 50, to: pipe.length + 1, floor: B.twist }; // any longer, and a leap down the middle is a short cut
  for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const d = (j / n) * pipe.length, q = pipe.at(d, (i / m) * 360 + 180); G.vert(w, ...q.at, ...q.up, i / m, d); }
  const bitten = (j: number, i: number): boolean => { const d = ((j + 0.5) / n) * pipe.length, a = (((i + 0.5) / m) * 360 + 360) % 360 - 180, u = (d - (BITE.from + BITE.to) / 2) / ((BITE.to - BITE.from) / 2), v = a / BITE.half; return u * u + v * v < 1 + 0.14 * Math.sin(5 * Math.atan2(v, u)); };
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { if (bitten(j, i)) continue; const p = j * (m + 1) + i, q = p + m + 1; ((j / n) * pipe.length > foot.from ? end : w.i).push(p, q + 1, p + 1, p, q, q + 1); } k.add(w, { mat: 'straw', id: 0.31 }); k.add({ ...w, i: end }, { mat: 'straw', id: 0.31, surf: 'slick' });
  // the hole it stands in: what one sees through the bite
  k.lathe([[25, -52], [20, -47], [17.4, -40], [16.6, -20], [17.6, 3.6]], { mat: 'chimney', at: [x, 0, z], sides: 32 });
  // down is wherever the wall is: one box round every stretch, all of them round the same line, so that nobody outside is pulled about
  const box = (a: number, b: number, more = 0): void => { const q = pipe.at((a + b) / 2, 0, r); k.zone('gravity', q.at, [2 * r + 1, 2 * r + 1, b - a + more], { axis: AXIS, out: true, rot: q.rot }); }; box(0, 38); for (let q = 38; q < pipe.length - 1; q += 8) box(q, Math.min(pipe.length - 1, q + 8), 2.4);
  footing(k, pipe, foot);
  return pipe;
}
const AXIS = SIP.map((p, i): V3 => (i ? p : [p[0], p[1] + 14, p[2]]));

// ----------------------------------------------------------------------------------------------- under the ice

/** The road of lolly sticks from the straw to the dock, and his tunnel. */
export function gallery(k: TrackKit): void {
  const R = k.road(B.HALL, { mat: 'path', thick: 0.6 }), near = (x: number, z: number): number => R.frames.reduce((a, f) => (Math.hypot(f.pos.x - x, f.pos.z - z) < Math.hypot(a.pos.x - x, a.pos.z - z) ? f : a)).s;
  for (const s of [30, 66, 166]) pad(k, B.HALL, s, { w: 6 });
  kerb(k, B.HALL, { side: -1, mat: 'drift', h: 0.42, w: 2.6, from: 12, to: near(-50, Z) }); kerb(k, B.HALL, { side: 1, mat: 'drift', h: 0.42, w: 2.6, from: 12, to: near(-76, 14) }); // his tunnel comes in from the right
  k.road(P.ESCAPE.map((q, i) => (i ? q : { ...q, p: [P.HIM.wall + 1.6, q.p[1], q.p[2]] as V3 })), { mat: 'path', thick: 0.6 });
  k.road([...P.GALLERY.slice(13).map((q) => ({ ...q, w: 11, bank: 0, p: [q.p[0], q.p[1] - 0.06, q.p[2]] as V3 })), { p: [-216, Y.cave + 1.94, 37], w: 13 }], { mat: 'snowy', surf: 'rough', thick: 1.4 });
  k.road([[-161, -70.62, 42.6], [-166, -70.4, 41.6], [-176, -70.2, 39.6], [-190, -69.94, 37], [-206, -69.92, 34.4]].map((q): Stop => ({ p: q as V3, w: 7.2 })), { mat: 'snowy', surf: 'rough', thick: 0.3 }); // soft snow, for whoever falls out of the straw
  for (const [dx, dz, w, h, a] of [[-200, 3, 10, 13, 20], [-190, 8, 9, 11, 48], [-181, 14.6, 9, 14, 30], [-172.6, 20.6, 8, 10, 70]]) k.box(w, h, w * 0.8, { mat: 'iceWall', at: [dx, Y.cave, dz], rot: [6, a, -5] }); // the rest of the old road has come down
  k.box(38, 44, 4, { mat: 'iceWall', at: [-182, Y.cave - 1, 6], rot: -25 });
}

/** The roof over the dock, higher than the front has it and cut to fit the hull; and the wall behind it. */
export function loft(k: TrackKit): void {
  const { x, z, lift } = B.LOFT, hull = (a: number, b: number, c: number): boolean => { const [d, u] = P.inSub(a, b, c); return d < SUB.hull - 0.8 && u > 0 && u < SUB.l; };
  field(k, [93, 19.2, 135, 60.48], 2, (a, c) => P.roof(a, c) + lift * Math.min(1, Math.max(0, (20 - Math.hypot(a - x, c - z)) / 8)), { mat: 'roof', down: true, hole: hull }); field(k, [110, 20, 142, 60], 2, P.floor, { mat: 'cliff', hole: (a, b, c) => hull(a, b, c) || b > P.roof(a, c) + 16 });
  k.torus(SUB.hull + 0.2, 2.6, { mat: 'iceWall', at: P.sub(SUB.l - 9, 0, SUB.axis), rot: [90 + SUB.pitch, SUB.yaw, 0], seg: 30, sides: 7 }); // a collar of ice where she sticks in it
}
/** Where the front's roof and floor make way for those. */
export const inLoft = (x: number, y: number, z: number): boolean => Math.abs(z - Z) < 20 && ((x > 94 && x < 134 && Math.abs(y - P.roof(x, z)) < 0.01) || (x > 112 && x < 140 && Math.abs(y - P.floor(x, z)) < 0.01));

/** The penguins' dock: two storeys of lolly sticks under the hole where the rudder was. */
export function dock(k: TrackKit): void {
  const { x1, y1, x2, y2, end, w } = DOCK, base = Y.cave - 1, deck = (a: number, b: number, y: number, y9: number, wide: number, z = Z): void => { k.road([{ p: [a, y, z], w: wide / 2 }, { p: [b, y9, z], w: wide / 2 }], { mat: 'path', thick: 0.9, straight: true }); };
  k.box(w, y1 - base - 0.02, 2, { mat: 'rope', at: [x1 + 1, base, Z], rot: 90 }); deck(x1 + 0.12, x2 + 1.5, y1, y1, w);
  k.box(w, y2 - y1 - 0.02, 2, { mat: 'rope', at: [x2 + 1, y1, Z], rot: 90 }); deck(x2 + 0.12, end, y2, -34.95, w - 1);
  // where one gets into the torpedo tube: a crate high, on the left, and on into the hull as far as the slide
  k.wedge(5.4, 5.3, 17, { mat: 'path', at: [126.1, y2 + 0.25, Z + P.CHUTE.side], rot: 90, h0: 4.1 });
  const m = P.sub(P.CHUTE.to - 28, P.CHUTE.side, P.chuteUp(P.CHUTE.to - 28) + 1.6); k.zone('cannon', m, [6.2, 5, 56], { path: B.TUBE, power: (c) => 3 * c.pace! ** -1.5, rot: [SUB.pitch, SUB.yaw, 0], when: (t) => ((t % B.PING.every) + B.PING.every) % B.PING.every < B.PING.open });
}

// ------------------------------------------------------------------------------------------------------ outside

/** A chute from the tongue to the penguins' slide; its sides grow out of the road and into the lake. */
export function luge(k: TrackKit): void {
  const L = k.curve(B.LUGE).length, u = (s: number): number => Math.min(lip(L - s), 0.06 + 0.94 * Math.min(1, Math.max(0, (s - 6) / 12))), road = k.curve(P.BEND).frames;
  // it comes out from under the bend: whatever would lie on the bend or on its kerb goes below them
  const under = (f: G.Frame, x: number, y: number): [number, number] => {
    const w = [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y], b = road.reduce((a, q) => (Math.hypot(q.pos.x - w[0], q.pos.z - w[2]) < Math.hypot(a.pos.x - w[0], a.pos.z - w[2]) ? q : a)), side = (w[0] - b.pos.x) * b.right.x + (w[2] - b.pos.z) * b.right.z;
    return [x, y - Math.max(0, w[1] - (b.pos.y + b.right.y * side - 0.22 + 1.1 * Math.max(0, Math.abs(side) - b.w)))];
  };
  k.sweep(B.LUGE, (f) => { const q = u(f.s), h = 0.01 + q * Math.min(1, Math.max(0, (f.s - 34) / 26)), flat = f.w - 1.4, row: [number, number][] = [[-f.w - 1.6 * q, 2.2 * q], [-f.w, 0.7 * q], ...[-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((e): [number, number] => [e * flat, 0]), [f.w, 0.7 * q], [f.w + 1.6 * q, 2.2 * q], [f.w + 1.6 * q + 2 * h, 2.2 * q + 5.4 * h], [f.w + 1.6 * q + 1.7 * h, 2.2 * q + 7.6 * h]]; return f.s < 60 ? row.map(([x, y]) => under(f, x, y)) : row; }, { mat: 'ice' }); // the outer wall grows as high as a bobsleigh's
  for (const s of [16, 32, 48, 64, 80, 96, 112]) pad(k, B.LUGE, s, { w: 5 });
  // the ditch between it and the bend is banked up against its edge, and full where the two meet again: whoever dropped into it used to run on below the ice
  k.add(G.sweep(k.curve(B.LUGE, { step: 2 }).frames.filter((f) => f.s > 22 && f.s < L - 12), (f) => { const q = u(f.s), e = -f.w - 1.6 * q, d = 3.4 * (1 - Math.min(1, Math.max(0, (f.s - 98) / 26))); return [[e - 9, -0.5 - d], [e - 4.5, -0.35 - d], [e - 1.4, -0.3 - d], [e + 0.25, 2.2 * q - 0.12]].map(([x, y]) => under(f, x, y)); }, { smooth: true }), { mat: 'snow', surf: 'rough' });
  // and the ditch behind its outer wall, half of it inside the wave: nothing leads out of there before the lake, so a net lies a hand's breadth above the snow, from the first bank of the luge to where that is low again
  const F = k.curve(B.LUGE, { step: 2 }).frames, dry = (x: number, _y: number, z: number): boolean => { const f = F.reduce((a, q) => (Math.hypot(q.pos.x - x, q.pos.z - z) < Math.hypot(a.pos.x - x, a.pos.z - z) ? q : a)), d = (x - f.pos.x) * f.right.x + (z - f.pos.z) * f.right.z; return f.s < 8 || f.s > L - 25 || d < f.w - 3 || d > 26; };
  for (const [x0, x1, z1, res] of [[305, 345, 66, 4], [345, 380, 57, 5]]) field(k, [x0, -78, x1, z1], res, (x, z) => seam(x, z) + 0.25, { mat: '', only: 'collision', surf: { type: 'kill', oneWay: true }, hole: dry }); // in the snow's own cells, or it would come up through it
}

/** The bottle he takes to bed. It is still warm, and it is very full. */
export function bottle(k: TrackKit): void { k.bouncePad(B.BOTTLE, { r: 3.2, power: 37 }); }

/** Three packets of wafers, each a little higher: this is what kitchen stairs look like. Waffle in front, for the claws. */
export function steps(k: TrackKit): void {
  // and one more at the left end of the first: the snow rises against its front there, and whoever ran along it into that corner stood in a hole
  const end = { x: 135.2, to: B.STEPS[0].x, y: B.STEPS[0].y - 0.04, z: -32, w: 11 };
  for (const [i, q] of [...B.STEPS, end].entries()) {
    const base = 0, n = Math.round((q.y - base) / 3.4), h = (q.y - base) / n; k.box(q.x - q.to, q.y - base, q.w, { mat: 'waffle', at: [(q.x + q.to) / 2, base, q.z], top: 'waferRoad', id: 0.4 + i * 0.1 });
    k.deco(() => { for (let j = 0; j < n; j++) k.box(q.x - q.to + 0.5, h * 0.34, q.w + 0.5, { mat: j % 2 ? 'cream' : 'choc', at: [(q.x + q.to) / 2, base + h * (j + 0.3), q.z], id: 0.62 }); });
  }
}

/** The way over the top. */
export function top(k: TrackKit): void {
  const { SHELF: q, OVER: o, LID: l, CHERRY: c } = B, e = B.STEPS[2].to; for (const [a, b, z0, z1] of [[q.to, q.x, q.z0, q.z1], [q.to, e, q.z1, -29]]) k.box(b - a, Y.crest - 20.06, z1 - z0, { mat: 'wafer', at: [(a + b) / 2, 20, (z0 + z1) / 2], top: 'waferRoad' }); // beside the last step and behind it
  k.box(o.w, Y.top - Y.crest + 2, o.deep, { mat: 'waffle', at: [o.x - o.deep / 2, Y.crest - 2, o.z], rot: 90, top: 'waferRoad' }); k.cyl(l.r, 2, { mat: 'wafer', at: [l.at[0], l.at[1] - 2.05, l.at[2]], top: 'waferRoad', sides: 36 });
  k.boostPad([l.at[0] + 1, Y.top + 0.02, -34.4], -74, { w: 5, l: 7 }); k.boostPad([84.6, Y.crest + 0.02, -34.2], -97, { w: 5, l: 6 });
  k.ball(5, { ...shine(C.cherry, c, { seg: 28 }), surf: { type: 'bounce', power: 22 } }); spring(k, c, B.SPRING, 0.68); doughnuts(k, B.HOOPS, -63.2);
  const [a, m, b] = [[22, -21.5], [-40, 9.7], [-98, 39]] as [number, number][]; draught(k, [{ a, b: m, lo: 36, hi: 74, push: [[0, 9], [0.8, 9], [1.1, 20]] }, { a: m, b, lo: 13, hi: 74, push: [[0, 9], [1.1, 9]], down: [[0, -108], [0.8, -20], [0.95, -14], [1.1, -40]] }]);
  gutter(k, P.RUNNY, C.rasp, { deep: true }); for (const s of [20, 38, 54]) { const q = k.curve(P.RUNNY).at(s).pos; k.cyl(3, q.y - 1.4, { mat: 'choc', at: [q.x, -1.6, q.z], r2: 4.2, sides: 12 }); } { const [x, y, z] = at(-70, 9); soft(k, [x, y + 10, z], 112, 'SOFT LANDING\n(AGAIN)'); }
  k.deco(() => k.tube([[c[0] - 0.6, c[1] + 4, c[2] - 3], [c[0] - 1.4, c[1] + 9, c[2] - 6], [c[0] + 1.5, c[1] + 14, c[2] - 9]], 0.36, flat('#6fae4a')));
}

/** Aboard, between the engine and the bridge: a step to scratch one's way up. The ladder has been out of order for forty years. */
export function hatch(k: TrackKit): void {
  const { f, h, side } = B.HATCH, c = Math.cos(SUB.pitch * RAD), s = Math.sin(SUB.pitch * RAD), [x, y] = P.sub(f), long = (h * c) / s + 0.6, z0 = Z - 9.2, z1 = Z + side;
  k.box(long, h + 2.4, z1 - z0, { mat: 'rope', at: [x + long / 2, y - 2.4, (z0 + z1) / 2], top: 'deck', id: 0.52 });
  k.deco(() => {
    k.quad([x + 0.3, y + h + 0.05, Z + 2.8], [x + long, y + h + 0.05, Z + 2.8], [x + long, y + h + 0.05, Z - 3.6], [x + 0.3, y + h + 0.05, Z - 3.6], { mat: 'carpet', id: 0.7 });
    k.box(0.5, 0.45, z1 - z0, { ...shine(C.brass, [x + 0.1, y + h - 0.3, (z0 + z1) / 2]), round: 0.15 });
    for (const q of [0, 1.7]) k.box(0.22, h + 1.6, 0.22, shine(C.red, [x - 0.3, y, Z - 7.4 + q])); for (const [i, tilt] of [0, 0, 24, 0, -58].entries()) k.box(0.2, 0.2, 1.7, shine(C.red, [x - 0.32, y + 0.9 + i * 1.25, Z - 6.55], { rot: [tilt, 0, 0] })); // two of its rungs are asleep as well
  });
  k.group({ at: SUB.at, rot: [SUB.pitch, SUB.yaw, 0] }, () => {
    k.extrude([[8.7, -96.6], [side, -96.6], [side, -f + 1], [8.7, -f - 13]], 4.1, { mat: 'hull', at: [0, 1.95, 0], rot: [-90, 0, 0], id: 0.53 }); // under the tube one is led back to the step
    k.deco(() => k.torus(8.95, 0.7, { ...shine(C.red, [0, SUB.axis, f + 1.2], { rot: [90, 0, 0] }), seg: 30, sides: 7 }));
    k.sign({ at: [-0.6, SUB.axis + 6.2, f + 2], size: [7.6, 2.9], text: 'LADDER ASLEEP\nPLEASE USE PAWS', fg: C.ink, bg: C.lemon, border: C.red });
  });
}

/** Where a pad lies on the floor of the submarine, and which way it points: up. */
export function deckPad(k: TrackKit, f: number, side = 0, o: { w?: number; l?: number; power?: number } = {}): void { const e = 1, tilt = Math.atan2(P.subFloor(f + e) - P.subFloor(f - e), 2 * e) / RAD; k.group({ at: SUB.at, rot: [SUB.pitch, SUB.yaw, 0] }, () => k.boostPad([side, P.subFloor(f) + 0.26, f], [tilt, 180, 0], o)); }
