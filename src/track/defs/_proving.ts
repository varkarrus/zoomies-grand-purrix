// Not a real track: a regression course for the unusual things (loops, movers, cannons, wind, ice, chimneys). See tools/sim.ts.
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';

export const track: TrackDef = {
  info: { ...INFO.school, id: '_proving', name: 'Proving Ground' },
  build() {
    const k = new TrackKit({ ...INFO.school, id: '_proving' }, {});
    k.mat('floor', { color: '#c98f5a' }); k.mat('sticky', { color: '#ffd34d', surf: 'sticky' }); k.mat('ice', { color: '#cfefff', surf: 'ice' }); k.mat('wall', { color: '#8899aa' }); k.mat('sisal', { color: '#d9b27c', surf: 'scratch' });
    k.box(24, 2, 160, { mat: 'floor', at: [0, -2, 40] }); // z -40..120
    // a full loop, drifting sideways by 14 units
    const loop: { p: V3; w: number; up: V3 }[] = []; const R = 16; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; loop.push({ p: [-(i / 16) * 14, R - Math.cos(a) * R, 120 + Math.sin(a) * R], w: 6, up: [0, Math.cos(a), -Math.sin(a)] }); }
    const lp = k.road(loop, { mat: 'sticky', surf: 'sticky', thick: 0.6, step: 1 });
    k.box(24, 2, 60, { mat: 'floor', at: [-14, -2, 150] }); // z 120..180
    // moving platform over a gap (z 180..230)
    k.mover('ferry', { motion: (t, p, q) => { p.set(-14, 0, 205 + Math.sin(t * 1.1) * 14); q.identity(); }, build: () => { k.box(12, 1, 18, { mat: 'wall', at: [0, -1, 0] }); } });
    k.box(24, 2, 40, { mat: 'floor', at: [-14, -2, 252] }); // z 232..272
    k.zone('cannon', [-14, 2, 268], [20, 6, 4], { path: [[-30, 30, 290], [-80, 34, 260], [-110, 12, 190], [-114, 1, 150]], power: 2.6 });
    // ice bend back
    const road = k.road([{ p: [-114, 0, 170], w: 9 }, { p: [-114, 0, 110], w: 9 }, { p: [-112, 0, 60], w: 9 }, { p: [-90, 0, 10], w: 9 }, { p: [-90, 0, -30], w: 8 }], { mat: 'ice', surf: 'ice' });
    // chimney or stairs up to height 18
    k.box(30, 2, 60, { mat: 'floor', at: [-90, -2, -60] }); k.box(12, 18, 10, { mat: 'wall', at: [-84, 0, -95] }); k.box(12, 14, 4, { mat: 'wall', at: [-84, 6, -80] }); k.box(12, 18, 20, { mat: 'wall', at: [-97, 0, -110] }); k.wedge(10, 18, 50, { mat: 'floor', at: [-97, 0, -75], rot: 180 });
    k.box(100, 2, 26, { mat: 'floor', at: [-46, 16, -112] }); // x -96..4, top at 18
    k.zone('wind', [0, 10, -80], [30, 50, 60], { dir: [0, 90, 0] });
    // things to dodge on the first straight: a swinging blade and a pair of stomping feet; then a conveyor belt
    k.mover('blade', { motion: (t, p, q) => { p.set(Math.sin(t * 1.7) * 7, 1.2, 62); q.identity(); }, solid: false, hazard: { kind: 'spin', radius: 1.6 }, build: () => { k.ball(1.6, { mat: 'wall' }); } });
    k.mover('stomp', { motion: (t, p, q) => { p.set(3, Math.max(0, Math.sin(t * 2.5) * 9), 92); q.identity(); }, solid: false, hazard: { kind: 'squash', radius: 3.2, when: (t) => Math.sin(t * 2.5) < 0.3 }, build: () => { k.box(6, 3, 6, { mat: 'wall' }); } });
    k.box(8, 0.1, 40, { mat: 'wall', at: [-14, 0, 150], surf: { type: 'road', push: [0, 0, 12] } });
    // a bridge that only comes down for the final lap: straight over the corner after the stairs
    k.mover('bridge', { motion: (_t, p, q, c) => { p.set(-14, 17 + (c.finalT < 0 ? 40 : Math.max(0, 40 - c.finalT * 20)), -96); q.identity(); }, build: () => { k.box(44, 1, 7, { mat: 'sisal' }); } });
    k.start([0, 0, 0], 0); k.items([0, 0, 30]);
    const S = [...lp.nodes(6)].slice(1, -1);
    k.main([{ p: [0, 0, 0], w: 7 }, { p: [0, 0, 40], w: 7 }, { p: [0, 0, 80], w: 7 }, { p: [0, 0, 118], w: 5 }, ...S, { p: [-14, 0, 122], w: 5 }, { p: [-14, 0, 150], w: 6 }, { p: [-14, 0, 176], w: 4, jump: 'hold' }, { p: [-14, 0, 205], w: 3, jump: 'hold' }, { p: [-14, 0, 236], w: 5 }, { p: [-14, 0, 258], w: 5 },
      { p: [-14, 1, 268], air: true }, { p: [-30, 30, 290], air: true }, { p: [-80, 34, 260], air: true }, { p: [-110, 12, 190], air: true }, { p: [-114, 0, 150], w: 7 }, ...road.nodes(12).slice(3), { p: [-93, 0, -44], w: 6, tag: 'fork' }, { p: [-97, 0, -52], w: 4 }, { p: [-97, 18, -100], w: 4 }, { p: [-90, 18, -110], w: 6 }, { p: [-70, 18, -112], w: 8, tag: 'join' }, { p: [-30, 18, -112], w: 8 }, { tag: 'edge', p: [-8, 18, -108], w: 7 }, { p: [0, 18, -101], w: 5, jump: 'glide' }, { p: [0, 0, -34], w: 6 }]);
    k.alt('chimney', { from: 'fork', to: 'join', skill: 0.4 }, [{ p: [-84, 0, -60], w: 4 }, { p: [-84, 0, -80], w: 3, jump: 'hold' }, { p: [-84, 3.5, -89.4], climb: true }, { p: [-84, 7, -89.4], jump: 'hold' }, { p: [-84, 10, -82.6], climb: true }, { p: [-84, 11.5, -82.6], jump: 'hold' }, { p: [-84, 14, -89.4], climb: true }, { p: [-84, 18, -91], w: 4 }, { p: [-82, 18, -103], w: 5 }]);
    k.alt('bridge', { from: 'join', to: 'edge', when: 'final', settle: 2, weight: 0.8 }, [{ p: [-52, 18, -107], w: 4 }, { p: [-35, 18, -98.5], w: 3 }, { p: [-22, 18, -97.5], w: 3 }, { p: [-13, 18, -102], w: 3 }]);
    return k.flyover({ from: [0, 60, 0], to: [0, 60, 10], lookFrom: [0, 0, 60], lookTo: [0, 0, 80], dur: 3 }).finish();
  },
};
