// TOMB OF BASTET: where everything is. Pure numbers, shared by the tomb_*.ts files.
//
// North = +z (into the pyramid). West = +x = the LEFT of a cat running north. The tomb is one long hairpin: north along x = 0, round the goddess, south along x = EAST.
import type { V3 } from '../../core/types.ts';

export interface Pt { p: V3; w?: number; bank?: number; up?: V3 }

export const F = -45; // floor of the tomb
export const TOP = 32; // terrace where the shaft lets you out into the sun
export const EAST = -70; // the way back runs along this line
/** The great pyramid: centre, half base, and the height and depth of one course of stone. */
export const PYR = { x: 0, z: 355, b: 226, rise: 8, step: 11.43 };
export const DOOR = 84; // z of the door between the sphinx's paws
export const BLADES: [number, number] = [230, 314]; // z range of the Hall of Blades
export const HALL: [number, number] = [318, 428]; // Pillared Hall
export const ROOM: [number, number] = [428, 530]; // the goddess's chamber
export const GOD: [number, number] = [-35, 480]; // where she sits [x, z]; everybody turns round this point
export const VAULT = 27; // ceiling of her chamber
export const TREASURY: [number, number] = [302, 424];
export const WALLZ = 194; // the golden wall of the escape shaft stands here
export const HEAD = VAULT - 28; // how high the golden road crosses her head

const RAD = Math.PI / 180;
export const smooth = (t: number): number => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Points along a path given by its heading: h(t) in degrees from north, right turns (toward -x) positive. */
export function walk(x: number, z: number, L: number, h: (t: number) => number, y: (t: number) => number, w: number, bank: (t: number) => number = () => 0, n = 14): Pt[] {
  const out: Pt[] = []; const sub = 24, ds = L / (n * sub);
  for (let i = 0; i <= n; i++) { const t = i / n; out.push({ p: [x, y(t), z], w, bank: bank(t) }); if (i < n) for (let k = 0; k < sub; k++) { const a = h((i * sub + k + 0.5) / (n * sub)) * RAD; x -= Math.sin(a) * ds; z += Math.cos(a) * ds; } }
  return out;
}

/** Points on a flat circle, from angle a0 to a1 (degrees; 0 = west of the centre, 90 = north, 180 = east). */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number, y: (t: number) => number, w: number, n = 8, bank = 0): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = mix(a0, a1, t) * RAD; return { p: [cx + Math.cos(a) * r, y(t), cz + Math.sin(a) * r] as V3, w, bank }; });
}

/** Lets a road begin and end exactly along z, so that the next one fits on without a wedge-shaped gap. */
const square = (q: Pt[]): Pt[] => {
  const by = (a: Pt, b: Pt): Pt => { const d = 1.6, t = d / Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]); return { ...a, p: [a.p[0], mix(a.p[1], b.p[1], t), a.p[2] + Math.sign(b.p[2] - a.p[2]) * d] }; }, n = q.length;
  return [q[0], by(q[0], q[1]), ...q.slice(1, -1), by(q[n - 1], q[n - 2]), q[n - 1]];
};

// ------------------------------------------------------------------------------------------------ the main lap

/** The sand slide: right, left (long), right; steepest in the middle. */
const SLIDE_LEN = 166, TURN = 46;
const drop = (t: number): number => { const a = 0.14, b = 0.2, v = 1 / (1 - a / 2 - b / 2); return t < a ? (v * t * t) / (2 * a) : t > 1 - b ? 1 - (v * (1 - t) ** 2) / (2 * b) : v * (t - a / 2); };
export const slidePts = (): Pt[] => walk(0, DOOR, SLIDE_LEN, (t) => (t < 0.5 ? 1 : -1) * TURN * 0.5 * (1 - Math.cos(4 * Math.PI * t)), (t) => F * drop(t), 8, (t) => (t < 0.5 ? 1 : -1) * 16 * Math.sin(4 * Math.PI * t), 20);

/** The weaving way between the painted columns. */
export const hallPts = (): Pt[] => square([[0, 306], [0, 316], [4.5, 328], [10, 345], [6, 362], [-4, 379], [-10, 397], [-6, 414], [-1, 428], [0, 440]].map(([x, z]) => ({ p: [x, F, z] as V3, w: z < 430 ? 7.5 : 8 })));

