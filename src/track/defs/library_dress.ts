// Quiet, Please!, part 8: whatever makes the hall look lived in. Nothing here is solid except the book trolley, which stands well off the road.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { bookStack, figurine, jar, tableLamp, teapot } from '../props/home.ts';
import { knock } from '../props/knockables.ts';
import { ivy, pigeon, topiaryCat } from '../props/nature.ts';
import { BINDINGS, BRASS, CREAM, DARK, GOLD, INK, IRON, PAPER, WALNUT, WINE, gloss, lamp, matte, metal, notice, vec } from './library_hall.ts';
import { BAY, CEIL, GAL, X0, X1, ZN, ZS } from './library_plan.ts';

const RAD = Math.PI / 180, MARBLE = '#fff2de', LAMP = '#1f8f68';
type Put = (at: V3, rot: number) => void;

/** Sets things on top of a row of bookcases ([x, z] points, fronts to the right, as for `bank`): each at its distance along the line, looking at the traffic. */
function onTop(k: TrackKit, line: [number, number][], y: number, things: [number, Put][], back = 1.7): void {
  k.deco(() => { for (const [s, put] of things) {
    let rest = s; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (rest > L && i < line.length - 1) { rest -= L; continue; }
      put([a[0] + (dx * rest + dz * back) / L, y, a[1] + (dz * rest - dx * back) / L], Math.atan2(-dz, dx) / RAD); break; }
  } });
}

// ------------------------------------------------------------------------------------------------ great writers

/** The classics, in marble. Each has one thing by which one knows them. */
function authors(k: TrackKit): (name: string, extra?: 'ruff' | 'raven' | 'beard' | 'bonnet' | 'specs') => Put {
  const M = (at?: V3, o = {}) => gloss(MARBLE, at, { id: 0.44, ...o });
  k.prop('author', () => {
    k.lathe([[1.5, 0], [1.5, 0.9], [1, 1.2], [0.8, 1.7], [1.2, 2]], M(undefined, { sides: 12 })); k.ball(1.5, M([0, 2.7, 0], { scale: [1.25, 0.72, 0.85], seg: 14 })); k.ball(1.3, M([0, 4.5, 0.1], { scale: [1.08, 0.94, 1], seg: 16 }));
    for (const q of [-1, 1]) { k.cone(0.6, 1.15, M([q * 0.78, 5.25, 0], { rot: [0, 0, -q * 16], sides: 8 })); k.ball(0.42, M([q * 0.32, 4.15, 1.2], { seg: 8 })); k.box(0.42, 0.09, 0.1, matte(INK, [q * 0.5, 4.72, 1.24], { rot: [0, q * 20, q * 10] })); } k.ball(0.17, matte('#d98a94', [0, 4.38, 1.52], { seg: 6 }));
  });
  k.prop('woolf', () => { // no relation
    k.lathe([[1.5, 0], [1.5, 0.9], [1, 1.2], [0.8, 1.7], [1.2, 2]], M(undefined, { sides: 12 })); k.ball(1.5, M([0, 2.7, 0], { scale: [1.25, 0.72, 0.85], seg: 14 })); k.ball(1.3, M([0, 4.6, 0], { seg: 16 })); k.ball(0.75, M([0, 4.25, 1.4], { scale: [0.9, 0.75, 1.4], seg: 10 })); k.ball(0.3, matte(INK, [0, 4.55, 2.35], { seg: 7 }));
    for (const q of [-1, 1]) { k.ball(0.62, M([q * 1.35, 4.3, 0.1], { scale: [0.45, 1.6, 0.9], rot: [0, 0, q * 12], seg: 9, id: 0.5 })); k.ball(0.15, matte(INK, [q * 0.5, 4.95, 1.16], { seg: 6 })); }
  });
  return (name, extra) => (at, rot) => k.group({ at, rot }, () => {
    k.place(name.includes('WOOLF') ? 'woolf' : 'author', { at: [0, 0, 0], solid: false }); k.box(3.3, 0.9, 0.2, metal(BRASS, [0, 0.02, 1.5])); k.sign({ at: [0, 0.47, 1.62], size: [3.1, 0.8], text: name, fg: INK, font: 'serif' });
    if (extra === 'ruff') { k.torus(1.35, 0.42, matte('#fffaf0', [0, 3.35, 0], { seg: 18, sides: 6, id: 0.6 })); k.ball(0.2, metal(GOLD, [1.38, 4.7, 0.2], { seg: 6 })); }
    if (extra === 'raven') { k.ball(0.62, gloss('#2b2440', [0, 6.05, -0.1], { scale: [0.8, 0.85, 1.25], seg: 9 })); k.ball(0.4, gloss('#2b2440', [0, 6.65, 0.45], { seg: 8 })); k.cone(0.16, 0.6, matte(GOLD, [0, 6.62, 0.75], { rot: [90, 0, 0], sides: 6 })); }
    if (extra === 'beard') k.cone(0.72, 1.9, M([0, 4, 0.95], { rot: [180 - 12, 0, 0], sides: 9, id: 0.62 }));
    if (extra === 'bonnet') { k.ball(1.52, matte('#e0a0b0', [0, 4.62, -0.22], { scale: [1.05, 1, 0.92], part: 0.55, rot: [-52, 0, 0], seg: 14, id: 0.62 })); k.box(0.7, 0.35, 0.2, matte('#c8506c', [0, 3.35, 1.15])); }
    if (extra === 'specs') { for (const q of [-1, 1]) k.torus(0.46, 0.07, metal(GOLD, [q * 0.52, 4.72, 1.42], { rot: [90, 0, 0], seg: 14, sides: 5 })); k.box(0.2, 0.08, 0.08, metal(GOLD, [0, 4.75, 1.45])); }
  });
}

