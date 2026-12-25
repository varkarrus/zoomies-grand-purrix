// Nine-Volt Alley: the big screen at the end of the taxi street, on the corner over the DOGTOWN tunnel. The kitten on it has noticed the taxis. It is a very good screen.
import { Euler } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { clay } from './alley_clay.ts';
import { neon, P, W } from './alley_city.ts';
import { HOT, INK, SUN } from './alley_signs.ts';
import { TAXIS, TAXI_LANES, TAXI_V } from './alley_street.ts';

/** Where the screen hangs: on the wall u 20, facing down the street. Local x runs south, z out over the road. */
const AT = P(18.2, 13.4, -148.5), WIDE = 11, HIGH = 30, GAP = 268 / TAXIS;
const e = new Euler(), ease = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** The taxi that is about to vanish: how far along (0 = in the tunnel, 1 = the next one behind it) and in which lane. */
function prey(t: number): { c: number; lane: number } { const x = (t * TAXI_V + 20 - 234) / GAP, n = Math.ceil(x), i = ((-n % TAXIS) + TAXIS) % TAXIS; return { c: n - x, lane: TAXI_LANES[i % 2] }; }

export function screen(k: TrackKit): void {
  const fur = (s: ReturnType<typeof clay>, mat: string, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: number | V3 = 1) => k.add(s, { mat, at, rot, scale, solid: false });
  k.deco(() => k.group({ at: AT, rot: W }, () => {
    k.box(WIDE * 2, HIGH, 0.3, { mat: 'ledRoom', at: [0, 0, -1.4] });
    for (const q of [-1, 1]) k.box(1.1, HIGH + 1.8, 3, { mat: 'signBox', at: [q * (WIDE + 0.5), -0.9, -0.4] }); for (const y of [-1, HIGH]) k.box(WIDE * 2 + 2, 1.1, 3, { mat: 'signBox', at: [0, y, -0.4] });
    const x = WIDE + 0.55, y1 = HIGH + 0.6; neon(k, [[-x, -0.45, 1.2], [-x, y1, 1.2], [x, y1, 1.2], [x, -0.45, 1.2], [-x, -0.45, 1.2]], 'pink', 0.2);
    for (const q of [-7, 7]) k.box(0.7, 0.7, 3, { mat: 'iron', at: [q, HIGH + 1.2, -0.6], rot: [35, 0, 0] });
    // shoulders and chest, and the paw that lies on the edge
    fur(clay((f) => f.ellipsoid([0, 0.1, 0], [0.98, 1.05, 0.42]).ellipsoid([0, 0.75, 0.05], [0.62, 0.6, 0.4], { k: 0.4 }).ellipsoid([0.72, -0.35, 0.12], [0.42, 0.55, 0.4], { k: 0.3 }).ellipsoid([-0.72, -0.35, 0.12], [0.42, 0.55, 0.4], { k: 0.3 }), [-1.4, -1, -0.6], [1.4, 1.6, 0.7], 0.11), 'ledFur', [0, 7.6, -0.9], [0, 0, 0], [8, 8, 6]);
    paw(k, [5.9, 0.9, 1.2], [8, 0, 0]);
  }));
  const look = { yaw: 0, pitch: 0 };
  const aim = (t: number) => { const { c, lane } = prey(t), far = c * GAP, near = ease(1 - c * 1.6); look.yaw = Math.atan2(-(lane + 148.5), far + 14) * 0.9 + Math.sin(t * 0.7) * 0.05; look.pitch = 0.12 + 0.42 * near + Math.sin(t * 1.3) * 0.02; return near; };
  k.mover('screenCat', { solid: false, castShadow: false, motion: (t, p, q) => { aim(t); p.set(AT[0], AT[1] + 17.4 + Math.sin(t * 1.1) * 0.25, AT[2]).x += 3.4; q.setFromEuler(e.set(look.pitch, Math.PI / 2 + look.yaw, Math.sin(t * 0.6) * 0.09, 'YXZ')); }, build: () => head(k) });
  // blinks, now and then twice
  k.mover('screenBlink', { solid: false, castShadow: false, motion: (t, p, q) => { aim(t); const b = ((t % 4.7) + 4.7) % 4.7, shut = b < 0.13 || (b > 0.3 && b < 0.42); p.set(AT[0], shut ? AT[1] + 17.4 + Math.sin(t * 1.1) * 0.25 : -900, AT[2]).x += 3.4; q.setFromEuler(e.set(look.pitch, Math.PI / 2 + look.yaw, Math.sin(t * 0.6) * 0.09, 'YXZ')); }, build: () => { for (const x of [-3.15, 3.15]) k.ball(2.2, { mat: 'ledFur', at: [x, 0.35, 5.35], scale: [1.06, 1.12, 0.62], seg: 14 }); } });
  // the other paw lies in wait, and always comes down a moment too late
  k.mover('screenPaw', { solid: false, castShadow: false, motion: (t, p, q) => {
    const { c, lane } = prey(t), past = (1 - c) * (GAP / TAXI_V) /* seconds since the last one got away */, up = ease((0.34 - c) / 0.2), slam = ease((0.42 - past) / 0.34), wig = up * Math.sin(t * 19) * 0.05;
    p.set(AT[0] + 1.3, AT[1] + 0.6, AT[2] + 5.4 + (past < 1 ? 0 : 0)); const side = c < 0.5 ? lane + 148.5 : 0; q.setFromEuler(e.set(-1.0 * up + 1.28 * slam + 0.1, Math.PI / 2 + side * 0.03 * up, wig, 'YXZ'));
  }, build: () => paw(k, [0, 0, 0], [0, 0, 0]) });
  k.sign({ at: P(16.9, 46.4, -148.5), rot: W, size: [20, 3.4], text: 'NOW IN 9D', font: 'display', fg: SUN, bg: INK, border: HOT, glow: 1.2 });
  k.light(P(6, 24, -148.5), '#ffd9ec', { radius: 44, intensity: 0.9, flicker: 'neon' });
}

