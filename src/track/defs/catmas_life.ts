// THE NIGHT BEFORE CATMAS, part 6: kibble that shows the way, things that ask to be knocked over, and everybody who stayed up to watch.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock } from '../props/knockables.ts';
import { gloss, paint } from './catmas_look.ts';
import { C, FAIRY, garland, MANTEL, RAD, T, TABLE } from './catmas_plan.ts';

/** Small toys with a good sound. They stand where cats run anyway: whoever knocks something over gets kibble for it. */
export function toys(k: TrackKit): void {
  k.knockKind('pin', { radius: 0.95, height: 3.6, sound: 'wood', build: () => { // a skittle that is also a snowman
    k.lathe([[0, 0], [0.8, 0], [1.05, 0.9], [0.62, 2.1], [0.5, 2.3], [0.74, 2.9], [0.45, 3.5], [0, 3.62]], gloss('#fbf6ff', { sides: 14 } as object)); k.torus(0.62, 0.17, paint(C.red, { at: [0, 2.24, 0], seg: 10, sides: 4 })); k.box(0.34, 0.9, 0.16, paint(C.red, { at: [0.3, 1.4, 0.72], rot: [-14, 14, 0] })); k.cone(0.13, 0.6, paint('#ff8a3c', { at: [0, 2.92, 0.62], rot: [90, 0, 0], sides: 8 })); for (const s of [-1, 1]) k.ball(0.1, paint(C.ink, { at: [s * 0.26, 3.1, 0.62], seg: 8 })); } });
  for (const [name, a, b] of [['blockR', C.red, C.cream], ['blockB', C.blue, C.gold], ['blockG', C.green, C.cream]] as [string, Hex, Hex][]) k.knockKind(name, { radius: 1.15, height: 2, sound: 'wood', build: () => { // a building block with a paw on every side
    k.box(2, 2, 2, paint(b)); for (let i = 0; i < 4; i++) k.group({ rot: i * 90 }, () => { k.box(1.6, 1.6, 0.1, paint(a, { at: [0, 0.2, 1] })); k.box(0.6, 0.45, 0.1, paint(b, { at: [0, 0.55, 1.06] })); for (const x of [-0.42, 0, 0.42]) k.box(0.24, 0.3, 0.1, paint(b, { at: [x, 1.12 + (x ? 0 : 0.14), 1.06] })); }); } });
  k.knockKind('jingle', { radius: 0.95, height: 2.1, sound: 'metal', build: () => { k.ball(0.95, gloss(C.gold, { at: [0, 0.95, 0], seg: 14 })); k.torus(0.93, 0.12, gloss('#d99a2e', { at: [0, 0.95, 0], seg: 12, sides: 4 })); k.torus(0.3, 0.1, gloss(C.gold, { at: [0, 2, 0], rot: [90, 0, 0], seg: 8, sides: 4 })); for (const s of [-1, 1]) k.ball(0.17, paint(C.ink, { at: [s * 0.4, 0.62, 0.72], seg: 4 })); } });
  for (const [name, c] of [['dropR', '#e8424f'], ['dropG', '#43b36a'], ['dropV', '#8f6be0']] as [string, Hex][]) k.knockKind(name, { radius: 0.85, height: 1.6, sound: 'soft', build: () => k.lathe([[0, 0], [0.9, 0], [0.92, 0.3], [0.8, 0.85], [0.55, 1.33], [0.26, 1.56], [0, 1.6]], gloss(c, { sides: 14 } as object)) });
}

