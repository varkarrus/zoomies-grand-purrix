// PURRMAFROST. Best served cold.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { BLAST, cave } from './ice_cave.ts';
import { game } from './ice_game.ts';
import { cavern, kerb, land, lane, pad } from './ice_land.ts';
import { C, mats, STYLE, ZONES } from './ice_look.ts';
import * as P from './ice_plan.ts';
import { penguins } from './ice_penguins.ts';
import { shore } from './ice_shore.ts';
import { stand } from './ice_stand.ts';
import { FIRE, naptilus } from './ice_sub.ts';
import { CHERRY, HOOPS, OVER, SPRING, sundae } from './ice_sundae.ts';
const { Y, Z, SUB } = P;

/** Route nodes along a piece of road, a little narrower than what is built. */
export const along = (stops: P.Stop[], every: number, less = 1.2): RouteNode[] => { const F = G.curve(stops.map(({ bank: _, ...q }) => q), { step: 1 }), n = Math.max(2, Math.round(F[F.length - 1].s / every)); return Array.from({ length: n + 1 }, (_, i) => { const f = F[Math.round(((F.length - 1) * i) / n)]; return { p: [f.pos.x, f.pos.y, f.pos.z] as V3, w: f.w - less }; }); };
/** Names the node nearest to a place. */
export const tag = (nodes: RouteNode[], x: number, z: number, name: string): void => { let b = 0, d = 1e9; nodes.forEach((q, i) => { const e = Math.hypot(q.p[0] - x, q.p[2] - z); if (e < d) { d = e; b = i; } }); nodes[b] = { ...nodes[b], tag: name }; };

/** The sides of the penguins' slide grow out of the lake. */
export const lip = (s: number): number => 0.04 + 0.96 * Math.min(1, Math.max(0, (s - 13) / 14));

function roads(k: TrackKit): void {
  const sub = (f: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: P.sub(f, 0, P.subFloor(f)), w: 6, ...o }), tube = (f: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: P.sub(f, P.CHUTE.side, P.chuteUp(f)), w: 1.8, ...o });
  const straight = along(P.STRAIGHT, 14), i0 = straight.findIndex((q) => q.p[0] > P.LINE[0] - 1), top = along(P.TERRACE, 12), slide = along(P.SAUCE, 13), wood = along(P.WOOD, 12), bend = along(P.BEND, 13), hall = along(P.GALLERY.slice(1), 13);
  straight[straight.length - 1] = { p: [P.WAFFLE.x - 1.2, Y.foot, Z], w: 6, climb: true }; top[top.length - 1] = { ...top[top.length - 1], air: true }; tag(top, 40, 20, 'scoop'); tag(hall, 24, Z, 'ribs'); tag(hall, -46, Z, 'jaws'); hall[hall.length - 1].tag = 'vent';
  k.main([...straight.slice(i0), { p: [P.WAFFLE.x + 4, Y.waffle, Z], w: 7 }, ...top.slice(2), ...slide.slice(2), ...wood.slice(1), { p: [262, Y.lake, P.LAKE.z], w: 9, tag: 'lake' }, ...bend.slice(0, -1), { ...bend[bend.length - 1], tag: 'tongue' }, { p: [276, Y.nose, Z], w: 7 }, sub(4), sub(20), sub(45), sub(70), sub(95), sub(120, { tag: 'crew' }), sub(138), sub(SUB.l - 0.4, { air: true }), { p: [96, Y.cave, Z], w: 10 }, ...hall,
    { p: [P.CHIMNEY.x, P.CHIMNEY.y, P.CHIMNEY.z], w: 7, air: true }, ...[BLAST[1], BLAST[2], BLAST[3], BLAST[4]].map((p): RouteNode => ({ p, air: true, w: 6 })), { p: [-168, Y.stand, Z], w: 9 }, ...straight.slice(2, i0)]);

  k.alt('cherry', { from: 'scoop', to: 'lake', weight: 0.35, skill: 0.75 }, [{ p: [44.4, 36.3, 0], w: 3 }, ...OVER.map((p, i): RouteNode => ({ p: [p[0], i < 2 ? Y.crest : Y.top, p[2]], w: 3.4, ...(i === 1 ? { climb: true } : {}) })), { p: [CHERRY[0], Y.top + 0.6, CHERRY[2]], w: 2 }, { p: [CHERRY[0] + 1, Y.top + 0.9, CHERRY[2] + 3.2], w: 1.6, air: true } /* the golden sardine hides at the last place before the air: here everybody is thrown past it, whatever side he came from */, ...SPRING.map((p): RouteNode => ({ p, w: 4, air: true })), ...HOOPS.map(([x, y, z]): RouteNode => ({ p: [x, y, z], w: 6, air: true })), { p: [243, Y.lake + 0.1, -40], w: 8 }]);
  // nobody chooses the melt below; without it, whoever forgot to glide would be fetched as lost, because the way through the air is thirty units above him
  k.alt('melt', { from: 'scoop', to: 'lake', weight: 0 }, [{ p: [44.4, 36.3, 0], w: 3, air: true }, { p: [CHERRY[0] + 9, Y.top - 8, CHERRY[2]], w: 5, air: true }, ...P.MELT.slice(2).map((q): RouteNode => ({ p: q.p, w: q.p[0] === 189 ? 3 : 6.5 }))]); // narrow in one place: there the golden sardine hides, and nobody at any speed comes down behind it
  k.alt('slide', { from: 'lake', to: 'tongue', weight: 0.45, skill: 0.2 }, [...along(P.SLIDE, 13, 1.4).map((q, i, a): RouteNode => (i > a.length - 2 ? { ...q, air: true } : q)), { p: [P.WALRUS[0] + 4.6, 11.4, 42.6], w: 3, air: true }, { p: [P.WALRUS[0], P.WALRUS[1] + 2, P.WALRUS[2]], w: 3, air: true }, { p: [316, 23, 42], w: 4, air: true }, { p: [304, 26.5, Z], w: 5, air: true }, { p: [294, 24.5, Z], w: 5, air: true }]);
  k.alt('tube', { from: 'tongue', to: 'ribs', weight: 0.6, skill: 0.35 }, [{ p: [277, Y.nose, Z + 1.6], w: 3 }, tube(4, { p: P.sub(4, 3.9, P.chuteUp(4)) }), tube(14, { p: P.sub(14, 5.4, P.chuteUp(14)) }), tube(30), tube(55), tube(80), tube(105), tube(128), tube(P.CHUTE.to - 1, { air: true }), ...FIRE.slice(1, 3).map((p): RouteNode => ({ p, air: true, w: 3 })), { p: FIRE[3], w: 6 }]); // in near the middle and over to the slide inside: down at the floor her lips are closer together than one thinks
  const F = P.FISH, ridge = (x: number, y: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, Z], w: 1.8, ...o }); k.alt('spine', { from: 'crew', to: 'jaws', weight: 0.5, skill: 0.5 }, [sub(136), sub(SUB.l - 0.4, { jump: 'glide' }), ridge(66, P.spine(66)), ridge(48, P.spine(48)), ridge(30, P.spine(30)), ridge(10, P.spine(10)), ridge(F.neck, P.spine(F.neck)), ridge(-22, P.spine(-22)), ridge(F.jaw + 4.4, P.spine(F.jaw + 4.4), { air: true }), { p: [-50, Y.cave, Z - 1], w: 6 }]);
  k.alt('escape', { from: 'jaws', to: 'vent', when: 'final', weight: 1, skill: 0 }, along(P.ESCAPE, 14, 1));
}

