// WASHDAY HEIGHTS, part 6: who lives here. Start line, square, Nonna, terraces, roofs, warm air, notices of the Mayor; then what the race needs: items, kibble, things to knock over, spectators, zones.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { knock, knockRow } from '../props/knockables.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { NONNA } from './washday_high.ts';
import { AXIS, CHURCH, FOUNTAIN, LINE1 } from './washday_low.ts';
import { LINE2 } from './washday_high.ts';
import { BELFRY, TOWER, onRidge } from './washday_top.ts';
import { dressHigh } from './washday_dress_high.ts';
import { dressLow } from './washday_dress_low.ts';
import { dressNave } from './washday_dress_nave.ts';
import { dressTop } from './washday_dress_top.ts';
import { trims } from './washday_trim.ts';
import { BLUE, CREAM, GOLD, GREEN, INK, IRON, LEMON, MINT, PEACH, RED, ROSE, SKY, WHITE, YELLOW, arch, flat, pose, sheet } from './washday_town.ts';

export function life(k: TrackKit): void { paint(k); trims(k); dressLow(k); dressHigh(k); dressTop(k); dressNave(k); startLine(k); square(k); lowerTown(k); nonnaAtHome(k); terraceLife(k); roofLife(k); pitch(k); steam(k); mayor(k); race(k); }

export function paint(k: TrackKit): void {
  k.mat('chequer', { tex: 'checker', color: '#fffaf0', color2: '#33285a', scale: 3.6 });
  k.mat('pasta', { color: '#ffd873', double: true, scale: 1, glsl: 'if (fract(uv.x * 2.6) < .38) discard; albedo *= .9 + .1 * sin(uv.x * 40.);' });
  // the match: nobody has ever seen a goal
  k.mat('football', { color: '#2f9a45', shade: 'unlit', scale: 3.8, glsl: 'vec2 p = vec2(uv.x / 1.34, uv.y); vec3 g = mix(vec3(.16,.55,.24), vec3(.23,.65,.30), step(.5, fract(p.x * 5.))); float l = step(abs(p.x - .5), .008) + step(abs(length((p - .5) * vec2(1.34, 1.)) - .17), .012); g = mix(g, vec3(.95), min(1., l)); vec2 b = .5 + vec2(.4 * sin(time * 1.3), .36 * sin(time * 2.1 + 1.)); vec2 q = (p - b) * vec2(1.34, 1.); for (int i = 0; i < 6; i++) { float a = float(i) * 1.05 + time * (1.1 + .13 * float(i)); vec2 o = q - (.1 + .07 * sin(time * .9 + float(i) * 2.)) * vec2(cos(a), sin(a)); g = mix(i % 2 == 0 ? vec3(.92,.22,.24) : vec3(.2,.38,.86), g, smoothstep(.030, .038, length(o * vec2(1., .7)))); } g = mix(vec3(1.), g, smoothstep(.020, .028, length(q))); albedo = g; emissive = g * .35;' });
  k.mat('steam', { color: '#ffffff', shade: 'unlit', alpha: 0.6, double: true, ink: 0, scale: 17, glsl: 'float h = uv.y; vec2 s = vec2(uv.x * 9. + .9 * sin(h * 6. - time * .9), h * 5.5 - time * 1.5); float w = fbm(s + 1.4 * vec2(noise(s * .6 + 3.), noise(s * .6 - time * .3))); float face = abs(dot(normalize(cameraPosition - wpos), normalize(n))); alpha *= smoothstep(.36, .74, w + .1 - .16 * h) * smoothstep(0., .1, h) * smoothstep(1., .45, h) * smoothstep(.08, .6, face); if (alpha < .01) discard;' }); // thins out toward the rim, or it is a glass
  k.mat('forgetme', { tex: 'wallpaper', color: '#ffe9c4', color2: '#8fb8d8', color3: '#e88f9a', scale: 5 });
}

// ---------------------------------------------------------------------------------------------------------------- start

/** Seven shirts on a line, one letter each. */
function startLine(k: TrackKit): void {
  const X = 50.5, a: V3 = [X, 15, -48], b: V3 = [X, 15, -20.8]; for (const q of [a, b]) { k.cyl(0.42, 15.6, { mat: 'metal', tint: IRON, at: [q[0], 0, q[2]], sides: 10 }); k.cyl(1, 0.8, { mat: 'curb', at: [q[0], 0, q[2]], sides: 12 }); k.ball(0.8, flat(GOLD, [q[0], 16, q[2]])); }
  k.tube([a, [X, 14.1, -41], [X, 13.8, -34.4], [X, 14.1, -27.8], b], 0.09, { mat: 'metal', tint: WHITE, solid: false, sides: 5 }); k.box(2.6, 0.03, 18, { mat: 'chequer', at: [X - 0.5, 0.075, -34.2] });
  [...'WASHDAY'].forEach((c, i) => { const z = -44 + i * 3.2, y = 13.8 + ((z + 34.4) / 13.6) ** 2 * 0.95; shirt(k, [X, y, z], [RED, YELLOW, SKY, WHITE, MINT, ROSE, BLUE][i], c, [WHITE, INK, INK, RED, INK, INK, WHITE][i]); });
  for (const [z, c] of [[-46.8, 'linenA'], [-22, 'linenA']] as const) sheet(k, [X, 14.7, z - 0.9], [X, 14.7, z + 0.9], 5, c === 'linenA' ? RED : BLUE, [0, 1], c);
}
/** Hangs from `at`, its letter toward the start grid and on its back. */
export function shirt(k: TrackKit, at: V3, tint: Hex, c: string, fg: Hex, rot = 270): void { k.group({ at, rot }, () => k.deco(() => {
  k.box(1.9, 2.9, 0.2, { ...flat(tint, [0, -3, 0]), round: 0.08 }); for (const q of [-1, 1]) { k.box(0.95, 1, 0.18, flat(tint, [q * 1.2, -1.32, 0], { rot: [0, 0, q * 32] })); k.box(0.2, 0.7, 0.36, flat([GREEN, YELLOW][q > 0 ? 1 : 0], [q * 0.8, -0.42, 0])); } k.box(0.8, 0.22, 0.24, flat(fg, [0, -0.3, 0]));
  for (const q of [0, 180]) k.group({ at: [0, 0, 0], rot: q }, () => k.sign({ at: [0, -1.75, 0.13], size: [1.7, 1.9], text: c, fg, font: 'display' }));
})); }

// --------------------------------------------------------------------------------------------------------------- square

