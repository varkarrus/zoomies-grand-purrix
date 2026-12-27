// Planet Mewton, part 9: the ways. The lap, the four other ways round bits of it, and what becomes of the two leaps when nothing weighs much any more.
import type { RouteNode } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { VEIN } from './mewton_cave.ts';
import { inDuct } from './mewton_lab.ts';
import { DUCT, height, MOUTH_S, PATHS } from './mewton_land.ts';
import { JETTY, LEAP, PIER, SPAN } from './mewton_moon.ts';
import * as P from './mewton_plan.ts';
import { cliffNodes, CORE_S, lipNodes, TUBE_L, tubeNodes } from './mewton_road.ts';

const node = (q: { at: P.Spot['at']; up: P.Spot['up'] }, extra: Partial<RouteNode> = {}): RouteNode => ({ p: q.at, up: q.up, ...extra });
/** Changes the last (or first) of some nodes. */
const last = (n: RouteNode[], extra: Partial<RouteNode>): RouteNode[] => { n[n.length - 1] = { ...n[n.length - 1], ...extra }; return n; };
const first = (n: RouteNode[], extra: Partial<RouteNode>): RouteNode[] => { n[0] = { ...n[0], ...extra }; return n; };
/** Distance along a path at which it passes a longitude. */
const at = (p: P.Path, lon: number): number => { let b = 0, d = 1e9; for (const f of p.frames) { const x = Math.abs(((P.lonLat(f.pos)[0] - lon + 540) % 360) - 180); if (x < d) { d = x; b = f.s; } } return b; };

