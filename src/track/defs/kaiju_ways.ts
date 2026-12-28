// Fifty-Foot Kittens, the other ways: through the dry dock, over the fallen tower, from roof to roof, straight up the post, down the bridge cable, and home through the sky.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { slices } from './kaiju_city.ts';
import { paint } from './kaiju_beasts.ts';
import { after, cut, dust, hinged } from './kaiju_fall.ts';
import { BRIDGE, buffet, CLOSED, cloth, DOCK, gangway, HOUSE, PILE, POST, RUNWAY, studioFloor, TOWER } from './kaiju_plan.ts';
import { FRONT } from './kaiju_places.ts';
import { edge, kerb, land, meets, pave, rail } from './kaiju_road.ts';

const RAD = Math.PI / 180;
export const DOCKX = { x0: 48, x1: 68, end: 80 };

// ------------------------------------------------------------------------------------------------------ the dry dock

/** A trench across the road with a slipway on the bay side. Whoever misses the leap is in it, and has a boost to look forward to. */
export function dock(k: TrackKit): void {
  const { from, to, floor } = DOCK, { x0, x1, end } = DOCKX, d = from - to;
  k.box(56, 2, d + 2, { mat: 'under', world: true, at: [76, floor - 2, (from + to) / 2] });
  for (const x of [x0 - 1, 105]) k.box(2.4, 5.7, d + 1, { mat: 'steel', at: [x, floor, (from + to) / 2] });
  k.wedge(x1 - x0, -floor - 0.1, to - end, { mat: 'under', world: true, at: [(x0 + x1) / 2, floor, (to + end) / 2], rot: 180 });
  for (const z of [101, 89]) { const y = floor + ((to - z) / (to - end)) * -floor; k.boostPad([57, y + 0.02, z], [-13, 180, 0], { w: 7, l: 6 }); }
}

// ------------------------------------------------------------------------------------------------ dominoes, and a tower

const LEAN = Math.atan2(TOWER.thick, PILE.from - TOWER.foot) / RAD;
/** Three blocks of flats, a billboard and the tallest house in town, all in one line. The first cat that lands behind the dock shakes the street, and that is that. */
export function dominoes(k: TrackKit, face: (w: number, h: number, d: number, i: number) => void): void {
  F.remember(k, 'dominoes', [68, 0, 106], [46, 20, 24]); const s = after('dominoes'), z = [42.3, 34, 25, 16];
  z.forEach((p, i) => { const d = (PILE.from - p) * Math.sin(LEAN * RAD), h = [8.6, 9, 9, 9.4][i]; hinged(k, `domino${i}`, { at: [TOWER.x, -0.1, p], yaw: 180, angle: 90 - LEAN, since: s, delay: 0.2 + i * 0.22, dur: 0.55, build: () => { face(12, h, d, i); for (const u of [-1, 1]) slices(k, [u * 6, 0, -d / 2], u * 90, d - 0.3, h * 0.97, i * 3 + u, { out: 0.5, wide: 1.8 }); } }); });
  hinged(k, 'tower', { at: [TOWER.x, -0.1, TOWER.foot], yaw: 180, angle: 90, since: s, delay: 1.05, dur: 1.3, build: () => { face(TOWER.w, TOWER.h, TOWER.thick, 4); for (const u of [-1, 1]) slices(k, [u * TOWER.w / 2, 0, -TOWER.thick / 2], u * 90, TOWER.thick - 0.3, TOWER.h - 1, 9 + u, { out: 0.5, wide: 2, low: 0.6 }); k.boostPad([0, 9, -TOWER.thick - 0.02], [-90, 0, 0], { w: 6, l: 7 }); } });
  k.boostPad([TOWER.x, 0.02, 49.5], 180, { w: 5, l: 6 });
  // what one runs on once they lie: the same planes without the cracks. It is also there while the road is being surveyed, before anybody has started
  k.mover('timber-floor', { castShadow: false, motion: (t, p, q, c) => { q.identity(); p.set(TOWER.x, t <= 0 || F.since(t, c, 'dominoes') > 2.5 ? 0.03 : -900, 0); }, build: () => {
    k.blocker(TOWER.w, 0.6, TOWER.foot - TOWER.tip, { at: [0, TOWER.thick - 0.7, (TOWER.foot + TOWER.tip) / 2], surf: 'road' }); k.add(G.wedge(TOWER.w, TOWER.thick - 0.1, PILE.from - TOWER.foot, 0), { mat: '', only: 'collision', at: [0, 0, (PILE.from + TOWER.foot) / 2], rot: 180, surf: 'road' });
  } });
  dust(k, 'dust-pile', { at: [TOWER.x, 0, 26], since: s, delay: 0.9, size: 3.4, n: 7, spread: [9, 0, 16] }); dust(k, 'dust-tower', { at: [TOWER.x, 0, TOWER.tip - 6], since: s, delay: 2.2, size: 4.4, n: 7, spread: [11, 0, 6], life: 6 });
  k.zone('trigger', [68, 0, 106], [46, 20, 24], { name: 'sfx:topple', when: (t, c) => { const x = F.since(t, c, 'dominoes'); return x < 0 || x < 0.3; } });
}

