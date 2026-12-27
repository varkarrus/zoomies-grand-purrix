// The cuica: a drum nobody hits. A thin stick is tied to the inside of the skin; the player rubs it with a wet cloth, the cloth
// grabs and lets go a few hundred times a second, and the skin says "hoo". A thumb on the outside presses the skin, and the "hoo"
// goes up. Everybody who hears one for the first time looks for the monkey.
//
// So this is a model and not a recipe: a skin with its modes, and a cloth with friction (it sticks until the skin pulls harder than it
// can hold, then slips). Pitch, buzz, the creak before a stroke gets going and the bark when somebody leans on it all come out of that.
import { SR, Noise, filt, fades, wander } from './dsp.ts';

export interface Rub {
  dur: number; // seconds of the stroke
  f: (t: number) => number; // Hz: where the thumb holds the skin
  speed: (t: number) => number; // how fast the cloth moves, 1 = a round "hoo"
  press: (t: number) => number; // how hard it is held: more = rougher, and slower to let go
  hand: number; // 0 = the skin is free (open), 1 = the other hand lies on it (muted)
  wet: number; // 0..1: a drier cloth squeaks and rasps
  seed: number;
}

/** The skin: pitch, how much of the rubbing it gets, how long it rings (as damping), how well it carries. The upper ones make it a drum and not a flute. */
const SKIN: [ratio: number, share: number, damping: number, carries: number][] = [[1, 1, 0.018, 1], [2.02, 0.26, 0.035, 2.4], [3.05, 0.14, 0.05, 3], [4.3, 0.07, 0.08, 3]];

export function rub(o: Rub): Float32Array {
  const tail = 0.05 + 0.1 * (1 - o.hand), n = Math.round((o.dur + tail) * SR), out = new Float32Array(n), dt = 1 / SR;
  const m = SKIN.length, x = new Float64Array(m), v = new Float64Array(m), k = new Float64Array(m), c = new Float64Array(m), g = new Float64Array(m);
  const N = new Noise(o.seed), slow = wander(o.seed + 3, 28), rasp = 0.05 + 0.3 * (1 - o.wet), stop = Math.round(o.dur * SR);
  let vb = 0, P = 0, grain = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    if ((i & 15) === 0) {
      const t = i * dt, on = i < stop;
      vb = on ? o.speed(t) : 0; P = on ? o.press(t) : 0; sum = 0;
      // a skin that is held back swings a little slower than it would like to; the thumb of a good player makes up for it
      const w = 2 * Math.PI * o.f(Math.min(t, o.dur)) * (1 + 0.006 * slow(t)) * (on ? 1 + 0.028 * Math.min(2.2, P / Math.max(0.3, vb)) ** 1.6 : 1);
      for (let j = 0; j < m; j++) {
        const [r, share, z] = SKIN[j], wj = w * r;
        k[j] = dt * wj * wj; c[j] = 1 / (1 + 2 * dt * wj * z * (1 + 5 * o.hand)); g[j] = dt * w * share; sum += g[j] * c[j];
      }
    }
    let free = 0;
    for (let j = 0; j < m; j++) { v[j] = (v[j] - k[j] * x[j]) * c[j]; free += v[j]; }
    if (P > 0) {
      // the thread of the cloth: friction is never quite the same twice
      grain += 0.25 * (N.next() - grain);
      const hold = P * (1 + rasp * grain * 2), d = vb - free, K = sum * hold;
      let F: number;
      if (Math.abs(d) <= K) F = d / sum; // stuck: whatever it takes to move along with the cloth
      else {
        let r = Math.abs(d) - K * 0.6;
        for (let q = 0; q < 2; q++) r = Math.max(0, Math.abs(d) - K * (0.3 + 0.7 / (1 + r * 3.5))); // slipping: the faster, the easier
        F = Math.sign(d) * hold * (0.3 + 0.7 / (1 + r * 3.5));
      }
      for (let j = 0; j < m; j++) v[j] += g[j] * c[j] * F;
    }
    let y = 0;
    for (let j = 0; j < m; j++) { x[j] += dt * v[j]; y += v[j] * SKIN[j][3]; }
    out[i] = y;
  }
  // the brass barrel under the skin rounds the mouth; a hand on the skin closes it
  const body = out.slice();
  filt(body, 'bp', 620, 0.9); filt(out, 'lp', 3600 - 1900 * o.hand, 0.7); filt(out, 'hp', 150, 0.7);
  for (let i = 0; i < n; i++) out[i] = 0.55 * out[i] + 0.5 * body[i];
  fades(out, 0.002, 0.03);
  return out;
}

/**
 * One written note, the way a player reads it. Short (a sixteenth with ^): a muted "gk". Longer: an open "hoo" that comes up from below
 * and sags at the end. Longer still: the hand turns round five times a second, which is how the thing laughs. Loud notes squeak over the
 * top, and very loud low ones bark. Slurred notes start where the last one stopped, on the same stroke.
 */
export function cuica(n: { f: number; dur: number; vel: number; slur: boolean; seed: number }): Float32Array {
  const r = (k: number): number => new Noise(n.seed * 31 + k * 7919).next(), shut = n.dur < 0.085, loud = Math.max(0, n.vel - 0.72) / 0.28;
  const dur = Math.max(shut ? 0.075 : 0.1, n.dur), rise = 0.05 + 0.012 * r(1), from = n.slur ? 0 : shut ? 2.5 : -4.5 - r(2), over = shut ? 0 : 1.3 * loud, low = Math.max(0, 1 - n.f / 330);
  const turn = 0.2 + 0.02 * r(3), long = dur > 0.32, end = Math.min(0.12, dur * 0.4);
  const back = (t: number): number => (long ? Math.max(0, Math.cos((2 * Math.PI * t) / turn)) ** 3 * (t > turn * 0.5 && t < dur - turn * 0.4 ? 1 : 0) : 0); // 1 while the hand changes direction
  const bend = (t: number): number => {
    if (shut) return from - 5 * Math.min(1, t / dur);
    const up = Math.min(1, t / rise), s = up * up * (3 - 2 * up);
    return from * (1 - s) + over * Math.sin(Math.PI * Math.min(1, t / (rise * 2.6))) - 1.8 * Math.max(0, (t - dur + end) / end) ** 2 - 2.2 * back(t);
  };
  const v = 0.45 + 0.75 * n.vel;
  return rub({
    dur, seed: n.seed, hand: shut ? 0.8 : 0, wet: 0.75 - 0.45 * loud,
    f: (t) => n.f * 2 ** (bend(t) / 12),
    speed: (t) => v * Math.min(1, (t + 0.004) / 0.014) * (1 - 0.72 * back(t)) * (t > dur - end ? 0.35 + (0.65 * (dur - t)) / end : 1),
    press: () => v * (0.75 + 0.5 * loud + 0.9 * low * loud + (shut ? 0.8 : 0)),
  });
}
