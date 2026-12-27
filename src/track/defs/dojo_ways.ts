// Shadowpaw Keep: all the other ways round. One function per road: what it is built of, its pads and kibble, and the line for the bots.
// Heights: beams and kite above, scrolls, paper and rail beside, cellar and whiskers below, each in sight of the main road and of the next one.
import { Quaternion, Vector3 } from 'three';
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arc, CELLAR, CORNER, HATCH, LEAF, polar, SECRET, SPIN, TOWER, TRAPS } from './dojo_castle.ts';
import { GARDEN } from './dojo_garden.ts';
import { CREAM, ease, flight, INK, lilyLeaf, MAT, mix, RED, STAGE, stoneBase, taiko, wagasa, Y } from './dojo_kit.ts';
import { CREST, EAR_X, ridgeRoad } from './dojo_roofs.ts';

type P2 = [number, number];
const UP = new Vector3(0, 1, 0), FWD = new Vector3(0, 0, 1), RIGHT = new Vector3(1, 0, 0), tmp = new Quaternion();

/** A whole pine trunk as a beam: bark below, planed flat on top. The points lie on its top. */
function log(k: TrackKit, pts: V3[], w: number): void {
  const a = 1, ry = 1.9, t0 = Math.asin(a / ry), rx = w / Math.cos(t0), P: P2[] = [[-w, -0.03]]; for (let i = 0; i <= 10; i++) { const t = t0 - (Math.PI + 2 * t0) * (i / 10); P.push([rx * Math.cos(t), -a - 0.03 + ry * Math.sin(t)]); }
  const line = pts.map((p) => ({ p })); k.sweep(line, P, { mat: 'trunk', caps: true, step: 3 }); k.sweep(line, [[-w, 0], [w, 0]], { mat: 'trunkTop', id: 0.61, step: 3 });
}

// ------------------------------------------------------------------------------------------------------ castle

/** The path from the court to a drum under one of the eyes; s = 1: the open one. */
export const EYE_PATH = (s: number): { p: V3; w: number }[] => [[4.6, 0.1, -68, 3.6], [8.2, 0.12, -56, 3.6], [12, 0.13, -44, 3.8], [13.5, 0.14, -30, 4.2]].map(([x, y, z, w]) => ({ p: [s * x, y, z] as V3, w }));
const TRUNK_A: V3[] = [[13.5, 14, 1.4], [13.1, 14, 10], [11.6, 14, 22], [8.8, 14, 35]], TRUNK_B: V3[] = [[6.4, 14, 47], [3, 14, 59], [-2, 14, 70], [-5.6, 14, 80]], TRUNK_C: V3[] = [[-6.8, 14, 87], [-7.4, 14.3, 102], [-9.6, 14.9, 112], [-14.4, 15.7, 121.5]];
const GLIDE = (from: V3) => [{ p: from, w: 2.3 }, { p: [-9.6, 14.9, 112] as V3, w: 2.3 }, { p: [-13.6, 15.6, 120] as V3, w: 2.3, jump: 'glide' as const }, ...flight([-13.6, 15.6, 120], [-52, 4.1, 172], 22, { glide: true, speed: 30, via: [-28, 0, 144] }).map((q) => ({ ...q, w: 13 })) /* nobody down on the stage is lost */, { p: [-52, 4.1, 172] as V3, w: 5 }, { p: [-64, 4.1, 181] as V3, w: 5 }, { p: [-80, 4, 185.6] as V3, w: 4 }];

/** THE EYE. Off the drum in the court, in through the open eye, along the trunks under the roof, and spread your arms over the stage. */
export function eyeWay(k: TrackKit, back = false): void {
  k.road(EYE_PATH(1), { mat: 'path', thick: 0.3, id: 0.61 }); if (back) return; taiko(k, [13.5, 0, -24], 4.6, 47, { rot: 180 });
  for (const t of [TRUNK_A, TRUNK_B, TRUNK_C]) log(k, t, 2.7);
  for (const [x, z] of [[13.3, 6], [11.9, 20], [9, 34], [6.1, 48], [2, 62], [-4.2, 76], [-7, 92], [-7.7, 104]]) for (const s of [-1, 1]) k.tube([[x + s * 3.1, 13.2, z], [x + s * 2.4, 24.4, z]], 0.24, { mat: 'rope', sides: 5, straight: true, solid: false, step: 20 });
  k.kibble([[5, 0.9, -62], [9.4, 0.9, -51], [12.6, 0.9, -40]], 4); k.kibble([[13.4, 14.9, 14], [12, 14.9, 22], [9.6, 14.9, 32]], 5); k.kibble([[5.4, 14.9, 52], [-1, 14.9, 68], [-4.6, 14.9, 77]], 5); k.kibble([[-20, 19.4, 129], [-33, 17.6, 145], [-44, 14, 159]], 5);
  k.alt('eye', { from: 'court', to: 'veranda', weight: 0.24, skill: 0.35 }, [
    { p: [7, 0.2, -52], w: 3 }, { p: [12.4, 0.2, -40], w: 2.6 }, { p: [13.5, 0.9, -28], w: 2.4, air: true }, ...flight([13.5, 0.9, -28], [12.8, 14, 13], 47), { p: [12.8, 14, 13], w: 2.3 }, { p: [11.6, 14, 22], w: 2.3 }, { p: [9.2, 14, 33], w: 2.3, jump: 'hold' }, ...flight([9.2, 14, 33], [3.2, 14, 58.4], 22),
    { p: [3.2, 14, 58.4], w: 2.3 }, { p: [-2, 14, 70], w: 2.3 }, { p: [-5.2, 14, 78.4], w: 2.3, jump: 'hold' }, ...flight([-5.2, 14, 78.4], [-7.4, 14.3, 102], 22), ...GLIDE([-7.4, 14.3, 102])]);
}

