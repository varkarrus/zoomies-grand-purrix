// Everything on VANISHING POINT to run over, pick up, knock over and be watched by, and the flight before the race.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { lift, PAD } from './purrspective_parts.ts';
import { spotAt } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { paper } from './purrspective_plan.ts';
import { back, quarter } from './purrspective_back_plan.ts';
import type { Back } from './purrspective_back_plan.ts';

export function play(k: TrackKit, B: Back): void {
  const L = B.L, home = back(L.start.spots), span = back(B.span), ring = back(lift(L.ribbon, 0.5)), under = B.ring;
  // all of these work in the road's own frame: on walls and ceilings, too
  const on = (S: Spot[], at: number, right: number, fn: () => void) => k.group(spotAt(S, at, right), fn), boost = (S: Spot[], at: number, right = 0, w = 5) => on(S, at, right, () => k.boostPad([0, 0.2, 0], 0, { w, l: 5, ...PAD }));
  const boxes = (S: Spot[], at: number, count = 5, right = 0) => on(S, at, right, () => k.items([0, 0, 0], 0, { count, gap: 2.7 }));
  const bits = (S: Spot[], at: number, right: number, n: number, gap = 3.4, h = 0.8) => { for (let i = 0; i < n; i++) on(S, at + i * gap, right, () => k.kibble([[0, 0, 0], [0, 0, 0.1]], 1, h)); }, arc = (P: V3[], n: number) => k.kibble(P, n, 0);
  /** Distance along the way home of the spot this far along the paper. */
  const at = (t: number): number => home.reduce((p, q) => (Math.abs(q.flat![1] - t) < Math.abs(p.flat![1] - t) ? q : p)).s;

  boost(span, 44); boost(B.ledge, 30); boost(B.dive, 44); boost(back(L.quay), 30); boost(home, at(300)); boost(home, at(150)); boost(home, at(96)); boost(B.roof, 56); boost(under, 74, 2); boost(back(L.high.spots), 40, 0, 4); boost(back(L.lower), 8, 0, 4);
  boxes(span, 66); boxes(back(L.quay), 10); boxes(home, at(268)); boxes(home, at(70)); boxes(B.roof, 34, 4); boxes(back(L.pool), 5, 4);

  bits(B.stair, 14, 0, 6, 6); arc([[-9, 3, -49], [-6, 11, -56], [-2, 16.5, -66], [2.6, 20, -76]], 4); bits(ring, 60, -4, 6, 5); bits(B.dive, 14, -3, 5, 4); bits(back(L.fall), 4, 0, 4); bits(back(L.flights[2]), 12, 3.5, 4);
  arc([[-67.4, -20, -41.6], [-62, -10, -36], [-56.4, 2, -30.4], [-51.6, 12, -25.6]], 5); arc(L.rail.slice(4, 16).map((p): V3 => [p[0], p[1] + 1.1, p[2]]), 5); arc(L.rail.slice(-9, -2).map((p): V3 => [p[0], p[1] + 1.1, p[2]]), 4);
  // what lies on the page waits behind the paper and comes through it when the road is drawn in. Kibble cannot wait, so there is none
  k.mover('contents', { motion: (_t, p, _q, c) => { p.set(-9 * (1 - quarter(c.finalT)), 0, 0); }, build: () => { boxes(B.page, 24, 4); } });
  bits(back(L.high.spots), 30, 0, 5, 5); bits(B.plate, 3, 0, 4, 3.6); bits(back(L.lower), 6, 0, 4, 4); arc([[-1.5, 1.1, 22], [-1.5, 1.1, 10]], 4);

  // things that fall over, along the edges where nobody runs who is quick
  k.knockKind('inkwell', { radius: 0.55, height: 1.3, sound: 'ceramic', build: () => { k.lathe([[0, 0], [0.55, 0], [0.6, 0.5], [0.42, 0.8], [0.26, 0.9], [0.34, 1.1], [0, 1.1]], { mat: 'milkW', sides: 12 }); k.cyl(0.22, 0.12, { mat: 'graphite', at: [0, 1.08, 0], sides: 10 }); } });
  k.knockKind('paper ball', { radius: 0.6, height: 1.1, sound: 'paper', build: () => k.add(G.sphere(0.58, { seg: 7 }), { mat: 'chalk', at: [0, 0.56, 0] }) });
  k.knockKind('stub', { radius: 0.42, height: 1.6, sound: 'wood', build: () => { k.cyl(0.34, 1.1, { mat: 'pencil', sides: 6 }); k.cone(0.34, 0.5, { mat: 'milkW', at: [0, 1.1, 0], sides: 6 }); k.cyl(0.36, 0.22, { mat: 'gum', sides: 10 }); } });
  const kinds = ['inkwell', 'paper ball', 'stub'] as const; let n = 0; const knock = (p: V3) => k.knock(kinds[n++ % 3], p, { color: '#dce8ff' });
  for (const z of [74, 71, 68, 26, 23, 20]) for (const q of [-1, 1]) knock([q * 8, 0.2, z]); for (const [x, z] of [[-14, -40], [-15.4, -43], [-13, -46], [12.4, -30], [12.8, -34]] as const) knock([x, 0, z]);
  for (let i = 0; i < 6; i++) knock([-57.5 - i * 1.7, -25, -28.5 - (i % 2) * 1.2]); for (const s of [6, 8.5, 28.5, 31, 44, 46.5]) for (const q of [-1, 1]) knock(spotAt(L.quay, s, q * 5.6).at);
  for (const s of [6, 9, 28, 31]) knock(spotAt(B.strand, s, 5.6).at); for (const s of [4, 7, 26]) knock(spotAt(L.hub, s, 5.6).at); for (let i = 0; i < 5; i++) { const a = 3.6 + i * 0.35; knock([L.T[0] + Math.sin(a) * 17.4, L.T[1] + 0.05, L.T[2] + Math.cos(a) * 17.4]); }

  // an audience, wherever a cat can sit upright. It looks at those who are coming
  const see: [number, number, number, number][] = [[17.5, 5.05, 39, 330], [15.4, 5.05, 44, 330], [20.6, 0, 10, 300], [21, 0, 0, 290], [12.2, 0.45, -24, 330], [12.4, 0.45, -38, 340], [-13.6, 0.45, -34, 30], [-21, 0, 34, 40], [-20.4, 0, 60, 40], [-23.6, -9.4, -22, 250], [-29, 7.4, -45, 290], [-78, -25, -27, 210], [-56, -25, -27, 160], [L.C.x - 3.4, L.isle[1] + 1.55, L.C.z + 7.6, 330], [L.C.x + 8.6, L.isle[1] + 1.4, L.C.z - 1.6, 60], [-74, 32, -206, 20], [-34, 32, -206, 340], [-13, 36, -219, 30]];
  for (const [x, y, z, yaw] of see) k.spectator([x, y, z], yaw); for (const [x, t, h] of [[54, 198.5, 2.6], [37, 170.5, 2.4], [26.5, 206.5, 2.6]] as const) k.spectator(paper.on(x, t, h), 180);

  k.flyover(
    { from: [-70, 34, -40], to: [-46, 8, 14], lookFrom: [-10, 16, -76], lookTo: [6, 12, -80], dur: 3.6 },
    { from: [-150, 44, -150], to: [-128, 24, -164], lookFrom: [-60, 8, -204], lookTo: [-80, -14, -196], dur: 3.6 },
    { from: [-15, 8, 16], to: [-7, 11, 62], lookFrom: [18, 32, 150], lookTo: [6, 17, 150], dur: 3.4 },
    { from: [-9, 9, 34], to: [-3, 4.4, 13], lookFrom: [0, 6, -30], lookTo: [4, 8, -70], dur: 3.6 },
  );
}
