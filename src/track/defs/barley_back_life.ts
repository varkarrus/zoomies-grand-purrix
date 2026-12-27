// MIST OPPORTUNITY, part 7: what the race needs. Boxes, kibble, sounds, small lamps along every edge, three looks at the evening, and somebody who has not moved.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { between, backs } from './barley_field.ts';
import { counting } from './barley_farm.ts';
import { BARN, beside, flat, from, HOLLOW, LINE, ROUND, SPUR, TERRACES, yawTo } from './barley_plan.ts';
import { EMPTIES, FLAGS, LEDGE, lie, onStairs, PLANKS, STAIRS } from './barley_back_plan.ts';
import { onRoof, type BackRoads } from './barley_back_road.ts';

const up = (p: readonly V3[], y: number): V3[] => p.map(([a, b, c]): V3 => [a, b + y, c]);

function boxes(k: TrackKit, r: BackRoads): void {
  const row = (road: Road, s: number, off = 0): void => { const [p, y] = beside(road, s, off, 0.05); k.items(p, y + 180, { count: 5, gap: 3 }); };
  row(r.race, 150); row(r.hops, 206); row(r.low, 322); row(r.low, 128); row(r.barley, 92);
  k.items([TERRACES[1].x - 1, TERRACES[1].y + 0.05, 46], 14, { count: 2, gap: 2.8 }); const h = HOLLOW[5]; k.items([h[0], h[1] + 0.05, h[2]], yawTo(HOLLOW[6], HOLLOW[4]), { count: 2, gap: 2.6 }); k.items(up([ROUND[5]], 0.05)[0], yawTo(ROUND[6], ROUND[5]), { count: 3, gap: 2.8 }); // the way round with the hay is the longer one
  // kibble says where one could go as well, and where the bales will throw one
  k.kibble(PLANKS.slice(1), 5); k.kibble(LEDGE.slice(1, 5), 4); k.kibble(up(FLAGS.slice(3, 7), 0.5), 6); k.kibble(up(FLAGS.slice(11, 15), 0.5), 5); k.kibble(HOLLOW.slice(3, 7), 5); k.kibble(up(EMPTIES.slice(2, 6), 0.6), 6); k.kibble(up(EMPTIES.slice(8, 11), 0.6), 4); k.kibble(between().slice(5, 11), 5); k.kibble(up(backs(14).slice(6, 9), 3.4), 4); k.kibble([onRoof(17, 1.6), onRoof(6, 4.4)], 4);
  const { faces, tops, pad } = STAIRS; for (let i = 0; i < 3; i++) { const a = i ? tops[i - 1] : 1.6, s = faces[i] - pad; k.kibble([onStairs(s + 4, 0, a + 5), onStairs(s + 11, 0, a + 12), onStairs(s + 19, 0, a + 14.4)], 4); }
}

/** One lamp every fifteen steps on both sides, yellow on the left and red on the right of whoever comes along: on the last lap they are what one sees of the road. */
function lamps(k: TrackKit, r: BackRoads): void {
  const mouths = between(); // where the old main road comes in there is no edge
  k.deco(() => { for (const [road, a, b] of [[r.barley, 8, 236], [r.mill, 40, 178], [r.hops, 14, 330], [r.low, 22, 342]] as const) for (let s = a; s < Math.min(b, road.length - 4); s += 15) for (const q of [-1, 1]) { const [p] = beside(road, s, q * 9.8, 0), y = lie(p[0], p[2]); if (Math.abs(y - p[1]) < 1.8 && mouths.every((m) => Math.hypot(m[0] - p[0], m[2] - p[2]) > 10)) k.place(q > 0 ? 'glim' : 'glim2', { at: [p[0], y - 0.1, p[2]] }); } });
  for (const [road, s] of [[r.barley, 70], [r.barley, 190], [r.mill, 80], [r.hops, 90], [r.hops, 250], [r.low, 88], [r.low, 170], [r.low, 210]] as const) { const [p] = beside(road, s, 9, 3); k.light(p, '#ffc25a', { intensity: 1.2, radius: 18 }); }
}

