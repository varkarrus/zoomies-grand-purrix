// BARLEY THERE, part 13: what the race needs. Boxes, kibble, sounds, three looks at the valley before the start, and the straw man of whom nobody is quite sure.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { backs, between } from './barley_field.ts';
import { BARN, beside, CABLE, flat, from, ground, HOLLOW, LIFT, LINE, ROOF, ROUND, RUNG, SPUR, TERRACES, yawTo } from './barley_plan.ts';
import type { Roads } from './barley_road.ts';

const up = (p: readonly V3[], y: number): V3[] => p.map(([a, b, c]): V3 => [a, b + y, c]);

function boxes(k: TrackKit, r: Roads): void {
  const row = (road: Roads['low'], s: number, count = 5, off = 0): void => { const [p, y] = beside(road, s, off, 0.05); k.items(p, y, { count, gap: count > 3 ? 3 : 2.6 }); };
  row(r.barley, 158); row(r.low, 150); row(r.low, 306); row(r.hops, 108); row(r.race, 116);
  k.items([TERRACES[1].x + 2.4, TERRACES[1].y + 0.05, 46], 192, { count: 2, gap: 2.8 }); // for whoever takes the strings
  const h = HOLLOW[5]; k.items([h[0], h[1] + 0.05, h[2]], yawTo(HOLLOW[4], HOLLOW[6]), { count: 2, gap: 2.6 });
  k.items([ROUND[6][0] - 1.4, ROUND[6][1] + 0.05, ROUND[6][2] + 5], yawTo(ROUND[6], ROUND[7]), { count: 2, gap: 2.8 }); // the way round with the hay is the longer one
  // kibble says where one could go as well
  k.kibble(up(CABLE.slice(2, 6), 0.5), 6); k.kibble(up(CABLE.slice(8, 11), 0.5), 5); k.kibble(up(RUNG.slice(2, 6), 0.4), 6); k.kibble(HOLLOW.slice(3, 7), 6); k.kibble(between().slice(1, 8), 7); k.kibble(up(backs().slice(2, 7), 3.6), 6);
  k.kibble([from(BARN.at, BARN.yaw, 10), from(BARN.at, BARN.yaw, 24)], 4); k.kibble([[TERRACES[0].x, TERRACES[0].y, 82], [TERRACES[0].x - 1, TERRACES[0].y, 66]], 3); k.kibble([from(ROOF.at, ROOF.yaw, 1, 0, 2.4), from(ROOF.at, ROOF.yaw, 8, 0, 3.7)], 3); k.kibble(LIFT.slice(2, 6), 6, 0.4);
  const [a] = beside(r.barley, 262, 0, 2.6), [b] = beside(r.low, 2, 0, 9); k.kibble([a, [(a[0] + b[0]) / 2, a[1] + 2, (a[2] + b[2]) / 2 - 4], b], 6, 0.4);
}

/** He hangs in the field like all the others. Then he hangs somewhere else. Straw is not supposed to do that. */
function strawCat(k: TrackKit, r: Roads): void {
  const spots = ([[r.low, 128, 13.4, -100], [r.low, 316, 12.2, 160], [r.barley, 128, -12.6, 60]] as const).map(([road, s, o, t]) => { const [p, y] = beside(road, s, o); return { p, yaw: ((y + t) * Math.PI) / 180 }; }), home = spots[0], lap = (c: MotionContext): number => (c.finalT >= 0 ? 2 : c.leaderLap >= 2 ? 1 : 0);
  k.star('scarecrow', 'scarecrow', { at: home.p, rot: (home.yaw * 180) / Math.PI, scale: 1.7, watch: false, act: (_t, c) => (lap(c) === 2 ? 'dance' : 'hang'), motion: (_t, p, q, c) => { const s = spots[lap(c)]; p.set(...s.p); q.set(0, Math.sin(s.yaw / 2), 0, Math.cos(s.yaw / 2)); } });
}

