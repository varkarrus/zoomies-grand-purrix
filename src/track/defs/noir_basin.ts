// Raining Cats, part 6: the basin behind the gate. For two laps one sees it through the bars: taxis, a barge and a grand piano standing about in the mud while the water rises. In the last lap they are the road.
import { Vector3 } from 'three';
import type { FloodData, V3 } from '../../core/types.ts';
import { floatAt } from '../../sim/flood.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ASH, COAL, gloss, INK, lamp, matte, PALE, SILVER, SLATE, SOOT, STEEL, TAXI, WHITE, wood } from './noir_look.ts';
import { AFLOAT, basin, beside, BRIM, FLOOR, HARD, RAD, SLIP } from './noir_plan.ts';
import { driftwood } from './noir_lane.ts';
import { barrier, bulbs, cliff, house, lampPost, row, street, taxi, taxiSign } from './noir_town.ts';

const UP = new Vector3(0, 1, 0);
/** The road of the last lap: what floats, from where to where along the way, how wide one may run on it, and how high it lies above the water. */
export interface Raft { name: string; s: number; l: number; w: number; deck: number; /** Stands on piles and stays where it is. */ fast?: boolean }
export const RAFTS: readonly Raft[] = [{ name: 'lighter', s: 6, l: 50, w: 7, deck: 1.2 }, { name: 'rank', s: 64, l: 23, w: 4.6, deck: 2.3 }, { name: 'piano', s: 95, l: 27, w: 7, deck: 1.5 }, { name: 'poster', s: 130, l: 31, w: 6.6, deck: 1.1, fast: true }, { name: 'ranks', s: 169, l: 23, w: 4.6, deck: 2.3 }, { name: 'coal', s: 200, l: 41, w: 6.8, deck: 1.4 }, { name: 'beds', s: 249, l: 20, w: 5.6, deck: 1.1 }, { name: 'pier', s: 277, l: 24, w: 6.8, deck: 1.3, fast: true }];
/** Where a raft lies: its middle, its heading, and the points on its deck `a` and `b` units from its first end. */
export function moor(k: TrackKit, r: Raft): { at: [number, number]; yaw: number; on: (d: number) => V3 } {
  const R = k.curve(AFLOAT.pts), a = R.at(r.s).pos, b = R.at(r.s + r.l).pos, l = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; return { at: [(a.x + b.x) / 2, (a.z + b.z) / 2], yaw: Math.atan2(dx, dz) / RAD, on: (d) => [a.x + dx * d, BRIM + r.deck, a.z + dz * d] };
}

