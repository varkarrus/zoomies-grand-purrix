// Second Opinion, part 4: the lap, and the other ways through it.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { DRIPS, FLEX, floorOf, HAPPY, LIFT, ROOF_A, ROOF_B, RULER, SAMPLES, SETTLED, STACK_UP, TILES, TOSS } from './vet_back_plan.ts';
import { UNDER } from './vet_front.ts';
import { CAGES, CELLAR, DESK, DOWN, DUCT, HATCH, LINE, SHELF, SHELF1, SHELF2, STEEL, TABLE, TOP, YARD } from './vet_plan.ts';

const n = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
/** The front's nodes in the other order, without their tags. */
const turned = (N: RouteNode[]): RouteNode[] => [...N].reverse().map(({ p, w }) => ({ p, w }));
const tag = (N: RouteNode[], name: string, [x, , z]: V3): void => { let b = 0, d = Infinity; N.forEach((q, i) => { const e = Math.hypot(q.p[0] - x, q.p[2] - z); if (e < d) { d = e; b = i; } }); N[b].tag = name; };
const bare = (N: RouteNode[]): RouteNode[] => N.map(({ tag: _, ...q }) => q);
export function ways(k: TrackKit, chute: Pipe): void {
  const down = turned(DOWN.nodes(k)), stack = turned(STACK_UP.nodes(k)).filter((q) => q.p[2] < 84 && q.p[2] > 44), shelf = turned(SHELF.nodes(k)), steel = turned(STEEL.nodes(k)), yard = turned(YARD.nodes(k));
  tag(down, 'drum', [196, 0, 172]); tag(down, 'cellar', [170, 0, 146]); tag(yard, 'aisle', [32, 0, -70]); tag(yard, 'corridor', [32, 0, 26]); tag(yard, 'bend', [2, 0, 54]); tag(yard, 'door', [-78, 0, 116]); tag(yard, 'home', [24, 0, 172]); tag(stack, 'top', [106, 0, 62]);
  const pipe = chute.nodes({ from: chute.length - 5, to: 5, every: 9, w: 6, deg: floorOf }); pipe[0].tag = 'mouth';
  const A = ROOF_A.nodes(k), B = bare(ROOF_B.nodes(k)), ruler = bare(RULER.nodes(k)); A[A.length - 1] = { ...A[A.length - 1], jump: 'hold' }; B[B.length - 1].air = true;
  k.main([
    n([LINE[0], 0, LINE[2]], 9), n([56, 0, 172], 9), n([76, 0, 172], 9), ...down,
    ...pipe, n([106, HATCH, 84], 7), ...stack, n([106, CAGES, 43.6], 5, { tag: 'ward' }), n([106, CAGES + 1.4, 34], 4, { air: true }), ...TOSS.slice(1, -1).map((p) => n(p, 5, { air: true })), ...bare(A).map((q, i) => (i === 0 ? { ...q, tag: 'roof' } : q)), n([34, 56.5, -31.9], 8, { tag: 'over' }), ...B.slice(1),
    n([-40, SHELF2, -31.5], 6, { tag: 'second' }), n([-52, SHELF2, -30.5], 6), n([-61, SHELF2, -30], 6, { air: true }), n([-86, SHELF1, -30], 6), ...shelf.filter((q) => q.p[0] < -92), ...ruler.slice(1, -1),
    ...steel.filter((q) => q.p[2] < -83).slice(0, -1).map((q, i) => (i === 0 ? { ...q, tag: 'steel' } : q)), n([-42.4, TABLE, -112], 7, { tag: 'edge', air: true }), n([-14, 0.2, -112], 7), ...yard.slice(1, -1),
  ]);

  // -- the other ways
  const S = SAMPLES; k.alt('samples', { from: 'drum', to: 'ward', weight: 0.35, skill: 0.4 }, [n([192, CELLAR, 158], 4), n([184, CELLAR, 147.4], 3), n([176, CELLAR, 138], 2.2), n([172.6, CELLAR, 131.6], 2, { air: true }), ...S.slice(1, -1).map((p) => n(p, 3, { air: true })), n([107, CAGES, 53.4], 5)]);
  const duct = bare(turned(DUCT.nodes(k))); k.alt('duct', { from: 'top', to: 'second', weight: 0.35, skill: 0.15 }, [n([110, CAGES, 53], 4), n([114.4, CAGES, 42], 3), n([115.2, CAGES, 34], 2.4), n([115, CAGES, 26], 2.4), n([113.2, CAGES, 16], 3, { jump: 'hold' }), n([111.2, CAGES + 4, 7.6], 3, { climb: true }), n([109.4, DUCT.end[1], 1.6], 4), ...duct.filter((q) => q.p[2] < -2 && q.p[0] > 0), n([-6, TOP, -30], 5, { air: true }), n([-36, SHELF2, -31], 5)]);
  k.alt('flex', { from: 'over', to: 'edge', weight: 0.3, skill: 0.45 }, [n([26, 56.5, -33.4], 5), n([15.4, 56.5, -34], 2.6, { jump: 'tap' }), ...FLEX.slice(0, -1).map((p) => n(p, 1, { rail: true })), n(FLEX[FLEX.length - 1], 1, { air: true }), n([-70, TABLE, -113], 6)]);
  k.alt('drips', { from: 'edge', to: 'corridor', weight: 0.35, skill: 0.35 }, [n([-48, TABLE, -114], 3), n([-41.6, TABLE, -116.4], 2.4, { jump: 'hold' }), ...DRIPS.slice(0, -1).map((p) => n(p, 1, { rail: true })), n(DRIPS[DRIPS.length - 1], 1, { air: true }), n([33, 0, 17], 5)]);
  k.alt('chairs', { from: 'bend', to: 'door', weight: 0.45, when: 'early' }, [...UNDER].reverse().map((p) => n(p, 3)));
  const desk = bare(turned(DESK.nodes(k, 9))).map((q) => ({ ...q, w: 3 })); k.alt('counter', { from: 'bend', to: 'door', weight: 0.35, skill: 0.25, when: 'early' }, [n([-10, 0, 51], 4), n([-21.6, 0, 45.4], 3, { jump: 'hold' }), ...desk.slice(1, -1), n([-92.6, TABLE, 77], 3, { air: true }), n([-86, 0, 101], 4)]);
  const L = LIFT, tiles = bare(TILES.nodes(k)), e = TILES.end; tiles[tiles.length - 1].air = true; k.alt('lift', { from: 'aisle', to: 'home', weight: 0.35, skill: 0.3 }, [n([34, 0, -44], 5), n([40, 0, -27], 4), n([46.4, 0, -14], 4, { slow: 0.85 }), n([L[0][0], 1, L[0][2]], 4, { air: true }), ...L.slice(1, -1).map((p) => n(p, 4, { air: true })), ...tiles, n([e[0] + 23, 0, e[2] + 40], 9)]);
  const happy = bare(HAPPY.nodes(k)); k.alt('hole', { from: 'corridor', to: 'home', when: 'final', settle: SETTLED, instead: true }, happy.slice(1, -1));
}
