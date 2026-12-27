// TIME FLIES, the land: hills, river and hill of one age, made to fit its roads.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { FUTURE, WATER, beside, ground, type Era } from './time_plan.ts';

/** Lines of the grid: close together where one races, far apart where one only looks. */
const lines = (): number[] => { const o: number[] = []; for (let x = -163; x <= 190; x += 6.3) o.push(x); for (const x of [-171, -182, -196]) o.push(x); o.push(202); for (let x = 214, d = 20; x < 620; x += d, d *= 1.45) { o.push(x); o.unshift(-x); } return o.sort((a, b) => a - b); };
const X = lines();

/** The surface of the land where `keep` says so. Its own grid, because k.terrain has only one spacing. */
function surface(era: Era, H: number[][], keep: (x: number, y: number, z: number) => boolean): G.Shape {
  const s = G.shape(), n = X.length, at = new Map<number, number>();
  const vert = (i: number, j: number): number => { const key = i * n + j; let v = at.get(key); if (v === undefined) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), c = Math.max(0, j - 1), d = Math.min(n - 1, j + 1), gx = (H[b][j] - H[a][j]) / (X[b] - X[a]), gz = (H[i][d] - H[i][c]) / (X[d] - X[c]), l = Math.hypot(gx, 1, gz); v = G.vert(s, X[i], H[i][j], X[j], -gx / l, 1 / l, -gz / l, X[i], X[j]); at.set(key, v); } return v; };
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < n; j++) {
    const x = (X[i] + X[i + 1]) / 2, z = (X[j] + X[j + 1]) / 2, y = (H[i][j] + H[i + 1][j] + H[i][j + 1] + H[i + 1][j + 1]) / 4; if (!keep(x, y, z)) continue;
    const a = vert(i, j), b = vert(i, j + 1), c = vert(i + 1, j + 1), d = vert(i + 1, j); if (Math.abs(H[i][j] - H[i + 1][j + 1]) < Math.abs(H[i][j + 1] - H[i + 1][j])) s.i.push(a, b, c, a, c, d); else s.i.push(a, b, d, b, c, d);
  }
  return s;
}

export function land(k: TrackKit, era: Era): void {
  const H = X.map((x) => X.map((z) => ground(era, x, z))), mat = `grass${era}`;
  if (era !== FUTURE) k.add(surface(era, H, () => true), { mat, surf: 'rough', world: true, id: 0.3 });
  else { const near = (x: number, _y: number, z: number): boolean => beside(era, x, z) < (x > 112 && z > 84 && z < 134 ? 7 : 13); /* no strolling round the outside of the garage */ k.add(surface(era, H, near), { mat, surf: 'rough', world: true, id: 0.3 }); k.add(surface(era, H, (x, y, z) => !near(x, y, z)), { mat, surf: 'kill', world: true, id: 0.3 }); } // the last lawn there is. One does not walk on it
  const w: V3[] = [[-560, WATER, -40], [-560, WATER, 130], [560, WATER, 130], [560, WATER, -40]]; k.quad(w[0], w[1], w[2], w[3], { mat: 'river', surf: 'water', solid: true });
}
