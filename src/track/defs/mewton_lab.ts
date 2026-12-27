// Planet Mewton, part 6: the Department of Cats.
import { Vector3 } from 'three';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { DUCT, PATHS, skin } from './mewton_land.ts';
import { ROSE } from './mewton_look.ts';
import * as P from './mewton_plan.ts';
import { apron, cut, inTube, pave, TUBE_L } from './mewton_road.ts';

const { DOME, R } = P, MID = P.up(DOME.lon, DOME.lat);
/** Where the floor of the lobby is not flat: in front of the mouth of the tube. */
export function lab(k: TrackKit): void {
  const far = (u: Vector3): number => u.angleTo(MID) * R;
  k.add(skin({ lon: [DOME.lon - 24, DOME.lon + 24], lat: [DOME.lat - 24, DOME.lat + 24], step: 0.8, tube: 0.3, h: () => 2.9, cut: (lon, lat) => far(P.up(lon, lat)) > DOME.r - 1 }), { mat: 'floor', id: 0.6 });
  const end = inTube(TUBE_L); const line = P.path([[P.lonLat(new Vector3(...end.at))[0], P.lonLat(new Vector3(...end.at))[1], P.lonLat(new Vector3(...end.at))[2], 9], [91.6, -14, 3, 9.5]]); apron(k, 'floor', line.frames);
  // the scratching post
  const w = PATHS.gallery.at(0); k.group({ at: P.on(P.lonLat(PATHS.gallery.frames[0].pos)[0] - 0.4, P.lonLat(PATHS.gallery.frames[0].pos)[1], 2.6).at, rot: w.rot }, () => { k.box(21, 16.3, 3, { mat: 'sisal', at: [0, 0, 0.2] }); });
  pave(k, cut(PATHS.gallery), { mat: 'floor', deep: 1.2, kerb: 'glow', tint: ROSE, side: 'gloss', ends: true });
}

// ------------------------------------------------------------------------------------------------------ the ducts

/** A place in the duct: `deg` round it, 0 = its floor. */
export const inDuct = (s: number, deg = 0, lift = 0): P.Spot => { const f = DUCT.frame(s), a = deg * P.RAD, u = f.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.right, -Math.sin(a)); return P.spot(f.pos.clone().addScaledVector(u, lift - P.VENT_R), f.tan, u); };
/** `way` = the line it is laid along: the other way round, the arrows in the felt turn round. */
export function vents(k: TrackKit, way: P.Path = DUCT): void {
  const F = way.frames, r = P.VENT_R, ring = (q: number): [number, number][] => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [-Math.sin(a) * q, Math.cos(a) * q]; });
  k.add(G.sweep(F, ring(r), { smooth: true }), { mat: 'felt', id: 0.27 }); k.add(G.sweep(F, ring(r + 0.5).reverse(), { smooth: true }), { mat: 'duct', id: 0.29 });
  const axis = F.filter((_, i) => i % 3 === 0 || i === F.length - 1).map((f) => P.arr(f.pos)), n = Math.round(DUCT.length / 11); for (let i = 0; i < n; i++) { const a = DUCT.frame((DUCT.length * i) / n), b = DUCT.frame((DUCT.length * (i + 1)) / n), t = b.pos.clone().sub(a.pos), l = t.length(), s = P.spot(a.pos.clone().lerp(b.pos, 0.5), t.normalize(), a.up); k.zone('gravity', s.at, [2 * r + 1, 2 * r + 1, l + 1.2], { rot: s.rot, axis, out: true, power: 1 }); }
}