/** He hangs on his pole, and his board says so. Every lap the pole is empty and he hangs a little nearer to the road, and nobody has ever seen him do it. The two other poles are empty from the start, whatever their boards say. */
function straw(k: TrackKit, r: BackRoads): void {
  const near = (c: MotionContext): number => (c.finalT >= 0 ? 2 : c.leaderLap >= 2 ? 1 : 0);
  for (const [i, road, s, side, turn, says] of [[0, r.low, 158, 1, 35, 'THE SCARECROW\nHAS NOT MOVED'], [1, r.hops, 128, -1, -35, 'SCARECROW.\nSTAYS HERE.'], [2, r.low, 292, -1, -40, 'NOR HAS\nTHIS ONE']] as const) {
    const spots = [15.4, 12.8, 10.6].map((o) => beside(road, s - (o < 15 ? 3 : 0), side * o)[0]), [p, y] = beside(road, s, side * 15.4), face = y + turn, a = (face * Math.PI) / 180;
    k.group({ at: p, rot: face }, () => { k.cyl(0.2, 8.4, flat('#7a5a3e', [0, -0.6, -0.7], { sides: 6 })); k.box(7, 0.34, 0.34, flat('#7a5a3e', [0, 5.6, -0.7], { rot: [0, 0, 3], solid: false })); k.sign({ at: [4.6, 2.9, 0.2], size: [5.8, 2.3], text: says, fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c', double: true }); k.cyl(0.18, 2.2, flat('#7a5a3e', [4.6, -0.4, 0], { sides: 5, solid: false })); });
    if (i === 0) k.star('scarecrow', 'scarecrow', { at: p, rot: face, scale: 1.7, watch: false, act: (_t, c) => (near(c) === 2 ? 'point' : 'hang'), motion: (_t, o, q, c) => { o.set(...spots[near(c)]); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); } });
  }
}

function sounds(k: TrackKit, r: BackRoads): void {
  const on = (road: Road, s: number, name: string, when?: (t: number, c: MotionContext) => boolean): void => { const [p, y] = beside(road, s, 0, 3); k.zone('trigger', p, [22, 9, 6], { rot: y, name: `sfx:${name}`, when }); }, at = (p: V3, size: V3, name: string): void => { k.zone('trigger', p, size, { name: `sfx:${name}` }); };
  on(r.low, 104, 'bell'); on(r.low, 144, 'bell'); on(r.low, 318, 'crowd'); on(r.mill, 60, 'creak'); on(r.hops, 40, 'songbird', (_t, c) => c.leaderLap < 2); on(r.hops, 170, 'songbird', (_t, c) => c.leaderLap < 2); on(r.barley, 150, 'songbird', (_t, c) => c.leaderLap < 2); at(from(BARN.at, BARN.yaw, 12, 0, 3), [18, 9, 8], 'feather'); at(onRoof(-4, 6), [18, 14, 6], 'whoosh');
  for (let i = 0; i < 3; i++) { const p = onStairs(STAIRS.faces[i] - 8, 0, STAIRS.tops[i] + 1); k.zone('trigger', p, [22, 12, 5], { rot: 29.74, name: 'sfx:whoosh' }); }
}

function crowd(k: TrackKit, r: BackRoads): void {
  for (const [road, s, off, names] of [[r.low, 262, -8.4, ['pot', 'plant', 'pot']], [r.low, 296, 8.2, ['fruit', 'bowl', 'fruit', 'fruit']], [r.low, 336, 8.4, ['plant', 'pot', 'plant']], [r.low, 60, -8.8, ['bottle', 'bottle', 'jar']], [r.hops, 290, 8.4, ['pot', 'jar', 'pot']], [r.hops, 60, -8.4, ['bottle', 'bottle', 'jar']], [r.race, 200, 7.2, ['bottle', 'jar', 'bottle']], [r.race, 100, -7.2, ['pot', 'bottle', 'pot']], [r.barley, 60, 8.6, ['jar', 'lantern', 'jar']], [r.mill, 120, 8.2, ['pot', 'pot', 'jar']]] as const) for (const [i, name] of names.entries()) { const [p, y] = beside(road, s + i * 2.4, off, 0.12); knock(k, name, p, { rot: y - 90 }); }
  const sit = (road: Road, s: number, off: number, pose: 'wave' | 'sit' | 'sleep' | 'loaf'): void => { const [p, y] = beside(road, s, off); k.spectator(p, off > 0 ? y - 110 : y + 110, { pose }); };
  sit(r.low, 122, 13, 'wave'); sit(r.low, 340, 12, 'wave'); sit(r.low, 190, -12.4, 'loaf'); sit(r.hops, 296, 11.6, 'wave'); sit(r.hops, 96, -11.4, 'sleep'); sit(r.barley, 118, 11.4, 'sit'); sit(r.mill, 96, -11, 'wave');
  // supper on a cloth beside the stairs: they have come to see who misses one
  const q = onStairs(-8, 13.4, 0), y = lie(q[0], q[2]); k.group({ at: [q[0], y + 0.05, q[2]], rot: 30 }, () => k.box(8, 0.08, 5.6, { mat: 'checks', solid: false })); k.spectator([q[0] - 1.6, y + 0.1, q[2] + 1], 120, { pose: 'sit' }); k.spectator([q[0] + 1.4, y + 0.1, q[2] - 1.2], 150, { pose: 'loaf' }); knockRow(k, ['bowl', 'bottle', 'jar'], [q[0], y + 0.12, q[2] - 1.4], [q[0] + 1.6, y + 0.12, q[2] + 1.4], 3);
}

export function life(k: TrackKit, r: BackRoads): void {
  boxes(k, r); lamps(k, r); straw(k, r); sounds(k, r); crowd(k, r); counting(k, [SPUR.at[0], lie(...SPUR.at) + 0.1, SPUR.at[1]], 0);
  k.flyover(
    { from: [150, 40, 160], to: [96, 34, 176], lookFrom: [60, 10, 90], lookTo: [10, 26, 74], dur: 3.8 }, // the valley from its other side, and how much of it is white already
    { from: [26, 9, 138], to: [16, 22, 128], lookFrom: [-4, 14, 92], lookTo: [-20, 40, 62], dur: 3.4 }, // where one leapt this morning, one climbs tonight
    { from: [-34, 72, -52], to: [LINE[0] + 30, 71, -70], lookFrom: [-150, 66, -90], lookTo: [-172, 62, -92], dur: 3.6 }); // home, and the mill with the sun behind it
}
