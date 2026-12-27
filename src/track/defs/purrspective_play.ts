// Everything on PURRSPECTIVE to run over, pick up, knock over and be watched by; the only sign; and the flight before the race.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { dome } from './purrspective_house.ts';
import { lift, PAD, PASTELS } from './purrspective_parts.ts';
import type { Pastel } from './purrspective_parts.ts';
import { spotAt, stance, under } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { paper } from './purrspective_plan.ts';
import type { Plan } from './purrspective_plan.ts';

export function play(k: TrackKit, L: Plan): void {
  const ribbon = lift(L.ribbon, 0.5), ring = under(ribbon, 1), roof = under(L.bridge, 1);
  // all of these work in the road's own frame: on walls and ceilings, too
  const on = (S: Spot[], at: number, right: number, fn: () => void) => k.group(spotAt(S, at, right), fn), boost = (S: Spot[], at: number, right = 0, w = 5) => on(S, at, right, () => k.boostPad([0, 0.2, 0], 0, { w, l: 5, ...PAD }));
  const boxes = (S: Spot[], at: number, count = 5, right = 0) => on(S, at, right, () => k.items([0, 0, 0], 0, { count, gap: 2.7 })), bits = (S: Spot[], at: number, right: number, n: number, gap = 3.4, h = 0.8) => { for (let i = 0; i < n; i++) on(S, at + i * gap, right, () => k.kibble([[0, 0, 0], [0, 0, 0.1]], 1, h)); };
  const main = L.start.spots, stairs = L.flights;

  boost(main, 233); boost(main, 286); boost(stairs[3], 38); k.group({ at: paper.on(2.3, 199, 3.5), rot: paper.rot(199, 20) }, () => k.boostPad([0, 0, 0], 0, { w: 4.4, l: 7.5, power: 2, ...PAD })); // a long one: the road has two on this stretch
  boost(L.sw, 22, 0, 4); boost(L.belly, 24); boost(ring, 72, 2); boost(roof, 8); boost(roof, 56); boost(L.bridge, 32); // few on the ring: it is a tight one
  { const a = L.onPlanet(80), b = L.onPlanet(84); k.group({ at: a.p, rot: stance(a.up!, [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]]) }, () => k.boostPad([0, 0, 0], 0, { w: 3.4, l: 3.4, ...PAD })); } // the smallest planet has a boost pad, too

  boxes(main, 262); on(L.gate, 9, 0, () => k.items([0, 0, 0], 0, { count: 5, gap: 2.6 })); boxes(L.pool, 5); boxes(L.hub, 26); boxes(L.finish.spots, 38, 6); boxes(L.high.spots, 62, 3); boxes(roof, 34, 4);

  // kibble shows the way to whatever is not on the way
  const arc = (P: V3[], n: number) => k.kibble(P, n, 0);
  bits(main, 22, 0, 5); bits(main, 183, -2.6, 4); // a breakfast for everybody
  arc([[4.4, 1, 60], [7.6, 1, 69.4], [10.4, 1, 79]], 3); arc([[12.8, 9.5, 98], [12.6, 14.2, 108], [11.6, 21.5, 117.4]], 3); // beside the start straight, off the pad and up
  arc([paper.on(1, 176, 1.4), paper.on(1.8, 184, 6), paper.on(2.4, 193, 5.2)], 3); bits(L.high.spots, 84, 0, 4);
  arc([[-42.6, 15.6, -7.8], [-51.5, 11.6, -14.4], [-59, 3.6, -21.5], [-63.8, -7, -28.8], [-66.4, -18.4, -35.6]], 5); // through the trapdoor and down
  arc([[-87.4, -22.3, -46.8], [-90.9, -22, -41.8], [-93.3, -24.4, -36]], 3); arc([[-94, -26, -32.4], [-94.3, -25.6, -29.6]], 2); arc([[-94.1, -22.8, -25], [-92.4, -22.2, -17.6], [-88.9, -23.6, -10]], 3); // hop, over the top, leap
  for (const z of [-114.6, -168.2]) arc([[-44, L.T[1] + 1.1, z], [-44, L.T[1] + 2, z - 2.3], [-44, L.T[1] + 1.1, z - 4.6]], 3); // hop, unless the ring has just brought the bridge around
  arc([[-14, L.T[1] + 0.9, L.T[2]], [1, L.T[1] + 0.9, L.T[2]]], 4); for (const c of L.coils) arc(c.slice(5, -4).map((p): V3 => [p[0], p[1] + 1.1, p[2]]), 4);
  bits(L.lane, 4, 0, 4, 4.6); arc(L.lob.slice(0, 5), 5); bits(L.lower, 6, 1.4, 3, 4); bits(ring, 38, 2.6, 5, 4); bits(roof, 66, 1.6, 4, 4); bits(ribbon, 40, -4.5, 6, 5); for (let i = 0; i < 6; i++) bits(ribbon, 78 + i * 7, -3.4 + i * 1.6, 1); bits(stairs[2], 14, -3.5, 4); arc([[8.6, 15, -76], [6, 11, -66], [3, 4.6, -57], [1, 1, -49]], 5);

  // things that fall over: urns, little domes with ears, paper lamps
  const tints: Pastel[] = ['peach', 'mint', 'lilac', 'skyb', 'rose'];
  k.knockKind('urn', { radius: 0.55, height: 1.5, sound: 'ceramic', build: () => { k.lathe([[0, 0], [0.34, 0], [0.4, 0.12], [0.24, 0.24], [0.56, 0.78], [0.5, 1.12], [0.27, 1.3], [0.38, 1.5], [0.28, 1.5], [0.18, 1.3], [0, 1.25]], { mat: 'milkW', sides: 13 }); k.torus(0.55, 0.05, { mat: 'coral', at: [0, 0.8, 0], sides: 5, seg: 13 }); } });
  for (const c of ['mint', 'lilac'] as const) k.knockKind(`cat ${c}`, { radius: 0.6, height: 1.3, sound: 'wood', build: () => { k.cyl(0.55, 0.62, { mat: `${c}W`, sides: 16 }); dome(k, [0, 0.62, 0], 0.55, c); } });
  k.knockKind('lamp', { radius: 0.5, height: 1.5, sound: 'paper', build: () => { k.cyl(0.42, 0.16, { mat: 'roseW', sides: 12 }); k.ball(0.55, { mat: 'milk', at: [0, 0.78, 0], seg: 14, squash: 1.05 }); k.cyl(0.3, 0.14, { mat: 'roseW', at: [0, 1.32, 0], sides: 12 }); } });
  const kinds = ['urn', 'cat mint', 'lamp', 'cat lilac'] as const; let n = 0; const knock = (p: V3) => k.knock(kinds[n % 4], p, { color: PASTELS[tints[n++ % 5]] });
  for (const z of [20, 23, 26, 52, 55, 58, 84, 87]) { knock([-8, 0.2, z]); if (z < 60) knock([8, 0.2, z]); } // both edges of the start straight
  for (let i = 0; i < 6; i++) knock([-57.5 - i * 1.7, -25, -26.5 - (i % 2) * 1.2]); for (const x of [-75.5, -77.5]) for (const z of [-30, -33]) knock([x, -25, z]); // on the landing court
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3, r = 17.6; if (Math.abs(Math.sin(a) * r) > 6) knock([L.T[0] + Math.sin(a) * r, L.T[1] + 0.05, L.T[2] + Math.cos(a) * r]); }
  for (const s of [6, 8.5, 28.5, 31]) for (const q of [-1, 1]) knock(spotAt(L.quay, s, q * 5.4).at); for (const s of [4, 7, 30]) knock(spotAt(L.hub, s, 5.6).at); for (const z of [-34, -37, -40]) knock([-8, 0.2, z]);
  for (const z of [-61, -58, -55, -22, -19]) knock([8, 0.2, z]); for (const z of [-22, -19]) knock([-8, 0.2, z]); for (const s of [44, 46.5]) for (const q of [-1, 1]) knock(spotAt(L.quay, s, q * 5.4).at); for (const q of [-1, 1]) knock(spotAt(L.hub, 10, q * 5.6).at);

  // an audience, wherever a cat can sit upright
  const see: [number, number, number, number][] = [[17.5, 5.05, 39, 270], [15.4, 5.05, 44, 250], [-15.6, 4.55, 60.5, 90], [-18, 4.55, 54, 100], [11.2, 0.45, -20, 270], [11.2, 0.45, -33, 280], [-11.2, 0.45, -24, 90], [-20.5, 0.45, -38, 90], [-23.6, -9.4, -22, 270], [-23.6, -9.4, -30, 260], [-23.6, -9.4, -12, 280], [-29, 7.4, -45, 250], [-55.8, -25, -41, 270], [-78, -25, -27, 130], [L.C.x - 3.4, L.isle[1] + 1.55, L.C.z + 7.6, 330], [L.C.x + 8.6, L.isle[1] + 1.4, L.C.z - 1.6, 60], [-73, 6, -205, 45], [-13, 36, -219, 30], [3.3, 1.35, -153.4, 262]];
  for (const [x, y, z, yaw] of see) k.spectator([x, y, z], yaw);
  for (const [x, t, h] of [[54, 198.5, 2.6], [-17, 190.5, 2.4], [37, 170.5, 2.4], [26.5, 206.5, 2.6], [-15.5, 169.5, 2.6]] as const) k.spectator(paper.on(x, t, h), 180); // on the walls of the houses on the wall, which are floors, if you happen to be a real cat

  // the only words here
  k.group({ at: [-12.4, 0, 84], rot: 186 }, () => {
    k.cyl(0.14, 3, { mat: 'milkW', sides: 10 }); k.box(3.4, 3.4, 0.24, { mat: 'milkW', at: [0, 2.6, 0] }); const fg = '#f2705c', z = 0.14; k.sign({ at: [0, 4.3, z], size: [1.7, 1.1], fg, text: 'UP', font: 'display' });
    for (const [x, y, r] of [[0, 1.25, 0], [0, -1.25, 180], [1.25, 0, 270], [-1.25, 0, 90]] as const) k.sign({ at: [x, 4.3 + y, z], rot: [0, 0, r], size: [0.72, 0.72], fg, icon: 'arrowU' });
  });

  k.flyover(
    { from: [118, 52, -238], to: [92, 46, -222], lookFrom: [66, 26, -164], lookTo: [44, 26, -134], dur: 3.6 },
    { from: [-104, -16, -118], to: [-88, 4, -96], lookFrom: [-44, -14, -196], lookTo: [-62, -30, -52], dur: 3.8 },
    { from: [-16, 9, 52], to: [2, 25, 80], lookFrom: [16, 24, 150], lookTo: [20, 36, 152], dur: 3.4 },
    { from: [15.6, 17.6, -110], to: [0, 5.5, -30], lookFrom: [0, 10, 0], lookTo: [0, 13, 60], dur: 3.8 }, // the way the cats come home: through the flap
  );
}
