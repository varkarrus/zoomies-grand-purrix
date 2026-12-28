// Raining Cats, part 10: boxes, treats, streams that push, and the first look from above.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { PAD } from './noir_look.ts';
import { ALLEY, basin, CLUB, FLIGHT, HARD, IN, LANE, LINE, NEXT, QUAY, rain, ROPE, STREET } from './noir_plan.ts';
import { cabs } from './noir_ways.ts';
import { stream, taxi, taxiSign } from './noir_town.ts';

export function life(k: TrackKit): void {
  // the inner line of the last lap
  cabs(k).forEach((q, i) => F.float(k, `cab${i}`, { at: [q.at[0], -6.6, q.at[2]], rot: q.yaw, level: basin, draft: 0, bob: 0.12, build: () => { for (const z of [-5.7, 5.7]) { k.group({ at: [0, -1.38, z] }, () => taxi(k)); taxiSign(k, [0, -1.38, z], 0, 'BOAT'); } k.blocker(4, 0.5, 23, { at: [0, 1.78, 0], surf: 'road' }); } }));
  const boxes = (at: V3, dir: number, count = 5, gap = 2.8): void => { k.items(at, dir, { count, gap }); };
  boxes([212, 4, -80], 0); boxes(LANE.at('market'), -90); boxes(LANE.at('rise'), -90, 4); boxes([ROPE.x, ROPE.top, -36], 180); boxes([NEXT.x0 + 9, NEXT.y, NEXT.z], 90, 4); boxes([IN[0] + 26, CLUB.at('band')[1] + 0.9, IN[2]], 90); boxes(QUAY.at('quay'), 0);
  k.boostPad([LINE[0] + 44, 4, LINE[2]], 90, { w: 6, l: 7, ...PAD }); const up = ALLEY.pts.find((q) => q.p[2] < 10)?.p ?? ALLEY.at('foot'); k.boostPad([up[0], up[1] + 0.04, up[2]], [-2.2, 180, 0], { w: 6, l: 7, ...PAD });
  for (const [w, a, b, n] of [[STREET, 'crossing', 'gate', 8], [LANE, 'low', 'market', 5], [LANE, 'fish', 'rise', 9], [FLIGHT, 'landing', 'roofs', 7], [ALLEY, 'alley', 'foot', 5]] as const) k.kibble(w.part(a, b).map((q) => q.p), n);
  // from the second lap on the gutters run: with the race along the kerbs of Main Street, across it at the crossing, and down both ends of the lane, where only the pavements stay dry
  const heavy = (t: number, c: MotionContext): boolean => rain(t, c) > 0.4; k.zone('current', [148, 5, -127.7], [60, 3, 4.6], { dir: [8, 0, 0], when: heavy }); k.zone('current', [217.7, 4, -56], [4.6, 4, 56], { dir: [0, 0, 8], when: heavy }); k.zone('current', [212, 5, -43], [24, 4, 8], { dir: [5, 0, 0], when: heavy });
  k.zone('current', [-104, -5, 64.8], [48, 16, 5], { dir: [5, 0, 0], when: heavy });
  // the gutter under the arch takes everybody along who gets into it; the one on the fire escape comes down where one wants to go up, on the left half only
  const [fx, fy, fz] = LANE.at('fish'), ax = LANE.at('arch')[0]; stream(k, LANE.part('fish', 'arch'), 4.7, 2); k.zone('current', [(fx + ax) / 2 - 6, fy + 1, fz + 4.7], [fx - ax + 12, 5, 4.4], { dir: [-9, 0, 0], when: heavy });
  const [lx, ly, lz] = FLIGHT.at('landing'), rx = FLIGHT.at('roofs')[0]; stream(k, FLIGHT.part('landing', 'roofs'), 3.6, 1.8); k.zone('current', [(lx + rx) / 2, ly + 6, lz - 3.6], [rx - lx, 16, 3.8], { dir: [-6, 0, 0], when: heavy });
  // on the last lap the alley empties itself into the harbour, down the middle of the road
  stream(k, [...HARD.part('sandbags', 'top')].reverse(), 0, 2.6); k.zone('current', [HARD.at('top')[0], 4, 58], [5, 6, 40], { dir: [0, 0, 6], when: (_t, c) => c.finalT >= 0 });
  // the edge of the roof: a little further back and lower, so that the whole town is in the picture
  k.zone('camera', [-70, 46, NEXT.z], [50, 40, 26], { cam: { dist: 1.2, fov: 1.08, pitch: 5 } });
  k.flyover({ from: [104, 27, -122], to: [158, 17, -122], lookFrom: [176, 6, -122], lookTo: [214, 9, -92], dur: 3 }, { from: [250, 40, 150], to: [150, 26, 160], lookFrom: [200, 0, 90], lookTo: [60, -4, 110], dur: 3 }, { from: [-90, 70, -170], to: [-50, 48, -160], lookFrom: [0, 20, -120], lookTo: [40, 12, -122], dur: 3 });
}
