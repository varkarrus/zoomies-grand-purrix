// HOMEROOM STRETCH, part 6: the school hill, its forgotten garden steps, the gate that closes at half past eight, and the playing field below the windows.
import type { MotionContext, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import * as G from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { topiaryCat } from '../props/nature.ts';
import { BENDS, flat, GATE_X, HILL_EDGE, INK, NAVY, net, RED, SCHOOL, slab, TEAL, WHITE, WOOD, YELLOW, Y, type XZ } from './homeroom_plan.ts';
import { sakura } from './homeroom_river.ts';
import { BANK } from './homeroom_road.ts';

/** The gate is shut this many seconds into the last lap: whoever leads comes through just in time. */
const SHUTS: [number, number] = [17.5, 21];
export const gateShut = (c: MotionContext): number => ease(SHUTS[0], SHUTS[1], c.finalT * (c.pace ?? 1));
/** The vaulting board stands this far before the gate. */
export const BOARD_X = GATE_X - 13;

/** Four terraces up through the middle of the bend: [z of the edge, height on top]. They come out behind the gate, whatever the clock says. */
export const TERRACES: [number, number][] = [[-164.5, 10], [-150, 15.3], [-135.5, 20.6], [-121, 26]], STEPS_X = -100, STEPS_W = 13;

/** What stands above the outer hedge: [degrees round the bend, words]. */
export type Excuses = [number, string][];
const EXCUSES: Excuses = [[208.5, 'THE TRAM\nWAS LATE'], [233.5, 'THE DOG\nATE IT'], [258.5, 'THE DOG ATE\nTHE TRAM'], [283.5, 'NO MORE\nEXCUSES']];

/** The road's own line from x = `foot` in front of the bend round to x = `head` behind it: what is laid along these frames has no gap to the road anywhere, whatever the bend does at its ends. */
const LINE = G.curve(BANK.map((p) => ({ p })), { step: 1.5 }), climb = (foot: number, head: number): G.Frame[] => LINE.filter((f) => f.pos.x < (f.pos.z < BENDS.hill.at[1] ? foot : head) && f.pos.x < -100);

function ground(k: TrackKit, down?: Excuses): void {
  const { hill } = Y; slab(k, [[-93.5, -108], [-93.5, -146], [62, -146], [62, HILL_EDGE], [-122, HILL_EDGE], [-122, -108]], -1, hill, { mat: 'retain', top: 'court' });
  // inside the bend: a green slope in steps
  const x0 = STEPS_X - STEPS_W / 2, x1 = STEPS_X + STEPS_W / 2; TERRACES.forEach(([z, y], i) => { const next = TERRACES[i + 1]?.[0] ?? -108; k.box(x1 - x0, y + 1, z - next < 0 ? next - z : 1, { mat: 'retain', top: 'lawn', at: [STEPS_X, -1, (z + next) / 2], ...(down ? { surf: 'rough' } : {}) }); const low = TERRACES[i - 1]?.[1] ?? 5.6; k.box(x1 - x0 - 1.4, y - low + 0.06, 0.6, { mat: 'sisal', at: [STEPS_X, low - 0.02, z - 0.28] }); });
  k.box(x1 - x0, 6.6, 7, { mat: 'retain', top: 'paving', at: [STEPS_X, -1, -168] }); k.deco(() => TERRACES.forEach(([z, y], i) => torii(k, [STEPS_X, y, z + 4], 10.4, i)));
  // a hedge that leads those who come in askew to the foot of the steps; past it, and off the side of the first two, one would fall onto the tram's line
  k.box(8, 10.2, 1.6, { mat: 'hedge', at: [x1 + 3.4, 2.4, -167.4], rot: 48.5, surf: 'slick' }); net(k, [[x1 + 0.4, 9.8, -164.4], [x1 + 0.4, 9.8, -150]], 6.8); net(k, [[x1 + 0.4, 15.2, -150], [x1 + 0.4, 15.2, -145.9]], 6.8);
  k.blocker(31, 3.6, 10.2, { at: [-77.8, -0.4, -151.4], surf: 'kill' }); k.blocker(12.4, 13, 13.6, { at: [STEPS_X + 1, -4.4, -157.7], surf: 'kill' }); // the dead end in front of the tunnel, and the tunnel: the tram takes those on its roof along into the hill
  k.blocker(153.3, 19.8, 100.6, { at: [-15.35, 0.2, -95], surf: 'kill' }); k.blocker(29.4, 19.8, 63, { at: [-107, 0.2, -76], surf: 'kill' }); // and into this one, behind the station: the hill is hollow, and nobody in there found the way out
  // a hedge along the outside of the climb and a net on it, all the way to the wall of the yard, and another down the bank to the water, so that nobody walks round its end
  { const out = climb(-133.4, -121.7), lay = (f: G.Frame[], profile: [number, number][], o: Prim): void => { k.add(G.sweep(f, profile, { caps: profile.length > 3 }), o); };
    lay(out, [[8.7, -2.6], [8.7, 2.5], [13.2, 2.5], [13.2, -2.6], [8.7, -2.6]], { mat: 'hedge', surf: 'slick' }); /* as deep as this so that the net runs behind the boards */ lay(out, [[8.8, -2.45], [13.1, -2.45]], { mat: '', only: 'collision', surf: 'kill' }); /* and as deep as this there is room for a cat in it */ lay(out, [[13, 2.4], [13, 8.4]], { mat: 'mesh', surf: 'slick' }); k.deco(() => { for (let i = 0; i < out.length; i += 6) { const { pos: p, right: r } = out[i]; k.cyl(0.3, 6.4, flat(TEAL, [p.x + r.x * 13, p.y + 2.3, p.z + r.z * 13], { sides: 6 })); } });
    const bank: V3[] = [[-133.6, 6.7, -184], [-133.6, 0.4, -194.6], [-133.6, -1.6, -200]]; k.sweep(bank.map((p) => ({ p })), [[-0.85, -1.4], [-0.85, 2.7], [0.85, 2.7], [0.85, -1.4]], { mat: 'hedge', surf: 'slick', caps: true, straight: true }); net(k, bank.map(([x, y, z]): V3 => [x, y + 2.4, z]), 4.2);
    // grass from the kerb to the hedge on either side: people lean on both, and a slot of two thirds of a cat was enough to slip through
    lay(out, [[7.2, -0.7], [7.2, -0.08], [8.9, -0.08], [8.9, -0.7], [7.2, -0.7]], { mat: 'lawn' }); lay(climb(-106, -121.7), [[-12.4, -0.7], [-12.4, -0.08], [-7.2, -0.08], [-7.2, -0.7], [-12.4, -0.7]], { mat: 'lawn' });
    // and whoever gets over it all the same is caught before the fall has begun
    lay(out, [[13.8, -2.2], [60, -2.2]], { mat: '', only: 'collision', surf: 'kill' }); }
  // the rest of the slope inside the bend, too steep and too green to run on
  const c = BENDS.hill.at, green = (r: number, x: number, z0: number, z1: number): XZ[] => [...Array.from({ length: 10 }, (_, i): XZ => { const a = ((186 + i * 18.5) * Math.PI) / 180; return [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)]; }), [x, z0], [x, z1]]; slab(k, green(29.5, x0 - 0.2, -108, -165), -1, 27.5, { mat: 'hedge', surf: 'slick' }); slab(k, green(28.6, x0 - 1.1, -109, -164), -1, 25, { mat: '', only: 'collision', surf: 'kill' });
  // the gardener's cats along its edge, and what one could say when one arrives
  const rim = (deg: number, r: number, y: number): V3 => { const a = (deg * Math.PI) / 180; return [c[0] + r * Math.sin(a), y, c[1] + r * Math.cos(a)]; };
  [198, 219, 251, 281, 312, 338].forEach((a, i) => topiaryCat(k, rim(a, 24.4, 27.4), { rot: a + (i % 2 ? 24 : -16), scale: 0.44 + (i % 3) * 0.07, pot: false }));
  // boards above the outer hedge, each turned towards where one is when it comes into view, a good second further down
  (down ?? EXCUSES).forEach(([a, text]) => { const y = 7 + ((Y.hill - 7) * (a - 180)) / 180, at = rim(a, 47.6, y + 5), from = rim(a + (down ? 38 : -38), 39, 0), rot = (Math.atan2(from[0] - at[0], from[2] - at[2]) * 180) / Math.PI; k.sign({ at, rot, size: [10.4, 5.6], text, fg: WHITE, bg: '#4a6f5c', border: WOOD, double: true }); k.deco(() => k.group({ at: [at[0], y, at[2]], rot }, () => { for (const q of [-1, 1]) k.cyl(0.24, 6.4, flat(WOOD, [q * 3.6, 0, -0.5], { sides: 6 })); })); });
  // two pads for those who stay on the road: the climb should feel like a dash
  for (const a of [222, 292]) { const turn = down ? -1 : 1; const w = (a * Math.PI) / 180, y = 7.03 + ((Y.hill - 7) * (a - 180)) / 180; k.boostPad(rim(a, 37.6, y), [-8.8 * turn, (Math.atan2(Math.cos(w) * turn, -Math.sin(w) * turn) * 180) / Math.PI, 0], { w: 6.4, l: 6 }); }
}
/** A red gate of two posts and two beams. */
export function torii(k: TrackKit, at: V3, w: number, i: number): void { const s = 0.9 - i * 0.03; for (const q of [-1, 1]) k.cyl(0.55, 9 * s, { mat: 'gloss', tint: '#e2503f', at: [at[0] + q * w / 2, at[1], at[2]], sides: 10 }); k.box(w + 3.6, 0.9, 1.2, { mat: 'gloss', tint: '#e2503f', at: [at[0], at[1] + 9 * s, at[2]] }); k.box(w + 4.4, 0.5, 1.5, flat(INK, [at[0], at[1] + 9 * s + 0.9, at[2]])); k.box(w, 0.6, 0.8, { mat: 'gloss', tint: '#e2503f', at: [at[0], at[1] + 7 * s, at[2]] }); }

