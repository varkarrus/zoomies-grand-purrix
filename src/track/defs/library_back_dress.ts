// Late Returns, part 4: closing time. The moon in the windows, what the Librarian has put up since the front, boxes, biscuits, the late arrivals, and the lights going out.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { BRASS, CREAM, DARK, INK, IRON, PAPER, RED, WINE, gloss, metal, notice } from './library_hall.ts';
import { BAY, DESK, GAL, SUN, TABLE, TOPS, X0, X1, ZN, ZS } from './library_plan.ts';
import { CHAIRS } from './library_rooms.ts';
import { BANISTER } from './library_ways.ts';
import { DECK, FLING, MAP } from './library_back_plan.ts';

const RAD = Math.PI / 180, smooth = (x: number): number => { const y = x < 0 ? 0 : x > 1 ? 1 : x; return y * y * (3 - 2 * y); };

/** Lamplight below, night above. On the last lap the caretaker has been round with the switch, and only the moon and the reading lamps are left. */
export const NIGHT = {
  sky: { top: '#0b1238', mid: '#33478c', bottom: '#4b4a86', stars: { amount: 0.7, twinkle: 0.6 }, clouds: { color: '#6c7cc0', shadow: '#2c3570', amount: 0.35, style: 'streaks' }, disc: { dir: SUN, size: 0.075, color: '#fff3d2', glow: 0.8, kind: 'moon' } }, fog: { color: '#46508f', near: 170, far: 800, max: 0.42 },
  sun: { dir: SUN, color: '#aebfff', intensity: 1.02, shadow: '#2c2f74', shadowStrength: 0.76 }, ambient: { sky: '#c3bfe8', ground: '#a88672', intensity: 0.5 }, shade: { hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.2 }, ambientFx: [{ kind: 'dust', amount: 0.7, color: '#cfd8ff' }],
  looks: { out: { sky: { top: '#080d2c', mid: '#283a7c' }, fog: { color: '#36427f' }, sun: { color: '#a5bcff', intensity: 1.12 }, ambient: { sky: '#96a2e2', ground: '#6f6490', intensity: 0.45 } } }, fade: 1.6, wear: (c) => (c.finalT >= 0 ? 'out' : ''),
} satisfies DeepPartial<StyleSpec>;

/** Honey only where the lamps reach, moon-blue above; the pools round the lamps of the north aisle stay warm. */
export const MOONLIT = `if (wpos.x > ${X0 - 0.3} && wpos.x < 214.5 && wpos.z > ${ZS - 0.3} && wpos.z < ${ZN + 0.3}) { albedo *= mix(vec3(1.02, .86, .78), vec3(.40, .47, .92), smoothstep(4., 58., wpos.y));
    vec2 q = vec2((fract((wpos.x - (${X0}))/${BAY} + .5) - .5)*${BAY}, wpos.y - 39.); emissive += vec3(1., .56, .20)*.30*exp(-dot(q, q)*.009)*smoothstep(${ZN - 3.5}, ${ZN - 0.5}, wpos.z); }`;
/** Glass and light shafts with the moon behind them instead of the sun. Call after `paints`. */
export function moonshine(k: TrackKit): void {
  k.mat('pane', { color: '#9db8ff', shade: 'glass', alpha: 0.5, scale: 1, ink: 0, glsl: `vec2 p = vec2(uv.x + uv.y*.62, uv.x - uv.y*.62)/3.4, id = floor(p), f = abs(fract(p) - .5); float h = hash21(id), lead = smoothstep(.44, .47, max(f.x, f.y)); vec3 c = h < .5 ? vec3(.34,.52,1.) : h < .8 ? vec3(.62,.78,1.) : h < .9 ? vec3(.72,.36,.86) : vec3(.20,.66,.74); albedo = mix(c, vec3(.03,.03,.07), lead); emissive = c*(1. - lead)*.62; alpha = mix(alpha, .95, lead);` });
  k.mat('beam', { color: '#9ab4ff', shade: 'holo', alpha: 0.34, scale: 1, double: true, glsl: 'alpha *= smoothstep(10., 46., distance(wpos, cameraPosition))*smoothstep(0., .16, uv.x)*smoothstep(1., .84, uv.x)*mix(.10, 1., uv.y)*(.30 + 1.2*noise(vec2(uv.x*11. + wpos.x*.02, time*.04)));' });
}
/** Two minutes to nine for as long as there are laps left. Then it is nine. */
export const NINE = (t: number, finalT: number): number => (finalT >= 0 ? 9 : 8.96 - 0.7 * Math.exp(-Math.max(0, t) / 45));