/** THE OTHER EYE, final lap only. The gong wakes the castle: its right eye opens, and a second drum rises out of the gravel under it. */
export function secondEye(k: TrackKit): void {
  k.mover('drum2', { motion: (_t, p, q, c) => { p.set(0, -1.6 * (1 - ease(c.finalT * 0.8)), 0); q.identity(); }, build: () => { k.road(EYE_PATH(-1), { mat: 'path', thick: 0.3, id: 0.61 }); taiko(k, [-13.5, 0, -24], 4.6, 47, { rot: 180 }); } });
  log(k, [[-13.5, 14, 1.4], [-13.7, 14, 14], [-13.2, 14.1, 33.6]], 2.7); log(k, [[-14.6, 14.1, 64], [-13.9, 14.1, 74]], 2.7); for (const [x, z] of [[-13.6, 6], [-13.6, 24], [-14, 71]]) for (const s of [-1, 1]) k.tube([[x + s * 3.1, 13.2, z], [x + s * 2.4, 24.4, z]], 0.24, { mat: 'rope', sides: 5, straight: true, solid: false, step: 20 });
  k.road([[-13.2, 14.24, 33.4], [-13.6, 14.24, 44], [-14.4, 14.24, 65]].map((p) => ({ p: p as V3, w: 2.7 })), { mat: 'trunkTop', thick: 0, solid: false, id: 0.61 }); k.kibble([[-13.6, 15, 14], [-13.4, 15, 34], [-14.2, 15.1, 60]], 6);
  k.alt('eye2', { from: 'court', to: 'veranda', when: 'final', settle: 2.4, weight: 0.4, skill: 0.35 }, [
    { p: [-7, 0.2, -52], w: 3 }, { p: [-12.4, 0.2, -40], w: 2.6 }, { p: [-13.5, 0.9, -28], w: 2.4, air: true }, ...flight([-13.5, 0.9, -28], [-13.7, 14, 13], 47), { p: [-13.7, 14, 13], w: 2.3 }, { p: [-13.2, 14.1, 33.6], w: 2.3 }, { p: [-13.6, 14.24, 44], w: 2.3 }, { p: [-14.4, 14.2, 62], w: 2.3 }, { p: [-13.9, 14.1, 72.4], w: 2.3, jump: 'hold' }, ...flight([-13.9, 14.1, 72.4], [-7.4, 14.2, 96.4], 22), ...GLIDE([-7.4, 14.2, 96.4])]);
}

/** BEHIND THE SCROLLS. The wall is not a wall. */
export function scrollWay(k: TrackKit): void {
  k.boostPad([-28.4, 4.06, 70], -4, { w: 6, l: 7 }); k.boostPad([-30.4, 4.06, 118], -13, { w: 6, l: 7 });
  k.kibble([[-5, 4.9, 13], [-10, 4.9, 26], [-12.4, 4.9, 36], [-17, 4.9, 47]], 6); k.kibble([[-33.1, 7.6, 84], [-33.1, 7.9, 94], [-33.1, 7.7, 106]], 5);
  k.alt('scrolls', { from: 'gate', to: 'veranda', weight: 0.24, skill: 0.2 }, [
    { p: [-3.6, 4, 10], w: 3 }, { p: [-8.6, 4, 22], w: 3 }, ...SECRET.slice(0, 5).map((p) => ({ p, w: 3.2 })), { p: [-28.6, 4, 70], w: 3 }, { p: [-30.6, 4, 77], w: 2.4, jump: 'hold' }, ...([[86, 6.8], [99, 7]] as P2[]).map(([z, y]) => ({ p: [-33.2, y, z] as V3, w: 10, wall: 'R' as const })) /* so wide that nobody at the bottom of the pit is lost */, { p: [-33.2, 6.6, 112.4], w: 6, air: true }, ...SECRET.slice(9).map((p) => ({ p, w: 4 }))]);
}

/** THE CELLAR. Down the hatch (or through any trapdoor), past the sake, and up through the corridor's floor. */
export function cellarWay(k: TrackKit, back = false): void {
  const [x0, x1, z0, z1] = HATCH, cx = (x0 + x1) / 2;
  k.box(0.5, 0.5, z1 - z0, { mat: 'lacquer', at: [x0, Y.hall - 0.3, (z0 + z1) / 2] }); for (const z of [z0, z1]) k.box(x1 - x0 + 0.5, 0.14, 0.7, { mat: 'lacquer', at: [cx, Y.hall, z], solid: false }); if (back) return; k.wedge(x1 - x0, 3, 7, { mat: 'hinoki', at: [cx, Y.hall - 3, z0 + 3.5], rot: 180 });
  k.sign({ at: [cx, 13, z0 + 1], rot: 180, size: [7, 5], text: 'SAKE', font: 'brush', fg: '#efe3c2', bg: '#22406b', border: '#e9b44a', shape: 'round', double: true }); for (const s of [-1, 1]) k.box(0.16, 9, 0.16, { mat: 'rope', at: [cx + s * 2.6, 15.4, z0 + 1], solid: false });
  k.boostPad([1.1, Y.cellar + 0.06, 137], -30, { w: 6 }); // straight through the vat
  k.sign({ at: [-57.6, -1.6, 187], rot: 90, size: [6.6, 3.4], text: 'STAIRS ARE\nFOR DOGS', font: 'brush', fg: INK, bg: CREAM, border: RED }); for (const s of [-2.4, 2.4]) k.box(0.14, 3, 0.14, { mat: 'rope', at: [-57.7, 0, 187 + s], solid: false });
  k.kibble([[9, 4.9, 41], [13, 4.9, 52], [15.6, 4.6, 61], [16, -1, 73], [16, -9, 83]], 7); k.kibble([[-64, -8, 186], [-70, 1, 186], [-78, 8, 186], [-88, 10, 186], [-98, 8, 186]], 6);
  k.alt('cellar', { from: 'hall', to: 'veranda', weight: 0.2, skill: 0.1 }, [
    { p: [9, 4, 41], w: 3 }, { p: [14.4, 4, 54], w: 3 }, { p: [16, 3.6, 63], w: 3, air: true }, ...flight([16, 3.6, 63], CELLAR[0], 0), ...CELLAR.slice(0, -1).map((p) => ({ p, w: 4.4 })), { p: [-63, -11.2, 186], w: 3, air: true }, ...flight([-63, -11.2, 186], [-104, 4, 186], 48), { p: [-104, 4, 186], w: 4 }]);
}

