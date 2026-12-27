// CATLANTIS, land and water: the ground from the promenade to the bottom of the sea, the two sides of the surface, and what the water does to a cat.
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as P from './catlantis_plan.ts';
import type { Spot } from './catlantis_plan.ts';
const { E, GEYSER, Y } = P;

/** Everything built in here stands in the frame of a spot: +z along its heading, +x to its left, heights as in the world. */
export const inFrame = (k: TrackKit, s: Spot, fn: () => void): void => { k.group({ at: [s.x, 0, s.z], rot: s.yaw }, fn); };

const AREA = { x0: -400, x1: 250, z0: -60, z1: 500 };

/**
 * Beach, bed and reef out of one sheet, cut by what one may do on them: run, wade, or be fetched (nobody goes for a walk on top of the reef).
 * The Backside takes it apart: `only` = the triangles whose middle is in there, `sand` = paint of the bed, `skirt` = how far a cliff hangs down from wherever the piece has been cut out.
 */
export function ground(k: TrackKit, o: { only?: (x: number, z: number) => boolean; sand?: string; skirt?: number } = {}): void {
  const s = G.heightfield(AREA.x0, AREA.z0, AREA.x1, AREA.z1, 5, P.ground), parts = { sand: [] as number[], shallow: [] as number[], reef: [] as number[], top: [] as number[] };
  for (let i = 0; i < s.i.length; i += 3) {
    const t = [s.i[i], s.i[i + 1], s.i[i + 2]], x = (s.p[t[0] * 3] + s.p[t[1] * 3] + s.p[t[2] * 3]) / 3, z = (s.p[t[0] * 3 + 2] + s.p[t[1] * 3 + 2] + s.p[t[2] * 3 + 2]) / 3, h = t.map((v) => s.p[v * 3 + 1]), lo = Math.min(...h), hi = Math.max(...h), steep = hi - lo > 3.2;
    if (o.only && !o.only(x, z)) continue; const beach = P.ashore(x, z);
    parts[beach ? (hi < 0.1 && lo > -2.4 ? 'shallow' : 'sand') : lo > Y.bed + 17 ? 'top' : steep || lo > Y.bed + 7 ? 'reef' : 'sand'].push(...t);
  }
  // every triangle takes its picture from one side only (above, or whichever it faces): corners that disagree would squeeze it into stripes all over the steep reef
  const piece = (i: number[], o: { mat: string; surf?: 'kill' }): void => {
    const r = G.shape(), seen = new Map<number, number>(); for (let q = 0; q < i.length; q += 3) {
      const t = [i[q], i[q + 1], i[q + 2]], n = [0, 1, 2].map((a) => Math.abs(t.reduce((m, v) => m + s.n[v * 3 + a], 0))), side = n[1] >= n[0] && n[1] >= n[2] ? 1 : n[0] > n[2] ? 0 : 2;
      for (const v of t) { let j = seen.get(v * 3 + side); if (j === undefined) { const [x, y, z] = [s.p[v * 3], s.p[v * 3 + 1], s.p[v * 3 + 2]]; j = r.p.length / 3; seen.set(v * 3 + side, j); G.vert(r, x, y, z, s.n[v * 3], s.n[v * 3 + 1], s.n[v * 3 + 2], side === 0 ? z : x, side === 1 ? z : y); } r.i.push(j); }
    }
    k.add(r, { ...o, id: 0.4 });
  };
  if (parts.sand.length) piece(parts.sand, { mat: o.sand ?? 'sand' }); if (parts.shallow.length) piece(parts.shallow, { mat: 'shallow' }); if (parts.reef.length) piece(parts.reef, { mat: 'reef' }); if (parts.top.length) piece(parts.top, { mat: 'reef', surf: 'kill' });
  if (!o.skirt) return; const rim = new Map<string, [number, number]>(); // an edge that belongs to one triangle only is where the piece ends
  for (const i of Object.values(parts)) for (let t = 0; t < i.length; t += 3) for (let e = 0; e < 3; e++) { const a = i[t + e], b = i[t + ((e + 1) % 3)]; if (!rim.delete(`${b},${a}`)) rim.set(`${a},${b}`, [a, b]); }
  const cliff = G.shape(), down = o.skirt; for (const [a, b] of rim.values()) { const [x0, y0, z0, x1, y1, z1] = [a, b].flatMap((v) => [s.p[v * 3], s.p[v * 3 + 1], s.p[v * 3 + 2]]); G.quad(cliff, [x0, y0 - down, z0], [x1, y1 - down, z1], [x1, y1, z1], [x0, y0, z0], [x0 + z0, y0 - down, x1 + z1, y1]); } k.add(cliff, { mat: 'reef', id: 0.4 });
}

/** The surface, seen from above and from below, and the part of it one must not fall into: all of it on the beach side of the wand. */
export function surface(k: TrackKit): void {
  const far = 1500, { x0, x1 } = AREA; k.deco(() => {
    k.quad([-far, 0, far], [far, 0, far], [far, 0, -58], [-far, 0, -58], { mat: 'sea' });
    k.quad([x0 - 200, -0.25, 40], [x1 + 200, -0.25, 40], [x1 + 200, -0.25, 760], [x0 - 200, -0.25, 760], { mat: 'ceiling' });
  });
  inFrame(k, E, () => k.add(((s) => { G.quad(s, [-700, -0.7, 6], [260, -0.7, 6], [260, -0.7, -160], [-700, -0.7, -160]); return s; })(G.shape()), { mat: '', only: 'collision', surf: 'water' }));
}

/** Half the weight, and a bubble round everybody (src/game/bubbles.ts looks for zones of this name), from the film of the wand to the top of the geyser. */
export const AIR = 'bubble';
export function water(k: TrackKit): void {
  const { x0, x1, z1 } = AREA, low = { power: 0.5, name: AIR };
  k.zone('gravity', [(x0 + x1) / 2, -36.5, (z1 + 70) / 2], [x1 - x0, 72, z1 - 70], low);
  k.zone('gravity', P.at(E, P.WAND.z + 60, 0, 30), [160, 62, 120], { ...low, rot: E.yaw });
  k.zone('gravity', [GEYSER.x + 8, 12, GEYSER.z - 30], [50, 26, 56], low);
}

/** Curtains of light that hang from the surface: `at` = their upper middle, `yaw` = where they face, `w` wide, `h` long, leaning a little as the sun does. */
export function rays(k: TrackKit, list: readonly { at: [number, number]; yaw: number; w: number; h: number }[]): void {
  k.deco(() => { for (const r of list) k.group({ at: [r.at[0], -0.5, r.at[1]], rot: [0, r.yaw, 0] }, () => { const s = G.shape(), x = r.w / 2, dx = r.h * 0.24, dz = r.h * 0.1; G.quad(s, [-x * 1.35 + dx, -r.h, dz], [x * 1.35 + dx, -r.h, dz], [x, 0, 0], [-x, 0, 0], [0, 0, 1, 1]); k.add(s, { mat: 'ray' }); }); });
}
