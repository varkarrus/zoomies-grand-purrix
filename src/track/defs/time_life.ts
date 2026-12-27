// TIME FLIES, what one picks up, breaks, hears and is pushed by, and the flight over the valley before the start.
import type { FlyoverShot, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as Kn from '../props/knockables.ts';
import { AT, FUTURE, HALL, LAPS, PARK, STONE, points, type Era, type P } from './time_plan.ts';
import { BELLY } from './time_stone.ts';
import { BACK } from './time_park.ts';
import { EXPRESS } from './time_future.ts';
import { SHOTS } from './time_look.ts';

/** A place on a road: how far along its middle line (0..1), and how far to the right. `yaw` = where one is heading there. */
export function on(k: TrackKit, era: Era, list: P[], t: number, x = 0): { at: V3; yaw: number; w: number } { const f = k.curve(points(era, list), { step: 1 }).frames, q = f[Math.round(t * (f.length - 1))]; return { at: [q.pos.x + q.right.x * x, q.pos.y, q.pos.z + q.right.z * x], yaw: Math.atan2(q.tan.x, q.tan.z) * 180 / Math.PI, w: q.w }; }

const inside = (k: TrackKit, era: Era, fn: () => void): void => { k.group({ at: AT[era] }, fn); };

export function pickups(k: TrackKit): void {
  const items = (era: Era, list: P[], t: number, count = 5, gap = 2.7): void => { const q = on(k, era, list, t); k.items(q.at, q.yaw, { count, gap }); }, pad = (era: Era, list: P[], t: number, x = 0, w = 5): void => { const a = on(k, era, list, t, x), b = on(k, era, list, Math.min(1, t + 0.02), x), d = Math.hypot(b.at[0] - a.at[0], b.at[2] - a.at[2]) || 1; k.boostPad([a.at[0], a.at[1] + 0.06, a.at[2]], [-Math.atan2(b.at[1] - a.at[1], d) * 180 / Math.PI, a.yaw, 0], { w }); };
  const line = (era: Era, list: P[], a: number, b: number, n: number, x: (t: number) => number = () => 0, lift = 0.8): void => { const p: V3[] = Array.from({ length: 9 }, (_, i) => on(k, era, list, a + (b - a) * i / 8, x(i / 8)).at); k.kibble(p, n, lift); }, air = (a: V3, b: V3, n: number, high: number): void => { k.kibble([a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + high, (a[2] + b[2]) / 2], b], n, 0); };
  k.items([0, 0, 152], 0, { count: 5, gap: 2.7 }); k.kibble([[-3, 0, 60], [3, 0, 84], [-3, 0, 108], [0, 0, 128]], 8);
  inside(k, STONE, () => { const L = LAPS.stone;
    items(STONE, L.tar, 0.52); items(STONE, L.rim, 0.62, 4); items(STONE, L.slide, 0.68, 4); items(STONE, LAPS.home, 0.42); items(STONE, BELLY, 0.5, 2);
    line(STONE, L.tar, 0.12, 0.36, 5, (t) => 4 * Math.sin(t * 6)); line(STONE, L.tail, 0.35, 0.8, 5); air([20, 60, -110], [36, 50, -110], 3, 2); line(STONE, L.slide, 0.16, 0.44, 6, (t) => 4 * Math.sin(t * 7)); line(STONE, LAPS.mound, 0.2, 0.8, 4); line(STONE, BELLY, 0.55, 0.8, 4);
    pad(STONE, L.slide, 0.62); pad(STONE, BELLY, 0.86, 0, 6); pad(STONE, L.rim, 0.42, 3.5, 4); air([54, 48, -105], [71, 45, -98], 2, 4); air([74, 45, -98], [92, 45, -96], 2, 4);
  });
  inside(k, PARK, () => { const L = LAPS.park;
    items(PARK, L.play, 0.4); items(PARK, L.foot, 0.42); items(PARK, L.market, 0.5); items(PARK, LAPS.home, 0.55); items(PARK, BACK, 0.62, 3);
    line(PARK, L.pier, 0.2, 0.8, 4, () => 3); line(PARK, L.play, 0.55, 0.8, 5, (t) => -4 * Math.sin(t * 5)); line(PARK, L.bowl, 0.2, 0.75, 6, () => -9.6, 1); line(PARK, BACK, 0.3, 0.55, 3); air([101, 61, -69], [138, 42, -43], 6, 4); line(PARK, LAPS.station, 0.2, 0.8, 4);
    pad(PARK, L.bowl, 0.62, -5, 4.6); pad(PARK, L.market, 0.3); pad(PARK, L.pier, 0.62, -3, 4);
  });
  inside(k, FUTURE, () => { const L = LAPS.future;
    items(FUTURE, L.ramp, 0.31); items(FUTURE, L.ramp, 0.76); items(FUTURE, L.deck, 0.42); items(FUTURE, L.garden, 0.42); items(FUTURE, LAPS.home, 0.4); items(FUTURE, EXPRESS, 0.5, 2);
    line(FUTURE, L.ramp, 0.38, 0.52, 6, (t) => 4 * Math.sin(t * 6)); line(FUTURE, L.deck, 0.56, 0.84, 6, (t) => 4 * Math.sin(t * 5)); air([-60, 109, -94], [-78, 92, -48], 5, 3); line(FUTURE, L.garden, 0.55, 0.85, 5); air([-8, 84, 51], [30, 62, 66], 5, 5); line(FUTURE, EXPRESS, 0.12, 0.3, 3); line(FUTURE, LAPS.mound, 0.2, 0.8, 4);
    pad(FUTURE, L.ramp, 0.14); pad(FUTURE, L.ramp, 0.36, 4.4); pad(FUTURE, L.ramp, 0.5, 4.4); pad(FUTURE, L.ramp, 0.62); pad(FUTURE, L.deck, 0.9); pad(FUTURE, L.runway, 0.5); pad(FUTURE, L.garden, 0.72, 3, 4.6);
  });
}