/** THE PAPER. Off the stage by the wrong door: you are now one of the shadows. Up the ramp, round the outside of the castle, in at the top window. */
export function paperWay(k: TrackKit): void {
  const line: V3[] = [[-84, 4.04, 200], [-98, 6.4, 200], [-112, 8.9, 200], [-126, 11.4, 200], [-140, 13.6, 200], ...arc(-153, 172, 28, 90, 180, 5, 14), [-181, 14, 160], [-181, 16.6, 148], [-181, 20.8, 131], [-180, 23.6, 118.6], [-177.2, 24.04, 109.4], [-172.8, 24.04, 99], [-169, 24.04, 90]], P = line.map((p, i) => ({ p, w: i < 5 ? 5.2 : i < line.length - 1 ? 4.2 : 3.4 })); // the ramp fills its corridor: no gap to drop into
  // one-way: whoever climbs the scratching wall below its end comes up through it
  k.road(P, { mat: 'hinoki', thick: 0.5, side: 'timber', solid: false }); k.road(P, { mat: 'hinoki', thick: 0, only: 'collision', surf: { type: 'road', oneWay: true, foot: 'wood' } }); k.road([[-40, 4.04, 194.6], [-49, 4.04, 197.5], [-62, 4.04, 199.8], [-84, 4.04, 200]].map((p) => ({ p: p as V3, w: 4 })), { mat: 'hinoki', thick: 0, solid: false, id: 0.61 });
  // a rail on the outside of the gallery, posts under it
  const out = k.curve(P, { step: 1 }), F = out.frames; k.sweep(F.filter((f, i) => i % 3 === 0 && i > 48 && (f.pos.z > 116 || f.pos.x < -180)).map((f) => ({ p: f.pos.clone().addScaledVector(f.right, -4.3).toArray() as V3 })), [[-0.25, 1.9], [0.25, 1.9], [0.25, 0], [-0.25, 0], [-0.25, 1.9]], { mat: 'lacquer', smooth: false, step: 3 });
  for (let s = 30; s < out.length - 14; s += 11) { const f = out.at(s); for (const q of [-3.4, 3.4]) { const p = f.pos.clone().addScaledVector(f.right, q), y0 = p.x < -178 || p.z > 205 ? -8 : 4; k.cyl(0.5, p.y - 0.7 - y0, { mat: 'timber', at: [p.x, y0, p.z], sides: 7, solid: false }); } }
  for (let i = 0; i < 4; i++) { const x = -58 - i * 12, y = 5 + Math.max(0, i - 2) * 1.4; k.box(7.4, 5.4, 0.5, { mat: 'timber', at: [x, y - 0.5, 204.9], solid: false }); k.box(6.4, 4.4, 0.3, { mat: 'neighbours', at: [x, y, 204.6], solid: false, uvAt: [0, 3.6] }); } // the neighbours
  k.boostPad([-42, 4.06, 193.7], -70, { w: 6 }); k.boostPad([-80, 4.06, 200], -90, { w: 5 }); k.boostPad([-122, 10.7, 200], [-10.2, -90, 0], { w: 5 }); k.boostPad([-176, 14.06, 188], -146, { w: 5 }); k.boostPad([-181, 14.9, 155.4], [-11.4, 180, 0], { w: 5, power: 1.5 });
  k.items([-153, 14, 200], -90, { count: 2, gap: 3.4 }); k.kibble([[-24, 4.9, 189.4], [-36, 4.9, 193.4], [-49, 4.9, 197.5]], 4); k.kibble([[-181, 17.6, 146], [-181, 22, 128], [-179.6, 25, 112]], 6);
  k.alt('paper', { from: 'stage', to: 'terrace', weight: 0.2, skill: 0.2 }, [
    { p: polar(STAGE.x, STAGE.z, 31, 72, 4.1), w: 3 }, { p: [-33, 4.1, 192.3], w: 3 }, { p: [-49, 4, 197.5], w: 3 }, { p: [-62, 4, 199.8], w: 3.2 }, ...line.map((p) => ({ p, w: 3.4 })), { p: [-166.6, 24.8, 84], w: 2.6, jump: 'hold' }, ...flight([-166.6, 24.8, 84], [TOWER, 34, 48], 40, { speed: 36 }), { p: [TOWER, 34, 48], w: 3 }]);
}

/** THE WALL ROAD. Paws leave the floor and go on along the paper: a mat of rope for everybody who comes off the stage, with the shadows running on its upper edge. Kick off it into the corner. */
export function wallWay(k: TrackKit, back = false): void {
  const { x0, x1, y0, y1, z } = MAT, L = x0 - x1, cx = (x0 + x1) / 2, run = z - 0.55;
  k.box(L, y1 - y0, 0.2, { mat: 'wallroad', at: [cx, y0, z + 0.1] }); k.box(L, 2.6, 0.2, { mat: 'paws', at: [cx, y1, z + 0.1], only: 'collision', surf: 'road' }); // whoever climbs off the top is let down onto it again
  for (const y of [y0, y1]) { k.box(L + 1, 0.4, 0.4, { mat: 'timber', at: [cx, y - 0.2, z + 0.1], solid: false }); for (const x of [x0 + 0.6, x1 - 0.6]) k.ball(0.4, { mat: 'gold', at: [x, y, z + 0.05], seg: 8, solid: false }); }
  if (back) return;
  k.sweep([[-31, 4.2, 186.4], [-42, 4.17, 188], [-52, 4.17, 190.2], [-63, 4.17, 192.3]].map((p) => ({ p: p as V3 })), [[-1.7, 0], [1.7, 0]], { mat: 'paws', tint: '#d8412f', smooth: false, step: 2, solid: false });
  k.boostPad([-53.4, 4.06, 190.5], -79, { w: 4, l: 6.4 }); for (const [x, sz, sw, sh, text] of [[-60.4, 190.2, 7.4, 3.2, 'THIS WALL\nIS A FLOOR'], [-118.4, 191.4, 5, 2.4, 'KICK!']] as const) { k.sign({ at: [x, 12.6, sz], rot: 90, size: [sw, sh], text, font: 'brush', fg: INK, bg: CREAM, border: RED }); for (const s of [-0.38, 0.38]) k.box(0.14, 3.7, 0.14, { mat: 'rope', at: [x - 0.1, 13.8, sz + s * sw], solid: false }); }
  k.kibble([[-72, 8.2, run], [-90, 8.5, run], [-106, 8.5, run]], 6);
  k.alt('wall', { from: 'leap', to: 'drum1', weight: 0.5, skill: 0.15 }, [
    { p: [-41, 4, 188], w: 3 }, { p: [-51, 4, 190], w: 2.6 }, { p: [-60.5, 4, 191.8], w: 2.4, jump: 'hold' }, { p: [-71, 7.4, run], w: 1.6, wall: 'L' }, { p: [-84, 7.6, run], w: 1.6, wall: 'L' }, { p: [-97, 7.6, run], w: 1.6, wall: 'L' }, { p: [-110, 7.6, run], w: 1.6, wall: 'L', jump: 'hold' }, { p: [-147, 4, 183.6], w: 4 }, ...CORNER.slice(2).map((p) => ({ p, w: 4.4 }))]);
}

