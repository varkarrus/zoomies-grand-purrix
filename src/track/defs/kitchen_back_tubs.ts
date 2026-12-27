// Leftovers, the leftovers: dinner for eleven, cooked for forty, in tubs. They stand wherever there is a gap in the furniture between one bit of road and a much later one, so that a lap is a lap.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BLUE, BUTTER, CORAL, CREAM, INK, SAGE, TEAL, TOMATO, WHITE, matte, shiny } from './kitchen_room.ts';

type P2 = [number, number];
const LIDS: Hex[] = [TOMATO, TEAL, BUTTER, BLUE, CORAL, SAGE], SAYS = ['GRAVY\n(probably)', 'SPROUTS\n(all of them)', 'FOR MONDAY', 'ALSO SPROUTS', 'DO NOT OPEN\n(2019)', 'FISH. NO CAT.'];
/** How far up nobody gets past them, whatever they leap off. */
const HIGH = 26;

/** A wall nobody can climb, from a to b. */
function shut(k: TrackKit, a: P2, b: P2, y = 0, d = 4.4): void {
  const dx = b[0] - a[0], dz = b[1] - a[1]; k.blocker(Math.hypot(dx, dz), HIGH - y, d, { at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: (-Math.atan2(dz, dx) * 180) / Math.PI });
}

/** A row of tubs from a to b, two or three high; `face` = the side the labels are on (1: to the left of the way from a to b, seen from above with x to the right and z up). */
function row(k: TrackKit, a: P2, b: P2, face: 1 | -1, seed: number): void {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / 7.6)), yaw = (-Math.atan2(dz, dx) * 180) / Math.PI; shut(k, a, b);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = a[0] + dx * u, z = a[1] + dz * u, high = (i * 5 + seed) % 3 ? 2 : 3;
    for (let j = 0; j < high; j++) k.place('k-tub', { at: [x, j * 2.7, z], rot: yaw + ((i * 7 + j * 5 + seed) % 5) - 2, scale: [L / n / 7.6, 1, 1], tint: LIDS[(i * 2 + j * 3 + seed) % LIDS.length], solid: false });
    if (i % 2 === seed % 2) k.group({ at: [x, 0, z], rot: yaw + (face > 0 ? 0 : 180) }, () => k.sign({ at: [0, 1.25, 2.5], size: [5, 1.8], text: SAYS[(i + seed) % SAYS.length], fg: INK, bg: WHITE, border: INK, font: 'hand' }));
  }
}

export function tubs(k: TrackKit): void {
  k.prop('k-tub', () => { k.box(7, 2.2, 4.2, shiny(CREAM, [0, 0, 0])); k.box(7.4, 0.5, 4.6, matte('#ffffff', [0, 2.2, 0])); });
  row(k, [-36, -47.4], [-80, -56], -1, 1); shut(k, [-80, -56], [-88, -56], 0, 1); // start straight | lane B
  row(k, [47.6, -49.4], [62, -46.4], 1, 0); row(k, [62, -46.4], [76.4, -38], 1, 3); // home corner | U-turn
  row(k, [5.4, -7.8], [36, -9.6], -1, 2); // lane B | lane A, between the island and the bowl
  row(k, [-86, -4.4], [-149, -4.4], -1, 4); shut(k, [-86, -4.4], [-83.6, -6], 0, 1); // hairpin | dirty plates
  row(k, [77, 41], [73, 66], 1, 5); shut(k, [73.6, 67.2], [40, 67.2], 0, 0.6); // milk | the road under the table, and the side of the ramp
  row(k, [80, -26], [95, -30], 1, 1); // whoever drops off the table goes round by the road below it
  shut(k, [49, -47.8], [27, -59.4], 4.4, 3); shut(k, [27, -59.4], [27, -46], 0, 1); shut(k, [27, -45.6], [-37, -45.6], 0, 1); // over the box of foil, and on over the egg boxes and the crates
}
