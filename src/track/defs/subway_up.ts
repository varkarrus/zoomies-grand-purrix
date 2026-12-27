// MIND THE CAT, part 13: dressing above ground. Shops, a cinema, a fountain with a grudge, the bus and its passengers, and a front worthy of the station.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as SP from '../props/street.ts';
import { HALL, STREET } from './subway_line.ts';
import { block, row } from './subway_places.ts';
import { BUS, STAIRS } from './subway_street.ts';
import { catHead } from './subway_people.ts';
import { stop } from './subway_down.ts';
import { BLUE, CREAM, GINGER, GREEN, INK, NAVY, PINK, PLUM, RED, TEAL, YELLOW } from './subway_look.ts';
import { BRASS, clock, framed, globe, IRON, P, WARM } from './subway_parts.ts';

const Y = STREET, WATER = { mat: 'gloss', tint: '#9fe0f2' as Hex };
type Goods = 'cups' | 'boxes' | 'fish' | 'yarn' | 'hats' | 'milk' | 'claws' | 'beds';

/** A shop: panelled front, lit window with something in it, a door with a smaller door in it, a striped blind. Faces +z. `reach` = how far the blind comes out. */
function shop(k: TrackKit, at: V3, rot: number, w: number, c: Hex, name: string, blind: [Hex, Hex], goods: Goods, reach = 4.4): void {
  const H = 10, dw = 3.7, ww = w - dw - 1.6, wx = -w / 2 + 0.7 + ww / 2, dx = w / 2 - 0.7 - dw / 2, G = { mat: 'gloss', tint: c };
  k.deco(() => k.group({ at, rot }, () => {
    k.box(w, H, 0.5, { ...P('#4a3444'), at: [0, 0, 0.2] }); k.box(ww, 5.2, 0.2, { mat: 'glow', tint: '#ffdf9a', at: [wx, 2.5, 0.42] }); k.box(ww + 0.2, 2.2, 1, { ...G, at: [wx, 0.2, 0.6] }); k.box(w + 0.3, 0.4, 1.3, { ...P(INK), at: [0, 0, 0.6] }); for (let i = 0; i < 3; i++) k.box(ww / 3 - 0.5, 1.3, 0.12, { ...P(CREAM), at: [wx + (i - 1) * (ww / 3), 0.75, 1.1] });
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4, dx - dw / 2 - 0.1]) { k.box(0.9, H - 2, 1.2, { ...G, at: [x, 0, 0.6] }); k.box(1.05, 0.5, 1.5, { ...P(CREAM), at: [x, H - 2.6, 0.7] }); } for (let i = 1; i < 3; i++) k.box(0.18, 5.4, 0.3, { ...P(CREAM), at: [wx - ww / 2 + (i * ww) / 3, 2.4, 0.95] }); k.box(ww, 0.2, 0.3, { ...P(CREAM), at: [wx, 6, 0.95] }); k.box(ww, 0.3, 1.1, { ...P(CREAM), at: [wx, 2.35, 0.7] });
    k.box(dw - 0.9, 7.2, 0.3, { ...G, at: [dx, 0.3, 0.6] }); k.box(dw - 1.7, 3.2, 0.14, { mat: 'glow', tint: '#ffe9b8', at: [dx, 3.6, 0.78] }); k.cyl(0.72, 0.1, { ...P(INK), at: [dx, 1.5, 0.75], rot: [90, 0, 0], sides: 14 }); k.torus(0.76, 0.1, { mat: 'gloss', tint: BRASS, at: [dx, 1.5, 0.82], rot: [90, 0, 0], seg: 16, sides: 5 }); k.ball(0.16, { mat: 'gloss', tint: BRASS, at: [dx - 1, 3.4, 0.9], seg: 6 });
    k.box(w + 0.2, 2.1, 1.3, { ...G, at: [0, H - 2.1, 0.7] }); k.box(w + 0.8, 0.4, 1.9, { ...P(CREAM), at: [0, H, 0.8] });
    if (reach > 0) { const n = Math.round(w / 1.7), p = (w - 0.4) / n, a = 27, l = reach / Math.cos((a * Math.PI) / 180); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * p, col = P(blind[i % 2]); k.box(p, 0.14, l, { ...col, at: [x, H - 2.35 - (reach / 2) * Math.tan((a * Math.PI) / 180), 1.2 + reach / 2], rot: [a, 0, 0] }); k.cyl(p / 2, 0.13, { ...col, at: [x, H - 2.5 - reach * Math.tan((a * Math.PI) / 180), 1.14 + reach], rot: [90, 0, 0], sides: 10 }); } }
    const put = (n: number, f: (x: number, i: number) => void): void => row(wx - ww / 2 + 1, wx + ww / 2 - 1, n, f);
    if (goods === 'cups') { put(4, (x, i) => { k.cyl(0.42, 0.7, { ...P([RED, CREAM, TEAL, CREAM][i]), at: [x, 2.65, 0.95], r2: 0.55, sides: 10 }); k.torus(0.24, 0.07, { ...P([RED, CREAM, TEAL, CREAM][i]), at: [x + 0.6, 3, 0.95], rot: [90, 0, 0], seg: 10, sides: 4 }); }); catHead(k, [wx + 1.6, 4.4, 0.75], 0.85, INK); }
    else if (goods === 'boxes') put(4, (x, i) => { for (let j = 0; j <= i % 3; j++) k.box(1.5 - j * 0.2, 1.15, 0.8, { ...P(j % 2 ? '#d9a066' : '#c98a4e'), at: [x + j * 0.1, 2.65 + j * 1.15, 0.85], rot: (i * 7 + j * 11) % 14 - 7 }); });
    else if (goods === 'fish') put(5, (x, i) => { const y = 4.1 + (i % 2) * 0.3; k.ball(0.5, { mat: 'gloss', tint: ['#7fb8d9', '#ff9d84', '#9fd0b0'][i % 3], at: [x, y, 0.9], scale: [0.75, 1.7, 0.4], seg: 9 }); k.cone(0.5, 0.7, { mat: 'gloss', tint: ['#7fb8d9', '#ff9d84', '#9fd0b0'][i % 3], at: [x, y - 1.35, 0.9], scale: [1, 1, 0.3], sides: 6 }); k.box(0.05, 1.4, 0.05, { ...P(INK), at: [x, y + 0.8, 0.9] }); });
    else if (goods === 'yarn') { put(5, (x, i) => { const cc = [RED, BLUE, YELLOW, GREEN, PLUM][i]; k.ball(0.72, { ...P(cc), at: [x, 3.3, 0.9], seg: 11 }); k.torus(0.7, 0.1, { ...P('#ffffff'), at: [x, 3.3, 0.9], rot: [30 + i * 30, i * 40, 0], seg: 14, sides: 4 }); }); }
    else if (goods === 'hats') put(4, (x, i) => { const cc = [NAVY, PLUM, INK, '#8a5038'][i]; k.cyl(0.9, 0.1, { ...P(cc), at: [x, 3.4 + (i % 2) * 1, 0.9], sides: 14 }); k.ball(0.6, { ...P(cc), at: [x, 3.45 + (i % 2) * 1, 0.9], part: 0.5, seg: 12 }); k.box(0.12, 0.9 + (i % 2), 0.12, { mat: 'gloss', tint: BRASS, at: [x, 2.6, 0.9] }); });
    else if (goods === 'milk') put(6, (x, i) => { k.cyl(0.4, 1.2, { ...P('#fffdf4'), at: [x, 2.65, 0.9], sides: 10 }); k.cyl(0.2, 0.6, { ...P(i % 2 ? RED : BLUE), at: [x, 3.8, 0.9], sides: 8 }); });
    else if (goods === 'beds') { k.ball(1.6, { ...P(PLUM), at: [wx, 2.7, 0.9], scale: [1.4, 0.45, 0.5], seg: 14 }); k.ball(1.1, { ...P(GINGER), at: [wx, 3.4, 0.95], scale: [1.4, 0.7, 0.4], seg: 12 }); catHead(k, [wx + 1.4, 3.7, 1], 0.7, GINGER, { asleep: true }); }
    else put(3, (x, i) => { for (let j = 0; j < 4; j++) k.cone(0.22, 1.3, { ...P(['#fffaf0', '#ffd0d8', '#fffaf0'][i]), at: [x + (j - 1.5) * 0.36, 2.8, 0.9], rot: [0, 0, (j - 1.5) * -8], sides: 6 }); });
  }));
  k.group({ at, rot }, () => k.sign({ at: [0, H - 1.05, 1.42], size: [w - 1, 1.6], text: name, font: 'display', fg: '#fff8e6' }));
}

