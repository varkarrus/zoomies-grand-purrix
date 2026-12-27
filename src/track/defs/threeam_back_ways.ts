// 2:59 AM, the ways that are not the way, and what lies along them. Runs after everything is built: some of it has to be asked where it is.
import type { RouteNode, V3 } from '../../core/types.ts';
import { ringPts } from './threeam_clock.ts';
import { CABLE, FALLEN, FISHBONE, HAM } from './threeam_fridge.ts';
import { onWorktop } from './threeam_gravity.ts';
import { branch, hallRoad } from './threeam_hall.ts';
import { FRIDGE, dial, cupPen, islandSpot, node, nodesOf, sinkPts } from './threeam_plan.ts';
import { onTable } from './threeam_start.ts';
import { wallWay } from './threeam_wall.ts';
import { onBed } from './threeam_bed.ts';
import type { Road } from '../kit.ts';
import type { NightKit } from './threeam_back_look.ts';
import * as B from './threeam_back_plan.ts';

const RAD = Math.PI / 180, air = (P: V3[], w = 4): RouteNode[] => P.map((p) => node(p, w, { air: true })), rail = (P: V3[], lift = 0.3): RouteNode[] => P.map((p) => node([p[0], p[1] + lift, p[2]], 1, { rail: true }));
const over = (x: number, z: number, o: Partial<RouteNode> = {}): RouteNode => node(onWorktop(x, z), 3, { up: [0, -1, 0], ...o });
/** Through the air and over onto one's back (or, with -1, onto one's feet again), sideways: a machine that carries a cat along here turns it with the road, and cannot do so from one moment to the next. */
const rolling = (P: V3[], s: 1 | -1): RouteNode[] => P.map((p, i) => { const a = Math.PI * Math.min(1, (i + 0.5) / (P.length - 1)); return node(p, 4, { air: true, up: [Math.sin(a), s * Math.cos(a), 0] }); });
export const cableUp = (): V3[] => [...CABLE].reverse();

