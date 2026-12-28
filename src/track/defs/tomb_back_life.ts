// CURSE YOU LATER: she is awake. The great paw that pats at whoever leaves, her stare, and the notices.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, paint } from './tomb_look.ts';
import * as B from './tomb_back_plan.ts';
import * as P from './tomb_plan.ts';

const { F, EAST, TOP } = P, S = '#ffd896', INK = '#7a2a1c';

/** The top of a box, or its four sides, for paws only. No underside: that scooped up whoever the box came down on, and he was carried off inside it. */
const shell = (w: number, h: number, d: number, top: boolean): G.Shape => { const s = G.box(w, h, d), i = s.i; s.i = []; for (let t = 0; t < i.length; t += 3) { const y = s.n[i[t] * 3 + 1]; if (top ? y > 0.5 : Math.abs(y) < 0.5) s.i.push(i[t], i[t + 1], i[t + 2]); } return s; };
/** One of the paws between which the road comes out. She does not want to hurt anybody. She wants to see what happens. */
export function paw(k: TrackKit): void {
  const [x, , z] = B.PAW.at, joint: V3 = [-18.5, 7, P.DOOR - 2], L = Math.hypot(x - joint[0], z - joint[2]), low = B.PAW.r - joint[1] - 0.2, yaw = Math.atan2(x - joint[0], z - joint[2]), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), q1 = new Quaternion();
  k.mover('paw', {
    motion: (t, p, q) => { p.set(...joint); q.setFromAxisAngle(Y, yaw).multiply(q1.setFromAxisAngle(X, -0.52 * B.pat(t).up)); }, hazard: { kind: 'squash', radius: B.PAW.r + 0.3, offset: [0, low, L], when: (t) => B.pat(t).hit },
    build: () => {
      k.box(8, 6.6, L - 3, { ...paint(S, [0, low - 4, (L - 3) / 2]), round: 2.6, only: 'visual' }); k.box(10, 7.6, 10.4, { ...paint(S, [0, low - 4.2, L]), round: 3.2, only: 'visual' });
      for (const top of [true, false]) { const o = { mat: '', only: 'collision', surf: top ? 'road' : 'slick' /* nobody hangs on to it and is carried off */ } as const; k.add(shell(8, 6.6, L - 3, top), { ...o, at: [0, low - 4, (L - 3) / 2] }); k.add(shell(10, 7.6, 10.4, top), { ...o, at: [0, low - 4.2, L] }); }
      k.deco(() => { k.ball(1, { ...paint(S, [0, 0.4, 0]), scale: [6, 6, 7], seg: 18 }); for (const q of [-1.8, 1.8]) k.tube([[q, low - 3, L + 5.3], [q, low, L + 5.35], [q, low + 2.9, L + 3.8]], 0.24, { ...paint('#a8744a', [0, 0, 0]), sides: 5 }); for (const q of [-3.4, 0, 3.4]) k.cone(0.55, 1.9, { mat: 'edge', at: [q, low - 3, L + 5], rot: [100, 0, 0], sides: 6 }); });
    },
  });
  k.mover('pawShade', { solid: false, avoid: 6.4, build: () => { k.cyl(B.PAW.r + 0.4, 0.03, { mat: 'shade', at: [0, 0, 0], sides: 26 }); }, motion: (t, p, q) => { const u = t % B.PAW.every; p.set(x, u > 0.95 && u < 2 ? -3 : 0.12, z); q.identity(); } });
  k.zone('trigger', [0, 5, 66], [18, 12, 6], { name: 'sfx:giantStep' });
}

/** Two green beams wander over the desert, and always back to the road. */
export function stare(k: TrackKit): void {
  const Z = new Vector3(0, 0, 1), d = new Vector3(), aim = new Vector3();
  for (const s of [-1, 1]) k.mover(`stare${s}`, { solid: false, castShadow: false, build: () => { k.tube([[0, 0, 0], [0, 0, 175]], (u) => 1.6 + 7 * u, { mat: 'stare', sides: 10, straight: true, step: 175 }); }, motion: (t, p, q) => { const w = t * 0.37; p.set(s * 5.3, 28.5, 68.5); aim.set(-60 + 42 * Math.cos(w) + s * 5, 0, -26 + 56 * Math.sin(w)); q.setFromUnitVectors(Z, d.subVectors(aim, p).normalize()); } });
}

function notice(k: TrackKit, at: V3, rot: number, w: number, h: number, text: string, post = 3): void {
  k.group({ at, rot }, () => { k.deco(() => { if (post) for (const s of [-1, 1]) k.box(0.4, h + post + 0.4, 0.4, { mat: 'wood', at: [s * w * 0.4, 0, -0.3] }); k.box(w, h, 0.3, paint(CREAM, [0, post, 0])); }); k.sign({ at: [0, post + h / 2, 0.2], size: [w - 0.6, h - 0.5], text, fg: INK, font: 'serif' }); });
}
/** The gate at the top of the steps. */
export function gate(k: TrackKit): void {
  k.deco(() => { k.box(23.4, 0.5, 0.5, { mat: 'gold', at: [EAST, TOP + 11, 168.8] }); for (const s of [-1, 1]) k.cyl(0.35, 11.2, { mat: 'gold', at: [EAST + s * 11.3, TOP, 168.8], sides: 8 }); k.box(13, 3.2, 0.3, paint(CREAM, [EAST, TOP + 11.4, 168.8])); });
  k.sign({ at: [EAST, TOP + 13, 168.6], rot: 180, size: [12.4, 2.7], text: 'SUN CLOSED TODAY', fg: INK, font: 'serif' });
}
export function notices(k: TrackKit): void {
  notice(k, [16.5, -0.6, -8], -28, 10.5, 6, 'LOST: ONE GOLDEN MOUSE.\nSQUEAKS.\nREWARD: YOU KEEP\nYOUR NINE LIVES', 5); // the one thing we took
  notice(k, [-46, F + 16.8, P.TREASURY[1] - 0.6], 180, 20, 5, 'PUT IT BACK\nAND NOBODY GETS PATTED', 0);
  notice(k, [12.1, F + 13.5, 236], -90, 12, 4.2, 'SAND HAS\nRIGHT OF WAY', 0);
}