/** THE HANDRAIL of the veranda, polished by generations of cats. */
export function handrail(k: TrackKit, back = false): void {
  const pts: V3[] = [[-98, 7, 178.6], [-111, 7, 178.6], [-124, 7, 178.6], ...arc(-140, 162, 16.6, 90, 165, 4, 7)];
  k.rail(pts, { mat: 'lacquer', r: 0.34 }); const c = k.curve(pts.map((p) => ({ p })), { step: 1 }); for (let s = 3; s < c.length; s += 8.2) { const f = c.at(s); k.cyl(0.3, 3, { mat: 'lacquer', at: [f.pos.x, 4, f.pos.z], sides: 7, solid: false }); } k.ball(0.75, { mat: 'gold', at: [-97.6, 7.3, 178.6], seg: 8, solid: false });
  if (back) return; k.boostPad([-87.4, 4.06, 180.2], -95, { w: 3.6, l: 5 }); k.kibble([[-104, 8.1, 178.6], [-124, 8.1, 178.6], [-140, 8.1, 178.6], [-150, 8.1, 175.2]], 7);
  k.alt('handrail', { from: 'corridor', to: 'drum1', weight: 0.22, skill: 0.25 }, [
    { p: [-73, 4, 182], w: 2.6 }, { p: [-83, 4, 180.3], w: 2.4 }, { p: [-91.6, 4, 179.4], w: 2, jump: 'hold' }, ...flight([-91.6, 4, 179.4], [-112, 7.4, 178.6], 22), { p: [-112, 7.4, 178.6], w: 1, rail: true }, { p: [-124, 7.4, 178.6], w: 1, rail: true }, ...arc(-140, 162, 16.6, 90, 145, 2, 7.4).map((p) => ({ p, w: 1, rail: true })), { p: [-156, 7.4, 166.3], w: 1, air: true }, { p: [-160, 4, 155.5], w: 2 }]);
}

/** THE CREST. Only with a feather: up over the door, along the roof of the paper corridor under the moon, and off its springboard down onto the first drum. */
export function crestWay(k: TrackKit): void {
  k.boostPad([-66.5, 20.2, 188.3], [-27.9, -84, 0], { w: 6 }); k.boostPad([-88, 26.26, 189.6], -90, { w: 6, power: 1.5 }); k.items([-107, 26.2, 189.6], -90, { count: 2, gap: 3.4 });
  k.kibble([[-84, 27.1, 189.6], [-122, 27.1, 189.4], [-137, 27.1, 182.2]], 7);
  const end = CREST[CREST.length - 1].p, skin: V3 = [-160.4, 4.8, 150.4]; k.alt('crest', { from: 'leap', to: 'drum2', needs: 'feather', weight: 0.9, skill: 0.2 }, [
    { p: [-29.4, 4.1, 186], w: 3, air: true }, ...flight([-29.4, 4.1, 186], [-60.2, 17, 187.8], 39), { p: [-60.2, 17, 187.8], w: 3 }, ...CREST.slice(2, -1).map((q) => ({ p: q.p, w: 3 })), { p: end, w: 3, air: true }, ...flight(end, skin, 0), { p: skin, w: 2.4, jump: 'hold' }, ...flight(skin, [TOWER, 14.8, 121.4], 40, { via: [TOWER, 0, 140] })]);
}

/** THE GOLDEN BRIDGE, final lap only: the screens slide back, and an arch rises out of the moat, straight to the third drum. */
export function goldWay(k: TrackKit, back = false): void {
  const line: V3[] = [[-80.4, 4.05, 177.4], [-93, 9, 162.6], [-107, 14.6, 146.2], [-122, 19.6, 129], [-137, 23.4, 111.8], [-149.6, 24.05, 97.4], [-158, 24.05, 89.6]], P = line.map((p) => ({ p, w: 4.6 }));
  k.mover('goldbridge', { motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? -60 : -34 * (1 - ease(c.finalT / 2.2)), 0); q.identity(); }, build: () => { k.road(P, { mat: 'goldroad', thick: 0.8, side: 'lacquer', curb: 'lacquer', curbH: 0.5, curbW: 0.6, step: 4 }); k.boostPad([-107, 14.68, 146.2], back ? [13.4, 40.6, 0] : [-13.4, -139.4, 0], { w: 5.4 }); const c = k.curve(P, { step: 1 }); for (let s = 4; s < c.length; s += 12) for (const q of [-1, 1]) { const f = c.at(s), p = f.pos.clone().addScaledVector(f.right, q * 5); k.box(0.5, 3, 0.5, { mat: 'lacquer', at: p.toArray() as V3, solid: false }); k.ball(0.5, { mat: 'gold', at: [p.x, p.y + 3.3, p.z], seg: 7, solid: false }); } } });
  // golden screens close the gap in the veranda until then
  for (const s of [-1, 1]) k.mover(`goldscreen${s}`, { motion: (_t, p, q, c) => { p.set(-83.5 + s * 3.9 - (s > 0 ? 15.6 : 7.8) * ease(c.finalT * 0.9), Y.hall, s > 0 ? 177.2 : 177.7); q.identity(); }, build: () => { k.box(7.8, 7, 0.3, { mat: 'black', surf: 'slick' }); for (const z of [-0.17, 0.17]) { const f = G.shape(), a = z > 0 ? -3.7 : 3.7; G.quad(f, [a, 0.3, z], [-a, 0.3, z], [-a, 6.7, z], [a, 6.7, z], [s > 0 ? 0.5 : 0, 0, s > 0 ? 1 : 0.5, 1]); k.add(f, { mat: 'byobuWave', solid: false }); } } });
  k.mover('goldgate', { motion: (_t, p, q, c) => { p.set(TOWER + 12, Y.three - 14 * ease(c.finalT * 0.9), 92.4); q.identity(); }, build: () => { k.box(0.4, 9, 20, { mat: 'gold', surf: 'slick' }); } });
  if (back) return; k.alt('gold', { from: 'corridor', to: 'terrace', when: 'final', settle: 2.6, weight: 0.5, skill: 0.1 }, [{ p: [-71, 4, 183.6], w: 3 }, ...line.map((p) => ({ p, w: 3.6 })), { p: [-161.6, 24.8, 85.4], w: 2.4, jump: 'hold' }, ...flight([-161.6, 24.8, 85.4], [TOWER, 34, 48], 40), { p: [TOWER, 34, 48], w: 3 }]);
}

