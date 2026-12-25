// Nine-Volt Alley: the taxi. Under the paint it is the ramp that alley_street.ts has always had; everything here is only to be looked at.
// It is built lying along x (front at +8.2, back at -8), because that is how one draws a car.
import type { TrackKit } from '../kit.ts';
import { CREAM, INK } from './alley_signs.ts';

/** What cats really run on: rises gently from behind. The bodywork stays within a whisker of it. */
export const RAMP: [number, number][] = [[-8, 0.7], [8, 0.7], [8.2, 2.2], [7.6, 3], [4.6, 3.3], [2.9, 5.2], [-2.6, 5.2], [-8, 1.5]];
const PLATES = ['MEW 9', 'NAP 22', '9 LVS 3', 'PURR 1', 'HISS 5'], STICKERS = ['MY OTHER CAR IS A BOX', 'KITTENS ON BOARD', 'HOW AM I DRIVING? HISS TWICE', 'I BRAKE FOR NAPS', 'NO DOGS IN THE BACK. OR FRONT.'];
const SLOPE = (Math.atan2(3.7, 5.4) * 180) / Math.PI, FLAT: [number, number, number] = [-90, -90, 0];
const rounded = (w: number, h: number, r: number, lean = 0): [number, number][] => [[1, -1, 270], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].flatMap(([x, y, a]) => [0, 45, 90].map((b): [number, number] => { const t = ((a + b) * Math.PI) / 180, py = y * (h / 2 - r) + Math.sin(t) * r; return [x * (w / 2 - r) * (1 - (lean * (py + h / 2)) / h) + Math.cos(t) * r, py]; }));

export function cab(k: TrackKit, i: number): void {
  k.extrude(RAMP, 6.3, { mat: 'taxi', only: 'collision' });
  k.deco(() => {
    const arch = (x: number): [number, number][] => [180, 150, 120, 90, 60, 30, 0].map((a) => [x + Math.cos((a * Math.PI) / 180) * 1.5, 1.02 + Math.sin((a * Math.PI) / 180) * 1.4]);
    const id = 0.42 + i * 0.05;
    k.extrude([[-7.8, 0.8], [-6.35, 0.8], ...arch(-4.8), [-3.25, 0.8], [3.45, 0.8], ...arch(5), [6.55, 0.8], [7.9, 0.8], [8.2, 1.3], [8.2, 2.25], [7.95, 2.75], [7.5, 3.02], [4.5, 3.33], [-5.35, 3.32], [-7.95, 1.56], [-8.05, 1.2]], 6.3, { mat: 'taxi', id });
    k.extrude([[4.55, 3.3], [3.1, 4.95], [2.7, 5.17], [-2.4, 5.2], [-2.75, 5.12], [-5.4, 3.28]], 5.8, { mat: 'taxi', id });
    // glass, with a post between front and back
    k.extrude([[3.75, 3.52], [2.72, 4.72], [0.6, 4.78], [0.6, 3.52]], 5.92, { mat: 'glassLit' }); k.extrude([[0.15, 3.52], [0.15, 4.78], [-2.2, 4.78], [-4.25, 3.52]], 5.92, { mat: 'glassLit' });
    k.group({ at: [3.78, 4.18, 0], rot: [0, 0, -48.7] }, () => { k.extrude(rounded(5.1, 1.75, 0.3, 0.06), 0.12, { mat: 'glassLit', rot: [-90, 90, 0] }); });
    // doors, sills, wheels, mirrors
    k.box(6.3, 0.62, 6.42, { mat: 'taxiCheck', at: [0.1, 2.3, 0] }); for (const x of [0.38, 3.3, -3.1]) k.box(0.07, 2.3, 6.36, { mat: 'dark', at: [x, 0.95, 0] }); for (const x of [-0.5, 2.3]) k.box(0.8, 0.14, 6.6, { mat: 'steelTrain', at: [x, 3.02, 0] }); for (const q of [-1, 1]) k.box(6.4, 0.16, 0.2, { mat: 'taxiLamp', at: [0.1, 0.72, q * 3.12] });
    for (const x of [-4.8, 5]) for (const q of [-1, 1]) { k.cyl(1.12, 0.9, { mat: 'dark', at: [x, 1.12, q * 2.35], rot: [90 * q, 0, 0], sides: 16 }); k.cyl(0.62, 0.12, { mat: 'steelTrain', at: [x, 1.12, q * 3.22], rot: [90 * q, 0, 0], sides: 12 }); k.ball(0.26, { mat: 'taxi', at: [x, 1.12, q * 3.34], scale: [1, 1, 0.5], seg: 8 }); }
    for (const q of [-1, 1]) { k.box(0.5, 0.55, 0.7, { mat: 'taxi', at: [3.5, 3.5, q * 3.35] }); k.box(0.06, 0.36, 0.5, { mat: 'steelTrain', at: [3.22, 3.6, q * 3.38] }); }
    // the face: whiskers, a nose, and eyes that have seen the end of the street
    k.box(0.5, 0.55, 6.7, { mat: 'steelTrain', at: [8.15, 0.8, 0] }); k.box(0.2, 0.95, 2.9, { mat: 'dark', at: [8.18, 1.45, 0] }); for (const z of [-1.1, -0.55, 0, 0.55, 1.1]) k.box(0.26, 0.95, 0.12, { mat: 'steelTrain', at: [8.2, 1.45, z] }); k.ball(0.42, { mat: 'coral', at: [8.3, 2.5, 0], scale: [0.7, 0.75, 1.2], seg: 10 });
    for (const q of [-1, 1]) { k.ball(0.72, { mat: 'steelTrain', at: [7.95, 2.28, q * 2.3], scale: [0.62, 1, 1], seg: 8 }); k.ball(0.6, { mat: 'white', at: [8.14, 2.28, q * 2.3], scale: [0.62, 1, 1], seg: 8 }); k.ball(0.3, { mat: 'dark', at: [8.4, 2.28, q * 2.3], scale: [0.5, 1.5, 0.5], seg: 8 }); for (const y of [0.2, 0, -0.2]) k.tube([[8.25, 1.95 + y * 0.5, q * 1.55], [8.5, 1.95 + y * 1.6, q * 3.1], [8.2, 1.85 + y * 2.4, q * 4.1]], 0.045, { mat: 'steelTrain', sides: 3, step: 1.4 }); }
    // the end everybody gets to see: a window with company in it, lights like paws, and an opinion
    k.box(0.5, 0.6, 6.7, { mat: 'steelTrain', at: [-8.05, 0.82, 0] });
    k.group({ at: [-8, 1.5, 0], rot: [0, 0, SLOPE] }, () => {
      k.extrude(rounded(5.3, 3.3, 0.55, 0.05), 0.1, { mat: 'steelTrain', at: [4.4, 0.03, 0], rot: FLAT }); k.extrude(rounded(4.95, 2.95, 0.42, 0.05), 0.2, { mat: 'taxiRear', at: [4.4, 0.03, 0], rot: FLAT, uvAt: [i * 10, 0] });
      for (const q of [-1, 1]) { k.ball(1, { mat: 'lamp', tint: '#ff2f55', at: [0.62, 0, q * 2.42], scale: [0.4, 0.2, 0.52], seg: 8 }); for (const [a, b] of [[1.1, -0.55], [1.36, -0.19], [1.36, 0.19], [1.1, 0.55]]) k.ball(1, { mat: 'lamp', tint: '#ff2f55', at: [a, 0, q * 2.42 + b], scale: [0.21, 0.16, 0.15], seg: 6 }); }
      k.box(0.12, 0.12, 6.32, { mat: 'steelTrain', at: [2.55, -0.02, 0] });
    });
    // its tail
    k.tube([[-8.1, 1.3, 2.5], [-9.1, 1.25, 2.8], [-9.9, 2.1, 3], [-9.7, 3.3, 2.9], [-10.2, 4.2, 2.8]], (t) => 0.15 + 0.03 * t, { mat: 'taxi', sides: 7, step: 0.5 }); k.ball(0.26, { mat: 'china', at: [-10.24, 4.3, 2.8], seg: 8 });
  });
  k.group({ at: [-8, 1.5, 0], rot: [0, 0, SLOPE] }, () => { k.sign({ at: [0.72, 0.06, 0], rot: FLAT, size: [2.5, 0.82], text: PLATES[i], font: 'pixel', fg: INK, bg: CREAM, border: INK }); k.sign({ at: [1.82, 0.06, 0], rot: FLAT, size: [5, 0.82], text: STICKERS[i], font: 'hand', fg: CREAM, bg: '#7a2a5a' }); });
  for (const [x, z, a] of [[-1.6, 1.9, 8], [-0.4, 1.2, -12], [0.9, 2, 5], [2.1, 1.4, -8]]) k.sign({ at: [x, 5.23, z], rot: [-90, -90 + a, 0], size: [0.95, 0.95], icon: 'paw', fg: '#b86a1a' }); // somebody has been up here before you
}