export function square(k: TrackKit): void {
  // where the glide ends: a fish in the pavement
  k.group({ at: [AXIS, 0.07, -9], rot: 200 }, () => { const o: [number, number][] = []; for (let i = 0; i <= 20; i++) { const t = i / 20; o.push([-5.4 + t * 9, 2.4 * Math.sin(Math.PI * t) ** 0.8]); } o.push([5.8, 2.4], [4.9, 0], [5.8, -2.4]); for (let i = 20; i >= 0; i--) { const t = i / 20; o.push([-5.4 + t * 9, -2.4 * Math.sin(Math.PI * t) ** 0.8]); } k.cyl(7.2, 0.03, { mat: 'curb', at: [0, 0, 0], sides: 40 }); k.cyl(6.6, 0.08, { mat: 'paint', tint: '#8fc3dc', at: [0, 0, 0], sides: 40 }); k.extrude([...o].reverse(), 0.06, { ...flat('#2f74b8', [0, 0.1, 0], { rot: [-90, 0, 0] }), solid: false }); k.deco(() => { k.extrude([[3, 0.75], [6.1, 2.6], [5.2, 0], [6.1, -2.6], [3, -0.75]].reverse() as [number, number][], 0.06, flat('#2766a6', [0, 0.085, 0], { rot: [-90, 0, 0] })); k.cyl(0.62, 0.05, { ...flat(WHITE, [-3.5, 0.13, -0.5]), sides: 14 }); k.cyl(0.28, 0.05, { ...flat(INK, [-3.6, 0.17, -0.5]), sides: 10 }); for (const [x, r] of [[-1.7, 1.75], [-0.4, 1.75], [0.9, 1.4], [2, 0.95]]) k.torus(r, 0.1, { ...flat(x < -1 ? WHITE : '#8fc3dc', [x - r * 0.75, 0.13, 0]), seg: 12, sides: 3, arc: 100, rot: 40 }); for (const z of [-4, 3.9]) k.tube(Array.from({ length: 9 }, (_, i): V3 => [-3.6 + i * 0.9, 0.12, z + 0.32 * Math.sin(i * 1.6)]), 0.12, { ...flat(WHITE, [0, 0, 0]), sides: 4, step: 0.8 }); }); });
  // Caffe Miao: tables in the west corner, out of everybody's way in theory
  S.awning(k, [-33, 7.6, 7.9], { rot: 180, scale: 0.4, w: 58, d: 12, colors: [RED, WHITE], text: 'CAFFE MIAO', solid: false }); k.sign({ at: [-24.6, 2.6, 7.7], rot: 180, size: [3.4, 4.4], text: 'TODAY: FISH\nTOMORROW: FISH\nSUNDAY: BIG FISH', fg: '#fffaf0', bg: '#33403f', font: 'hand', border: '#8a5638' });
  for (const [x, z, c] of [[-39, -1, RED], [-31.5, -8.5, GREEN], [-40.5, -14, YELLOW]] as [number, number, Hex][]) { S.marketUmbrella(k, [x, 0, z], { scale: 0.42, colors: [c, WHITE] }); for (const q of [-1, 1]) { const tx = x + q * 3.6, tz = z + q * 1.4; S.cafeTable(k, [tx, 0, tz], { scale: 0.36, setting: q > 0 && c === RED ? 'coffee' : undefined, cloth: WHITE }); S.cafeChair(k, [tx + 0.6, 0, tz + 2.7], { scale: 0.36, rot: 185 }); S.cafeChair(k, [tx - 0.4, 0, tz - 2.8], { scale: 0.36, rot: 10 }); } }
  k.spectator([-35.4, 1.8, 3.2], 170, { pose: 'sit', coat: 2 }); k.spectator([-28.5, 1.8, -9.9], 100, { pose: 'loaf', coat: 5 }); k.spectator([-36.5, 1.8, -15.4], 60, { pose: 'wave', coat: 7 });
  // the pizza has been going round since noon: he cannot find the brake
  k.mover('scooter', { avoid: 2.6, motion: (t, p, q) => { const a = -t * 1.02; p.set(-27 + Math.sin(a) * 13, 0, -29 + Math.cos(a) * 13); pose(q, a - Math.PI / 2, 0, -0.16); }, build: () => { S.scooter(k, [0, 0, 0], { scale: 0.36, color: RED }); for (let i = 0; i < 5; i++) k.box(1.9, 0.32, 1.9, { ...flat(i % 2 ? WHITE : '#f6e3c4', [0.05 * Math.sin(i * 2), 3.1 + i * 0.34, -2.2]), solid: false, rot: i * 7 }); H.figurine(k, [0, 2.7, -0.3], { scale: 1.05, mood: 'shock', color: '#f39a3d' }); } });
  // sea front
  for (const [x, s] of [[-39, 0.44], [-31, 0.36], [70, 0.42], [98, 0.46], [134, 0.4]]) { N.palm(k, [x, 0, -47.4], { scale: s, rot: x * 7, lean: 6, solid: false }); k.cyl(1, 14, { mat: '', only: 'collision', at: [x, 0, -47.4], sides: 8, surf: 'slick' }); } // nobody climbs these: behind them is the sea
  for (const x of [20, 84, 116]) S.streetLamp(k, [x, 0, -48.6], { scale: 0.32, rot: 0, light: false }); for (const [x, z, r] of [[60, -20, 200], [66, -17.5, 240]]) S.bench(k, [x, 0, z], { scale: 0.36, rot: r });
  for (const [x, z] of [[44, -14], [46.4, -11.5], [51, -12.8], [58, -9]]) N.pigeon(k, [x, 0, z], { scale: 0.19, rot: x * 47, solid: false }); 
  N.olive(k, [69, 0, 1], { scale: 0.4, rot: 40 }); for (const [x, z] of [[62, 3.6], [76, 3.8]]) { k.cyl(1.7, 2.2, { mat: 'tile', at: [x, 0, z], r2: 2.1, sides: 14 }); N.roseBush(k, [x, 2.1, z], { scale: 0.34 }); }
  k.spectator([FOUNTAIN[0] - 17.6, 0.95, FOUNTAIN[1] - 6.8], 250, { pose: 'sit', coat: 1 }); k.spectator([FOUNTAIN[0] + 11, 0.95, FOUNTAIN[1] - 15.4], 150, { pose: 'loaf', coat: 9 });
}