/** Round the goddess. */
export const chamberPts = (): Pt[] => [{ p: [0, F, 440], w: 8 }, { p: [0, F, 462], w: 8 }, ...arc(GOD[0], GOD[1], 35, 0, 180, () => F, 8, 12, 0), { p: [EAST, F, 460], w: 8 }, { p: [EAST, F, 436], w: 8 }];

/** Over the coins of the treasury: one big bend east, so that the heap on the west side has room for the way down from the gallery. */
export const treasuryPts = (): Pt[] => square(([[-70, 0, 436], [-71, 0, 424], [-77, 2.5, 407], [-87, 5.5, 390], [-90, 3, 373], [-84, 0.8, 355], [-75, 3, 339], [-70, 7, 322], [-69.5, 5.6, 309], [-70, 3.5, 297]] as V3[]).map(([x, y, z]) => ({ p: [x, F + y, z] as V3, w: 7 })));

/** Round the well: four corners the shape of a C. */
const C = 19;
export const wellPts = (): Pt[] => { const x = EAST - C, y0 = F + 3.5; return square([...arc(x, 297, C, 0, -90, (t) => y0 - t * 0.8, 6.5, 5), ...arc(x, 297 - 2 * C, C, 90, 270, (t) => y0 - 0.8 - t * 2.2, 6.5, 9).slice(1), ...arc(x, 297 - 4 * C, C, 90, 0, (t) => F + 0.5 - t * 0.5, 6.5, 5).slice(1)]); };

/** The golden wall: along the floor, straight up, and over the edge into the light. */
export const shaftPts = (): Pt[] => {
  const r = 16, q = 15, o: Pt[] = [{ p: [EAST, F, 221], w: 11.8, up: [0, 1, 0] }, { p: [EAST, F, WALLZ + r + 5], w: 11.8, up: [0, 1, 0] }]; // as wide as the shaft
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * 90 * RAD; o.push({ p: [EAST, F + r - r * Math.cos(a), WALLZ + r - r * Math.sin(a)], w: 11.8, up: [0, Math.cos(a), Math.sin(a)] }); }
  for (const y of [-14, 1]) o.push({ p: [EAST, y, WALLZ], w: 11.8, up: [0, 0, 1] }); // and all the way up: beside the gold nothing sticks
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * 90 * RAD; o.push({ p: [EAST, TOP - q + q * Math.sin(a), WALLZ - q + q * Math.cos(a)], w: 11.8, up: [0, Math.sin(a), Math.cos(a)] }); }
  o.push({ p: [EAST, TOP, WALLZ - q - 6], w: 11, up: [0, 1, 0] }); return o;
};
export const STAIR: [number, number] = [166, 90]; // z of the top and the foot of the great steps

// --------------------------------------------------------------------------------------------- the golden road