/** What each raft looks like: its heading is +z, the water stands at 0. */
export const BUILD: Record<string, (k: TrackKit, r: Raft) => void> = {
  lighter: (k, r) => hull(k, r, 'THE SLOW BOAT'), pier: (k, r) => {
    const y = r.deck, w = r.w + 0.8; k.box(w * 2, 1, r.l, { mat: 'deck', at: [0, y - 1, 0] }); k.deco(() => { for (const q of [-1, 1]) { k.box(0.5, 0.5, r.l, wood(ASH, [q * w, y - 0.1, 0])); for (let i = 0; i < 4; i++) k.cyl(0.6, 13.5, wood(STEEL, [q * w, y - 11.5, -10.5 + i * 7], { sides: 8 })); } });
    for (const q of [-1, 1]) k.sign({ at: [q * (w + 0.3), y - 1.4, 0], rot: 90 * q, size: [16, 1.5], text: 'PIER 13. FEELING LUCKY?', font: 'serif', fg: PALE }); k.sign({ at: [0, y + 0.06, -2.5], rot: [-90, 180, 0], size: [11, 9], text: '13', font: 'display', fg: INK }); k.sign({ at: [0, y + 0.06, 6], rot: [-90, 180, 0], size: [11, 2], text: 'mind the harbour', font: 'hand', fg: INK });
  },
  rank: (k, r) => ranks(k, r), ranks: (k, r) => ranks(k, r), coal: (k, r) => { hull(k, r, 'COAL, FORMERLY DRY'); const y = r.deck; k.sign({ at: [0, y + 0.13, 0], rot: [-90, 180, 0], size: [9, 5], text: 'DO NOT\nEAT', font: 'display', fg: PALE }); /* three hatches, and what is under them */ k.deco(() => { for (const z of [-13, 0, 13]) { k.box(11, 0.05, 9, gloss(SILVER, [0, y, z])); k.box(10.2, 0.09, 8.2, matte(z ? SOOT : INK, [0, y, z])); if (z) for (let i = -2; i <= 2; i++) k.box(0.4, 0.13, 8.2, gloss(STEEL, [i * 2, y, z])); } for (const q of [-1, 1]) for (let i = 0; i < 7; i++) k.ball(1.5, matte(i % 2 ? INK : SOOT, [q * 7.6, r.deck, -16 + i * 5.2], { seg: 6, squash: 0.75 })); }); },
  piano: (k, r) => {
    const y = r.deck, o: [number, number][] = [[-7.6, -13.5], [7.6, -13.5], [7.6, 4], [7.3, 7.4], [6, 10.4], [3.8, 12.6], [1.4, 13.5], [-5.6, 13.5], [-7.6, 11.6]]; k.extrude(o, 2.6, gloss(INK, [0, y - 1.3, 0], { rot: [90, 0, 0], surf: { type: 'road', foot: 'keys' } })); /* whoever runs across it plays it */ k.deco(() => { k.box(13.6, 0.08, 2.9, { mat: 'keys', at: [0, y + 0.02, -11.6], uvRot: 90 }); k.box(15, 0.5, 0.5, gloss(SOOT, [0, y - 0.45, -13.6])); k.sign({ at: [0, y + 0.06, -7], rot: [-90, 180, 0], size: [10, 2], text: 'STAINLESS & SONS', font: 'serif', fg: '#c9a24a' });
      // no lid: the iron frame with its round holes, the dampers, and every string there is
      k.extrude([[-6.6, -5], [6.6, -5], [6.6, 4], [6.2, 7], [5, 9.6], [3.2, 11.4], [1.2, 12.2], [-5, 12.2], [-6.6, 10.6]], 0.05, gloss(STEEL, [0, y + 0.03, 0], { rot: [90, 0, 0] })); for (const [x, z, r] of [[-4.6, 8.8, 0.9], [-2, 9.6, 0.9], [0.6, 9.4, 0.9], [2.9, 7.8, 0.8], [4.6, 5.2, 0.7]] as const) k.cyl(r, 0.05, gloss(INK, [x, y + 0.06, z], { sides: 16 }));
      for (let i = 0; i < 17; i++) { const x = -5.8 + i * 0.72, l = 13.5 - i * 0.42; k.box(0.12, 0.05, l, gloss(i % 2 ? WHITE : PALE, [x, y + 0.1, -4.2 + l / 2])); k.box(0.42, 0.16, 1.5, matte(INK, [x, y + 0.12, -3.2])); } });
    k.box(15.2, 0.05, 1.2, { mat: 'lamp', tint: PALE, at: [0, y, -9.4], solid: false }); k.box(9.6, 0.05, 1, { mat: 'lamp', tint: PALE, at: [-2.4, y, 9], solid: false });
  },
  poster: (k, r) => { const y = r.deck; k.box(r.w * 2 + 2, 0.7, r.l, wood(SILVER, [0, y - 0.7, 0])); k.deco(() => { k.box(r.w * 2 + 0.8, 0.06, r.l - 1.4, { mat: 'deck', at: [0, y, 0] }); for (const q of [-1, 1]) { k.box(0.5, 0.25, r.l, gloss(SOOT, [q * (r.w + 0.9), y, 0])); for (const z of [-12, 0, 12]) k.cyl(0.7, 11, wood(STEEL, [q * r.w, y - 11.6, z], { sides: 8 })); } }); k.sign({ at: [0, y + 0.1, 0], rot: [-90, 90, 0], size: [r.l - 3, 11], text: 'SUNNY SPELLS\nAHEAD!', font: 'display', fg: TAXI }); },
  beds: (k, r) => { const y = r.deck; k.box(r.w * 2 + 0.6, 1.2, r.l, wood(ASH, [0, y - 1.28, 0])); for (const [x, z] of [[-2.9, -4.9], [2.9, -5.2], [-2.8, 5.1], [3, 4.8]] as const) { k.box(5.6, 1.6, 9.6, matte(PALE, [x, y - 1.6, z], { round: 0.5 })); k.deco(() => { for (const q of [-1.6, 0, 1.6]) k.box(0.3, 0.04, 9, matte(STEEL, [x + q, y + 0.01, z])); k.box(3.6, 0.7, 1.7, matte(WHITE, [x, y - 0.1, z - 3.6], { round: 0.3 })); }); } },
};
/** A flat boat with bulbs along its sides. */
function hull(k: TrackKit, r: Raft, name: string): void {
  const y = r.deck, w = r.w + 1; k.box(w * 2, 2.4, r.l, { mat: 'deck', at: [0, y - 2.4, 0] }); k.deco(() => { for (const q of [-1, 1]) { k.box(0.6, 3, r.l + 0.4, gloss(INK, [q * w, y - 2.6, 0])); k.box(0.7, 0.3, r.l + 0.4, gloss(PALE, [q * w, y + 0.36, 0])); } for (const q of [-1, 1]) k.box(w * 2, 0.06, 0.9, lamp(PALE, [0, y, q * (r.l / 2 - 0.6)])); });
  for (const q of [-1, 1]) { bulbs(k, [[q * w, y + 0.95, -r.l / 2 + 1], [q * w, y + 0.95, 0], [q * w, y + 0.95, r.l / 2 - 1]], 3.2, '#fff3d0'); k.sign({ at: [q * (w + 0.34), y - 0.7, 0], rot: 90 * q, size: [r.l * 0.55, 1.5], text: name, font: 'serif', fg: PALE }); }
}
/** Four taxis, bumper to bumper, side by side: their drivers have tied them together and gone home. */
function ranks(k: TrackKit, r: Raft): void { for (const x of [-2.4, 2.4]) for (const z of [-5.7, 5.7]) { k.group({ at: [x, r.deck - 3.68, z] }, () => taxi(k)); taxiSign(k, [x, r.deck - 3.68, z], 0, z > 0 ? 'TAXI' : 'BOAT'); } k.blocker(9, 0.5, r.l, { at: [0, r.deck - 0.52, 0], surf: 'road' }); }