/** Forearm and paw, hanging forward over an edge from the elbow at the origin. */
function paw(k: TrackKit, at: V3, rot: V3): void {
  k.group({ at, rot }, () => {
    k.add(clay((f) => {
      f.cone([0, 0.05, -0.15], [0, 0.02, 0.42], 0.3, 0.27).ellipsoid([0, -0.02, 0.62], [0.36, 0.27, 0.36], { k: 0.16 });
      for (const [x, z] of [[0.12, 0.9], [0.27, 0.82]]) for (const q of [-1, 1]) f.ellipsoid([q * x, -0.03, z], [0.115, 0.16, 0.15], { k: 0.05 });
    }, [-0.6, -0.5, -0.6], [0.6, 0.5, 1.2], 0.062), { mat: 'ledFur', scale: 7.6, solid: false, uvAt: [0, -4] });
    for (const x of [-1.45, 0, 1.45]) k.tube([[x, 0.75, 7.5 - Math.abs(x) * 0.3], [x, 0.3, 8.15 - Math.abs(x) * 0.3], [x, -0.7, 8.1 - Math.abs(x) * 0.3]], 0.1, { mat: 'dark', sides: 5, step: 0.5, solid: false }); // toes
  });
}

function head(k: TrackKit): void {
  const s = 7.4;
  k.add(clay((f) => {
    f.ellipsoid([0, 0.05, 0], [1.05, 0.88, 0.84]); for (const q of [-1, 1]) f.ellipsoid([q * 0.56, -0.26, 0.3], [0.52, 0.42, 0.46], { k: 0.3 });
    for (const q of [-1, 1]) f.cone([q * 0.62, 0.6, -0.05], [q * 0.86, 1.28, -0.02], 0.36, 0.07, { k: 0.18 }).ellipsoid([q * 0.75, 0.92, 0.3], [0.17, 0.33, 0.2], { k: 0.06, sub: true, rot: [0, 0, q * -0.32] });
    for (const q of [-1, 1]) f.ellipsoid([q * 0.17, -0.34, 0.76], [0.24, 0.18, 0.2], { k: 0.1 }); f.ellipsoid([0, -0.54, 0.62], [0.2, 0.13, 0.18], { k: 0.1 }).ellipsoid([0, -0.16, 0.74], [0.2, 0.2, 0.18], { k: 0.2 });
  }, [-1.5, -1.1, -1.1], [1.5, 1.6, 1.2], 0.085), { mat: 'ledFur', scale: s, solid: false });
  for (const q of [-1, 1]) {
    k.ball(2.2, { mat: 'dark', at: [q * 3.15, 0.35, 4.9], scale: [1, 1.08, 0.6], seg: 20 }); k.ball(2.02, { mat: 'ledEye', at: [q * 3.15, 0.35, 5.1], scale: [1, 1.08, 0.6], seg: 20 }); k.ball(1.42, { mat: 'dark', at: [q * 3.02, 0.35, 5.62], scale: [0.86, 1.06, 0.6], seg: 16 }); k.ball(0.5, { mat: 'white', at: [q * 3.02 + 0.62, 1.15, 6.36], scale: [1, 1, 0.4], seg: 10 }); k.ball(0.24, { mat: 'white', at: [q * 3.02 - 0.5, -0.45, 6.4], scale: [1, 1, 0.4], seg: 8 });
    k.add(clay((f) => f.ellipsoid([0, 0, 0], [0.7, 1.35, 0.34]), [-1, -1.6, -0.6], [1, 1.6, 0.6], 0.32), { mat: 'ledPink', at: [q * 5.55, 6.9, 1.2], rot: [0, 0, q * -18], scale: [1.1, 1.2, 1], solid: false });
    for (const [y, a] of [[-1.6, 8], [-2.5, -2], [-3.3, -13]]) { const r = (a * Math.PI) / 180; k.tube([[q * 2.6, y, 6.2], [q * 6.4, y + Math.sin(r) * 4 + 0.3, 6.2], [q * 10.4, y + Math.sin(r) * 8 - 0.4, 4.8]], (t) => 0.13 * (1 - t * 0.7), { mat: 'white', sides: 5, step: 1.6, solid: false }); }
    k.tube([[0, -2, 7.35], [0, -2.75, 7.45], [q * 0.8, -3.35, 7.3], [q * 1.9, -2.9, 6.9]], 0.13, { mat: 'dark', sides: 5, step: 0.5, solid: false });
  }
  k.ball(0.72, { mat: 'ledPink', at: [0, -1.35, 6.95], scale: [1.15, 0.72, 0.7], seg: 12 });
}