/** Along the road, in the order in which one is asked to leave. */
export function notices(k: TrackKit): void {
  k.deco(() => { for (const z of [-9, 9]) k.cyl(0.2, 3.4, metal(BRASS, [-36.9, 21.6, z], { sides: 6 })); k.box(0.6, 6.2, 25, gloss(DARK, [-36.9, 15.4, 0])); k.box(0.75, 5.6, 24.2, metal(BRASS, [-36.9, 15.7, 0])); });
  k.sign({ at: [-36.45, 18.5, 0], rot: 90, size: [23.4, 5], text: 'WE CLOSE AT NINE.\nPLEASE HURRY QUIETLY.', fg: CREAM, bg: WINE, font: 'serif' }); k.sign({ at: [-37.35, 18.5, 0], rot: -90, size: [23.4, 5], text: 'YOU ARE GOING\nTHE WRONG WAY.', fg: CREAM, bg: WINE, font: 'serif' });
  // her portrait keeps the time
  k.mover('nine', { solid: false, motion: (_t, p, q, c) => { const a = smooth((c.finalT - 1) / 1.2) * Math.PI, h = 18 * RAD, x = Math.sin(a / 2), w = Math.cos(a / 2); p.set(-119.6, 12.4, -45.9); q.set(x * Math.cos(h), w * Math.sin(h), -x * Math.sin(h), w * Math.cos(h)); }, build: () => {
    k.box(16.6, 0.4, 0.4, metal(BRASS, [-1, -0.2, 0])); k.box(14.2, 6.8, 0.6, gloss(DARK, [0, -3.4, 0])); k.box(13.6, 6.2, 0.76, metal(BRASS, [0, -3.1, 0])); k.sign({ at: [0, 0, 0.42], size: [13, 5.6], text: 'I GO HOME\nAT NINE.', fg: INK, bg: PAPER, font: 'hand' }); k.sign({ at: [0, 0, -0.42], rot: [180, 0, 0], size: [13, 5.6], text: 'IT IS NINE.', fg: CREAM, bg: RED, font: 'display' });
  } });
  k.deco(() => k.box(9, 1.6, 0.3, metal(BRASS, [X0 + 0.5, 19, -41], { rot: 90 }))); k.sign({ at: [X0 + 0.7, 19.8, -41], rot: 90, size: [8.6, 1.3], text: 'THE LIBRARIAN', fg: INK, font: 'serif' });
  notice(k, [-50.5, TABLE + 9.4, -56], -90, 'BOOKS ARE NOT STAIRS.', [15, 3], { chain: 4.6, back: 'THANK YOU.' });
  notice(k, [210.2, GAL + 9.5, 2], -90, 'TIME FLIES.\nGO AFTER IT.', [17, 6.4]); notice(k, [X1 + 3.5, GAL + 18.6, -62], 90, 'WAY OUT', [15, 4.4]);
  notice(k, [19, GAL + 7.4, -100.9], 76, 'NO RETURNS\nBY THE WINDOW', [10, 4.6], { post: 1.6 }); notice(k, [-46.2, GAL + 8.6, -96.4], 34, 'ESPECIALLY\nNOT THIS ONE', [10, 4.4], { post: 2.6, bg: RED });
  k.deco(() => { const arch: V3[] = Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI; return [-45.2 - Math.cos(a) * 8.4, GAL + 3 + Math.sin(a) * 12, -41]; }); k.tube(arch, 0.45, metal(IRON, undefined, { sides: 7 })); k.tube(arch.map(([x, y, z]): V3 => [-45.2 + (x + 45.2) * 0.9, GAL + 3 + (y - GAL - 3) * 0.9, z]), 0.24, metal(BRASS, undefined, { sides: 6 })); }); notice(k, [-45.2, GAL + 13, -40.8], 0, 'STILL CLOSED', [11, 4], { bg: RED, back: 'CLOSED' });
  notice(k, [-22, TOPS + 6.6, 37], 206, 'LOW ROAD:\nMICE ONLY', [7.4, 3.8], { post: 3.9 }); notice(k, [21, TOPS + 7.4, 43.6], -78, 'MIND THE GAP IN\nYOUR EDUCATION', [10, 4.4], { post: 4.6 }); notice(k, [-23.4, TOPS + 6, 82.2], -112, 'FINE. THEY\nARE STAIRS.', [6.8, 3.6], { post: 3.6 });
  notice(k, [97, TOPS + 8.4, 87], -128, 'THE WORLD (1 MAP)\n114 YEARS LATE\nFINE: 41,610 FISH', [13, 6.4], { post: 4.6 });
}