export function harbour(k: TrackKit): FloodData {
  const x0 = -126, x1 = 246, z0 = 86, z1 = 178, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.deco(() => k.box(x1 - x0, 1, z1 - z0, { mat: 'paving', at: [cx, FLOOR - 1, cz] })); F.water(k, 'basin', { at: [cx, cz], size: [x1 - x0, z1 - z0], level: basin, mat: 'water', deep: false }); k.blocker(x1 - x0, 1, z1 - z0, { at: [cx, -6.4, cz], surf: 'water' });
  for (const r of RAFTS) { const m = moor(k, r); if (r.fast) { k.group({ at: [m.at[0], BRIM, m.at[1]], rot: m.yaw }, () => BUILD[r.name](k, r)); continue; } F.float(k, r.name, { at: [m.at[0], FLOOR + 1.6 - Math.min(0, r.deck - 1.6), m.at[1]], rot: m.yaw, level: basin, draft: 0, bob: 0.14, build: () => BUILD[r.name](k, r) }); }
  // while the rafts still stand in the mud, their road is there all the same, unseen: the gate is shut, but whoever plans or measures the last lap needs a floor to stand on
  k.mover('dry', { castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? 0 : -9000, 0); q.identity(); }, build: () => { for (const r of RAFTS) if (!r.fast) { const m = moor(k, r); k.blocker(r.w * 2, 0.5, r.l, { at: [m.at[0], BRIM + r.deck - 0.5, m.at[1]], rot: m.yaw, surf: 'road' }); } } });
  // walls and what stands on them
  barrier(k, [x0 + 40, z0], [196, z0], -10, 40, 2); barrier(k, [x0, z1], [x1, z1], -10, 40, 2); barrier(k, [x1, 80], [x1, z1], -10, 40, 2); barrier(k, [x0, 146], [x0, z1], -10, 40, 2); barrier(k, [x0, z0], [x0, 110], -10, 40, 2);
  k.deco(() => { k.box(x1 - x0, 11, 3, { mat: 'ashlar', at: [cx, FLOOR, z1 + 1.5] }); k.box(300, 11, 3, { mat: 'ashlar', at: [48, FLOOR, z0 - 1.2] }); k.box(3, 11, 90, { mat: 'ashlar', at: [x1 + 1.5, FLOOR, cz] }); k.box(3, 11, 34, { mat: 'ashlar', at: [x0 - 1.5, FLOOR, 162] }); k.box(3, 11, 28, { mat: 'ashlar', at: [x0 - 1.5, FLOOR, 98] }); });
  const sheds = ['BONDED STORE No 9', 'PIER 13', 'IMPORT', 'EXPORT', 'DEPORT', 'SUPPORT', 'SEAFOOD, LOOSE', 'NOTHING TO SEE']; for (let i = 0; i < 9; i++) { const x = 182 - i * 31; house(k, [x, FLOOR + 8, z0], 0, { w: 30, h: 20 + (i % 3) * 7, d: 11.6, mat: i % 2 ? 'ashlar' : 'houseC', crown: i % 3 }); if (sheds[i]) k.sign({ at: [x, 8.5, z0 + 0.7], size: [23, 2.8], text: sheds[i], font: 'serif', fg: PALE, bg: SOOT, border: STEEL }); }
  for (let i = 0; i < 12; i++) house(k, [232 - i * 31, 1, z1 + 9], 180, { w: 30, h: 11 + ((i * 7) % 5) * 5, d: 18 }); for (let i = 0; i < 3; i++) house(k, [x1 + 9, 1, 104 + i * 28], -90, { w: 27, h: 20 + i * 5, d: 18 });
  for (const x of [168, 92, 20, -58]) crane(k, [x, 1.5, z1 + 1]); steamer(k, [70, 0, 164]); k.box(300, 1, 7, { mat: 'paving', at: [cx, 1.06, z1 + 5], solid: false });
  // the slipway and the way up into the alley; two laps long, sandbags keep the race in and the water out
  street(k, [{ p: [SLIP[0] + 14, SLIP[1] - 2.1, SLIP[2]], w: 9 }, ...HARD.pts], { w: 10.5, mat: 'lane' }); const G = HARD.part('hard', 'sandbags').slice(1); cliff(k, HARD.pts.slice(5), 1, 10.8); cliff(k, HARD.pts.slice(3, -12), -1, 10.8); row(k, G, 1, 11.4, { every: 7, base: -4, min: 32, max: 46 }); house(k, [HARD.at('hard')[0] + 2, -4, 114], 0, { w: 14, h: 34, d: 14 });
  const bag = HARD.at('sandbags'); k.mover('sandbags', { motion: (_t, p, q, c) => { p.set(bag[0], bag[1] - 22 * F.ease(1, 4, c.finalT), bag[2] - 6); q.identity(); }, build: () => { k.blocker(22, 14, 3.4, { at: [0, 0, 0] }); k.deco(() => { for (let y = 0; y < 4; y++) for (let i = 0; i < 9 - y; i++) k.box(2.7, 1.25, 2.6, matte((i + y) % 3 ? ASH : STEEL, [-10.4 + y * 1.25 + i * 2.6, y * 1.1, 0], { round: 0.5 })); k.box(12, 2.6, 0.3, wood(SILVER, [0, 4.6, 0])); for (const q of [-4, 4]) k.box(0.4, 5, 0.4, wood(ASH, [q, 2, 0.2])); }); k.sign({ at: [0, 5.9, -0.2], rot: 180, size: [11, 2.1], text: 'SEA: CLOSED', font: 'display', fg: INK }); } });
  for (const q of beside(HARD.part('hard', 'top'), 9.4, 9, 3)) if (q.at[2] < 46 || q.at[2] > 84) /* not in front of the big sign */ lampPost(k, q.at, q.yaw - 90);
  return net(k);
}