export const track: TrackDef = {
  info: INFO.ice,
  build() {
    const k = new TrackKit(INFO.ice, STYLE); mats(k); land(k); cavern(k);
    lane(k, P.STRAIGHT, { mat: 'waferRoad' }); lane(k, P.WOOD, { mat: 'sorbet', tint: C.rasp }); lane(k, P.BEND, { mat: 'sorbet', tint: C.mango }); for (const s of [26, 54, 82, 110, 136]) pad(k, P.SLIDE, s, { w: 3.6 });
    for (const [stops, mat, less] of [[P.STRAIGHT, 'cream', 3], [P.WOOD, 'cream', 4], [P.BEND, 'cream', 0]] as [P.Stop[], string, number][]) for (const side of [-1, 1] as const) kerb(k, stops, { side, mat, from: stops !== P.BEND ? 2 : side < 0 ? 26 : 8, rise: stops === P.BEND && side < 0 ? 6 : undefined, to: k.curve(stops).length - (stops === P.WOOD && side < 0 ? 16 : less) }); // the melt comes down beside the end of the wood
    k.add(G.sweep(k.curve(P.BEND).frames.filter((f) => f.s > 14), (f) => [[-f.w - 6.5, -9], [-f.w - 1.4, -0.7], [f.w + 1.4, -0.7], [f.w + 6.5, -9]]), { mat: 'snow', surf: 'slick' }); // what the last bend stands on
    k.sweep(P.SLIDE, (f) => [[-f.w - 1.6 * lip(f.s), 2.2 * lip(f.s)], [-f.w, 0.7 * lip(f.s)], [-f.w + 1.4, 0], [f.w - 1.4, 0], [f.w, 0.7 * lip(f.s)], [f.w + 1.6 * lip(f.s), 2.2 * lip(f.s)]], { mat: 'ice' });
    k.road([{ p: [290, Y.nose, Z], w: 8.5 }, { p: [SUB.at[0] - 0.5, Y.nose, Z], w: 8 }], { mat: 'sorbet', tint: '#ff8f9f', surf: 'road' });
    penguins(k); stand(k); sundae(k); shore(k); naptilus(k, { at: SUB.at, yaw: SUB.yaw, pitch: SUB.pitch }); cave(k); game(k);
    roads(k); k.start(P.LINE, 90, { width: 13 }); k.killBelow(-120);
    const t = k.finish(), R = t.routes[0].samples, s = (f: (q: (typeof R)[number]) => boolean, from = 0): number => R.find((q) => q.s > from && f(q))!.s; ZONES.mouth = s((q) => q.pos.x < SUB.at[0] - 8 && q.pos.z > 30, 500); ZONES.tail = s((q) => q.pos.y < -42, ZONES.mouth); ZONES.day = s((q) => q.pos.y > 0, ZONES.tail); return t;
  },
};
