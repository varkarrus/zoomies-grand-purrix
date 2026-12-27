import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { W } from './harbor_paint.ts';
import { BOAT, HATCH } from './harbor_ships.ts';
import { PALLET, PIER } from './harbor_shore.ts';
import { LOFT, onBend } from './harbor_works.ts';
import { BARGE, BARGE_YAW, DINGHIES, DOWN, FLOOR, GATE, HOP, LINE, MUD, SLIP, STEPS, WIRE, turned } from './harbor_back_plan.ts';

const RAD = Math.PI / 180;
/** Nodes along a rail, the last of them where the cat flies off it. */
const ride = (P: V3[]): RouteNode[] => P.map(([x, y, z], i) => ({ p: [x, y + 0.2, z], w: 1, ...(i === P.length - 1 ? { air: true } : { rail: true }) }));
/** A spot on something that floats: `z` units ahead of its middle, `y` above where it swims. */
const aboard = ([x, , z]: V3, yaw: number, ahead: number, y: number): V3 => [x + Math.sin(yaw * RAD) * ahead, y, z + Math.cos(yaw * RAD) * ahead];

export function ways(k: TrackKit): void {
  const h = BOAT.L / 2, swim = W + 2.4, hatch = BARGE[1] + HATCH;
  k.alt('wire', { from: 'wire', to: 'top', weight: 0.4, skill: 0.5 }, [{ p: [-43, 0.1, 6], w: 3 }, { p: [-52, 0.1, 8.4], w: 2.6, jump: 'hold' }, ...ride(WIRE.slice(1))]);
  k.alt('icewall', { from: 'belts', to: 'rise', weight: 0.5, skill: 0.35 }, [{ p: [-294, 12.12, 153], w: 2.6 }, { p: [-299.4, 12.12, 163], w: 2.6, jump: 'hold' }, ...[64, 54, 44, 34].map((a): RouteNode => ({ p: onBend(a, 1, 4), w: 2, wall: 'R' })), { p: onBend(24, 1, 4), w: 2, wall: 'R', jump: 'hold' }, { p: [-245, 12.12, 206], w: 3 }, { p: [-230, 11.8, 204], w: 4 }]);
  k.alt('loft', { from: 'crest', to: 'under', weight: 0.4, skill: 0.5 }, [{ p: [-286, 20, 59], w: 4 }, { p: [-279.4, 20.05, 69], w: 2.6 }, { p: [-276, 20.05, 80], w: 2 }, ...turned(LOFT, 0.9, (p) => p[2] > 88 && p[2] < 180), ...ride(DOWN), { p: [-159, 14.1, 191], w: 3 }, { p: [-150, 14.1, 191.4], w: 3, jump: 'hold' }, { p: [PALLET[0] - 4, PALLET[1], 194.6], w: 3 }, { p: [PALLET[0] + 6.6, PALLET[1], 198], w: 3, jump: 'hold' }, { p: [-101, 9.4, 203], w: 3 }, { p: [-90, 9.4, 204.4], w: 3, air: true }, { p: [-70, 4.7, 205], w: 2.6 }, { p: [-64, 4.7, 206], w: 2.6, air: true }, { p: [-46, 0, 211], w: 3 }]);
  k.alt('wires', { from: 'boxes', to: 'plank', weight: 0.4, skill: 0.5 }, [{ p: [-88, 6.1, 212.4], w: 2.6 }, { p: [HOP[0] - 2, HOP[1] + 0.4, HOP[2]], w: 2.4, air: true }, { p: [-40, PIER.y, 213.4], w: 5 }, { p: [-24, PIER.y, 215.6], w: 5 }, { p: [-3, PIER.y, 216], w: 3, jump: 'hold' }, ...ride(LINE.slice(1, -1)), { p: [96.6, 15, 90], w: 3 }, { p: [98, 15, 81], w: 3, air: true }, { p: [101.6, 6, 62], w: 3 }]);
  k.alt('barge', { from: 'house', to: 'home', weight: 0.4, skill: 0.4 }, [{ p: [94.6, 6, 62.4], w: 2.6, jump: 'hold' }, { p: aboard(BARGE, BARGE_YAW, 5, hatch), w: 2.6 }, { p: aboard(BARGE, BARGE_YAW, -9, hatch), w: 2.6, jump: 'hold' }, { p: [47, 0.1, 9], w: 4 }]);
  const gate = (x: number, way: V3[]): RouteNode[] => [...way.map((p): RouteNode => ({ p, w: 3.6 })), { p: [x, -2.9, 203.6], w: 3.4, jump: 'hold' }], up = SLIP.nodes(1.6).slice(1);
  k.alt('floor', { from: 'pier', to: 'line', weight: 0.6, skill: 0, when: 'early' }, [...gate(78, GATE), ...FLOOR.slice(1).map(({ p, w }): RouteNode => ({ p: [p[0], MUD + 0.2, p[2]], w: w - 1.4 })), ...up.slice(0, -1), { p: [38.6, 0.6, 11], w: 5 }, { p: [33, 0.1, 5], w: 5 }]);
  k.alt('boats', { from: 'dock', to: 'line', weight: 0.9, skill: 0.2, when: 'final', settle: 15 }, [...gate(79, STEPS), ...DINGHIES.flatMap(([at, yaw]): RouteNode[] => [{ p: aboard(at, yaw, 6 - h, swim), w: 3 }, { p: aboard(at, yaw, h - 3, swim), w: 3, jump: 'hold' }]), ...up.slice(5, -1), { p: [38.6, 0.6, 11], w: 5 }, { p: [33, 0.1, 5], w: 5 }]);
}
