// Case Closed, part 3: Gutter Lane, three laps long. On the first it is full to the lamp posts and the race goes over whatever floats; on the second the water has gone and has left puddles, and taxis at both kerbs; on the third the switch at the top opens the storm drain.
import { Euler, Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ASH, gloss, INK, lamp, matte, PALE, SILVER, SLATE, SOOT, STEEL, TAXI, WHITE, wood } from './noir_look.ts';
import { BUILD, type Raft } from './noir_basin.ts';
import { AMBER, BLUE, CORAL, MINT } from './noir_back_look.ts';
import { BORE, BRIM, DRAIN, EAST, flood, GATE, HINGE, LEAF, MOUTH, OPEN, parked, points, SHUT, tide, TOP, VENT } from './noir_back_plan.ts';
import { beside, HARD, LANE, RAD } from './noir_plan.ts';
import { barrier, bulbs, house, row, taxi, taxiSign } from './noir_town.ts';

const UP = new Vector3(0, 1, 0), turnY = new Quaternion(), pitch = new Quaternion(), e = new Euler();

/** What floats, from where to where along the lane. All but the two on stilts are pairs, side by side: when the water goes, each half drifts to its own kerb. `keel` = how deep it hangs in the water. */
export interface Float { name: 'boats' | 'taxis' | 'beds' | 'pianos' | 'coal' | 'poster' | 'pier'; s: number; l: number; w: number; deck: number; keel?: number }
export const FLOATS: readonly Float[] = [
  { name: 'boats', s: 77, l: 35, w: 5.6, deck: 1.2, keel: 1.2 }, { name: 'taxis', s: 118, l: 23, w: 5, deck: 2.3, keel: 1.38 }, { name: 'poster', s: 147.5, l: 34, w: 6.6, deck: 1.2 }, { name: 'taxis', s: 187, l: 23, w: 5, deck: 2.3, keel: 1.38 }, { name: 'beds', s: 217, l: 20, w: 5.8, deck: 1.1, keel: 0.5 },
  { name: 'pianos', s: 244, l: 24, w: 5.6, deck: 1.4, keel: 0.8 }, { name: 'pier', s: 275, l: 25, w: 6.6, deck: 1.3 }, { name: 'coal', s: 306.5, l: 31.5, w: 5.6, deck: 1.4, keel: 1.1 }, { name: 'boats', s: 343, l: 27, w: 5.6, deck: 1.1, keel: 1.2 },
];
/** Where one lies: its middle, its heading, its road at `d` from its first end. */
export function berth(k: TrackKit, r: Float): { at: [number, number]; yaw: number; on: (d: number) => V3; floor: number; slope: number } {
  const R = k.curve(EAST), a = R.at(r.s).pos, b = R.at(r.s + r.l).pos, l = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; return { at: [(a.x + b.x) / 2, (a.z + b.z) / 2], yaw: Math.atan2(dx, dz), on: (d) => [a.x + dx * d, BRIM + r.deck, a.z + dz * d], floor: (a.y + b.y) / 2, slope: Math.atan2(a.y - b.y, l) };
}

export function afloat(k: TrackKit): void {
  const [x0, x1] = [-128, 204], z = 60; F.water(k, 'flood', { at: [(x0 + x1) / 2, z - 4], size: [x1 - x0, 66], level: tide, mat: 'water' });
  FLOATS.forEach((r, i) => {
    const m = berth(k, r), old: Raft = { name: r.name, s: r.s, l: r.l, w: r.w, deck: r.deck }; if (r.keel === undefined) { k.group({ at: [m.at[0], BRIM, m.at[1]], rot: m.yaw / RAD }, () => (r.name === 'poster' ? poster(k, r) : BUILD[r.name](k, old))); return; }
    for (const side of [-1, 1] as const) { // +1 = the left half, as one runs
      const cx = Math.cos(m.yaw), cz = -Math.sin(m.yaw), ph = i * 1.3 + side; k.mover(`float${i}${side > 0 ? 'l' : 'r'}`, {
        motion: (t, p, q, c) => {
          const off = side * (r.w / 2 + (11.1 - r.w / 2) * parked(c)), low = m.floor + r.keel!, y = tide(t, c), up = Math.max(low, y), swim = Math.min(1, (up - low) / 0.8); p.set(m.at[0] + cx * off, up + 0.1 * swim * Math.sin(t * 1.7 + ph), m.at[1] + cz * off);
          turnY.setFromAxisAngle(UP, m.yaw); q.copy(turnY).multiply(pitch.setFromEuler(e.set(m.slope * (1 - swim) + 0.012 * swim * Math.sin(t * 1.3 + ph), 0, 0.02 * swim * Math.sin(t * 1.1 + ph))));
        }, build: () => { half(k, r, side, i); if (r.name === 'beds') k.items([0, r.deck, 6], 0, { count: 2, gap: 2.7 }); },
      });
    }
  });
  puddles(k);
  // houses on the south side, where the front looks out over the harbour: one is not supposed to see the drain from outside
  row(k, LANE.part('fish', 'rise'), 1, 14.3, { base: -14, min: 34, max: 48 }); row(k, LANE.part('mouth', 'market').slice(15), 1, 14.3, { every: 7, base: -14, min: 36, max: 50 }); for (let i = 0; i < 5; i++) house(k, [138 - i * 21, -12, 84], 180, { w: 20.6, h: 38 + (i % 3) * 5, d: 12 });
}

