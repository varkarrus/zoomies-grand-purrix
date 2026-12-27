// Around PURRSPECTIVE: a sea of clouds, far towers that disagree about which way is up, a very large cat on the roof of the world, and the moon.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arcade, dome, house, steps, tower, tree } from './purrspective_house.ts';
import { CLEAR, gl, SKY } from './purrspective_look.ts';
import { leaf, tag, totem } from './purrspective_parts.ts';
import type { House } from './purrspective_house.ts';
import type { Edge, Pastel } from './purrspective_parts.ts';
import { RAD } from './purrspective_path.ts';
import { paper } from './purrspective_plan.ts';
import { wonders } from './purrspective_wonders.ts';

export function sky(k: TrackKit): void { clouds(k); farTowers(k); k.prop('hill', () => hill(k), { shadow: false }); k.place('hill', { at: [0, 0, 0], solid: false }); moon(k); wonders(k); }

/** Two sheets of cloud with soft round edges, and heaps that rise out of them. What is low on a heap has already become sky. */
function clouds(k: TrackKit): void {
  const behind = `vec3 v = normalize(wpos - cameraPosition), sky = v.y > 0. ? ${gl(SKY[1])} : mix(${gl(SKY[1])}, ${gl(SKY[2])}, smoothstep(0., -.35, v.y));`, white = 'vec3(1., .93, .87)', blush = 'vec3(.97, .74, .67)';
  k.mat('cloud', { color: '#fff3ec', shade: 'unlit', ink: 0, glsl: `${behind} float up = clamp(n.y, 0., 1.); albedo = mix(sky, mix(${blush}, ${white}, smoothstep(.2, .9, up + .25*dot(n, uSunDir))), smoothstep(.0, .42, up));` });
  k.mat('cloudSea', { color: '#fff3ec', shade: 'unlit', ink: 0, alpha: 0.98, glsl: `${behind} float L = floor(uv.x + .5); vec2 p = wpos.xz/mix(58., 40., L) + L*vec2(3.7, 1.3) + time*vec2(.005, .003)*(1. + L*.7), id = floor(p); float edge = 9.;
    for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 c = id + vec2(i, j); float h = hash21(c + L*7.), g = hash21(c*1.7 + 3.1 + L), r = (.24 + .52*g)*smoothstep(mix(.22, .40, L), mix(.5, .66, L), noise(c*.41 + L*5.3)); if(r > .03) edge = min(edge, length(p - c - .5 - (vec2(h, fract(h*57.3)) - .5)*.6) - r); }
    float w = fwidth(p.x) + fwidth(p.y); alpha = mix(smoothstep(0., .02 + w, -edge), .55, smoothstep(.5, 1.4, w))*mix(.96, .86, L); albedo = mix(sky, mix(${blush}, ${white}, .35 + .3*smoothstep(.06, .07 + w, -edge) + .35*smoothstep(.2, .21 + w, -edge)), .9);` });
  for (const [y, L, R] of [[-59, 0, 900], [-52, 1, 520]] as const) { const s = G.heightfield(-R, -R, R, R, R / 7, () => y); for (let i = 0; i < s.uv.length; i += 2) s.uv[i] = L; k.add(s, { mat: 'cloudSea', solid: false }); }
  k.deco(() => {
    for (let i = 0; i < 21; i++) { const a = k.rng.range(0, Math.PI * 2), d = 60 + 250 * Math.sqrt(k.rng.next()), x = -10 + Math.cos(a) * d, z = -40 + Math.sin(a) * d, big = 0.75 + d / 420; for (let j = 0; j < 4; j++) { const r = (j ? k.rng.range(9, 15) : k.rng.range(15, 21)) * big, b = a + 1.57 + (j - 1.5) * 0.35, e = j ? (j - 2 || 0.6) * 21 * big : 0; k.ball(r, { mat: 'cloud', at: [x + Math.cos(b) * e, -61, z + Math.sin(b) * e], squash: k.rng.range(0.5, 0.72), part: 0.5, seg: 14 }); } }
  });
}