function sounds(k: TrackKit, r: Roads): void {
  const say = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', [at[0], at[1] + 3, at[2]], size, { name: `sfx:${name}`, when }); }, on = (road: Roads['low'], s: number, name: string, when?: (t: number, c: MotionContext) => boolean): void => { const [p, y] = beside(road, s, 0, 3); k.zone('trigger', p, [22, 9, 6], { rot: y, name: `sfx:${name}`, when }); };
  for (const s of [92, 146]) on(r.low, s, 'bell'); on(r.low, 12, 'feather'); on(r.low, 300, 'crowd'); on(r.race, 60, 'splash'); on(r.race, 172, 'splash'); on(r.hops, 150, 'songbird'); on(r.barley, 86, 'songbird', (_t, c) => c.leaderLap < 2); on(r.low, 60, 'songbird'); say('creak', from(BARN.at, BARN.yaw, 4), [24, 14, 8]); say('steam', LIFT[1], [12, 14, 18]); say('whoosh', from(BARN.at, BARN.yaw, BARN.len + 10, 0, 18), [20, 12, 8]);
}

function crowd(k: TrackKit, r: Roads): void {
  const on = (road: Roads['low'], s: number, off: number, turn: number, pose: 'wave'): void => { const [p, y] = beside(road, s, off); k.spectator(p, y + turn, { pose }); };
  for (const [road, s, off, names] of [[r.low, 34, -9.4, ['bottle', 'bottle', 'jar']], [r.low, 262, 8.4, ['pot', 'plant', 'pot']], [r.low, 296, 8.2, ['fruit', 'fruit', 'bowl', 'fruit']], [r.low, 336, -8.4, ['plant', 'pot', 'plant']], [r.hops, 150, 8.6, ['pot', 'jar', 'pot']], [r.hops, 226, -8.2, ['bottle', 'bottle']], [r.race, 34, 7.4, ['bottle', 'jar', 'bottle']], [r.race, 128, -7.4, ['pot', 'bottle', 'pot']], [r.barley, 104, -9.6, ['lantern', 'jar']]] as const) for (const [i, name] of names.entries()) { const [p, y] = beside(road, s + i * 2.4, off, 0.12); knock(k, name, p, { rot: y + 90 }); }
  on(r.low, 122, 13, -110, 'wave'); on(r.low, 344, 12, -120, 'wave'); { const x = SPUR.at[0] - 8, z = SPUR.at[1] + 6; k.spectator([x, ground(x, z), z], -70, { pose: 'sleep' }); }
  // a breakfast in the grass with the best view of the leap, and nobody looking
  const [p, y] = beside(r.low, 24, 17); k.group({ at: [p[0], p[1] + 0.05, p[2]], rot: y }, () => { k.box(8, 0.08, 5.6, { mat: 'checks', solid: false }); k.cyl(0.9, 1.1, flat('#c99a5a', [2.4, 0.08, 1], { sides: 10, solid: false })); }); k.spectator([p[0] - 1.6, p[1] + 0.1, p[2] + 1], y + 150, { pose: 'loaf' }); k.spectator([p[0] + 1.4, p[1] + 0.1, p[2] - 1.2], y + 240, { pose: 'sit' }); knockRow(k, ['bottle', 'bowl', 'jar'], [p[0], p[1] + 0.12, p[2] - 1.4], [p[0] + 1.6, p[1] + 0.12, p[2] + 1.4], 3);
  const [q, z] = beside(r.barley, 92, 10.4); knockRow(k, ['bottle', 'jar', 'bottle', 'pot'], q, beside(r.barley, 104, 10.4)[0], 5, { rot: z - 90 });
}

export function life(k: TrackKit, r: Roads): void {
  boxes(k, r); strawCat(k, r); sounds(k, r); crowd(k, r);
  k.flyover(
    { from: [-86, 78, 20], to: [-58, 72, -30], lookFrom: [60, 6, 60], lookTo: [80, 14, 10], dur: 3.8 }, // the valley, and how much of it is white
    { from: [150, 9, 164], to: [66, 8, 164], lookFrom: [70, 6, 110], lookTo: [16, 14, 96], dur: 3.6 }, // through the fog past those who live in it
    { from: [-128, 74, -98], to: [LINE[0] - 24, 70, -83], lookFrom: [-40, 58, -80], lookTo: [SPUR.at[0], 56, SPUR.at[1]], dur: 3.6 });
}