/** The hoarding that had promised the weather all along, on stilts. */
function poster(k: TrackKit, r: Float): void {
  const y = r.deck, w = r.w + 0.9; k.box(w * 2, 0.7, r.l, wood(SILVER, [0, y - 0.7, 0])); k.deco(() => { k.box(w * 2 - 1.2, 0.06, r.l - 1.4, { mat: 'deck', at: [0, y, 0] }); for (const q of [-1, 1]) { k.box(0.5, 0.25, r.l, gloss(SOOT, [q * w, y, 0])); for (const z of [-12, 0, 12]) k.cyl(0.7, 8, wood(STEEL, [q * r.w, y - 8.4, z], { sides: 8 })); } });
  ['SUNNY', 'SPELLS', 'AHEAD!'].forEach((text, i) => k.sign({ at: [0, y + 0.1, -9.6 + i * 8.6], rot: [-90, 180, 0], size: [11.6, 6], text, font: 'display', fg: TAXI })); k.sign({ at: [0, y - 0.35, -r.l / 2 - 0.06], rot: 180, size: [11, 0.6], text: 'mind your head when it is dry', font: 'hand', fg: INK });
}

/** One half of a raft, `r.w` wide: things that swim, found on the way. */
function half(k: TrackKit, r: Float, side: 1 | -1, i: number): void {
  const w = r.w, y = r.deck, out = side * (w / 2 - 0.15); if (r.name !== 'taxis') k.blocker(0.8, 0.5, r.l - 0.4, { at: [-side * w / 2, y - 0.5, 0], surf: 'road' }); // no crack between the halves
  if (r.name === 'taxis') { for (const z of [-5.7, 5.7]) { k.group({ at: [0, y - 3.68, z] }, () => taxi(k)); taxiSign(k, [0, y - 3.68, z], 0, z > 0 ? 'TAXI' : 'BOAT'); } k.blocker(w + 0.4, 0.5, r.l, { at: [-side * 0.2, y - 0.52, 0], surf: 'road' }); return; }
  if (r.name === 'beds') { k.box(w, 0.9, r.l, wood(ASH, [0, y - 1.06, 0])); for (const z of [-4.9, 4.9]) { k.box(w - 0.4, 1.5, 9.4, matte(i % 2 ? '#8fc4ff' : '#ffb7a0', [0, y - 1.5, z], { round: 0.5 })); k.deco(() => { for (const q of [-1.5, 0, 1.5]) k.box(0.34, 0.05, 8.6, matte(WHITE, [q, y + 0.01, z])); k.box(3.8, 0.7, 1.6, matte(WHITE, [0, y - 0.12, z - 3.6], { round: 0.3 })); }); } return; }
  if (r.name === 'pianos') { // uprights, on their backs, one behind the other; the keys are worth a detour
    for (const z of [-6, 6]) { k.box(w, 1.9, 11.6, gloss(side > 0 ? '#6a3f2c' : INK, [0, y - 1.9, z], { round: 0.2 })); k.deco(() => { k.box(w - 0.8, 0.07, 2.4, { mat: 'keys', at: [0, y, z - 3.8], uvRot: 90 }); k.box(w - 0.8, 0.06, 0.5, lamp(PALE, [0, y, z - 2.2])); k.box(w - 1.2, 0.05, 5.4, gloss(SLATE, [0, y, z + 1.9])); for (const q of [-1.4, 1.4]) k.box(1.8, 0.09, 4.4, gloss('#c98f3c', [q, y, z + 1.9])); }); } return;
  }
  // a flat boat, or half a coal barge
  const coal = r.name === 'coal'; k.box(w, 2.4, r.l, { mat: 'deck', at: [0, y - 2.4, 0] }); k.deco(() => { k.box(0.5, 2.6, r.l + 0.3, gloss(coal ? SOOT : '#2458a8', [out, y - 2.2, 0])); k.box(0.6, 0.26, r.l + 0.4, gloss(PALE, [out, y + 0.36, 0])); for (const q of [-1, 1]) k.box(w, 0.06, 0.9, lamp(PALE, [0, y, q * (r.l / 2 - 0.6)])); if (coal) for (const z of [-8, 7]) { k.box(w - 1.6, 0.1, 8, matte(SOOT, [0, y - 0.05, z])); for (let j = -1; j <= 1; j++) k.box(0.34, 0.1, 7.6, gloss(STEEL, [j * 1.5, y + 0.02, z])); } });
  bulbs(k, [[out, y + 0.95, 1 - r.l / 2], [out, y + 0.95, 0], [out, y + 0.95, r.l / 2 - 1]], 3, coal ? '#fff3d0' : TAXI); k.sign({ at: [out + side * 0.32, y - 0.8, 0], rot: 90 * side, size: [Math.min(16, r.l * 0.6), 1.4], text: coal ? 'COAL. SLIGHTLY DAMP' : i ? 'THE LAST FERRY' : side > 0 ? 'THE SLOW BOAT' : 'THE OTHER BOAT', font: 'serif', fg: PALE });
}

