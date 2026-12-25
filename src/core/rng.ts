// Small, fast, seedable random numbers (mulberry32). The simulation and the tracks use nothing else.
export class Rng {
  private s: number;
  constructor(seed: number | string = 1) {
    if (typeof seed === 'string') {
      let h = 2166136261;
      for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
      this.s = h >>> 0;
    } else this.s = seed >>> 0;
  }
  /** 0 <= x < 1 */
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number { return a + (b - a) * this.next(); }
  int(a: number, b: number): number { return Math.floor(this.range(a, b + 1)); } // inclusive
  pick<T>(list: readonly T[]): T { return list[Math.floor(this.next() * list.length)]; }
  /** Picks with odds proportional to `weights`. */
  weighted<T>(list: readonly T[], weights: readonly number[]): T {
    let sum = 0; for (const w of weights) sum += w; let x = this.next() * sum;
    for (let i = 0; i < list.length; i++) { x -= weights[i]; if (x < 0) return list[i]; }
    return list[list.length - 1];
  }
  chance(p: number): boolean { return this.next() < p; }
  /** Bell-ish curve around 0, mostly within -1..1. */
  gauss(): number { return (this.next() + this.next() + this.next()) * 2 / 3 - 1; }
  shuffle<T>(list: T[]): T[] {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
}
