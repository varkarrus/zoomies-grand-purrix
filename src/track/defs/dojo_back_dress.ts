// Getaway Cat: pads, boxes and the trail of dropped loot; notices that have been brought up to date overnight; sounds; nets; the flyover.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { LEAF, polar, SPIN, TOWER, TRAPS } from './dojo_castle.ts';
import { CREAM, GOLD, INDIGO, INK, RED, STAGE, Y } from './dojo_kit.ts';
import { GROVE } from './dojo_garden.ts';
import { SLIDE } from './dojo_back_plan.ts';

const FREE = { solid: false } as const;

/** What is on the main road. The golden fish are the loot: somebody's sack has a hole in it. */
export function onRoad(k: TrackKit): void {
  k.boostPad([0, 0.2, -141], 180, { w: 9 }); k.boostPad([30, 0.2, -220], 90, { w: 8 }); k.boostPad([99.4, 0.31, -220], 90, { w: 8 }); const g = k.curve([...GROVE.slice(6)].reverse(), { step: 1 }).at(17); k.boostPad([g.pos.x, g.pos.y + 0.09, g.pos.z], (Math.atan2(g.tan.x, g.tan.z) * 180) / Math.PI, { w: 7 }); k.boostPad([97, 27.17, 7], [2.6, -90, 0], { w: 8 }); k.boostPad([8, Y.attic + 0.06, 7.4], -90, { w: 7 }); k.boostPad([-100, 26.82, 7], [-4.6, -90, 0], { w: 8 });
  k.items([0, 0.15, -112], 180); k.items([110, 0.3, -218], 80); k.items([86, 26.5, 7], -90, { count: 4 }); k.items([-153, 14, 200], 90, { count: 3, gap: 3.4 }); k.items([-113, 4, 186], 90, { count: 4 }); k.items([0, 4, 134], 176, { count: 4 });
  const trail = (n: number, ...p: V3[]) => k.kibble(p, n, 0.9);
  trail(5, [3, 0.5, -88], [1, 0.5, -96], [-1.6, 0.5, -104]); trail(3, [58, 6.8, -220], [66, 7.6, -220], [73, 6.2, -220]); trail(7, [136, 0.8, -145], [136.6, 1.2, -129], [131.4, 1.2, -113], [129.8, 0.9, -100], [131, 0.8, -93]);
  trail(3, [48, 31.6, 7.2], [43, 32, 7.3], [38, 31, 7.4]); trail(3, [-42, 33.2, 7.3], [-47, 33.6, 7.2], [-52, 32.6, 7.1]); trail(4, [-108, 27.4, 8], [-122, 29.8, 9], [-138, 32.4, 9]); trail(4, [-164.6, 33.9, 24.6], [-168, 34.1, 30], [-172.4, 33.9, 37]);
  const S = k.curve(SLIDE.slice(1), { step: 2 }), on = (s: number, off: number): V3 => { const f = S.at(s); return f.pos.clone().addScaledVector(f.right, off).addScaledVector(f.up, 0.9).toArray() as V3; };
  for (const [s, off] of [[46, 2.4], [110, -2.2], [178, 1.8]]) k.kibble([on(s - 5, off), on(s, off * 0.7), on(s + 5, off * 0.3)], 3, 0);
  trail(4, [-20, 4, 184], [-7, 4, 176], [-1.6, 4, 164]); trail(4, [5, 4, 52], [6.4, 4, 38], [2.2, 4, 18]); trail(3, [0, 4.4, -5], [0, 2.4, -17], [0, 0.8, -28]);
}

/** A sheet of paper on two posts. */
function notice(k: TrackKit, at: V3, rot: number, size: [number, number], text: string, o: { fg?: string; bg?: string; border?: string; up?: number } = {}): void {
  const [w, h] = size, up = o.up ?? 2.6; k.group({ at, rot }, () => { for (const s of [-1, 1]) k.cyl(0.2, up + h + 0.4, { mat: 'timber', at: [s * (w / 2 - 0.5), 0, -0.3], sides: 6, ...FREE }); k.box(w + 0.5, h + 0.5, 0.24, { mat: 'timberLight', at: [0, up - 0.25, 0], ...FREE }); k.sign({ at: [0, up + h / 2, 0.18], size: [w, h], text, font: 'brush', fg: o.fg ?? INK, bg: o.bg ?? CREAM, border: o.border ?? RED }); });
}