/** The school gate, open for two laps. On the last one it rolls shut at 8:30 sharp, and somebody from the gym club has brought the vaulting board. */
export function gate(k: TrackKit, shuts = true, down = false): void {
  const y = Y.hill, z = SCHOOL.lane1, half = 9.4;
  for (const q of [-1, 1]) { k.box(3, 8, 3, { mat: 'block', tint: '#f6dcc8', at: [GATE_X, y, z + q * (half + 1.6)] }); k.box(3.8, 0.8, 3.8, flat(WHITE, [GATE_X, y + 8, z + q * (half + 1.6)])); k.deco(() => k.ball(1.1, { mat: 'glow', tint: '#fff0c0', at: [GATE_X, y + 9.6, z + q * (half + 1.6)] })); }
  k.sign({ at: [GATE_X - 1.6, y + 4.6, z + half + 1.6], rot: -90, size: [2.6, 6], text: 'NEKO\nHIGH', fg: WHITE, bg: '#4a6f5c', border: YELLOW }); k.sign({ at: [GATE_X - 1.6, y + 4.6, z - half - 1.6], rot: -90, size: [2.6, 6], text: 'GATE\nSHUTS\n8:30', fg: WHITE, bg: RED, border: WHITE });
  k.box(1, 0.1, 2 * half, { mat: 'steel', tint: '#a8a4bc', at: [GATE_X, y + 0.02, z] });
  k.mover('gate', { motion: (_t, p, q, c) => { q.identity(); p.set(GATE_X, y + 0.1, z - (half * 2 + 1.4) * (shuts ? 1 - gateShut(c) : 1)); }, build: () => { k.box(0.7, 0.6, 2 * half, { mat: 'steel', tint: NAVY }); k.box(0.7, 0.6, 2 * half, { mat: 'steel', tint: NAVY, at: [0, 4.6, 0] }); for (let i = 0; i < 15; i++) k.box(0.4, 5.6, 0.4, { mat: 'steel', tint: NAVY, at: [0, 0, -half + 0.6 + i * 1.3], solid: false }); k.blocker(0.6, 5, 2 * half, { surf: 'slick' }); k.sign({ at: [-0.5, 3.2, 0], rot: -90, size: [8, 2.4], text: 'LATE', fg: WHITE, bg: RED, border: WHITE }); } });
  // the yard between gate and door, painted by the caretaker, who means it
  for (const q of [-1, 1]) k.box(SCHOOL.x0 - GATE_X - 1.6, 0.05, 0.4, flat(WHITE, [(SCHOOL.x0 + GATE_X) / 2 + 0.6, y + 0.02, z + q * 6.6], { solid: false })); k.sign({ at: [GATE_X + 17, y + 0.05, z], rot: [-90, down ? 90 : -90, 0], size: [11, 11], text: down ? 'DO NOT\nRUN\nEITHER' : 'WALK\nWALK\nWALK', fg: WHITE });
  // the yard ends at a hedge: behind it there is only the corner of the school and a long way down to the tram
  for (const [w, x, zz, r] of [[17.4, -84.9, -109.6, 0], [11, -92.8, -115.9, 90]] as const) { k.box(w, 2.6, 1.6, { mat: 'hedge', at: [x, y, zz], rot: r, surf: 'slick' }); } net(k, [[-76.4, y + 2.4, -109.6], [-93.4, y + 2.4, -109.6]], 4.6); net(k, [[-92.8, y + 2.4, -109.6], [-92.8, y + 2.4, -121.4]], 4.6);
  // where it waits: a slot in the hedge north of the gate
  k.box(3.4, 7, 21, { mat: 'hedge', at: [GATE_X + 2.4, y, z - half - 13.6], surf: 'road' });
  if (shuts) k.mover('vault', { motion: (_t, p, q, c) => { q.identity(); p.set(BOARD_X, y - 0.75 + 0.95 * gateShut(c), z); }, build: () => {
    k.box(5, 0.5, 14, { mat: 'hazard', surf: { type: 'bounce', power: 31, foot: 'wood' } });
    // and the gym mat, all the way to the gate: whoever is set down or knocked over between board and gate must get over it from a standstill
    k.box(GATE_X - BOARD_X - 3.2, 0.42, 18.4, { mat: 'awnBlue', at: [(GATE_X - BOARD_X - 3.2) / 2 + 2.6, 0, 0], surf: { type: 'bounce', power: 31, foot: 'cloth' } }); } });
}