export function lowerTown(k: TrackKit): void {
  const [cx, cz] = CHURCH; S.bunting(k, [92, 25, 46], [92, 20, 19], { scale: 0.42, kind: 'fish', sag: 3 }); S.bunting(k, [71, 28, 46], [71, 23, 18.6], { scale: 0.42, sag: 3 });
  for (const x of [88.5, 78, 67.5, 57]) { const y = 8 + ((92 - x) * 12) / 42; N.flowerPot(k, [x, y + 0.1, 45.2], { scale: 0.42, plant: x % 2 ? 'poppy' : 'daisy' }); }
  N.olive(k, [80, 8, 19.8], { scale: 0.38, rot: 100 }); S.bench(k, [73, 8, 20.4], { scale: 0.36, rot: 0 }); k.spectator([73, 9.7, 20.4], 10, { pose: 'sleep' });
  // the saints of the town, all of them cats, each in his niche
  ([[166, 'smug'], [139, 'calm'], [112, 'sleep'], [85, 'grin'], [58, 'shock'], [31, 'sleep'], [239, 'calm'], [266, 'grin']] as const).forEach(([a, mood], i) => { const s = Math.sin(a * 0.017453), c = Math.cos(a * 0.017453), y = Math.max(0, (8 * (180 - a)) / 180), at = (r: number, h: number): V3 => [cx + s * r, y + h, cz + c * r]; k.deco(() => {
    k.box(6.6, 12.4, 0.3, { mat: 'azulejo', at: at(27.05, 0), rot: a, tint: [SKY, ROSE, LEMON][i % 3] }); arch(k, { at: at(27.25, 0), rot: a, w: 6, h: 11.4, f: 0.8, t: 0.8 }); k.box(4.6, 3, 1.2, { mat: 'curb', at: at(27.3, 0), rot: a });
    k.group({ at: at(27.45, 3), rot: a, scale: [1, 1, 0.45] }, () => { H.catFigure(k, '#fff6e2', { size: 5.2, mood }); k.cyl(2.05, 0.1, { mat: 'metal', tint: GOLD, at: [0, 3.9, -0.42], rot: [90, 0, 0], sides: 24 }); });
    if (i !== 5 && i !== 7) { const b = a + (i > 5 ? 13.5 : -13.5), S = Math.sin(b * 0.017453) * 27.12, Q = Math.cos(b * 0.017453) * 27.12; k.sign({ at: [cx + S, y + 5.6, cz + Q], rot: b, size: [4, 5.4], text: ['MASS 11:00\nNAP 12:00\nNAP 13:00\nNAP 14:00', 'LOST:\nONE SOCK', 'FISH IS\nLOVE', 'FOUND:\nONE SOCK', 'NO RUNNING\nPAST THE\nSAINTS', '', 'WASHDAY\nHEIGHTS\nPOP. 312\n(CATS: 4000)'][i], fg: INK, bg: '#fff6de', border: '#c0405a', font: 'serif' }); }
  }); });
  // candles in the nave, and a sermon nobody missed
  knockRow(k, ['candle', 'candle', 'fruit'], [cx + 20, 12.2, cz - 3.4], [cx + 20, 12.2, cz + 3.4], 5, { rot: 270, scale: 1.1 }); for (const i of [0, 1, 3]) k.spectator([cx + 5.8, 10.3, cz - 9 + i * 6], 80, { pose: i % 2 ? 'sleep' : 'loaf' });
  // arcade: lamps, and the back doors of the kitchens
  for (const x of [76, 60, 44, 28, 12]) { k.box(0.16, 1.6, 0.16, { mat: 'metal', tint: IRON, at: [x, 14.6, 24.4], solid: false }); k.ball(0.62, { mat: 'lamp', at: [x, 14.2, 24.4], solid: false }); } for (const x of [66, 34]) k.light([x, 13.6, 24.4], '#ffd9a0', { radius: 20, intensity: 0.8 });
  S.washingLine(k, [5.4, 27.4, 45.8], [-19.4, 27, 45.8], { scale: 0.42, seed: 4, sag: 1.4 }); S.washingLine(k, [31.5, 31.6, 45.8], [32, 26.8, 18.4], { scale: 0.4, seed: 9, sag: 0.8 }); k.cyl(0.3, 11, { mat: 'metal', tint: IRON, at: [32, 16, 18.3], sides: 8 });
  for (const [a, b, s] of [[[-33, 37.2, 76.9], [-30, 41, 95.2], 1], [[24, 38.6, 76.9], [18, 42.4, 95.2], 3], [[39, 39, 76.9], [33, 42.6, 95.2], 5]] as [V3, V3, number][]) S.washingLine(k, a, b, { scale: 0.42, seed: s, sag: 1.6 });
  S.washingLine(k, [5.4, 40.1, 76.8], [5.6, 43.4, 95.2], { scale: 0.42, seed: 2, sag: 1.4, items: ['socks', 'boxers', 'plush', 'socks', 'catJumper', 'socks'] }); // small things only: under them begins the second line
  for (const [x, z] of [[-62.5, 58], [-55, 66], [-52, 57], [-60, 68.5], [-47, 71]]) for (let i = 0; i < 4; i++) k.ball(0.9 + 0.35 * Math.sin(i * 2 + x), { mat: 'suds', at: [x + Math.sin(i * 2.2) * 1.4, 20.2, z + Math.cos(i * 1.7) * 1.4], solid: false, seg: 10, scale: [1, 0.7, 1] }); // suds
}

// ---------------------------------------------------------------------------------------------------------------- Nonna

