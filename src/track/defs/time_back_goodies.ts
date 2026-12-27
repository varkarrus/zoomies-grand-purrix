// LONG, LONG AGO, what one picks up, breaks, hears and is pushed by, and the flight over the valley before the start.
import type { FlyoverShot, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as Kn from '../props/knockables.ts';
import { AT, FUTURE, LAPS, PARK, STONE, type Era, type P } from './time_plan.ts';
import { on } from './time_life.ts';
import { SHOTS } from './time_back_look.ts';
import { WAYS, back } from './time_back_plan.ts';
import { EXPRESS } from './time_future.ts';
import { GANG, GRASS, STEPS, STEP_YAW, TRAMPS, stepAt } from './time_back_ways.ts';

const inside = (k: TrackKit, era: Era, fn: () => void): void => { k.group({ at: AT[era] }, fn); };
const HOME = back(LAPS.home), MOUND = back(LAPS.mound), STATION = back(LAPS.station);

export function pickups(k: TrackKit): void {
  const items = (era: Era, list: P[], t: number, count = 5, gap = 2.7): void => { const q = on(k, era, list, t); k.items(q.at, q.yaw, { count, gap }); };
  const pad = (era: Era, list: P[], t: number, x = 0, w = 5, power = 1.1): void => { const a = on(k, era, list, t, x), b = on(k, era, list, Math.min(1, t + 0.02), x), d = Math.hypot(b.at[0] - a.at[0], b.at[2] - a.at[2]) || 1; k.boostPad([a.at[0], a.at[1] + 0.06, a.at[2]], [-Math.atan2(b.at[1] - a.at[1], d) * 180 / Math.PI, a.yaw, 0], { w, power }); };
  const line = (era: Era, list: P[], a: number, b: number, n: number, x: (t: number) => number = () => 0, lift = 0.8): void => { k.kibble(Array.from({ length: 9 }, (_, i) => on(k, era, list, a + (b - a) * i / 8, x(i / 8)).at), n, lift); }, air = (a: V3, b: V3, n: number, high: number): void => { k.kibble([a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + high, (a[2] + b[2]) / 2], b], n, 0); };
  inside(k, FUTURE, () => { const L = LAPS.future, garden = back(L.garden), deck = back(L.deck), ramp = back(L.ramp);
    items(FUTURE, HOME, 0.42); items(FUTURE, garden, 0.42); items(FUTURE, deck, 0.46); items(FUTURE, ramp, 0.44); items(FUTURE, back(EXPRESS), 0.5, 2);
    pad(FUTURE, HOME, 0.2); pad(FUTURE, WAYS.future.runup, 0.36); pad(FUTURE, garden, 0.66, -3, 4.6); pad(FUTURE, deck, 0.3, 3, 4.6); pad(FUTURE, ramp, 0.12, 4, 4.4); pad(FUTURE, ramp, 0.62, -3.2, 5, 1.6); pad(FUTURE, ramp, 0.84, 0, 5, 1.6);
    line(FUTURE, MOUND, 0.2, 0.8, 4); line(FUTURE, garden, 0.2, 0.36, 4); line(FUTURE, deck, 0.6, 0.86, 6, (t) => 4 * Math.sin(t * 5)); line(FUTURE, ramp, 0.2, 0.36, 6, (t) => 4 * Math.sin(t * 6)); line(FUTURE, back(EXPRESS), 0.2, 0.44, 4); for (const [[x, y, z]] of TRAMPS) air([x, y + 9, z - 3], [x + 6, y + 14, z - 17], 2, 2);
  });
  inside(k, PARK, () => { const L = LAPS.park, play = back(L.play), foot = back(L.foot), bowl = back(L.bowl);
    items(PARK, HOME, 0.45); items(PARK, WAYS.park.market, 0.4); items(PARK, foot, 0.66); items(PARK, play, 0.55);
    pad(PARK, HOME, 0.24); pad(PARK, STATION, 0.5); pad(PARK, bowl, 0.3, 5, 4.6); pad(PARK, play, 0.28, 4, 4.6); pad(PARK, back(L.pier), 0.3, 1.5, 5, 1.4); pad(PARK, back(L.lawn), 0.24, 0, 5, 1.2);
    line(PARK, STATION, 0.1, 0.4, 3); line(PARK, bowl, 0.3, 0.8, 6, () => 9.6, 1); line(PARK, play, 0.62, 0.86, 5, (t) => 4 * Math.sin(t * 5)); line(PARK, back(L.pier), 0.6, 0.9, 3, () => -3); k.boostPad([-58.2, 0.78, 63.6], [0, -4, 0], { w: 3.6, l: 5 }); air([19, 46, -111], [-20, 20, -121], 4, -9); k.boostPad([-50, 24.36, -105.2], [-2.5, -86, 0], { w: 4.4, l: 5 });
    for (const [i, [u, y]] of STEPS.entries()) { k.boostPad([stepAt(u + 6.5, 0)[0], y + 0.05, stepAt(u + 6.5, 0)[2]], STEP_YAW, { w: 5.4, l: 5, power: 1.7 }); if (i) k.kibble([stepAt(u - 3, y - 3), stepAt(u - 2.4, y + 2)], 2, 0); }
  });
  inside(k, STONE, () => { const L = LAPS.stone, slide = back(L.slide), rim = back(L.rim), tar = back(L.tar);
    items(STONE, HOME, 0.42); items(STONE, slide, 0.3, 4); items(STONE, rim, 0.55, 4); items(STONE, tar, 0.6);
    pad(STONE, back(GRASS), 0.2, 0, 5, 1.6); pad(STONE, back(GRASS), 0.56, 0, 5, 1.6); pad(STONE, HOME, 0.24); pad(STONE, HOME, 0.52, 0, 5, 1.4); pad(STONE, slide, 0.2, 0, 5, 1.8); pad(STONE, slide, 0.45, 0, 6, 1.2); pad(STONE, slide, 0.7, 0, 6); pad(STONE, rim, 0.72, -3, 4, 1.5); k.boostPad([43.4, 46.06, -107.6], [0, -104, 0], { w: 4, l: 5, power: 1.3 }); pad(STONE, back(L.meadow), 0.5); pad(STONE, tar, 0.84, 0, 5);
    pad(STONE, MOUND, 0.5, 0, 5, 1.6); line(STONE, MOUND, 0.2, 0.8, 4); k.boostPad([-114.8, 0.32, 20], [0, -20, 0], { w: 4, l: 10, power: 2.8 }); /* one before the thread and one behind it: it is there once in a race, and has to be worth it */ k.boostPad([-57.4, 30.16, -111.4], [0, -88, 0], { w: 3.2, l: 6 }); line(STONE, slide, 0.36, 0.56, 5, (t) => 4 * Math.sin(t * 7)); line(STONE, rim, 0.2, 0.42, 4); line(STONE, back(L.tail), 0.2, 0.6, 5); pad(STONE, back(L.tail), 0.3, 0, 5); pad(STONE, back(L.tail), 0.78, 0, 4, 0.5); line(STONE, tar, 0.66, 0.9, 5, (t) => 4 * Math.sin(t * 6)); air([106, 49, -93], [96, 45, -96], 2, 2); air([86, 45, -97], [76, 45, -98], 2, 3);
  });
  k.items([0, 0, 208], 180, { count: 5, gap: 2.7 }); k.kibble([[-3, 0, 170], [3, 0, 146], [-3, 0, 120], [0, 0, 100]], 8); const gang = k.curve(GANG, { step: 2 }).frames; for (const z of [157, 115, 79]) { const i = gang.findIndex((f) => f.pos.z < z), [a, m, b] = [gang[i - 1].pos, gang[i].pos, gang[i + 1].pos]; k.boostPad([m.x, m.y + 0.09, m.z], [Math.atan2(a.y - b.y, a.z - b.z) * 57.3, 180 + Math.atan2(a.x - b.x, a.z - b.z) * 57.3, 0], { w: 4.4, power: 1.4 }); }
}