/** Where the gaps between the rafts were there is still a puddle, right across the crown of the road: a hop, or a splash. */
function puddles(k: TrackKit): void {
  const R = k.curve(EAST); FLOATS.slice(1).forEach((r, i) => { const s = r.s - 3.5, f = R.at(s), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD, big = i % 2; k.mover(`puddle${i}`, { castShadow: false, motion: (_t, p, q, c) => { p.set(f.pos.x, flood(c) > 0.02 ? -9000 : f.pos.y + 0.13, f.pos.z); q.setFromAxisAngle(UP, yaw * RAD); }, build: () => { const n = 22, o: [number, number][] = Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2, u = 1 + 0.16 * Math.sin(a * 3 + i) + 0.1 * Math.sin(a * 5 + i * 2); return [Math.cos(a) * (big ? 6.2 : 7) * u, Math.sin(a) * 3.1 * u]; }); k.extrude(o, 0.06, { mat: 'puddle', rot: [90, 0, 0] }); } }); });
}

/** The leaf of iron bars at the top of the lane, and what it closes. */
export function junction(k: TrackKit): void {
  const y = TOP[1], [hx, hz] = HINGE, up = LANE.part('rise', 'top'), side = beside(up, 14)[11].at, x = TOP[0];
  // the walls: west of the alley, down to the mouth of the drain, and from its other jamb round the outside of the bend
  barrier(k, [x - 11.4, 33], [x - 11.4, MOUTH[2]], y - 4, y + 46, 1); barrier(k, [side[0], side[2]], [hx + 0.6, hz + 1.4], y - 14, y + 44, 1.4); row(k, HARD.part('sandbags', 'top'), 1, 11.6, { every: 6, base: -4, min: 34, max: 50 });
  house(k, [(side[0] + hx) / 2 + 1.3, -12, (side[2] + hz) / 2 + 1.9], Math.atan2(hz - side[2], side[0] - hx) / RAD + 180, { w: 39.4, h: 44, d: 5, mat: 'houseC', crown: 1 }); headwall(k, [x, y, MOUTH[2]], 180, 'STORM DRAIN', 'colours only'); k.deco(() => { k.cyl(1.4, 15, { mat: 'ashlar', at: [hx, y - 1, hz], sides: 10 }); k.ball(1.5, gloss(ASH, [hx, y + 14, hz], { seg: 10 })); }); k.blocker(2.4, 40, 2.4, { at: [hx, y - 4, hz] });
  const n = 11, signs = [{ big: 'DRAIN SHUT', small: 'it is full. so is the lane. swim' }, { big: 'DRAIN SHUT', small: 'emptying. mind the plughole' }] as const, say = (_t: number, c: MotionContext): typeof signs[number] => signs[c.leaderLap > 1 ? 1 : 0];
  k.mover('points', { motion: (t, p, q, c) => { p.set(hx, c.chase ? y - 0.15 : -9000, hz); /* whoever only measures the roads, before there is a race, finds both of them open */ q.setFromAxisAngle(UP, (SHUT + (OPEN - SHUT) * points(t, c)) * RAD); }, build: () => {
    k.blocker(1, 15, LEAF, { at: [0, 0, LEAF / 2] }); k.deco(() => { for (const [h, t] of [[0.4, 0.8], [5.5, 0.5], [10.4, 0.8]] as const) k.box(0.7, t, LEAF, gloss(INK, [0, h, LEAF / 2])); for (let i = 0; i <= n; i++) { const z = 0.5 + (i * (LEAF - 1)) / n; k.box(0.4, 11, 0.4, gloss(SOOT, [0, 0, z])); k.cone(0.35, 1.2, gloss(ASH, [0, 11, z], { sides: 4 })); } });
    // shut, one reads it from the alley: to the left, please. Open, it closes the lane, and one reads the other side: straight on. Both ways are towards the hinge
    for (let i = 0; i < 3; i++) { k.sign({ at: [0.52, 8, 6 + i * 7], rot: 90, size: [5.6, 3], icon: 'chevrons', fg: TAXI, glow: 0.8 }); k.sign({ at: [-0.52, 8, 6 + i * 7], rot: [0, -90, 180], size: [5.6, 3], icon: 'chevrons', fg: TAXI, glow: 0.8 }); k.deco(() => k.box(0.8, 3.6, 6.2, matte(INK, [0, 6.2, 6 + i * 7]))); }
    k.board({ at: [-0.56, 3.4, LEAF / 2], rot: -90, size: [19, 3.4], words: say, fg: '#f5f1e4', bg: '#0c0d11', small: '#c3c7d0', glow: 0.35 }); k.sign({ at: [0.52, 3.4, LEAF / 2], rot: 90, size: [21, 2.8], text: 'DRAIN OPEN. CAUTION: DRY FLOOR', font: 'display', fg: INK, bg: TAXI, border: INK });
  } });
  // the floor of the hole is round and the street is flat: with the switch comes a sill that hollows out little by little, so that nobody runs against the rim beside the middle
  k.mover('sill', { castShadow: false, motion: (t, p, q, c) => { p.set(x, y - 9 * (1 - points(t, c)), MOUTH[2]); q.identity(); }, build: () => k.terrain(-9.6, -6.4, 9.6, 0, 0.8, (px, pz) => (BORE - Math.sqrt(BORE ** 2 - px * px)) * F.ease(-6.4, 0.6, pz) - 0.06, { mat: 'paving' }) });
}