/** Box tree in a tub, clipped by somebody with one idea. `face` = where it looks. */
function tubTree(k: TrackKit, x: number, z: number, face: number, s = 1): void {
  k.blocker(3.2 * s, 2.4 * s, 3.2 * s, { at: [x, Y, z], rot: face }); k.deco(() => k.group({ at: [x, Y, z], scale: s, rot: face }, () => {
    k.box(3.2, 2.1, 3.2, { ...P(NAVY) }); k.box(3.5, 0.4, 3.5, { ...P(CREAM), at: [0, 2, 0] }); k.box(1.4, 1.4, 0.1, { ...P(YELLOW), at: [0, 0.35, 1.6], rot: [0, 0, 0] }); k.cyl(0.3, 4.6, { ...P('#8a5a3c'), at: [0, 2.2, 0], sides: 8 });
    const c: Hex = '#4fa05c', d: Hex = '#3f8a50'; k.ball(1.5, { ...P(d), at: [0, 5, 0], scale: [1, 0.8, 1], seg: 14 }); k.ball(2.35, { ...P(c), at: [0, 8, 0], scale: [1.1, 0.94, 0.95], seg: 20 }); for (const e of [-1, 1]) { k.cone(1.05, 2, { ...P(c), at: [e * 1.45, 9.3, 0], rot: [0, 45, -e * 15], sides: 4 }); k.ball(0.34, { ...P('#fff6d8'), at: [e * 0.95, 8.3, 2.02], seg: 8 }); for (const y of [-0.3, 0.12]) k.box(1.5, 0.08, 0.08, { ...P(d), at: [e * 1.9, 7.6 + y, 1.75], rot: [0, e * 20, e * y * 26] }); } k.ball(0.26, { ...P(PINK), at: [0, 7.72, 2.24], seg: 7 });
  }));
}

