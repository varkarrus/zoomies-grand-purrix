// CURSE YOU LATER: the lines through it, and everything that lies on them.
import { Euler, Matrix4, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BEAM, CUT } from './tomb_halls.ts';
import { DECK, LANDINGS, across, pierPts } from './tomb_outside.ts';
import * as B from './tomb_back_plan.ts';
import * as P from './tomb_plan.ts';

const { F, EAST, TOP, STAIR } = P, DISC = '#1fc98f', RIM = '#e8ffd8';
export interface Roads { slide: Road; strips: Road[]; hall: Road; chamber: Road; crown: Road; flap: Road; tre: Road; spill: Road; loft: Road; well: Road; shaft: Road; dunes: Road }

const n = (x: number, y: number, z: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...o });
const back = (road: Road, every: number, o: Partial<RouteNode> = {}): RouteNode[] => road.nodes(every, o).reverse();
/** Names the node nearest to a place, so that the other ways can refer to it. */
const tag = (nodes: RouteNode[], name: string, x: number, y: number, z: number): void => { let b = 1e9, q = nodes[0]; for (const o of nodes) { const d = Math.hypot(o.p[0] - x, o.p[1] - y, o.p[2] - z); if (d < b && !o.tag) { b = d; q = o; } } q.tag = name; };
/** Distance along a road of the point nearest to a place. */
const where = (road: Road, x: number, y: number, z: number): number => { let b = 1e9, s = 0; for (const f of road.frames) { const d = Math.hypot(f.pos.x - x, f.pos.y - y, f.pos.z - z); if (d < b) { b = d; s = f.s; } } return s; };

/** Sun discs: boost pads that lie on a road whichever way it is turned. `dir` = -1 against the way the road was laid. */
function pad(k: TrackKit, road: Road, s: number, dir: 1 | -1, o: { w?: number; l?: number; lift?: number; side?: number } = {}): void {
  const f = road.at(s), z = f.tan.clone().multiplyScalar(dir).normalize(), x = new Vector3().crossVectors(f.up, z).normalize(), y = new Vector3().crossVectors(z, x), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z), 'YXZ'), g = 180 / Math.PI;
  const p = f.pos.clone().addScaledVector(y, o.lift ?? 0.06).addScaledVector(x, o.side ?? 0); k.boostPad([p.x, p.y, p.z], [e.x * g, e.y * g, e.z * g], { w: o.w ?? 5, l: o.l ?? 7, color: DISC, color2: RIM });
}
function row(k: TrackKit, road: Road, s: number, count: number, gap: number, lift?: number): void { const f = road.at(s); k.items([f.pos.x, f.pos.y, f.pos.z], (Math.atan2(-f.tan.x, -f.tan.z) * 180) / Math.PI, { count, gap, lift }); }

