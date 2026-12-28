// HOMEROOM STRETCH, part 5: the level crossing, where the barrier throws everybody over the tram, the station and its wire, and the river bank under the cherry trees.
import { Quaternion } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, CROSS_Z, flat, GREY, INK, NAVY, PINK, RED, ROSE, SHOP_X, SKY, slab, TRAM, W, WHITE, WOOD, YELLOW, Y, type XZ } from './homeroom_plan.ts';
import * as S from '../props/street.ts';
import { pane } from './homeroom_town.ts';
import { BANK } from './homeroom_road.ts';
import { follow } from './homeroom_shops.ts';

// ---------------------------------------------------------------------------------------------------------------- the tram

const LINE = follow(TRAM, false), CAR = 25, SPEED = 27, EVERY = 16; // seconds from one tram to the next
/** Where the nose of the tram is on its line. It comes out of one hill and is gone in the other before the next one is due. */
const nose = (t: number): number => ((((t + 7.5) % EVERY) + EVERY) % EVERY) * SPEED - 30;
const HERE = 90; // the road, along the line
/** 0 = the road is free, 1 = the barriers are down: from a good second before the nose until the tail has gone. */
export const shut = (t: number): number => { const s = nose(t), up = Math.min(1, Math.max(0, (s - HERE + 62) / 16)), down = Math.min(1, Math.max(0, (HERE + CAR * 2 + 16 - s) / 8)); return Math.min(up, down); };

export function tram(k: TrackKit): void {
  const l = CAR; for (const car of [0, 1]) k.mover(`tram${car}`, {
    ...(car === 0 ? { hazard: { kind: 'launch' as const, radius: 3.4, offset: [0, 2.4, l / 2 - 1.4] as V3 } } : {}),
    motion: (t, p, q) => LINE.at(nose(t) - l / 2 - car * (l + 0.6), p, q),
    build: () => {
      k.box(7.4, 3.4, l, { mat: 'gloss', tint: '#3f9a72', at: [0, 1.2, 0], round: 0.7 }); k.box(7.3, 3.6, l - 0.3, { mat: 'gloss', tint: CREAM, at: [0, 4.4, 0], round: 0.7 }); k.box(6.8, 0.9, l - 1.6, { mat: 'steel', tint: '#8f96b4', at: [0, 7.9, 0] }); k.box(5.4, 0.06, l - 4, { mat: 'sisal', at: [0, 8.8, 0] });
      k.deco(() => { for (const q of [-1, 1]) for (let i = 0; i < 6; i++) k.box(0.2, 2.1, 2.9, { mat: 'gloss', tint: '#a9e0f5', at: [q * 3.68, 5, -l / 2 + 3 + i * 3.8] }); k.box(7.5, 0.5, l - 1, flat(YELLOW, [0, 4.3, 0]));
        for (const e of [-1, 1]) { k.box(5.4, 2.4, 0.2, { mat: 'gloss', tint: '#a9e0f5', at: [0, 4.9, e * (l / 2 - 0.02)] }); for (const q of [-1, 1]) { k.ball(0.55, { mat: 'glow', tint: '#fff6d0', at: [q * 2.2, 3, e * (l / 2)], seg: 8 }); } k.box(5, 1, 0.4, flat(INK, [0, 1.2, e * (l / 2)])); }
        if (car === 0) { for (const q of [-1, 1]) k.cone(1.2, 2, { mat: 'gloss', tint: '#3f9a72', at: [q * 2.3, 7.7, l / 2 - 2], sides: 6 }); k.ball(0.4, { mat: 'gloss', tint: PINK, at: [0, 3.9, l / 2 + 0.1], seg: 8 }); for (const q of [-1, 1]) for (const a of [-14, 6]) k.box(2, 0.12, 0.12, flat(WHITE, [q * 1.7, 3.5, l / 2 + 0.2], { rot: [0, 0, q * a] })); }
        else { k.box(0.24, 3, 0.24, flat(INK, [0, 8.8, -2], { rot: [30, 0, 0] })); k.box(3.4, 0.2, 0.3, flat(INK, [0, 11.2, -0.5])); } });
      k.sign({ at: [0, 7.4, l / 2 + 0.16], size: [4.4, 1], text: car ? 'NOT IN SERVICE' : 'NYANDEN', fg: YELLOW, bg: INK });
      for (const q of [-1, 1]) k.sign({ at: [q * 3.74, 2.9, 0], rot: q * 90, size: [12, 1.6], text: ['PLEASE STAND CLEAR OF THE FISH', 'NEXT STOP: LUNCH'][car], fg: WHITE });
    },
  });
}

