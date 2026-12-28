// Case Closed, part 4: up. Four letters of the big sign stand behind the club to dry, one on top of the other; on the roof next door lies the biggest umbrella in stock; and behind the kitchen hangs the rope merchant's best carpet.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { gloss, INK, lamp, matte, PALE, SILVER, SOOT, STEEL, TAXI, thin, WHITE } from './noir_look.ts';
import { BLUE } from './noir_back_look.ts';
import { CORNER, DOME, FOOT, HALF, IN, JUMP, LETTERS, LEAP, NEXT, RISE, ROPE, TONGUE, topOf } from './noir_back_plan.ts';
import { RAD } from './noir_plan.ts';
import { barrier, bulbs, lampPost } from './noir_town.ts';

/** The letters. Each is a block with its face to the club: up it, on to the next. The boxes they came in are the rest of the stairs. */
export function letterStairs(k: TrackKit): void {
  const w = HALF * 2, ground = 5; k.road([{ p: [IN[0] + 1, IN[1], IN[2]], w: HALF }, { p: [IN[0] - 3, IN[1] + 0.2, IN[2] - 0.6], w: HALF }, { p: [28, FOOT - 0.3, -124], w: HALF }, { p: [LETTERS[0].x - 0.5, FOOT, LETTERS[0].z], w: HALF }], { mat: 'deck', side: 'paint', tint: 1, thick: 2 });
  for (const s of [-1, 1]) { barrier(k, [IN[0], IN[2] + s * HALF], [LETTERS[0].x, LETTERS[0].z + s * HALF], ground, FOOT + 4, 0.5); k.deco(() => k.tube([[IN[0], IN[1] + 1.4, IN[2] + s * HALF], [LETTERS[0].x, FOOT + 1.4, LETTERS[0].z + s * HALF]], 0.16, gloss(PALE, undefined, { sides: 5 }))); }
  LETTERS.forEach(({ c, x, z }, i) => {
    const top = topOf(i), last = i === LETTERS.length - 1, far = last ? x : LETTERS[i + 1].x;
    if (!last) { k.box(x - far + 0.4, top - ground, w, { mat: 'brick', tint: '#a9b6c8', at: [(x + far) / 2, ground, z], surf: 'road' }); k.box(x - far - 0.6, 0.06, w - 3, { mat: 'deck', at: [(x + far) / 2, top, z] }); for (const s of [-1, 1]) { barrier(k, [x, z + s * (HALF + 0.3)], [far, z + s * (HALF + 0.3)], top - 1, top + 4, 0.5); k.deco(() => { for (const h of [0.9, 1.7]) k.box(x - far, 0.16, 0.16, gloss(STEEL, [(x + far) / 2, top + h, z + s * (HALF + 0.2)])); for (const q of [0.1, 0.5, 0.9]) k.box(0.2, 1.8, 0.2, gloss(STEEL, [x + (far - x) * q, top, z + s * (HALF + 0.2)])); }); } }
    // the face: a dark box with a rim of bulbs, and one letter as wide as the stairs. Paws hold on it
    const foot = top - RISE; k.box(0.7, RISE, w + 0.16, { mat: 'paint', tint: '#0d1730', at: [x + 0.1, foot, z], surf: 'scratch' }); k.group({ at: [x + 0.5, foot, z], rot: 90 }, () => { k.sign({ at: [0, RISE / 2, 0.06], size: [8.4, RISE - 0.5], text: c, font: 'display', fg: BLUE, glow: 2.6 }); for (const q of [-1, 1]) for (const n of [0, 1, 2]) k.sign({ at: [q * 6.3, 1 + n * 2, 0.06], size: [2.2, 1.7], icon: 'arrowU', fg: '#8fc4ff', glow: 1.1 }); });
    bulbs(k, [[x + 0.6, top - 0.15, z - HALF + 0.4], [x + 0.6, top - 0.15, z], [x + 0.6, top - 0.15, z + HALF - 0.4]], 1.15, '#cfe4ff'); k.deco(() => k.box(1, 0.12, w, { mat: 'lamp', tint: '#8fc4ff', at: [x - 0.2, top + 0.03, z] })); k.light([x + 5, foot + 3.4, z], '#4d95ff', { intensity: 1.5, radius: 20 });
  });
  // the walk to the parapet: the south-east corner of that roof, where the washing line is tied
  const cx = (CORNER.x0 + CORNER.x1) / 2, cz = (CORNER.z0 + CORNER.z1) / 2; k.box(CORNER.x1 - CORNER.x0 + 0.6, 0.14, CORNER.z1 - CORNER.z0 + 1.6, { mat: 'deck', at: [cx, NEXT.y - 0.02, cz - 0.4], surf: 'road' });
  // and a gangway under the first yards of it: whoever jumps past the line lands here, and gets a second try at the end
  const yaw = -43, mid: V3 = [-50.6, NEXT.y, -114.4], half = 15.5, wide = 5.4; k.group({ at: mid, rot: yaw }, () => { k.box(wide * 2, 0.5, half * 2, { mat: 'deck', at: [0, -0.52, 0], surf: 'road' }); k.deco(() => { for (const q of [-1, 1]) { k.box(0.3, 0.3, half * 2 - 9, gloss(STEEL, [q * wide, 2.6, 4])); for (let i = 0; i < 4; i++) k.box(0.3, 3, 0.3, gloss(STEEL, [q * wide, -0.4, -6 + i * 6.8])); k.box(0.4, 0.4, 26, matte(SOOT, [q * (wide - 1), -7.6, -8], { rot: [-32, 0, 0] })); } for (let i = 0; i < 3; i++) for (const q of [-1, 1]) k.box(0.12, 2.1, 5.4, thin((i + (q > 0 ? 1 : 0)) % 2 ? PALE : BLUE, [q * wide, 0.4, -2.6 + i * 6.8])); }); });
  const at = (x: number, z: number): [number, number] => { const a = yaw * RAD; return [mid[0] + x * Math.cos(a) + z * Math.sin(a), mid[2] - x * Math.sin(a) + z * Math.cos(a)]; }; for (const q of [-1, 1]) barrier(k, at(q * wide, -6.5), at(q * wide, half), NEXT.y - 0.5, NEXT.y + 7, 0.4);
}

