// Fifty-Foot Kittens, the way round: main road, other ways, start.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import type { Since } from './kaiju_fall.ts';
import { BRIDGE, DOCK, FINISH, HOLE, HOUSE, RUNWAY } from './kaiju_plan.ts';
import type { Roads } from './kaiju_road.ts';

export function routes(k: TrackKit, R: Roads): void {
  const B = R.boulevard.nodes(12), D = R.downtown.nodes(9), T = R.terraces.nodes(9), S = R.spiral.nodes(7), H = R.bridge.nodes(9), A = R.lineA.nodes(12), y = 14;
  const near = (N: RouteNode[], p: V3, tag: string): void => { N.reduce((a, b) => (Math.hypot(b.p[0] - p[0], b.p[1] - p[1], b.p[2] - p[2]) < Math.hypot(a.p[0] - p[0], a.p[1] - p[1], a.p[2] - p[2]) ? b : a)).tag = tag; };
  const i0 = B.findIndex((n) => n.p[0] > FINISH[0] + 4); near(D, [76, 0, -80], 'square'); near(S, [-147, 34.6, -90.5], 'gallery'); near(D, [76, 0, 90], 'fork'); near(D, [80, 0, 54], 'bend'); near(A, [80, 14, -92], 'line'); B[i0 - 1].tag = 'home'; /* beyond the end of the cable (x -76): a way must not join behind the cat */ near(B, [76, 0, 146], 'market');
  B[B.length - 1] = { p: [DOCK.x, 0, DOCK.from + 1], w: 8, jump: 'hold', tag: 'dock' };
  const L = R.lineB.nodes(12).slice(1, -1); L[L.length - 1].tag = 'front';
  k.main([{ p: FINISH, w: 9 }, ...B.slice(i0), { p: [DOCK.x, 0, DOCK.to - 3], w: 8 }, ...D.filter((n) => n.p[2] < DOCK.to - 8 || n.p[0] > 90), ...T.slice(1, -1), ...A.slice(0, -1), { p: [HOLE.from + 0.5, y, -74], w: 7, jump: 'hold' }, { p: [HOLE.to - 3, HOLE.sunk + 0.2, -74.2], w: 7 }, ...L,
    { p: [HOUSE.x0 + 1.4, y, -92], w: 7, climb: true }, { p: [HOUSE.x0 - 5, HOUSE.top, -92], w: 7 }, ...S.slice(1, -2), { p: [RUNWAY.x, 60, RUNWAY.edge - 9], w: 7.5, tag: 'top' }, { p: [RUNWAY.x, 60, RUNWAY.edge - 0.5], w: 7.5, jump: 'glide' },
    ...H.filter((n) => n.p[2] > 66), ...B.slice(1, i0)]);
}
export function goodies(k: TrackKit): void {
  k.start(FINISH, 90, { width: 11 });
  k.items([-22, 0, 180], 90); k.items([76, 0, 60 + 34], 180, { count: 4 }); k.items([92, 14, -92], 270); k.items([BRIDGE.x, 11.8, 118], 0, { count: 5 }); k.items([-238, 7.5, 104], 0, { count: 3 });
  // boxes on a house are there while the house lies, or stands, where it should
  const away = (name: string, there: Since, at: V3, dir: number, o: { count: number; gap?: number }): void => { k.mover(name, { solid: false, motion: (t, p, q, c) => { q.identity(); p.set(0, there(t, c) > 0 ? 0 : -900, 0); }, build: () => { k.items(at, dir, o); } }); };
  away('roof boxes', (_t, c) => (c.finalT < 0 ? 1 : 0), [-64, 32, -108], 270, { count: 3 }); away('tower boxes', (t, c) => (t <= 0 ? 1 : F.since(t, c, 'dominoes') - 2.3), [65, 7, -26], 180, { count: 2, gap: 5 });
  k.kibble([[20, 0, 180], [50, 0, 179.4], [70, 0, 166], [76, 0, 146]], 8); k.kibble([[63, 0, 130], [59, -5, 104], [57.6, -2, 90], [63, 0, 78]], 6);
  k.kibble([[76, 0, -84], [76, 0, -112]], 4); k.kibble([[82, 1, -150], [110, 1.6, -160], [140, 7, -142]], 7); k.kibble([[4, 16, -74], [-3, 18.4, -74], [-10, 16.5, -74]], 4);
  k.kibble([[-140, 36, -92], [-158, 41, -74], [-140, 47, -56], [-122, 51, -74]], 8); k.kibble([[-150, 50, 20], [-150, 40, 52]], 5); k.kibble([[-134, 39, 42], [-131.5, 27.8, 82], [-119, 11.3, 138], [-90, 3.9, 173]], 12);
  k.kibble([[37, 20.5, -108], [-14, 26.4, -109], [-66, 32, -108]], 6); k.kibble([[-216, 21, 42], [-235, 10, 80], [-238, 7.5, 120]], 7);
  for (const [x, z, y, d] of [[-100, 180, 0, 90], [97, -28.5, 0, 250]] as const) k.boostPad([x, y + 0.03, z], d, { w: 6 });
  k.flyover({ from: [-20, 26, 236], to: [60, 34, 150], lookFrom: [30, 8, 150], lookTo: [80, 10, 0], dur: 3.6 }, { from: [10, 62, 40], to: [-70, 74, 10], lookFrom: [60, 6, -90], lookTo: [-140, 40, -74], dur: 3.6 }, { from: [-104, 9, 196], to: [-84, 5, 184], lookFrom: [40, 14, 176], lookTo: [40, 10, 178], dur: 3 });
}