export function screenMats(k: TrackKit): void {
  // calico: white with one black and one ginger patch, drawn in lines of light
  k.mat('ledFur', { color: '#fff4ea', scale: 1, glsl: `
    float w = noise(uv*3.1 + 4.)*.34 + noise(uv*7.)*.1; vec3 c = vec3(1., .93, .88);
    float black = smoothstep(.02, -.02, length((uv - vec2(.72, .62))*vec2(.95, .8)) - .52 - w*.45), ginger = smoothstep(.02, -.02, length((uv - vec2(-.8, .5))*vec2(.9, .72)) - .56 - w*.45);
    c = mix(c, vec3(1., .5, .16), ginger); c = mix(c, vec3(.2, .13, .24), black); float bars = step(.5, fract(uv.y*3.4 + w*.7 + abs(uv.x)*.9)); c *= 1. - .14*bars*max(black, ginger);
    float row = .5 + .5*sin(uv.y*190.); albedo = c*(.93 + .07*row); emissive = c*(.15 + .06*row); emissive += c*.3*smoothstep(.03, .0, abs(fract(uv.y*.11 - time*.16) - .5));` });
  k.mat('ledPink', { color: '#ff8fb0', emissive: 0.45 });
  k.mat('ledEye', { color: '#ffd23d', scale: 1, emissive: 0.85, spec: 1 });
  // the room it lives in: a lit box with a floor of tiles, in cheap perspective
  k.mat('ledRoom', { color: '#ff6fb8', scale: 1, glsl: `
    vec2 p = vec2(uv.x/11., uv.y/15. - 1.); float m = max(abs(p.x), abs(p.y)), deep = 1. - m; vec3 c = mix(vec3(.16, .9, .95), vec3(1., .3, .66), smoothstep(-1., 1., p.y + .4*sin(time*.4)));
    float side = step(abs(p.y), abs(p.x)), along = side > .5 ? p.y/max(m, .01) : p.x/max(m, .01); float g = max(smoothstep(.93, .97, abs(fract(along*4.) - .5)*2.), smoothstep(.88, .95, abs(fract(1.6/(m + .12)) - .5)*2.)); c *= m < .34 ? .75 : .38 + .3*m; c += g*step(.34, m)*vec3(.5, .35, .6)*.5;
    float row = .75 + .25*sin(uv.y*22.); albedo = c*.5*row; emissive = c*.8*row;` });
}
