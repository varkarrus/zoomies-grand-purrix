// BACKYARD BURROW: the bottom. A causeway of six-sided stones over a lake of lava, and the crust that floats on it as long as it floats.
import type { Level } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { ease } from '../feats.ts';
import { BRIDGE, CAVERN, CRUST, ISLE, LAKE, LAVA, RISE } from './burrow_plan.ts';
import { meeting } from './burrow_rock.ts';

export const level: Level = (t, c) => LAVA + RISE * ease(1, 12, c.finalT) + 0.12 * Math.sin(t * 0.7);
/** `eyes`: round places without any lava, for whatever goes down or comes up through it. `road`: a shorter causeway, for whoever does not want it inside the geyser. `isle`: the island's road, for whoever sees its end from in front. */
export function lake(k: TrackKit, eyes: { x: number; z: number; r: number }[] = [], road = LAKE, isle = ISLE): void {
  const w = CAVERN.x1 - CAVERN.x0 + 24, l = CAVERN.z1 - CAVERN.z0 + 24, cx = (CAVERN.x0 + CAVERN.x1) / 2, cz = (CAVERN.z0 + CAVERN.z1) / 2;
  k.mover('lava', { castShadow: false, motion: (t, p, q, c) => { p.set(cx, level(t, c), cz); q.identity(); }, build: () => {
    const cuts = (from: number, to: number, mid: (e: typeof eyes[number]) => number): number[] => [from, ...eyes.flatMap((e) => [mid(e) - e.r, mid(e) + e.r]), to].sort((a, b) => a - b), X = cuts(-w / 2, w / 2, (e) => e.x - cx), Z = cuts(-l / 2, l / 2, (e) => e.z - cz);
    for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Z.length; j++) { const [a, b, c, d] = [X[i], X[i + 1], Z[j], Z[j + 1]]; if (!eyes.some((e) => Math.abs((a + b) / 2 + cx - e.x) < e.r && Math.abs((c + d) / 2 + cz - e.z) < e.r)) k.quad([a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c], { mat: 'lavaflow' }); }
  } });
  meeting(k, road, isle, { mat: 'ashroad', edge: 'crust', thick: 6.5, curbH: 0.32, gaps: [BRIDGE] }); k.cyl(13, 7, { mat: 'crust', top: 'ashroad', at: [-77, -125, 49], sides: 8 }); /* where the two roads part there would be a hole just where people land */
}

/** Pieces of crust as large as a table: they float beside the causeway, straight across its bend. On the last lap they have gone soft. */
export function crust(k: TrackKit): void {
  CRUST.forEach(([x, y, z], i) => { const r = 9; k.mover(`crust ${i}`, { motion: (t, p, q, c) => { const gone = ease(2 + i * 0.5, 7 + i * 0.5, c.finalT); p.set(x, y + 0.22 * Math.sin(t * 1.1 + i * 1.7) - 9 * gone, z); q.set(0.02 * Math.sin(t * 0.9 + i) + 0.12 * gone, 0, 0.02 * Math.sin(t * 0.7 + i * 2), 1).normalize(); }, build: () => { k.cyl(r, 1.2, { mat: 'crust', top: 'ashroad', at: [0, -1.2, 0], sides: 7 }); k.cyl(r * 0.86, 5, { mat: 'crust', at: [0, -6.2, 0], r2: r * 0.96, sides: 7 }); } }); });
}
