// Leftovers, lane B: somebody has started to wrap things up. Ninety units of kitchen foil, unrolled along the island, with its edges curled up: whoever drifts too far out is rolled
// back in. Two parcels lie on it that nobody has labelled, and both are ramps.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BLUE, BUTTER, INK, TOMATO, WHITE, matte } from './kitchen_room.ts';
import { lying } from './kitchen_back_foam.ts';

const X0 = -70, X1 = 26, Z = -35, W = 8.2;
/** How far the edges are curled up at x: flat at both ends, so that they catch nobody from outside. */
const curl = (x: number): number => { const u = Math.max(0, Math.min(1, Math.min(x - X0 - 2, X1 - x - 2) / 14)); return u * u * (3 - 2 * u); };

/** A parcel in brown paper, 7 long and 1.5 high, a ramp from both ends. */
function parcel(k: TrackKit, x: number, z: number, yaw: number, text: string): void {
  k.group({ at: [x, 0.16, z], rot: yaw }, () => {
    k.extrude([[-4.6, 0], [4.6, 0], [1.5, 1.5], [-1.5, 1.5]], 5, { ...matte('#ffd9a0'), surf: 'ramp', rot: 90 });
    k.deco(() => { for (const s of [-1, 1]) k.extrude([[-1.5, 0], [1.5, 0], [0.9, 1.3], [0.2, 1.7], [-0.7, 1.2]], 0.24, { ...matte(TOMATO), at: [s * 2.7, 0.2, 0], rot: [0, 90, s * -24] }); k.box(3.2, 0.06, 2, matte(WHITE, [0, 1.5, 0])); });
    k.sign({ at: [0, 1.6, 0], rot: lying(0), size: [2.9, 1.7], text, fg: TOMATO, font: 'hand' });
  });
}

export function foil(k: TrackKit): void {
  k.mat('foil', { color: '#dfe5f2', spec: 1, scale: 1, double: true, foot: 'metal', glsl: 'vec2 q = uv*vec2(.55, .55); vec2 g = floor(q*1.5 + 1.4*vec2(noise(q + 3.), noise(q*2.3 + 11.))); float f = hash21(g); albedo *= .93 + .12*f; albedo = mix(albedo, vec3(1.), smoothstep(.88, .9, f)*.7); float c = abs(noise(q*1.1 + 7.) - .5); albedo *= mix(.84, 1., smoothstep(.0, .03 + fwidth(c), c));' });
  k.sweep([[X0, 0.16, Z], [-30, 0.16, Z], [X1, 0.16, Z]].map((p) => ({ p: p as V3 })), (f) => { const h = curl(f.pos.x), e = 2.6 * h, m = 0.9 * h; return [[-W - 0.5, e], [-W + 0.1, m], [-W + 1.3, 0.22 * h], [-W + 3, 0], [W - 3, 0], [W - 1.3, 0.22 * h], [W - 0.1, m], [W + 0.5, e]]; }, { mat: 'foil', step: 3, smooth: true });
  // the way to go, printed on the foil
  for (const x of [-60, -44, 4, 18]) k.sign({ at: [x, 0.24, Z], rot: lying(90, true), size: [6.6, 6.6], icon: 'chevrons', fg: '#ee9e2f' });
  parcel(k, -27, -32.4, 90, 'FISH?'); parcel(k, -8, -37.8, 90, 'NOT FISH');
  // the roll itself, in its box, beside the road
  k.group({ at: [38, 0, -53.4], rot: -28 }, () => {
    k.box(24, 4.6, 4.6, { ...matte(BLUE, undefined, { round: 0.2 }), surf: 'slick' }); k.deco(() => { k.box(24.1, 1, 4.7, matte(BUTTER, [0, 0.8, 0])); k.cyl(1.7, 25, { mat: 'foil', at: [-12.5, 2.4, 0], rot: [0, 0, -90], sides: 18 }); });
    for (const [r, z] of [[0, 2.36], [180, -2.36]]) k.sign({ at: [0, 3.1, z], rot: r, size: [16, 2.4], text: 'CATFOIL', fg: WHITE, font: 'display' }); k.sign({ at: [0, 1.3, 2.4], size: [14, 0.8], text: 'foils cats. (it does not)', fg: INK, font: 'hand' });
  });
  swan(k);
}

/** A swan. Every restaurant has one person who can do this. */
function swan(k: TrackKit): void {
  k.group({ at: [-52, 9, -21.4], rot: 200, scale: 0.8 }, () => k.deco(() => {
    k.ball(2.2, { mat: 'foil', at: [0, 1.4, 0], scale: [0.85, 0.65, 1.35], seg: 9 }); k.tube([[0, 2, 2.2], [0, 3.8, 3.4], [0, 5.6, 2.6], [0, 6.5, 1.8], [0, 6.6, 2.9]], (q) => 0.62 - 0.2 * q, { mat: 'foil', sides: 6, step: 0.9 }); k.cone(0.3, 1, matte('#ee9e2f', [0, 6.5, 3.1], { rot: [100, 0, 0], sides: 5 }));
    for (const s of [-1, 1]) k.extrude([[0, 0], [-3.4, 2.6], [-2.6, 1], [-3.6, 0.8], [-2, -0.4]], 0.24, { mat: 'foil', at: [s * 1.6, 1.4, 0.4], rot: [0, -90, s * -16] });
  }));
}