const COVE = 14, WEST = 22; // radius of the fillets, and x of the chamber's west wall
/** The chamber's west side unrolled: u = distance across the floor, up the wall, over the ceiling (starting at x = 8 on the floor). */
export function unrolled(u: number): { x: number; y: number; up: V3 } {
  const q = (COVE * Math.PI) / 2, h = VAULT - F - 2 * COVE; if (u < 0) return { x: WEST - COVE + u, y: F, up: [0, 1, 0] };
  if (u < q) { const a = u / COVE; return { x: WEST - COVE + COVE * Math.sin(a), y: F + COVE - COVE * Math.cos(a), up: [-Math.sin(a), Math.cos(a), 0] }; } u -= q;
  if (u < h) return { x: WEST, y: F + COVE + u, up: [-1, 0, 0] }; u -= h;
  if (u < q) { const a = u / COVE; return { x: WEST - COVE + COVE * Math.cos(a), y: VAULT - COVE + COVE * Math.sin(a), up: [-Math.cos(a), -Math.sin(a), 0] }; } u -= q;
  return { x: WEST - COVE - u, y: VAULT, up: [0, -1, 0] };
}
/** z at which it turns down from the ceiling, behind her head. */
export const SUN_END = 506;
/** Floor, wall, ceiling, down behind her head, between her ears, down her nose. Another start and other bends for the Backside, where it ends on her crown (`face: false`), because her head turns. */
export function sunPts(o: { x0?: number; z0?: number; a0?: number; R1?: number; R2?: number; face?: boolean } = {}): Pt[] {
  // on the unrolled wall: a wide arc, a straight line, a wide arc. At 50 units a second a cat turns on a radius of 33 at best, so both arcs are a good deal wider; the angle and the length of the line follow
  const { a0 = 0.46, R1 = 62, R2 = 50, x0 = 2, z0 = 412 } = o, uEnd = Math.PI * COVE + (VAULT - F - 2 * COVE) + (WEST - COVE - GOD[0]); const out: Pt[] = [];
  const run = (A: number, m: number, put?: (u: number, z: number, s: number, L: number) => void): [number, number] => {
    let u = x0 - (WEST - COVE), z = z0; const L1 = R1 * (A - a0), L = L1 + m + R2 * A, n = 800;
    for (let i = 0; i < n; i++) { const s = (i / n) * L, a = s < L1 ? a0 + s / R1 : s < L1 + m ? A : A - (s - L1 - m) / R2; put?.(u, z, s, L); u += (Math.sin(a) * L) / n; z += (Math.cos(a) * L) / n; } put?.(u, z, L, L); return [u, z];
  };
  let A = 1.3, m = 75; for (let i = 0; i < 200; i++) { const [u, z] = run(A, m); m += (uEnd - u) * 0.6; A += (z - SUN_END) * 0.004; }
  let next = 0; run(A, m, (u, z, s, L) => { if (s < next - 1e-6 && s < L) return; next += L / 110; const q = unrolled(u); out.push({ p: [q.x, q.y, z], w: 6.5 + 2.4 * (1 - smooth((s - 45) / 45)) + 1.3 * smooth((s - 95) / 25) * (1 - smooth((s - 160) / 20)) /* wide where it bends */, up: q.up }); });
  const r = COVE, cy = VAULT - r, zc = SUN_END + 1, X = GOD[0]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; out.push({ p: [X, cy + r * Math.cos(a), zc + r * Math.sin(a)], w: 6.5 - 1.3 * (i / 10), up: [0, -Math.cos(a), -Math.sin(a)] }); }
  if (o.face !== false) for (const q of nosePts()) out.push(q); return out;
}
/** She glances aside at the treasure: her head is turned a little about the back of the crown, so that whoever leaps off the tip of her nose flies through the middle of the window. */
export const GLANCE = { x: GOD[0], z: 498, a: Math.atan2(6.2, 70) };
export function nosePts(): Pt[] { const c = Math.cos(GLANCE.a), n = Math.sin(GLANCE.a); return profilePts().map((q) => ({ ...q, p: [q.p[0] + (q.p[2] - GLANCE.z) * n, q.p[1], GLANCE.z + (q.p[2] - GLANCE.z) * c] as V3, up: [q.up![2] * n, q.up![1], q.up![2] * c] as V3 })); }
/** Her profile, from the crown to the tip of the nose, which turns up like a ski jump. */
export function profilePts(): Pt[] {
  const X = GOD[0], r = 15, out: Pt[] = []; let y = HEAD, z = 492, a = 0; const put = () => out.push({ p: [X, y, z], w: 4.6, up: [0, Math.cos(a * RAD), -Math.sin(a * RAD)] }); put(); z = 484; put();
  const turn = (to: number, n: number, R: number) => { const from = a; for (let i = 1; i <= n; i++) { const b = mix(from, to, i / n), da = Math.abs(b - a) * RAD * R, mid = ((a + b) / 2) * RAD; z -= Math.cos(mid) * da; y -= Math.sin(mid) * da; a = b; put(); } };
  turn(46, 5, r); z -= Math.cos(a * RAD) * 7; y -= Math.sin(a * RAD) * 7; put(); turn(-9, 6, 14); return out;
}
/** Out in the dunes: a long bend east, then all the way round to the avenue. */
export const dunePts = (): Pt[] => square([...([[-70, 0.3, 90], [-72, 0.3, 76], [-79, 1.6, 56], [-88, 3, 34], [-93, 1.4, 10], [-95, 0.4, -12]] as V3[]).map((p) => ({ p, w: 8.5 })), ...arc(-47.5, -34, 47.5, 180, 360, () => 0, 8.5, 12), { p: [0, 0, -20], w: 9 }]);