/** Nobody drowns in this town: whoever misses a raft is picked up by the next piece of furniture that comes along outside of them, and set down on the slipway, a little later and a lot wiser. */
function net(k: TrackKit): FloodData {
  const depth = 2.4, half = 36, bed = [...AFLOAT.pts, ...HARD.pts.slice(0, 4)], n = bed.length, path = beside(bed, 15).map((q, i): V3 => { const back = F.ease(n - 10, n - 2, i), m = bed[i].p; return [q.at[0] + (m[0] - q.at[0]) * back, BRIM - depth - 0.15, q.at[2] + (m[2] - q.at[2]) * back]; });
  const R = k.curve(path.map((p) => ({ p })), { step: 3 }), pts = R.frames.map((f) => f.pos.clone()), gapS = R.frames[1].s - R.frames[0].s, length = R.frames[R.frames.length - 1].s, speed = 22, count = 9, gap = length / count;
  const f: FloodData = { name: 'net', path: pts, spacing: gapS, length, half, depth, start: -length / speed - 1, speed, floats: [], gap, seat: 1.3 }; for (let i = 0; i < count; i++) f.floats.push(k.mover(`net${i}`, { build: () => driftwood(k, i), motion: (t, p, q, c) => { const s = c.finalT < 0 ? -1 : floatAt(f, i, c); if (s < 0 || s > length - 3) { p.set(0, -9000, 0); q.identity(); return; } const x = Math.min(R.frames.length - 1.001, s / gapS), j = Math.floor(x), a = R.frames[j], b = R.frames[j + 1]; p.copy(a.pos).lerp(b.pos, x - j); p.y = BRIM + 0.16 * Math.sin(t * 2 + i); q.setFromAxisAngle(UP, Math.atan2(a.tan.x, a.tan.z) + 0.12 * Math.sin(t * 0.8 + i)); } })); k.more.floods.push(f); return f;
}

