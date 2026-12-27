// Shadowpaw Keep: small things with a story. Stone kittens, koi (one of them has a cat's face), milk of all vintages, and what is going on inside the castle's head.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { HALL, polar } from './dojo_castle.ts';
import { cherry, CREAM, GOLD, INDIGO, INK, pine, RED, Y } from './dojo_kit.ts';
import { ground, GROVE, POND } from './dojo_garden.ts';
import { dango, picnic } from './dojo_dress.ts';

const UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0), tmp = new Quaternion(), FREE = { solid: false } as const;
const facing = (x: number, z: number, tx: number, tz: number): number => (Math.atan2(tx - x, tz - z) * 180) / Math.PI;

// ------------------------------------------------------------------------------------------------- things to run over

function kinds(k: TrackKit): void {
  k.knockKind('takenoko', { radius: 0.7, height: 2.1, sound: 'wood', build: () => { k.lathe([[0, 0], [0.62, 0.04], [0.66, 0.5], [0.52, 0.56], [0.58, 1], [0.42, 1.08], [0.44, 1.5], [0.26, 1.58], [0, 2.3]], { mat: 'trunk', sides: 9 }); for (const [y, a] of [[0.5, 20], [1, 150], [1.5, 260]]) k.extrude([[-0.26, 0], [0.26, 0], [0, 0.75]], 0.06, { mat: 'stem', at: [Math.sin(a) * 0.45, y, Math.cos(a) * 0.45], rot: [-24, a, 0] }); k.cone(0.2, 0.5, { mat: 'crown', at: [0, 1.95, 0], sides: 6 }); } });
  k.knockKind('andon', { radius: 0.75, height: 2.4, sound: 'paper', build: () => { k.box(1.05, 1.7, 1.05, { mat: 'lamp', at: [0, 0.35, 0], tint: '#ffd9a6' }); for (const x of [-0.56, 0.56]) for (const z of [-0.56, 0.56]) k.box(0.14, 2.3, 0.14, { mat: 'black', at: [x, 0, z] }); for (const y of [0.24, 1.2, 2.05]) for (const s of [-1, 1]) { k.box(1.2, 0.1, 0.1, { mat: 'black', at: [0, y, s * 0.56] }); k.box(0.1, 0.1, 1.2, { mat: 'black', at: [s * 0.56, y, 0] }); } } });
  k.knockKind('tokkuri', { radius: 0.6, height: 1.7, sound: 'ceramic', build: () => { k.lathe([[0, 0], [0.42, 0.02], [0.58, 0.5], [0.52, 0.95], [0.2, 1.3], [0.18, 1.55], [0.34, 1.75], [0.24, 1.72]], { mat: 'muzzle', sides: 12 }); k.lathe([[0.595, 0.42], [0.6, 0.56], [0.585, 0.7]], { mat: 'cushion', sides: 12 }); } });
}

function toKnock(k: TrackKit): void {
  const path = k.curve(GROVE, { step: 1 }); for (const [z, s] of [[-92, 1], [-94.5, 1], [-108, -1], [-110.5, -1], [-122, 1], [-124.5, 1], [-143, -1], [-153, 1], [-155.5, 1]]) { const f = path.frames.find((q) => q.pos.z <= z)!; k.knock('takenoko', [f.pos.x + f.right.x * s * (f.w - 1), f.pos.y + 0.1, z], { rot: z * 40 }); }
  const hall = k.curve(HALL.map((p) => ({ p, w: 7.4 })), { step: 1 }); for (const [z, s] of [[33, -1], [36, -1], [84, 1], [88, 1]]) { const f = hall.frames.find((q) => q.pos.z >= z)!; k.knock('andon', [f.pos.x + f.right.x * s * (z > 60 ? 8.3 : 6.7), Y.hall + 0.05, z], { rot: 12 }); } // beside the ideal line, for those who miss it
  for (const x of [-61, -98, -124]) k.knock('andon', [x, Y.hall + 0.05, x > -70 ? 179 : 180.4], { rot: 8 }); for (const [x, z] of [[-45.4, 180.6], [-47, 181.9], [-47, 179.9], [-48.6, 183], [-48.6, 181.1], [-48.6, 179.2]]) k.knock('tokkuri', [x, Y.cellar + 0.1, z], { rot: x * 50 }); // set up like that by the cellarman, who bowls
  for (const a of [40, 46]) k.knock('andon', polar(108, -19, 21, a, 28.85), { rot: -a });
}