/** Too far away to ever reach. Some stand, some hang, some grow out sideways, and people up there go for walks. */
export function farTowers(k: TrackKit): void {
  const tints: Pastel[] = ['lilac', 'peach', 'rose', 'skyb', 'sand', 'milk'];
  k.deco(() => {
    const list: [number, number, number, number, number][] = [[-250, 60, 9, 120, 0], [-232, 85, 5, 90, 0], [-265, -90, 12, 150, 0], [-240, -110, 6, 105, 0], [-150, -320, 11, 140, 0], [-60, -350, 8, 175, 0], [60, -340, 14, 130, 0], [82, -330, 6, 165, 0], [230, -220, 12, 160, 0], [262, -40, 9, 135, 0], [248, -22, 5, 170, 0], [240, 120, 13, 125, 0], [90, 330, 10, 185, 0], [-60, 310, 9, 160, 0], [-250, -230, 10, 190, 180], [200, -330, 9, 180, 180], [290, 60, 8, 150, 180]];
    list.forEach(([x, z, r, h, flip], i) => k.group({ at: [x, flip ? 175 : -70, z], rot: [flip, i * 40, 0] }, () => { tower(k, r, h, tints[i % 6], { trim: tints[(i + 2) % 6], cap: i % 3 === 1 ? 'point' : 'dome', windows: 5, far: true, gallery: i % 2 ? undefined : 0.68, spiral: i % 4 === 1 || i === 2 || i === 11 ? [h * 0.35, h * 0.66] : undefined }); if (flip) k.group({ rot: [180, 0, 0] }, () => { k.cyl(r * 1.16, r * 0.24, { mat: `${tints[(i + 2) % 6]}W`, sides: 28 }); dome(k, [0, r * 0.24, 0], r * 1.02, tints[(i + 2) % 6]); }); // what hangs has a roof at either end
      else k.cyl(r, 190, { mat: `${tints[i % 6]}W`, at: [0, -190, 0], sides: 20, open: true }); // and what stands goes on below the clouds, further than anybody has seen
      if (!flip) for (let j = 0; j < 5; j++) { const a = j * 1.257 + i, R = (r * 1.15 + 3) * (1 - (j % 3) * 0.16); k.ball(R, { mat: 'cloud', at: [Math.sin(a) * r * 1.15, 13.5, Math.cos(a) * r * 1.15], squash: 0.78, part: 0.5, seg: 22 }); }
    }));

    for (const [x, z, yaw, w, m, t] of [[-255, 0, 80, 70, 'peach', 'milk'], [150, -300, -30, 90, 'lilac', 'peach'], [250, 45, 95, 70, 'sand', 'rose']] as const) k.group({ at: [x, -70, z], rot: yaw }, () => { arcade(k, w, 90, 6, [-1, 0, 1].map((q) => ({ at: (q * w) / 3.2, w: w / 4.2, h: 74 })), { mat: `${m}W`, peaks: 3, trim: `${t}W` }); });
    // bridges with stairs from tower to tower, the wrong way up where it does not matter
    for (const [x0, y0, z0, x1, y1, z1, m] of [[-249, 18, 52, -233, 8, 80, 'rose'], [-262, 44, -80, -242, 26, -106, 'milk'], [62, 34, -330, 80, 52, -326, 'peach'], [260, 40, -34, 249, 62, -24, 'milk']] as const) { const L = Math.hypot(x1 - x0, z1 - z0); k.group({ at: [x0, y0, z0], rot: (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI }, () => steps(k, L, y1 - y0, 3.4, 9, `${m}W`, { hang: 6 })); }
    k.group({ at: [-170, 46, -250], rot: [0, 30, 90] }, () => { tower(k, 8, 80, 'peach', { trim: 'rose', windows: 4, far: true, gallery: 0.6 }); k.group({ at: [12, 20, 0] }, () => tree(k, 22, 'leafRose', { solid: false, kind: 'cat' })); }); // sideways, out of nowhere
    k.group({ at: [196, 58, -236], rot: [0, 150, -90] }, () => { tower(k, 7, 74, 'sand', { trim: 'lilac', windows: 4, far: true, gallery: 0.7 }); k.group({ at: [-11, 26, 0] }, () => house(k, 9, 8, 7, 'rose', { roof: 'gable', trim: 'milk', far: true })); });
  });
}

/** The other side of the ceiling is a hill with a town on it, as seen from the bridge. On its top sits the cat that is probably dreaming all this. */
export function hill(k: TrackKit): void {
  const terrace = (t0: number, t1: number, x0: number, x1: number, h: number, mat: Pastel) => leaf(k, paper, t0, t1, x0, x1, { mat, h, th: 3, plain: true });
  const out = (x: number, t: number, h: number, yaw: number, fn: () => void) => { const p = paper.on(x, t, h); k.group({ at: [p[0], p[1] - 1.6, p[2]], rot: yaw }, fn); }; // plumb, whatever the slope
  k.deco(() => {
    terrace(228, 344, -18, 54, -2, 'sand'); terrace(228, 318, -13, 48, -5, 'mint'); terrace(228, 288, -7, 42, -8, 'sand');
    const lots: [number, number, number, number, number, number, Pastel, House][] = [
      [-12, 332, -5, 7, 6, 8, 'rose', { roof: 'gable', trim: 'peach' }], [2, 334, -5, 6, 6, 6, 'skyb', { roof: 'dome', trim: 'rose' }], [30, 333, -5, 9, 6, 7, 'lilac', { roof: 'step' }], [46, 332, -5, 7, 6, 9, 'peach', { roof: 'dome', trim: 'mint' }],
      [-7, 306, -8, 7, 6, 9, 'lilac', { roof: 'dome', trim: 'rose' }], [17, 308, -8, 10, 6, 6, 'peach', { roof: 'gable', trim: 'rose' }], [41, 306, -8, 8, 6, 10, 'milk', { roof: 'gable', trim: 'lilac' }],
      [0, 278, -11, 8, 6, 8, 'peach', { roof: 'step' }], [35, 277, -11, 8, 6, 9, 'skyb', { roof: 'gable', trim: 'rose' }],
    ];
    for (const [x, t, h, w, d, tall, mat, o] of lots) out(x, t, h, 180, () => house(k, w, d, tall, mat, { door: true, far: true, ...o }));
    for (const [x, t, h, r, tall, mat, trim] of [[10, 331, -5, 1.6, 16, 'mint', 'rose'], [28, 307, -8, 2, 19, 'rose', 'milk'], [-5, 262, -11, 2.2, 20, 'lilac', 'peach'], [40, 258, -11, 1.8, 16, 'peach', 'rose']] as const) out(x, t, h, 0, () => tower(k, r, tall, mat, { trim, windows: 3, far: true }));
    for (const [x, t, h, tall, c] of [[-4, 339, -5, 7, 'leafMint'], [20, 338, -5, 8, 'leafRose'], [38, 339, -5, 6.5, 'leafGold'], [5, 311, -8, 8, 'leafSky'], [31, 313, -8, 7, 'leafRose'], [12, 283, -11, 8, 'leafMint'], [25, 281, -11, 9, 'leafRose']] as const) out(x, t, h, 0, () => tree(k, tall, c, { solid: false }));
    const cushion = (r: number, h: number, mat: Pastel) => { const E = (q: number): Edge => Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 12) * Math.PI; return [236 - r * Math.cos(a), 17 + q * r * Math.sin(a)]; }); leaf(k, paper, 236 - r, 236 + r, E(-1), E(1), { mat, h, th: 3, plain: true }); };
    cushion(18, -9, 'peach'); cushion(15, -12, 'milk'); const top = paper.on(17, 233, -14.4); k.group({ at: top, rot: 180 }, () => totem(k, 8.5, 'totem'));
  });
}

