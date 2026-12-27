// Dark Side of the Mew, part 3: the ways. The lap, and everything beside it.
import type { RouteNode } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as B from './mewton_back_plan.ts';
import { inDuct } from './mewton_lab.ts';
import { DUCT } from './mewton_land.ts';
import * as P from './mewton_plan.ts';
import { lipNodes, TUBE_L, tubeNodes } from './mewton_road.ts';

const { WAY, node, at } = B;
const first = (n: RouteNode[], extra: Partial<RouteNode>): RouteNode[] => { n[0] = { ...n[0], ...extra }; return n; };
const last = (n: RouteNode[], extra: Partial<RouteNode>): RouteNode[] => { n[n.length - 1] = { ...n[n.length - 1], ...extra }; return n; };

export function ways(k: TrackKit): void {
  const S = P.on(4.4, 0.1, 0.05); k.group({ at: S.at, rot: S.rot }, () => k.start([0, 0, -9.2], 180, { width: 11 })); // it faces along the group's own -z
  const { home, span, park, gallery, cavern, orchard, leap, plain } = WAY, hop = at(home, 331), hopoff = at(park, 246), lift = at(park, B.BEAM.lon), fork = at(park, 240), brink = at(cavern, 233), split = at(cavern, 224), land = at(orchard, 147), moonfork = at(orchard, 131), down = at(plain, 27), end = at(plain, 5);
  k.main([
    ...home.nodes(11, 0, hop), ...first(home.nodes(11, hop + 8, home.length - 5), { tag: 'slabfork' }), node(span.at(B.STUMP - 4), { w: 7.5, jump: 'tap', tag: 'stump' }), node(span.at(span.length - B.STUMP + 3), { w: 7.5 }),
    ...first(park.nodes(11, 6, hopoff), { tag: 'landed' }), ...first(park.nodes(11, hopoff + 10, fork), { tag: 'slabend' }), ...first(park.nodes(11, fork + 10, lift - 22), { tag: 'hopfork' }), node(park.at(lift - 13, -3), { w: 8, tag: 'ventfork' }), node(park.at(lift - 1.5, -B.BEAM.side), { w: 5, air: true }), ...B.UP.map((p) => B.aloft(p, 5)),
    ...first(gallery.nodes(10, 13, gallery.length - 2), { tag: 'upstairs' }).map((n, i, all) => (i === all.length - 1 ? { ...n, w: 6, air: true } : n)), node(B.on(94.2, -14.8, 3), { w: 9, tag: 'lobby' }),
    ...tubeNodes(3, TUBE_L - 4, 9, () => 0, 9).reverse(), ...lipNodes().reverse(), ...first(cavern.nodes(9, brink, split), { tag: 'daylight' }), ...first(B.RISE.nodes(8, 3, B.RISE.length - 7), { tag: 'rootfork' }), node(B.RISE.at(B.RISE.length - 0.4), { w: 6, climb: true }),
    ...B.HEAD.nodes(10, 3.5, B.HEAD.length - 1).map((n, i, all) => (i === all.length - 1 ? { ...n, w: 7, air: true, tag: 'nose' } : n)), ...first(orchard.nodes(11, land, moonfork), { tag: 'gully' }), ...first(orchard.nodes(11, moonfork + 9, orchard.length - 7), { tag: 'moonfork' }), node(leap.at(B.JETTY - 4.5, 0, 0.9), { w: 7, jump: 'tap', tag: 'plank' }), node(leap.at(B.JETTY + 2, 0, 3.4), { w: 6, air: true }), node(leap.at(leap.length / 2, 0, 4.4), { w: 6, air: true }), node(leap.at(leap.length - B.PIER + 4), { w: 7.5 }),
    ...first(plain.nodes(11, 5, down), { tag: 'rim' }), ...first(plain.nodes(11, down + 9, end), { tag: 'touchdown' }),
  ]);
  k.alt('slabs', { from: 'slabfork', to: 'slabend', weight: 0.3, skill: 0.4, when: 'early' }, [node(B.LIFTS[0].at, { w: 3, air: true }), ...B.LIFTS[0].path.slice(0, 3).map((p) => B.aloft(p, 4)), ...B.SLABS.slice().reverse().map((s) => node(B.on(s[0], s[1], s[2]), { w: 5, jump: 'tap' as const })), node(span.at(span.length / 2 - 3, 0, 9.6), { w: 5, jump: 'tap' }), node(park.at(10), { w: 7 })]);
  k.alt('saucers', { from: 'hopfork', to: 'upstairs', weight: 0.35, skill: 0.4 }, [node(B.LIFTS[1].at, { w: 3, air: true }), ...B.LIFTS[1].path.slice(0, 3).map((p) => B.aloft(p, 4)), ...B.HOPS.slice().reverse().flatMap((s, i) => [node(B.on(s.lon + 2.4, s.lat, s.h), { w: 6 }), node(B.on(s.lon - (i === 3 ? 4 : 5.6), s.lat - (i === 3 ? 1.4 : 0), s.h), { w: 6, air: true })]), node(park.at(lift, -B.BEAM.side + 2, 13), { w: 5, air: true }), ...B.UP.slice(1).map((p) => B.aloft(p, 5))]);
  k.alt('vents', { from: 'ventfork', to: 'lobby', weight: 0.3, skill: 0 }, [node(park.at(lift - 2, 2.6), { w: 3.4 }), node(B.on(167, -23.5, 0), { w: 3.4 }), ...Array.from({ length: Math.round(DUCT.length / 8) + 1 }, (_, i): RouteNode => node(inDuct(DUCT.length - 1 - (i * (DUCT.length - 5)) / Math.round(DUCT.length / 8)), { w: 3 })), node(B.on(97.3, -23.6, 3), { w: 3.6 }), node(B.on(95, -19.6, 3), { w: 5 })]);
  k.alt('moon', { from: 'moonfork', to: 'touchdown', weight: 0.35, skill: 0.2 }, [...B.RAMP.nodes(8, 10, B.RAMP.length - 2).map((n, i, all) => ({ ...n, w: 4.6, air: i === all.length - 1 })), ...B.TO_MOON.map((p): RouteNode => ({ p, w: 5, air: true })), ...[150, 124, 98, 72, 46, 20].map((a) => node(B.onMoon(a), { w: 6 })), node(B.onMoon(-4), { w: 6, air: true }), ...B.FROM_MOON.map((p): RouteNode => ({ p, w: 5, air: true })), node(plain.at(down - 2), { w: 8 })]);
  // the last lap: the big cat opens its mouth, and the saucers lie in a row over the craters
  const from = split + 8, to = at(orchard, 151);
  k.alt('mouth', { from: 'daylight', to: 'gully', weight: 0.6, skill: 0, when: 'final', settle: 5 }, [...[-16, -8, 0, 8, 16, 24].map((d) => node(cavern.at(from + d, d < -8 ? 3 : 4.6), { w: 5 })), ...cavern.nodes(8, from + 34, cavern.length - 4), ...orchard.nodes(9, at(orchard, 158), to)]);
  k.alt('runway', { from: 'plank', to: 'touchdown', weight: 0.6, skill: 0.1, when: 'final', settle: 9 }, [node(B.on(97, 24.8, 9.4), { w: 6, air: true }), ...B.RUNWAY.flatMap((q, i) => [node(B.on(q.lon + 2.6, q.lat, q.h), { w: 7 }), node(B.on(q.lon - 2.8, q.lat, q.h), i < 5 ? { w: 7, jump: 'tap' as const } : { w: 7, air: true })]), node(plain.at(down - 3), { w: 8 })]);
}