/** A wall with a round hole in it, at the end of something. `yaw` = the way it looks. */
function headwall(k: TrackKit, at: V3, yaw: number, big: string, small: string): void {
  const w = 17, h = 27, ring: [number, number][] = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * (BORE + 0.05), BORE + Math.sin(a) * (BORE + 0.05)]; }); k.group({ at, rot: yaw }, () => {
    k.extrude([[-w, -3], [w, -3], [w, h], [-w, h]], 2, { mat: 'ashlar', at: [0, 0, -1], surf: 'slick', holes: [ring] }); k.deco(() => { k.torus(BORE + 0.7, 0.7, gloss(STEEL, [0, BORE, 0.3], { rot: [90, 0, 0], seg: 36, sides: 6 })); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.ball(0.45, gloss(PALE, [Math.cos(a) * (BORE + 0.7), BORE + Math.sin(a) * (BORE + 0.7), 1], { seg: 6 })); } k.box(w * 2 + 1, 1.2, 3.4, matte(SLATE, [0, h, 0])); });
    k.sign({ at: [0, h - 1.6, 1.06], size: [22, 2.6], text: big, font: 'serif', fg: PALE, glow: 0.6 }); k.sign({ at: [0, 23.5, 1.06], size: [10, 1.2], text: small, font: 'hand', fg: PALE });
  });
}