/** Lamps, busts and forgotten things on every low bookcase the road passes. */
export function tops(k: TrackKit, corner = true): void {
  const by = authors(k), light: Put = (at, rot) => tableLamp(k, at, { rot, color: LAMP, light: false, solid: false, scale: 0.95 }), stack = (n: number): Put => (at, rot) => bookStack(k, at, { rot: rot + 20 - n * 9, n, solid: false, scale: 0.9 }), pot: Put = (at, rot) => teapot(k, at, { rot, solid: false }), china: Put = (at, rot) => jar(k, at, { rot, kind: 'cat', solid: false, scale: 1.2 }), sage: Put = (at, rot) => figurine(k, at, { rot, solid: false, scale: 1.7 });
  onTop(k, [[95.2, -16.8], [106, -11.7], [114.5, -4.65], [120.2, 3.54], [123.3, 12]], 7.15, [[2.6, light], [6.8, by('SHAKESPURR', 'ruff')], [11.4, by('EDGAR ALLAN PAW', 'raven')], [16, stack(4)], [35, by('C. LICKENS', 'beard')], [39.4, light]]);
  onTop(k, [[X1 - 1.4, 62], [121, 71.5], [114.8, 79.2], [108.9, 84]], 7.15, [[3, light], [7.6, by('JANE PAWSTEN', 'bonnet')], [12.6, stack(3)], [17.4, by('V. WOOLF\n(NO RELATION)')], [22.6, china]]);
  if (corner) onTop(k, [[-58.8, -44.5], [-55, -52], [-41.5, -68.7], [-35.6, -72.5], [-31, ZS + 4.5]], GAL + 9.95, [[3, light], [8, stack(4)], [13, by('MEOWLIERE', 'bonnet')], [18, pot], [22.5, by('HOMER', 'beard')], [27, light], [31.5, stack(3)], [36, by('T. S. ELIOT\n(KNEW)', 'specs')], [40.5, sage]], 1.5);
  if (corner) onTop(k, [[-9.5, ZS + 4.5], [-30, ZS + 4.5]].reverse() as [number, number][], GAL + 9.45, [[3, sage], [8, light], [13.5, stack(4)], [18, pot]], 2.2);
  onTop(k, [[bay5 - 12, ZS + 4.5], [bay5 + 12, ZS + 4.5]], GAL + 9.45, [[3, light], [9, by('AGATHA\nCHRISTPAW', 'specs')], [15, stack(4)], [21, light]], 2.2);
}
const bay5 = X0 + BAY * 5.5;

// ------------------------------------------------------------------------------------------------------- signs