/** The chain-link fence round the field, and what goes on in it. */
function field(k: TrackKit, gap?: [number, number]): void {
  const y = Y.hill, z1 = SCHOOL.z1, S: V3[] = [[-88, y, z1 + 3.6], [-122, y, z1 + 3.6] /* behind the post of the gate, not across it */, [-122, y, HILL_EDGE - 0.4], [61, y, HILL_EDGE - 0.4], [61, y, z1]];
  const fences: [V3, V3][] = S.slice(1).map((b, i) => [S[i], b]); if (gap) fences.splice(2, gap[1] < 61 ? 1 : 2, [S[2], [gap[0], y, S[2][2]]], ...(gap[1] < 61 ? [[[gap[1], y, S[2][2]], S[3]] as [V3, V3]] : [])); fences.push([S[0], [SCHOOL.x0 - 0.3, y, z1 - 0.3]]); /* up to the corner of the school: the field is no way round */ for (const s of fences) net(k, s, 7.6);
  k.deco(() => { const at: V3 = [-26, y + 0.05, -66]; for (let i = 0; i < 4; i++) { const r = 13 + i * 2.2, L = 34, pts: V3[] = []; for (let j = 0; j <= 10; j++) { const a = (j / 10) * Math.PI; pts.push([at[0] + L + Math.sin(a) * r, at[1], at[2] + Math.cos(a) * r * 0.86]); } for (let j = 0; j <= 10; j++) { const a = Math.PI + (j / 10) * Math.PI; pts.push([at[0] - L + Math.sin(a) * r, at[1], at[2] + Math.cos(a) * r * 0.86]); } k.tube(pts, 0.2, flat(WHITE, [0, 0, 0], { closed: true, sides: 4, step: 3 })); } });
}

