// Little helpers used everywhere.
export const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const invLerp = (a: number, b: number, x: number): number => (x - a) / (b - a);
export const smooth = (t: number): number => { t = clamp01(t); return t * t * (3 - 2 * t); };
/** Maps x from [a,b] to [c,d], clamped. */
export const remap = (x: number, a: number, b: number, c: number, d: number): number => c + (d - c) * clamp01((x - a) / (b - a));
/** Moves x toward target by at most step. */
export const approach = (x: number, target: number, step: number): number => (x < target ? Math.min(x + step, target) : Math.max(x - step, target));
/** Frame-rate independent smoothing: fraction to move this step for a given rate (1/s). */
export const damp = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
/** Wraps an angle to -PI..PI. */
export const wrapPi = (a: number): number => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
/** Positive modulo. */
export const mod = (a: number, n: number): number => ((a % n) + n) % n;
