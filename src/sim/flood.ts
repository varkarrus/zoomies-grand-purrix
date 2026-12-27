// A wave that comes down a road, and the things that float on it. Everything follows from the clock of the final lap, so the simulation, the bots and the pictures agree.
import type { FloodData, MotionContext } from '../core/types.ts';

/** How far the water would have run since the gate opened. The gate waits longer in the slower classes, as the cats take longer to get there. */
const run = (f: FloodData, ctx: MotionContext): number => (ctx.finalT < 0 ? -1 : (ctx.finalT * (ctx.pace ?? 1) - f.start) * f.speed);

/** How far down its path the wave has come, or -1 while the gate is shut. */
export const floodFront = (f: FloodData, ctx: MotionContext): number => { const s = run(f, ctx); return s < 0 ? -1 : Math.min(f.length, s); };

/** Where float `i` is along the path, or -1 while it has not come through the gate yet. The first one rides on the crest, the others follow, and at the end of the path they begin again. */
export function floatAt(f: FloodData, i: number, ctx: MotionContext): number { const s = run(f, ctx) - i * f.gap; return s < 0 ? -1 : s % Math.max(f.length, f.floats.length * f.gap); }
