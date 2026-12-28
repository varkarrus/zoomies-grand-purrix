// CLOUD NINE LIVES. A castle on a cloud, everything that flies between it and the bean farm a hundred units below, and one very large cat whose castle it is.
//
// One lap: down the runway of the courtyard and off its balcony (glide!) onto the back of the air mail; off its nose into the Cloud Bank, through the round door of the
// vault, down the rainbow to the farm; round the OUTSIDE of the vine that climbs the beanstalk (it pulls whoever runs on it); from the top leaf over two clouds that drift
// and three aeroplanes of a flying circus, wing to wing; up thunder alley, where lightning charges the road; three giant steps, and home through the back gate.
//
// Other ways (from -> to, what it asks, what it pays at 150 cc):
//   lost       gate -> bank      too short a leap lands among the lost luggage: no harm done                         -0.8 s
//   airdrop    deck -> rows      off the end of the right wing with the parcels, one long glide to the farm          2.9 s
//   overdraft  nose -> bow       hold on to the glide: over the roof of the bank                                      1.2 s
//   vine       pot -> drift 1    straight up the stalk, claws out                                                    1.5 s
//   banner     crown -> yellow   along the rope of the banner that the circus tows                                    1.5 s
//   drums      alley -> home     three thunder drums inside the bend (laps 1 and 2)                                   2.2 s
//
// The last lap: the two towers beside the castle were ears. She sits up, looks over the wall, and puts down her tail for everybody: from the second aeroplane one runs home
// along it (`tail`, instead of alley and steps). The red aeroplane, whose wing lay in its way, has gone to have a closer look at her.
//
// Everybody who flies sits where the runners pass: the pilots beside the road, a wing walker on each of the first two wings, the pilot of the air mail looking backwards.
//
// Files: cloud_plan (all places, in one), cloud_puffs (the shapes of clouds, roads of cloud), cloud_look (paints, light), cloud_castle, cloud_giant, cloud_planes, cloud_bank (and the
// drifting clouds), cloud_farm (and the stalk), cloud_storm, cloud_far (the sea of clouds), cloud_life (boxes, kibble, cats, signs, sounds, nets, flight before the start).
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { bank, flock, raft } from './cloud_bank.ts';
import { castle, steps } from './cloud_castle.ts';
import { farm, shoots, worn } from './cloud_farm.ts';
import { fleet, sea } from './cloud_far.ts';
import { giant } from './cloud_giant.ts';
import { life } from './cloud_life.ts';
import { mats, STYLE } from './cloud_look.ts';
import * as P from './cloud_plan.ts';
import { aces, banner, circus, mail, parcels } from './cloud_planes.ts';
import { cloudRoad, lane } from './cloud_puffs.ts';
import { storm } from './cloud_storm.ts';
const { COURT, BALCONY, MAIL, DECK, BANK, FARM, CROWN, TRUNK, node: n } = P;

/** The middle line of the vine: level where one steps on and off, steep in between. */
export const COIL = ((): V3[] => {
  const { r, thick, up } = P.COIL, y0 = FARM - thick, e = 0.2, v = 1 / (1 - e), rise = (u: number): number => (u < e ? v * u * u / (2 * e) : u > 1 - e ? 1 - v * (1 - u) * (1 - u) / (2 * e) : v * (u - e / 2));
  const ring = Array.from({ length: 25 }, (_, i): V3 => { const u = i / 24, a = (180 + 360 * u) * Math.PI / 180; return [TRUNK.x + Math.sin(a) * r, y0 + up * rise(u), TRUNK.z + Math.cos(a) * r]; });
  return [[TRUNK.x + 12, y0, TRUNK.z - r], ...ring, [TRUNK.x - 9, y0 + up, TRUNK.z - r], [TRUNK.x - 18, y0 + up - 0.1, TRUNK.z - r]];
})();
/** A pole with bends pulls in a box round all of it, and here somebody climbs up through the middle: so the pull is laid along it piece by piece. */
export function clinging(k: TrackKit, along: V3[], r: number, o: { mat?: string; reach: number; when?: (t: number, c: { finalT: number }) => boolean; ends?: [number, number] }): F.Pipe {
  const pipe = F.pipe(k, { along, r, mat: o.mat, outside: true, surf: 'slick', box: [[0, -900, 0], [1, -899, 1]] }), [e0, e1] = o.ends ?? [0, 0];
  for (let i = 0; i < along.length - 1; i++) {
    const a = along[i], b = along[i + 1], d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), yaw = Math.atan2(d[0], d[2]) * 180 / Math.PI, pitch = -Math.asin(d[1] / l) * 180 / Math.PI, x0 = i === 0 ? e0 : 2, x1 = i === along.length - 2 ? e1 : 2, m = (l + x1 - x0) / 2;
    k.zone('gravity', [a[0] + d[0] / l * m, a[1] + d[1] / l * m, a[2] + d[2] / l * m], [2 * (r + o.reach), 2 * (r + o.reach), l + x0 + x1], { rot: [pitch, yaw, 0], out: false, when: o.when, axis: along.slice(Math.max(0, i - 1), i + 3).map((p) => k.toWorld(p)) });
  }
  return pipe;
}
/** Where the top side of a pole is, in its own degrees: it carries its "up" along, and in a spiral that one turns. */
export const topOf = (pipe: F.Pipe, s: number): number => Math.atan2(pipe.at(s, 90).up[1], pipe.at(s, 0).up[1]) * 180 / Math.PI;

