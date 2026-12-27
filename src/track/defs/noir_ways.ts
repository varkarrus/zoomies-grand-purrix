// Raining Cats, part 9: the ways. The main road of the map is the one over the water, which only opens with the last lap; until then Gutter Lane stands in for it. So whoever is still in the lane when the gate gives way stays on a road that counts.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { moor, RAFTS } from './noir_basin.ts';
import { AFLOAT, ALLEY, ARROW, BRIM, CLUB, FLIGHT, HARD, LANE, LEAP, LINE, NEXT, QUAY, RAD, ROPE, SLIP, SLOT, STREET, WASHING, YARD } from './noir_plan.ts';
import { BEND, MARQUEE } from './noir_street.ts';

/** Three pairs of taxis inside of the big rafts, nose to tail: the middle of each, which way it looks, and a point on its roofs `d` ahead of the middle. */
export function cabs(k: TrackKit): { at: V3; yaw: number; on: (d: number) => V3 }[] {
  const R = k.curve(AFLOAT.pts); return [[35, 13], [73, 15], [109, 14]].map(([s, d]) => { const f = R.at(s), yaw = Math.atan2(f.tan.x, f.tan.z), at: V3 = [f.pos.x - Math.cos(yaw) * d, BRIM + 2.3, f.pos.z + Math.sin(yaw) * d]; return { at, yaw: yaw / RAD, on: (n) => [at[0] + Math.sin(yaw) * n, at[1], at[2] + Math.cos(yaw) * n] }; });
}

export function ways(k: TrackKit): void {
  const S = STREET.nodes(k), first = S.findIndex((q) => q.tag === 'line'), drop = (N: RouteNode[], from: string, to?: string): RouteNode[] => N.slice(N.findIndex((q) => q.tag === from), to ? N.findIndex((q) => q.tag === to) + 1 : undefined);
  const quay = QUAY.nodes(k).slice(2); quay[quay.length - 1] = { ...quay[quay.length - 1], air: true, w: 6.5 };
  const rafts = RAFTS.flatMap((r, i): RouteNode[] => { const m = moor(k, r), last = i === RAFTS.length - 1; return [{ p: m.on(2.5), w: r.w - 0.4, tag: r.name }, ...(r.l > 30 ? [{ p: m.on(r.l / 2), w: r.w - 0.4 }] : []), { p: m.on(r.l - 1.2), w: r.w - 0.8, jump: last ? 'hold' : 'tap' } as RouteNode]; });
  const hard = HARD.nodes(k).slice(1), alley = ALLEY.nodes(k).slice(0, -1), flight = FLIGHT.nodes(k), leap = flight[flight.length - 1]; Object.assign(leap, { jump: 'hold', w: 6.5 }); const x = ROPE.x;
  k.main([
    { ...S[first], p: LINE }, ...S.slice(first + 1), ...quay, ...rafts, { p: [SLIP[0] - 14, SLIP[1] + 1.9, SLIP[2]], w: 7 }, ...hard.slice(1, -1), ...alley, { p: [x, 3.5, ROPE.z + 4], w: 6 }, { p: [x, 3.5, ROPE.z + 0.9], w: 6, climb: true, tag: 'rope' }, { p: [x, ROPE.top, ROPE.z - 2.5], w: 7 }, { p: [x, ROPE.top, (ROPE.z + ROPE.back) / 2], w: 7 }, { p: [x, ROPE.top, ROPE.back + 1], w: 6.5, jump: 'hold' }, { p: [x, ROPE.top - 3.3, ROPE.back - 13], w: 6.5, tag: 'bell' },
    ...flight.slice(2), { p: [NEXT.x0 + 8, NEXT.y, NEXT.z], w: 6.5, tag: 'next' }, ...ARROW.nodes(k), ...CLUB.nodes(k).slice(1), ...S.slice(1, first),
  ]);
  k.alt('lane', { from: 'gate', to: 'alley', when: 'early', instead: true }, drop(LANE.nodes(k), 'mouth').slice(0, -1));

  // over the door of the pictures: up the boards, over the taxi
  const on = (a: number, d = 0, r = 25.2): V3 => [BEND[0] + Math.sin(a * RAD) * r, MARQUEE + d, BEND[2] - Math.cos(a * RAD) * r]; k.alt('marquee', { from: 0.008, to: 'crossing', weight: 0.5, skill: 0.3 }, [{ p: [136, 4, -114.6], w: 3 }, { p: [145.4, 4.1, -111.2], w: 2 }, { p: [156, 7.5, -111], w: 1.8, jump: 'hold' }, { p: on(2), w: 2.6 }, { p: on(22), w: 2.6 }, { p: on(45), w: 2.6 }, { p: on(68), w: 2.6 }, { p: on(89), w: 2.6, air: true }, { p: [205.6, 4, -66], w: 5 }]);
  // between the walls, and along the washing
  const { x0, x1, z, y, top } = SLOT, kick = (a: number, b: number, far: boolean): RouteNode[] => { const q = far ? x1 - 0.6 : x0 + 0.6; return [{ p: [q, a, z], climb: true, w: 2.5 }, { p: [q, b, z], jump: 'hold', w: 2.5 }]; };
  k.alt('slot', { from: 'alley', to: 'next', weight: 0.3, skill: 0.6 }, [{ p: [x + 5, 2.8, z + 7], w: 4 }, { p: [x + 11, y - 0.3, z + 1], w: 3.5 }, { p: [x0 + 1.4, y, z], w: 3, jump: 'hold' }, ...kick(y + 3.4, y + 6.4, true), ...kick(y + 9.2, y + 10.4, false), ...kick(y + 13.4, y + 14.6, true), ...kick(y + 17.6, y + 18.8, false), ...kick(y + 21.8, y + 23, true), ...kick(y + 26, y + 27.2, false), { p: [x1 - 0.6, y + 30.2, z], climb: true, w: 2.5 }, { p: [x1 + 2.6, top, z - 1.6], w: 3 }, { p: [x1 + 9, top, z - 6.4], w: 2.4 }, ...WASHING.map((p, i): RouteNode => ({ p, w: 2, ...(i < 3 ? { rail: true } : { air: true }) }))]);
  // down into the yard, and in with the fish
  k.alt('yard', { from: 'roofs', to: 'band', weight: 0.25, skill: 0 }, [{ p: [LEAP[0] - 8, LEAP[1], LEAP[2] - 3.4], w: 4 }, { p: [LEAP[0], LEAP[1], LEAP[2] - 4.6], w: 3.4, air: true }, ...YARD.nodes(k).slice(1, -1)]);
  // the inner line over the water: one taxi at a time
  k.alt('cabs', { from: 'gate', to: 'poster', when: 'final', settle: 8, weight: 0.5, skill: 0.5 }, [{ p: QUAY.at('quay'), w: 6 }, { p: [QUAY.at('edge')[0] + 3, 1, QUAY.at('edge')[2] - 11], w: 3 }, { p: [QUAY.at('edge')[0] - 3.4, 1, QUAY.at('edge')[2] - 3.6], w: 2.5, jump: 'hold' }, ...cabs(k).flatMap((q): RouteNode[] => [{ p: q.on(-7.5), w: 2.2 }, { p: q.on(8.6), w: 2, jump: 'tap' }])]);
}