export function ways(k: NightKit): void {
  // straight on under water: the stream runs up and out
  k.alt('stream', { from: 'mouth', to: 'door', weight: 0.4, skill: 0.15 }, [...B.toStream.slice(1).map((q) => node(q.p, 5)), ...sinkPts().slice(1, -1).reverse().map((q) => node(q.p, 6.4))]);
  // the other foot kicks higher
  k.alt('ceiling', { from: 'bed', to: 'bell', weight: 0.4, skill: 0.4 }, [node(onBed(20, 6, 0.1), 4), node(onBed(14, 10, 0.1), 3.4), node(onBed(10.4, 11, 0.4), 3, { air: true }), ...rolling(B.KICK2.path, 1), ...B.UPTHERE.slice(1, -1).map(([x, z], i, a) => over(x, z, i === a.length - 1 ? { air: true } : {})), ...rolling(B.DOWN, -1)]);
  // in along the second hand
  k.alt('second', { from: 'three', to: 'twelve', weight: 0.4, skill: 0.45 }, [...[250, 231, 217].map((a) => node(dial(a, 29.6), 4)), ...nodesOf(B.secondPts().spots.slice(1, -1))]);
  // up the fridge's own cable, over the clock, along the fishbone and the gallery
  const C = cableUp(); k.alt('cable', { from: 'bell', to: 'ham', weight: 0.35, skill: 0.55 }, [node([-56.4, 9, 146], 3, { jump: 'tap' }), ...rail([...[...B.TAIL].reverse(), ...C.slice(0, -1)]), node(C[C.length - 1], 2), ...FISHBONE.slice(0, 4).reverse().map((p) => node(p, 2)), node([-4, 30, 121], 3, { air: true }), node([8, 29, 123], 3, { air: true }), node([20, 22, 128], 4, { air: true })]);
  // off the porch, into the steam of the kettle, and down the table
  k.alt('kettle', { from: 'ham', to: 'dining', weight: 0.4, skill: 0.4 }, [node([38, 20, 131.6], 5), node([48, 20, 127.6], 4.4), node([55, 20, 122.6], 4), node([59.4, 20.1, 118], 4, { jump: 'glide' }), node([69, 26, 98], 5, { air: true, jump: 'glide' }), node([82, 34, 72], 5, { air: true, jump: 'glide' }), node(onTable(99, 36, 0.1), 5), node(onTable(104.5, 22.7, 0.1), 5), node(onTable(110, 4, 0.1), 5), node(onTable(110, -14, 0.1), 5), node(onTable(107, -29, 0.1), 5, { air: true }), node([104, 6, -48], 4, { air: true }), node([94, 0, -66], 6)]);
  // over the fallen fridge door and in at the side of the hallway
  k.alt('doors', { from: 'ham', to: 'hall', weight: 0.4, skill: 0.2 }, [node([38, 20, 131], 5), node([47, 20, 125.4], 4.4), ...[...FALLEN].reverse().slice(0, -1).map((p) => node(p, 4)), ...branch().reverse().map((q, i) => node(q.p, 3.2, i > 1 && i < 6 ? { slow: 0.95 } : {})), node([111.5, 7.4, 73], 3), node([112, 6.4, 64], 3.4)]);
  // the wall is still open
  const W = wallWay().filter((n) => n.wall).reverse(); k.alt('wallpaper', { from: 'inside', to: 'corner', weight: 0.4, skill: 0.3 }, [node([113.4, 5, 52], 4), node([114.6, 4.2, 43], 3, { jump: 'hold' }), ...W.slice(1, -1).map((n) => ({ ...n, wall: 'R' as const })), { ...W[W.length - 1], wall: 'R', jump: 'hold' }, node([108, 0, -33], 5)]);
  // 2:59:59. Everything stands still in the air, and milk is no exception
  k.alt('milk', { from: 'ham', to: 'dining', weight: 0.75, skill: 0.2, when: 'final', settle: 5 }, [node([38, 20, 131.6], 5), node([48, 20, 128.4], 4.4), node([54.6, 20, 123.6], 4), node([57.6, 20, 116.6], 4, { air: true }), ...B.MILK.flatMap(({ at, r }): RouteNode[] => [node([at[0] - 1, at[1] + 0.1, at[2] + r * 0.5], 4), node([at[0] + 1, at[1] + 0.1, at[2] - r * 0.6], 4, { air: true })]), node([91.4, 0, -30], 5), node([90, 0, -48], 5), node([82, 0, -66], 6)]);
}

const on = (r: Road, s: number, x = 0, y = 0): V3 => { const f = r.at(s); return [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y]; }, yawOf = (r: Road, s: number, back = 180): number => { const t = r.at(s).tan; return Math.atan2(t.x, t.z) / RAD + back; };