/** Where in the tube everybody is on the same side again. */
const LATE = TUBE_L - 26;
export function ways(k: TrackKit): void {
  const S = P.on(-4.4, -0.1, 0.05); k.group({ at: S.at, rot: S.rot }, () => k.start([0, 0, 9.2], 0, { width: 11 }));
  const { plain, orchard, cavern, lobby, gallery, park, home } = PATHS, brink = cavern.frames.find((f) => f.pos.clone().addScaledVector(P.IN, -f.pos.dot(P.IN)).length() < P.TUBE.r + P.TUBE.lip + 7)!.s;
  const zero = plain.frames.find((f) => P.lonLat(f.pos)[0] < 180)!.s, touch = at(orchard, 115.5), fly = at(plain, 12), hop = at(cavern, 172.5), off = at(cavern, 210), a2 = at(park, 231), dry = at(park, 226.5);
  k.main([
    ...plain.nodes(11, zero, fly - 9), ...first(plain.nodes(11, fly, plain.length - 9), { tag: 'moonfork' }), node(plain.at(plain.length - 3), { w: 8, tag: 'rimrun' }), node(LEAP.at(PIER - 1), { w: 7, jump: 'hold' }),
    node(LEAP.at(LEAP.length - JETTY + 3), { w: 8 }), node(orchard.at(7), { w: 8.5, tag: 'rimland' }), ...first(orchard.nodes(11, touch, MOUTH_S), { tag: 'moonland' }),
    ...cavern.nodes(9, 4, hop - 16), ...first(cavern.nodes(9, hop - 8, off), { tag: 'cart' }), ...first(cavern.nodes(9, off + 6, brink - 18), { tag: 'cartend' }), ...first(cavern.nodes(9, brink - 9, brink), { tag: 'brink' }), ...lipNodes(), ...tubeNodes(3, LATE - 9, 9, () => 0, 9), ...first(tubeNodes(LATE, TUBE_L - 3, 9, () => 0, 9), { tag: 'level' }),
    ...last(first(lobby.nodes(8, 7), { tag: 'counter' }), { climb: true }), ...last(first(gallery.nodes(10, 3), { tag: 'up' }), { jump: 'glide', tag: 'ramp' }),
    ...first(park.nodes(11, 16, dry - 10), { tag: 'parked' }), ...first(park.nodes(11, dry, a2), { tag: 'dry' }), ...first(last(park.nodes(11, a2 + 9, park.length - 4), { tag: 'cleftrun' }), { tag: 'hopend' }), node(SPAN.at(SPAN.length / 2), { w: 7.5 }), ...first(home.nodes(11, 4, home.length - 8), { tag: 'cleftland' }),
  ]);
  // up to the moon: whoever misses the first bend finds himself on the way there
  k.alt('moon', { from: 'moonfork', to: 'moonland', weight: 0.35, skill: 0.2 }, [node(P.on(19, -0.6, 0.05), { w: 4.6 }), node(P.on(24, -0.4, 0.18), { w: 4.6 }), node(P.on(29, 0, 0.95), { w: 4.6 }), node(P.on(33.4, 0.2, 2.35), { w: 4.6, air: true }), ...P.TO_MOON.slice(0, 6).map((p): RouteNode => ({ p, w: 5, air: true })),
    ...[46, 72, 98, 124, 150, 176].map((a) => node(P.onMoon(a), { w: 6 })), node(P.onMoon(P.MOON_OFF + 2), { w: 6, air: true }), ...P.FROM_MOON.slice(0, 5).map((p): RouteNode => ({ p, w: 5, air: true })), node(orchard.at(touch - 3), { w: 8 })]);
  k.alt('vein', { from: 'cart', to: 'cartend', weight: 0.35, skill: 0.4 }, [node(cavern.at(hop - 3, 3), { w: 3 }), node(cavern.at(hop + 0.5, 4.4), { w: 2.6, jump: 'hold' }), ...VEIN.nodes(9, 1, VEIN.length - 0.5).map((n) => ({ ...n, w: 1, rail: true }))]);
  // the far wall of the hole: whoever comes too fast for the lip flies right across, and finds out that this works just as well
  k.alt('across', { from: 'brink', to: 'level', weight: 0.15, skill: 0.1 }, [node(cavern.at(brink - 1), { w: 6, jump: 'hold' }), ...cliffNodes(), ...tubeNodes(4, LATE - 6, 9, (s) => 180 * (1 - P.smooth((s - CORE_S - 34) / (LATE - CORE_S - 42))), 9)]);
  k.alt('vents', { from: 'counter', to: 'parked', weight: 0.35, skill: 0 }, [node(P.on(92.8, -16.6, 3), { w: 5 }), node(P.on(95.2, -20.6, 3), { w: 4 }), node(P.on(97.5, -23.9, 3), { w: 3.4 }), ...Array.from({ length: Math.round(DUCT.length / 8) }, (_, i): RouteNode => node(inDuct(4 + (i * (DUCT.length - 6)) / (Math.round(DUCT.length / 8) - 1)), { w: 3 })).map((n, i, all) => (i === all.length - 1 ? { ...n, air: true } : n)), node(park.at(6), { w: 9 })]);
  k.alt('saucers', { from: 'ramp', to: 'hopend', weight: 0.4, skill: 0.45 }, [node(gallery.at(gallery.length - 1.5), { w: 5, jump: 'hold' }), ...P.SAUCERS.flatMap((s) => [node(P.on(s.lon - 2.4, s.lat, s.h), { w: 5 }), node(P.on(s.lon + 1.8, s.lat, s.h), { w: 5, jump: 'hold' as const })]), node(P.on(233.4, -21.6, 0.2), { w: 7 })]);
  // straight on off the ramp, over the kerb and through the milk: no quicker, but whoever comes off the ramp too fast ends up there, and it is nobody's fault
  k.alt('milk', { from: 'ramp', to: 'dry', weight: 0.12, skill: 0 }, [node(gallery.at(gallery.length - 1.5), { w: 6, jump: 'glide' }), ...[[194, -28.2], [199, -27.4], [204, -26.8], [209, -26.4], [214, -26], [218.5, -25.4], [222.5, -24.8]].map(([lon, lat]) => { const u = P.up(lon, lat); return node(P.on(lon, lat, Math.max(P.POND.h, height(u))), { w: 5 }); })]);
  k.alt('rimleap', { from: 'rimrun', to: 'rimland', when: 'final', instead: true, settle: 3 }, [node(LEAP.at(0), { w: 8, jump: 'tap' }), node(orchard.at(5), { w: 8 })]);
  k.alt('cleftleap', { from: 'cleftrun', to: 'cleftland', when: 'final', instead: true, settle: 3 }, [node(SPAN.at(0), { w: 8, jump: 'tap' }), node(home.at(4), { w: 8 })]);
}
