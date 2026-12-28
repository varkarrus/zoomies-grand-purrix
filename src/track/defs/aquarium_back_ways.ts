// FEEDING TIME, the other ways round.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BELT, CHANNEL, CLIFF, SHELF, STAFF, TOYRAMP, onGlass } from './aquarium_halls.ts';
import { TURTLES } from './aquarium_life.ts';
import { RAMP, RIM, TUBE } from './aquarium_plan.ts';
import { TIP, LANTERNS, LIGHTS, LINE_ENDS, OVER, POST } from './aquarium_back_plan.ts';

const N = (x: number, y: number, z: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...o });
const at = (p: V3, w: number, o: Partial<RouteNode> = {}, up = 0): RouteNode => ({ p: [p[0], p[1] + up, p[2]], w, ...o });

/** Pads that belong to the ways: without them these would be walls. */
export const HOP = { lane: [78.6, 3.25, -113.6] as V3, cliff: [14.6, 17.15, -82.2] as V3, lilo: [130.6, 1.1, -101.5] as V3 };
export function hops(k: TrackKit): void {
  k.wedge(11, 5.3, 15, { mat: 'boostramp', at: [38.4, 0, SHELF.z + 1], rot: 90 }); for (const [a, b] of [[[21, -11.6], [32, SHELF.z + 7]], [[32, SHELF.z + 7], [45.4, SHELF.z + 7]], [[37, -29.5], [45.4, -35.6]]] as [[number, number], [number, number]][]) k.wall(a, b, { mat: 'slick', tint: '#ff7a66', h: b[1] < -30 ? 3 : 8, t: 0.6 }); const dz = SHELF.z + 18.6, l = Math.hypot(11, dz); k.sign({ at: [26.5 + (dz / l) * 0.45, 4.6, SHELF.z + 7 - dz / 2 - (11 / l) * 0.45], rot: 180 + (Math.atan2(-dz, 11) * 180) / Math.PI, size: [10, 2.2], text: '<<  TOP SHELF', fg: '#fff0d2' }); /* cheeks: whoever comes round too fast is led to the window, or else to the door, and not to the wall between them; the low one grows out of the side of the ramp, so that nobody runs into its end */ k.bouncePad(HOP.lane, { r: 3, power: 34 }); k.bouncePad(HOP.cliff, { r: 3, power: 42 }); k.bouncePad(HOP.lilo, { r: 4.8, power: 36 });
  // these two stand higher than a step: a thick sloping rim that throws as well, so that nobody who comes in low has to haul himself up first. On the cliff only where one arrives, and never out through its sides
  const rim = (power: number) => ({ mat: 'bounceRim', surf: { type: 'bounce' as const, power, foot: 'cloth' as const } }); k.cyl(7, 1.4, { ...rim(37), at: [HOP.lilo[0], HOP.lilo[1] - 1.05, HOP.lilo[2]], r2: 4.8, sides: 28 });
  const apron = (a: number, out: boolean): V3 => { const r = out ? Math.min(4.5, 4.1 / Math.abs(Math.sin(a) || 1e-3)) : 2.95, c = Math.cos(a), s = Math.sin(a); return [HOP.cliff[0] + r * (0.514 * c + 0.857 * s), HOP.cliff[1] + 0.35 - (r - 3) * 0.57, HOP.cliff[2] + r * (0.514 * s - 0.857 * c)]; };
  for (let i = -4; i < 4; i++) { const a = (i * Math.PI) / 9, b = a + Math.PI / 9; k.quad(apron(b, true), apron(a, true), apron(a, false), apron(b, false), rim(43)); }
  k.road([{ p: [118, 0.05, -101.6], w: 8.4, bank: 0 }, { p: [118, 2.76, -110.9], w: 8.4, bank: 1.9 }], { mat: 'plank', thick: 2.6 }); // out of the corner of the pool and onto the lane, for whoever misses the air bed
  k.road(([[120.5, -53, 4.6], [128, -60.5, 4.8], [133.6, -72, 4.8], [134.2, -84, 4.8], [131.5, -96.5, 4.6]] as V3[]).map(([x, z, w]) => ({ p: [x, 0.23, z], w })), { mat: 'shallow', thick: 0.3 }); // the sandbar under the turtles is longer today: a leap that falls short costs wet paws, not a rescue
}