/** Boards that stick out from the shelves over the canyons and say what is kept there. High enough for whoever runs along the books. */
export function subjects(k: TrackKit): void {
  const blade = (x: number, z: number, wall: 1 | -1, rot: number, text: string, bg: Hex, along: 'x' | 'z' = 'z'): void => { // `wall`: which way the shelf lies
    const L = 6.6, at: V3 = along === 'z' ? [x, 17, z - wall * L * 0.55] : [x - wall * L * 0.55, 17, z]; notice(k, at, rot, text, [6, 2.7], { bg, chain: 0.5, double: true });
    k.deco(() => { const bar: V3 = along === 'z' ? [x, 19.6, z - (wall > 0 ? L + 0.4 : 0)] : [x - (wall > 0 ? L + 0.4 : 0), 19.6, z]; k.cyl(0.22, L + 0.4, metal(BRASS, bar, { rot: along === 'z' ? [90, 0, 0] : [0, 0, -90], sides: 6 })); const tip: V3 = along === 'z' ? [x, 19.7, z - wall * (L + 0.4)] : [x - wall * (L + 0.4), 19.7, z]; k.ball(0.55, lamp('#ffd98a', tip, { seg: 9 })); });
  };
  blade(125, 33, 1, 180, 'GEOGRAFFY', '#1d5a48', 'x'); blade(125, 55, 1, 180, 'MEWSIC', '#2f4f86', 'x');
  blade(112.6, 84, 1, 90, 'HISSTORY', WINE); blade(70, 63.6, -1, 90, 'FUR-LOSOPHY', '#2f4f86'); blade(47, 63.6, -1, 90, 'CLAWSSICS', '#1d5a48');
  blade(9, 41.6, -1, 90, 'CRIME\n(THE CAT DID IT)', WINE); blade(-4.5, 54.4, 1, 90, 'TAILS & FABLES', '#2f4f86'); blade(-22, 41.6, -1, 90, 'SELF-WASHING', '#1d5a48');
}

// ------------------------------------------------------------------------------------------ cloth, light, leaves