/** Things at the height of a paw, on both edges of the road. */
export function breakables(k: TrackKit): void {
  const edge = (era: Era, list: P[], a: number, b: number, n: number, names: Kn.KnockName[], side: 1 | -1, off = -0.7): void => { for (let i = 0; i < n; i++) { const t = a + (b - a) * (i + 0.5) / n, m = on(k, era, list, t), q = on(k, era, list, t, side * (m.w + off)); Kn.knock(k, names[i % names.length], [q.at[0], q.at[1] + 0.05, q.at[2]], { rot: m.yaw + 90 * side, scale: 1.25, seed: i * 7 + 1 }); } };
  inside(k, STONE, () => { edge(STONE, LAPS.stone.meadow, 0.3, 0.7, 4, ['pot', 'bowl'], 1); edge(STONE, LAPS.mound, 0.15, 0.85, 5, ['pot', 'bowl', 'pot', 'candle'], -1); edge(STONE, LAPS.home, 0.6, 0.9, 4, ['pot', 'fruit'], 1); });
  inside(k, PARK, () => { edge(PARK, LAPS.park.market, 0.16, 0.46, 6, ['fruit', 'can', 'bottle', 'plant'], 1); edge(PARK, LAPS.park.market, 0.55, 0.8, 5, ['jar', 'fruit', 'can'], -1); edge(PARK, LAPS.station, 0.3, 0.7, 4, ['book', 'mug'], 1); edge(PARK, LAPS.home, 0.5, 0.8, 5, ['plant', 'glass', 'plate'], -1); edge(PARK, LAPS.park.play, 0.12, 0.3, 4, ['mug', 'plate', 'bottle'], -1); });
  inside(k, FUTURE, () => { edge(FUTURE, LAPS.future.deck, 0.2, 0.6, 7, ['goblet', 'vase', 'bauble'], 1); edge(FUTURE, LAPS.future.garden, 0.2, 0.8, 8, ['bowl', 'mug', 'plant', 'bauble'], -1); edge(FUTURE, LAPS.future.ramp, 0.66, 0.72, 3, ['bauble'], 1); edge(FUTURE, LAPS.home, 0.55, 0.9, 5, ['plant', 'bowl'], 1); });
}

export function sounds(k: TrackKit): void {
  const s = (at: V3, size: V3, name: string): void => { k.zone('trigger', at, size, { name }); }, gate = (era: Era): void => inside(k, era, () => s([5, 6, 150], [6, 14, 18], 'sfx:portal'));
  s([0, 6, 24], [28, 14, 6], 'sfx:clockTick'); s([0, 6, 66], [28, 14, 6], 'sfx:creak'); s([0, 6, HALL.end - 8], [28, 14, 8], 'sfx:portal'); for (const e of [STONE, PARK, FUTURE] as Era[]) gate(e);
  inside(k, STONE, () => { s([-116, 6, 10], [24, 14, 8], 'sfx:splash'); s([-134, 6, -50], [22, 14, 10], 'sfx:dinosaur'); s([125, 48, -76], [20, 14, 10], 'sfx:whoosh'); s([118, 6, 90], [8, 14, 24], 'sfx:monsterYawn'); s([120, 6, 153], [8, 14, 30], 'sfx:giantStep'); s([66, 6, 150], [8, 14, 30], 'sfx:giantStep'); s([30, 6, 150], [8, 14, 30], 'sfx:dinosaur'); });
  inside(k, PARK, () => { s([-6, 6, 150], [8, 14, 24], 'my-music:all:park:0.8'); s([-60, 6, 146], [10, 14, 24], 'sfx:bell'); s([-104, 10, -60], [24, 14, 10], 'sfx:crowd'); s([100, 66, -70], [22, 18, 22], 'sfx:whoosh'); s([160, 16, -28], [24, 18, 14], 'sfx:crowd'); s([149, 6, 78], [26, 14, 8], 'sfx:train'); });
  inside(k, FUTURE, () => { s([-6, 6, 150], [8, 14, 24], 'my-music:all:future:0.6'); s([-50, 8, 148], [8, 14, 24], 'sfx:robovac'); s([80, 52, -24], [22, 16, 8], 'sfx:saucer'); s([68, 114, -160], [24, 14, 24], 'sfx:crowd'); s([-58, 110, -98], [24, 16, 10], 'sfx:whoosh'); s([-12, 86, 50], [10, 16, 26], 'sfx:whoosh'); s([116, 6, 90], [8, 14, 26], 'sfx:robovac'); });
}

/** One flight over one valley, in three ages, and then through the hall to the grid. time_look.ts dresses every shot in its own light. */
export function flight(): FlyoverShot[] {
  const eye: V3[] = [[-168, 62, 206], [-78, 50, 214], [18, 58, 222], [118, 112, 206]], look: V3[] = [[-20, 18, -20], [8, 18, -10], [16, 22, -20], [0, 60, -40]], go = (era: Era, i: number): FlyoverShot => { const at = (p: V3): V3 => [p[0] + AT[era][0], p[1], p[2] + AT[era][2]]; return { from: at(eye[i]), to: at(eye[i + 1]), lookFrom: at(look[i]), lookTo: at(look[i + 1]), dur: SHOTS[i][0] }; };
  return [go(STONE, 0), go(PARK, 1), go(FUTURE, 2), { from: [9, 19, 128], to: [0, 7.4, 34], lookFrom: [0, 12, 60], lookTo: [0, 3, -4], dur: SHOTS[3][0] }];
}