/** Rails, sleepers, the house at the crossing, its bells, and the barrier: a striped mat that comes up out of the road and throws whoever steps on it over the roof of the tram. */
/** `back`: for those who come from the river: mat, boom and warning are on that side. */
export function crossing(k: TrackKit, back = false): void {
  const points = TRAM.map(([x, y, z]): V3 => [x, y - 0.42, z]);
  k.sweep(points.map((p) => ({ p })), (f) => { const h = Math.max(1.6, f.pos.y + 0.4), w = 3.6 + h * 1.125; return [[-w, -h], [-3.6, 0], [3.6, 0], [w, -h]]; }, { mat: 'ground', surf: 'rough' }); /* down into the ground: where the dam is high, people crept in under its foot */ for (const q of [-1, 1]) k.sweep(points.map((p) => ({ p })), [[q * 1.9 - 0.16, 0], [q * 1.9 - 0.16, 0.3], [q * 1.9 + 0.16, 0.3], [q * 1.9 + 0.16, 0]], { mat: 'steel', tint: '#a8a4bc', solid: false });
  k.deco(() => { for (let s = 6; s < LINE.length - 4; s += 3.2) { LINE.at(s, P, Q); if (Math.abs(P.x - SHOP_X) < W + 2) continue; k.box(6.4, 0.22, 1, { mat: 'wood', tint: '#a8785c', at: [P.x, P.y - 0.4, P.z], rot: (2 * Math.atan2(Q.y, Q.w) * 180) / Math.PI }); } });
  k.box(2 * W + 1, 0.4, 9, { mat: 'steel', tint: '#d6cfdf', at: [SHOP_X, back ? -0.2 : -0.26, CROSS_Z], surf: 'road' });
  const s = back ? -1 : 1, strip = CROSS_Z + s * 17.5; k.mover('barrier', { castShadow: false, motion: (t, p, q) => { p.set(SHOP_X, -0.62 + 0.72 * shut(t), strip); q.identity(); }, build: () => k.box(2 * W + 0.8, 0.42, 5, { mat: 'hazard', surf: { type: 'bounce', power: 36, foot: 'metal' } }) });
  for (const [z, dir] of (back ? [[CROSS_Z + 9, 1], [strip - 5, -1]] : [[strip + 5, 1], [CROSS_Z - 9, -1]]) as [number, number][]) for (const q of [-1, 1]) { if (q < 0 && dir > 0) continue; // there the canopy of the station stands
    const at: V3 = [SHOP_X + q * 10.6, 0, z]; k.cyl(0.4, 9.4, { mat: 'paint', tint: INK, at, sides: 8 }); k.deco(() => { for (let i = 0; i < 5; i++) k.cyl(0.44, 0.9, flat(YELLOW, [at[0], 0.8 + i * 1.8, at[2]], { sides: 8 })); for (const r of [45, -45]) k.box(5, 0.8, 0.25, { mat: 'hazard', at: [at[0], 9.4, at[2] + dir * (r > 0 ? 0.3 : 0.38)], rot: [0, 0, r] }); k.box(4, 1.5, 0.6, flat(INK, [at[0], 6.2, at[2]])); });
    for (const e of [-1, 1]) k.mover(`lamp${z}${q}${e}`, { solid: false, castShadow: false, motion: (t, p, r) => { r.identity(); const on = shut(t) > 0.05 && Math.sin(t * 9) * e > 0; p.set(at[0] + e * 1.1, on ? 6.95 : -40, at[2] + dir * 0.34); }, build: () => k.ball(0.62, { mat: 'glow', tint: '#ff3b3b', seg: 9 }) });
  }
  for (const q of [-1, 1]) k.mover(`boom${q}`, { solid: false, motion: (t, p, r) => { p.set(SHOP_X + q * (q < 0 ? 7.8 : 9.6), 3.4, q < 0 ? strip - s * 5 : strip + s * 5.4); const a = (1 - shut(t)) * 1.35 * -q; r.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); }, build: () => { k.box(8.6, 0.34, 0.34, { mat: 'hazard', at: [-q * 4.3, 0, 0] }); for (let i = 0; i < 3; i++) k.box(0.1, 1, 0.1, flat(RED, [-q * (2 + i * 2.6), -1, 0])); } });
  const due = (t: number, _c: MotionContext) => shut(t) > 0.02; k.zone('trigger', back ? [58, 6, -174] : [SHOP_X, 4, strip + 34], back ? [30, 9, 2 * W + 6] : [2 * W + 6, 9, 30], { name: 'sfx:crossingBell', when: due }); k.zone('trigger', [SHOP_X, 9, CROSS_Z + s * 6], [2 * W + 6, 20, 14], { name: 'sfx:train', when: due });
  k.sign({ at: [SHOP_X + 13.6, 5.6, strip + s * 9], rot: back ? 215 : -25, size: [5, 5], text: 'BARRIER\nWILL\nTHROW YOU', fg: INK, bg: YELLOW, border: INK, shape: 'round' }); k.cyl(0.25, 3.4, flat(GREY, [SHOP_X + 13.7, 0, strip + s * 8.8], { sides: 6 }));
}
const P = { x: 0, y: 0, z: 0, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } }, Q = new Quaternion();

