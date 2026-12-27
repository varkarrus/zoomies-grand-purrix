// Not a real track: a round stage with everybody from src/cats/stars.ts on it, for looking at them in the light of the game and for measuring what they cost.
//   node tools/look.mjs _stars <outdir> cam:0,6,30,0,2,0        /?track=_stars
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { STAR_IDS } from '../../cats/stars.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';

const info = { ...INFO.kitchen, id: '_stars', name: 'The Green Room', laps: 3 }, WALKERS = STAR_IDS.filter((id) => id.startsWith('student')), REST = STAR_IDS.filter((id) => !WALKERS.includes(id) && id !== 'nosfuratu');

export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, {}), R = 62; k.mat('floor', { color: '#c9a06a', tex: 'planks' }); k.mat('road', { color: '#7f8fae', tex: 'tiles' }); k.mat('stage', { color: '#a8506a' });
    k.box(200, 2, 200, { mat: 'floor', at: [0, -2, 0] }); k.box(40, 1.2, 14, { mat: 'stage', at: [0, 0, -6] });
    const ring = k.road(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return { p: [Math.sin(a) * R, 0.06, Math.cos(a) * R] as V3, w: 9 }; }), { mat: 'road', closed: true }), nodes: RouteNode[] = ring.nodes(14);
    REST.forEach((id, i) => k.star(id, id, { at: [((i % 8) - 3.5) * 3.6, i < 8 ? 1.2 : i < 16 ? 0 : 1.2, i < 8 ? -4 : i < 16 ? 4 : -9] }));
    WALKERS.forEach((id, i) => k.star(id, id, { path: [[-24, 0, 8 + i * 1.6], [24, 0, 8 + i * 1.6], [24, 0, 22 + i * 1.2], [-24, 0, 22 + i * 1.2]], speed: 12, start: i * 0.35 }));
    k.star('lord', 'nosfuratu', { at: [0, 0, -26] });
    k.start([0, 0.06, R], 90); k.items([R, 0.06, 0], 0); k.main(nodes); return k.flyover({ from: [0, 14, 60], to: [10, 10, 40], lookFrom: [0, 2, 0], lookTo: [0, 2, -8], dur: 5 }).finish();
  },
};