export function nonnaAtHome(k: TrackKit, awake = false): void { // awake: she is out on the balcony
  const y = NONNA, s = 0.5;
  // her good wallpaper: forget-me-fish
  const paper = { mat: 'forgetme', solid: false, world: true } as const; for (const z of [114.68, 145.32]) k.box(52.6, 13.9, 0.08, { ...paper, at: [-55, y, z] }); for (const [x, w] of [[-81.32, 15], [-28.68, 17]]) { for (const q of [-1, 1]) k.box(0.08, 13.9, (30.6 - w) / 2 - 1, { ...paper, at: [x, y, 130 + q * (w / 2 + 1 + ((30.6 - w) / 2 - 1) / 2)] }); }
  for (const z of [114.76, 145.24]) k.box(52.6, 1.1, 0.12, { mat: 'wood', at: [-55, y, z], solid: false });
  // the television, dressed for Sunday
  H.chest(k, [-52, y, 143], { rot: 180, scale: s, w: 17, h: 7, rows: 2 }); k.group({ at: [-52, y + 3.5, 143], rot: 180 }, () => { k.box(6.4, 4.9, 3, { mat: 'wood', at: [0, 0, 0], round: 0.35 }); k.box(5.5, 4.2, 0.3, flat('#33285a', [0, 0.35, 1.45], { solid: false })); k.quad([-2.5, 0.55, 1.62], [2.5, 0.55, 1.62], [2.5, 4.35, 1.62], [-2.5, 4.35, 1.62], { mat: 'football', solid: false }); k.cyl(2, 0.06, { ...flat(WHITE, [0, 4.9, 0], { scale: [1.3, 1, 0.8] }), sides: 16 }); for (const q of [-1, 1]) k.box(0.1, 3.4, 0.1, { mat: 'metal', tint: IRON, at: [q * 0.3, 5, 0], rot: [0, 0, q * -28], solid: false }); H.figurine(k, [0, 4.95, 0.2], { scale: 0.8, mood: 'calm', color: '#fffaf0' }); });
  k.light([-52, y + 6, 138], '#a8f0b4', { radius: 17, intensity: 0.9, flicker: 'candle' });
  if (!awake) asleep(k, [-52, y, 119.4]);
  // three generations of cats on the good sofa
  H.sofa(k, [-67, y, 118], { scale: 0.52, w: 24, color: '#c0586e' }); for (const [x, p, c] of [[-71, 'sleep', 0], [-67, 'loaf', 3], [-63.4, 'sit', 8]] as const) k.spectator([x, y + 2.45, 118.8], 12, { pose: p, coat: c }); H.floorLamp(k, [-59.4, y, 116.4], { scale: 0.52, light: false }); H.yarnBall(k, [-47.2, y, 121], { scale: 0.9, color: ROSE }); H.yarnBall(k, [-45.4, y, 119.6], { scale: 0.7, color: SKY });
  // kitchen end: pasta day is every day
  H.cabinet(k, [-33.6, y, 142.8], { rot: 180, scale: s, kind: 'oven', w: 10 }); H.cabinet(k, [-39.4, y, 142.8], { rot: 180, scale: s, kind: 'sink', w: 12 }); H.pot(k, [-33.6, y + 4.55, 142.6], { scale: 0.95, style: 'soup' });
  for (const z of [140.2, 137.6]) { for (const x of [-44.4, -36.4]) k.box(0.18, 5.4, 0.18, { mat: 'wood', at: [x, y, z], solid: false }); k.box(8.3, 0.2, 0.2, { mat: 'wood', at: [-40.4, y + 5.3, z], solid: false }); k.cloth([-44, y + 5.4, z], [-36.8, y + 5.4, z], [-36.8, y + 1.4, z], [-44, y + 1.4, z], { mat: 'pasta', solid: false, wave: 0.05, seg: 6 }); }
  H.table(k, [-37.6, y, 118.4], { scale: s, w: 20, d: 9, cloth: 'gingham', color: '#d8453a' }); knockRow(k, ['mug', 'bowl', 'bottle', 'fruit', 'plate', 'jar'], [-42, y + 3.76, 119.4], [-33.4, y + 3.76, 119.4], 6, { rot: 0 }); for (const x of [-41, -34.4]) H.chair(k, [x, y, 122.6], { scale: 0.46, rot: 180 });
  // the saints, all of them cats, all of them hers
  const saints = ['lady', 'king', 'sailor', 'gentleman', 'artist'] as const; saints.forEach((a, i) => { const x = -75 + i * 9.6, h = y + 8.4; H.pictureFrame(k, [x, h, 114.75], { scale: 0.8, art: a, frame: 'gold' }); k.torus(0.56, 0.075, { mat: 'metal', tint: GOLD, at: [x, h + 1.52, 115.35], rot: [22, 0, 0], seg: 20, solid: false }); });
  H.wallClock(k, [-66, y + 8.6, 145.3], { rot: 180, scale: 0.9, r: 2 }); k.sign({ at: [-40, y + 9.2, 145.3], rot: 180, size: [9, 3.6], text: 'BLESS THIS NAP', fg: '#c0405a', bg: '#fff6e4', border: '#c0405a', font: 'hand' });
  H.plant(k, [-78, y, 142], { scale: 0.7, kind: 'monstera' }); H.plant(k, [-79, y, 118], { scale: 0.6, kind: 'snake' });
  H.curtains(k, [-28.8, y, 130], { rot: 270, scale: s, w: 39, h: 23, cloth: 'dots', color: '#ff9f8a', solid: false }); H.curtains(k, [-81.2, y, 130], { rot: 90, scale: s, w: 35, h: 26, cloth: 'dots', color: '#ff9f8a', solid: false });
  // her balcony, open in front: the railing has been at the blacksmith's since 1987
  for (const z of [121.4, 138.6]) { k.box(7.6, 0.25, 0.25, { mat: 'metal', tint: IRON, at: [-86, y + 2.4, z] }); for (let i = 0; i < 9; i++) k.box(0.14, 2.4, 0.14, { mat: 'metal', tint: IRON, at: [-89.6 + i * 0.9, y, z], solid: false }); } S.flowerBox(k, [-86, y + 2.5, 121.3], { scale: 0.42 }); S.flowerBox(k, [-86, y + 2.5, 138.7], { scale: 0.42 });
  S.awning(k, [-82.1, y + 13.4, 130], { rot: 270, scale: 0.4, w: 46, d: 10, colors: ['#2f9f6b', WHITE], solid: false });
}