// ------------------------------------------------------------------------------------------------- the garden

function garden(k: TrackKit): void {
  // stone kittens along the bend of the red gates, in the bibs their mothers knitted
  const cat = (hat: boolean) => () => {
    k.lathe([[0, 0], [1.05, 0.05], [1.1, 0.7], [0.92, 1.9], [0.6, 2.6]], { mat: 'oldstone', sides: 10, ...FREE }); k.ball(1, { mat: 'oldstone', at: [0, 3.15, 0], scale: [1.06, 0.92, 0.96], seg: 12, ...FREE }); for (const s of [-1, 1]) { k.cone(0.4, 0.9, { mat: 'oldstone', at: [s * 0.6, 3.7, 0], rot: [0, 0, s * -18], sides: 5, ...FREE }); k.tube([[s * 0.6, 3.22, 0.78], [s * 0.4, 3.1, 0.9], [s * 0.2, 3.22, 0.93]], 0.06, { mat: 'timber', sides: 4, step: 0.2, ...FREE }); k.ball(0.3, { mat: 'oldstone', at: [s * 0.24, 1.55, 0.86], seg: 6, ...FREE }); }
    k.ball(0.12, { mat: 'nose', at: [0, 2.96, 0.95], seg: 5, ...FREE }); k.lathe([[1.16, 1.15], [1.06, 1.8], [0.78, 2.46], [0.5, 2.62]], { mat: 'lacquer', sides: 10, ...FREE }); if (hat) { k.ball(1.1, { mat: 'lacquer', at: [0, 3.3, -0.06], squash: 0.9, part: 0.42, seg: 12, ...FREE }); k.ball(0.26, { mat: 'muzzle', at: [0, 4.35, -0.06], seg: 6, ...FREE }); }
  };
  k.prop('jizoA', cat(false)); k.prop('jizoB', cat(true)); for (let i = 0; i < 11; i++) { const p = polar(102, -191, 41.8 + (i % 3) * 0.7, -10 - i * 6.6), y = ground(k, p[0], p[2]) - 0.15; k.box(3, 0.9, 3, { mat: 'rock', at: [p[0], y - 0.3, p[2]], rot: i * 20, ...FREE }); k.place(i % 3 === 1 ? 'jizoB' : 'jizoA', { at: [p[0], y + 0.5, p[2]], rot: facing(p[0], p[2], 102 + 12 * Math.sin(i), -191), scale: [1.35, 1.1, 1.5, 1.25][i % 4], ...FREE }); }
  const q = polar(102, -191, 46.5, -43), qy = ground(k, q[0], q[2]); k.group({ at: [q[0], qy, q[2]], rot: facing(q[0], q[2], 102, -191) }, () => { for (const s of [-1, 1]) k.cyl(0.24, 6.6, { mat: 'timber', at: [s * 4, 0, 0], sides: 6, ...FREE }); k.box(9.4, 3.6, 0.3, { mat: 'timberLight', at: [0, 5.2, 0], ...FREE }); k.sign({ at: [0, 7, 0.2], size: [9, 3.2], text: 'PLEASE PAT THE KITTENS\nIN THE ORDER OF THEIR AGE', font: 'brush', fg: INK, bg: CREAM }); });
  for (const [x, z, r, s] of [[152, -232, 30, 1.15], [166, -212, 200, 1.3], [128, -252, 100, 1.2], [176, -186, 10, 1.1]]) pine(k, [x, ground(k, x, z) - 0.4, z], r, s); for (const [x, z, r, s] of [[142, -243, 60, 1.05], [108, -249, 220, 1.2], [163, -197, 140, 1.1]]) cherry(k, [x, ground(k, x, z) - 0.4, z], r, s);
  // the only giant panda in the country. Nobody has mentioned the ears
  const px = 141.8, pz = -111; k.group({ at: [px, ground(k, px, pz) + 0.1, pz], rot: facing(px, pz, 132, -88), scale: 1.5 }, () => {
    k.ball(1, { mat: 'muzzle', at: [0, 2, 0], scale: [2, 2.1, 1.8], seg: 14, ...FREE }); k.ball(1, { mat: 'black', at: [0, 3.2, -0.1], scale: [1.86, 0.85, 1.6], seg: 12, ...FREE }); k.ball(1, { mat: 'muzzle', at: [0, 4.7, 0.2], scale: [1.75, 1.45, 1.5], seg: 14, ...FREE });
    for (const s of [-1, 1]) { k.ball(0.58, { mat: 'black', at: [s * 1.3, 5.9, 0], seg: 8, ...FREE }); k.cone(0.52, 1.15, { mat: 'muzzle', tint: '#f0913c', at: [s * 0.6, 5.76, 0.3], rot: [0, 0, s * -20], sides: 4, ...FREE }); k.cone(0.3, 0.74, { mat: 'pink', at: [s * 0.62, 5.84, 0.56], rot: [0, 0, s * -20], sides: 4, ...FREE }); k.ball(1, { mat: 'black', at: [s * 0.66, 4.8, 1.36], scale: [0.46, 0.56, 0.3], rot: [0, 0, s * 24], seg: 8, ...FREE }); k.ball(0.33, { mat: 'muzzle', at: [s * 0.62, 4.85, 1.56], seg: 12, ...FREE }); k.ball(0.2, { mat: 'pupil', at: [s * 0.62 - 0.12, 4.8, 1.78], squash: 1.1, seg: 9, ...FREE }); k.ball(1, { mat: 'black', at: [s * 1.25, 0.6, 1.5], scale: [0.75, 0.75, 1.1], seg: 9, ...FREE }); for (const y of [0, 0.22]) k.tube([[s * 0.4, 4.25, 1.62], [s * 1.9, 4.1 + y * 1.8, 1.5]], 0.035, { mat: 'pupil', sides: 4, straight: true, step: 9, ...FREE }); }
    k.ball(0.2, { mat: 'nose', at: [0, 4.5, 1.7], seg: 6, ...FREE }); k.tube([[1.7, 3, 0.4], [1.6, 2.4, 1.6], [0.5, 3, 2.1]], 0.5, { mat: 'black', sides: 7, step: 0.8, ...FREE }); k.tube([[-1.7, 3, 0.4], [-1.8, 2.2, 1.4], [-1, 1.9, 2]], 0.5, { mat: 'black', sides: 7, step: 0.8, ...FREE }); k.tube([[1.5, 1.6, 2.3], [-0.6, 4.1, 2.3]], 0.16, { mat: 'stem', sides: 6, straight: true, step: 9, ...FREE }); k.tube([[0, 1.2, -1.5], [0.8, 1.2, -2.6], [2, 2.4, -2.6], [2.2, 3.4, -2.2]], 0.26, { mat: 'muzzle', tint: '#f0913c', sides: 6, step: 0.8, ...FREE });
  });
  k.sign({ at: [141.2, ground(k, 141.2, -103.4) + 3, -103.4], rot: facing(141.2, -103.4, 132, -80), size: [5, 3], text: 'PANDA\n(100% REAL)', font: 'brush', fg: INK, bg: CREAM, border: GOLD, double: true }); k.cyl(0.18, 3.4, { mat: 'timber', at: [141.26, ground(k, 141.2, -103.4) - 0.6, -103.56], sides: 5, ...FREE });
  mill(k); koi(k); picnic(k, 22.5, -203, 200, [11, 5, 8]);
}