// ---------------------------------------------------------------------------------------------------- roof to roof

/** What people keep on a roof they think nobody will run over: a line round the edge, vents at the sides, a landing place for paws, and good advice; between them, at the measure of the town, all that flat roofs are good for (paint 'roof'). The middle stays free. */
export function roofTop(k: TrackKit, w: number, d: number, y: number, i: number, back = false): void { // `back` = one lands at the other end and reads from there
  for (const s of [-1, 1]) { k.box(0.4, 0.05, d - 1.4, paint('#fff4e8', [s * (w / 2 - 0.9), y, 0])); for (let j = 0; j < 3; j++) { const z = -d / 2 + 4 + j * (d / 3.2); if ((j + i) % 2) k.cyl(0.45, 0.9, { ...paint('#c9b7d9', [s * (w / 2 - 0.25), y, z]), sides: 8 }); else k.box(0.8, 0.6, 1.4, paint('#e4dbe8', [s * (w / 2 - 0.2), y, z])); } }
  const e = back ? -1 : 1, rot: V3 = [-90, back ? 180 : 0, 0]; k.cyl(3.6, 0.04, { ...paint('#fff4e8', [0, y, e * (d / 2 - 6)]), sides: 24 }); k.sign({ at: [0, y + 0.07, e * (d / 2 - 6)], rot, size: [5.6, 5.6], icon: 'paw', fg: '#e2503f' }); k.sign({ at: [0, y + 0.05, e * (d / 2 - 14)], rot, size: [9, 2.6], text: ['NO JUMPING', 'WE SAID NO', 'OH WELL'][i], font: 'display', fg: '#fff4e8' });
}
/** x from, x to, roof height, z */
export const ROOFS: [number, number, number, number][] = [[45, 18, 20.5, -108], [0, -27, 26.4, -109], [-45, -88, 32, -108]];
export function roofs(k: TrackKit, house: (w: number, h: number, d: number, i: number) => void): void {
  k.wedge(9, 2.2, 10, { mat: 'kerb', top: 'landing', at: [60, 14, -100], rot: -72, surf: 'ramp' });
  ROOFS.forEach(([a, b, y, z], i) => hinged(k, `roof${i}`, { at: [(a + b) / 2, -5, z - 7], yaw: 180, angle: 84, since: cut(9), delay: i * 0.8, dur: 1.9, sway: 0.25, sink: 3, build: () => { k.group({ at: [0, 0, -7], rot: -90 }, () => { house(a - b, y + 5, 14, i); for (const u of [-1, 1]) slices(k, [u * 7, 0, 0], u * 90, a - b - 0.4, y + 4.7, i * 7 + 20 + u, { out: 0.8, wide: 4.2, low: 0.45 }); roofTop(k, 14, a - b, y + 5, i); k.wedge(11, 1.8, 8, { mat: 'kerb', top: 'landing', at: [0, y + 5, 4 - (a - b) / 2], rot: 180, surf: 'ramp' }); }); } }));
}

