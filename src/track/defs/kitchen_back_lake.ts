// Leftovers, the milk: it has been on the floor since breakfast, and it has turned. The way over it is the steam of a kettle, on a cooker with wheels that somebody has borrowed
// for the evening: up the tea towel on its door, across the top, and off its back edge into the plume, which the draught pulls to the open window over the sink.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CREAM, INK, STEEL, TEAL, TOMATO, WHITE, lamp, matte, shiny, steel } from './kitchen_room.ts';
import { bulk, fan, steam } from './kitchen_things.ts';
import { carton, lake } from './kitchen_worktop.ts';

const POOLS: [number, number, number][] = [[36, 51, 19], [10, 52, 22], [-20, 50, 25], [-50, 47, 24], [-71, 49, 18], [-30, 66, 18], [-62, 67, 17], [2, 64, 18]];
/** What is left of breakfast. */
export function turnedMilk(k: TrackKit): void {
  for (const [x, z, r] of POOLS) k.cyl(r - 0.6, 0.3, { mat: 'milk', at: [x, 0, z], sides: 24, only: 'collision' });
  lake(k, POOLS, '#b9c98a'); carton(k, true);
  k.prop('k-loop', () => k.torus(1, 0.44, { mat: 'cereal', scale: [1, 0.85, 1], seg: 18, sides: 8, solid: false }));
  for (const [x, z, s, r] of [[24, 56, 3.4, 26], [-4, 40, 2.2, 0], [-34, 58, 3.6, 0], [-26, 36, 1.8, 34], [-56, 60, 2.4, 0], [38, 44, 2, 0], [-62, 40, 3, 18], [6, 66, 2, 0]]) k.place('k-loop', { at: [x, r ? 0.3 : -0.1, z], scale: s, rot: [r, x * 7, 0], tint: '#c9a57c', solid: false }); // they float no more
  for (const [x, z, yaw] of [[33, 28.6, 160], [-74, 27.6, 215]]) k.group({ at: [x, 0, z], rot: yaw }, () => { k.deco(() => { k.cyl(0.3, 5, { mat: 'woodFlat', sides: 7 }); k.box(7.6, 4.2, 0.3, matte(WHITE, [0, 4, 0.3], { round: 0.12, rot: [0, 0, -3] })); }); k.sign({ at: [0, 6.1, 0.5], rot: [0, 0, -3], size: [6.8, 3.6], text: 'NO SWIMMING\n(it has turned)', fg: TOMATO, font: 'display' }); });
  k.group({ at: [-14, 0.2, 63.5], rot: 160 }, () => { k.deco(() => { H.bowl(k, [0, 0, 0], { color: BLUE, fill: 'empty', scale: 2.4 }); k.cyl(0.1, 6, { mat: 'woodFlat', at: [1.6, 1, 0.4], rot: [30, 0, -14], sides: 5 }); }); fan(k, [0, 1.1, 0], 0, 9, 'sleep'); }); // still at sea
}