function mill(k: TrackKit): void {
  k.group({ at: [93, 0, -172.6], rot: -147 }, () => {
    for (const s of [-1, 1]) for (const z of [-5, 0.4, 5.6]) { k.box(0.3, 2.6, 3, { mat: 'lamp', at: [s * 4.76, 5, z], ...FREE }); for (const d of [-0.75, 0, 0.75]) k.box(0.44, 2.6, 0.2, { mat: 'timber', at: [s * 4.76, 5, z + d], ...FREE }); k.box(0.7, 0.36, 3.8, { mat: 'timber', at: [s * 4.86, 4.7, z], ...FREE }); }
    for (const s of [-1, 1]) k.box(0.7, 10.4, 0.7, { mat: 'timber', at: [s * 4.7, -1.3, -9], ...FREE }); k.box(4, 5.4, 0.3, { mat: 'lamp', at: [0, 0.4, -9.12], ...FREE }); k.box(4.8, 0.5, 0.7, { mat: 'timber', at: [0, 5.8, -9.1], ...FREE });
  });
}

/** Koi go round and round. One of them goes over the top, every eleven seconds, to see whether the race is still on. */
function koi(k: TrackKit): void {
  const fish = (spots: string, face: boolean) => (): void => {
    const o = { mat: 'town', ...FREE } as const; k.ball(1, { ...o, tint: '#fff2de', scale: [1.15, 0.72, 3.1], seg: 12 }); for (const [x, z, a, b] of [[0.2, 1.2, 0.8, 0.9], [-0.25, -0.6, 0.85, 0.7], [0.1, -2, 0.5, 0.6]]) k.ball(1, { ...o, tint: spots, at: [x, 0.17, z], scale: [a, 0.62, b], seg: 9 });
    k.extrude([[-0.3, 0], [-1.5, 2.3], [0, 1.5], [1.5, 2.3], [0.3, 0]], 0.12, { ...o, tint: '#ffdcc4', at: [0, 0.1, -2.6], rot: [-90, 0, 0] }); for (const s of [-1, 1]) k.extrude(s > 0 ? [[0, 0], [1.7, -0.9], [1.3, 0.3]] : [[0, 0], [-1.3, 0.3], [-1.7, -0.9]], 0.1, { ...o, tint: '#ffdcc4', at: [s * 0.8, 0.1, 1.2], rot: [90, 0, 0] });
    if (face) { k.ball(1, { ...o, tint: '#fff2de', at: [0, 0.35, 2.7], scale: [1.2, 0.9, 1], seg: 12 }); for (const s of [-1, 1]) { k.cone(0.42, 0.9, { ...o, tint: spots, at: [s * 0.7, 1, 2.6], rot: [0, 0, s * -18], sides: 5 }); k.ball(0.17, { mat: 'pupil', at: [s * 0.42, 0.72, 3.5], seg: 6, ...FREE }); for (const y of [0, 0.25]) k.tube([[s * 0.4, 0.4, 3.6], [s * 1.7, 0.35 + y, 3.5]], 0.04, { mat: 'pupil', sides: 4, straight: true, step: 9, ...FREE }); } k.ball(0.14, { mat: 'nose', at: [0, 0.5, 3.7], seg: 6, ...FREE }); }
    else for (const s of [-1, 1]) k.ball(0.16, { mat: 'pupil', at: [s * 0.62, 0.42, 2.3], seg: 6, ...FREE });
  };
  for (const [i, x, z, r, w, col, face] of [[0, 56, -195, 6.4, 0.42, '#e2562c', true], [1, 56, -195, 6.4, 0.42, '#d99a2b', false], [2, 60, -178, 8, -0.36, '#3a4470', false], [3, 60, -178, 5, -0.4, '#e2562c', false]] as const)
    k.mover(`koi${i}`, { solid: false, motion: (t, p, q) => { const a = t * w + i * 2.4; p.set(x + r * Math.cos(a), POND.y + 0.12 + 0.12 * Math.sin(t * 1.3 + i), z + r * Math.sin(a)); q.setFromAxisAngle(UP, -a + (w < 0 ? Math.PI : 0) + 0.22 * Math.sin(t * 4.2 + i)); }, build: fish(col, face) });
  k.mover('koiLeap', { solid: false, motion: (t, p, q) => { const s = ((t + 3) % 11) / 1.7, h = 4 * s * (1 - s); p.set(70 - 13 * s, s < 1 ? POND.y - 1.4 + 11 * h : -14, -210.5); q.setFromAxisAngle(UP, -Math.PI / 2).multiply(tmp.setFromAxisAngle(SIDE, -1.15 * (1 - 2 * Math.min(1, s)))); }, build: () => k.group({ scale: 1.15 }, fish('#e2562c', true)) });
  k.prop('nagashi', () => { k.box(2.1, 0.3, 2.1, { mat: 'timberLight', ...FREE }); k.box(1.2, 1.7, 1.2, { mat: 'lamp', at: [0, 0.4, 0], tint: '#ffcf96', ...FREE }); for (const x of [-0.66, 0.66]) for (const z of [-0.66, 0.66]) k.box(0.16, 2, 0.16, { mat: 'black', at: [x, 0.25, z], ...FREE }); for (const h of [0.35, 2.1]) for (const s of [-1, 1]) { k.box(1.5, 0.14, 0.14, { mat: 'black', at: [0, h, s * 0.66], ...FREE }); k.box(0.14, 0.14, 1.5, { mat: 'black', at: [s * 0.66, h, 0], ...FREE }); } }); // little lamps set afloat, one for every cat who once fell off the bridge
  for (const [x, z] of [[46, -205.4], [53.6, -193.8], [52, -181.6], [58, -168], [66, -160], [67.4, -199], [83.6, -212.4], [72, -176], [62.6, -187.4], [88, -158], [79, -166.4]]) k.place('nagashi', { at: [x, POND.y - 0.08, z], rot: x * 30, ...FREE });
}