// ------------------------------------------------------------------------------------------------------- station and wire

export const STATION = { x: [58, 71] as XZ, z: [-126, -107] as XZ, roof: 8.2, step: 5, ramp: { x: 73.9, w: 5.2, z: -101 } } as const;
/** The wire: from the canopy of the station round the corner of the hill, over the tram and over the tops of the cherry trees. */
export const WIRE: V3[] = [[73.9, 5.7, -115], [73.7, 7.4, -124], [72.6, 10.4, -135], [67.6, 13.4, -146], [56, 16, -153], [40, 17.6, -155.4], [18, 18, -156.4], [-8, 17.8, -159], [-32, 17, -163], [-50, 15.6, -167.4], [-62, 14.6, -171.2]];
export function station(k: TrackKit, back = false): void {
  const { x: [x0, x1], z: [z0, z1], roof, step } = STATION, w = x1 - x0, d = z1 - z0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  k.box(w, 1.4, d, { mat: 'paving', at: [xm, 0, zm] }); k.box(w - 2, roof - 2.2, d - 6, { mat: 'wood', tint: '#e8c49a', at: [xm, 1.4, zm + 1.5] }); k.box(w + 2, 0.8, d + 1, { mat: 'wood', tint: '#5f8f80', at: [xm, roof - 0.8, zm] }); k.box(w - 2, 0.12, d - 3, { mat: 'sisal', at: [xm, roof, zm] });
  const { ramp } = STATION, L = 11; k.wedge(ramp.w, step, L, { mat: 'hazard', at: [ramp.x, 0, ramp.z - L / 2], rot: 180, surf: 'ramp' }); k.box(ramp.w, 0.7, 9, { mat: 'wood', tint: '#5f8f80', at: [ramp.x, step - 0.7, ramp.z - L - 4.5] }); k.box(ramp.w - 0.6, step - 0.7, 1, { mat: 'wood', tint: WOOD, at: [ramp.x, 0, ramp.z - L - 0.4] });
  k.deco(() => { k.cyl(0.35, step - 0.7, flat(WOOD, [ramp.x + 1.6, 0, ramp.z - L - 8], { sides: 8 })); for (let i = 0; i < 2; i++) k.cyl(0.4, roof - 2, flat(WOOD, [x1 - 0.9 - i * 6.4, 1.4, z0 + 1.6], { sides: 8 }));
    k.group({ at: [x1 - 0.96, 1.4, zm + 1.5], rot: 90 }, () => { pane(k, [-3.4, 1, 0], 3.6, 2.6, { glass: '#ffe9bd' }); pane(k, [3.4, 1, 0], 3.6, 2.6, { glass: '#ffe9bd' }); }); });
  k.sign({ at: [x1 + 0.7, roof + 2.3, zm], rot: 90, size: [13, 3.6], text: 'MEWGUCHI', fg: WHITE, bg: NAVY, border: WHITE }); k.sign({ at: [ramp.x + ramp.w / 2 + 0.06, step - 0.35, ramp.z - L - 4.5], rot: 90, size: [8.6, 0.6], text: back ? 'WIRE ENDS. SO DO YOU.' : 'UP HERE FOR THE WIRE', fg: WHITE });
  k.rail(WIRE, { r: 0.16, mat: 'steel', tint: '#6d7698' });
  k.deco(() => { for (const [x, z, h] of [[72.6, -148.6, 14.6], [44, -159, 17.9], [6, -161.8, 18.4], [-32.6, -167.4, 17.6], [-61, -174, 15.2]] as const) { k.cyl(0.5, h, flat('#8fa89c', [x, 0, z], { sides: 8 })); k.box(0.3, 0.3, 4.6, flat('#8fa89c', [x, h - 0.7, z + 2])); } });
}