/** Colour for the pale walls: pennants on the piers and under the gallery, two tapestries by the great west window, lamps along the aisle. */
export function hangings(k: TrackKit): void {
  const pennant = (at: V3, rot: number, w: number, h: number, c: Hex, icon: 'paw' | 'fish' | 'cat' | 'yarn' | 'moon' | 'bell'): void => k.group({ at, rot }, () => k.deco(() => {
    const a = w / 2; k.cyl(0.22, w + 1.4, metal(BRASS, [-a - 0.7, 0.1, 0], { rot: [0, 0, -90], sides: 7 })); for (const q of [-1, 1]) k.ball(0.45, metal(GOLD, [q * (a + 0.8), 0.1, 0], { seg: 7 }));
    k.extrude([[-a, 0], [a, 0], [a, -h], [0, -h + a * 0.8], [-a, -h]], 0.16, matte(GOLD)); k.extrude([[-a + 0.4, -0.2], [a - 0.4, -0.2], [a - 0.4, -h + 0.9], [0, -h + a * 0.8 + 0.45], [-a + 0.4, -h + 0.9]], 0.24, matte(c, undefined, { id: 0.6 }));
    k.sign({ at: [0, -h * 0.42, 0.16], size: [w * 0.66, w * 0.66], icon, fg: GOLD });
  }));
  pennant([-32.25, 39, -33.7], 0, 6.4, 16, '#8f2a3e', 'paw'); pennant([-0.5, 41.5, -33.4], 0, 6.4, 10, '#263a78', 'moon'); pennant([31.25, 41.5, -33.4], 0, 6.4, 10, '#1d5a48', 'fish'); // short: cats come through below
  for (const [x, c, i] of [[-24, '#1d5a48', 'fish'], [3, '#8f2a3e', 'cat'], [88, '#263a78', 'yarn'], [106, '#8f2a3e', 'paw']] as const) pennant([x, 22.8, -39.7], 0, 5.6, 12.5, c, i);
  // a thousand flowers and one unicorn, as far as anybody knew
  k.mat('tapestry', { color: '#ffffff', scale: 1, foot: 'cloth', glsl: `vec2 p = uv; float w = fwidth(p.x) + fwidth(p.y) + .02; vec2 g = p*.72, id = floor(g), f = fract(g) - .5; float h = hash21(id); f -= (hash22(id) - .5)*.55; float an = atan(f.y, f.x), fl = length(f) - .15 - .07*cos(an*5.);
    vec3 c = ${vec('#8c2b40')}; c = mix(c, h < .3 ? ${vec('#f3dc8c')} : h < .55 ? ${vec('#e88a72')} : h < .8 ? ${vec('#6fa07c')} : ${vec('#9fc4d8')}, smoothstep(w, -w, fl)); c = mix(c, ${vec('#7c3140')}, smoothstep(w, -w, length(f) - .05));
    c = mix(c, ${vec('#2f6b57')}, smoothstep(w, -w, length((p - vec2(0., 5.6))*vec2(.42, 1.)) - 2.3)); float body = length((p - vec2(0., 11.))*vec2(1., .68)) - 3., head = length(p - vec2(0., 17.)) - 2.5; vec2 e = vec2(abs(p.x) - 1.6, p.y - 19.4); float ear = max(abs(e.x)*1.7 + e.y - 1.2, -e.y - 1.4), tail = max(abs(length(p - vec2(3.4, 9.6)) - 2.3) - .5, 2.6 - p.x);
    float cat = min(min(body, head), min(ear, tail)), horn = max(abs(p.x)*8. + p.y - 26.5, 19. - p.y); c = mix(c, ${vec('#3a2140')}, smoothstep(w, -w, min(cat, horn) - .22)); c = mix(c, ${vec('#fff3dc')}, smoothstep(w, -w, cat)); c = mix(c, ${vec(GOLD)}, smoothstep(w, -w, horn)*(.75 + .25*step(.5, fract(p.y*1.4 + p.x))));
    c = mix(c, ${vec('#3a2140')}, smoothstep(w, -w, min(length(vec2(abs(p.x) - .95, p.y - 17.3)*vec2(1., .75)) - .36, length((p - vec2(0., 16.2))*vec2(1., 1.5)) - .26)));
    float edge = min(6.5 - abs(p.x), min(p.y, 30. - p.y)); c = mix(c, ${vec('#2b2f63')}, smoothstep(w, -w, edge - 1.5)); c = mix(c, ${vec(GOLD)}, smoothstep(w, -w, abs(edge - 1.5) - .13)); c = mix(c, ${vec(GOLD)}, smoothstep(w, -w, abs(abs(edge - .75) + abs(fract((p.x + p.y)*.5) - .5) - .42) - .09)); albedo *= c*(.93 + .07*sin(uv.y*24.));` });
  k.deco(() => { for (const z of [-23.9, 25.4]) k.group({ at: [X0 + 0.35, 6.2, z], rot: 90 }, () => { k.box(13, 30, 0.3, { mat: 'tapestry', id: 0.61 }); k.cyl(0.35, 15, metal(BRASS, [-7.5, 30.2, 0.1], { rot: [0, 0, -90], sides: 8 })); for (const q of [-1, 1]) k.ball(0.8, metal(GOLD, [q * 7.8, 30.2, 0.1], { seg: 9 })); k.box(9, 1.3, 0.2, metal(BRASS, [0, -2.4, 0])); k.sign({ at: [0, -1.75, 0.13], size: [8.6, 1], text: z < 0 ? 'THE UNICORN (DISPUTED)' : 'THE UNICORN, AFTER LUNCH', fg: INK, font: 'serif' }); });
    // under the great window, flat on the wall, for this is the outside of a bend
    k.group({ at: [X0 + 0.1, 0, 0], rot: 90 }, () => { k.box(33, 13.4, 0.3, { mat: 'panel', world: true }); k.box(33.6, 0.7, 0.6, gloss(WALNUT, [0, 13.4, 0])); k.box(29, 4.2, 0.4, metal(BRASS, [0, 5.2, 0])); k.box(28.4, 3.6, 0.5, matte('#3b1b33', [0, 5.5, 0])); k.sign({ at: [0, 7.3, 0.28], size: [27, 3], text: 'SILENCE IS GOLDEN. SO IS TUNA.', fg: GOLD, font: 'serif' }); });
  });
  // wall lamps along the north aisle, and green shades high over the canyons
  k.prop('sconce', () => { k.lathe([[0.2, 0], [1, 0.6], [1.1, 1.1]], metal(BRASS, [0, 0.4, 1.8], { sides: 10 })); k.tube([[0, -1.6, 0.1], [0, -1.8, 1], [0, 0.5, 1.8]], 0.25, metal(BRASS, undefined, { sides: 6 })); k.cyl(1, 0.3, metal(GOLD, [0, -1.6, 0], { rot: [90, 0, 0], sides: 12 })); k.ball(1.15, lamp('#ffcf7a', [0, 2.4, 1.8], { squash: 1.3, seg: 10 })); });
  k.prop('shadelamp', () => { k.lathe([[3.4, 0], [3.1, 0.7], [1.3, 2], [0.5, 2.4], [0.5, 3]], gloss('#23805c', undefined, { sides: 18 })); k.cyl(3, 0.15, lamp('#fff0b8', [0, 0.1, 0], { sides: 18 })); k.torus(3.4, 0.16, metal(BRASS, [0, 0, 0], { seg: 20, sides: 5 })); k.cyl(0.12, 44, metal(BRASS, [0, 3, 0], { sides: 4 })); });
  k.deco(() => { for (let i = 1; i < 8; i++) k.place('sconce', { at: [X0 + BAY * i, 36.4, ZN - 0.1], rot: 180 }); for (const z of [-15, 34]) k.place('sconce', { at: [X1 - 0.1, 30, z + 8], rot: -90 }); for (const [x, z] of [[92, 73.5], [54, 73.5], [16, 68], [-14, 48], [24, 48]]) k.place('shadelamp', { at: [x, CEIL - 46, z] }); });
}