// ------------------------------------------------------------------------------------------------- indoors

function indoors(k: TrackKit, back: boolean): void {
  const y = Y.hall;
  // two old friends over a game of go. It is his move. It has been his move since Tuesday
  k.group({ at: [-17.6, y, 19.6], rot: 90 }, () => { k.box(5, 0.24, 7, { mat: 'tatami', ...FREE }); k.box(2.2, 1.1, 2.4, { mat: 'trunkTop', at: [0, 0.24, 0], ...FREE }); for (const [x, z, m] of [[-0.6, -0.6, 'black'], [0.1, 0.2, 'muzzle'], [0.6, -0.3, 'black'], [-0.2, 0.7, 'muzzle'], [0.5, 0.6, 'black']] as const) k.ball(0.2, { mat: m, at: [x, 1.38, z], squash: 0.45, seg: 7, ...FREE }); k.spectator([0, 0.24, -2.5], 90, { coat: 6, pose: 'sit' }); k.spectator([0, 0.24, 2.5], 270, { coat: 2, pose: 'sleep' }); });
  k.sign({ at: [-33.9, 10, 62], rot: 90, size: [7, 3.2], text: 'STAFF ONLY\n(NINJA)', font: 'brush', fg: CREAM, bg: INK, border: RED });
  cellarman(k); head(k, back);
  // the way off the tower
  for (const s of [-1, 1]) k.box(0.2, 1.8, 0.2, { mat: 'rope', at: [134 + s * 4.6, 40.4, -34], ...FREE }); k.box(26, 1.1, 1, { mat: 'lacquer', at: [134, 41.9, -34], ...FREE }); k.box(12.4, 3.3, 0.4, { mat: 'black', at: [134, 37.2, -34], ...FREE }); k.sign({ at: [134, 38.85, -33.75], size: [11.8, 2.8], text: 'STAIRS CLOSED. PLEASE USE THE AIR', font: 'brush', fg: CREAM, bg: INDIGO, border: GOLD });
}