// ---------------------------------------------------------------------------------------------------------------- blossoms

/** A cherry tree as one draws it from memory: a dark crooked stem and pink clouds. Its bark can be climbed, its clouds are soft floors. */
export function defineSakura(k: TrackKit): void {
  for (const [i, blobs] of [[0, [[0, 11, 0, 7.4], [5.6, 9.4, 1.6, 5], [-5.8, 9.8, -1, 5.2], [0.6, 14.6, -1.8, 5]]], [1, [[1, 12, 0, 7], [-5, 9, 2.4, 5.4], [5.6, 10.6, -2.4, 5], [-1.6, 15.2, 0.6, 4.6], [1.6, 8.6, 5, 4.2]]]] as [number, number[][]][]) k.prop(`sakura${i}`, () => {
    k.tube([[0, -0.6, 0], [0.5, 3, 0.2], [-0.3, 6.4, 0], [0.6, 10, -0.3]], (t) => 1.25 - 0.7 * t, { mat: 'bark', sides: 7, step: 1.6 }); k.deco(() => { k.tube([[-0.2, 5, 0], [-2.6, 7.4, 0.4], [-5, 9, 0]], 0.5, { mat: 'bark', sides: 5, step: 1.6 }); k.tube([[0.2, 5.6, 0], [3, 7.6, 0.6], [5, 9, 1]], 0.45, { mat: 'bark', sides: 5, step: 1.6 }); });
    blobs.forEach(([x, y, z, r], j) => k.ball(r, { mat: 'blossom', at: [x, y, z], squash: 0.72, seg: 12, tint: j % 2 ? 1.06 : 0.97, solid: false, id: 0.2 + j * 0.06 }));
  });
  // the same tree from far away, a quarter of the work
  k.prop('sakuraFar', () => { k.cone(1.4, 11, { mat: 'bark', at: [0, -0.6, 0], sides: 5 }); for (const [x, y, z, r] of [[0, 12, 0, 7.6], [5.4, 9.8, 1.4, 5.2], [-5.4, 10, -1, 5.4]]) k.ball(r, { mat: 'blossom', at: [x, y, z], squash: 0.74, seg: 8, solid: false, id: 0.2 + x * 0.02 }); }, { shadow: false });
}
/** One of those on the hills and islands, where nobody ever comes. */
export const farSakura = (k: TrackKit, x: number, y: number, z: number, i: number, scale = 1): void => { k.place('sakuraFar', { at: [x, y, z], rot: i * 73, scale: scale * (0.92 + 0.05 * (i % 4)), tint: ['#ffffff', '#fff0f4', '#ffe6ef', '#ffffff'][i % 4] }); };
export const sakura = (k: TrackKit, x: number, y: number, z: number, i: number, scale = 1): void => { k.place(`sakura${i % 2}`, { at: [x, y, z], rot: i * 73, scale: scale * (0.92 + 0.05 * (i % 4)), tint: ['#ffffff', '#fff0f4', '#ffe6ef', '#ffffff'][i % 4] }); };

/** Pedal boats shaped like swans, or like what somebody here thinks a swan is. They go up and down and turn at the ends. */
export function swans(k: TrackKit): void {
  for (const i of [0, 1]) k.mover(`swan${i}`, { solid: false, motion: (t, p, q) => { const a = t * 0.09 + i * 2.6, x = -46 + Math.sin(a) * 70, turn = Math.max(-1, Math.min(1, Math.cos(a) * 5)); p.set(x, Y.river + 0.2 + Math.sin(t * 1.3 + i) * 0.12, -226 - i * 9 - turn * 3); const y = (turn * Math.PI) / 2; q.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)); }, build: () => { k.ball(3.2, { mat: 'gloss', tint: WHITE, at: [0, 1, -0.6], squash: 0.55, scale: [1, 1, 1.4] }); k.tube([[0, 1.6, 2.6], [0, 4, 4], [0, 6, 3.4]], 0.6, { mat: 'gloss', tint: WHITE, sides: 8 }); k.ball(1.1, { mat: 'gloss', tint: WHITE, at: [0, 6.4, 3.6] }); k.cone(0.5, 1.4, { mat: 'gloss', tint: YELLOW, at: [0, 6.3, 4.4], rot: [90, 0, 0], sides: 8 }); for (const e of [-1, 1]) { k.cone(0.45, 0.9, { mat: 'gloss', tint: WHITE, at: [e * 0.6, 7.2, 3.5], sides: 6 }); k.ball(0.18, flat(INK, [e * 0.5, 6.7, 4.5], { seg: 6 })); } k.box(3, 0.4, 2, { mat: 'gloss', tint: ROSE, at: [0, 2.4, -0.6] }); } });
}