// --------------------------------------------------------------------------------------------------- post and cable

export function postTop(k: TrackKit): void {
  k.group({ at: [POST.x, POST.top, POST.z], rot: -57 }, () => k.box(11, 1.2, 9, { mat: 'landing', at: [0, -1.25, 11], uvRot: 180 }));
  k.box(12.6, 1.2, 22, { mat: 'landing', uvRot: 180, at: [-144.2, POST.top - 1.3, -57] }); // down to the edge of the runway: everybody cuts this corner
}
export const CABLE: V3[] = [[-134, 41.4, 36], [-133.4, 36.5, 52], [-131.5, 27.5, 82], [-127, 18.5, 112], [-119, 11, 138], [-106, 6.2, 160], [-90, 3.6, 173], [-76, 2.6, 178]];
export function cable(k: TrackKit): void { k.box(13, 1.2, 18, { mat: 'landing', at: [-134, 39.8, 28], uvRot: 180 }); k.box(4, 44, 4, { mat: 'steel', at: [-134, -5, 28] }); k.rail(CABLE, { mat: 'rope', r: 0.3 }); }

// ------------------------------------------------------------------------------------------------- home through the sky

export interface Studio { cloth: Road; buffet: Road; floor: Road }
export function wayHome(k: TrackKit): Studio {
  const c = k.road(cloth, { mat: 'green', thick: 0.5, side: 'green' }); k.box(12, 0.8, 38, { mat: 'canvas', at: [-238, 6.7, 113] });
  const floor = k.road(studioFloor, { mat: 'street', only: 'collision', side: 'under', thick: 0.5 }); pave(k, FRONT, { pier: floor }, { pier: 0.5 }); // the crew come across the corner behind the gate: no kerb there, and firm ground under it, with a rail that shows them round
  const corner = floor.frames.find((f) => f.pos.x > -186)!.s; kerb(k, floor, -1, corner, meets(floor, -1), 0.5); land(k, [[-207, 160], [-203, 160], [-186, 171.4], [-207, 171.4]], -0.06, 3); rail(k, [{ p: [-206, -0.06, 160.6] }, { p: [-203.2, -0.06, 160.6] }, { p: [-186, -0.06, 171.3] }]); k.sign({ at: [-194.3, -1.2, 165.2], rot: 147, size: [9, 1.8], text: 'THIS SIDE IS JUST BAY', font: 'hand', fg: '#3a2342', bg: '#fff4dc' });
  kerb(k, floor, 1, 0, floor.length, 0.5);
  // where the pier meets the bend, two streets lie across each other; on the last lap the pier has the right of way, and gets its paint back once nobody can come down the bridge any more
  k.mover('pier paint', { solid: false, castShadow: false, motion: (_t, p, q, c) => { q.identity(); p.set(0, c.finalT > CLOSED + 1 ? 0 : -900, 0); }, build: () => { k.road([[-168, -0.12], [-160, 0.14], [-154, 0.42], [-146, 0.4], [-136, 0.24], [-126, 0.12], [-118, 0.06], [-110, -0.1]].map(([x, y]) => ({ p: [x, y, 180] as V3, w: 9 })), { mat: 'pierskin', thick: 0.02 }); } });
  for (const [side, to] of [[-1, meets(floor, -1)], [1, floor.length]] as const) edge(k, floor, side, (f) => f.pos.x > (side < 0 ? -187 : -204) && f.pos.z > 170 && f.s < to);
  return { cloth: c, buffet: k.curve(buffet), floor };
}

// ----------------------------------------------------------------------------------------------------------- routes