export function sounds(k: TrackKit): void {
  const s = (at: V3, size: V3, name: string): void => { k.zone('trigger', at, size, { name }); };
  s([0, 6, -16], [28, 14, 8], 'my-music:all:future:0.3'); s([0, 6, -72], [28, 14, 8], 'sfx:portal'); for (const e of [FUTURE, PARK, STONE] as Era[]) inside(k, e, () => s([-5, 6, 150], [6, 14, 18], 'sfx:portal'));
  inside(k, PARK, () => s([8, 6, 150], [8, 14, 24], 'my-music:all:park:0.8')); inside(k, STONE, () => s([8, 6, 150], [8, 14, 24], 'my-music:all:stone:0.8'));
}

/** One flight over one valley, through the three ages in the order of the race, and then along the hall to the grid. */
export function flight(): FlyoverShot[] {
  const eye: V3[] = [[118, 112, 206], [18, 58, 222], [-78, 50, 214], [-168, 62, 206]], look: V3[] = [[0, 60, -40], [16, 22, -20], [8, 18, -10], [-20, 18, -20]], go = (era: Era, i: number): FlyoverShot => { const at = (p: V3): V3 => [p[0] + AT[era][0], p[1], p[2] + AT[era][2]]; return { from: at(eye[i]), to: at(eye[i + 1]), lookFrom: at(look[i]), lookTo: at(look[i + 1]), dur: SHOTS[i][0] }; };
  return [go(FUTURE, 0), go(PARK, 1), go(STONE, 2), { from: [8, 17, 96], to: [0, 7.4, 32], lookFrom: [0, 10, 30], lookTo: [0, 3, -40], dur: SHOTS[3][0] }];
}

/** What stands on the edge. Always on the edge. */
export function breakables(k: TrackKit): void {
  const edge = (era: Era, list: P[], a: number, b: number, n: number, names: Kn.KnockName[], side: 1 | -1): void => { for (let i = 0; i < n; i++) { const t = a + (b - a) * (i + 0.5) / n, m = on(k, era, list, t), q = on(k, era, list, t, side * (m.w - 0.7)); Kn.knock(k, names[i % names.length], [q.at[0], q.at[1] + 0.05, q.at[2]], { rot: m.yaw + 90 * side, scale: 1.25, seed: i * 7 + 1 }); } };
  inside(k, FUTURE, () => { const L = LAPS.future; edge(FUTURE, HOME, 0.5, 0.7, 3, ['plant', 'bowl'], -1); edge(FUTURE, back(L.garden), 0.4, 0.62, 4, ['bowl', 'mug', 'bauble'], 1); edge(FUTURE, back(L.deck), 0.5, 0.8, 5, ['goblet', 'vase', 'bauble'], -1); });
  inside(k, PARK, () => { edge(PARK, STATION, 0.4, 0.7, 3, ['book', 'mug'], -1); edge(PARK, WAYS.park.market, 0.44, 0.7, 5, ['fruit', 'can', 'bottle', 'plant'], 1); edge(PARK, back(LAPS.park.lawn), 0.3, 0.6, 3, ['mug', 'plate'], 1); });
  inside(k, STONE, () => { edge(STONE, MOUND, 0.3, 0.8, 5, ['pot', 'bowl', 'candle'], -1); edge(STONE, back(LAPS.stone.rim), 0.2, 0.4, 3, ['pot', 'bowl'], 1); edge(STONE, back(LAPS.stone.meadow), 0.6, 0.8, 3, ['pot', 'fruit'], 1); });
}