function crane(k: TrackKit, at: V3): void { k.group({ at }, () => k.deco(() => { for (const x of [-3, 3]) for (const z of [-3, 3]) k.box(0.9, 16, 0.9, matte(INK, [x, 0, z])); k.box(8, 1, 8, matte(SOOT, [0, 15.6, 0])); k.box(6, 5, 6, gloss(COAL, [0, 16.6, 0])); k.box(2.4, 1.8, 0.2, lamp('#fff1cf', [0, 18.4, -3.1])); k.box(1.4, 1.4, 34, matte(SOOT, [0, 24, -15], { rot: [22, 0, 0] })); k.box(0.15, 17, 0.15, gloss(ASH, [0, 13, -29])); k.box(4.6, 3, 4.6, wood(SILVER, [0, 10.4, -29])); })); }
/** The steamer that was going to leave tonight. */
function steamer(k: TrackKit, at: V3): void {
  k.group({ at, rot: 90 }, () => k.deco(() => { k.extrude([[-7, -9], [7, -9], [8, 9], [-8, 9]], 74, gloss('#1b1d24', [0, 0, 0])); k.extrude([[-7, -9], [7, -9], [8, 9], [-8, 9]], 74.4, gloss(SLATE, [0, -0.2, 0], { scale: [1.03, 0.3, 1] })); k.box(11, 6, 44, gloss(PALE, [0, 9, -4])); k.box(9, 5, 26, gloss(PALE, [0, 15, -4])); for (const z of [-14, -3, 8]) { k.cyl(2.2, 12, gloss(SOOT, [0, 19, z], { sides: 14, rot: [-6, 0, 0] })); k.cyl(2.45, 2, gloss(PALE, [0, 26, z - 0.73], { sides: 14, rot: [-6, 0, 0] })); } for (let i = 0; i < 17; i++) for (const y of [4, 12]) k.ball(0.62, lamp('#fff1cf', [y > 9 ? 5.55 : 7.85, y, -31 + i * 3.7], { seg: 7, scale: [0.25, 1, 1] })); }));
  k.sign({ at: [at[0] + 24, 6.8, at[2] - 8.2], rot: 180, size: [20, 2], text: 'S.S. ALIBI', font: 'serif', fg: PALE });
}