export function cabMats(k: TrackKit): void {
  // the rear window: the driver, whoever pays him, and a dog who agrees with everything. A new party every ten units of x
  k.mat('taxiRear', { color: '#ffc66e', scale: 1, glsl: `
    float who = floor(uv.x/10. + .5), bob = sin(time*3.1 + who*2.)*.035, d = 9.; vec2 p = vec2(uv.x - who*10., uv.y);
    d = min(d, length(max(abs(vec2(abs(p.x) - 1.2, p.y + 1.35)) - vec2(.38, .42), 0.)) - .16);
    vec2 a = p - vec2(-1.2, -.28 + bob); d = min(d, length(a*vec2(.95, 1.1)) - .5); d = min(d, max(abs(abs(a.x) - .3) - .2*(1. - (a.y - .34)/.44), .3 - a.y)*.8); d = min(d, max(abs(a.x) - .5, abs(a.y - .4) - .07));
    vec2 b = p - vec2(1.15, -.12 - bob);
    if (mod(who, 2.) < .5) { d = min(d, length(b*vec2(1., .88)) - .58); d = min(d, length(b - vec2(0., .74)) - .25); d = min(d, length((b + vec2(0., 1.35))*vec2(.72, 1.)) - .72); }
    else for (int j = 0; j < 3; j++) { vec2 c = b - vec2(float(j)*.62 - .62, -.42 + abs(sin(time*2.6 + float(j)*2.1 + who))*.3); d = min(d, length(c) - .29); d = min(d, max(abs(abs(c.x) - .17) - .11*(1. - (c.y - .2)/.26), .16 - c.y)*.8); }
    vec2 g = p - vec2(.02, -1.32); d = min(d, length(g*vec2(.7, 1.)) - .24); g -= vec2(.05*sin(time*6. + who), .42 + .05*abs(sin(time*6. + who))); d = min(d, length(g) - .23); d = min(d, length((vec2(abs(g.x), g.y) - vec2(.25, -.06))*vec2(1.6, .9)) - .15);
    vec3 c = mix(vec3(1., .74, .38), vec3(1., .5, .3), smoothstep(1.4, -1.6, p.y)); c = mix(vec3(.13, .05, .17), c, smoothstep(-.02, .03, d)); albedo = c*.6; emissive = c*.62;` });
}