/** Cats do not drink sake. The cellar has been politely lying about it for four centuries. */
function cellarman(k: TrackKit): void {
  const y = Y.cellar; k.prop('cask', () => { k.lathe([[3.7, 0], [4, 0.7], [3.6, 0.72], [3.5, 0.45], [0, 0.45]], { mat: 'vat', rot: [90, 0, 0], sides: 20, ...FREE }); k.torus(3.95, 0.24, { mat: 'rope', at: [0, 0, 0.2], rot: [90, 0, 0], sides: 5, seg: 20, ...FREE }); k.cyl(0.24, 1.1, { mat: 'gold', at: [0, -2.5, 0.3], rot: [90, 0, 0], sides: 7, ...FREE }); k.box(0.9, 0.26, 0.26, { mat: 'gold', at: [0, -2.3, 1.1], ...FREE }); });
  for (const [x, z, r, label] of [[21.9, 86, -90, 'MILK\n1626'], [21.9, 95.4, -90, 'MILK\n1742'], [21.9, 104.8, -90, 'MILK\n1888'], [20.6, 121.6, -99, 'MILK\n(TUESDAY)'], [14.1, 141, -116.6, 'CREAM\nDO NOT ASK'], [1.4, 160.3, -129.2, 'CHEESE\n(WAS MILK)'], [-15.2, 177.3, -140.2, 'YOGURT\nBY ACCIDENT'], [-33.2, 187.9, -159.9, 'MILK\n(EVIL)']] as const) { k.place('cask', { at: [x, y + 5.2, z], rot: r, scale: 1, ...FREE }); k.group({ at: [x, y + 5.2, z], rot: r }, () => k.sign({ at: [0, 0.5, 0.56], size: [5, 3.2], text: label, font: 'brush', fg: '#5a2c1c' })); }
  k.prop('tun', () => { k.lathe([[4, 0], [4.7, 3.4], [4.7, 6], [4.2, 9], [3.7, 9], [3.6, 8.4], [0, 8.4]], { mat: 'vat', sides: 18 }); for (const q of [1.4, 4.7, 7.8]) k.torus(4.62, 0.26, { mat: 'rope', at: [0, q, 0], sides: 5, seg: 18, ...FREE }); });
  for (const [z, r] of [[63.6, 0], [73.6, 40]]) k.place('tun', { at: [-28.4, y, z], rot: r, scale: 1 }); /* well away from where the trapdoors drop you */ k.spectator([-27.6, y + 8.5, 73], 100, { coat: 4, pose: 'sleep' });
  k.group({ at: [3.6, y, 100], rot: 60 }, () => { k.lathe([[1.9, 0], [2.2, 1.5], [1.95, 1.5], [1.8, 0.9], [0, 0.9]], { mat: 'vat', sides: 14, ...FREE }); k.torus(2.12, 0.14, { mat: 'rope', at: [0, 0.8, 0], sides: 5, seg: 14, ...FREE }); k.cyl(1.86, 0.06, { mat: 'muzzle', at: [0, 1.1, 0], sides: 14, ...FREE }); k.spectator([0, 0.95, 0], 60, { coat: 0, pose: 'loaf' }); }); // for the complexion
}