/** A jetty along the water with a rubber ring at its end that puts one back on the road. */
export const JETTY = { y: -0.5, points: [[23.4, -0.5, -195.4], [4, -0.5, -204], [-22, -0.5, -206], [-44, -0.5, -205.4], [-63.6, -0.5, -200.4]] as V3[], ring: [-67.4, -1.3, -198.6] as V3 };
/** `back`: the pad points the other way, and there is no ring, because one comes down to the jetty at that end. */
export function bank(k: TrackKit, back = false): void {
  k.box(330, 1, 58, { mat: 'water', at: [-110, Y.river - 1, -226] }); slab(k, [[-290, -254], [48, -254], [60, -420], [-300, -420]], -6, 0.4, { mat: 'retain', top: 'lawn' });
  k.road(JETTY.points.map((p, i) => ({ p, w: i < 2 ? 7 : 5 })), { mat: 'wood', tint: '#e8b884', thick: 0.5 }); k.deco(() => JETTY.points.slice(2).forEach(([x, , z]) => { for (const q of [-1, 1]) k.cyl(0.5, 5, flat('#a8785c', [x, -4, z + q * 5.4], { sides: 8 })); }));
  // the road lies on a bank one can roll down and run up again, all the way to where the hill begins
  k.sweep(BANK.map((p) => ({ p })), (f) => { const h = f.pos.y, w = 8.4 + 2.2 * Math.min(h, 5.5); return h > 7.4 ? [[-2, -2], [-1, -1.9], [1, -1.9], [2, -2]] /* inside the road from here on */ : [[-w, -h - 0.4], [-7.9, -0.05], [7.9, -0.05], [w, -h - 0.4]]; }, { mat: 'lawn' });
  // it is hollow, and grass seen from below is not there: whoever got in where the hill begins ran about under a ceiling out of nothing, so near to the road that nobody missed him
  k.sweep(BANK.map((p) => ({ p })), (f) => { const h = f.pos.y, w = h > 7.4 ? 9 : 6 + 2.2 * Math.min(h, 5.5), y = Math.min(0.1, h - 1.6) - h; return [[-w, y], [w, y]]; }, { mat: '', only: 'collision', surf: 'kill' });
  k.sweep(BANK.map((p) => ({ p })), [[-7.9, -2.85], [7.9, -2.85]], { mat: '', only: 'collision', surf: 'kill' }); // and so is the road itself: three deep, and closed all round
  if (!back) k.bouncePad(JETTY.ring, { r: 5, power: 30 }); k.boostPad([-55, Y.bank + 0.32, -181], back ? 91 : -89, { w: 6.4, l: 6 });
  // the first two would stand between the singer's words and whoever comes from the other side: there one is missing and one is younger
  let i = 0; for (const [x, z] of [[46, -163.6], [28, -162.6], [8, -163.8], [-14, -167], [-34, -171.4], [-80, -166.4]] as XZ[]) { if (!back || x < 40) sakura(k, x, 1.4, z, i, back && x > 20 ? 0.6 : 0.8); i++; } for (const [x, z] of [[14, -190], [-14, -193.6], [-42, -194.6]] as XZ[]) sakura(k, x, 0.8, z, i++, 0.92);
  for (const [x, z, r, c, t] of [[-20, -216, 70, RED, 'S.S. SNOOZE'], [-96, -210, 110, SKY, 'ROW ROW'], [30, -222, 95, YELLOW, 'MEOW THAMES']] as [number, number, number, Hex, string][]) S.rowBoat(k, [x, Y.river, z], { rot: r, scale: 0.46, color: c, text: t }); swans(k);
  k.deco(() => { for (let n = 0; n < 9; n++) farSakura(k, -150 + n * 21, 0.4, -264 - (n % 3) * 7, n, 1.25); });
}

export function river(k: TrackKit, o: { back?: boolean } = {}): void { tram(k); crossing(k, o.back); station(k, o.back); bank(k, o.back); }