export function ways(k: TrackKit, tube: Road): void {
  // 1. in through the window of the shop: the mezzanine, the bestsellers' table, down its ramp
  const lip = TOYRAMP.lip; k.alt('shelves', { from: 0.002, to: 'pier', weight: 0.4, skill: 0.3 }, [N(3.4, 0.1, -8.6, 5), N(12, 0, -16.2, 4.5, { slow: 0.9 }), N(22, 0, -20.6, 4, { slow: 0.9 }), N(31, 0.2, -23.4, 4), N(38, 2.7, -24, 3.6), N(45, 5.2, -24.6, 3), N(53, SHELF.y, SHELF.z + 0.4, 2.8), N(62, SHELF.y, SHELF.z + 0.2, 3), N(72, SHELF.y, SHELF.z, 3), N(81, 3.5, -26.6, 3), N(90, 3.5, -28.4, 2.6), N(lip[0] + 1, lip[1] - 0.4, lip[2] - 0.4, 2.8), N(102, 0, -32.4, 3), N(109, 0.3, -36.4, 3.6), N(116, 1.1, -41.6, 4)]);
  // 2. across the pool: two turtles and something that floats
  const [T0, T1] = TURTLES; k.alt('turtles', { from: 'door', to: 'lane', weight: 0.4, skill: 0.4 }, [N(110, 0.3, -46.4, 3), N(116, 0.6, -49, 3), N(119.8, 0.6, -51.4, 3, { jump: 'hold' }), N(T1[0] + 0.4, 1, T1[2] - 1.4, 3.4), N(T1[0] + 0.8, 0.8, T1[2] - 5, 3.4, { jump: 'tap' }), N(T0[0], 1, T0[2] + 2, 3.4), N(T0[0] - 0.6, 0.8, T0[2] - 4.6, 3.4, { jump: 'tap' }), at(HOP.lilo, 2.8, { air: true }, 0.4), N(104, 3, -117, 5), N(92, 3.2, -118, 6)]);
  // 3. up the penguins' cliff, onto the whale's nose, along its back, and out along the fairy lights
  k.alt('backbone', { from: 'lane', to: 'corner', weight: 0.45, skill: 0.45 }, [N(86, 3.2, -115.6, 4), at(HOP.lane, 2.4, { air: true }, 0.4), at(TIP[1], 2.4, {}, 0), ...[...CLIFF].reverse().slice(1, 4).map((q) => at(q.p, 2.4)), at(HOP.cliff, 2.2, { air: true }, 0.4), N(0, 32.4, -50.5, 2.4), N(0, 34.6, -42, 2.6), N(0, 35.7, -33, 3), N(0, 35.3, -26, 2.2), N(0, 35.2, -6, 2.2), N(0.3, 35.2, 6, 2), N(0.5, 35.2, 10.6, 2, { jump: 'tap' }), ...LIGHTS.slice(0, -1).map((p) => at(p, 1, { rail: true })), at(LIGHTS[LIGHTS.length - 1], 1.4, { air: true }), N(47, RIM, 101, 4), N(58, RIM, 108.6, 5)]);
  // 4. for whoever fell: the staff door, the moving walkway, and up the scratching post
  const P = POST; k.alt('floor', { from: 'lane', to: 'deck', weight: 0.12 }, [N(77, 3.3, -118, 3), N(71.6, 3.4, -114, 3, { slow: 0.8 }), N(65.4, 3.4, -109.6, 2.6, { slow: 0.75 }), N(58.6, 3.2, -106.2, 2.2, { slow: 0.75 }), N(49, 2.5, -104.6, 2.4), ...[...STAFF].reverse().slice(3).map((q) => at(q.p, q.w - 0.8)), N(-7, 0, -92.4, 5), N(-15.6, 0, -86.4, 5, { slow: 0.85 }), N(-21, 0, -77.4, 4.6, { slow: 0.85 }), N(BELT.x, 0.1, -67, 4), N(BELT.x, 0.14, -50, 3.4), N(BELT.x, 0.14, -20, 3.4), N(BELT.x, 0.14, 10, 3.6), N(P.x, 0, 30, 4.6), N(P.x, 0, 52, 4.4), N(P.x, 0.5, P.z - 0.6, 3.6, { climb: true }), N(P.x + 0.8, RIM, P.z + 3, 4, { slow: 0.7 }), N(P.x + 5.6, RIM, 76.4, 3.4, { slow: 0.7 }), N(-7.4, RIM, 84.4, 3.4), N(4, RIM, 94, 4), N(15, RIM, 101, 5)]);
  // 5. the feeding line
  const L = LINE_ENDS; k.alt('bucket', { from: 'balcony', to: 'landed', weight: 0.45, skill: 0.3 }, [N(0, RIM, 80, 4), N(-1.2, RIM, 92, 3.6), N(-1.6, RIM, 102, 3), N(L.from[0], RIM + 2.4, L.from[2], 3, { air: true }), N((L.from[0] + L.to[0]) / 2, 36.6, (L.from[2] + L.to[2]) / 2, 3, { air: true }), N(L.to[0], 37, L.to[2], 3, { air: true }), N(L.to[0] + L.out[0] * 27, RIM, L.to[2] + L.out[2] * 27, 5)]);
  // 6. from lantern to lantern, down the middle of the jellyfish hall
  k.alt('lanterns', { from: 'landed', to: 'glass', weight: 0.4, skill: 0.4 }, [N(72, RIM, 233, 4.6), N(68, RIM, 240, 3.4), N(63.4, RIM, 245.2, 2.6, { air: true }), ...LANTERNS.map((q) => at(q.at, 4, { air: true })), N(-40.6, TUBE, 249.4, 4.4), N(-45, TUBE, 243, 5)]);
  // 7. over the ceiling of the tunnel
  const glass = (s: number, a: number): RouteNode => { const f = tube.at(s), g = onGlass(a), Q = (x: number, y: number): V3 => [f.pos.x + f.right.x * x, f.pos.y + y, f.pos.z + f.right.z * x], u = Q(...g.up); return { p: Q(...g.at), w: 3, up: [u[0] - f.pos.x, u[1] - f.pos.y, u[2] - f.pos.z] }; };
  k.alt('glass', { from: 'glass', to: 'jaws', weight: 0.5, skill: 0.35 }, [N(tube.at(171).pos.x + 3, TUBE, tube.at(171).pos.z, 4), ...([[160, 194], [150, 172], [139, 146], [129, 108], [119, 72], [109, 40], [98, 16], [84, 12], [70, 12], [56, 12], [42, 8], [31, -6], [21, -26]] as [number, number][]).map(([s, a]) => glass(s, a)), N(tube.at(10).pos.x - 3.5, TUBE, tube.at(10).pos.z, 3.5)]);
  // 8. last lap: up his arm, over the crown, down the other one
  k.alt('head', { from: 'balcony', to: 'ledge', weight: 0.6, skill: 0.3, when: 'final', settle: 9 }, [N(0.6, RIM, 80, 4), N(2.6, RIM, 92, 4), ...OVER.map((p) => at(p, 2.4)), N(70.4, RIM, 171.6, 5), N(RAMP.x, RIM + 0.9, CHANNEL.z0 - 1.2, 5, { jump: 'hold' }), N(RAMP.x - 1, RIM, 232, 6)]); // it comes down from him fast, so it leaps far
}