/** Outside, somebody has clipped the box trees, and the pigeons have formed an opinion. */
export function terrace(k: TrackKit): void {
  topiaryCat(k, [0, GAL, -95.4], { rot: 25, scale: 0.62, solid: false }); topiaryCat(k, [92, GAL, -94], { rot: -30, scale: 0.62, solid: false });
  for (const [x, z, r] of [[5.6, -97.4, 30], [8.4, -98.6, 70], [86.6, -97.8, -40], [96, -90.4, -80], [97.4, -95, 20]]) pigeon(k, [x, GAL, z], { rot: r, scale: 0.46, solid: false }); for (const [x, w, h] of [[43, 9, 15], [52.5, 7, 9]]) ivy(k, [x, GAL, ZS - 3.05], { rot: 180, w, h, solid: false });
}

// --------------------------------------------------------------------------------------------------- the clock

/** A motto, and a cuckoo that has read its contract. */
export function clockDress(k: TrackKit): void {
  k.deco(() => { k.box(34, 6.4, 0.5, gloss(DARK, [171, 28.8, -75.6])); k.box(33, 5.6, 0.7, metal(BRASS, [171, 29.2, -75.6])); k.box(32.2, 4.8, 0.8, matte('#3b1b33', [171, 29.6, -75.55])); }); k.sign({ at: [171, 32, -75.1], size: [30, 4.2], text: 'TEMPUS FURGIT', fg: GOLD, font: 'serif' });
  k.group({ at: [199, 33, 17], rot: 180 }, () => k.deco(() => {
    k.box(9, 9, 3, gloss('#7d4a33', [0, 0, 1])); k.prism(12.5, 5.5, 5.4, gloss('#2f6b57', [0, 9, 1.6])); k.box(4.6, 5.4, 0.2, matte('#1d1424', [0, 2, 2.55])); for (const q of [-1, 1]) { k.box(2.4, 5.4, 0.3, gloss('#c8903c', [q * 3.3, 2, 3.4], { rot: [0, q * 62, 0] })); k.cyl(0.13, 10, metal(BRASS, [q * 2.4, -10, 1.6], { sides: 5 })); k.cone(0.9, 3, matte('#8a5a2c', [q * 2.4, -12.6, 1.6], { sides: 8 })); } k.box(5.6, 0.5, 4, gloss(WALNUT, [0, 1.6, 4])); k.sign({ at: [0, 11, 4.36], size: [3.4, 2.2], icon: 'paw', fg: GOLD });
  }));
  k.mover('cuckoo', { solid: false, motion: (t, p, q) => { p.set(199, 35.1, 12.6); const a = Math.sin(t * 1.9) * 0.14 * 0.5; q.set(Math.cos(a) * 0, Math.cos(a), Math.sin(a), 0); }, build: () => { // half a turn, and a shake of the head
    k.ball(1.25, matte('#e8a83c', [0, 1.3, 0], { scale: [1, 1.05, 1.1], seg: 12 })); k.ball(0.95, matte('#f2bd55', [0, 2.9, 0.35], { seg: 12 })); k.cone(0.32, 0.9, matte('#d8432f', [0, 2.85, 1.15], { rot: [90, 0, 0], sides: 7 })); for (const s of [-1, 1]) { k.ball(0.17, matte(INK, [s * 0.42, 3.15, 1.12], { seg: 6 })); k.box(0.62, 0.14, 0.14, matte(INK, [s * 0.44, 3.5, 1.12], { rot: [0, 0, s * 24] })); k.ball(0.8, matte('#c8842c', [s * 1.15, 1.4, -0.1], { scale: [0.35, 0.9, 1.1], seg: 8 })); }
    k.cyl(0.13, 5.4, gloss('#b5703f', [2, 0.2, 0.7], { sides: 6 })); k.box(5, 2.5, 0.2, matte(PAPER, [2, 5, 0.7])); k.sign({ at: [2, 6.25, 0.83], size: [4.7, 2.2], text: 'ON STRIKE', fg: '#c8322c', font: 'hand' });
  } });
}