const SLOT = 2.1;
/** The umbrella: 13 across, taut as a drum, on the roof beside the shop that sold it. */
export function umbrella(k: TrackKit): void {
  const { x, y, z, r } = DOME; k.cyl(r, 0.5, { mat: 'paint', tint: '#0d1730', at: [x, y - 0.1, z], sides: 24, surf: { type: 'bounce', power: 44, foot: 'cloth' } });
  k.deco(() => { k.lathe([[r + 0.2, 0.36], [r * 0.8, 0.74], [r * 0.5, 1.08], [r * 0.2, 1.28], [0, 1.34]], { mat: 'brolly', at: [x, y, z], sides: 36 }); k.cone(0.22, 1, gloss(SILVER, [x, y + 1.3, z], { sides: 7 })); });
  k.sign({ at: [NEXT.x0 + 1, y + 6.6, NEXT.z - 11.4], rot: 62, size: [15, 2.6], text: 'UMBRELLAS: ALL MUST GO', font: 'serif', fg: PALE, bg: INK, border: STEEL }); k.sign({ at: [NEXT.x0 + 1, y + 4.4, NEXT.z - 11.4], rot: 62, size: [9, 1.5], text: '(up)', font: 'hand', fg: INK, bg: PALE }); k.deco(() => { for (const q of [-6, 6]) k.box(0.4, 7.4, 0.4, matte(SOOT, [NEXT.x0 + 1 + Math.cos(62 * Math.PI / 180) * q - 0.3, y, NEXT.z - 11.4 - Math.sin(62 * Math.PI / 180) * q])); });
  // the boards on the other side
  const T = TONGUE, cx = (T.x0 + T.x1) / 2, cz = (T.z0 + T.z1) / 2; k.box(T.x1 - T.x0 - SLOT, 0.8, T.z1 - T.z0, { mat: 'planks', tint: WHITE, at: [cx + SLOT / 2, T.y - 0.79, cz] });
  k.quad([T.x0 - 0.9, T.y, T.z1], [T.x0 + SLOT + 0.1, T.y, T.z1], [T.x0 + SLOT + 0.1, T.y, T.z0], [T.x0 - 0.9, T.y, T.z0], { mat: '', only: 'collision', surf: { type: 'road', oneWay: true } }); // they stop a cat's breadth short of the wall, with slats across the gap: whoever claws his way up the mat below squeezes through between them
  k.deco(() => { for (let z = T.z0 + 0.4; z < T.z1; z += 1.3) k.box(SLOT + 0.3, 0.24, 0.3, { mat: 'planks', tint: WHITE, at: [T.x0 + SLOT / 2 + 0.05, T.y - 0.25, z] }); for (const s of [-1, 1]) k.box(0.6, 9.6, 0.6, matte(SOOT, [T.x0 + 0.5, T.y - 7.4, cz + s * 4], { rot: [0, 0, -45] })); for (let i = 0; i < 5; i++) k.box(0.9, 0.07, 2, matte(i % 2 ? INK : TAXI, [T.x1 - 0.5, T.y + 0.01, T.z0 + 1 + i * 2])); });
  // for whoever falls short: up a mat, as if nothing had happened
  k.box(0.5, 22, 15, { mat: 'sisal', at: [LEAP[0] + 0.2, LEAP[1] - 22.6, LEAP[2]], surf: 'scratch' });
  // beside the carpet stands a wall: whoever runs past it would have run off the roof
  for (const [z0, z1] of [[-14.6, -7.5], [7.5, 10.4]]) { k.box(1, 7, z1 - z0, { mat: 'brick', at: [LEAP[0], 21, LEAP[2] + (z0 + z1) / 2] }); barrier(k, [LEAP[0], LEAP[2] + z0], [LEAP[0], LEAP[2] + z1], 20, 40, 1); } k.sign({ at: [LEAP[0] + 0.56, 25.4, LEAP[2] - 11], rot: 90, size: [6, 2.4], icon: 'arrowR', fg: TAXI, glow: 0.8, bg: INK, border: STEEL });
}