/** `way`: the houses at the right have a way through where the fish is sold. */
export function tabbyRoad(k: TrackKit, way = false): void {
  stop(k, [62, Y + 0.02, -232.5], 0, 5, 'TABBY ROAD', GINGER);
  shop(k, [25.5, Y, -160], 180, 15.5, '#b8433f', 'CAT CAFE', [RED, CREAM], 'cups'); shop(k, [42.5, Y, -160], 180, 14.5, '#2f7f55', 'BOX SHOP', [GREEN, CREAM], 'boxes'); if (!way) shop(k, [60, Y, -160], 180, 16, '#2d5fb8', 'FISH AND NAPS', [BLUE, CREAM], 'fish');
  shop(k, [35, Y, -207], 0, 17, PLUM, 'WOOL AND PREJUDICE', [PLUM, CREAM], 'yarn'); shop(k, [16.4, Y, -207], 0, 14.5, '#3a4478', 'HATS (HUMAN)', [YELLOW, NAVY], 'hats'); shop(k, [-2, Y, -207], 0, 15, '#2c8a88', 'MILK, AND MILK', [TEAL, CREAM], 'milk'); shop(k, [-22, Y, -207], 0, 18, '#c9602a', "THE CAT'S PYJAMAS", [GINGER, CREAM], 'beds');
  shop(k, [79, Y, -194], -90, 15, '#a34a7a', 'CLAWS AND EFFECT', [PINK, CREAM], 'claws', 3);
  cinema(k); fountain(k, [40, Y, -169]);
  for (const [x, z, w, d] of [way ? [33.5, -160.7, 33, 1.5] : [47.5, -160.7, 61, 1.5], [0, -206.3, 92, 1.5], [78.3, -207, 1.5, 62], [-16.4, -169, 1.2, 27]]) k.blocker(w, 10.4, d, { at: [x, Y, z], surf: 'slick' }); // shop fronts: one smooth wall each, no niches
  for (const [x, z, r] of [[23.4, -170.6, 20], [29.4, -169.8, 60]] as [number, number, number][]) { SP.cafeTable(k, [x, Y, z], { scale: 0.42, rot: r, solid: false }); for (const a of [0, 180]) { const t = ((r + a) * Math.PI) / 180, px = x + Math.sin(t) * 2.7, pz = z + Math.cos(t) * 2.7; SP.cafeChair(k, [px, Y, pz], { scale: 0.42, rot: r + a + 180, solid: false }); k.place(a ? 'patron1' : 'patron0', { at: [px, Y + 1.75, pz], rot: r + a + 180, solid: false }); } }
  for (const [x, z, a] of [[52, -176.5, 150], [18.4, -176, 130], [72.4, -178.6, 215], [7.6, -203.2, 20]]) tubTree(k, x, z, a);
  for (const [a, b] of [[[46.2, Y + 21, -207], [50, Y + 19, -160]], [[12, Y + 21, -207], [17, Y + 19, -160]], [[79, Y + 20, -214], [46, Y + 20, -216]], [[-17, Y + 21, -141], [17, Y + 20, -138]]] as [V3, V3][]) SP.bunting(k, a, b, { scale: 0.62, kind: 'fish', colors: [RED, YELLOW, BLUE, CREAM, GREEN] });
  for (const [x, z, r] of [[34.6, -177.8, 10], [36, -178.8, 60], [44.4, -178.2, 200], [30.4, -178.6, 120], [6, -201, 40], [7.6, -200.2, 90]]) SP.bird(k, [x, Y, z], { rot: r, scale: 0.6, kind: 'pigeon' });
  street2(k);
  k.place('commuter6', { at: [53.6, Y, -166.6], rot: 200 }); k.place('commuter2', { at: [34.4, Y, -166.4], rot: 150 }); k.place('commuter7', { at: [25, Y, -202.8], rot: 20 });
  // pavements: a pale border along the houses, so that the cobbles end somewhere
  k.deco(() => { for (const [a, b] of way ? [[17, 55.8], [74.2, 78]] : [[17, 78]]) block(k, a, b, Y, Y + 0.12, -164.8, -160.4, { mat: 'walk' }); block(k, -46, 46, Y, Y + 0.12, -206.6, -202.4, { mat: 'walk' }); block(k, 74.4, 78.6, Y, Y + 0.12, -224, -176, { mat: 'walk' }); });
  // round and round over the roofs
  k.mover('flock', { solid: false, motion: (t, p, q) => { p.set(18, Y + 34 + Math.sin(t * 0.7) * 3, -186); const a = -t * 0.24; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => { for (let i = 0; i < 6; i++) k.group({ rot: i * 13, at: [0, (i % 3) * 1.4, 0] }, () => k.group({ at: [26 + (i % 2) * 3, 0, 0] }, () => { k.ball(0.55, { ...P('#fffaf0'), scale: [0.8, 0.7, 1.9], seg: 7 }); for (const s of [-1, 1]) k.box(2, 0.1, 0.9, { ...P('#e4e9f5'), at: [s * 1.1, 0.35, 0], rot: [0, 0, s * 26] }); })); } });
}

/** Down to the station: paint on the road, a hoarding, things on brackets, and the queue for the bus that goes nowhere. */
function street2(k: TrackKit): void {
  const road = (x: number, z: number, yaw: number, w: number, h: number, text: string, fg: Hex, font: 'display' | 'hand' = 'display'): void => void k.sign({ at: [x, Y + 0.09, z], rot: [-90, yaw - 180, 0], size: [w, h], text, font, fg });
  road(-10, -131.5, 0, 9.5, 4.6, 'SLOW', '#d06a2c'); road(-10.4, -126.2, 6, 4.6, 2.4, 'no', RED, 'hand'); road(-6.3, -103.4, 6, 10, 4.4, 'CAT', '#d06a2c'); road(-5.7, -98.6, 6, 10, 3, 'MIND THE', '#d06a2c');
  // hoarding on the houses to the right
  k.group({ at: [-16.9, Y, -129], rot: 90 }, () => { k.deco(() => { k.box(23, 11.4, 0.5, { ...P(INK), at: [0, 8.6, 0.1] }); k.box(22, 10.4, 0.2, { ...P(TEAL), at: [0, 9.1, 0.42] }); for (const x of [-7, 0, 7]) { k.box(0.24, 0.24, 2.4, { ...P(INK), at: [x, 20.4, 1.2] }); k.cyl(0.55, 0.5, { mat: 'gloss', tint: YELLOW, at: [x, 19.9, 2.3], r2: 0.3, sides: 9 }); } catHead(k, [-6.6, 13, 0.9], 2.7, '#f4efe6', { eye: '#ffe08a' }); k.box(4.6, 0.8, 0.4, { ...P(INK), at: [-6.6, 15.2, 2.6] }); k.box(4.4, 1.6, 0.5, { ...P('#e8d6b8'), at: [-4.2, 9.6, 1], rot: [0, 0, 24] }); });
    k.sign({ at: [3.6, 16.2, 0.56], size: [13, 3.6], text: 'NINE LIVES', font: 'display', fg: '#fff8e6' }); k.sign({ at: [3.6, 13.3, 0.56], size: [13, 2.2], text: 'INSURANCE', font: 'display', fg: YELLOW }); k.sign({ at: [3.6, 10.7, 0.56], size: [13, 1.7], text: 'eight claims maximum', font: 'hand', fg: '#fff8e6' }); });
  SP.hangingSign(k, [-16.9, Y + 6.4, -170], { rot: 90, scale: 0.5, shape: 'mug', text: 'THE\nDRY PAW', solid: false });
  // the stop, in the shade of the bus; the timetable says 'soon'
  k.deco(() => { k.cyl(0.16, 7.4, { ...P(INK), at: [11.2, Y, -147.6], sides: 7 }); k.box(3.2, 2.6, 0.24, { ...P(RED), at: [11.2, Y + 7, -147.6], rot: 200 }); }); k.group({ at: [11.2, Y + 8.3, -147.6], rot: 200 }, () => { k.sign({ at: [0, 0, 0.16], size: [2.8, 2.2], text: 'BUS\nSOON', font: 'display', fg: '#fff8e6' }); });
  for (const [x, z, r, i] of [[13, -144.8, 215, 0], [13.4, -141.4, 190, 1], [13.2, -137.8, 185, 5]]) k.place(`commuter${i}`, { at: [x, Y, z], rot: r });
}

/** Every seat has a view of the exit. */
function cinema(k: TrackKit): void {
  const at: V3 = [-17, Y, -169]; k.group({ at, rot: 90 }, () => {
    k.deco(() => {
      k.box(24.9, 10.95, 0.6, { ...P('#7a2f4a'), at: [0, 0, 0.2] }); k.box(25.4, 0.5, 0.8, { ...P(INK), at: [0, 0, 0.25] }); for (const x of [-4.4, -1.5, 1.5, 4.4]) { k.box(2.5, 7, 0.3, { mat: 'gloss', tint: '#c98a3c', at: [x, 0.2, 0.6] }); k.box(1.7, 4.6, 0.12, { mat: 'glow', tint: '#ffd98a', at: [x, 2, 0.74] }); }
      for (const x of [-12, -6.4, 6.4, 12]) { k.box(1, 11, 0.9, { mat: 'gloss', tint: BRASS, at: [x, 0, 0.5] }); }
      // marquee, and a blade sign with ears
      k.box(27, 3.8, 3.4, { mat: 'gloss', tint: RED, at: [0, 11, 1.8], round: 0.3 }); k.box(25.4, 2.7, 0.2, { mat: 'glow', tint: '#fff3cf', at: [0, 11.55, 3.5] }); for (let i = 0; i < 17; i++) for (const y of [11.2, 14.5]) k.ball(0.24, { mat: 'glow', tint: i % 2 ? '#ffe08a' : '#ff9a6a', at: [-12.8 + i * 1.6, y, 3.6], seg: 6 });
      k.box(1.6, 15, 4.6, { mat: 'gloss', tint: PLUM, at: [0, 15.4, 2.6], round: 0.3 }); for (const s of [-1, 1]) k.extrude([[-1.4, 0], [1.4, 0], [s * 0.5, 2.6]], 1.4, { mat: 'gloss', tint: PLUM, at: [0, 30.2, 2.6 + s * 1.3], rot: 90 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.ball(0.22, { mat: 'glow', tint: '#ffe08a', at: [s * 0.86, 16.2 + i * 1.7, 4.7], seg: 6 });
    });
    k.sign({ at: [0, 12.9, 3.65], size: [24.6, 2.4], text: 'NOW SHOWING: BIRD (3 HOURS)', font: 'display', fg: RED }); for (const s of [-1, 1]) k.sign({ at: [s * 0.86, 22.8, 2.5], rot: s * 90, size: [3.6, 13.6], text: 'P\nU\nR\nR\nA\nD\nI\nS\nO', font: 'display', fg: '#ffe08a' });
  });
  framed(k, [-16.6, Y + 1.9, -159.7], 90, 4.6, 6.6, TEAL, '#fff8e6', 'BIRD 2', 'fish', INK); framed(k, [-16.6, Y + 1.9, -178.3], 90, 4.6, 6.6, NAVY, '#ffe08a', 'THE\nWINDOW', 'moon', INK);
  k.light([-10, Y + 9, -169], '#ffd08a', { intensity: 0.8, radius: 24 });
}

/** The fish has been winning since 1840. */
function fountain(k: TrackKit, at: V3): void {
  const st: Hex = '#d9d3e6'; k.deco(() => k.group({ at }, () => {
    k.lathe([[4.9, 0], [4.9, 0.4], [4.5, 0.6], [4.5, 1.5], [4.8, 1.7], [4.8, 2], [4, 2], [4, 1.2]], { ...P(st), sides: 28 }); k.cyl(4.05, 0.1, { ...WATER, at: [0, 1.5, 0], sides: 28 }); k.lathe([[1.3, 0], [0.9, 1.4], [0.7, 3], [1.5, 3.8], [1.7, 4.2], [0.2, 4.3]], { ...P(st), sides: 14 });
    k.group({ at: [0, 4.2, 0], rot: 190 }, () => { k.lathe([[1.1, 0], [1.25, 0.7], [0.85, 2.1], [0.5, 2.8]], { ...P('#b9b2cc'), sides: 12 }); catHead(k, [0, 3.4, 0.2], 0.95, '#b9b2cc', { eye: '#8f88a8', muzzle: st }); for (const s of [-1, 1]) k.tube([[s * 0.8, 2, 0.3], [s * 1.2, 1.9, 1.1], [s * 0.5, 2, 1.8]], 0.26, { ...P('#b9b2cc'), sides: 6, step: 0.4 }); k.ball(0.62, { ...P('#e8a05a'), at: [0, 2.4, 2], scale: [0.6, 1.7, 0.7], rot: [24, 0, 0], seg: 10 }); k.cone(0.6, 0.8, { ...P('#e8a05a'), at: [0, 1, 1.4], rot: [24, 0, 0], scale: [1, 1, 0.4], sides: 6 }); });
    // straight into the face
    k.tube([[-0.5, 7.7, -2.3], [-0.42, 8.2, -1.6], [-0.25, 8.1, -1]], 0.16, { ...WATER, sides: 6, step: 0.3 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.3; k.tube([[Math.sin(a) * 1.6, 4.3, Math.cos(a) * 1.6], [Math.sin(a) * 2.4, 5, Math.cos(a) * 2.4], [Math.sin(a) * 3.1, 1.5, Math.cos(a) * 3.1]], 0.14, { ...WATER, sides: 5, step: 0.8 }); }
  }));
  k.cyl(4.9, 2, { mat: 'paint', only: 'collision', at, sides: 14 }); k.cyl(1.5, 11, { mat: 'paint', only: 'collision', at, sides: 8, surf: 'slick' });
  k.sign({ at: [at[0], at[1] + 1.05, at[2] - 4.62], rot: 180, size: [3.4, 0.7], text: 'CAT 0   FISH 1', font: 'serif', fg: INK });
}

export function patrons(k: TrackKit): void {
  [['#5a5f86', CREAM], [GINGER, '#fff3da']].forEach(([f, m], i) => k.prop(`patron${i}`, () => k.deco(() => { const fur = f as Hex; k.lathe([[0.62, 0], [0.8, 0.5], [0.55, 1.4], [0.3, 1.8]], { ...P(fur), sides: 10 }); k.ball(0.5, { ...P(m as Hex), at: [0, 0.8, 0.36], scale: [0.9, 1.3, 0.7], seg: 8 }); catHead(k, [0, 2.2, 0.1], 0.66, fur, { muzzle: m as Hex }); for (const s of [-1, 1]) k.tube([[s * 0.45, 1.3, 0.1], [s * 0.62, 0.95, 0.7], [s * 0.3, 1.35, 1.1]], 0.14, { ...P(fur), sides: 5, step: 0.4 }); k.tube([[0, 0.3, -0.6], [0.5, 0.2, -1], [0.9, 0.7, -0.9]], 0.13, { ...P(fur), sides: 5, step: 0.4 }); })));
}

/** The bus: everybody inside looks up when somebody runs over the roof. So: always. */
export function busBody(k: TrackKit): void {
  const { x, z0, z1, h, taxi } = BUS, L = z1 - z0, zc = (z0 + z1) / 2, W = 9.4; k.deco(() => {
    const G = { mat: 'gloss', tint: RED }; k.box(W, 3.5, L, { ...G, at: [x, Y + 1.2, zc], round: 0.5 }); k.box(W, 1.7, L, { ...G, at: [x, Y + h - 1.75, zc], round: 0.5 }); k.box(W + 0.16, 0.5, L - 0.8, { ...P(CREAM), at: [x, Y + 4.14, zc] }); k.box(W - 0.8, 0.3, L - 0.8, { ...P('#ffe6bd'), at: [x, Y + 8.1, zc] }); k.box(W - 0.8, 0.2, L - 0.8, { ...P('#8a5038'), at: [x, Y + 3, zc] });
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) k.box(0.5, 4.2, 0.7, { ...G, at: [x + s * (W / 2 - 0.26), Y + 4.5, z0 + 0.5 + (i * (L - 1)) / 6] }); for (const z of [z0 + 6, z1 - 6]) { k.cyl(1.85, 0.5, { ...P(INK), at: [x + s * (W / 2 - 0.2), Y + 1.7, z], rot: [0, 0, -s * 90], sides: 18 }); k.cyl(0.95, 0.56, { mat: 'steel', tint: '#dfe5ee', at: [x + s * (W / 2 - 0.2), Y + 1.7, z], rot: [0, 0, -s * 90], sides: 12 }); } }
    for (const z of [z0, z1]) { const f = z === z0 ? -1 : 1; k.box(W - 1, 0.9, 0.3, { ...P('#d9dee8'), at: [x, Y + 1.3, z + f * 0.1] }); for (const s of [-1, 1]) k.cyl(0.52, 0.2, { mat: 'glow', tint: z === z0 ? '#fff0b0' : '#ff6a4a', at: [x + s * 3.4, Y + 3, z], rot: [f * 90, 0, 0], sides: 12 }); k.box(0.3, 3.9, 0.3, { ...G, at: [x, Y + 4.5, z - f * 0.2] }); }
    // passengers: two rows of faces turned to the ceiling
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = z0 + 3.4 + i * 5.1, q = (i * 2 + (s > 0 ? 1 : 0)) % 6, skin: Hex = (['#f2c9a5', '#8a5a3c', '#e8b48c', '#5f3d2b', '#f7d9bd', '#c98d62'] as Hex[])[q]; k.group({ at: [x + s * 2.7, Y + 3.2, z], rot: [-34, 180, 0] }, () => { k.box(1.9, 2.1, 1.2, { ...P(([BLUE, YELLOW, PLUM, GREEN, NAVY, TEAL] as Hex[])[q]), at: [0, -0.4, 0], round: 0.4 }); k.ball(0.86, { ...P(skin), at: [0, 2.5, 0.1], seg: 12 }); for (const e of [-1, 1]) { k.ball(0.24, { ...P('#ffffff'), at: [e * 0.32, 2.72, 0.76], seg: 7 }); k.ball(0.12, { ...P(INK), at: [e * 0.32, 2.82, 0.95], seg: 5 }); } k.ball(0.2, { ...P(skin), at: [0, 2.45, 0.98], seg: 6 }); k.ball(0.19, { ...P('#7a2f3a'), at: [0, 2.06, 0.84], seg: 6 }); if (q % 3 === 0) { k.cyl(0.62, 0.55, { ...P(NAVY), at: [0, 3.1, -0.1], sides: 12 }); k.cyl(1, 0.08, { ...P(NAVY), at: [0, 3.1, -0.1], sides: 12 }); } else k.ball(0.9, { ...P((['#5a3a28', '#2b2233', '#c98a4a'] as Hex[])[q % 3]), at: [0, 2.68, -0.14], part: 0.5, seg: 10 }); }); }
    // the taxi: chequered, pointed ears, meter running
    const T = { mat: 'gloss', tint: YELLOW }; k.box(6.2, 2, 5.4, { mat: 'glass', at: [x, Y + 3.6, taxi + 1.8] }); for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) k.box(0.1, 0.42, 0.7, { ...P(i % 2 ? INK : '#fffaf0'), at: [x + s * 3.34, Y + 2.3, taxi - 5.4 + i * 1.35] }); k.cyl(0.42, 0.2, { mat: 'glow', tint: '#fff0b0', at: [x + s * 2.3, Y + 2, taxi - 7.5], rot: [-90, 0, 0], sides: 10 }); k.cone(0.5, 0.9, { ...T, at: [x + s * 0.95, Y + 6.5, taxi + 1.6], rot: [0, 45, 0], sides: 4 }); }
  });
  for (const s of [-1, 1]) k.sign({ at: [x + s * (W / 2 + 0.04), Y + 2.75, zc], rot: s * 90, size: [17, 1.9], text: s < 0 ? 'MILK. STILL WHITE.' : 'LICK IT AND SEE', font: 'display', fg: '#fff8e6', bg: s < 0 ? BLUE : PLUM }); k.sign({ at: [x, Y + 6.15, taxi + 1.05], rot: 180, size: [2.4, 0.7], text: 'TAXI', font: 'display', fg: INK });
}