export function clutter(k: TrackKit): void {
  toys(k); const block = ['blockR', 'blockB', 'blockG'], drop = ['dropR', 'dropG', 'dropV'];
  // ten snowmen at the far end of the paper roll, which makes it a bowling alley
  for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) k.knock('pin', [-1 - row * 2.5, 0.06, 95 + (i - row / 2) * 2.9], { rot: 90 });
  // hearth: jingle bells on the way out of the gate, blocks where the corner is cut
  for (const [x, z] of [[-30, -55.6], [-22, -68.4], [34, -55.4], [17, -70.4]]) k.knock('jingle', [x, 0.06, z]); [[139, -41, 0], [142.6, -36.4, 1], [145.4, -31, 2], [141.4, -37.4, 1]].forEach(([x, z, c], i) => k.knock(block[c], [x - (i === 3 ? 3 : 0), 0, z + (i === 3 ? 2.4 : 0)], { rot: 20 + i * 24 }));
  // canyon and lane: gumdrops
  for (const [x, y, z, c] of [[149.4, 0.06, 1, 0], [164.4, 0.06, 0, 1], [148.8, 5.5, 56, 2], [104, 0.06, 98.8, 0], [71, 0.06, 101.4, 1], [18, 0.06, 88.8, 2], [-34, 0.06, 101.2, 1], [-46, 0.06, 100, 0]]) k.knock(drop[c], [x, y, z]);
  // the coffee table
  knock(k, 'mug', [-57.6, TABLE.y, 0.4], { look: 2, scale: 1.7 }); knock(k, 'candle', [-41, TABLE.y, -5.2], { scale: 1.7 }); knock(k, 'fruit', [-27, TABLE.y, -8.6], { look: 1, scale: 1.8 }); knock(k, 'fruit', [-23.6, TABLE.y, -9.8], { look: 0, scale: 1.8 }); knock(k, 'pencils', [-46, TABLE.y, 17.6], { scale: 1.8 }); k.knock('dropV', [-30, TABLE.y, 13.8]); k.knock('dropR', [-8, TABLE.y, 6.4]); k.knock('blockB', [57, 0, -14.6]); k.knock('blockR', [59.6, 0, -13.2]);
  // the shelf over the fire
  const y = MANTEL.y; knock(k, 'figurine', [50, y, -121.6], { scale: 1.6, look: 1, rot: 0 }); knock(k, 'bauble', [46.4, y, -121], { scale: 1.5 }); knock(k, 'candle', [-3, y, -121.8], { scale: 1.6 }); knock(k, 'figurine', [-7, y, -104.4], { scale: 1.6, look: 0, rot: 180 }); for (const [x, z] of [[-58, -121.4], [-62, -122], [-77, -104.4]]) k.knock('jingle', [x, y, z]);
  // window ledge and window seat
  for (const [x, z] of [[-1, 135.6], [-14, 143.6]]) k.knock('pin', [x, 15, z], { rot: 180 }); k.knock('blockG', [-22, 14.4, 120]); k.knock('blockR', [-24.6, 14.4, 122]);
}

/** Dotted lines for people who wonder where one might go. */
export function crumbs(k: TrackKit): void {
  const up = (p: V3): V3 => [p[0] + T[0], p[1] + T[1], p[2] + T[2]];
  k.kibble([[152.8, 9.6, 37], [153.6, 10.6, 42], [154.6, 8, 49]], 4); k.kibble([[175.2, 8, -4], [175, 14.4, 6], [174.8, 14.8, 15], [174.8, 12, 25]], 5); k.kibble([[107.4, 0.5, 90], [96.4, 0.6, 87], [84, 1.3, 79.8], [71.7, 2.8, 69.3]], 6);
  k.kibble([1040, 1062, 1084, 1106].map((a) => up(garland(a, 0, 0.3))), 5); k.kibble([[25, 15.3, 139.6], [8, 15.3, 140.4], [-9, 15.3, 139.4]], 5); k.kibble([[-29.7, 13.3, 31], [-29.2, 13.3, 24], [-27.6, 13.3, 16.4]], 4); k.kibble([[-40, 0.5, 88.6], [-50, 0.5, 82.2], [-59, 0.8, 73], [-66, 0.8, 58], [-68, 0.6, 45]], 6); k.kibble([[-66, 0.4, 34], [-54, 0.4, 17], [-37, 0.4, 7]], 5); k.kibble([[48, 6.6, -67], [56, 8.6, -66.6], [64, 8, -66]], 3);
  k.kibble(FAIRY.slice(3, 7).map((p): V3 => [p[0], p[1] + 0.5, p[2]]), 5); k.kibble([[52, 22.6, -96.6], [16, 23, -96.8], [-34, 22, -96.8]], 7); k.kibble([[-18, 28.4, -110], [-30, 28.4, -116], [-42, 28.4, -110]], 5); k.kibble([[-108, 33.4, -113], [-117, 33, -113], [-128, 25, -112.6]], 4);
}

/** Everybody who was sent to bed hours ago. */
export function crowd(k: TrackKit): void {
  const y = MANTEL.y, L: [number, number, number, number, ('sit' | 'loaf' | 'sleep' | 'wave')?][] = [
    [48, y, -101.4, 200, 'sit'], [-54, y, -101.6, 190, 'wave'], [-73, y, -124, 20, 'loaf'], [74, 14.4, 117, 180, 'wave'], [67.6, 14.4, 118.6, 170, 'sit'], [2, 14.4, 116.6, 180, 'sit'], [12, 14.4, 117.6, 190, 'loaf'], [-62, 14.4, 116, 160, 'sit'],
    [-150, 21, -37, 180, 'sit'], [-141, 21, -36, 190, 'wave'], [-100, 35.6, -77.2, 180, 'loaf'], [-70, 35.6, -77.2, 175, 'sit'], [49.4, 13, 79.6, 0, 'wave'], [-25.6, 13, 82, 20, 'sit'], [173, 15, 78, 250, 'sit'], [104, 12.6, -1.4, 200, 'sleep'], [-61, TABLE.y, -17, 40, 'sit'], [-5.4, TABLE.y, 29, 220, 'wave'], [136, 24.2, 16, 90, 'loaf']];
  for (const [x, h, z, r, pose] of L) k.spectator([x, h, z], r, { pose });
}
export { RAD };