/** `down`: a race that comes out of the gate and runs down the hill, past these boards. `gap`: where the fence along the south of the field is open (x from, to); up to 61 = round the corner, too. */
export function hill(k: TrackKit, o: { gate?: 'shuts' | 'open'; down?: Excuses; gap?: [number, number] } = {}): void {
  ground(k, o.down); gate(k, o.gate !== 'open', !!o.down); field(k, o.gap); const c = BENDS.hill.at; for (let i = 0; i < 7; i++) { const a = ((196 + i * 25) * Math.PI) / 180, x = c[0] + 57.5 * Math.sin(a), z = c[1] + 57.5 * Math.cos(a); k.box(9, 9 + i * 3, 9, { mat: 'retain', top: 'lawn', at: [x, -1, z], rot: (a * 180) / Math.PI }); k.blocker(9.2, 0.3, 9.2, { at: [x, 8 + i * 3, z], rot: (a * 180) / Math.PI, surf: 'kill' }); sakura(k, x, 7.6 + i * 3, z, i, 1.05); }
  for (const [x, z] of [[-114, -60], [-96, -54], [40, -52], [16, -51]] as XZ[]) if (!o.gap || x < o.gap[0] - 25 || x > o.gap[1] + 5) sakura(k, x, Y.hill, z, Math.abs(x));
}
