// Silent Pill, part 9: the lap, and the other ways through it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { UNDER } from './vet_front.ts';
import { BEDS, WASH } from './vet_below.ts';
import { CAGES, CELLAR, DEEP, DESK, DOWN, DRIP, DUCT, FAN, HALL, HATCH, OTHER, SCALES, SHELF, SHELF1, SHELF2, STACK, STEEL, TABLE, TOP, UPWARDS, YARD } from './vet_plan.ts';
import { BATH, CURTAIN, DUCKS, RAIL } from './vet_treat.ts';

const n = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
export function ways(k: TrackKit, chute: Pipe, cushion: RouteNode[]): void {
  const yard = YARD.nodes(k), steel = STEEL.nodes(k), shelf = SHELF.nodes(k), duct = DUCT.nodes(k), stack = STACK.nodes(k), down = DOWN.nodes(k), [sx, , sz] = SCALES;
  const drop = stack.filter((q) => q.p[2] > 38 && q.p[2] < 88.2); drop[drop.length - 1].air = true; steel[steel.length - 1].jump = 'hold'; duct[duct.length - 1].air = true; const pipe = chute.nodes({ from: 5, to: chute.length - 4, every: 9, w: 4.5 }); pipe[0].tag = 'chute'; pipe.slice(1, -2).forEach((q) => { q.w = 8; }); // wide, or whoever runs along its ceiling counts as lost
  const bx = SHELF.end[0]; down[1].tag = 'cellar';
  k.main([
    ...yard.slice(0, -1), n([sx + 6, 0.2, sz], 7), n([sx - 2.4, 0.9, sz], 6.5, { air: true, tag: 'spring' }), n([-55, TABLE, sz], 6, { tag: 'steel' }), ...steel.filter((q) => q.p[0] < -62 || q.p[2] > -100),
    ...shelf.slice(1, -1), n([bx - 1.6, SHELF1 + 0.8, -30], 4, { air: true }), n([-46, SHELF2, -30], 5, { tag: 'second' }), n([-26, SHELF2, -30], 5), n([-9.2, SHELF2, -30], 3.6, { climb: true }), n([-4, TOP, -30], 4.5, { tag: 'top' }), ...duct.slice(1).map((q) => ({ ...q, ...(q.tag === 'top' ? { tag: undefined } : {}) })),
    ...drop, ...pipe, ...down.slice(1),
  ]);

  // -- the other ways
  k.alt('chairs', { from: 'door', to: 'bend', weight: 0.45 }, UNDER.map((p) => n(p, 3)));
  const desk = DESK.nodes(k, 9).map(({ tag: _, ...q }) => ({ ...q, w: 3 })); desk[desk.length - 1].air = true;
  k.alt('counter', { from: 'door', to: 'bend', weight: 0.4, skill: 0.25 }, [n([-84, 0, 104], 3.5), n([-90.5, 0, 91], 3, { jump: 'hold' }), ...desk.slice(1), n([-14, 0, 47], 4.5)]);
  const cork = HALL.x0 + 1.4; k.alt('corkboard', { from: 'corridor', to: 'twins', weight: 0.35, skill: 0.2 }, [n([24, 0, 14], 3), n([20.6, 0, 6], 2.5, { jump: 'hold' }), n([cork, 4.2, -6], 1.5, { wall: 'L' }), n([cork, 5.6, -30], 1.5, { wall: 'L' }), n([cork, 5.6, -50], 1.5, { jump: 'hold' }), n([29, 0, -72], 4)]);
  k.alt('drips', { from: 'corridor', to: 'steel', weight: 0.35, skill: 0.35 }, [n([41, 0, 14.6], 3), n([42, 3.4, 5], 2.5), n([42, 6.9, -7], 2, { jump: 'hold' }), ...DRIP.pts.filter((_, i) => i > 2 && i % 3 === 0).map((q) => n(q.p, 1, { rail: true })), n(DRIP.end, 1, { jump: 'hold' }), n([-52, TABLE, -114], 4)]);
  const [d1, d2] = DUCKS.map((d) => d.at); k.alt('ducks', { from: 'steel', to: 'second', weight: 0.25, skill: 0.55 }, [n([-66, TABLE, -110.6], 4), n([-78, TABLE, -103.8], 2.4, { jump: 'hold' }), n([d1[0] - 0.4, BATH + 3.4, d1[2] + 1], 2.4), n([d1[0], BATH + 3.4, d1[2] + 9], 2.2, { air: true }), n([d2[0] - 0.6, BATH + 3.6, d2[2] - 9], 2.2), n([d2[0], BATH + 3.6, d2[2]], 2.2, { air: true }), n([-50, SHELF2, -31.4], 4)]);
  const C = CURTAIN; k.alt('curtain', { from: 'steel', to: 'vent', weight: 0.3, skill: 0.45 }, [n([-80, TABLE, -112], 4), n([-100, TABLE, -112], 2.4), n([C.x + 0.9, TABLE, C.z], 2.4, { climb: true }), n([C.x - 2.4, C.top, C.z], 3), ...cushion.slice(2, 4), ...RAIL.slice(0, -1).map((p) => n(p, 1, { rail: true })), n(RAIL[RAIL.length - 1], 1, { air: true }), n([2, TOP, -30], 5), n([14, TOP, -30], 5)]);
  const [, bed] = BEDS.map((q) => q.at); k.alt('beds', { from: 'leap', to: 'slope', weight: 0.12, skill: 0.2 }, [n([110, DUCT.end[1], 4.6], 3, { air: true }), n([bed[0] - 4.8, bed[1], bed[2] - 10], 4, { air: true }), n([115.8, HATCH, 80.4], 4)]);
  const far = OTHER.nodes(k).map(({ tag: _, ...q }) => q), up = UPWARDS;
  k.alt('other', { from: 'bend', to: 'slope', when: 'final', settle: 3.4, instead: true }, [n([22, 0, 54], 8), n([44, 0, 54], 8), n([59, 0, 54], 7, { air: true }), n([95, DEEP, 54], 7), ...far.filter((_, i) => i > 3 && i < far.length - 1), n([FAN[0], DEEP, -5.4], 6, { air: true }), ...up.slice(0, -1).map((p) => n(p, 5, { air: true })), n([up[up.length - 1][0], CAGES, up[up.length - 1][2]], 6), n([106, CAGES, 61], 7)]);
  const wx = (WASH.x0 + WASH.x1) / 2; k.alt('wash', { from: 'cellar', to: 'ramp', weight: 0.3, skill: 0.4 }, [n([168, CELLAR, 149.6], 3), n([wx - 0.9, CELLAR, 159], 2), n([wx, CELLAR, 166], 1.6), n([wx, CELLAR, 178], 1.6), n([wx - 0.9, CELLAR, 185], 2), n([168, CELLAR, 194.6], 3)]);
}