/** Where the drain and the lane come together again, in front of Main Street. */
export function outlet(k: TrackKit): void {
  const [x, y, z] = GATE, L = LANE.part('mouth', 'low'), a = beside(L, 14)[13].at; const rim = beside(L, 14), kerb = [rim[9].at, rim[8].at, [x - 14.2, y, z + 25.5] as V3].map((p): [number, number] => [p[0], p[2]]);
  // the square in front of the hole; it leaves out the end of the lane, which is lower as long as it climbs and would have a kerb across it
  k.extrude([[x + 14.2, z - 8], [x + 14.2, z + 45], [x - 6.2, z + 45], ...kerb, [x - 14.2, z - 8]], 1.6, { mat: 'paving', at: [0, y - 0.8, 0], rot: [90, 0, 0], id: 0.2, world: true }); barrier(k, [x + 14.2, z - 2], [x + 14.2, VENT[2] + 1], y - 4, y + 44, 1); barrier(k, [a[0], a[2]], [x - 11, VENT[2]], y - 14, y + 44, 1.4);
  headwall(k, [x, y, VENT[2]], 180, 'STORM DRAIN', 'you are clean now'); house(k, [202.5, -13, 77], 180, { w: 11, h: 38, d: 5, mat: 'houseB' }); // or the sun draws a thin line across the lane, between two houses
  house(k, [a[0] * 0.75 + (x - 11) * 0.25, -13, a[2] * 0.75 + VENT[2] * 0.25 + 1], Math.atan2(VENT[2] - a[2], x - 11 - a[0]) / -RAD + 180, { w: 9, h: 42, d: 5, mat: 'houseA', crown: 2 }); for (const q of [6, 26, 44]) house(k, [x + 14.6, -3, z + q], -90, { w: 21, h: 30 + (q % 5) * 4, d: 16 });
  // a flap that hangs in front of the hole until the last lap, so that nobody goes in where one comes out
  k.mover('flap', { motion: (_t, p, q, c) => { p.set(x, c.chase ? y - 30 * F.ease(1, 4, c.finalT) : -9000, VENT[2] - 1.6); q.identity(); }, build: () => { k.blocker(24, 24, 0.8, { at: [0, 0, 0] }); k.deco(() => { for (let i = -5; i <= 5; i++) { const h = Math.sqrt(Math.max(0, BORE ** 2 - (i * 2) ** 2)); k.cyl(0.32, h * 2, gloss(SOOT, [i * 2, BORE - h, 0], { sides: 6 })); } for (const h of [6, 15]) k.box(21, 0.6, 0.4, gloss(INK, [0, h, 0])); }); k.sign({ at: [0, BORE, -0.4], rot: 180, size: [13, 3], text: 'NOT A WAY IN', font: 'display', fg: INK, bg: PALE, border: INK }); } });
}

/** The drain itself, and what has collected in it. */
export function drain(k: TrackKit): Record<keyof typeof DRAIN, F.Pipe> {
  const one = (along: V3[], r = BORE, box?: [V3, V3]): F.Pipe => F.pipe(k, { along, r, mat: 'drain', sides: 32, box }), z = DRAIN.dive[0][2] + 0.4, m = BORE + 0.5; // the two bends keep their pull to themselves: the lane is right beside them
  const P = { fall: one(DRAIN.fall), dive: one(DRAIN.dive, BORE, [[MOUTH[0] - m, -28, z], [DRAIN.long[0][0], MOUTH[1] + m, DRAIN.long[0][2] + m]]), long: one(DRAIN.long), rise: one(DRAIN.rise, BORE, [[DRAIN.rise[0][0], -28, z], [VENT[0] + m, VENT[1] + m, DRAIN.rise[0][2] + m]]), vent: one(DRAIN.vent) };
  const seat = (p: F.Pipe, s: number, deg: number, lift: number, fn: () => void): void => { const q = p.at(s, deg, lift); k.group({ at: q.at, rot: q.rot }, fn); }, L = P.long;
  for (const p of [P.fall, P.dive, P.long, P.rise]) one([p.at(p.length - 1.8, 0, BORE).at, p.at(p.length + 1.8, 0, BORE).at], BORE + 0.24); // a collar over each joint: no cracks
  // shafts of daylight through the lids of Gutter Lane, every one in another colour
  for (let i = 0; i < 7; i++) { const s = 30 + i * 46, q = L.at(s, 180, 1); k.light(L.at(s, 0, 9).at, [AMBER, BLUE, CORAL, MINT][i % 4], { intensity: 1.7, radius: 30 }); seat(L, s, 180, 0, () => k.deco(() => { k.cyl(2.2, 0.26, lamp('#fff6dc', [0, 0, 0], { sides: 16 })); for (let j = -1; j <= 1; j++) k.box(4.2, 0.16, 0.3, matte(SOOT, [0, 0.2, j * 1.2])); })); /* flat: the way round the drain leads over one of them */ k.deco(() => k.cyl(5, 20.5, { mat: 'ray', at: [q.at[0], q.at[1] - 20, q.at[2]], r2: 2, sides: 20, open: true })); }
  for (const p of [P.dive, P.rise]) k.light(p.at(p.length / 2, 0, 9).at, '#ffe2b0', { intensity: 1.6, radius: 32 });
  return P;
}
