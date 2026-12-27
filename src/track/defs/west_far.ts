// ONCE UPON A TAIL, part 14: what one sees behind everything else. The hills the train comes out of, rocks shaped by the wind and by the teller, and yarn that has come loose.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { ground, mesa } from './west_land.ts';
import { CREAM, DARK, INK, RUST } from './west_look.ts';
import { flat, laneX, type XZ } from './west_plan.ts';
import { cactus, stone, tuft, tumble } from './west_props.ts';

const round = (x: number, z: number, rx: number, rz: number, n: number, turn = 0): XZ[] => Array.from({ length: n }, (_, i): XZ => { const a = (i / n) * Math.PI * 2 + turn, w = 1 + 0.13 * Math.sin(i * 2.7 + x); return [x + Math.sin(a) * rx * w, z + Math.cos(a) * rz * w]; });

/** The mouth of a tunnel: a black half moon with a frame of beams, in front of a hill nobody has really dug through. */
function tunnel(k: TrackKit, at: V3, rot: number, text: string): void {
  k.group({ at, rot }, () => {
    k.deco(() => { const n = 12, A = Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = (i / n) * Math.PI; return [Math.cos(t) * 7, 7 + Math.sin(t) * 6.4]; }); k.extrude([[-7, 0], [7, 0], ...A], 0.5, flat('#1c0f1e', [0, 0, 0])); k.tube([[7.4, 0, 0.3], ...A.map(([x, y]): V3 => [x * 1.06, y * 1.03, 0.3]), [-7.4, 0, 0.3]], 0.8, { ...flat(DARK, [0, 0, 0]), sides: 6 }); k.box(13, 2.6, 0.5, flat(CREAM, [0, 15.4, 0.6])); });
    k.sign({ at: [0, 16.7, 0.9], size: [12, 2], text, fg: INK });
    for (const q of [-1, 1]) k.deco(() => { k.ball(0.6, { mat: 'glow', tint: '#ffe27a', at: [q * 1.6, 9.4, 0.4], seg: 7 }); }); // somebody lives in there
  });
}

/** A rock with a head on it: two ears against the sky. */
function catrock(k: TrackKit, x: number, z: number, r: number, h: number, rot: number): void {
  const a = (rot * Math.PI) / 180, P = (d: number): XZ => [x + Math.cos(a) * d, z - Math.sin(a) * d], o = { solid: false, step: 26, rough: r * 0.03, out: r * 0.06 };
  mesa(k, round(x, z, r * 1.5, r * 1.3, 14), 0, h * 0.45, o); mesa(k, round(x, z, r, r * 0.8, 12, 0.3), h * 0.42, h, o);
  for (const q of [-1, 1]) { const [ex, ez] = P(q * r * 0.62); k.deco(() => k.cyl(r * 0.36, h * 0.3, { mat: 'rock', at: [ex, h * 0.97, ez], sides: 5, r2: r * 0.05, rot: q * 20 })); }
}

/** `back`: without the two cactuses on the dune where the garland of the Backside begins. */
export function far(k: TrackKit, back = false): void {
  const o = { solid: false, step: 14, out: 2.4, rough: 2.2 };
  mesa(k, [[-242, 44], [-244, 62], [-243, 80], [-245, 100], [-256, 122], [-300, 126], [-326, 90], [-310, 40], [-270, 30]], -1, 46, o); tunnel(k, [-238.2, 0, 80], 90, 'TO THE BEGINNING');
  mesa(k, [[-40, -166], [-22, -159], [-5, -158], [14, -160], [36, -168], [52, -196], [30, -228], [-20, -232], [-52, -204]], -1, 52, o); tunnel(k, [-5, 0, -153.4], 0, 'TO THE END (if any)');
  // near ones that hide where the sand stops being worth looking at
  for (const [x, z, a, b, h] of [[-190, -70, 34, 26, 40], [-150, -170, 40, 30, 58], [100, -170, 46, 26, 44], [200, -160, 36, 30, 66], [330, 60, 26, 40, 54], [330, -90, 30, 34, 78], [-210, 190, 34, 28, 36], [-60, 290, 50, 26, 30], [230, 290, 44, 26, 34], [90, 300, 34, 22, 24]] as const) mesa(k, round(x, z, a, b, 11), -2, h, { ...o, step: 22 });
  // and those at the end of the world
  for (const [x, z, r, h, rot] of [[-520, 150, 60, 150, 80], [-420, -330, 52, 128, 30], [60, -560, 70, 170, 0], [470, -330, 56, 140, -40], [560, 120, 60, 160, -90], [330, 520, 56, 120, 210], [-330, 480, 50, 110, 150]] as const) catrock(k, x, z, r, h, rot);
  for (const [x, z, a, h] of [[-600, -60, 40, 96], [-300, -520, 60, 90], [260, -540, 44, 118], [620, -160, 36, 130], [560, 340, 46, 100], [20, 620, 80, 84], [-520, 340, 40, 122]] as const) mesa(k, round(x, z, a, a * 0.7, 9), -2, h, { ...o, step: 40, rough: 4, out: 5 });
  // out there grows what grows anywhere, but nothing of it on the road or on the rails
  const r = k.rng; for (let i = 0; i < 46; i++) { const a = r.range(0, Math.PI * 2), d = r.range(170, 300), x = 20 + Math.sin(a) * d, z = Math.cos(a) * d * 0.92; if ((x > -140 && x < 310 && z > -130 && z < 240) || (x < -100 && z > 60 && z < 100)) continue; if (r.chance(0.62)) cactus(k, [x, ground(x, z) - 0.2, z], { scale: r.range(0.9, 1.6), solid: false }); else stone(k, [x, ground(x, z) - 0.3, z], { scale: r.range(1, 2.6), solid: false }); }
  // the dune, on both sides of the lane one lands in
  for (const [z, q, kind] of [[76, 24, 0], [92, -40, 1], [112, 19, 3], [128, -38, 2], [146, 20, 1]] as const) { if (back && (z === 112 || z === 76)) continue; const x = laneX(z) + q; cactus(k, [x, ground(x, z), z], { kind, scale: 1.1 }); stone(k, [x + 5 * Math.sign(q), ground(x + 5 * Math.sign(q), z + 5), z + 5]); tuft(k, [x - 4 * Math.sign(q), ground(x - 4 * Math.sign(q), z - 3), z - 3]); }
  const Y0 = (x: number, z: number): number => ground(x, z);
  tumble(k, 'yarn1', [20, 0, 240], [-170, 0, 130], { every: 24, y: Y0 }); tumble(k, 'yarn2', [-150, 0, -110], [-128, 0, 60], { every: 22, from: 7, tint: '#e8557a', r: 1.8, y: Y0 }); tumble(k, 'yarn3', [300, 0, 150], [190, 0, 214], { every: 17, from: 4, tint: '#ffb52e', r: 1.7, y: Y0 }); tumble(k, 'yarn4', [100, 0, -120], [-60, 0, -128], { every: 20, from: 11, tint: RUST as Hex, r: 2, y: Y0 });
}