/** Where the cooker stands, and how high it is. */
export const COOKER: V3 = [17, 0, 21.4], HOBTOP = 11;
/** A cooker on castors, 13 x 11 x 13. Its front looks toward +x, at whoever comes out of the U-turn; the towel on its door is for climbing. */
export function cooker(k: TrackKit): void {
  k.group({ at: COOKER, rot: 90 }, () => {
    bulk(k, 13, HOBTOP, 13, [0, 0, 0]); k.box(9, HOBTOP - 0.2, 0.7, { mat: 'terry', at: [0, 0, 6.8], only: 'collision' });
    k.deco(() => {
      k.box(7.4, 8.8, 0.7, { mat: 'terry', at: [0, 1.9, 6.8] });
      for (const x of [-1, 1]) for (const z of [-1, 1]) { k.cyl(0.8, 0.7, matte(INK, [x * 5.4 - 0.35, 0.8, z * 5.2], { rot: [0, 0, -90], sides: 14 })); k.box(0.9, 0.9, 1, steel(STEEL, [x * 5.4, 0.9, z * 5.2])); }
      k.box(13, HOBTOP - 2, 12.4, shiny(TEAL, [0, 1.4, -0.2], { round: 0.5, grad: 0.1 })); k.box(13.6, 0.7, 13.4, shiny('#4a4a66', [0, HOBTOP - 0.7, 0], { round: 0.25 })); k.box(12, 6.6, 0.5, shiny(CREAM, [0, 1.9, 6.1], { round: 0.25 })); k.box(9.6, 4.2, 0.2, lamp('#ff9c3a', [0, 2.8, 6.35]));
      for (const x of [-5.2, -4, 4, 5.2]) k.cyl(0.42, 0.5, matte(x < 0 ? TOMATO : CREAM, [x, 9.5, 6.1], { rot: [90, 0, 0], sides: 10 })); k.cyl(0.28, 11, steel(BRASS, [5.5, 9, 7.2], { rot: [0, 0, 90], sides: 7 })); for (const s of [-1, 1]) k.box(0.4, 0.4, 1.2, steel(BRASS, [s * 5, 8.8, 6.7]));
      for (const y of [2.5, 3.2]) k.box(7.44, 0.36, 0.1, matte(TOMATO, [0, y, 7.14]));
      // on top: the kettle at the side, a clear run beside it
      for (const [x, z] of [[4.2, -2.6], [4.2, 3.2]]) k.torus(1.9, 0.16, lamp('#ff6a3a', [x, HOBTOP + 0.05, z], { seg: 20, sides: 4 })); H.kettle(k, [4.6, HOBTOP + 0.1, -2.6], { color: TOMATO, scale: 2.1, rot: 130 }); H.pot(k, [4.8, HOBTOP + 0.1, 3.4], { style: 'soup', color: BUTTER, scale: 1.5, rot: 40 });
    });
    for (let i = 0; i < 3; i++) k.sign({ at: [i % 2 ? 1.3 : -1.3, 4.3 + i * 2.1, 7.2], size: [1.9, 1.9], icon: 'paw', fg: TOMATO });
    k.sign({ at: [-1.4, HOBTOP + 0.05, 1.6], rot: lie(180), size: [5.4, 5], icon: 'arrowU', fg: BUTTER }); k.sign({ at: [-1.6, HOBTOP + 0.05, -4.2], rot: lie(180), size: [6, 2], text: 'PFFFT', fg: BUTTER, font: 'display' });
    k.group({ at: [-6.62, 6.4, 0], rot: -90 }, () => k.sign({ at: [0, 0, 0], size: [9, 3.6], text: 'ON LOAN\nfrom next door', fg: CREAM, font: 'hand' })); k.group({ at: [6.62, 6.4, 0], rot: 90 }, () => k.sign({ at: [0, 0, 0], size: [9, 3.6], text: 'NEXT DOOR:\nplease ask', fg: CREAM, font: 'hand' }));
  });
}
const lie = (yaw: number): V3 => [-90, 180 + yaw, 0];

/** The way of the steam, from the spout to the bath. */
export const PLUME: V3[] = [[6, 15, 21.6], [-14, 20, 23], [-38, 23, 28], [-63, 23, 37], [-87, 21.5, 50], [-106, 18, 66], [-117, 14, 85]];
export function plume(k: TrackKit): void {
  k.mat('plume', { color: '#ffe9dc', shade: 'unlit', alpha: 0.33, double: true, ink: 0, scale: 1, glsl: 'float x = uv.x/6.5, s = uv.y; float d = noise(vec2(x*2.2 + 3.*sin(s*.05), s*.085 - time*1.5)) + .5*noise(vec2(x*5., s*.2 - time*2.4)); float a = d*1.05 - .42 - .75*abs(x)*abs(x); alpha *= smoothstep(.12, .34, a)*smoothstep(0., 9., s)*smoothstep(158., 118., s);' });
  const F = k.curve(PLUME.map((p) => ({ p: [p[0], p[1] - 2.6, p[2]] as V3 })), { step: 3 }).frames;
  k.deco(() => { for (const [a, b] of [[1, 0.12], [0.5, 0.75], [0.5, -0.75]]) k.add(G.sweep(F, [[-6.5 * a, -6.5 * b], [0, 0], [6.5 * a, 6.5 * b]], { smooth: true }), { mat: 'plume' }); });
  // each stretch lifts and pushes along itself; above it there is only air, so nobody rises for ever
  for (let i = 0; i < PLUME.length - 1; i++) {
    const [a, b] = [PLUME[i], PLUME[i + 1]], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), last = i === PLUME.length - 2, top = (a[1] + b[1]) / 2;
    if (!last) k.zone('wind', [(a[0] + b[0]) / 2, top - 6, (a[2] + b[2]) / 2], [16, 13, L + 2], { rot: (Math.atan2(dx, dz) * 180) / Math.PI, dir: [(dx / L) * 5, 95, (dz / L) * 5], power: i === 0 ? 13 : 7 });
  }
  steam(k, [9.4, HOBTOP + 3, 17], 3, 7);
}
