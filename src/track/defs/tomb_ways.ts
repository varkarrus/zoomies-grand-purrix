// TOMB OF BASTET: the lines through it. Main road, five other ways, and everything that lies on them (pads, boxes, kibble).
import { Euler, Matrix4, Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BALCONY } from './tomb_goddess.ts';
import { BEAM, CUT } from './tomb_halls.ts';
import { DECK, LANDINGS, across, pierPts } from './tomb_outside.ts';
import * as P from './tomb_plan.ts';
import { PANS, PAN_Y } from './tomb_treasury.ts';

const { F, EAST, TOP, STAIR } = P;
export interface Roads { slide: Road; hall: Road; chamber: Road; sun: Road; flap: Road; tre: Road; gallery: Road; well: Road; shaft: Road; dunes: Road }

const n = (x: number, y: number, z: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...o });
/** Names the node nearest to a place, so that the other ways can refer to it. */
const tag = (nodes: RouteNode[], name: string, x: number, y: number, z: number): void => { let b = 1e9, q = nodes[0]; for (const o of nodes) { const d = Math.hypot(o.p[0] - x, o.p[1] - y, o.p[2] - z); if (d < b && !o.tag) { b = d; q = o; } } q.tag = name; };

/** Sun discs: boost pads that lie on a road whichever way it is turned. */
function pad(k: TrackKit, road: Road, s: number, o: { w?: number; l?: number; power?: number; side?: number; lift?: number } = {}): void {
  const f = road.at(s), z = f.tan.clone().normalize(), x = new Vector3().crossVectors(f.up, z).normalize(), y = new Vector3().crossVectors(z, x), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z), 'YXZ'), g = 180 / Math.PI;
  const p = f.pos.clone().addScaledVector(y, o.lift ?? 0.06).addScaledVector(x, o.side ?? 0); k.boostPad([p.x, p.y, p.z], [e.x * g, e.y * g, e.z * g], { w: o.w ?? 5, l: o.l ?? 7, power: o.power, color: DISC, color2: '#fff3c2' });
}
const DISC = '#16a79a';
/** A row of item boxes across a road. */
function row(k: TrackKit, road: Road, s: number, count: number, gap: number, lift?: number): void { const f = road.at(s); k.items([f.pos.x, f.pos.y, f.pos.z], (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, { count, gap, lift }); }
/** Distance along a road of the point nearest to a place. */
const where = (road: Road, x: number, y: number, z: number): number => { let b = 1e9, s = 0; for (const f of road.frames) { const d = Math.hypot(f.pos.x - x, f.pos.y - y, f.pos.z - z); if (d < b) { b = d; s = f.s; } } return s; };

export function ways(k: TrackKit, r: Roads): void {
  const main: RouteNode[] = [n(0, 0, 0, 8.5), n(0, 0, 24, 8.5), n(0, 0, 50, 8.5), n(0, 0, 66, 8), ...r.slide.nodes(10, { w: 7.5 }), n(-2, F, 246, 7.5), n(-2, F, 268, 7.5), n(-2, F, 290, 7.5), ...r.hall.nodes(9), ...r.chamber.nodes(10).slice(1), ...r.tre.nodes(8).slice(1), ...r.well.nodes(6).slice(1), ...r.shaft.nodes(5).slice(1), n(EAST, TOP, STAIR[0] + 1, 8), ...[0.12, 0.35, 0.6, 0.85].map((t) => n(EAST, TOP * (1 - t), P.mix(STAIR[0], STAIR[1], t), 8)), ...r.dunes.nodes(12)];
  tag(main, 'blades', -6, F + 3, 207); tag(main, 'columns', 0, F, 452); tag(main, 'gold', -10, F, 397); tag(main, 'goddess', 0, F, 440); tag(main, 'behind', EAST, F, 440); tag(main, 'coins', -69.5, F + 5.6, 309); tag(main, 'sill', EAST, F + 6, 311); tag(main, 'wall', EAST, F, 209); tag(main, 'sky', EAST, -8, P.WALLZ); tag(main, 'steps', EAST, 2, 94); tag(main, 'sand', -78, 1.4, 58); tag(main, 'shore', -3.7, 0, -52);
  k.main(main);

  // 1. the high road: up beside the axes, along the tapestry, and over the lotus tops
  k.alt('lotus', { from: 'blades', to: 'columns', weight: 0.4, skill: 0.35 }, [
    n(1.6, F + 0.8, 218, 3), n(6.4, F + 0.2, 230, 2.6), n(9, F + 0.2, 240, 2.4), n(9.8, F + 3.2, 249, 2.4), n(10.1, F + 5.6, 256.6, 2.2, { jump: 'hold' }), ...[267, 280, 293, 306].map((z) => n(11.45, F + 9.4, z, 1, { wall: 'L' })), n(11.45, F + 9, 317.6, 1.6, { air: true }),
    n(14.6, CUT[0][2], 331, 4), n(16.4, CUT[0][2], 337.6, 3.4, { jump: 'hold' }), n(18.1, BEAM.y, 359, 2.2), n(18.4, BEAM.y, 370, 2.2), n(18.4, BEAM.y, 385, 2, { jump: 'hold' }), n(18, CUT[1][2], 402.4, 3), n(17, CUT[1][2], 408, 2.6, { jump: 'hold' }), n(11, F, 424, 4), n(7, F, 440, 5)]);

  // 2. the golden road: up the wall, over the ceiling, between her ears, off the tip of her nose, through the window
  const sun = r.sun.nodes(5, { w: 3.6 }), tip = sun[sun.length - 1]; tip.jump = 'tap';
  k.alt('gold', { from: 'gold', to: 'coins', weight: 0.4, skill: 0.4 }, [n(-6.4, F, 408, 4), n(-1.4, F, 418, 4), ...sun.slice(3), n(-41.2, BALCONY, 427.4, 4), ...r.gallery.nodes(9, { w: 3.6 }).slice(3).filter((q) => q.p[2] > 318)]);

  // 3. the cat flap: straight through the plinth, under her tail
  k.alt('flap', { from: 'goddess', to: 'behind', weight: 0.35, skill: 0.25 }, r.flap.nodes(6, { w: 2.6 }).slice(1, -1));

  // 4. the scales: one leap onto the pan, one leap off
  k.alt('scales', { from: 'sill', to: 'wall', weight: 0.4, skill: 0.4 }, [n(-68, F + 3.8, 301, 3), n(-65.8, F + 3.2, 289, 3, { jump: 'hold' }), n(PANS[0][0], PAN_Y, PANS[0][1] + 5.6, 3), n(PANS[0][0] - 0.2, PAN_Y, PANS[0][1] - 3.8, 3, { jump: 'hold' }), n(-65, F, 231, 4.5), n(-67, F, 219, 4)]);

  // 5. the boat of the sun
  const on = (t: number, y: number, w: number, o: Partial<RouteNode> = {}): RouteNode => { const q = across(t); return n(q[0], y, q[2], w, o); };
  k.alt('barque', { from: 'steps', to: 'shore', weight: 0.4, skill: 0.3 }, [n(-71, 0.3, 74, 4), on(-10, 1.2, 3.4), on(2, 1.75, 3), on(12, 1.5, 3), on(18.6, 2.4, 3, { jump: 'hold' }), on(38, DECK, 3), on(56, DECK, 3), on(70.6, DECK, 3, { jump: 'hold' }), on(88, 1.1, 3), ...k.curve(pierPts()).nodes(9, { w: 3 }).slice(1)]);

  // 6. the banister: a hop from the terrace, down the golden rail, over the disc at its foot
  const rail = (z: number, o: Partial<RouteNode> = { rail: true }): RouteNode => n(EAST - 12, 2.3 + ((z - STAIR[1] - 1) / (STAIR[0] - STAIR[1] - 2)) * TOP, z, 1, o), up = r.shaft.nodes(6, { w: 3 }).filter((q) => q.p[1] > -4);
  k.alt('banister', { from: 'sky', to: 'sand', weight: 0.3, skill: 0.3 }, [...up.map((q, i): RouteNode => ({ ...q, p: [q.p[0] - 6 * P.smooth((i + 1) / up.length), q.p[1], q.p[2]] })).filter((q) => q.p[2] > 184), n(EAST - 6.8, TOP, 180, 2.6), n(EAST - 9, TOP, 172.6, 2.2, { jump: 'tap' }), ...[162, 145, 128, 111].map((z) => rail(z)), rail(92.5, { air: true }), n(EAST - 12, 0.06, 84, 2.4), n(EAST - 11.6, 0.3, 74, 3), n(EAST - 10.6, 1, 65, 4)]);

  // sun discs: the golden road is not shorter, it is faster
  for (const [x, y, z] of [[22, -23, 443.4], [22, 9, 450.8], [-20.5, P.VAULT, 471], [P.GOD[0], P.VAULT, 505], [P.GOD[0], 11, 521], [P.GOD[0], P.HEAD, 498], [P.GOD[0] - 2, -5.4, 474]] as const) pad(k, r.sun, where(r.sun, x, y, z), { lift: 0.24, l: y === 11 ? 4.5 : 7 }); // that one lies in a hollow
  for (const z of [414, 378]) pad(k, r.gallery, where(r.gallery, -50, P.mix(BALCONY, F, 1 - (z - 310) / 110), z));
  k.boostPad([9.5, F + 1.75, 246], [-(Math.atan(5.6 / 19) * 180) / Math.PI, 0, 0], { w: 4.4, l: 6, color: DISC, color2: '#fff3c2' });
  // ... and four for everybody: in the trough of the slide, on the way out of the well, halfway up the golden wall, on the last straight of the dunes. None before a bend or in it
  pad(k, r.slide, 92, { w: 6, l: 8, lift: 0.26 }); pad(k, r.shaft, where(r.shaft, EAST, -18, P.WALLZ), { w: 6, l: 8 }); pad(k, r.dunes, where(r.dunes, -47, 0, -81), { w: 6, l: 8 });

  k.boostPad([-67.4, F + 0.06, 222.6], 182, { w: 5, l: 6, color: DISC, color2: '#fff3c2' }); // the way off the scales; also for those who take the bend wide
  for (const q of LANDINGS) { const road = k.curve(q.map((p) => ({ p })), { step: 1 }), f = road.at(8.6); k.boostPad([f.pos.x, f.pos.y + 0.05, f.pos.z], (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, { w: 3.8, l: 5, color: DISC, color2: '#fff3c2' }); } // for those who come down the banisters

  // item boxes, four rows for all and a few for climbers
  k.items([0, 0, 58], 0, { count: 5, gap: 3 }); k.items([0, F, 319], 0, { count: 5, gap: 2.8 }); row(k, r.tre, where(r.tre, -88, F + 5, 388), 5, 2.5); k.items([EAST, TOP, 171], 180, { count: 5, gap: 2.6 }); row(k, r.dunes, where(r.dunes, -94, 1, 0), 5, 2.9);
  row(k, r.sun, where(r.sun, -4, P.VAULT, 460), 3, 2.8, -1.1); row(k, r.gallery, where(r.gallery, -51, BALCONY - 5, 390), 3, 2.6); k.items(across(48, 0, DECK), 166, { count: 3, gap: 2.4 });

  // kibble: always a hint
  const line = (road: Road, a: number, b: number, count: number, side = 0, lift = 0.8) => k.kibble(Array.from({ length: 9 }, (_, i): V3 => { const f = road.at(P.mix(a, b, i / 8)); return [f.pos.x + f.right.x * side + f.up.x * lift, f.pos.y + f.right.y * side + f.up.y * lift, f.pos.z + f.right.z * side + f.up.z * lift]; }), count, 0);
  line(r.slide, 118, 160, 5, -7.5); k.kibble([[11.2, F + 9.6, 268], [11.2, F + 9.6, 304]], 5, 0.3); for (const [x, z, y] of CUT.slice(0, 2)) k.kibble([[x, y, z - 1.5], [x, y, z + 1.5]], 2); k.kibble([[BEAM.x, BEAM.y, 357], [BEAM.x, BEAM.y, 383]], 5);
  const su = (x: number, y: number, z: number) => where(r.sun, x, y, z); line(r.sun, 4, 22, 3); line(r.sun, su(22, 8, 457), su(-20, 27, 470), 5); line(r.sun, su(P.GOD[0], P.HEAD, 482), r.sun.length - 2, 4);
  line(r.flap, 14, r.flap.length - 14, 5); k.kibble([[PANS[0][0], PAN_Y + 1.8, PANS[0][1] + 14], [PANS[0][0], PAN_Y + 2.4, PANS[0][1] + 8]], 2); line(r.shaft, 20, 62, 4); k.kibble([across(12, 0, 1.4), across(22, 0, 5.2), across(32, 0, DECK + 0.4)], 5); k.kibble([across(64, 0, DECK), across(76, 0, 5.6), across(88, 0, 1.1)], 5);
  for (const s of [-1, 1]) k.kibble([[EAST + s * 12, TOP * 0.8 + 3, 90 + 76 * 0.8], [EAST + s * 12, TOP * 0.5 + 3, 90 + 76 * 0.5]], 2, 0); // golden banisters are for sliding down
  k.kibble([[-87.6, 8.7, 36], [-89.2, 9.4, 30], [-90.6, 8.9, 24]], 3, 0); // too high for a leap, just right for a beetle
  // look up: her face and the golden road over your head
  k.zone('camera', [-2, F + 6, 432], [48, 14, 56], { cam: { pitch: -9, fov: 1.12, dist: 1.1 } }); k.zone('camera', [-38, F + 6, 496], [118, 14, 72], { cam: { pitch: -6, fov: 1.1, dist: 1.06 } });

  k.zone('camera', [-62.5, F + 6, 260], [17, 16, 48], { cam: { pitch: 13 } }); // over the scales: from higher up, to see where to land and to keep the pan out of the picture

  // the three shots before the start: she looks at you; hearts are weighed, please take a number; the guard is asleep
  k.flyover(
    { from: [8, F + 11, 434], to: [-14, F + 39, 438], lookFrom: [P.GOD[0] + 5, F + 25, 480], lookTo: [P.GOD[0] + 3, F + 47, 482], dur: 4 },
    { from: [-72, F + 14, 295], to: [-58, F + 18, 290], lookFrom: [-118, F + 13, 286], lookTo: [-80, F + 11, 240], dur: 4.4 },
    { from: [-3, 4.2, -56], to: [0, 9, -24], lookFrom: [0, 13, 10], lookTo: [0, 22, 79], dur: 3.8 },
  );
  k.killBelow(F - 16);
}
