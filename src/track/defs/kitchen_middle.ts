// Breakfast Dash: what stands in the middle of the two round bends. A round rug is an invitation to run straight across it, and with nothing in the way that saved three seconds a lap.
// Everything here is slick (oilcloth, seven coats of varnish) and higher than a cat can leap: 6.5 from the floor, and as much again from a seat. Whatever has an end ends at something else.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CORAL, CREAM, DEEP, INK, OAK, TEAL, TOMATO, TOP, WALNUT, WHITE, matte, shiny } from './kitchen_room.ts';
import { fan } from './kitchen_things.ts';

/** The breakfast buffet: a long table under an oilcloth that hangs down to the floor, from the end of the island to the food bowl. 30.4 x 5.8, as high as the island. Faces +z. */
export function buffet(k: TrackKit): void {
  const L = 30.4, D = 5.8, x = L / 2, z = D / 2; k.mat('oilcloth', { tex: 'gingham', color: '#ef8a72', color2: '#fffaf0', scale: 6, spec: 0.4, double: true, surf: { type: 'slick', foot: 'cloth' } });
  k.blocker(L, TOP, D, { at: [0, 0, 0] });
  k.deco(() => {
    const drop = (w: number, folds: number) => H.sheet(folds * 6, 3, (u, v): V3 => { const loose = (1 - v) ** 1.4; return [(u - 0.5) * (w + loose * 0.5), 0.12 + v * (TOP - 0.02), loose * (0.12 + 0.24 * Math.sin(u * folds * Math.PI * 2))]; }, w, TOP);
    for (const [w, f, at, rot] of [[L, 9, [0, 0, z], 0], [L, 9, [0, 0, -z], 180], [D, 2, [x, 0, 0], 90], [D, 2, [-x, 0, 0], -90]] as [number, number, V3, number][]) k.add(drop(w, f), { mat: 'oilcloth', at, rot });
    k.box(L + 0.1, 0.22, D + 0.1, { mat: 'oilcloth', at: [0, TOP - 0.1, 0] });
  });
  const y = TOP + 0.12;
  k.deco(() => { // pancakes, one storey each
    k.cyl(2.5, 0.2, shiny(BLUE, [-9.4, y, 0], { sides: 22 })); for (let i = 0; i < 8; i++) k.cyl(1.95 - ((i * 5) % 3) * 0.07, 0.52, matte(i % 2 ? '#e8b061' : '#d99544', [-9.4 + Math.sin(i * 2.3) * 0.14, y + 0.2 + i * 0.54, Math.cos(i * 1.7) * 0.14], { sides: 20 }));
    k.lathe([[1.5, 0], [1.42, 0.2], [0, 0.26]], shiny('#a8521f', [-9.4, y + 4.5, 0], { sides: 18 })); for (const [a, l] of [[20, 2.6], [95, 1.5], [150, 3.2], [235, 2], [300, 2.9]]) { const c = Math.sin((a * Math.PI) / 180), s = Math.cos((a * Math.PI) / 180); k.tube([[-9.4 + c * 1.3, y + 4.6, s * 1.3], [-9.4 + c * 2.02, y + 4.3, s * 2.02], [-9.4 + c * 2.06, y + 4.5 - l, s * 2.06]], (q) => 0.2 + 0.08 * q, shiny('#a8521f', undefined, { sides: 6 })); }
    k.box(1.1, 0.5, 0.9, matte(BUTTER, [-9.4, y + 4.72, 0], { round: 0.14, rot: 24 }));
  });
  H.teapot(k, [-4.4, y, 0.3], { style: 'cat', scale: 1.5, rot: 200 }); for (let i = 0; i < 4; i++) H.toast(k, [-0.9 + i * 0.95, y, 0.2], { standing: true, on: (['butter', 'jam', 'plain', 'fish'] as const)[i], scale: 1.7, rot: 84 });
  H.bowl(k, [5.6, y, 0], { fill: 'fruit', scale: 1.7 }); H.cerealBox(k, [9, y, -0.7], { scale: 1.5, rot: -14 }); H.milkCarton(k, [11.6, y, 0.2], { scale: 1.5, rot: 16 }); H.bread(k, [-13, y, 0], { kind: 'round', scale: 1.5, rot: 30 });
  fan(k, [13.7, y, 0.6], 20, 4, 'sit'); fan(k, [2.9, y, -1.6], 160, 9, 'loaf');
  k.sign({ at: [0, 5.3, z + 0.55], size: [21, 3.6], text: 'BREAKFAST BUFFET', fg: TOMATO, bg: CREAM, shape: 'round', font: 'display' }); k.sign({ at: [0, 2.5, z + 0.6], size: [13, 1.8], text: 'the queue goes all the way round', fg: INK, bg: BUTTER, shape: 'round', font: 'hand' });
  k.sign({ at: [0, 4.7, -z - 0.55], rot: 180, size: [17, 3.8], text: 'SECOND HELPINGS\nonce more round, please', fg: DEEP, bg: CREAM, shape: 'round', font: 'display' });
}

/** What the champion gets: a heap as high as the buffet, in the bowl at the end of it. The bowl alone is a ledge one can pull oneself up on, and then the shortest way round the bend led over it. */
export function helping(k: TrackKit): void {
  k.cyl(9.3, 12.4, { mat: 'block', only: 'collision', surf: 'slick', sides: 16 });
  const side: [number, number][] = [[8.1, 5.8], [8.5, 7], [8.3, 9], [7.2, 11], [5.2, 12.7], [2.6, 13.7], [0, 14]], at = (y: number): number => { for (let i = 1; i < side.length; i++) if (y <= side[i][1]) { const [r0, y0] = side[i - 1], [r1, y1] = side[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return 0; };
  k.deco(() => {
    k.lathe(side, matte('#a8683a', undefined, { sides: 22 }));
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, y = 6.4 + 7.3 * (i / 90) ** 1.15, r = at(y) - 0.12, lean = 90 - 80 * Math.max(0, (y - 9) / 5); k.group({ at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, (a * 180) / Math.PI, 0] }, () => k.cyl(0.72, 0.5, matte(['#d99a52', '#c97f3f', '#e8694f', '#e8b04f'][i % 4], undefined, { rot: [lean, 0, 0], sides: 3 + ((i * 5) % 4) }))); }
  });
  fan(k, [0, 13.9, 0], 40, 6, 'loaf');
}