export function goodies(k: NightKit): void {
  const path = (P: V3[]): Road => k.curve(P.map((p) => ({ p })), { step: 1 }), ring = path(ringPts().map((q) => q.p)), ham = path(HAM), cup = path(cupPen().spots.filter((q) => q.s > 20).map((q) => q.p)), hall = path(hallRoad().nodes(8).map((q) => q.p)), whirl = k.curve(sinkPts(), { step: 1.5 });
  k.items([-104, 0, -78], -90, { count: 6 }); k.items(on(cup, cup.length - 14), yawOf(cup, cup.length - 14), { count: 5 }); k.items(onBed(26, 0, 0.1), 90, { count: 4, gap: 2.5 }); k.items(on(ring, 60), yawOf(ring, 60), { count: 5 }); k.items(on(ham, 60), yawOf(ham, 60), { count: 5 }); k.items(on(hall, 34), yawOf(hall, 34), { count: 4 }); k.items([24, 0, -78], -90, { count: 6 });
  k.items(on(whirl, 110), yawOf(whirl, 110), { count: 4 }); k.items(onTable(106, 16), 163, { count: 2 }); k.items([6, FRIDGE.gallery, 120.8], 90, { count: 2 }); k.items(onWorktop(18, 93.6), 10, { count: 2, lift: -1.1 });
  // the jet, the heap, the kick, the toast
  k.kibble(B.JET.path.slice(0, -1), 9, 0); k.kibble(B.HEAP.map((q) => q.p), 6); k.kibble([[-124, 36, -9], [-116, 38, -9], [-107, 36, -9]], 3, 0); k.kibble(B.KICK.path, 4, 0); k.kibble(B.KICK2.path, 4, 0); k.kibble(B.POP.path, 4, 0);
  k.kibble(B.toStream.slice(1).map((q) => q.p), 3); k.kibble([on(whirl, whirl.length - 40), on(whirl, whirl.length - 100), on(whirl, whirl.length - 160)], 5);
  k.kibble([onWorktop(8, 91.4), onWorktop(38, 98)], 5, -0.9); k.kibble(B.secondPts().spots.filter((_, i) => i > 2 && i < 9).map((q) => q.p), 7); k.kibble(cableUp().slice(2, -2), 7, 0.9); k.kibble([[-68, 16, 136], [-62, 19.4, 135.8], [-56, 21, 135.4], [-50, 22, 135.4]], 4, 0);
  for (const x of [-6, -18, -30, -44]) { const q = islandSpot(x), a = 1.1; k.kibble([[q.p[0] + q.up[0] * a, q.p[1] + q.up[1] * a, q.p[2] + q.up[2] * a], [q.p[0] + q.up[0] * a, q.p[1] + q.up[1] * a, q.p[2] + q.up[2] * a - 0.1]], 1, 0); }
  k.kibble([[59.4, 22, 119], [63.4, 25, 109], [70, 29, 96], [81, 34, 76], [90, 36, 56]], 6, 0); k.kibble([onTable(101, 32), onTable(110, 4), onTable(113, -14)], 6); k.kibble([...FALLEN].reverse().slice(0, 3), 4);
  k.kibble([[104.8, 2.4, -19], [105.1, 4.2, -14], [105.5, 3.4, -9]], 3, 0); k.kibble([[107.9, 4.8, 16], [108.9, 6.6, 20.5], [109.8, 6, 25]], 3, 0); k.kibble([[-160, 0, -78], [-172, 0, -78]], 3);
  // the stream is the long way round: what one loses there in units one gets back in pushes
  for (const s of [172, 128, 66]) { const f = whirl.at(s); k.boostPad(on(whirl, s, 0, 0.12), [Math.asin(f.tan.y) / RAD, yawOf(whirl, s), Math.asin(f.right.y) / RAD], { w: 6 }); }
  k.boostPad([64, 0.26, -78], -90, { w: 7 }); k.boostPad([-76, 0.12, -84.6], -90, { w: 5 });
  const echo = (c: V3, s: V3, power: number, name: string): void => { k.zone('reverb', c, s, { power, name }); }; echo([110, 18, 80], [34, 40, 76], 0.9, 'hallway'); echo([78, 24, 116], [40, 36, 60], 0.9, 'hallway'); echo([0, 46, 136], [92, 56, 42], 1, 'fridge'); echo([-197, 40, -26], [52, 38, 82], 0.5, 'cupboard'); echo([-212, -4, -75], [76, 26, 30], 1, 'pipe');
  k.flyover( // the kitchen, facing the wrong way; the jet; the clock and what lies on it; the table in the steam
    { from: [70, 8, -74], to: [-66, 8, -80], lookFrom: [-40, 7, -78], lookTo: [-170, 2, -78], dur: 3.4 }, { from: [-262, 40, -150], to: [-150, 62, -140], lookFrom: [-240, 0, -90], lookTo: [-200, 24, -60], dur: 3.8 },
    { from: [-140, 44, 210], to: [-108, 34, 112], lookFrom: [-88, 12, 164], lookTo: [-46, 24, 137], dur: 3.6 }, { from: [30, 58, 60], to: [150, 60, -40], lookFrom: [80, 24, 90], lookTo: [100, 10, 0], dur: 3.6 });
}