/** A pale day moon. On the last lap it opens, and it has been an eye all along. */
function moon(k: TrackKit): void {
  const c: V3 = [-218, 118, 335], R = 88, at = `vec3(${c.map((x) => x.toFixed(1)).join(', ')})`;
  const disc = 'float lit = .5 + .5*dot(n, normalize(vec3(-.5, .62, -.6))); albedo = mix(vec3(.98, .79, .74), vec3(1., .955, .90), smoothstep(.25, .8, lit));';
  // closed it is only a moon: a few craters, and a seam that nobody notices before it opens (uv = place on the disc)
  const crater = ([x, y, r]: number[]): string => `{ vec2 q = (uv - vec2(${x}, ${y}))/${r}; float d = length(q); albedo *= 1. - vec3(.05, .085, .07)*(1. - smoothstep(.94, 1., d))*(.55 + .45*smoothstep(-.5, .7, dot(q, vec2(-.6, .75)))); }`;
  k.mat('moonLid', { color: '#fff3e6', shade: 'unlit', ink: 0, double: true, glsl: `${disc} ${[[-0.36, 0.4, 0.2], [0.3, 0.54, 0.1], [0.44, -0.16, 0.18], [-0.14, -0.46, 0.13], [-0.6, -0.14, 0.09], [0.08, 0.17, 0.07], [0.18, -0.66, 0.08]].map(crater).join(' ')} if(abs(uv.y) < .008) albedo *= vec3(.95, .91, .93); ${CLEAR}` });
  k.mat('moonEye', { color: '#ffffff', shade: 'unlit', ink: 0, glsl: `vec3 f0 = normalize(cameraPosition - ${at}), r = normalize(vec3(f0.z, 0., -f0.x)), u = cross(f0, r); vec2 p = vec2(dot(n, r), dot(n, u)); float a = atan(p.y, p.x), q = length(p);
    vec3 iris = mix(vec3(1., .78, .22), vec3(.98, .42, .24), smoothstep(.12, .62, q)); iris *= .9 + .12*sin(a*46. + 3.*sin(a*9.)); float wide = .085 + .03*sin(time*.7), slit = abs(p.x)/(wide*sqrt(max(0., 1. - p.y*p.y/.36)) + .002);
    albedo = mix(vec3(1., .97, .93)*(1. - .35*smoothstep(.6, 1., q)), iris, 1. - smoothstep(.63, .645, q)); albedo = mix(albedo, vec3(.10, .05, .16), (1. - smoothstep(.95, 1.05, slit))*step(q, .61)); albedo = mix(albedo, vec3(.10, .05, .16), smoothstep(.60, .635, q)*(1. - smoothstep(.65, .665, q)));
    albedo = mix(albedo, vec3(1.), 1. - smoothstep(.085, .1, length(p - vec2(-.24, .27)))); albedo = mix(albedo, vec3(1.), .8*(1. - smoothstep(.035, .045, length(p - vec2(.2, -.22))))); ${CLEAR}` });
  k.deco(() => k.ball(R, { mat: 'moonEye', at: c, seg: 64 }));
  const yaw = Math.atan2(-c[0], -c[2]) / RAD, half = (q: 1 | -1) => tag(G.sphere(R * 1.012, { part: 0.5, seg: 64 }), (x, y) => [x / R, (y / R) * q]);
  for (const q of [1, -1] as const) k.mover(q > 0 ? 'upper lid' : 'lower lid', {
    solid: false, motion: (t, p, r, ctx) => {
      p.set(...c); let open = 0; if (ctx.finalT >= 0) { const x = Math.min(1, ctx.finalT / 5); open = x * x * (3 - 2 * x); const b = (t % 11) - 8; if (x === 1 && b > 0 && b < 0.9) open *= 1 - Math.sin((b / 0.9) * Math.PI); } // it blinks, too
      const a = ((q > 0 ? -58 : 52) * open + (q > 0 ? 0 : 180)) * RAD * 0.5, y = (yaw * RAD) / 2; r.set(Math.sin(a) * Math.cos(y), Math.cos(a) * Math.sin(y), -Math.sin(a) * Math.sin(y), Math.cos(a) * Math.cos(y));
    }, build: () => k.add(half(q), { mat: 'moonLid' }),
  });
}