// ------------------------------------------------------------------------------------------------------- roofs

/** THE KITE. Do not come down from the third drum: glide into the kitchen's hot air, land on the kite, ride its string over the whole castle. */
export function kiteWay(k: TrackKit, back = false): void {
  const C: V3 = [-91, 56.6, 43], yaw = 100.5; // the kite's nose looks down the string
  k.mover('kite', { motion: (t, p, q) => { p.set(C[0], C[1] + 0.35 * Math.sin(t * 0.9), C[2] + 0.4 * Math.sin(t * 0.53)); q.setFromAxisAngle(UP, (yaw * Math.PI) / 180).multiply(tmp.setFromAxisAngle(FWD, 0.035 * Math.sin(t * 0.7))).multiply(tmp.setFromAxisAngle(RIGHT, 0.07)); }, build: () => {
    const O: P2[] = [[0, 15], [10.4, 7], [10.4, -7], [0, -15], [-10.4, -7], [-10.4, 7]]; k.extrude(O, 0.5, { mat: 'kite', rot: [90, 0, 0], at: [0, -0.25, 0] }); for (const [a, b] of [[[0, 15], [0, -15]], [[10.4, 7], [-10.4, 7]], [[10.4, -7], [-10.4, -7]]] as [P2, P2][]) k.tube([[a[0], -0.7, -a[1]], [b[0], -0.7, -b[1]]], 0.28, { mat: 'timberLight', sides: 5, straight: true, step: 30, solid: false });
    if (!back) k.boostPad([0, 0.31, 7.4], 0, { w: 7, l: 8 });
    for (const s of [-1, 1]) k.cloth([s * 6 - 1.3, 0, -11], [s * 6 + 1.3, 0, -11], [s * 9 + 1.3, -5, -40], [s * 9 - 1.3, -5, -40], { mat: s > 0 ? 'ribbon' : 'noren', wave: 1.6, folds: 3, seg: 9 });
  } });
  const string: V3[] = [[-77.6, 55.2, 40.6], [-40, 50, 33.4], [0, 45, 26], [40, 39.9, 18.4], [64, 36.7, 13.2], [81.4, 34.5, 9.6]]; k.rail(string, { mat: 'rope', r: 0.32 });
  // somebody has to hold the other end: a red gantry over the west wing, with a reel and its keeper on top
  for (const z of [-2.4, 16.4]) k.cyl(0.75, 11.6, { mat: 'lacquer', at: [80, 22.4, z], sides: 10 }); k.box(1.5, 1.3, 25, { mat: 'lacquer', at: [80, 32.8, 8.6] }); k.box(1.1, 0.8, 19, { mat: 'lacquerDark', at: [80, 30.8, 7], solid: false }); for (const z of [-4.1, 21.3]) k.box(1.7, 1.5, 0.4, { mat: 'gold', at: [80, 32.7, z], solid: false });
  k.deco(() => { k.box(6, 0.4, 6.4, { mat: 'boards', at: [80, 34, 17.4] }); k.ball(0.75, { mat: 'rope', at: [80.4, 34.6, 9.7], seg: 9 }); k.tube([[80.4, 34.7, 9.7], [80.2, 34.5, 12.4], [79.8, 36.2, 15.4]], 0.26, { mat: 'rope', sides: 6, step: 1 }); k.group({ at: [79.8, 34.4, 15.9] }, () => { for (const x of [-1.5, 1.1]) k.cyl(1.9, 0.4, { mat: 'lacquerDark', at: [x + 0.4, 1.7, 0], rot: [0, 0, 90], sides: 14 }); k.cyl(1.15, 2.4, { mat: 'rope', at: [1.2, 1.7, 0], rot: [0, 0, 90], sides: 12 }); }); k.spectator([79.6, 34.4, 18.9], -105, { pose: 'wave', coat: 7 }); });
  if (back) return; k.zone('wind', [-129.5, 36, 45], [55, 42, 32], { dir: [0, 95, 0], power: 27, name: 'updraft' }); k.zone('wind', [-129.5, 70, 45], [59, 26, 32], { dir: [0, 40, 0], power: 2.5, name: 'updraft' });
  k.kibble([[-158, 40.6, 56], [-146, 44, 48], [-134, 52, 45], [-116, 60, 44]], 7); k.kibble([[-60, 54, 37.2], [0, 46.3, 26], [60, 38.5, 14]], 8);
  // a paper umbrella put out to dry on the kitchen's roof: it throws you back into the hot air if you came short, or if you hop onto it from the terrace
  wagasa(k, [-143.4, 30.3, 46]); k.kibble([[-152.6, 38.6, 55], [-147, 36.4, 49.4], [-141.6, 40, 45]], 3);
  // the string counts as wide, so that nobody who has dropped onto the roofs below it is taken for lost
  k.alt('kite', { from: 'drum3', to: 'wing', weight: 0.3, skill: 0.6 }, [
    { p: [TOWER, Y.three + 0.8, 86.6], w: 3, jump: 'glide' }, { p: [-163.6, 33.5, 75], w: 2, air: true }, { p: [-161, 38.6, 65], w: 2, air: true }, { p: [-150, 42, 51], w: 10, air: true }, { p: [-134, 53, 45], w: 17, air: true }, { p: [-114, 60, 44], w: 19, air: true }, { p: [-95, 57.1, 43.8], w: 3 }, { p: [-87, 56.4, 42.4], w: 2 },
    { p: [-78, 55.6, 40.7], w: 1, rail: true }, { p: [-72, 54.8, 39.6], w: 19, rail: true }, { p: [-40, 50.4, 33.4], w: 19, rail: true }, { p: [0, 45.4, 26], w: 14, rail: true }, { p: [40, 40.3, 18.4], w: 10, rail: true }, { p: [64, 37.1, 13.2], w: 1, rail: true }, { p: [80.6, 35, 9.8], w: 1, air: true }, { p: [90, 32.4, 8.1], w: 2, air: true }, { p: [98, 27.2, 7], w: 3 }]);
}