/** Boxes, biscuits, pads, an audience, and something to knock over. */
export function treats(k: TrackKit): void {
  k.items([6, 0, 0], 270, { count: 5 }); k.items([-116, 0, -28], 180, { count: 4 }); k.items([-26, TABLE, -56], 90, { count: 4 }); k.items([197.1, GAL, -20], 180, { count: 4 }); k.items([4, GAL, -90.2], 270, { count: 4 }); k.items([52, DECK, 60.5], 90, { count: 4 });
  k.items([68, 0, 78], 90, { count: 3 }); k.items([-7, GAL, -61], 72, { count: 3 }); k.items([104, 0, 63], 130, { count: 3 });
  k.boostPad([-22, GAL + 0.1, -90.2], 270, { w: 6 }); k.boostPad([-45, GAL + 0.1, 2], 0, { w: 6 }); k.boostPad([70, DECK + 0.1, 60.5], 90, { w: 6 });
  k.kibble([[-112, 0, -17], [-111.4, 0, -40]], 3); k.kibble([[-60.4, 5, -56.5], [-54, 10, -56.5], [-48, TABLE + 1, -56.5]], 3, 1); k.kibble([[12, 13, -56.4], [19, 15, -56.4], [26, 13.4, -56.4]], 3, 0.6); k.kibble(FLING.slice(0, 6), 6, 0); k.kibble([...BANISTER].reverse().slice(1, 9), 6, 1.3);
  k.kibble([[52, GAL, -35], [84, GAL, -34.6]], 4); k.kibble([[40, GAL, -90.2], [14, GAL, -90.2]], 3); k.kibble([[7, 29.4, 60.4], [13, 30.6, 60.4], [19, 28.6, 60.4]], 3, 0.6); k.kibble(MAP.slice(10, -8).map((q): V3 => q.p), 6); k.kibble([[40, 0, 59], [76, 0, 59]], 5); k.kibble([[-24, 22, 45.6], [-13, 14, 47.6], [-4, 5, 48.4]], 3, 0);
  for (const [x, y] of [[-29, 24], [-17, 18], [-8, 12], [3, 6]]) k.kibble([[x, y, 77.5], [x + 0.1, y, 77.5]], 1); k.kibble([[14, DESK, 14.6], [44, DESK, 14.6]], 4); k.kibble([[118, 0, 40], [115, 0, 16]], 3);
  k.zone('reverb', [0, 48, 9], [256, 104, 176], { name: 'cathedral', power: 1 }); k.zone('reverb', [170.5, 58, -29], [82, 66, 94], { name: 'hall', power: 0.8 });
  // everybody who remembered at once, with the thing they remembered; and those who live here
  const seat = (x: number, y: number, z: number, yaw: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave', coat?: number) => k.spectator([x, y, z], yaw, { pose, coat });
  seat(10.5, DESK, 21, 160, 'wave'); seat(15, DESK, 21.4, 170, 'sit'); for (const [x, z] of [[30, 35.6], [8, 35.6], [-14, 35.6]]) seat(x, TOPS, z, x > 0 ? 180 : 20, x > 0 ? 'sit' : 'loaf'); seat(66, TOPS, 86, 190, 'wave'); seat(78, TOPS, 86, 200, 'sit'); seat(-10, TOPS, 86.4, 180, 'loaf'); seat(44, TOPS, 47, 20, 'sit');
  for (const [x, z, r] of CHAIRS) seat(x, GAL + 4.8, z, r, 'sleep'); seat(-108, 0.1, 70, 110, 'sleep'); seat(-107, 0.1, 61, 60, 'loaf'); seat(66, GAL + 3.4, -41, 0, 'sit'); seat(-20, GAL + 3.4, -41, 10, 'sit'); seat(40, GAL + 3.45, -100.2, 0, 'loaf'); seat(-14, GAL + 3.45, -100.2, 20, 'wave');
  for (const [x, z, r] of [[-66, 13, 200], [-72, 13.6, 180], [-78, 13, 170], [-60, -41, 200], [-66, -40.6, 190], [-72, -40.4, 180]] as const) seat(x, 0, z, r, x % 4 ? 'wave' : 'sit');
  knockRow(k, ['pencils', 'book', 'candle', 'mug', 'scroll'], [-40, TABLE, -49.2], [-17, TABLE, -49.2], 5, { rot: 180 }); knockRow(k, ['book', 'mug', 'pencils', 'figurine'], [-46, TABLE, -62.8], [-6, TABLE, -62.8], 7, { rot: 0 }); knockRow(k, ['scroll', 'pencils', 'clock', 'book'], [24, DESK, 21.2], [46, DESK, 21.2], 4, { rot: 180 });
  for (const [i, a] of [222, 246, 270, 294, 318].entries()) knock(k, (['book', 'mug', 'book', 'scroll', 'book'] as const)[i], [-88 + Math.sin(a * RAD) * 21.6, 0, -28 + Math.cos(a * RAD) * 21.6], { scale: 1.35 });
  for (const [kind, x, z] of [['book', 40, -8.4], ['mug', 14, 8.2], ['book', -14, -8.2], ['candle', -26, 8.4], ['book', -4, 43.4], ['book', 12, 44], ['scroll', 48, 73], ['book', 60, 83], ['mug', 78, 82.6]] as const) knock(k, kind, [x, 0, z], { scale: 1.35 });
  // in with the moon, over the tail of the queue; round the world; and down behind the grid
  k.flyover(
    { from: [3, 72, -205], to: [17, 47.4, -46], lookFrom: [24, 62, -60], lookTo: [-6, 27, 24], dur: 4 },
    { from: [28, 47, 34], to: [62, 40, 24], lookFrom: [80, 28, 60], lookTo: [104, 12, 36], dur: 3.4 },
    { from: [30, 26, 9], to: [-12, 9, 6], lookFrom: [-40, 13, 0], lookTo: [-90, 6, -4], dur: 3.6 },
  );
}