export function altRoutes(k: TrackKit, S: Studio): void {
  const n = (x: number, y: number, z: number, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [x, y, z], w, ...o });
  k.alt('drydock', { from: 'market', to: 'bend', weight: 0.12, skill: 0 }, [n(66, 0, 134, 4), n(61.5, -0.1, 123, 5, { air: true }), n(58, -5, 101.5, 6), n(58, -2.3, 90, 6), n(62, -0.1, 77, 6), n(71, 0, 65, 6)]);
  k.alt('timber', { from: 'fork', to: 'square', weight: 0.4, skill: 0.25 }, [n(71, 0, 70, 5), n(TOWER.x, 0, 57, 5), n(TOWER.x, 0, 47, 5), n(TOWER.x, 3.6, 26, 4.5), n(TOWER.x, 6.9, 7, 4.5), n(TOWER.x, 6.9, -20, 4.5), n(TOWER.x + 1, 6.9, TOWER.tip + 0.6, 4.5, { air: true }), n(72, 0, -67, 7)]);
  k.alt('roofs', { from: 'line', to: 'gallery', when: 'early', weight: 0.35, skill: 0.4 }, [n(70, 14, -94, 5), n(56.6, 16, -101.2, 3.5, { jump: 'hold' }), n(37, 20.5, -109, 5), ...ROOFS.flatMap(([a, b, y, z], i): RouteNode[] => [...(i ? [n(a - 7, y, z, 5)] : []), n(b + 9, y, z, 4.5), n(b + 0.8, y + 1.7, z, 4, { jump: 'hold' })]), n(-114, 34, -104, 6), n(-128, 34, -98, 6)]);
  const f = [Math.sin(143 * RAD), Math.cos(143 * RAD)], at = (d: number, y: number, w: number, o: Partial<RouteNode> = {}): RouteNode => n(POST.x + f[0] * d, y, POST.z + f[1] * d, w, o);
  k.alt('post', { from: 'front', to: 'top', weight: 0.35, skill: 0.4 }, [n(HOUSE.x0 + 1.4, HOUSE.y, -88, 3, { climb: true }), n(HOUSE.x0 - 5, HOUSE.top, -87.6, 3), n(-122, 34, -84.6, 3), n(-129.5, 34, -81.9, 3), at(POST.r * 0.924 + 0.5, 34, 2.5, { climb: true }), at(2, POST.top, 3), n(-146.5, 60, -69.7, 4), n(-155, 60, -61, 5)]);
  k.alt('cable', { from: 'top', to: 'home', when: 'early', weight: 0.3, skill: 0.45 }, [n(-154, 60, RUNWAY.edge - 0.5, 5, { jump: 'glide' }), n(-134.5, 41, 25, 4), n(-134, 41, 34, 2, { air: false }), ...CABLE.slice(0, -1).map((p, i) => n(p[0], p[1] + 0.3, p[2], 1.5, i === CABLE.length - 2 ? { rail: true } : { rail: true })), n(-74, 0, 178.5, 5)]);
  const G = S.cloth.nodes(9), B = S.buffet.nodes(12), L = S.floor.nodes(10);
  // whoever flies to the bridge as always is sent on by the crew; it lies before 'sky' because the bots ask in this order
  k.alt('crew', { from: 'top', to: 'home', when: 'final', settle: 3, weight: 0.25, skill: 0 }, [n(RUNWAY.x, 60, RUNWAY.edge - 0.6, 7, { jump: 'glide' }), n(BRIDGE.x, 30.8, 68, 7), n(BRIDGE.x, 25.6, 85, 6), ...gangway.slice(1).map((q): RouteNode => n(q.p[0], q.p[1], q.p[2], (q.w ?? 6) - 1)), n(-215, 0, 147, 6), n(-212, 0, 163, 6), n(-200, 0, 176, 7), ...L.filter((q) => q.p[0] > -170).slice(0, -2)]);
  k.alt('sky', { from: 'top', to: 'home', when: 'final', instead: true, settle: CLOSED }, [n(-160, 60, RUNWAY.edge - 0.6, 7, { jump: 'glide' }), ...G.filter((q) => q.p[2] > 38), ...B.slice(1, -1), n(-238, 7.5, 131, 5, { air: true }), n(-235, 0, 151, 7), ...L.filter((q) => q.p[2] > 160).slice(0, -2)]);
}