/** THE WHISKERS. Down the tiles to the guard house, along one whisker, boop the nose, along the other. Also catches whoever misses an ear. */
export function whiskerWay(k: TrackKit, back = false): void {
  const R: V3[] = [[-82, 18.8, -13.6], [-71, 18.2, -13.6], [-60, 17.5, -12.8], [-50, 17, -11.5]], L: V3[] = [[50, 16.9, -11.5], [60, 16.9, -12], [69, 17, -15], [77, 17.6, -20.5]];
  for (const [pts, s] of [[R, -1], [L, 1]] as const) {
    ridgeRoad(k, pts.map((p) => ({ p, w: 4.6 })), { out: 4, drop: 3, left: 0.7, right: 0.7 }); const cx = s * 64, cz = s < 0 ? -13 : -13.6; k.box(26, 8, 9.6, { mat: 'plaster', at: [cx, 6, cz], world: true, rot: s < 0 ? 0 : 8 }); k.box(26.4, 5, 10, { mat: 'panel', at: [cx, 3, cz], world: true, rot: s < 0 ? 0 : 8 }); stoneBase(k, [cx, -26, cz], 27, 11, 29, 8);
  }
  const W = (s: number, y: number): V3[] => [[s * 14, 13.2 + y, -5.6 - y * 0.5], [s * 27, 14.4 + y * 1.1, -7.4 - y * 0.6], [s * 40, 15.8 + y * 1.3, -9.8 - y * 0.7], y < 0 ? [s * 48.4, 12.6, -9] : [s * 52.5, 16.9 + y * 1.6, -11.6 - y * 0.8]]; // the lowest one ends at the scratching wall, not inside the house
  for (const s of [-1, 1]) for (const y of [0, 2.6, -2.6]) k.rail(W(s, y).reverse(), { mat: 'whisker', r: y ? 0.24 : 0.36 }); // outer end first: tools/sim.ts looks up there where on the lap a rail belongs, and the inner end hangs over the court
  // under both ears, and under the end of the whiskers: claw your way back up
  k.box(0.5, 11.6, 11, { mat: 'sisal', at: [-EAR_X + 0.1, 16.3, 7.4] }); for (const [z, w] of [[14.2, 2.6], [1.2, 1.4]]) k.box(0.5, 11.6, w, { mat: 'panel', surf: 'slick', at: [-EAR_X + 0.1, 16.3, z] }); /* no way in beside it: nobody hangs there */ k.box(0.5, 13, 11, { mat: 'sisal', at: [54.4, 12.4, 7] }); k.box(1, back ? 17.2 : 17.3, 9.4, { mat: 'sisal', at: [49.6, -0.4, -11.5] });
  for (const s of [-1, 1]) { const f = G.shape(), a = s < 0 ? -56 : 38, b = s < 0 ? -38 : 56; G.quad(f, [a, 17.4, -4], [b, 17.4, -4], [b, 22.5, 15], [a, 22.5, 15], [0, 0, 18, 20]); k.add(f, { mat: 'tile', surf: { type: 'soft', foot: 'tile' } }); k.box(18, 6, 0.6, { mat: 'panel', at: [(a + b) / 2, 11.4, -3.9] }); }
  if (back) return; k.kibble([[-96, 27, 5], [-86, 25.2, -1], [-77, 22.4, -7]], 4); k.kibble([[-44, 17.4, -10.4], [-20, 14.8, -6.4]], 4); k.kibble([[4, 18.4, -5.4], [12, 21.6, -5.8], [22, 19, -6.6]], 4); k.kibble([[36, 16.6, -9.2], [50, 17.8, -11.4]], 3); k.boostPad([62, 16.96, -12.4], 95, { w: 5 });
  // the whiskers count as wide as well: whoever falls off runs on below them, and is not lost
  k.alt('whiskers', { from: 'roof', to: 'slalom', weight: 0.26, skill: 0.3 }, [
    { p: [-95, 26.2, 4], w: 3 }, { p: [-84, 23.4, -3], w: 3 }, { p: [-76, 21, -7.8], w: 3, air: true }, { p: [-66, 17.9, -12], w: 3 }, { p: [-57, 17.4, -11.8], w: 2.6 }, { p: [-50.5, 17, -11.6], w: 2, air: true }, { p: [-46, 16.8, -10.8], w: 8, rail: true }, { p: [-27, 14.8, -7.4], w: 10, rail: true }, { p: [-14.4, 13.6, -5.7], w: 8, air: true },
    { p: [-3, 14.6, -5.2], w: 2, air: true }, ...flight([-3, 14.6, -5.2], [30, 15.2, -7.9], 27), { p: [30, 15.2, -7.9], w: 10, rail: true }, { p: [40, 16.2, -9.8], w: 10, rail: true }, { p: [51.5, 17.2, -11.5], w: 1, air: true }, { p: [60, 16.9, -12], w: 3 }, { p: [69, 17, -15], w: 3 }, { p: [76, 17.5, -19.8], w: 3, jump: 'hold' }, ...flight([76, 17.5, -19.8], GARDEN[1].p, 22), { p: GARDEN[1].p, w: 4 }, ...GARDEN.slice(2, 5).map((q) => ({ p: q.p, w: 4 }))]);
}

// ------------------------------------------------------------------------------------------------------ garden

export const TIPS: V3[] = [[121.6, 24, -74.4], [118, 20, -109], [109.8, 16, -142.6]];
/** Where the bots aim: a little before the middle, because a cat that has folded its arms still carries on. */
const AIM: V3[] = [[122.6, 24, -70.4], [118.5, 20, -104.3], [111.4, 16, -137]];
export const WHEEL = { at: [79.9, 0.6, -187] as V3, r: 9.6, yaw: -130, spin: 0.95 } as const;
/** The mill beside the wheel: its ridge is where the last crown throws you, and where you start again if the wheel throws you off. */
const MILL: V3[] = [[101.6, 11.7, -157.4], [95, 11.3, -169.6], [90.6, 11.2, -176.2], [86.4, 11.2, -181]];
/** The landing stage on the far side of the pond, and the pale stones that lead from it across the gravel. */
const JETTY: V3[] = [[48, 0.9, -198], [39, 0.8, -196.4], [30, 0.3, -191.6]]; export const SHORE: V3[] = [[31.6, 0.13, -192], [15, 0.12, -178], [3.4, 0.1, -160]];

