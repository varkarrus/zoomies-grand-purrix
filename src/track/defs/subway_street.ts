// MIND THE CAT, part 6: above ground. Out of the grating, Tabby Road, the rail replacement bus, the front of the station and the stairs back down.
import type { Hex, V3 } from '../../core/types.ts';
import * as SP from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { HALL, STREET } from './subway_line.ts';
import { RX } from './subway_far.ts';
import { block, blockBut, BLUE, CREAM, NAVY, P, RED, roundel, YELLOW } from './subway_places.ts';

export const STAIRS = { z0: -90, z1: -52, w: 21 };
/** Ground of the whole city, with holes where the underground shows: the one over the fan ends at `pit`. */
export function city(k: TrackKit, o: { pit?: number; stairs?: boolean } = {}): void {
  const g = (x0: number, x1: number, z0: number, z1: number) => block(k, x0, x1, STREET - 2, STREET, z0, z1, { mat: 'pave', bottom: 'plasterSolid' }), a = RX - 10, b = RX + 10;
  g(-160, a, -330, STAIRS.z0); g(b, 180, -330, STAIRS.z0); g(a, b, -330, -292); g(a, b, o.pit ?? -266, STAIRS.z0); // up to the stairs
  g(-160, -10.8, STAIRS.z0, -51); g(10.8, 180, STAIRS.z0, -51); g(17.3, 180, -51, 130); g(-160, -69.8, -51, 130); g(-69.8, -17.3, -51, -15); g(-69.8, 17.3, 107.8, 130);
  if (o.stairs !== false) k.stairs({ at: [0, HALL, STAIRS.z1], rot: 180, w: STAIRS.w, rise: STREET - HALL, run: STAIRS.z1 - STAIRS.z0, mat: 'stairs', steps: 18 }); for (const x of [-11.2, 11.2]) blockBut(k, x - 0.7, x + 0.7, HALL - 2, STREET + 3, STAIRS.z0, -51, { mat: 'metro' }, { z1: -1.5 });
  block(k, -11, 11, HALL - 2, HALL, -53, -50, { mat: 'floor' });
  for (const s of [-1, 1]) { k.wall([s * 17.2, -106], [s * 11.2, STAIRS.z0 + 0.4], { mat: 'metro', y: STREET, h: 3, t: 1.4, surf: 'slick' }); k.deco(() => k.wall([s * 17.2, -106], [s * 11.2, STAIRS.z0 + 0.4], { ...P(BLUE), y: STREET + 3, h: 0.4, t: 1.9 })); } // a funnel: nobody runs past the stairs into the blind alley beside the station
}
const CX = RX - 3 - 23; // centre of the first corner
/** Centre line of the street: up from the grating, right into Tabby Road, left again, round the bus, down the stairs. */
export const streetPath = (): V3[] => {
  const o: V3[] = [[CX + 23, STREET, -238], [CX + 23, STREET, -225]]; for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); o.push([CX + 23 * Math.cos(a), STREET, -212 + 23 * Math.sin(a)]); } o.push([27, STREET, -189]);
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); o.push([15 - 25 * Math.sin(a), STREET, -164 - 25 * Math.cos(a)]); } o.push([-10, STREET, -148], [-10, STREET, -130], [-9.3, STREET, -114], [-7, STREET, -101], [-4, STREET, STAIRS.z0]); return o;
};
/** A block of old houses: walls that cannot be climbed, a plinth, a cornice and a roof with chimneys. Origin of nothing: corner to corner. */
function terrace(k: TrackKit, x0: number, x1: number, z0: number, z1: number, h: number, mat: string, tint: Hex, tiles: Hex): void {
  block(k, x0, x1, STREET, STREET + h, z0, z1, { mat, tint, surf: 'slick' }); const w = x1 - x0, d = z1 - z0, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, long = w > d;
  k.deco(() => {
    block(k, x0 - 0.8, x1 + 0.8, STREET + h, STREET + h + 1.6, z0 - 0.8, z1 + 0.8, P(CREAM)); block(k, x0 - 0.4, x1 + 0.4, STREET, STREET + 1.6, z0 - 0.4, z1 + 0.4, P(NAVY));
    k.prism(long ? d + 1.6 : w + 1.6, Math.min(12, (long ? d : w) * 0.32), long ? w + 1.6 : d + 1.6, { mat: 'slates', tint: tiles, at: [xc, STREET + h + 1.6, zc], rot: long ? 90 : 0 });
    const n = Math.max(1, Math.round((long ? w : d) / 60)); for (let i = 0; i < n; i++) { const f = ((i + 0.5) / n - 0.5) * (long ? w : d) * 0.74; SP.chimneyPots(k, [long ? xc + f : xc, STREET + h + 4, long ? zc : zc + f], { scale: 0.55, rot: long ? 0 : 90, solid: false, seed: i }); }
  });
}
/** `corner`: with the houses between Tabby Road and the station. */
export function street(k: TrackKit, corner = true): void {
  // the houses along the way ...
  terrace(k, -46, 46, -330, -207, 46, 'facade', '#ffd9b8', '#c7694a'); terrace(k, 79, 124, -330, -240, 58, 'facade2', '#e8d6ff', '#5f6fa8'); terrace(k, 79, 124, -238, -176, 44, 'facade', '#cfe6ff', '#c7694a'); if (corner) terrace(k, 17, 78, -160, -92, 34, 'facade2', '#ffe9c4', '#5f6fa8');
  terrace(k, -70, -17, -184, -92, 50, 'facade', '#ffc9b8', '#7a5a8a'); terrace(k, -120, -74, -330, -92, 40, 'facade2', '#d9ecd0', '#c7694a'); terrace(k, 79, 124, -170, -60, 48, 'facade', '#f6d9e6', '#5f6fa8');
  // ... and round the station, so that nobody sees the end of the world through the glass roof
  terrace(k, 66, 110, -56, 40, 38, 'facade2', '#ffe0c0', '#c7694a'); terrace(k, 62, 112, 44, 150, 44, 'facade', '#d6e6ff', '#7a5a8a'); terrace(k, -20, 60, 168, 206, 40, 'facade2', '#ffd0c0', '#5f6fa8'); terrace(k, -120, -24, 160, 200, 50, 'facade', '#fff0c8', '#c7694a'); terrace(k, -138, -96, 20, 150, 42, 'facade2', '#e4dcff', '#7a5a8a'); terrace(k, -134, -92, -84, 14, 46, 'facade', '#d9ecd0', '#c7694a');
  const y = STREET, xz = CX - 11; // the famous crossing, in ginger, with its flashing beacons, and four cats waiting for somebody with a camera
  k.deco(() => { for (let i = 0; i < 7; i++) k.box(1.9, 0.05, 14.2, { ...P(i % 2 ? '#fffaf0' : '#f08a3c'), at: [xz + 9.6 - i * 3.2, y + 0.07, -189] }); for (const [x, z] of [[xz + 13, -198.4], [xz - 13, -198.4], [xz + 11, -179.8], [xz - 12, -179.6]] as [number, number][]) { for (let j = 0; j < 5; j++) k.cyl(0.34, 1.9, { ...P(j % 2 ? '#2b2744' : '#fffaf0'), at: [x, y + j * 1.9, z], sides: 9 }); k.ball(1.05, { mat: 'beacon', at: [x, y + 10.3, z], seg: 14 }); } });
  for (let i = 0; i < 4; i++) k.spectator([xz + 6 - i * 3.6, y, -199.4], 0, { coat: [1, 4, 7, 2][i], pose: i === 2 ? 'wave' : 'sit' });
  const plate = (at: V3, rot: number) => { k.deco(() => k.box(20, 3.6, 0.3, { ...P('#fffaf0'), at, rot })); k.group({ at, rot }, () => { k.sign({ at: [0, 1.8, 0.2], size: [19, 3.1], text: 'TABBY ROAD  NW9', font: 'display', fg: NAVY }); }); };
  plate([51, y + 11.6, -160.5], 180); plate([-16.4, y + 11.4, -196.5], 90);
  for (const [at, rot, icon] of [[[62, y + 19, -160.6], 180, 'arrowR'], [[-16.2, y + 6, -188.5], 90, 'arrowL']] as [V3, number, 'arrowR' | 'arrowL'][]) k.group({ at, rot }, () => { k.deco(() => k.cyl(2.7, 0.24, { ...P(BLUE), rot: [90, 0, 0], sides: 26 })); k.sign({ at: [0, 0, 0.34], size: [3.6, 3.6], icon, fg: '#fff8e6' }); });
  // the newsstand by the grating
  k.group({ at: [75, y, -231], rot: -90 }, () => {
    k.box(9, 6.4, 5, { ...P('#2f9478'), at: [0, 0, 0] }); k.deco(() => { k.box(9.16, 0.5, 5.16, P(NAVY)); k.box(7.6, 2.6, 0.2, { mat: 'glow', tint: '#ffe9b0', at: [0, 3.2, 2.5] }); k.box(9.4, 0.4, 1.9, { mat: 'wood', at: [0, 2.8, 3.2] }); for (let i = 0; i < 6; i++) k.box(1.2, 1.7, 0.1, { mat: 'news', at: [-3.2 + i * 1.28, 0.9, 2.62], rot: [-6, 0, 0] }); k.box(9.8, 0.6, 5.8, { ...P(CREAM), at: [0, 6.4, 0] }); });
    SP.awning(k, [0, 5.6, 2.6], { scale: 0.5, w: 18, d: 6, colors: [RED, CREAM], solid: false }); k.sign({ at: [0, 7.8, 0.4], size: [9, 1.5], text: 'THE DAILY MEWS', font: 'serif', fg: '#fff8e6', bg: NAVY }); SP.newspapers(k, [6.2, 0, 2], { scale: 0.42, headline: 'CAT ON LINE' }); k.spectator([-1.9, 3.2, 3.2], -12, { pose: 'loaf' });
    // the side that everybody sees while coming down from the fan
    k.group({ at: [-4.5, 0.55, 0], rot: -90 }, () => { k.deco(() => { k.box(4.7, 5.5, 0.12, P(NAVY)); k.box(4.4, 5.2, 0.18, { ...P('#fffaf0'), at: [0, 0.15, 0] }); k.box(4.4, 1.05, 0.22, { ...P(RED), at: [0, 4.3, 0] }); }); k.sign({ at: [0, 4.82, 0.14], size: [4, 0.8], text: 'DAILY MEWS', font: 'serif', fg: '#fff8e6' }); k.sign({ at: [0, 2.2, 0.12], size: [4.1, 3.7], text: "MAN SITS\nIN CAT'S\nCHAIR", font: 'serif', fg: NAVY }); });
  });
  SP.postBox(k, [74.5, y, -205], { rot: -90, scale: 0.42 }); SP.phoneBooth(k, [50.6, y, -222], { rot: 60, scale: 0.42, color: RED }); SP.scooter(k, [24, y, -201.5], { rot: 80, scale: 0.42 }); SP.litterBin(k, [-13, y, -192.5], { scale: 0.42 });
  for (const [x, z, r] of [[72, -219, -90], [50.2, -209.5, 60], [26, -178.6, 180], [2, -200, 20], [16, -167, 180]] as [number, number, number][]) { SP.streetLamp(k, [x, y, z], { rot: r, scale: 0.42, style: 'old', color: NAVY, solid: false }); k.blocker(1.5, 15, 1.5, { at: [x, y, z], rot: 45, surf: 'slick' }); } // cats who climb the real post end up inside the lantern
}
/** RAIL REPLACEMENT BUS: taxi, bus, and out through the fanlight over the station entrance. */
export const BUS = { x: 3.5, z0: -134, z1: -101, h: 10, taxi: -142.2 };
export function bus(k: TrackKit): void {
  const { x, z0, z1, h } = BUS, y = STREET, zc = (z0 + z1) / 2, L = z1 - z0; k.blocker(9.4, h, L, { at: [x, y, zc], surf: { type: 'road', foot: 'metal' } }); k.box(7.6, 0.06, L - 1.6, { ...P('#fff3d8'), at: [x, y + h, zc] });
  k.sign({ at: [x, y + 9.05, z0 - 0.1], rot: 180, size: [8.4, 1.3], text: 'RAIL REPLACEMENT BUS', font: 'pixel', fg: '#ffcf4a', bg: '#2b2740' });
  const tz = BUS.taxi; k.box(6.6, 2.6, 15, { mat: 'gloss', tint: YELLOW, at: [x, y + 0.9, tz], round: 0.7, only: 'visual' }); k.box(6, 2.4, 9, { mat: 'gloss', tint: YELLOW, at: [x, y + 3.4, tz + 1.6], round: 0.7, only: 'visual' }); k.blocker(6.4, 5.8, 12, { at: [x, y, tz + 2.2], surf: { type: 'road', foot: 'metal' } }); k.wedge(7, 5.6, 17, { mat: 'boards', at: [x, y, tz - 12.2] }); k.road([{ p: [x + 0.3, y + 0.04, tz - 20.9], w: 6.2 }, { p: [x, y + 5.76, tz - 3.8], w: 3.4 }], { mat: 'boards', thick: 0.8, side: 'wood', straight: true, step: 4 }); // the taxi behind it, with a loading ramp, wide at the foot
  for (const s of [-1, 1]) k.blocker(0.6, 5.6, 12.4, { at: [x + s * 3.7, y, -140], rot: s * 7.1, surf: 'slick' }); // the bus is wider than the taxi: slide past its corners
  k.deco(() => { for (const s of [-1, 1]) for (const z of [-5, 5]) k.cyl(1.25, 0.6, { ...P('#2b2740'), at: [x + s * 3, y + 1.25, tz + z], rot: [0, 0, -s * 90], sides: 16 }); k.box(2.6, 0.9, 1, { mat: 'glow', tint: '#fff0b0', at: [x, y + 5.8, tz + 1.6] }); });
}
/** Front of the station, seen from the street: a wall with one tall arch. The panes of the fanlight are away being cleaned. */
export function stationFront(k: TrackKit): void {
  const arch: [number, number][] = [[-10.5, 40]]; for (let i = 0; i <= 16; i++) { const a = Math.PI - (i / 16) * Math.PI; arch.push([Math.cos(a) * 10.5, 60 + Math.sin(a) * 10.5]); } arch.push([10.5, 40]);
  k.extrude([[-21, 38], [21, 38], [21, 76], [-21, 76]], 1.6, { mat: 'metro', at: [0, 0, -51.8], holes: [arch], surf: 'slick' });
  k.deco(() => {
    block(k, -22, 22, 76, 77.6, -53.4, -50.4, P(BLUE)); block(k, -21.2, 21.2, 74, 75, -52.9, -52.5, P(YELLOW)); for (const x of [-20.2, 20.2]) block(k, x - 1.2, x + 1.2, 54, 76, -53.2, -52.4, P(CREAM));
    k.tube(arch.map(([x, y]): V3 => [x * 1.04, y, -52.8]), 0.7, { ...P(BLUE), sides: 8, step: 1.5 });
  });
  roundel(k, [0, 78, -53.8], 180, 5.4, 'PURRS CROSS');
}