export function ways(k: TrackKit, r: Roads): void {
  const main: RouteNode[] = [n(0, 0, 0, 8.5), ...back(r.dunes, 12), ...[0.85, 0.6, 0.35, 0.12].map((t) => n(EAST, TOP * (1 - t), P.mix(STAIR[0], STAIR[1], t), 8)), n(EAST, TOP, STAIR[0] + 1, 8), ...back(r.shaft, 5), ...back(r.well, 6).slice(1), ...back(r.tre, 8).slice(1), ...back(r.chamber, 10).slice(1), ...back(r.hall, 9).slice(1), n(-2, F, 290, 7.5), n(-2, F, 268, 7.5), n(-2, F, 246, 7.5), ...back(r.slide, 10, { w: 7.5 }).map((q) => { const s = where(r.slide, ...q.p), f = r.slide.at(s), d = 1.3 * P.smooth((158 - s) / 30) + P.smooth((26 - s) / 16); return { ...q, p: [q.p[0] + f.right.x * d, q.p[1] + f.right.y * d, q.p[2] + f.right.z * d] as V3, w: q.p[2] < 104 ? 5.4 : 6.4 }; }) /* yarn keeps to the east side */, n(-2.6, 0, 76, 5), n(-1.6, 0, 63, 5.2), n(1.8, 0, 46, 6.4), n(0, 0, 24, 8.5)];
  for (const [name, x, y, z] of [['pier', -10, 0, -62], ['bend', -84, 2.5, 45], ['shore', -75, 0.8, 66], ['steps', EAST, 6, 104], ['sky', EAST, TOP, 176], ['wall', EAST, F, 215], ['sill', EAST, F + 4, 303], ['door', EAST, F + 0.5, 416], ['behind', EAST, F, 440], ['goddess', 0, F, 466], ['front', 0, F, 442], ['blades', -2, F, 268], ['arch', -1.6, F, 306], ['pillars', -4, F, 379], ['foot', -2, F, 238], ['sand', -0.6, -44.3, 219], ['trough', -31.2, -26, 165], ['side', -31, -23, 156], ['out', 0, -0.3, 90]] as const) tag(main, name, x, y, z);
  k.main(main);

  // 1. the boat of the sun, from the other end
  const on = (t: number, y: number, w: number, o: Partial<RouteNode> = {}): RouteNode => { const q = across(t); return n(q[0], y, q[2], w, o); };
  k.alt('barque', { from: 'pier', to: 'shore', weight: 0.4, skill: 0.3 }, [...k.curve(pierPts()).nodes(9, { w: 3 }).reverse().slice(1, -2), on(94, 1.1, 3), on(86, 1.1, 3, { jump: 'hold' }), on(68, DECK, 3), on(54, DECK, 3), on(36, DECK, 3), on(31.5, DECK, 3, { jump: 'hold' }), on(12, 1.5, 3), on(2, 1.75, 3), on(-8, 1.2, 3.4)]);

  // a rope along the lake, where the scarab pushes its ball across the road: whoever dodges it stays dry, and nobody comes ashore here who has cut across from the start
  { const a = where(r.dunes, -88, 0, 32), b = where(r.dunes, -52, 0, -78), bank = r.dunes.frames.filter((f) => f.s >= Math.min(a, b) && f.s <= Math.max(a, b)), lake = (f: (typeof bank)[number]): number => Math.sign(f.right.x * (-48 - f.pos.x) + f.right.z * (-10 - f.pos.z)), at = (f: (typeof bank)[number], y: number): V3 => { const d = lake(f) * (f.w + 1.1); return [f.pos.x + f.right.x * d, f.pos.y + y, f.pos.z + f.right.z * d]; };
    const line = bank.map((f): V3 => at(f, 0)); { const f = bank[bank.length - 1], q = lake(f) * 2.5, e = line[line.length - 1]; line.push([e[0] + f.right.x * q + f.tan.x * 1.5, e[1], e[2] + f.right.z * q + f.tan.z * 1.5]); } /* its end bends away from the road */ k.sweep(line.map((p) => ({ p })), () => [[0.3, -0.5], [0.3, 3.4], [-0.3, 3.4], [-0.3, -0.5]], { mat: 'gold', surf: 'slick', only: 'collision', step: 4 }); // low enough to leap over for whoever has fallen in
    k.deco(() => { const step = Math.max(1, Math.round(9 / (bank[1].s - bank[0].s))), posts = bank.filter((_, i) => i % step === 0); for (const f of posts) { k.cyl(0.32, 3.3, { mat: 'wood', at: at(f, 0), sides: 8 }); k.ball(0.45, { mat: 'gold', at: at(f, 3.4), seg: 10 }); }
      for (let i = 1; i < posts.length; i++) { const p = at(posts[i - 1], 2.9), q = at(posts[i], 2.9); k.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.7, (p[2] + q[2]) / 2], q], 0.16, { mat: 'gold', sides: 6 }); } }); }

  // fallen stones on the bank between the rope and the water, or one walks round the lake on the inside, sooner than on the road
  for (const [x, z, a] of [[-70.4, -55.6, 40], [-78.4, -30, 8], [-78, -2, -10]] as const) k.group({ at: [x, -2.4, z], rot: a }, () => { for (const [u, h, s, q] of [[-4.4, 5.6, 4.4, 9], [-0.6, 6.6, 5, -14], [3.6, 5.2, 4.6, 22], [7.2, 3.9, 4, -6]]) k.box(s + 0.6, h, s, { mat: 'block', surf: 'slick', at: [u, 0, 0], rot: [0, q, 0] }); });

  // 2. up the banister: gold is gold, uphill as well
  const rail = (z: number, o: Partial<RouteNode> = { rail: true }): RouteNode => n(EAST - 12, 2.3 + ((z - STAIR[1] - 1) / (STAIR[0] - STAIR[1] - 2)) * TOP, z, 1, o);
  k.alt('banister', { from: 'bend', to: 'sky', weight: 0.35, skill: 0.3 }, [n(EAST - 13, 1.5, 58, 2.8), n(EAST - 12.1, 0.5, 70, 2.4), n(EAST - 12, 0.1, 80, 2, { jump: 'hold' }), ...[97, 111, 128, 145].map((z) => rail(z)), rail(163.4, { air: true }), n(EAST - 9.4, TOP, 172, 2.6)]);
  // a canopy over its end, or the hop off the gold carries over the edge of the terrace and into the far wall of the shaft
  k.sweep([[166.4, 37.6], [181, 35.4]].map(([z, y]) => ({ p: [EAST - 11.6, y, z] as V3 })), () => [[-2.6, 0], [-2.6, 0.4], [0, 1.1], [2.6, 0.4], [2.6, 0], [-2.6, 0]], { mat: 'gold', surf: 'slick', step: 9, caps: true });
  // and nothing for the claws on the side wall behind it: a wall-run there ends in the same corner
  k.sweep([[-13.6, 169], [-10.9, 177], [-10.9, 214]].map(([x, z]) => ({ p: [EAST + x, TOP, z] as V3 })), () => [[0.4, -0.2], [0.4, 12], [-0.4, 12], [-0.4, -0.2], [0.4, -0.2]], { mat: 'gold', surf: 'slick', only: 'collision', step: 4 });

  // the low wall outside the rail: whoever misses the gold lands on the steps
  k.sweep([[13.9, 165, TOP], [13.9, 92, 0.4], [16.6, 83, 0]].map(([x, z, y]) => ({ p: [EAST - x, y, z] as V3 })), () => [[0.5, -1], [0.5, 5.4], [-0.5, 5.4], [-0.5, -1]], { mat: 'gold', surf: 'slick', only: 'collision', step: 6 });
  k.wall([-90.5, 72], [-84.3, 92.5], { mat: 'block', surf: 'slick', t: 1.1, h: 5.4, y: -1 });

  // 3. the raft of yarn
  const { x, top } = B.RAFT; k.alt('raft', { from: 'wall', to: 'sill', weight: 0.4, skill: 0.35 }, [n(-65, F, 227, 4), n(x, F, 234, 3.4, { jump: 'hold' }), n(x, top - 0.6, 254, 2.6), n(x, top - 0.6, 262, 2.6), n(x, top - 0.6, 271, 2.6, { jump: 'hold' }), n(-62.6, F + 3.7, 300.4, 3.2)]);

  // the rail along the road goes on to the door: from the last balls one leapt over the edge onto the road, sooner than anybody who rode to the end
  { const side = r.well.frames.filter((f) => f.pos.z > 276 && f.pos.z < 290.5 && f.pos.x > -84 && f.pos.x < -66), at = (f: (typeof side)[number], y: number): V3 => { const d = (f.right.x > 0 ? 1 : -1) * (f.w + 0.75); return [f.pos.x + f.right.x * d, f.pos.y + y, f.pos.z + f.right.z * d]; };
    k.sweep(side.map((f) => ({ p: at(f, 0) })), () => [[0.25, 0], [0.25, 5.6], [-0.25, 5.6], [-0.25, 0]], { mat: 'gold', surf: 'slick', only: 'collision', step: 3 }); k.sweep(side.map((f) => ({ p: at(f, 2.3) })), () => [[0.28, -0.25], [0.28, 0.25], [-0.28, 0.25], [-0.28, -0.25], [0.28, -0.25]], { mat: 'gold', step: 2, solid: false, caps: true });
    k.deco(() => { for (const u of [0.04, 0.35, 0.66, 0.97]) k.cyl(0.3, 2.3, { mat: 'gold', at: at(side[Math.floor(u * side.length)], 0), sides: 8 }); }); }

  // 4. the cat flap, from the other end
  k.alt('flap', { from: 'behind', to: 'front', weight: 0.35, skill: 0.25 }, back(r.flap, 6, { w: 2.6 }).slice(1, -1));

  // 5. the golden road: up the east wall, over the ceiling, between her ears, off her nose. Where that leads depends on where she is looking
  const crown = r.crown.nodes(5, { w: 3.6 }).slice(2), nose = (t: number): RouteNode[] => { const q = B.facePts(t).slice(1).map((e): RouteNode => ({ p: e.p, up: e.up, w: 3 })); q[q.length - 1].jump = 'hold'; return q; };
  const spill = r.spill.nodes(8, { w: 3 });
  k.alt('gold', { from: 'door', to: 'arch', weight: 0.45, skill: 0.35, when: 'early' }, [...crown, ...nose(0), n(-41.2, -20, 429, 4), ...spill.slice(3)]);
  k.alt('gaze', { from: 'door', to: 'side', weight: 0.75, skill: 0.3, when: 'final', settle: 4.4 }, [...crown, ...nose(1), n(B.SILL, B.LOFT, 427, 4.4), ...r.loft.nodes(12, { w: 3.6 }).slice(3, -1), { ...n(-31.2, B.LOFT - 8.3, 187, 3.6), air: true }, n(-34.6, -24.2, 161, 3.4)]);

  // 6. a lotus with a spring in it, the lotus tops, the fallen beam, along the tapestry
  k.bouncePad([5.6, F, 442.5], { r: 3.6, power: 38.5, mat: 'lotus', rim: 'gold' });
  // somebody has laid a slab from the first lotus top towards the beam: at 200 cc the spring throws cats a little past the flower, and they ran into the end of the beam
  { const z = 394.2, y = CUT[1][2] - 0.22; k.box(6.6, 0.9, 8, { mat: 'relief', top: 'hallway', at: [18.2, y - 0.9, z] }); k.cyl(1.5, y - 0.9 - F, { mat: 'column', at: [18.2, F, z + 0.6], sides: 14, open: true }); k.box(4.6, 0.7, 4, { mat: 'gold', at: [18.2, y - 1.6, z + 0.6] }); }
  k.alt('lotus', { from: 'goddess', to: 'sand', weight: 0.4, skill: 0.35 }, [n(2.6, F, 456, 3), n(5.6, F + 0.5, 442.5, 2.4, { air: true }), n(17.6, CUT[1][2], 404.6, 3.4), n(18.2, CUT[1][2] - 0.2, 392.6, 2.8, { jump: 'hold' }), n(BEAM.x, BEAM.y, 380, 2), n(BEAM.x, BEAM.y, 366, 2), n(BEAM.x, BEAM.y, 354.6, 2, { jump: 'hold' }), n(16.4, CUT[0][2], 334, 4), n(10.4, CUT[2][2], 323.2, 2.2, { jump: 'hold' }), n(10.2, F + 9.6, 315, 1.4, { air: true }), ...[303, 294, 285, 273].map((z) => n(11.45, F + 9.8, z, 1, { wall: 'R' })), n(11.45, F + 9, 265, 1.4, { air: true }), n(9.4, F + 4.4, 253, 2.4), n(8.6, F + 1, 243, 2.6)]);

  // the door post comes forward as far as the tapestry: the claws used to catch its end and be turned out into the axes
  k.sweep([[14.6, 321.6], [12.38, 316.2], [12.38, 314.02]].map(([x, z]) => ({ p: [x, F, z] as V3 })), () => [[0.35, 0], [0.35, 18.6], [-0.35, 18.6], [-0.35, 0], [0.35, 0]], { mat: 'gold', surf: { type: 'scratch', foot: 'stone' }, step: 4, caps: true });

  // 7. and 8. strips of gold beside the sand
  const [low, high] = r.strips.map((q) => q.nodes(7, { w: 1.8 }));
  k.alt('gilt', { from: 'foot', to: 'trough', weight: 0.5, skill: 0.2 }, low.slice(1, -1)); k.alt('gilt2', { from: 'side', to: 'out', weight: 0.5, skill: 0.2 }, high.slice(1, -1));

  // along the paw that lies still: whoever comes out of the slide too fast slides along it instead of running into its toes
  k.sweep([[88, 0], [34, 0]].map(([z, y]) => ({ p: [10.2, y, z] as V3 })), () => [[0.4, -0.6], [0.4, 5], [-0.4, 5], [-0.4, -0.6]], { mat: 'gold', surf: 'slick', only: 'collision', step: 9 });

  // sun discs
  const c = r.crown; for (const s of [52, 74, 118, 146, 172]) pad(k, c, s, 1, { lift: 0.24 }); pad(k, c, c.length - 3.6, 1, { l: 6, lift: 0.3 }); // the last one lies on the joint
  for (const s of [30, 104]) pad(k, r.spill, s, 1, { w: 4 }); for (const s of [34, 150]) pad(k, r.loft, s, 1); for (const [i, q] of r.strips.entries()) for (const s of i ? [16] : [16, q.length * 0.52]) pad(k, q, s, 1, { w: 2.6, l: 5, lift: 0.1 });
  pad(k, r.dunes, where(r.dunes, -47, 0, -81), -1, { w: 6, l: 8 }); pad(k, r.dunes, where(r.dunes, -72, 0.3, 76), -1, { w: 6, l: 8 });
  for (const q of LANDINGS.slice(0, 1)) { const road = k.curve(q.map((p) => ({ p })), { step: 1 }); pad(k, road, 9, -1, { w: 3.8, l: 5 }); }

  // item boxes
  row(k, r.dunes, where(r.dunes, -94, 1, 0), 5, 2.9); k.items([EAST, TOP, 171], 0, { count: 5, gap: 2.6 }); row(k, r.tre, where(r.tre, -88, F + 5, 388), 5, 2.5); k.items([0, F, 319], 180, { count: 5, gap: 2.8 }); k.items([0, 0, 74], 180, { count: 4, gap: 3 });
  k.items(across(48, 0, DECK), 346, { count: 3, gap: 2.4 }); row(k, r.spill, 46, 3, 2.4); { const f = r.loft.at(110); k.items([f.pos.x, f.pos.y, f.pos.z], 180, { count: 3, gap: 2.6 }); }

  // kibble: always a hint
  const line = (road: Road, a: number, b: number, count: number, lift = 0.8) => k.kibble(Array.from({ length: 9 }, (_, i): V3 => { const f = road.at(P.mix(a, b, i / 8)); return [f.pos.x + f.up.x * lift, f.pos.y + f.up.y * lift, f.pos.z + f.up.z * lift]; }), count, 0);
  k.kibble([across(88, 0, 1.1), across(80, 0, 5), across(72, 0, DECK)], 4); k.kibble([[EAST - 12, TOP * 0.3 + 2.9, STAIR[1] + 76 * 0.3], [EAST - 12, TOP * 0.8 + 2.9, STAIR[1] + 76 * 0.8]], 4, 0); k.kibble([[x, top, 252], [x, top, 280]], 4, 0.6);
  { const s = where(r.shaft, EAST, TOP, 176); line(r.shaft, s - 4, s - 26, 4); } line(r.crown, 6, 34, 4); line(r.crown, 104, 150, 4); line(r.flap, 14, r.flap.length - 14, 5); k.kibble([[6.6, F + 5, 437], [12, F + 12, 422], [17, F + 10.6, 409]], 4, 0); k.kibble([[BEAM.x, BEAM.y, 383], [BEAM.x, BEAM.y, 357]], 5); k.kibble([[11.2, F + 9.6, 306], [11.2, F + 9.6, 272]], 4, 0.3);
  for (const q of r.strips) line(q, 14, q.length - 14, 5); line(r.loft, 20, 60, 4); line(r.spill, 60, 100, 4);

  // look up: her face and the golden road over your head
  k.zone('camera', [-2, F + 6, 452], [48, 14, 40], { cam: { pitch: -6, fov: 1.08, dist: 1.06 } }); k.zone('camera', [-38, F + 6, 496], [84, 14, 72], { cam: { pitch: -6, fov: 1.1, dist: 1.06 } });

  k.flyover(
    { from: [-46, 24, -62], to: [-12, 16, -26], lookFrom: [0, 24, 70], lookTo: [0, 24, 78], dur: 3.8 },
    { from: [-6, F + 10, 218], to: [-30, F + 26, 166], lookFrom: [-20, F + 12, 180], lookTo: [-20, F + 34, 122], dur: 4 },
    { from: [10, 10, 40], to: [3, 5, 18], lookFrom: [0, 4, 0], lookTo: [-6, 6, -40], dur: 3.6 },
  );
  k.killBelow(F - 16);
}