/** Behind the eyes. One mouse does all the work. */
function head(k: TrackKit, back: boolean): void {
  const y = Y.attic; k.box(11.4, 3, 0.4, { mat: 'black', at: [23.4, 34.2, 14.5], ...FREE }); k.sign({ at: [23.4, 35.7, 14.26], rot: 180, size: [10.8, 2.5], text: 'HEAD OFFICE', font: 'brush', fg: GOLD, bg: INK });
  k.box(11, 1.4, 1, { mat: 'timberLight', at: [23.4, y + 1.6, 14.2], rot: [24, 0, 0], ...FREE }); k.box(11, 2.2, 0.7, { mat: 'panel', at: [23.4, y, 14.5], ...FREE }); ['EYE', 'EAR', 'PURR', 'NAP'].forEach((s, i) => { const x = 27.4 - i * 2.7; k.sign({ at: [x, y + 4.3, 14.6], rot: 180, size: [2.3, 1.2], text: s, font: 'hand', fg: INK, bg: CREAM }); k.group({ at: [x, y + 2.7, 13.7], rot: [i === 3 ? -52 : 34, 0, 0] }, () => { k.cyl(0.12, 1.5, { mat: 'gold', sides: 6, ...FREE }); k.ball(0.32, { mat: i === 3 ? 'stem' : 'lacquer', at: [0, 1.6, 0], seg: 8, ...FREE }); }); });
  for (const [x, text] of [[-25, 'NINJAS SEEN\nIN 400 YEARS:\n0'], [24, back ? 'DAYS SINCE\nTHE LAST POUNCE:\n0' : 'DAYS SINCE\nTHE LAST POUNCE:\n146,097']] as const) { k.box(9.6, 6.4, 0.3, { mat: 'timberLight', at: [x, 30, 2.1], ...FREE }); k.sign({ at: [x, 33.2, 2.3], size: [9, 5.8], text, font: 'brush', fg: INK, bg: CREAM, border: RED }); }
  dango(k, [-3.4, y + 0.05, 13.4], 20, 0.9); // the mouse is paid by the piece
}

/** `back`: the morning after, and one of the notices has had to be changed. */
export function life(k: TrackKit, back = false): void { kinds(k); toKnock(k); garden(k); indoors(k, back); }
