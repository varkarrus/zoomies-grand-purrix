// RETURN TICKET, part 5: the trains. The Ginger Line goes home as well: the same way as we do, shutters down, not in service. For the last lap it is the last train, and it lets everybody in.
// So does the express, on its own track, and tonight without any hurry. At the end of the line there is a tube, because even trains have to be put back into the ticket hall somehow.
import type { Motion, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import { CARS, chassis, closed, face, KIND, LEN, LIVERY, PITCH, roof, run, tail } from './subway_line.ts';
import { block, P, RED, YELLOW } from './subway_places.ts';
import type { BackKit } from './subway_back_kit.ts';

/** Speed of the train home, on the last lap (the driver wants his supper), and how long its shutters take to drop when the last lap begins. */
export const HOME = { v: 9, last: 25, open: [0.6, 2.2] as const };
/** The express, before and on the last lap: always a little quicker than line A, or whoever sits in the last train sees it go backwards beside him, and never so quick that its roof would be the better way home. */
const BLUE = [HOME.v + 3, HOME.last + 3] as const;
const shut = (i: number): Motion => { const m = run('A', i, 6, [HOME.v, HOME.last], true); return (t, p, q, c) => { m(t, p, q, c); p.y = -9.4 * ease(HOME.open[0], HOME.open[1], c.finalT); }; };
const CARDS = ['MIND THE COMMUTERS. THEY BITE', 'YOU ARE NEARLY ON THE SOFA', 'PLEASE SNORE QUIETLY', 'THIS SEAT IS TAKEN. BY DREAMS', 'LAST TRAIN. NO REFUNDS. NO DOGS', 'IF YOU CAN READ THIS, NAP'];
/** One carriage, seen from inside: +z ahead, the platforms on the -x side. */
function carriage(k: BackKit, kind: string, i: number): void {
  const L = LIVERY.A, Z = LEN / 2; chassis(k, L); if (kind === 'T') { tail(k, L); return; } roof(k, L); const body = { mat: 'paint', tint: L.body, id: 0.43 };
  k.box(0.5, 2.9, LEN, { ...body, at: [5.3, 0, 0] }); k.box(0.5, 1.5, LEN, { ...body, at: [5.3, 6.2, 0], only: 'collision' }); k.box(0.5, 1.4, LEN, { ...body, at: [5.3, 6.2, 0], only: 'visual' }); k.blocker(0.4, 7.4, LEN, { at: [5.3, 0, 0] }); for (let j = 0; j <= 5; j++) k.box(0.5, 3.4, 0.9, { ...body, at: [5.3, 2.85, -Z + 0.45 + (j * (LEN - 0.9)) / 5] });
  k.box(2, 1.7, LEN - 5, { mat: 'seat', at: [4.1, 0, 0] });
  k.deco(() => {
    k.box(0.35, 1.7, LEN - 5, { mat: 'seat', at: [5, 1.7, 0] }); for (const x of [-5.62, 5.62]) k.box(0.12, 0.55, LEN, { mat: 'paint', tint: L.stripe, at: [x, 7, 0] }); k.box(1.4, 0.16, LEN - 4, { mat: 'glow', tint: '#ffdf9a', at: [-0.4, 7.44, 0] });
    for (let j = 0; j < 5; j++) k.cyl(0.14, 7.6, { mat: 'gloss', tint: '#ffcf3a', at: [-5.1, 0, -Z + 1 + (j * (LEN - 2)) / 4], sides: 7 });
    k.box(0.16, 0.16, LEN - 2, { mat: 'steel', at: [-2.9, 6.9, 0] }); for (let j = 0; j < 7; j++) k.torus(0.42, 0.09, { mat: 'gloss', tint: '#f4f0e6', at: [-2.9, 6.3, -13.5 + j * 4.5], rot: [90, 0, 0], seg: 10, sides: 5 });
    for (const z of [-Z + 0.2, Z - 0.2]) { for (const x of [-4.75, 4.5]) k.box(1.5, 7.6, 0.4, { ...body, at: [x, 0, z] }); k.box(11, 1.7, 0.36, { ...body, at: [0, 5.95, z] }); }
    for (let j = 0; j < 4; j++) if ((i + j * 3) % 4 !== 0) k.place(`sitter${(i * 3 + j) % 4}`, { at: [4, 1.7, -12.5 + j * 8.3 + ((i * 7 + j * 5) % 4) * 0.5], rot: [0, -90, (i + j) % 2 ? 9 : -8] });
  });
  if (i % 2) for (const z of [-8.6, 7.8]) k.own({ at: [4.96, 5.4, z], rot: -90, size: [2.6, 1.4], text: 'z z Z', font: 'brush', fg: '#dfe9ff', glow: 0.4 });
  k.own({ at: [5, 6.95, 7.6], rot: -90, size: [15.5, 1.15], text: CARDS[i % CARDS.length], font: 'display', fg: '#28305e', bg: '#fff8e6' });
  if (kind === 'H') face(k, L); if (i % 2 === 0) k.light([0, 6, 0], '#ffd08a', { intensity: 0.9, radius: 24 });
}
/** The shutter along the platform side: down for two laps, then gone into the floor. */
function shutter(k: BackKit, kind: string, i: number): void {
  const flat = kind === 'T', h = flat ? 4.6 : 7.1; k.box(0.35, h, PITCH - 0.1, { mat: 'rust', tint: '#ffb27a', at: [-5.75, 0.1, 0], solid: false }); k.blocker(0.6, 8.2, PITCH + 0.1, { at: [-5.6, -0.6, 0] });
  k.deco(() => { k.box(0.3, 1.5, PITCH - 0.4, { ...P('#c9602a'), at: [-5.83, 2.4, 0] }); }); if (i % 2 === 0) k.own({ at: [-6, 3.15, 0], rot: -90, size: [22, 1.3], text: i % 4 ? 'NOT IN SERVICE' : 'SLEEPING CAR (DRIVER)', font: 'display', fg: '#fff3d8' });
}

export function lastTrain(k: BackKit): void {
  for (let i = 0; i < CARS; i++) k.mover(`trainB${i}`, { motion: run('B', i, 21, BLUE, true), build: () => closed(k, KIND[CARS - 1 - i], i, -1) });
  for (let i = 0; i < CARS; i++) { const kind = KIND[CARS - 1 - i]; k.mover(`home${i}`, { motion: run('A', i, 6, [HOME.v, HOME.last], true), build: () => carriage(k, kind, i) }); k.mover(`shut${i}`, { motion: shut(i), castShadow: false, build: () => shutter(k, kind, i) }); }
}

/** Past platform 1 the line ends for cats. Trains go on in the dark; whoever is still in one, on one or under one is posted upstairs. */
export const TERMINUS = { center: [-21, 3.4, -1] as V3, size: [31.4, 16.4, 10] as V3, path: [[-21.5, 5, 6], [-21.5, 12, 24], [-23, 22, 42], [-26.4, 33, 54], [-27.4, 45, 57], [-34, 47.4, 60.6], [-45.4, 41, 70]] as V3[], power: 2.2 };
export function terminus(k: BackKit): void {
  const T = TERMINUS, pts: V3[] = T.path.slice(0, 5); k.zone('cannon', T.center, T.size, { path: T.path, power: T.power });
  k.deco(() => {
    k.tube([...pts, [-37, 46.2, 63]], 2.7, { mat: 'tubeGlass', sides: 16, step: 2.2 }); for (const [p, r] of [[[-21.5, 5, 6], [70, 0, 0]], [[-21.5, 12, 24], [62, 0, 0]], [[-23, 22, 42], [50, 0, 0]], [[-26.6, 35, 54.8], [22, 0, 0]], [[-27.4, 44, 57], [0, 0, 0]], [[-37, 46.2, 63], [70, 50, 0]]] as [V3, V3][]) k.torus(2.9, 0.4, { mat: 'gloss', tint: YELLOW, at: p, rot: r, seg: 24, sides: 6 });
    block(k, -36, -7, 14.6, 18.6, 61.4, 61.9, P(RED));
  });
  k.own({ at: [-13.6, 16.6, 61.3], rot: 180, size: [12, 3], text: 'END OF THE LINE', font: 'display', fg: '#fff8e6' }); k.own({ at: [-31.8, 16.6, 61.3], rot: 180, size: [6.6, 3], text: 'BEGINNING\nOF THE STAIRS', font: 'display', fg: '#fff8e6' });
}
