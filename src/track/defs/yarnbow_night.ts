// One more constellation. It is large and far away, and it does not run.
import { CatmullRomCurve3, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { stand } from './yarnbow_shapes.ts';

type P2 = [number, number];
const soft = (p: P2[], closed = false): P2[] => { const c = new CatmullRomCurve3(p.map(([x, y]) => new Vector3(x, y, 0)), closed, 'centripetal'), n = Math.max(8, Math.round(c.getLength() / 1.6)); return c.getPoints(n).map((q): P2 => [q.x, q.y]); };

/** Everything on a sheet about 100 wide, x to the right and y up for whoever looks at it. */
const HEAD: P2 = [-24, -3];
const face = (x: number, y: number): P2 => [HEAD[0] + x * 0.97 - y * 0.24, HEAD[1] + y * 0.97 + x * 0.24]; // the head lies a little on one side
const LINES: P2[][] = [
  // back, from the neck over the hip to where the tail begins
  soft([face(9, 11), [-6, 18.5], [6, 23.5], [19, 23], [31, 17], [38.5, 7], [40, -4.5], [36, -14]]),
  // the hind leg under all that fur, and one paw stretched out
  soft([[14, 7], [24, 8.5], [31, 2], [31.5, -7], [26, -13.5]]), soft([[-2, 5], [-5, -3], [-10, -9.5], [-15.5, -13]]),
  // the plume, thick as a cushion: its upper edge, the tip that is curled up in front of the nose, the lower edge in tufts, and a few long hairs
  soft([[25, -13], [12, -16], [-4, -17], [-20, -18], [-31, -16.5], [-39, -11], [-43.5, -3], [-44, 6]]),
  soft([[-44, 6], [-50, 1], [-49, -5], [-54, -9.5], [-49.5, -14], [-52, -20], [-44, -22], [-42, -29], [-32, -28], [-26, -34], [-16, -30.5], [-7, -35.5], [2, -30.5], [12, -33.5], [20, -28], [30, -28.5], [35, -21.5], [41.5, -15.5], [40, -4.5]]),
  soft([[27, -19.5], [14, -23], [2, -24]]), soft([[-6, -22.5], [-18, -24.5], [-29, -22.5]]), soft([[-36, -19.5], [-43.5, -13], [-46, -5]]),
  // head: cheek tufts, ears
  soft([face(-7.5, 10.5), face(-11.5, 5), face(-13.5, -1), face(-18, -5.5), face(-12, -7), face(-8, -11), face(0, -12.5), face(8, -11), face(12, -7), face(18, -5.5), face(13.5, -1), face(11.5, 5), face(7.5, 10.5)]),
  [face(-11.5, 5), face(-12.5, 19), face(-3.5, 11.8)], [face(3.5, 11.8), face(12.5, 19), face(11.5, 5)], soft([face(-3.5, 11.8), face(0, 12.3), face(3.5, 11.8)]),
  // asleep
  soft([face(-8.4, 1.4), face(-5.6, -0.9), face(-2.8, 1.2)]), soft([face(2.8, 1.2), face(5.6, -0.9), face(8.4, 1.4)]), soft([face(-2.6, -6.2), face(-1.2, -7.4), face(0, -5.2), face(1.2, -7.4), face(2.6, -6.2)]),
  // small wings, folded back: the near one feather by feather, and the edge of the other behind it
  soft([[2, 18], [4.5, 27], [11, 34], [20, 38.5], [31, 41], [43, 40.5]]), soft([[43, 40.5], [37.5, 36.5], [30.5, 34.5]]), soft([[39.5, 34], [33, 30.5], [26.5, 29]]), soft([[34, 27.5], [28.5, 25], [22, 24.2]]), soft([[27.5, 22], [18, 18.5], [9, 17.5], [2, 18]]),
  soft([[43, 40.5], [38.6, 38.4], [39.5, 34]]), soft([[39.5, 34], [34, 31.4], [34, 27.5]]), soft([[34, 27.5], [29, 25.3], [27.5, 22]]), soft([[9, 33], [13, 42], [21, 48], [30, 50.5], [39.5, 50], [34.5, 45.5], [30, 41.5]]),
];
const RING: P2[] = Array.from({ length: 41 }, (_, i): P2 => { const a = (i / 40) * Math.PI * 2, x = 10.5 * Math.cos(a), y = 3.1 * Math.sin(a); return [-28.5 + x * 0.96 - y * 0.28, 22.5 + y * 0.96 + x * 0.28]; });
/** Place, size. The first two answer when somebody passes. */
const STARS: [number, number, number][] = [
  [...face(-12.5, 19), 1.6], [43, 40.5, 1.6], [6, 23.5, 0.9], [...face(12.5, 19), 1.2], [31, 17, 1], [40, -4.5, 1.25], [-44, 6, 1.5], [-54, -9.5, 0.8], [-42, -29, 0.85], [-26, -34, 0.75], [-7, -35.5, 0.9], [12, -33.5, 0.75], [30, -28.5, 0.85], [41.5, -15.5, 0.8], [11, 34, 0.9], [39.5, 50, 1.1], [21, 48, 0.75], [39.5, 34, 0.75], [34, 27.5, 0.7], [2, 18, 1],
  [...face(-18, -5.5), 0.7], [...face(18, -5.5), 0.7], [...face(0, -5.2), 0.75], [...face(-11.5, 5), 0.6], [...face(11.5, 5), 0.6], [26, -13.5, 0.7], [-15.5, -13, 0.65], [-4, -17, 0.55], [RING[0][0], RING[0][1], 0.85], [RING[14][0], RING[14][1], 0.6], [RING[27][0], RING[27][1], 0.7],
];

export function sleeper(k: TrackKit, at: V3, width: number, from: V3, passing: V3[]): void {
  const v = (p: V3): string => `vec3(${p.map((x) => x.toFixed(1)).join(',')})`, near = passing.map((p) => `smoothstep(26., 5., distance(cameraPosition, ${v(p)}))`);
  k.mat('starline', { color: '#ffffff', shade: 'glow', emissive: 0.55, alpha: 0.99, double: true, glsl: `float kind = floor(uv.x+.001), f = fract(uv.x+.0005), glow = 0.;
    if(kind < 1.5){ float d = abs(f-.5)*2.; float run = pow(.5+.5*sin(uv.y*.07 - time*.45), 10.); glow = smoothstep(.24,.05,d)*(.50+.35*run) + exp(-d*4.2)*(1.-d)*(.20+.12*run); albedo = kind < .5 ? mix(vec3(.80,.86,1.), vec3(1.,.96,.88), run) : vec3(1.,.84,.46); if(kind > .5) glow *= 1.35; }
    else { float id = floor(uv.y+.001); vec2 q = vec2(f, fract(uv.y+.0005))*2.-1.; float l = length(q), wake = id < .5 ? ${near[0]} : id < 1.5 ? ${near[1]} : 0., tw = .80+.20*sin(time*(1.1+.5*fract(id*.618)) + id*2.4) + wake*(1.1+.5*sin(time*9.)); vec2 r = q*mix(1., .62, wake);
      glow = smoothstep(.15,.05,l) + exp(-l*5.5)*(1.-l)*.55*tw + exp(-abs(r.x*r.y)*150.)*smoothstep(.85+.15*wake,0.,l)*.75*tw; albedo = mix(vec3(1.,.93,.80), vec3(1.), clamp(glow-.6,0.,1.)); }
    alpha = clamp(glow, 0., 1.);` });
  // the light between the stars: long fur, and a darker mask
  k.mat('stardown', { color: '#ffffff', shade: 'glow', emissive: 0.75, alpha: 0.99, double: true, glsl: `vec2 p = uv; float hair = fbm(p*vec2(.16,.10)+3.), fine = noise(vec2(p.x*.9+p.y*.35, p.y*.16-p.x*.05)); p += (vec2(noise(p*.22), noise(p*.22+9.))-.5)*5.;
    float body = 1.-length((p-vec2(13.,2.))/vec2(29.,23.)), head = 1.-length((p-vec2(${HEAD.join('.,')}.))/vec2(15.,14.)), tail = 0.; vec2 T[6]; T[0] = vec2(38.,-13.); T[1] = vec2(22.,-22.); T[2] = vec2(2.,-24.); T[3] = vec2(-20.,-23.); T[4] = vec2(-39.,-19.); T[5] = vec2(-46.,-3.);
    for(int i=0;i<5;i++){ vec2 a = p-T[i], b = T[i+1]-T[i]; float h = clamp(dot(a,b)/dot(b,b),0.,1.); tail = max(tail, 1.-length(a-b*h)/(i == 4 ? 7.5 : 10.5)); } float wing = max(1.-length((p-vec2(21.,30.))/vec2(20.,10.)), .7-length((p-vec2(26.,44.))/vec2(16.,8.)));
    float d = max(max(smoothstep(0.,.75,body)*.62, smoothstep(0.,.65,head)*.85), smoothstep(0.,.8,tail)*.95); vec2 m = p-vec2(${HEAD.join('.,')}.); float mask = smoothstep(9.,3.,length(vec2(abs(m.x-m.y*.24)-5.6, m.y-m.x*.24-.4)*vec2(1.,1.25)))*smoothstep(0.,.3,head);
    albedo = mix(vec3(.62,.55,1.), vec3(1.,.90,.78), clamp(d*1.1,0.,1.)); albedo = mix(albedo, vec3(.36,.22,.62), mask*.8); float w = smoothstep(0.,.7,wing); albedo = mix(albedo, vec3(.70,.90,1.), w*.7*(1.-d)); d = max(d*(1.-.35*mask), w*.55);
    float halo = abs(length((p-vec2(-28.5,22.5))*mat2(.96,.28,-.28,.96)*vec2(1.,3.1))-10.5); albedo = mix(albedo, vec3(1.,.80,.40), smoothstep(6.,1.,halo)*(1.-d)); d = max(d, exp(-halo*.55)*.30); vec2 e = abs(uv)/vec2(58.,52.); alpha = clamp(d*(.26+.62*hair+.16*fine), 0., 1.)*smoothstep(1.,.85,max(e.x,e.y));` });
  const z = new Vector3(from[0] - at[0], from[1] - at[1], from[2] - at[2]).normalize(), s = width / 100, lines = G.shape(), W = 1.25;
  const strip = (P: P2[], kind: number): void => { let len = 0; const n = P.length, q = P.map((p, i): [P2, P2, number] => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o: P2 = [(-(b[1] - a[1]) / l) * W, ((b[0] - a[0]) / l) * W]; if (i) len += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [[p[0] + o[0], p[1] + o[1]], [p[0] - o[0], p[1] - o[1]], len]; });
    for (const [a, b, l] of q) { G.vert(lines, a[0], a[1], 0, 0, 0, 1, kind + 0.001, l); G.vert(lines, b[0], b[1], 0, 0, 0, 1, kind + 0.999, l); } const o = lines.p.length / 3 - 2 * n; for (let i = 0; i < n - 1; i++) { const a = o + i * 2; lines.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } };
  for (const l of LINES) strip(l, 0); strip(RING, 1);
  STARS.forEach(([x, y, r], i) => { const h = r * 4.2; G.quad(lines, [x - h, y - h, 0.2], [x + h, y - h, 0.2], [x + h, y + h, 0.2], [x - h, y + h, 0.2], [2.001, i + 0.001, 2.999, i + 0.999]); });
  k.group({ at, rot: stand(new Vector3(0, 1, 0), z), scale: s }, () => { const d = G.shape(); G.quad(d, [-58, -52, -1], [58, -52, -1], [58, 52, -1], [-58, 52, -1], [-58, -52, 58, 52]); k.add(d, { mat: 'stardown', solid: false }); k.add(lines, { mat: 'starline', solid: false }); });
}
/** Its place: over the middle of the lap, low enough to be seen from the road. */
export const SLEEPER: V3 = [318, 262, 402];