/** What closes the egg boxes, seen from lane B; the origin and the turn are the grandstand's. A smooth face over the advertising, higher than its edge, and one more lid across either end of the rows, where one could climb in from the pews and from the rolled roads. */
export function lids(k: TrackKit): void {
  k.blocker(52, 15, 1.1, { at: [0, 0, -21.3] }); for (const s of [-1, 1]) k.blocker(1.2, 15, 11, { at: [s * 26.4, 0, -16] });
  for (const s of [-1, 1]) k.group({ at: [s * 26.5, 0, -15.8], rot: s * 90 }, () => { k.deco(() => k.box(10.6, 13, 0.9, shiny(BLUE, undefined, { round: 0.4 }))); k.sign({ at: [0, 10, 0.5], size: [9.4, 4.6], text: s > 0 ? 'FULLY\nBOOKED' : 'SOLD\nOUT', fg: CREAM, font: 'display' }); if (s > 0) k.sign({ at: [0, 6.2, 0.5], size: [9, 2.6], text: 'standing room:\nsee pews', fg: CREAM, font: 'hand' }); });
}

const SEAT = 4.4, BACK = 13, PEW = 16.9;
/** One pew, 16.9 long: a chest to sit on, facing +z, with a high back. The back is at z = 0. */
function pew(k: TrackKit, paint: Hex, dark: Hex, icon: 'heart' | 'fish' | 'moon' | 'paw'): void {
  const w = PEW / 2 - 0.12;
  k.deco(() => {
    k.extrude([[-w, 0], [w, 0], [w, BACK - 1.6], [w - 0.5, BACK - 0.4], [w - 2.4, BACK - 1.5], [w - 5, BACK - 0.5], [0, BACK], [-w + 5, BACK - 0.5], [-w + 2.4, BACK - 1.5], [-w + 0.5, BACK - 0.4], [-w, BACK - 1.6]], 0.9, shiny(paint, [0, 0, -0.45])); // its corners are ears
    k.box(PEW - 0.3, SEAT - 0.5, 4.2, shiny(paint, [0, 0, 2.1])); k.box(PEW - 0.1, 0.5, 4.7, matte(OAK, [0, SEAT - 0.5, 2.3], { round: 0.16 })); k.box(PEW - 0.3, 0.5, 4.3, matte(WALNUT, [0, 0, 2.12]));
    for (const s of [-1, 0, 1]) { k.box(4.7, 2.5, 0.16, shiny(dark, [s * 5.3, 0.95, 4.2])); k.box(4.7, 5.2, 0.16, shiny(dark, [s * 5.3, SEAT + 1, 0.04])); k.box(4.7, 8.6, 0.16, shiny(dark, [s * 5.3, 1.6, -0.94])); }
    for (const s of [-1, 1]) { k.box(0.6, 3, 4.4, shiny(dark, [s * (w - 0.3), SEAT, 2.2], { round: 0.25 })); k.ball(0.55, shiny(BRASS, [s * (w - 0.3), SEAT + 3.2, 4.1], { seg: 10 })); }
  });
  k.sign({ at: [0, SEAT + 3.6, 0.24], size: [3.6, 3.6], icon, fg: BUTTER });
}

/** Four pews in a row, back to the start straight, from the scratching post in the middle of the last bend to the egg boxes: 67.6 long. The origin is in the middle of the back. */
export function pews(k: TrackKit): void {
  const n = 4, L = n * PEW; k.blocker(L, BACK, 0.96, { at: [0, 0, -0.45] }); k.blocker(L, SEAT, 4.6, { at: [0, 0, 2.3] });
  ([[TEAL, DEEP, 'fish'], [CORAL, TOMATO, 'heart'], [TEAL, DEEP, 'moon'], [CORAL, TOMATO, 'paw']] as const).forEach(([a, b, icon], i) => k.group({ at: [(i - (n - 1) / 2) * PEW, 0, 0] }, () => pew(k, a, b, icon)));
  const on = (x: number, c: Hex, t: H.Textile, rot: number): void => H.cushion(k, [x, SEAT, 2.6], { color: c, cloth: t, rot, size: 3.4 }); on(-29, BUTTER, 'dots', 10); on(-14, BLUE, 'knit', -12); on(4.4, CREAM, 'stripes', 6); on(20.6, BUTTER, 'tufted', -8);
  fan(k, [-23.4, SEAT, 2.4], 20, 8, 'sleep'); fan(k, [-4.6, SEAT, 2.6], -15, 1, 'sit'); fan(k, [9.6, SEAT, 2.4], 10, 5, 'loaf'); fan(k, [28.4, SEAT, 2.4], -25, 11, 'sleep');
  // what one reads on the way to the line
  for (const [i, text, fg, bg] of [[0, 'NO QUEUE JUMPING\n(we know who you are)', TOMATO, CREAM], [2, 'you came the long way.\nTHANK YOU', DEEP, WHITE]] as const) k.sign({ at: [(i - 1.5) * PEW, 6, -1.06], rot: 180, size: [14, 5.4], text, fg, bg, shape: 'round', font: 'hand' });
}
