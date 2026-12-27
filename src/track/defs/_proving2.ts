// Not a real track: a regression course for the machinery of src/track/feats.ts (pipes, planets, portals, kick turns, floods and the rest). See tools/sim.ts.
import type { RouteNode, TrackDef } from '../../core/types.ts';
import * as F from '../feats.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';

export const track: TrackDef = {
  info: { ...INFO.school, id: '_proving2', name: 'Proving Ground II', laps: 3 },
  build() {
    const k = new TrackKit({ ...INFO.school, id: '_proving2', laps: 3 }, {
      mist: { floor: 0, low: -1, top: 6, density: 0.05, box: [-300, -260, 330, 260] },
      looks: { dusk: { sky: { top: '#5a3a8a', mid: '#ff9a5a', bottom: '#c0607a' }, sun: { dir: [0.9, 0.16, 0.2], color: '#ffb070', intensity: 0.9 }, ambient: { sky: '#c08ad0', ground: '#a0607a' }, fog: { color: '#e08a7a' }, mist: { density: 0 } } },
      wear: (c) => ['', 'dusk', F.ease(0.3, 0.8, c.race)],
    });
    k.mat('floor', { color: '#c98f5a', tex: 'planks' }); k.mat('sticky', { color: '#ffd34d', surf: 'sticky' }); k.mat('wall', { color: '#8899aa' }); k.mat('rock', { color: '#c0563a', color2: '#7a2f2a', tex: 'brick', double: true }); k.mat('moon', { color: '#d8d4c4', tex: 'dots', color2: '#b9b29a' });
    k.mat('stalk', { color: '#5fae4a', tex: 'stripes', color2: '#3f8a38' }); k.mat('pad', { color: '#d23b5a', tex: 'dots', color2: '#f0708a' }); k.mat('disc', { color: '#1b1b22', color2: '#3a3a48', tex: 'stripes' }); k.mat('water', { color: '#3f8fd8', color2: '#9fd8ff', shade: 'water', alpha: 0.8 }); k.mat('foam', { color: '#f4fbff' });

    // A: the start, a brook with a current, and over the edge into the geyser
    k.box(26, 2, 60, { mat: 'floor', at: [0, -2, 10] }); k.box(26, 2, 100, { mat: 'floor', at: [0, -2, 130] });
    k.mover('trapdoor', { motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? 0 : -60 * F.ease(0, 2, c.finalT), 60); q.identity(); }, build: () => { k.box(26, 2, 40, { mat: 'wall', at: [0, -2, 0] }); } }); // gone on the last lap: the plank beside it is the only road then
    k.mover('plank', { motion: (_t, p, q, c) => { p.set(20, c.finalT < 0 ? -60 : -60 + 60 * F.ease(0, 2, c.finalT), 60); q.identity(); }, build: () => { k.box(14, 2, 60, { mat: 'sticky', at: [0, -2, 0] }); } });
    F.water(k, 'brook', { at: [0, 120], size: [26, 40], level: (t) => 0.35 + 0.2 * Math.sin(t * 0.5), mat: 'water', deep: false, flow: [6, 0, 0] });
    k.road(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI / 2; return { p: [0, -10 + 10 * Math.cos(a), 180 + 10 * Math.sin(a)] as [number, number, number], w: 10, up: [0, Math.cos(a), Math.sin(a)] as [number, number, number] }; }), { mat: 'sticky', surf: 'sticky', thick: 0.6, step: 1 });
    const shaft = F.pipe(k, { along: [[0, -10, 204], [0, -60, 204], [0, -110, 204], [0, -140, 216], [0, -152, 246], [0, -152, 300]], r: 14, mat: 'rock', up: [0, 0, 1] });
    for (let s = 35; s < 150; s += 14) { const q = shaft.at(s, s * 5 + 40); k.group({ at: q.at, rot: q.rot }, () => k.ball(1.4, { mat: 'wall', at: [0, 0.6, 0] })); }
    { const q = shaft.at(60, F.ease(20, 80, 60) * 90); k.group({ at: q.at, rot: q.rot }, () => { k.items([0, 0, 0], 0, { gap: 2 }); k.boostPad([0, 0.05, 20], 0); }); }

    // B: out of the portal, once round a small planet, along a beanstalk, two kick turns, a record, and home through a flood
    const P = F.portal(k, { at: [0, -166, 296] }, { at: [-193, 0, 330], rot: 180 }, { round: true });
    k.box(12, 2, 85, { mat: 'floor', at: [-193, -2, 294.5] }); const planet = F.planet(k, { at: [-200, -30, 250], r: 30, reach: 12, power: 0.6 }); k.ball(30, { mat: 'moon', at: [-200, -30, 250], seg: 48 });
    const round: RouteNode[] = Array.from({ length: 23 }, (_, i) => { const a = ((i + 1.5) / 24.6) * Math.PI * 2, x = 7 * Math.cos((i / 22) * Math.PI) / 30, q = Math.sqrt(1 - x * x); return planet.towards([x, Math.cos(a) * q, -Math.sin(a) * q], { w: 4 }); });
    k.box(12, 2, 70, { mat: 'floor', at: [-207, -2, 213.5] }); const stalk = F.pipe(k, { along: [[-207, -7, 180], [-207, -7, 20]], r: 7, mat: 'stalk', outside: true });
    k.box(90, 2, 110, { mat: 'floor', at: [-230, -2, -32] }); k.box(12, 2, 14, { mat: 'floor', at: [-207, -2, 20] });
    const one = F.kickTurn(k, { at: [-207, 0, -48], from: 180, turn: 90, mat: 'pad' }), two = F.kickTurn(k, { at: [-255, 0, -48], from: 270, turn: -90, mat: 'pad', road: 4 });
    F.record(k, 'record', { at: [-254.5, 0, -120], r: 33, rpm: 3, last: -3, mat: 'disc' }); k.torus(34, 0.6, { mat: 'wall', at: [-254.5, -0.6, -120], solid: false });
    const home = k.road([{ p: [-254.5, 0, -152], w: 9 }, { p: [-254, 0, -170], w: 9 }, { p: [-235, 0, -210], w: 9 }, { p: [-180, 0, -230], w: 9 }, { p: [-110, 0, -235], w: 9 }, { p: [-40, 0, -200], w: 9 }, { p: [-2, 0, -90], w: 9 }, { p: [0, 0, -18], w: 9 }], { mat: 'floor' });
    F.mirror(k, { at: [-150, 0, -221], rot: 180, w: 36, h: 14, stretch: [0.7, 1.5, 1] });
    k.zone('size', [-215, 5, -220], [30, 20, 30], { power: 0.5 }); k.zone('size', [-60, 5, -212], [30, 20, 40], { power: 1.8 }); k.zone('size', [0, 5, -40], [30, 20, 20], { power: 1 });
    F.flood(k, 'wave', { along: [[-254, 0, -170], [-235, 0, -210], [-180, 0, -230], [-110, 0, -235], [-40, 0, -200], [-5, 0, -110]], half: 9, start: 24, mat: 'water', foam: 'foam', float: () => k.cyl(3, 0.6, { mat: 'pad', at: [0, -0.1, 0] }) });
    F.chaser(k, 'ghost', { who: 'last', lead: -14, speed: 30, den: 20, when: (t) => t > 6, hazard: { kind: 'spin', radius: 2.5 }, avoid: 4, pose: (t, p) => { p.y = 3 + Math.sin(t * 3); }, build: () => k.ball(2.5, { mat: 'foam' }) });

    k.start([0, 0, 0], 0); k.items([0, 0, 25]); F.remember(k, 'past', [0, 3, 110], [26, 6, 2]);
    k.main([{ p: [0, 0, 0], w: 8 }, { p: [0, 0, 30], w: 8, tag: 'fork' }, { p: [0, 0, 60], w: 8 }, { p: [0, 0, 92], w: 8, tag: 'join' }, { p: [0, 0, 140], w: 8 }, { p: [0, 0, 178], w: 7 }, { p: [0, -3, 187], w: 6, up: [0, 0.7, 0.7] }, ...shaft.nodes({ from: 6, deg: (s) => F.ease(20, 80, s) * 90 - F.ease(90, 150, s) * 90, every: 6, w: 5 }).slice(0, -2), ...P, { p: [-193, 0, 300], w: 4.5 }, { p: [-193, 0, 270], w: 4.5 }, ...round, { p: [-207, 0, 230], w: 4.5 }, { p: [-207, 0, 186], w: 4.5 }, ...stalk.nodes({ from: 4, to: 156, deg: (s) => F.ease(10, 150, s) * 360, every: 5, w: 3.5 }), { p: [-207, 0, 14], w: 6 }, { p: [-207, 0, -15], w: 5 },
      ...one.nodes.slice(0, -1), ...two.nodes, { p: [-254.5, 0, -120], w: 9 }, ...home.nodes(12)]);
    k.alt('plank', { from: 'fork', to: 'join', when: 'final', instead: true }, [{ p: [18, 0, 42], w: 4 }, { p: [20, 0, 60], w: 5 }, { p: [18, 0, 78], w: 4 }]);
    return k.flyover({ from: [0, 60, 0], to: [0, 60, 10], lookFrom: [0, 0, 60], lookTo: [0, 0, 80], dur: 3 }).finish();
  },
};