// ---------------------------------------------------------------------------------------------------- the hall

/** What stands about on the marble: the returns trolley, and the people who have been waiting since the doors opened. */
export function floorDress(k: TrackKit, litter = true): void {
  k.group({ at: [60, 0, -22.4], rot: 68 }, () => {
    k.box(15, 10, 5.6, { mat: 'paint', only: 'collision' }); k.deco(() => {
      for (const y of [1.4, 5.6]) { k.box(14, 0.5, 5.4, gloss('#2f6b57', [0, y, 0])); for (const q of [-1, 1]) k.box(14, 0.9, 0.3, gloss('#2f6b57', [0, y + 0.4, q * 2.6])); } for (const q of [-1, 1]) { k.box(0.6, 9.4, 5.4, gloss('#2f6b57', [q * 7, 1, 0])); for (const z of [-2, 2]) { k.cyl(0.7, 0.5, metal(IRON, [q * 6.2 - 0.25, 0.7, z], { rot: [0, 0, -90], sides: 12 })); } } k.tube([[-7.2, 9, -2.4], [-9, 9.6, -2.4], [-9, 9.6, 2.4], [-7.2, 9, 2.4]], 0.28, metal(BRASS, undefined, { sides: 6 }));
      for (const [y, n0] of [[1.9, 0], [6.1, 4]] as const) { let x = -6.3; for (let i = 0; x < 5.6; i++) { const w = 0.8 + ((i * 7 + n0) % 5) * 0.16, h = 2.6 + ((i * 5 + n0) % 4) * 0.3, lean = i % 6 === 4 ? 12 : 0; k.box(w, h, 3.8, gloss(BINDINGS[(i * 3 + n0) % BINDINGS.length], [x + w / 2, y, 0], { id: 0.35 + (i % 3) * 0.08, rot: [0, 0, -lean] })); k.box(w + 0.04, 0.2, 3.84, metal(GOLD, [x + w / 2, y + h * 0.75, 0], { id: 0.6, rot: [0, 0, -lean] })); x += w + 0.1 + (lean ? 0.5 : 0); } }
      for (const s of [-1, 1]) k.sign({ at: [0, 5.35, s * 2.8], rot: s > 0 ? 0 : 180, size: [12, 0.9], text: 'RETURNS (EVENTUALLY)', fg: CREAM, font: 'serif' });
    });
  });
  notice(k, [26.5, 5.2, -13.6], -78, 'QUEUE HERE,\nQUIETLY', [6.4, 3.4], { post: 3, back: 'NEXT WINDOW\nPLEASE' });
  for (const [x, pose, coat] of [[21, 'sleep', 4], [16.4, 'sit', 1], [12, 'loaf', 7], [7.4, 'wave', 9]] as const) k.spectator([x, 0, -13.4], 90 + (x % 3) * 6 - 6, { pose, coat });
  // whatever falls off a shelf stays where it fell, until somebody comes running
  if (!litter) return;
  const L: [string, number, number, number][] = [['book', 74, 0, 65.2], ['book', 66, 0, 65], ['pencils', 58, 0, 65.3], ['book', 50, 0, 65], ['scroll', 42, 0, 65.4], ['mug', 30, 0, 43.2], ['book', 12, 0, 43], ['candle', -4, 0, 43.2], ['book', -12, 0, 43], ['book', -20, 0, 43.2], ['figurine', 104, 0, -9.6], ['book', 112.4, 0, -2.4], ['mug', 118.4, 0, 6], ['scroll', 58, 0, -8], ['book', 34, 0, -8], ['goblet', -4, 0, -8.2]];
  // and along the insides of two bends, where everybody cuts the corner: [centre x, z, radius, angle]
  for (const [i, [cx, cz, r, a]] of ([[82, 36, 31.4, 166], [82, 36, 31.2, 100], [82, 36, 31.4, 84], [82, 36, 31.2, 40], [-88, -28, 22.6, 222], [-88, -28, 22.4, 262], [-88, -28, 22.6, 300]] as const).entries()) L.push([['mug', 'book', 'vase', 'scroll', 'candle', 'figurine', 'book'][i], cx + Math.sin(a * RAD) * r, 0, cz + Math.cos(a * RAD) * r]);
  for (const [kind, x, y, z] of L) knock(k, kind as Parameters<typeof knock>[1], [x, y, z], { scale: 1.35 });
}