/** Rocking, and not to be woken. */
function asleep(k: TrackKit, at: V3): void {
  k.mover('nonna', { castShadow: false, solid: false, motion: (t, p, q) => { const a = 0.085 * Math.sin(t * 1.5); p.set(at[0], at[1], at[2] + a * 1.4); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => k.group({ at: [0, 0, 0], scale: 1.32 }, () => {
    const D = '#5b4a86', A = '#fff3e0', Z = '#ffd5b4', R = '#e6e2ee', w = { mat: 'wood' };
    for (const q of [-1, 1]) { k.tube([[q * 1.3, 0.75, -2.5], [q * 1.3, 0.16, -1.1], [q * 1.3, 0.1, 0.4], [q * 1.3, 0.5, 2]], 0.13, { ...w, sides: 6 }); for (const z of [-0.9, 0.9]) k.cyl(0.12, 1.6, { ...w, at: [q * 1.3, 0.15, z], sides: 6 }); k.box(0.3, 0.2, 2.6, { ...w, at: [q * 1.5, 2.9, 0], round: 0.08 }); k.cyl(0.1, 1.2, { ...w, at: [q * 1.5, 1.8, 1], sides: 6 }); }
    k.box(3, 0.25, 2.5, { ...w, at: [0, 1.65, 0] }); for (let i = -2; i <= 2; i++) k.box(0.36, 4.1, 0.16, { ...w, at: [i * 0.6, 1.8, -1.2], rot: [-9, 0, 0] }); k.box(3.2, 0.6, 0.22, { ...w, at: [0, 5.75, -1.85], rot: [-9, 0, 0], round: 0.1 });
    k.ball(1.25, flat(D, [0, 3.15, -0.35], { scale: [1.05, 1.25, 0.9] })); k.ball(1.2, flat(D, [0, 2.3, 0.75], { scale: [1.15, 0.62, 1.25] })); k.ball(1.12, flat(A, [0, 2.44, 0.95], { scale: [0.95, 0.56, 1.2] })); k.cone(1.62, 1.75, { mat: 'linenC', tint: ROSE, at: [0, 3.35, -0.35], sides: 14 });
    for (const q of [-1, 1]) { k.cyl(0.24, 1.5, { ...flat('#e9b592', [q * 0.55, 0.5, 1.9]), sides: 8 }); k.ball(0.42, flat(RED, [q * 0.55, 0.38, 2.2], { scale: [0.85, 0.7, 1.4] })); k.tube([[q * 1.1, 4, -0.2], [q * 1.45, 3.2, 0.5], [q * 0.75, 2.95, 1.3]], 0.3, { mat: 'paint', tint: D, sides: 8 }); k.ball(0.25, flat(Z, [q * 0.62, 2.95, 1.42])); }
    k.group({ at: [0, 5.05, -0.1], rot: [16, 0, 9] }, () => { k.ball(0.8, flat(Z, [0, 0.2, 0.1])); k.ball(0.84, flat(R, [0, 0.34, -0.13])); k.ball(0.42, flat(R, [0, 1.12, -0.42])); k.ball(0.17, flat('#ffb79a', [0, 0.1, 0.92])); k.ball(0.13, flat('#7a3a48', [0, -0.24, 0.84], { scale: [1, 1.2, 0.6] })); for (const q of [-1, 1]) { k.torus(0.24, 0.04, flat(GOLD, [q * 0.3, 0.22, 0.88], { rot: [90, 0, 0] })); k.box(0.3, 0.05, 0.05, flat(INK, [q * 0.3, 0.2, 0.89])); k.ball(0.16, flat('#ff9f9a', [q * 0.5, -0.02, 0.72])); } });
    H.figurine(k, [0, 2.95, 0.85], { scale: 0.95, rot: 30, mood: 'sleep', color: '#f39a3d' });
  }) });
  // no more Z on the last lap. She is not asleep: she is refereeing
  k.mover('eye', { castShadow: false, solid: false, motion: (t, p, q, ctx) => { const a = 0.085 * Math.sin(t * 1.5); p.set(at[0], ctx.finalT < 0 ? -400 : at[1], at[2] + a * 1.4); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => k.group({ at: [0, 0, 0], scale: 1.32 }, () => k.group({ at: [0, 5.05, -0.1], rot: [16, 0, 9] }, () => { k.ball(0.23, { ...flat(WHITE, [0.3, 0.22, 0.87], { scale: [1, 1, 0.7] }), seg: 10 }); k.ball(0.11, { ...flat('#3f8f5a', [0.36, 0.2, 1], { scale: [1, 1, 0.5] }), seg: 8 }); k.ball(0.055, { ...flat(INK, [0.375, 0.2, 1.045], { scale: [1, 1, 0.5] }), seg: 6 }); k.box(0.34, 0.07, 0.07, { ...flat('#e6e2ee', [0.32, 0.56, 0.84]), rot: [0, 0, -16] }); })) });
  [0, 1, 2].forEach((i) => k.mover(`zzz${i}`, { castShadow: false, solid: false, motion: (t, p, q, ctx) => { const u = (t * 0.28 + i / 3) % 1; p.set(at[0] + 1.4 + u * 2.6 + 0.3 * Math.sin(t * 2 + i), ctx.finalT < 0 ? at[1] + 7.6 + u * 4.4 : -400, at[2] + 1); q.set(0, 0, 0.18 * Math.sin(t * 1.7 + i * 2), 1); q.normalize(); }, build: () => k.sign({ at: [0, 0, 0], size: [1.1 + i * 0.35, 1.2 + i * 0.35], text: 'Z', fg: '#8f86c8', font: 'display', double: true }) }));
}

// ------------------------------------------------------------------------------------------------------ terraces, roofs

export function terraceLife(k: TrackKit): void {
  for (const [z, c, m, y] of [[151, SKY, 'linenB', 49.4], [208, PEACH, 'linenC', 50.4]] as const) { for (const p of [[0.03, 0.3], [0.7, 0.97]] as const) sheet(k, [-152.4, y, z], [-131.6, y, z], p[0] < 0.5 ? 6.6 : 5.2, p[0] < 0.5 ? c : LEMON, [p[0], p[1]], m); for (const x of [-152.4, -131.6]) { k.cyl(0.3, y - 34.4, { mat: 'metal', tint: IRON, at: [x, 34.6, z], sides: 8, solid: false }); k.ball(0.5, { mat: 'metal', tint: GOLD, at: [x, y + 0.5, z], solid: false, seg: 8 }); } } // parted like curtains: behind them comes the leap
  S.waterTank(k, [-116, 34.4, 153], { scale: 0.42, text: 'WATER\n(YUCK)' }); S.waterTank(k, [-160, 35.6, 226], { scale: 0.4, rot: 40 }); S.satelliteDish(k, [-156, 34.4, 140], { scale: 0.44, rot: 130 }); S.satelliteDish(k, [-138, 35.6, 236], { scale: 0.44, rot: 160 });
  for (const [x, y, z, r] of [[-160, 34.4, 158, 240], [-160, 34.4, 164, 250], [-157, 35.6, 200, 280], [-120, 35.6, 196, 20]]) { N.deckChair(k, [x, y, z], { scale: 0.42, rot: r }); if (z !== 164) k.spectator([x, y + 1.7, z], r, { pose: 'sleep' }); } N.parasol(k, [-163, 34.4, 161], { scale: 0.4, colors: [YELLOW, WHITE] }); N.parasol(k, [-124, 35.6, 194], { scale: 0.36, colors: [RED, WHITE] });
  S.washingLine(k, [-15, 75.4, 183.3], [-101, 68.4, 203.2], { scale: 0.62, seed: 21, clothes: 15, sag: 2.4 }); // laundry shows the way to the tower
  S.tvAntenna(k, [-168, 34.4, 120], { scale: 0.45 }); S.tvAntenna(k, [-118, 35.6, 246], { scale: 0.45, rot: 60 });
  // kitchen gardens under the ridge
  for (let i = 0; i < 4; i++) { const p = onRidge(98 + i * 4.5, 0, 60 + (i % 2) * 13), q = onRidge(104 + i * 6, 0, 78); N.cabbages(k, [p[0], 39.4 + i * 0.75, p[2]], { scale: 0.42, rot: 12 + i * 5, solid: false }); N.carrots(k, [q[0], 40.3 + i * 0.85, q[2]], { scale: 0.42, rot: 10 + i * 5, solid: false }); }
  for (const [d, r] of [[92, 45], [112, 42], [126, 60]]) { const p = onRidge(d, 0, r); N.appleTree(k, [p[0], 38.6 + Math.max(0, d - 88) * 0.158 - 0.2, p[2]], { scale: 0.42, fruit: '#ffe04a' }); } // lemons
}

export function roofLife(k: TrackKit): void {
  const up = (d: number, y: number, off: number): V3 => { const p = onRidge(d, y - Math.abs(off) * 0.243 - 0.7, 100 + off); return p; };
  for (const [d, y, o] of [[90.5, 47.7, 9], [98, 48.2, -9], [117.5, 49.1, 9], [119, 49.3, -9], [134, 49.9, 9]]) { const p = up(d, y, o); k.deco(() => { S.chimneyPots(k, [p[0], p[1] - 2, p[2]], { scale: 0.36, rot: d + 90, h: 18 }); k.cyl(0.7, 1.9, { mat: 'stone', at: [p[0], p[1] - 3.9, p[2]], r2: 2.3, sides: 4, flat: true, rot: d + 45 }); }); } for (const [d, y, o] of [[100, 48.3, -6.8], [115, 48.9, -6.6], [132, 49.9, -6.8]]) S.tvAntenna(k, up(d, y, o), { scale: 0.36, rot: d + 90, solid: false }); // stacks sit on brackets against the walls: the roofs are for running, and so is what lies below
  for (const [d, y, o, p] of [[96, 48, 6.2, 'sit'], [121, 49.4, 6, 'loaf'], [141, 51, 6, 'wave']] as const) { const q = up(d, y, o); k.spectator([q[0], q[1] + 0.75, q[2]], d + 90, { pose: p }); }
  for (const [x, y, z, r] of [[-30, 21.4, 32.4, 90], [16, 34.2, 48.5, 180], [-52, 45.3, 97, 180], [25, 44.3, 97, 180]]) S.chimneyPots(k, [x, y, z], { scale: 0.34, rot: r, h: 16 }); 
  for (const [x, y, z, r, p] of [[8, 45.4, 97.5, 180, 'loaf'], [30, 33.8, 76, 0, 'sleep'], [-36, 32.8, 76, 10, 'sit'], [56, 20, 30.6, 0, 'sit'], [5.4, 60, 166, 270, 'wave']] as const) k.spectator([x, y, z], r, { pose: p });
}

/** The square behind the tower: a football pitch, whatever the Mayor says. */
export function pitch(k: TrackKit): void {
  const y = 50.9; k.wall([46, 184], [46, 236], { mat: 'wall', h: 2, y, t: 1 }); k.wall([46, 184], [46, 236], { mat: 'curb', h: 0.4, y: y + 2, t: 1.6 });
  const chalk = { ...flat('#fffaf0', [0, 0, 0]), solid: false }; k.group({ at: [16, y + 0.03, 219] }, () => { for (const q of [-1, 1]) { k.box(46, 0.03, 0.4, { ...chalk, at: [0, 0, q * 12] }); k.box(0.4, 0.03, 24, { ...chalk, at: [q * 23, 0, 0] }); for (const z of [-3.6, 3.6]) k.box(0.4, 4, 0.4, { mat: 'wood', at: [q * 23.4, 0, z], solid: false }); k.box(0.3, 0.3, 7.6, { mat: 'wood', at: [q * 23.4, 4, 0], solid: false }); k.quad([q * 23.4, 0, -3.6], [q * 23.4, 0, 3.6], [q * 23.4, 4, 3.6], [q * 23.4, 4, -3.6], { mat: 'net', solid: false }); } k.box(0.4, 0.03, 24, chalk); k.torus(4, 0.2, { ...chalk, seg: 26, sides: 4, scale: [1, 0.1, 1] }); });
  for (const [x, z, r, p] of [[-4, 214, 80, 'sit'], [28, 213, 270, 'wave']] as const) k.spectator([x, y, z], r, { pose: p });
  // nets, so that the ball stays up here; they also show whoever comes over the hill the way to the tower
  for (const [a, b] of [[[-21.7, 210.4], [-12, 203]], [[-12, 203], [-12, 214]], [[-12, 214], [-12, 225]], [[-12, 225], [-12, 236]], [[-12, 236], [-0.4, 236]], [[-0.4, 236], [11.2, 236]], [[11.2, 236], [22.8, 236]], [[22.8, 236], [34.4, 236]], [[34.4, 236], [46, 236]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.cyl(0.3, 9, { mat: 'metal', tint: IRON, at: [a[0], y - 1, a[1]], sides: 8 }); k.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 7.6, b[1]], [a[0], y + 7.6, a[1]], { mat: 'net', solid: false }); k.box(L, 8.6, 0.4, { mat: '', only: 'collision', at: [(a[0] + b[0]) / 2, y - 0.8, (a[1] + b[1]) / 2], rot: (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI, surf: 'slick' }); }
  k.mover('football', { solid: false, motion: (t, p, q) => { const a = t * 1.1; p.set(16 + 15 * Math.sin(a) + 4 * Math.sin(a * 2.7), y + 1 + Math.abs(Math.sin(t * 4.2)) * 1.8, 219 + 8 * Math.sin(a * 1.6 + 1)); q.set(Math.sin(t * 2), 0.2, Math.cos(t * 2), 1); q.normalize(); }, build: () => H.yarnBall(k, [0, -1, 0], { scale: 0.9, color: RED, thread: 0 }) });
}

/** Kitchens at noon: warm air you can see. */
export function steam(k: TrackKit): void {
  for (const [x, z, y0, y1, roof] of [[6, 116, 47, 63, 44.6], [20, 66, 37, 55, 34.6]]) { k.box(5, y0 - roof - 0.6, 5, { mat: 'wall', tint: CREAM, at: [x, roof, z] }); k.box(5.8, 0.6, 5.8, { mat: 'curb', at: [x, y0 - 0.6, z] }); for (const q of [-1.3, 1.3]) k.cyl(0.9, 1.5, { mat: 'tile', at: [x + q, y0, z], r2: 0.7, sides: 10 }); k.cyl(2, y1 - y0, { mat: 'steam', at: [x, y0 + 1, z], r2: 5.2, sides: 18, open: true, solid: false }); k.cyl(0.9, (y1 - y0) * 0.8, { mat: 'steam', at: [x, y0 + 1, z], r2: 2.8, sides: 14, open: true, solid: false, rot: 120 }); }
}

/** His opinions. */
function mayor(k: TrackKit): void {
  board(k, [124.4, 14.6, 48.05], 180, 9.6, 6.4, 'NO BALL GAMES\nNO CATS\nNO FUN\nThe Mayor'); board(k, [AXIS + 14.2, 3.7, -50.2], 0, 7.6, 3.2, 'THESE ARE NOT MINE.\nThe Mayor'); k.sign({ at: [-103.9, 34.4, 130.5], rot: 90, size: [27, 5.4], text: 'MATERASSI', fg: '#fffaf0', bg: '#c0405a', border: '#fffaf0', font: 'display' }); board(k, [-103.2, 46.6, 229.4], 270, 4.8, 2.4, 'NO CLIMBING.\nThe Mayor'); board(k, [AXIS + 9.2, 61.2, 148.6], 0, 4.8, 2.6, 'NO FLYING.\nThe Mayor', 12); board(k, [TOWER[0] + Math.sin(5.13) * 24.8, 60.7, TOWER[1] + Math.cos(5.13) * 24.8], 294, 9.6, 2.5, 'SILENCE!\nThe Mayor'); board(k, [-27.05, NONNA - 4.6, 130], 90, 7, 3, 'THIS IS NOT A DOOR.\nThe Mayor');
}

// ----------------------------------------------------------------------------------------------------------------- race

/** A notice on a wall or, with `post`, on two legs. */
export function board(k: TrackKit, at: V3, rot: number, w: number, h: number, text: string, post = 0, solid = post > 0): void {
  k.group({ at, rot }, () => { k.box(w + 0.5, h + 0.5, 0.3, { mat: 'wood', at: [0, -h / 2 - 0.25, -0.18], solid }); k.sign({ at: [0, 0, 0.02], size: [w, h], text, fg: INK, bg: '#fff6de', border: '#c0405a', font: 'serif' }); for (const q of post ? [-1, 1] : []) k.box(0.35, post + h, 0.35, { mat: 'wood', at: [q * (w / 2 - 0.3), -h / 2 - post, -0.4], solid }); });
}
/** What cats run into on purpose: it costs no speed and pays in kibble and applause. About half of every group stands where eight cats ran in the test races, for the
 *  leaders to send flying; the rest stands just beside that line, so that somebody in seventh place still finds a vase. */
export function underfoot(k: TrackKit, back = false): void { // `back`: without the notice, which would stand in the flume
  for (const [n, c] of [['Rossa', RED], ['Verde', '#3f9a5a']] as const) k.knockKind(`boccia${n}`, { radius: 0.75, height: 1.5, sound: 'wood', build: () => { k.ball(0.75, { ...flat(c, [0, 0.75, 0]), seg: 9 }); } }); k.knockKind('pallino', { radius: 0.4, height: 0.8, sound: 'wood', build: () => { k.ball(0.4, { ...flat('#fffaf0', [0, 0.4, 0]), seg: 7 }); } });
  for (const [n, c] of [['Legno', '#e8b46a'], ['Rosa', ROSE], ['Blu', '#4f8fd6']] as const) k.knockKind(`molletta${n}`, { radius: 0.6, height: 2.6, sound: 'wood', build: () => { // a clothes peg that has just seen the cats
    for (const q of [-1, 1]) { k.box(0.46, 2.6, 0.6, flat(c, [q * 0.29, 0, 0], { rot: [0, 0, q * 3], id: 0.3 })); k.cyl(0.21, 0.06, { ...flat(WHITE, [q * 0.27, 2.02, 0.3], { rot: [90, 0, 0] }), sides: 7 }); k.cyl(0.1, 0.06, { ...flat(INK, [q * 0.24, 2.0, 0.34], { rot: [90, 0, 0] }), sides: 5 }); }
    k.cyl(0.13, 0.06, { ...flat(INK, [0, 1.6, 0.3], { rot: [90, 0, 0], scale: [1, 1, 1.4] }), sides: 5 }); k.cyl(0.2, 0.8, { mat: 'metal', tint: '#a9b6c8', at: [0, 0.95, -0.4], rot: [90, 0, 0], sides: 5 });
  } });
  k.knockKind('arancia', { radius: 0.65, height: 1.25, sound: 'soft', build: () => { k.ball(0.65, { ...flat('#ff8f1f', [0, 0.62, 0]), seg: 9 }); k.box(0.6, 0.06, 0.3, flat('#4c9a3f', [0.22, 1.24, 0], { rot: [0, 30, 14] })); } });
  k.knockKind('campanella', { radius: 0.85, height: 2.2, sound: 'metal', build: () => { k.lathe([[0.9, 0], [0.82, 0.16], [0.56, 0.55], [0.48, 1], [0.28, 1.26], [0, 1.32]], { mat: 'metal', tint: GOLD, at: [0, 0, 0], sides: 10 }); k.cyl(0.13, 0.7, { ...flat('#8a4a2a', [0, 1.28, 0]), sides: 6 }); k.ball(0.21, { ...flat('#8a4a2a', [0, 2.02, 0]), seg: 6 }); } });
  // the old gentlemen have been at it since 1962; the race starts straight through it
  for (const [n, x, z] of [['bocciaRossa', 84.5, -33.1], ['bocciaVerde', 88, -35.6], ['pallino', 90.2, -32.2], ['bocciaVerde', 87, -27.2], ['bocciaRossa', 92.4, -40.4], ['bocciaVerde', 95.4, -31]] as [string, number, number][]) k.knock(n, [x, 0.08, z], { scale: 1.1 });
  board(k, [88.4, 3.7, -46.6], 284, 7, 2.5, 'BOCCE FINAL OF 1962\nSTILL IN PROGRESS', 2.4, false);
  for (const [n, look, x, y, z] of [['plant', 0, 79.9, 11.46, 36.6], ['pot', 0, 72.76, 13.5, 43], ['plant', 0, 64.14, 15.96, 33.2], ['pot', 0, 56.97, 18.01, 39.2]] as ['plant' | 'pot', number, number, number, number][]) knock(k, n, [x, y, z], { look, color: n === 'pot' ? '#dc7a4e' : '#2f979c', rot: 90, scale: 1.15 });
  // skittles, by the look of it
  for (const [i, [x, z]] of ([[-56.52, 38.71], [-59.34, 40.13], [-59.6, 37.55], [-61.97, 41.78], [-62.4, 39.21], [-62.83, 36.65]] as [number, number][]).entries()) k.knock(['mollettaRosa', 'mollettaLegno', 'mollettaBlu'][i % 3], [x, 20.57, z], { rot: 82, scale: 0.95 });
  if (!back) board(k, [-78, 25.1, 22], 70, 7.4, 3.3, 'NO BOWLING.\nThe Mayor', 2.7, false); // beside both roads, in neither
  // somebody carried oranges up the lane and tripped
  k.group({ at: [-20.4, 28.1, 79.8], rot: [0, 24, 78] }, () => S.crate(k, [0, 0, 0], { scale: 0.34, fill: 'oranges', solid: false })); for (const [x, y, z] of [[-15.2, 27.4, 82.8], [-13.74, 27.46, 90.4], [-8, 27.72, 85.2], [-3.25, 27.94, 80.6], [4.4, 28.28, 85.4], [14.72, 28.75, 90.9]] as V3[]) k.knock('arancia', [x, y, z], { rot: x * 40 });
  k.sign({ at: [-47.2, NONNA + 0.2, 130], rot: [-90, 90, 0], size: [8.4, 2.3], text: 'THE GOOD VASES', fg: '#c0405a', bg: '#fff6e4', border: '#c0405a', font: 'hand' }); for (const [i, z] of [130.7, 125.9, 134.1, 129.6].entries()) knock(k, 'vase', [-53 - i * 6, NONNA + 0.12, z], { look: [0, 1, 0, 1][i], color: ['#2f979c', '#f2b138', '#e4688a', '#5e90dc'][i], rot: 90, scale: 1.15 });
  for (const at of [[-0.51, 51.68, 165.05], [4.29, 52.62, 156.06], [13.61, 53.53, 159.57], [20.46, 57.12, 184.17], [15.65, 58.02, 192.5], [7.11, 58.92, 188.01]] as V3[]) k.knock('campanella', at, { rot: 0 }); // for practice
}

function race(k: TrackKit): void {
  // items: four rows on the main lap, and something for everybody who takes the trouble
  k.items([143.8, 3.2, -10.3], 20); k.items([-26, 27.05, 86], 90); k.items([-142, 39.3, 150], 0); k.items([27.3, 55.9, 174.7], 0, { count: 4, gap: 2.4 });
  k.items([103.2, 8.6, -2], 5, { count: 2 }); k.items([58, 8.1, 24.4], 270, { count: 3, gap: 2.4 }); k.items([LINE1[4][0], LINE1[4][1], LINE1[4][2]], 0, { count: 1, lift: 1.4 }); k.items([LINE2[4][0], LINE2[4][1], LINE2[4][2]], 90, { count: 1, lift: 1.4 }); k.items([AXIS, 39.6, 105], 180, { count: 2, gap: 5 }); k.items([-20.2, BELFRY, 156], 180, { count: 2 });
  // kibble: this way, and up there
  k.kibble([[88, 11.4, 29.2], [54, 21.4, 29.2]], 7, 0.6); k.kibble([[34, 22.6, 38], [28, 24, 38], [22, 22.4, 38]], 3, 0.4); k.kibble([[0, 25, 38], [-6, 27, 38], [-12, 25.2, 38]], 3, 0.4); k.kibble([LINE1[1], LINE1[4], LINE1[6], LINE1[8]], 6, 0.7); k.kibble([[-12.5, 35.4, 84.7], [-6.5, 37.1, 85.6], [-0.5, 37, 86.9]], 3, 0.4); k.kibble(LINE2.slice(1, 8), 5, 0.7); k.kibble([[48, 8, 24.4], [12, 8, 24.4]], 5);
  k.kibble([[96, 9, -20], [103, 8.6, 0], [97, 8.4, 24]], 5); k.kibble([[21.4, 32.8, 130], [13.8, 34.4, 130], [6.2, 33.9, 130]], 3, 0.3); k.kibble([[-9.4, 38.4, 130], [-16.8, 42.2, 130], [-24.2, 43.8, 130], [-31.6, 43.2, 130]], 5, 0.3); k.kibble([onRidge(103, 51.6), onRidge(106, 52), onRidge(109, 50.6)], 3, 0.4); k.kibble([onRidge(125, 52.6), onRidge(128, 53), onRidge(131, 51.8)], 3, 0.4);
  k.kibble([[AXIS, 64, 138], [AXIS, 60.5, 118], [AXIS, 53.5, 90], [AXIS, 45.5, 62]], 8, 0.6); k.kibble([[10, 60, 100], [21, 53.5, 64], [33, 49, 26]], 5, 0.6);
  // things that would rather be on the ground
  underfoot(k);
  knockRow(k, ['pot', 'plant', 'bottle'], [-17.6, 29.4, 77.6], [-14.6, 29.4, 77.6], 2, { rot: 0, scale: 1.2 }); knockRow(k, ['pot', 'plant'], [0.6, 30.1, 77.6], [4.2, 30.1, 77.6], 2, { rot: 0, scale: 1.2 });
  knockRow(k, ['plant', 'pot', 'vase', 'plant'], [-61, 23.2, 14.6], [-86, 23.2, 14.6], 6, { rot: 0, scale: 1.2 }); knockRow(k, ['lantern', 'pot'], [-83.4, NONNA, 137.6], [-88.6, NONNA, 137.6], 2, { scale: 1.1 }); knock(k, 'clock', [-41.6, NONNA + 3.76, 117.2], { rot: 0, scale: 1.1 });
  k.zone('reverb', [CHURCH[0], 17, CHURCH[1]], [51, 18, 51]); k.zone('reverb', [-55, NONNA + 7, 130], [54, 14, 32]); k.zone('reverb', [10, BELFRY - 2, 175], [44, 18, 44]); k.zone('camera', [-55, NONNA + 7, 130], [54, 14, 32], { cam: { dist: 0.86, height: 0.85 } }); k.zone('camera', [CHURCH[0], 17, CHURCH[1]], [48, 17, 48], { cam: { dist: 0.9, height: 0.9 } }); k.zone('camera', [14, 58, 84], [82, 34, 128], { cam: { dist: 1.2, height: 1.1, fov: 1.05 } });
  k.flyover({ from: [96, 26, -196], to: [6, 66, -128], lookFrom: [6, 18, 10], lookTo: [2, 36, 90], dur: 3.8 }, { from: [-52, 35, 86], to: [14, 37.5, 87.5], lookFrom: [0, 31, 87], lookTo: [50, 33, 104], dur: 3.4 }, { from: [-7, 74, 170], to: [24, 20, -62], lookFrom: [-7, 44, 70], lookTo: [56, 3, -34], dur: 4.2 });
}