/** What the roof of the rope merchant says to whoever comes from behind. */
export function overTheEdge(k: TrackKit): void {
  const [x, y, z] = JUMP; k.sign({ at: [x, y + 9.5, z - 1.86], rot: 180, size: [19, 2.6], text: 'KNOTT & SONS: THE QUICK WAY DOWN', font: 'serif', fg: PALE, bg: SOOT, border: STEEL }); k.sign({ at: [x, y + 7.6, z - 1.86], rot: 180, size: [9, 1.2], text: 'rope: not included', font: 'hand', fg: PALE });
  k.deco(() => { for (let i = 0; i < 8; i++) k.box(2, 0.06, 1.4, matte(i % 2 ? INK : TAXI, [x - 7 + i * 2, y + 0.17, z + 0.1])); for (const d of [14.4, 18]) k.box(5, 0.05, 1.1, lamp(TAXI, [x, y + 0.07, z - d])); }); lampPost(k, [x - 9.4, y, z - 20], 90, { h: 10 });
  k.box(22, 0.1, 6, { mat: 'tar', at: [ROPE.x, ROPE.top - 0.2, ROPE.back - 5.6], solid: false }); k.road([{ p: [ROPE.x, ROPE.top, ROPE.back], w: 8 }, { p: [ROPE.x, ROPE.top, ROPE.back - 11.6], w: 8 }], { mat: 'tar', thick: 1.4 });
  for (const s of [-1, 1]) barrier(k, [ROPE.x + s * 8.4, ROPE.back + 1], [ROPE.x + s * 8.4, ROPE.back - 12], ROPE.top - 2, ROPE.top + 6, 0.5);
}