/** The castle has had a bad night, and has put up signs about it. */
export function notices(k: TrackKit): void {
  k.sign({ at: [-13.6, 4.1, -111.82], size: [6, 2.6], text: 'SOMEBODY WALKED\nON THE GRAVEL', font: 'brush', fg: RED, bg: CREAM }); // the other side of the front's; the paw prints have always been there
  notice(k, [13.4, 0, -88], -14, [6.6, 5], 'WANTED\nFOR STEALING FISH:\nA CAT', { bg: '#ffe9b4' });
  k.sign({ at: [134, 38.85, -34.26], rot: 180, size: [11.8, 2.8], text: 'NOT AN ENTRANCE', font: 'brush', fg: CREAM, bg: INDIGO, border: GOLD }); // whoever reads this is on the way past it, upwards, at speed
  k.group({ at: [-171.6, 34, 23.4], rot: 160 }, () => { for (const s of [-1, 1]) k.cyl(0.24, 8.4, { mat: 'timber', at: [s * 4.4, 0, -0.3], sides: 6, ...FREE }); k.box(9.8, 3.7, 0.24, { mat: 'timberLight', at: [0, 4.5, 0], ...FREE }); k.sign({ at: [0, 6.35, 0.18], size: [9.2, 3.2], text: 'FIRE ESCAPE\n(WE ARE OUT OF FIRE)', font: 'brush', fg: INK, bg: CREAM, border: RED }); });
  notice(k, [118.4, 0.5, -86], 196, [6, 3.4], 'HOLD ON.\nIT LETS GO', { border: '#5d9b63' });
}

/** Which things make which noise. */
export function voices(k: TrackKit): void {
  const say = (sound: string, at: V3, size: V3, when?: (t: number) => boolean) => k.zone('trigger', at, size, { name: `sfx:${sound}`, when: when && ((t) => when(t)) });
  say('catapult', [134, 7, -80], [30, 9, 14]); say('whoosh', [134, 36, -40], [24, 12, 6]); say('bell', [0, 15.5, -5.2], [8, 5, 8]); for (const [x, z] of TRAPS) say('creak', [x + LEAF.w * 1.5, 0, z + LEAF.l / 2], [LEAF.w * 3, 8, LEAF.l]);
  for (let a = 6; a < 90; a += 14) say('pageTurn', polar(STAGE.x, STAGE.z, 26, a, 8), [9, 8, 9], (t) => { const d = (((-t * SPIN * 180) / Math.PI - a) % 72 + 72) % 72; return d < 9 || d > 63; }); // a painted wall is passing here
  k.zone('trigger', [0, 10, -60], [70, 40, 60], { name: 'sfx:gong', when: (_t, c) => c.finalT >= 0 && c.finalT < 2 });
  k.zone('camera', [134, 22, -58], [40, 52, 56], { cam: { pitch: 4, fov: 1.1, dist: 1.25 } }); // see what is about to happen to you
  k.zone('camera', [TOWER, 22, 96], [24, 30, 76], { cam: { pitch: 9, fov: 1.08, dist: 1.1 } }); // and which drum is next
}

/** Nets: where one could now fall or fly behind the scenery. */
export function nets(k: TrackKit): void {
  for (const s of [-1, 1]) k.blocker(24, 43, 1, { at: [s * 50.5, 4, -0.8] }); // out of an ear, round the cheek and down to the gate: a very short lap
  k.blocker(33, 9, 1, { at: [0, 28.6, 0] }); // or through the stripes on its forehead, which are windows
  k.blocker(1, 34, 15.6, { at: [-62.5, 27, -8.4] }); k.blocker(1, 56, 32, { at: [-62.5, 5, -32] }); // or in a long glide off the roof, over the heads of those on the whiskers
}

export function flyover(k: TrackKit): void {
  k.flyover(
    { from: [-46, 30, 34], to: [6, 9, -52], lookFrom: [20, 30, -120], lookTo: [22, 12, -200], dur: 4 },
    { from: [135, 6, -134], to: [128, 27, -112], lookFrom: [134, 10, -70], lookTo: [134, 33, -30], dur: 3.6 },
    { from: [-214, 50, 30], to: [-206, 22, 186], lookFrom: [-168, 34, 60], lookTo: [-140, 10, 196], dur: 4 });
}