/** The front: everything a station of 1863 could afford. */
export function portal(k: TrackKit): void {
  const Z = -52.72; k.deco(() => {
    // blue and white voussoirs, pilasters, frieze, cornice
    for (let i = 0; i < 15; i++) { const a0 = Math.PI - (i / 15) * Math.PI, a1 = Math.PI - ((i + 1) / 15) * Math.PI, p = (a: number, r: number): [number, number] => [Math.cos(a) * r, 60 + Math.sin(a) * r]; k.extrude([p(a0, 10.9), p(a1, 10.9), p(a1, 13.6), p(a0, 13.6)].reverse() as [number, number][], 0.8, { mat: 'gloss', tint: i % 2 ? CREAM : BLUE, at: [0, 0, Z - 0.3] }); } k.ball(1.15, { mat: 'gloss', tint: YELLOW, at: [0, 72.4, Z - 0.8], scale: [1, 1.3, 0.7], seg: 14 });
    for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) block(k, s * 12.2 - 1.3, s * 12.2 + 1.3, 57 + i * 1.5, 58.5 + i * 1.5, Z - 0.6, Z + 0.2, { mat: 'gloss', tint: i % 2 ? CREAM : BLUE }); block(k, s * 18.4 - 1.7, s * 18.4 + 1.7, 54, 74, Z - 0.9, Z + 0.3, { mat: 'gloss', tint: '#e9e2f2' }); for (const y of [54, 72.8]) block(k, s * 18.4 - 2.1, s * 18.4 + 2.1, y, y + 1.4, Z - 1.2, Z + 0.3, { mat: 'gloss', tint: YELLOW }); for (let i = 0; i < 4; i++) block(k, s * 18.4 - 1 + i * 0.58, s * 18.4 - 0.76 + i * 0.58, 56, 72.4, Z - 1, Z - 0.8, P('#c4bbda')); }
    row(-20, 20, 21, (x) => k.box(0.8, 0.8, 0.9, { ...P(CREAM), at: [x, 75.1, Z - 0.6] }));
    // flags on the roof
    for (const [x, c] of [[-17, RED], [-10.4, YELLOW], [10.4, GREEN], [17, BLUE]] as [number, Hex][]) { k.cyl(0.14, 7, { mat: 'gloss', tint: BRASS, at: [x, 77.6, -52], sides: 6 }); k.ball(0.3, { mat: 'gloss', tint: BRASS, at: [x, 84.7, -52], seg: 7 }); void c; }
  });
  [[-17, RED], [-10.4, YELLOW], [10.4, GREEN], [17, BLUE]].forEach(([x, c], i) => k.mover(`flag${i}`, { solid: false, motion: (t, p, q) => { p.set(x as number, 82.2, -52); const a = (Math.sin(t * 2.6 + i) * 0.22 + Math.sin(t * 4.1 + i * 2) * 0.1) / 2; q.set(0, Math.sin(a), 0, Math.cos(a)); }, build: () => { k.extrude([[0.15, 0], [4.4, 0.35], [3.3, 1.2], [4.4, 2.05], [0.15, 2.3]], 0.1, P(c as Hex)); k.cyl(0.55, 0.14, { ...P('#fffaf0'), at: [1.5, 1.15, -0.07], rot: [90, 0, 0], sides: 12 }); } }));
  k.sign({ at: [-12.6, 74.55, Z - 0.28], rot: 180, size: [12, 0.9], text: 'MEWTRO  EST. 1863', font: 'serif', fg: NAVY }); k.sign({ at: [12.6, 74.55, Z - 0.28], rot: 180, size: [12, 0.9], text: 'DOGS USE BUS', font: 'serif', fg: NAVY });
  for (const s of [-1, 1]) { framed(k, [s * 15.05, 60.6, Z - 0.1], 180, 2.4, 6.4, s < 0 ? RED : TEAL, '#fff8e6', s < 0 ? 'D\nO\nW\nN' : 'D\nO\nW\nN', undefined, NAVY); }
  // guardians, polished by many bottoms
  for (const s of [-1, 1]) k.deco(() => k.group({ at: [s * 11.2, Y + 3.4, STAIRS.z0 + 2], rot: s > 0 ? 200 : 160 }, () => { const c = { mat: 'gloss', tint: '#c9923e' as Hex }; k.box(3.2, 1.4, 3.6, { ...P(CREAM), round: 0.12 }); k.box(3.6, 0.36, 4, { ...P(BLUE), at: [0, 1.4, 0] }); k.lathe([[1.35, 1.7], [1.6, 2.6], [1.1, 4.4], [0.62, 5.3]], { ...c, sides: 14 }); catHead(k, [0, 6.1, 0.25], 1.25, '#c9923e', { eye: '#fff0a0', muzzle: '#dba94f' }); for (const e of [-1, 1]) { k.cyl(0.36, 2.4, { ...c, at: [e * 0.55, 1.7, 1.1], sides: 8 }); k.ball(0.5, { ...c, at: [e * 0.55, 1.95, 1.4], scale: [1, 0.7, 1.3], seg: 8 }); } k.tube([[0.6, 2, -1.2], [1.7, 2, -0.9], [1.9, 2.1, 0.5]], 0.32, { ...c, sides: 7, step: 0.4 }); }));
  // stairs: rails to slide on, lamps, and the usual advice
  k.deco(() => { const y = (z: number): number => Y - ((z - STAIRS.z0) / (STAIRS.z1 - STAIRS.z0)) * (Y - HALL); for (const s of [-1, 1]) { k.tube([[s * 10.1, y(STAIRS.z0) + 2.4, STAIRS.z0 - 0.5], [s * 10.1, y(STAIRS.z0) + 2.4, STAIRS.z0 + 1], [s * 10.1, y(STAIRS.z1) + 2.4, STAIRS.z1 - 1], [s * 10.1, y(STAIRS.z1) + 2.4, STAIRS.z1 + 1]], 0.2, { mat: 'gloss', tint: BRASS, sides: 7, step: 3 }); for (let i = 0; i < 7; i++) { const z = STAIRS.z0 + 2 + i * 5.6; k.box(0.5, 0.16, 0.16, { mat: 'gloss', tint: BRASS, at: [s * 10.3, y(z) + 2.2, z] }); } } });
  const step = (z: number): number => Y - ((z - STAIRS.z0) / (STAIRS.z1 - STAIRS.z0)) * (Y - HALL); [[-80, RED, 'NO DOGS', 'noentry'], [-69.6, YELLOW, 'YES CATS', 'paw'], [-59.6, GREEN, 'LAND ON\nYOUR FEET', 'cat']].forEach(([z, c, t, icon]) => { for (const s of [-1, 1]) { const quiet = s < 0 && c === GREEN; framed(k, [s * 10.44, step(z as number) + 3.9, z as number], -s * 90, 4.4, 5.2, (quiet ? PLUM : c) as Hex, c === YELLOW ? NAVY : '#fff8e6', quiet ? 'NO CHOPSTICKS\nAFTER NINE' : t as string, (quiet ? 'moon' : icon) as 'paw', INK); } });
  // the steps are a keyboard, so the walls hum along
  for (const s of [-1, 1]) [[-85.4, 0.4], [-76.4, 0], [-73.6, 1.1], [-66, 0.5], [-63.4, 1.5]].forEach(([z, y], i) => k.deco(() => k.group({ at: [s * 10.42, step(z) + 4.4 + y, z], rot: -s * 90, scale: 0.95 }, () => { const c = [BLUE, RED, TEAL, NAVY, RED][i]; k.cyl(0.52, 0.16, { ...P(c), at: [0, 0, 0.02], rot: [90, 0, 0], scale: [1.2, 1, 0.86], sides: 12 }); k.box(0.15, 2, 0.14, { ...P(c), at: [0.5, 0, 0.08] }); k.box(0.86, 0.2, 0.14, { ...P(c), at: [0.86, 1.62, 0.08], rot: [0, 0, -32] }); })));
  for (const [x, z] of [[-11.2, -76], [11.2, -76], [-11.2, -62], [11.2, -62]]) k.deco(() => { k.cyl(0.24, 4.4, { ...P(IRON), at: [x, Y + 3.3, z], sides: 8 }); k.ball(0.95, { mat: 'glow', tint: WARM, at: [x, Y + 8.4, z], seg: 10 }); k.cyl(0.6, 0.5, { mat: 'gloss', tint: BRASS, at: [x, Y + 7.4, z], r2: 0.3, sides: 8 }); }); void clock; void globe;
}
