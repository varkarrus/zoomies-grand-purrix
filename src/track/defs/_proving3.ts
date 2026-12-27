// Not a real track: laps that are three different places, with a run-up before the first and portals in between (k.laps, F.portal, style by lap). See tools/sim.ts.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';

export const track: TrackDef = {
  info: { ...INFO.school, id: '_proving3', name: 'Proving Ground III', laps: 3 },
  build() {
    const k = new TrackKit({ ...INFO.school, id: '_proving3', laps: 3 }, {
      looks: {
        film: { grade: { saturation: 0, contrast: 1.2, paper: 0.8 }, sky: { top: '#55565c', mid: '#b9b9b4', bottom: '#8d8d8d' }, fog: { color: '#a9a9a6' } },
        night: { sky: { top: '#0b1030', mid: '#2a3f7a', bottom: '#141a3a', stars: { amount: 1 }, disc: { dir: [0.4, 0.5, 0.6], size: 0.09, color: '#fff3cf', glow: 0.6, kind: 'moon' } }, sun: { dir: [0.4, 0.5, 0.6], color: '#a9c4ff', intensity: 0.45, shadow: '#1d1f57' }, ambient: { sky: '#5a6fc0', ground: '#2f2f5a', intensity: 0.4 }, fog: { color: '#1d2a5a' } },
      },
      wear: (c) => (c.lap === 1 ? 'film' : c.lap === 3 ? 'night' : ''), fade: 0.6, ambientFx: [{ kind: 'snow', amount: 1, look: 'night' }],
    });
    k.mat('floor0', { color: '#c98f5a', tex: 'planks' }); k.mat('floor1', { color: '#8fae5a', tex: 'grass' }); k.mat('floor2', { color: '#8f8f9f', tex: 'brick' }); k.mat('floor3', { color: '#3a6a9a', tex: 'tiles' }); k.mat('wall', { color: '#e8d8b8' });
    const door = (at: V3, rot: number): F.Door => ({ at, rot }); k.box(20, 2, 210, { mat: 'floor0', at: [0, -2, 65] });
    const nodes: RouteNode[] = [{ p: [0, 0, 0], w: 7 }, { p: [0, 0, 40], w: 7 }, { p: [0, 0, 80], w: 7 }, { p: [0, 0, 130], w: 6 }]; let last = door([0, 0, 150], 0);
    // three rings, each its own place: in at one end, out at the other
    ([[-300, 0, 0], [0, 40, 500], [300, 0, 0]] as V3[]).forEach((c, i) => {
      const P = Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * 300 * Math.PI / 180; return { p: [c[0] + Math.sin(a) * 90, c[1] + 6 * Math.sin(a * 2), c[2] + Math.cos(a) * 90 * (1 + i * 0.12)] as V3, w: 9 }; }); const road = k.road(P, { mat: `floor${i + 1}` }), R = road.nodes(12), a = R[0], b = R[R.length - 1];
      const inn = door(a.p, 90), x = P[12].p, y = P[11].p, out = door(b.p, Math.atan2(x[0] - y[0], x[2] - y[2]) * 180 / Math.PI), J = F.portal(k, last, inn, { round: true }); k.box(16, 24, 16, { mat: 'wall', at: [c[0], c[1] - 10, c[2]] });
      nodes.push(...J.slice(0, 1), { ...J[1], tag: `era${i + 1}` }, ...R.slice(1, -1)); last = out;
    });
    nodes.push(...F.portal(k, last, door([0, 0, -36], 0), { round: true })); nodes[nodes.length - 2].tag = 'end';
    k.light([-20, 6, 420], '#ffb14a', { radius: 30, intensity: 2, look: 'night' }); k.start([0, 0, 0], 0); k.items([0, 0, 60]); k.main(nodes); k.laps('era2', 'era3', 'end');
    return k.flyover({ from: [0, 60, 0], to: [0, 60, 10], lookFrom: [0, 0, 60], lookTo: [0, 0, 80], dur: 3 }).finish();
  },
};