/** Her tail: hangs down like a pillar of cloud for two laps, then comes up under the wing of the second aeroplane. It only pulls once it lies still. */
function tail(k: TrackKit): F.Pipe {
  const root = P.last(P.TAIL.along), pipe = clinging(k, P.TAIL.along, P.TAIL.r, { reach: 6, when: (_t, c) => c.finalT > P.WAKE.tail, ends: [0, -3] });
  k.mover('tail', { motion: (t, p, q, c) => { p.set(...root); const down = 1 - F.ease(P.WAKE.lift, P.WAKE.tail, c.finalT); q.setFromAxisAngle({ x: 1, y: 0, z: 0 } as never, down * (1.2 + 0.05 * Math.sin(t * 0.9))); }, build: () => {
    k.tube(P.TAIL.along.map((q): V3 => [q[0] - root[0], q[1] - root[1], q[2] - root[2]]), P.TAIL.r, { mat: 'fur', sides: 28, surf: 'slick' }); const [x, y, z] = P.TAIL.along[0]; k.ball(P.TAIL.r * 0.99, { mat: 'fur', at: [x - root[0], y - root[1], z - root[2]], surf: 'slick', seg: 22 });
  } });
  return pipe;
}

export const track: TrackDef = {
  info: INFO.cloud,
  build() {
    const k = new TrackKit(INFO.cloud, STYLE); mats(k); sea(k); fleet(k); castle(k); steps(k); giant(k); mail(k); circus(k); banner(k); parcels(k); aces(k); cloudRoad(k, P.LOST); bank(k); lane(k, P.RAINBOW, { mat: 'rainbow' }); farm(k);
    const vine = clinging(k, COIL, P.COIL.thick, { mat: 'vine', reach: 5 }), end = vine.length, wound = (s: number): number => topOf(vine, s) - 360 * F.ease(24, end - 44, s); worn(k, vine, wound, 3, end - 2); shoots(k, vine, wound);
    P.DRIFT.forEach(({ c, l, w }, i) => { const a = c.yaw * Math.PI / 180; k.mover(`drift ${i}`, { motion: (t, p, q) => { const x = 5 * Math.sin(t * 0.8 + i * 2.2); p.set(c.x + Math.cos(a) * x, c.y + 0.5 * Math.sin(t * 1.1 + i), c.z - Math.sin(a) * x); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, a); }, build: () => { raft(k, l, w); flock(k, i); } }); });
    storm(k); const fur = tail(k);

    const wing = (i: number): RouteNode[] => { const { c, span } = P.WINGS[i], h = span / 2; return [n(c, -h + 16, 0, c.y, { w: 4.5 }), n(c, h - 1.5, 0, c.y, { w: 4.5, jump: 'hold', tag: ['yellow', 'blue', 'red'][i] })]; };
    k.main([
      n(COURT, 0, 0, 120, { w: 9 }), n(COURT, 22, 0, 120, { w: 9 }), n(COURT, 40, 0, 120, { w: 9, tag: 'gate' }), n(COURT, BALCONY - 1.5, 0, 120, { w: 9, jump: 'glide', tag: 'balcony' }),
      n(COURT, BALCONY + 14, -1, 125.5, { air: true }), n(COURT, BALCONY + 34, -3, 122, { air: true }), n(COURT, BALCONY + 60, -6, 111, { air: true }),
      n(MAIL, -20, 0, MAIL.y, { w: 5, tag: 'deck' }), n(MAIL, 0, 0, MAIL.y, { w: 5 }), n(MAIL, DECK.nose - 1.5, 0, MAIL.y, { w: 5, jump: 'hold', tag: 'nose' }),
      n(BANK, -46, 0, 97.4, { air: true }), n(BANK, -36, 0, 96.4, { air: true }), n(BANK, -24, 0, 88, { air: true }), n(BANK, -12, 0, 73, { air: true }), n(BANK, -3, 0, BANK.y, { w: 9, tag: 'bank' }), n(BANK, 8, 0, BANK.y, { w: 9 }), n(BANK, 22, 0, BANK.y, { w: 7, tag: 'porch' }), n(BANK, 42, 0, BANK.y, { w: 7 }), n(BANK, 60, 0, BANK.y, { w: 5.6 }),
      ...P.nodes(P.RAINBOW).filter((_, i) => i % 2 === 0 || i === P.RAINBOW.length - 1).map((q, i) => (i === 6 ? { ...q, tag: 'bow' } : q)), ...P.nodes(P.ROWS).slice(1, -2),
      ...vine.nodes({ deg: wound, every: 6, w: 3.5 }).map((q, i) => (i === 0 ? { ...q, tag: 'root' } : q)),
      n(CROWN, 18, 0, 72, { tag: 'crown' }), n(CROWN, 31, 0, 72), n(CROWN, P.LEAF - 1.5, 0, 73.2, { jump: 'hold', tag: 'leaf' }),
      ...P.DRIFT.flatMap(({ c, l }, i): RouteNode[] => [n(c, -l + 14, 0, c.y, { w: 7 }), n(c, l - 1.5, 0, c.y, { w: 7, jump: 'hold', tag: `drift${i}` })]),
      ...wing(0), ...wing(1), ...wing(2), n(P.ALLEY[0], 13, 0, P.ALLEY[0].y, { w: 7, tag: 'alley' }), ...P.nodes(P.ALLEY).slice(2, -1),
      ...Array.from({ length: P.STAIRS.n }, (_, i): RouteNode[] => [n(P.FOOT, i * P.STAIRS.run - 7, 0, P.FOOT.y + i * P.STAIRS.rise, { w: 8, jump: 'hold', ...(i ? {} : { tag: 'steps' }) }), n(P.FOOT, i * P.STAIRS.run + 3, 0, P.FOOT.y + (i + 1) * P.STAIRS.rise, { w: 8 })]).flat(),
      ...P.nodes(P.HOME), n(COURT, -20, 0, 120, { w: 9, tag: 'home' }),
    ]);
    for (const f of [27, 50]) k.boostPad(P.at(BANK, f, 0, BANK.y + 0.25), BANK.yaw, { w: 6 }); for (const i of [3, 8, 13, 18]) { const q = P.RAINBOW[i], b = P.RAINBOW[i + 1]; k.boostPad([q.x, q.y + 0.08, q.z], [Math.atan2(q.y - b.y, Math.hypot(b.x - q.x, b.z - q.z)) * 180 / Math.PI, q.yaw, q.bank], { w: 5, l: 5.6 }); }

    // not where the vine turns one upside down, nor just before the leaf: at 0.3 and 0.7 every third fast cat flew off. And a little aside, where the cats really run
    for (const [f, side] of [[0.14, -12], [0.5, 9]]) { const u = end * f, q = vine.at(u, wound(u) + side, 0.2); k.boostPad(q.at, q.rot, { w: 3.4, l: 6 }); }

    const L = P.nodes(P.LOST), { wing: W, field: B } = P.DROP, face = { ...TRUNK, yaw: P.PAWS };
    k.alt('lost', { from: 'gate', to: 'bank', weight: 0.3, skill: 0 }, [n(COURT, 52, -7, 120, { w: 4 }), n(COURT, BALCONY - 0.4, -9, 120, { w: 4, air: true }), { p: [100, 72, 5], w: 7 }, ...L.slice(3, -1), { ...L[L.length - 1], jump: 'glide' }]);
    k.alt('airdrop', { from: 'deck', to: 'rows', weight: 0.35, skill: 0.6 }, [n(MAIL, -8, 0, 94, { w: 4 }), n(MAIL, 2, -5, 94, { w: 3.5, slow: 0.8 }), n(MAIL, 6, -16, 94, { w: 4, slow: 0.85 }), n(MAIL, 6, -31, 94, { w: 4, jump: 'glide' }), ...[[0.08, 99], [0.22, 92], [0.44, 78], [0.67, 62], [0.89, 32]].map(([f, y]): RouteNode => ({ p: [W.x + (B.x - W.x) * f, y, W.z + (B.z - W.z) * f], air: true })), { p: P.p3(B), w: 7 }, ...([[236, 216], [238.5, 230], [235, 242], [226, 250]] as const).map(([x, z]): RouteNode => ({ p: [x, FARM, z], w: 6 }))]);
    k.alt('overdraft', { from: 'nose', to: 'bow', weight: 0.3, skill: 0.5 }, [n(MAIL, DECK.nose - 0.6, 1, 94, { jump: 'glide' }), n(BANK, -40, 5, 98, { air: true }), n(BANK, -20, 10, 95, { air: true }), n(BANK, 10, 9, 90, { air: true }), n(BANK, 43, 5, 84, { air: true }), n(BANK, 66, 0, 73, { air: true }), { p: P.p3(P.RAINBOW[8]), w: 6 }]);
    k.alt('vine', { from: 'pot', to: 'drift0', weight: 0.4, skill: 0.5 }, [{ p: P.PATH[1], w: 4 }, { p: P.PATH[2], w: 4 }, n(face, 10.6, 0, FARM, { w: 3.5, climb: true }), ...P.TOP.map((p, i, l): RouteNode => ({ p, w: 5, ...(i === l.length - 1 ? { jump: 'hold' as const } : {}) })), n(P.DRIFT[0].c, -4, 3, P.DRIFT[0].c.y, { w: 6 })]);
    k.alt('banner', { from: 'crown', to: 'yellow', weight: 0.4, skill: 0.5 }, [{ p: [177, 72, 251.6], w: 4 }, { p: [168.5, 72, 249.4], w: 3, jump: 'tap' }, { p: [158, 73.1, 245.3], w: 2, rail: true }, ...P.BANNER.slice(1, -1).map((p): RouteNode => ({ p, w: 2, rail: true })), { p: P.last(P.BANNER), w: 2, air: true }, n(P.WINGS[0].c, 4, 0, P.WINGS[0].c.y, { w: 4 })]);
    // each drum is a landing of its own, so that whoever is up in the air knows which one comes next
    const beats = P.DRUMS.flatMap((d, i): RouteNode[] => { const to = i < 2 ? P.DRUMS[i + 1].at : P.at(P.FOOT, 54), l = Math.hypot(to[0] - d.at[0], to[2] - d.at[2]), ex = (to[0] - d.at[0]) / l, ez = (to[2] - d.at[2]) / l, y = d.at[1] + 0.2, far = d.r - 3.6; return [{ p: [d.at[0] - ex * 3, y, d.at[2] - ez * 3], w: 5 }, { p: [d.at[0] + ex * far, y, d.at[2] + ez * far], w: 5, air: true }]; });
    k.alt('drums', { from: 'alley', to: 'home', weight: 0.4, skill: 0.6, when: 'early' }, [...P.nodes(P.SHOULDER).slice(1).map((q, i, l): RouteNode => ({ ...q, w: 4, ...(i === l.length - 1 ? { jump: 'tap' as const } : {}) })), ...beats, n(P.FOOT, 2.65 * P.STAIRS.run, 0, 118.6, { w: 6 }), ...P.nodes(P.HOME).slice(3)]);
    k.alt('tail', { from: 'blue', to: 'home', when: 'final', settle: P.WAKE.ready, instead: true, weight: 1 }, [...fur.nodes({ from: 5, to: fur.length - 4, deg: (s) => topOf(fur, s), every: 9, w: 4 }), { p: [-24, 120, 4], w: 7 }]);

    life(k, vine, wound); k.start([0, 120.3, 0], 90, { width: 11 }); return k.killBelow(-20).finish();
  },
};