/** THE TIPS. From the moon tower into the crowns of the bamboo, from bending tip to bending tip, onto the mill, over the water wheel. */
export function tipsWay(k: TrackKit, back = false): void {
  k.prop('crown', () => { // a head of leaves, thick enough to throw a cat
    k.ball(6.6, { mat: 'crown', squash: 0.12, seg: 16, at: [0, -0.76, 0] }); for (let i = 0; i < 16; i++) { const a = i * 22.5, f = G.shape(); G.quad(f, [0, 0, 4.2], [1.4, -0.5, 6.6], [0, -1.8, 9.4], [-1.4, -0.5, 6.6]); k.add(f, { mat: 'leaf', rot: a + (i % 2) * 6, at: [0, -0.3 - (i % 2) * 0.5, 0], solid: false, tint: i % 2 ? 1.25 : 1 }); }
  }, { shadow: true });
  if (!back) TIPS.forEach((p, i) => { const s = i % 2 ? -1 : 1, foot: P2 = i ? [p[0] + s * 7, p[2] + 4] : [122.6, -60]; /* between the two paths, on neither */ k.place('crown', { at: p, rot: i * 40, scale: 1.5 }); k.sign({ at: [p[0], p[1] + 0.08, p[2]], rot: [-90, 0, 0], size: [5, 5], icon: 'paw', fg: '#4c7d3f' }); k.tube([[foot[0], 0, foot[1]], [mix(foot[0], p[0], -0.14), p[1] * 0.5, mix(foot[1], p[2], -0.1)], [mix(foot[0], p[0], 0.3), p[1] * 0.86, mix(foot[1], p[2], 0.3)], [p[0], p[1] - 0.9, p[2]]], (t) => 0.8 - 0.35 * t, { mat: 'stem', sides: 7, step: 3 }); });
  const w = WHEEL, H = 9;
  k.mover('waterwheel', { motion: (t, p, q) => { p.set(...w.at); q.setFromAxisAngle(UP, (w.yaw * Math.PI) / 180).multiply(tmp.setFromAxisAngle(RIGHT, w.spin * t)); }, build: () => {
    k.cyl(w.r, H, { mat: 'trunkTop', rot: [0, 0, 90], at: [H / 2, 0, 0], sides: 28, open: true, surf: { type: 'bounce', power: 26, foot: 'wood' } }); /* its boards are springy: at 35 units/s nobody could run over the top anyway */ k.cyl(w.r - 0.1, H - 0.4, { mat: 'timberLight', rot: [0, 0, 90], at: [H / 2 - 0.2, 0, 0], sides: 20, solid: false }); for (const s of [-1, 1]) { k.torus(w.r, 0.4, { mat: 'lacquer', rot: [0, 0, 90], at: [s * H * 0.5, 0, 0], sides: 6, seg: 28 }); for (let i = 0; i < 4; i++) k.box(0.5, w.r * 2, 0.9, { mat: 'timber', at: [s * (H / 2 + 0.2), -w.r * Math.cos((i * Math.PI) / 4), -w.r * Math.sin((i * Math.PI) / 4)], rot: [i * 45, 0, 0], solid: false }); }
    for (let i = 0; i < 7; i++) { const a = ((i + 0.25) / 7) * Math.PI * 2; k.sign({ at: [0, Math.cos(a) * (w.r + 0.12), Math.sin(a) * (w.r + 0.12)], rot: [(a * 180) / Math.PI - 90, 0, 0], size: [5, 5], icon: 'paw', fg: '#d8412f' }); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; k.box(H + 0.6, 0.24, 0.8, { mat: 'timber', at: [0, Math.cos(a) * w.r, Math.sin(a) * w.r], rot: [(a * 180) / Math.PI, 0, 0], solid: false }); }
  } });
  k.group({ at: w.at, rot: w.yaw }, () => { k.cyl(1, H + 5, { mat: 'timber', rot: [0, 0, 90], at: [H / 2 + 2.5, 0, 0], sides: 10 }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.9, 13, 0.9, { mat: 'timber', at: [s * (H / 2 + 1.8), -11, q * 3], rot: [q * -14, 0, 0] }); });
  if (!back) k.kibble([[119.8, 27.6, -92], [114, 23.8, -126]], 4); if (!back) { k.kibble([[104, 20.4, -154], [99, 16.6, -164]], 3, 0); k.kibble([[68, 14.6, -194.4], [58, 10.6, -198]], 3, 0); }
  // the mill on its stone foot, half in the water
  ridgeRoad(k, MILL.map((p) => ({ p, w: 4.4 })), { out: 4, drop: 3.2, left: 0.7, right: 0.7 }); k.group({ at: [93, 0, -172.6], rot: -147 }, () => { k.box(9.4, 10.6, 18, { mat: 'plaster', at: [0, -1.5, 0], world: true }); k.box(9.8, 4, 18.4, { mat: 'panel', at: [0, -0.6, 0], world: true }); stoneBase(k, [0, -6, 0], 10.4, 19, 5.6, 2); });
  // the landing stage
  k.road(JETTY.map((p) => ({ p, w: 4.6 })), { mat: 'hinoki', thick: 0.5, side: 'timber', id: 0.61 }); const deck = k.curve(JETTY.map((p) => ({ p, w: 4.6 })), { step: 1 }); for (let d = 1; d < 15; d += 4.4) for (const q of [-1, 1]) { const f = deck.at(d), e = f.pos.clone().addScaledVector(f.right, q * 4.5); k.cyl(0.42, 5, { mat: 'lacquer', at: [e.x, e.y - 3.6, e.z], sides: 7, solid: false }); }
  if (back) return; k.alt('tips', { from: 'tower', to: 'home', weight: 0.26, skill: 0.5 }, [
    { p: [133, 31.5, -30.8], w: 3 }, { p: [131.7, 32.2, -35], w: 2.6, jump: 'hold' }, ...flight([131.7, 32.2, -35], AIM[0], 22, { speed: 36 }), ...AIM.flatMap((p, i) => [{ p, w: 2.6, jump: 'hold' as const }, ...flight(p, AIM[i + 1] ?? MILL[1], 26)]), { p: MILL[1], w: 2.4 }, { p: MILL[2], w: 2.4 }, { p: MILL[3], w: 2.4, air: true }, { p: [81.2, 10.2, -186], w: 2.2, air: true }, ...flight([81.2, 10.2, -186], [43, 0.9, -197.4], 26, { speed: 36, via: [66, 0, -196.4] }), { p: [43, 0.9, -197.4], w: 3 }, { p: [36, 0.7, -194.8], w: 3 }, { p: [29, 0.2, -190.4], w: 3 }, { p: SHORE[1], w: 3 }, { p: SHORE[2], w: 3 }]);
}

/** The inside line across the pond: a very old turtle asleep, and the leaf of a giant water lily, which is a pad, so it goes. */
export const TURTLE = { at: [92.4, 0.9, -204] as V3, yaw: -106 }, LILY = { at: [57.6, 0.5, -207] as V3, yaw: -78 };

/** THE TURTLE AND THE LILY PAD. For cats who can count to three. */
export function turtleWay(k: TrackKit, back = false): void {
  const long = 1.3; // the shell is oval, and lies along the way: a fast cat comes down three metres further on than a slow one
  const paddler = () => { k.ball(2.3, { mat: 'turtle', at: [0, 0.5, 13.4], squash: 0.8, seg: 12 }); k.tube([[0, -1, 9.4], [0, -0.4, 11.4], [0, 0.4, 13]], 1.5, { mat: 'turtle', sides: 8, step: 1.4 }); for (const s of [-1, 1]) { k.tube(Array.from({ length: 6 }, (_, i): V3 => { const a = (i / 5) * Math.PI; return [s * (1.45 + 0.5 * Math.cos(a)), 1.15 - 0.3 * Math.sin(a), 15.1 - 0.2 * Math.sin(a)]; }), 0.12, { mat: 'black', sides: 4, step: 0.5 }); for (const z of [6.6, -6.6]) k.ball(2.2, { mat: 'turtle', at: [s * 7.4, -1.1, z], squash: 0.45, scale: [1.5, 1, 0.8], rot: s * 30, seg: 9 }); } };
  const shell = () => { k.lathe([[8.2, -2.4], [8.4, -0.9], [7.7, 0.1], [6, 0.72], [3.4, 1], [0, 1.08]], { mat: 'shell', sides: 18, scale: [1, 1, long] }); k.torus(8.1, 0.5, { mat: 'shellRim', at: [0, -0.75, 0], sides: 6, seg: 26, scale: [1, 1, long] }); };
  k.group({ at: [TURTLE.at[0], 0, TURTLE.at[2]], rot: TURTLE.yaw }, () => { shell(); k.deco(() => { k.sign({ at: [0, 1.16, 0], rot: [-90, 180, 0], size: [6, 6], icon: 'paw', fg: '#f6ead0' }); paddler(); k.group({ at: [0, 2.5, 13.2], rot: 150, scale: 0.17 }, () => { shell(); paddler(); }); }); }); // the youngest sits on its head
  k.group({ at: LILY.at, rot: LILY.yaw - 176 }, () => lilyLeaf(k, 5.6)); k.cyl(8.3, 1.2, { mat: 'lily', only: 'collision', at: [LILY.at[0], LILY.at[1] - 1.2, LILY.at[2]], sides: 20 }); k.boostPad([LILY.at[0], LILY.at[1] + 0.03, LILY.at[2]], LILY.yaw + (back ? 180 : 0), { w: 9, l: 11 });
  k.place('lily', { at: [76.2, 0, -207], rot: 40, scale: 0.78 }); k.cyl(6.9, 1.2, { mat: 'lily', only: 'collision', surf: 'soft', at: [76.2, -1.2, -207], sides: 18 }); // for those who come down too late to leap again
  const on = ({ at, yaw }: { at: V3; yaw: number }, d: number): V3 => [at[0] + Math.sin((yaw * Math.PI) / 180) * d, at[1], at[2] + Math.cos((yaw * Math.PI) / 180) * d];
  const hops: [V3, V3, number][] = [[[118, 0.5, -193.4], on(TURTLE, -3), 32], [on(TURTLE, 6), on(LILY, -4), 32], [on(LILY, 6), [24.4, 0.13, -186], 42]]; for (const [a, b] of hops) k.kibble([0.35, 0.65].map((t): V3 => [mix(a[0], b[0], t), 5.3, mix(a[2], b[2], t)]), 2, 0);
  k.road(SHORE.map((p) => ({ p, w: 4 })), { mat: 'path', thick: 0.3, id: 0.61 }); if (back) return;
  k.alt('turtles', { from: 'grove', to: 'home', weight: 0.26, skill: 0.25 }, [
    { p: [128.4, 0.4, -178], w: 3 }, ...hops.flatMap(([a, b, speed]) => [{ p: a, w: 2.4, jump: 'hold' as const }, ...flight(a, b, 22, { speed }), { p: b, w: 2.4 }]), { p: SHORE[1], w: 3 }, { p: SHORE[2], w: 3 }]);
}

/** What the places say when a cat comes through, and where the camera should look further. */
export function voices(k: TrackKit): void {
  const say = (sound: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean) => k.zone('trigger', at, size, { name: `sfx:${sound}`, when });
  say('pageTurn', [-12.5, 8, 33.7], [10, 8, 4]); for (const [x, z] of TRAPS) say('creak', [x + LEAF.w * 1.5, 0, z + LEAF.l / 2], [LEAF.w * 3, 4, LEAF.l]); say('bell', [0, 15.5, -5.2], [8, 5, 8]); say('whoosh', [134, 38, -46], [24, 14, 6]);
  for (let a = 6; a < 90; a += 14) say('pageTurn', polar(STAGE.x, STAGE.z, 26, a, 8), [9, 8, 9], (t) => { const d = (((t * SPIN * 180) / Math.PI - a) % 72 + 72) % 72; return d < 9 || d > 63; }); // a painted wall is passing here
  say('gong', [0, 10, -60], [70, 40, 60], (_t, c) => c.finalT >= 0 && c.finalT < 2);
  k.zone('camera', [134, 28, -56], [56, 36, 48], { cam: { pitch: 8, fov: 1.08, dist: 1.1 } }); // look where you are falling
  k.zone('camera', [0, 47, 26], [150, 26, 44], { cam: { pitch: 3, fov: 1.07, dist: 1.12 } }); // and enjoy the view from the kite's string
}

/** Everything that wakes when the gong sounds. */
export function finalLap(k: TrackKit, spots: { at: V3; s: number }[]): void {
  const lit = [...spots]; k.mover('lanterns', { solid: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 0.4 ? -400 : 0, 0); q.identity(); }, build: () => { for (const { at, s } of lit) k.lathe([[0.47, -2.52], [0.93, -2.17], [1.15, -1.5], [1.15, -1], [0.93, -0.38], [0.47, -0.08]], { mat: 'lampRed', sides: 10, at, scale: s }); } });
}
