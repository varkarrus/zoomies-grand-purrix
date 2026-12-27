// 3:00 AM, the sink: a galaxy that goes round and down, the pipe underneath, and the cat flap home.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import * as H from '../props/home.ts';
import { N, runner } from './threeam_look.ts';
import { PIPE, ease, mix, pipePts, sinkAt, sinkPts, whirl } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);

export function mats(k: TrackKit): void {
  const c = sinkAt(), q = `vec2(wpos.x - (${c.x.toFixed(1)}), wpos.z - (${c.z.toFixed(1)}))`;
  k.mat('basin', { color: '#cfc4ff', spec: 1, surf: 'slick' });
  // stars and suds, going down
  k.mat('galaxy', { color: '#1a0a4a', shade: 'glow', emissive: 0.55, spec: 0.7, scale: 1, surf: 'water', double: true, glsl: `vec2 q = ${q}; float d = length(q), an = atan(q.y, q.x), sw = an + 5.2*log(d + 2.) + time*(.55 + 7./(d + 5.)); float arm = .5 + .5*cos(sw*2.), n = noise(vec2(cos(sw), sin(sw))*3.2 + d*.09), m = noise(vec2(cos(sw*1.), sin(sw*1.))*9. + d*.31); float a = smoothstep(.25, .95, arm*.62 + n*.5); vec3 col = mix(vec3(.030,.008,.10), vec3(.34,.05,.55), a); col = mix(col, vec3(.95,.18,.62), smoothstep(.72, 1.05, arm*.6 + m*.55)); col = mix(col, vec3(.35,1.,.86), smoothstep(.93, 1.12, arm*.55 + n*.3 + m*.35)); vec2 g = vec2(sw*7., d*1.1), id = floor(g); float st = smoothstep(.16, .04, length((fract(g) - .5)*vec2(.55*d/9., 1.)))*step(.84, hash21(id)); col += vec3(.9,.95,1.)*st*(.55 + .45*sin(time*5. + hash21(id)*40.)); col *= smoothstep(1.5, 9., d); albedo = col; emissive = col*.95;` });
  k.mat('nightwall', { color: '#1a0a4a', spec: 0.8, scale: 1, surf: 'slick', glsl: `vec2 q = ${q}; float d = length(q), an = atan(q.y, q.x), sw = an + 5.2*log(d + 2.) + time*.45; float n = noise(vec2(cos(sw), sin(sw))*4. + wpos.y*.22), arm = .5 + .5*cos(sw*3. + wpos.y*.12); vec3 col = mix(vec3(.05,.02,.20), vec3(.26,.05,.50), smoothstep(.3, .95, arm*.55 + n*.55)); vec2 g = vec2(sw*9., wpos.y*.8), id = floor(g); float st = smoothstep(.17, .03, length((fract(g) - .5)*vec2(.4*d/9., 1.)))*step(.80, hash21(id)); albedo = col; emissive += col*.35 + vec3(.8,.9,1.)*st*(.5 + .5*sin(time*4. + hash21(id)*40.));
    float al = uv.y - time*11., ci = floor(al/10.), h = hash21(vec2(ci, 3.)); vec2 p = vec2(fract(al/10.)*10. - 5., uv.x - 12. - (h - .5)*1.7 - .3*sin(time*1.7 + h*20.)); p.y += .16*sin(p.x*1.6 + time*8.)*smoothstep(1.6, -2.6, p.x); float sd = min(length(p*vec2(.5, 1.)) - .95, max(max(abs(p.y) + (p.x + 1.45)*.8, -p.x - 2.9), p.x + 1.45)), fe = fwidth(sd) + .02; vec3 fc = h < .4 ? vec3(.30,1.,.80) : h < .72 ? vec3(1.,.30,.62) : vec3(1.,.72,.20);
    float ring = smoothstep(.09 + fe, .09 - fe, abs(sd)), eye = smoothstep(fe, -fe, length(p - vec2(1.05, .22)) - .17), gill = smoothstep(.05 + fe, .05 - fe, abs(length(p - vec2(1.5, 0.)) - 1.05))*step(p.x, 1.2)*step(sd, 0.); float line = max(max(ring, eye), gill*.7); albedo = mix(albedo, fc, line); emissive += fc*(line*.75 + .14*step(sd, 0.));` }); // yesterday's fish, swimming along with whoever comes by
  // the road: a stream of something pink, with foam along both sides
  k.mat('stream', { color: '#ffffff', shade: 'glow', emissive: 0.2, scale: 1, spec: 0.8, glsl: 'float a = abs(uv.x), fw = fwidth(uv.y), near = smoothstep(.12, .03, fw), n = noise(vec2(uv.x*5. + 3., uv.y*1.4 - time*.9)), foam = smoothstep(.405, .43, a + (n - .5)*.08); vec3 c = mix(vec3(.20,.002,.17), vec3(.62,.010,.27), smoothstep(.25, .8, noise(vec2(uv.x*7., uv.y*.9 - time*1.1)))); float sk = noise(vec2(uv.x*24. + 5., uv.y*1.0 - time*2.1)); c = mix(c, vec3(.95,.07,.44), smoothstep(.60, .74, sk)*(.25 + .45*near)); float v = uv.y*2. - time*1.24 + a*1.5, ar = abs(fract(v) - .5), e = fw*2. + .01; float chev = smoothstep(.12 + e, .12 - e, ar)*smoothstep(.24, .23, a); c = mix(c, vec3(.92,.17,.50), chev*.70*(.35 + .65*near)); c = mix(c, vec3(.02,.36,.32), foam); float rimf = smoothstep(.016, .0, abs(a + (n - .5)*.08 - .412)); c = mix(c, vec3(.16,.88,.70), max(rimf*near, smoothstep(.478, .486, a))); float bub = noise(vec2(uv.x*26., uv.y*8. - time*3.)); c = mix(c, vec3(.22,.80,.68), foam*smoothstep(.62, .70, bub)*(.3 + .7*near)); albedo = c;' });
  k.mat('spout', { color: '#ffffff', shade: 'holo', alpha: 0.5, scale: 1, double: true, surf: 'water', glsl: 'float h = wpos.y, s = noise(vec2(uv.x*.32 - h*.16 + time*2.6, h*.05 + time*.8)), r = noise(vec2(uv.x*.7 - h*.3 + time*4., h*.12)); vec3 c = mix(vec3(.30,.08,.85), vec3(.30,1.,.86), smoothstep(.45, .8, s)); c = mix(c, vec3(1.,.4,.8), smoothstep(.62, .85, r)); albedo = c; alpha *= (.25 + 1.1*smoothstep(.4, .75, s))*smoothstep(26., 12., h)*smoothstep(-26., -12., h);' });
  k.mat('pipe', { color: '#5b46a8', color2: '#2a1a60', spec: 0.9, scale: 1, glsl: 'float r = fract(uv.y/6.); albedo *= .75 + .25*smoothstep(.0, .5, r); float l = smoothstep(.035, .02, abs(r - .5)); albedo = mix(albedo, vec3(.10,.9,.65), l*.8); emissive += vec3(.05,.9,.62)*l*.8;' });
}

/** A strip of the stream that carries you along. Cut in short pieces, because a current has one direction. */
function stream(k: TrackKit, R: Road, w: number, from: number, to: number, speed: number, lift = 0): void { const F = R.frames; for (let i = 0; i < F.length - 1; i += 6) { const A = F.slice(i, Math.min(F.length, i + 7)); if (A.length < 2 || A[0].s < from || A[A.length - 1].s > to) continue; const m = A[A.length >> 1].tan, s = G.shape(); for (const f of A) for (const u of [-1, 1]) G.vert(s, f.pos.x + f.right.x * u * w + f.up.x * lift, f.pos.y + f.right.y * u * w + f.up.y * lift, f.pos.z + f.right.z * u * w + f.up.z * lift, f.up.x, f.up.y, f.up.z, u / 2, f.s / (2 * w)); for (let j = 0; j < A.length - 1; j++) { const a = j * 2; s.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } k.add(s, { mat: 'stream', id: 0.31, surf: { type: 'road', foot: 'water', push: [m.x * speed, m.y * speed, m.z * speed] } }); } }

/** The chain of the plug: from the edge of the stream straight down the middle of the galaxy. */
let links: V3[] = []; export const chain = (): V3[] => links;
function plug(k: TrackKit, R: Road): void {
  const c = sinkAt(), deg = (f: Frame): number => { const a = Math.atan2(c.z - f.pos.z, f.pos.x - c.x) / RAD; return a < -20 ? a + 360 : a; }, near = (a: number): Frame => R.frames.reduce((b, f) => (f.s > 20 && Math.abs(deg(f) - a) < Math.abs(deg(b) - a) ? f : b)), beside = (a: number, x: number, y: number): V3 => { const f = near(a); return [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y]; };
  const p0 = beside(37, -5.4, 2.6), e = beside(264, 0, 1.1), polar = (a: number, r: number): V3 => { const k0 = (a - 37) / (264 - 37); return [c.x + Math.cos(a * RAD) * r, mix(p0[1], e[1], k0 ** 0.95), c.z - Math.sin(a * RAD) * r]; }, [m, m1] = pipePts(), into = (q: number, x: number, y: number): V3 => [mix(m.p[0], m1.p[0], q), y, mix(m.p[2], m1.p[2], q) + x]; // the last part leaves the plughole for the pipe and hangs into it
  links = [beside(3, -2.6, 1.05), beside(14, -2.7, 1.5), beside(26, -3.3, 2.1), p0, polar(51, 32.4), polar(68, 23.2), polar(87, 16.6), polar(112, 13.6), polar(140, 12.9), polar(170, 12.8), polar(198, 12.8), polar(222, 13.2), polar(240, 15), into(-0.28, -4.4, -9.2), into(-0.02, -3.2, -10.1), into(0.3, -2.9, -9.9)];
  k.rail(links, { mat: 'brass', r: 0.14, sides: 5 }); k.deco(() => { const top: V3[] = [[-206.5, 43.6, -68.6], [-205.2, 31, -73], [-201.8, 22.6, -80]], C = k.curve([...top, ...links].map((p) => ({ p })), { step: 0.5 }); k.tube([...top, links[0]], 0.14, { mat: 'brass', sides: 5, solid: false }); k.prop('bead', () => k.ball(0.42, { mat: 'brass', seg: 8, solid: false })); for (let s = 0; s < C.length; s += 1.25) { const f = C.at(s); k.place('bead', { at: [f.pos.x, f.pos.y, f.pos.z] }); } });
}

/** Whoever falls into the middle is not lost: the water carries them to the plughole, one and a half times round it, and spits them into the pipe. Never faster than the road. */
function drain(k: TrackKit, at: V3): void {
  const piece = (P: P2[], from: number, arc: number): void => { const a = (from + arc / 2) * RAD, s = Math.sin(a), c = Math.cos(a); k.lathe(P, { mat: 'galaxy', at, sides: 6, arc, rot: from, surf: { type: 'slick', foot: 'water', push: [c * 10 - s * 24, 0, -s * 10 - c * 24] } }); };
  for (let i = 0; i < 12; i++) piece([[4, -40], [6, -27], [10, -21], [17, -17.5], [28.5, -14.6]], i * 30, 30); for (let i = 0; i < 10; i++) piece([[28.5, -14.6], [40, 0.5], [53, 15]], 88 + i * 30.4, 30.4);
  for (let q = 0; q < 4; q++) { // a quarter of the whirl each, so that everybody goes on round in the direction in which they came
    const a0 = q * 90 + 45, n = Math.ceil((630 - a0) / 24), P: V3[] = []; for (let i = 1; i <= n; i++) { const u = i / n, a = mix(a0, 630, u) * RAD, r = mix(14.5 - 5 * Math.sin(Math.PI * Math.min(1, u * 1.25)), 20.5, ease((u - 0.78) / 0.22)), y = mix(-15.6 - 3 * Math.sin(Math.PI * Math.min(1, u * 1.2)), -11.6, ease((u - 0.72) / 0.28)); P.push([at[0] + Math.cos(a) * r, y, at[2] - Math.sin(a) * r]); }
    const [, b, c] = pipePts(); P.push([mix(b.p[0], c.p[0], -0.5), mix(-12, b.p[1], 0.5) + 0.4, mix(at[2] + 20.5, b.p[2], 0.5)]);
    k.zone('cannon', [at[0] + Math.cos(a0 * RAD) * 13.4, -17.7, at[2] - Math.sin(a0 * RAD) * 13.4], [19, 4.6, 19], { path: P, power: 0.9 + (630 - a0) / 200 });
  }
}

export function basin(k: TrackKit, o: { push?: number; middle?: (at: V3, R: Road) => void } = {}): Road {
  const c = sinkAt(), at: V3 = [c.x, 0, c.z], R = k.curve(sinkPts(), { step: 1.5 }), F = R.frames, W = 7; stream(k, R, W, 0, R.length, o.push ?? 0.6); if (!o.middle) plug(k, R);
  // outside: the enamel wall that keeps you in. Inside: over the edge and gone
  const wall = (A: Frame[], P: P2[] | ((f: Frame) => P2[]), o: { mat: string; id: number }): void => { k.add(G.sweep(A, P, { smooth: true }), o); }; const round = F.filter((f) => f.s > 24); wall(round, [[W, 0], [W + 2, 0.7], [W + 3.8, 2.1], [W + 5, 4.2], [W + 5.4, 5.8]], { mat: 'nightwall', id: 0.48 }); wall(round, [[W + 5.4, 5.8], [W + 5.8, 6.3], [W + 6.6, 6.3], [W + 6.9, 5.6]], { mat: 'basin', id: 0.47 }); wall(round, [[W + 6.9, 5.6], [W + 6.2, 3], [W + 4, 0], [W, -1.6], [-W, -1.2], [-W, 0]], { mat: 'nightwall', id: 0.48 });
  const strip0 = F.filter((f) => f.s <= 25.6); for (const q of [-1, 1]) wall(strip0, (f) => { const o = mix(q > 0 ? 13 : 11, W, Math.min(1, f.s / 18)); /* a funnel: as wide as the cupboard's door at first */ return q > 0 ? [[W - 0.1, -0.02], [o, 0], [o + 1.2, 0.5], [o + 2, 1.9], [o + 2.6, 1.9], [o + 2.6, -1.6], [-W, -1.6]] : [[-o - 2.6, -1.6], [-o - 2.6, 1.9], [-o - 2, 1.9], [-o - 1.2, 0.5], [-o, 0], [-W + 0.1, -0.02]]; }, { mat: 'basin', id: 0.49 });
  // the galaxy itself, a funnel below everything
  if (o.middle) o.middle(at, R); else drain(k, at);
  if (!o.middle) k.lathe([[3, -30], [5, -20], [7, -8], [8.6, 4], [11, 16], [16, 27]], { mat: 'spout', at, sides: 40 }); if (!o.middle) k.lathe([[2, -30], [3.4, -18], [5, -6], [6.6, 6], [9, 18]], { mat: 'spout', at, sides: 30, solid: false });
  for (const [a, y, col] of [[40, 14, N.pink], [130, 6, N.mint], [215, -2, '#a06bff']] as [number, number, Hex][]) k.light([c.x + Math.cos(a * RAD) * 30, y, c.z - Math.sin(a * RAD) * 30], col, { intensity: 1.2, radius: 44 });
  // the tap, dripping slowly, always has been
  k.deco(() => k.group({ at: [c.x - 58, 24, c.z - 6], rot: 90 }, () => { k.cyl(5, 4, { mat: 'chromeg', sides: 20 }); k.tube([[0, 2, 0], [0, 26, 0], [0, 38, 8], [0, 40, 22], [0, 36, 34], [0, 29, 36]], 3.2, { mat: 'chromeg', sides: 14 }); k.cyl(3.9, 3, { mat: 'chromeg', at: [0, 26, 36], sides: 16 }); for (const q of [-1, 1]) { k.cyl(1, 9, { mat: 'chromeg', at: [0, 6, 0], rot: [0, 0, q * 70], sides: 8 }); k.ball(2.4, { mat: q > 0 ? 'glowPink' : 'glowMint', at: [q * 9.4, 9.4, 0], seg: 12 }); } }));
  return R;
}

/** Cereal, still floating since the first race. */
export const LOOPS: V3[] = ([[72, 29, 5], [165, 17, -6]] as const).map(([a, r, y]) => { const c = sinkAt(); return [c.x + Math.cos(a * RAD) * r, y, c.z - Math.sin(a * RAD) * r]; });
export function cereal(k: TrackKit): void { LOOPS.forEach(([x, y, z], i) => k.mover(`loop${i}`, { motion: (t, p, q) => { p.set(x, y + Math.sin(t * 1.1 + i * 2) * 0.35, z); q.setFromAxisAngle(UP, t * 0.35 + i); }, build: () => { k.torus(4.6, 1.9, { mat: 'cereal', at: [0, -0.9, 0], seg: 28, sides: 10, solid: false }); k.cyl(6.4, 1.6, { mat: 'cereal', at: [0, -1.2, 0], only: 'collision', surf: { type: 'road', foot: 'dirt' } }); k.cyl(2.8, 0.1, { mat: 'glowPink', at: [0, -0.1, 0], sides: 20, solid: false }); k.torus(6.4, 0.25, { mat: 'glowMint', at: [0, -0.6, 0], seg: 32, sides: 5, solid: false }); } })); }

/** The waste pipe: from the last quarter of the whirl to the doorstep. */
export function pipe(k: TrackKit, way?: { p: V3; w: number }[]): void {
  const e: { p: V3; w: number }[] = [0.9, 0.95].map((q) => ({ p: whirl(q).p, w: 6 })), P = way ?? [...e, ...pipePts()], R = k.curve(P, { step: 2 }), r = 8.6;
  const ring: P2[] = [[-5.5, 0], [5.5, 0], ...Array.from({ length: 14 }, (_, i): P2 => { const a = (-42 + ((i + 0) * 264) / 13) * RAD; return [Math.cos(a) * r, 6.6 + Math.sin(a) * r]; })]; // a floor to run on, the rest is round
  // it opens like a trumpet, so that nobody who comes in along the edge ends up between its two skins
  const flare = (s: number): number => 1 + 0.34 * Math.max(0, 1 - s / 10) ** 1.5, skin = (f: G.Frame, m = 1): P2[] => [...ring, [-5.5, 0] as P2].map(([x, y]): P2 => [x * m * flare(f.s), (y - 6.6) * m + 6.6]);
  k.add(G.sweep(R.frames, (f) => skin(f), { smooth: true }), { mat: 'pipe', surf: 'road', id: 0.53 }); k.add(G.sweep(R.frames, (f) => skin(f, 1.02 + 0.11 * Math.min(1, f.s / 6)).reverse(), { smooth: true }), { mat: 'basin', id: 0.54, only: 'visual' });
  runner(k, P.map((q) => ({ p: q.p, w: 5 })), { ends: 2, lift: 0.1 }); k.deco(() => { for (const f of [R.frames[0], R.frames[R.frames.length - 1]]) k.tube(skin(f, 1.07).slice(1, -1).map(([x, y]): V3 => [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + y, f.pos.z + f.right.z * x]), 0.8, { mat: 'glowMint', sides: 6, step: 2, closed: true }); });
  const b = R.at(R.length - 50); k.boostPad([b.pos.x, b.pos.y + 0.12, b.pos.z], [-Math.asin(b.tan.y) / RAD, Math.atan2(b.tan.x, b.tan.z) / RAD, 0], { w: 8 });
  const m = R.at(R.length * 0.5); k.light([m.pos.x, m.pos.y + 7, m.pos.z], N.mint, { intensity: 1.2, radius: 30 });
}

/** The doorstep, the mat, and the largest cat flap you ever came home through. */
export function doorstep(k: TrackKit): void {
  const x0 = PIPE.end - 1, W = -151.5; for (const [end, only] of [[W + 0.3, 'collision'], [-154, 'visual']] as const) k.box(end - x0 + 0.3, 1.4, 34, { mat: 'enamel', tint: '#a58fe8', at: [(end + x0 - 0.3) / 2, -1.4, -78], only }); /* drawn up to the tiles */ k.box(W - x0 - 2, 3, 30, { mat: 'facade', at: [(W + x0) / 2 + 1, -4.4, -78], tint: '#8d6bd8', solid: false });
  k.deco(() => { k.box(15, 0.35, 15, { mat: 'p-home-rug', tint: '#8f5be8', at: [-161, 0, -78] }); k.box(1.2, CEILING, 52, { mat: 'facade', tint: '#8d6bd8', at: [-153.4, 14.56, -75.5], world: true }); for (const [z, d] of [[-58.5, 19.6], [-95.2, 14]]) k.box(1.2, 14.56, d, { mat: 'facade', tint: '#8d6bd8', at: [-153.4, 0, z], world: true }); H.bottle(k, [-158, 0, -64.4], { kind: 'milk', scale: 2.6 }); H.bottle(k, [-161, 0, -65.6], { kind: 'milk', scale: 2.6 }); H.plant(k, [-160, 0, -91.4], { kind: 'cactus', scale: 2.2 }); });
  k.sign({ at: [-161, 0.42, -78], rot: [-90, -90, 0], size: [13, 11], text: 'WELCOME\nBACK.\nAGAIN.', fg: '#ffe9f2', font: 'display' }); k.sign({ at: [-154.1, 20.6, -78], rot: -90, size: [22, 5], text: 'YOU ARE STILL UP?', fg: N.pink, font: 'brush', glow: 1 });
  // the frame, with a bolt that has four opinions
  const y1 = 14.5, w = 19, frame: P2[] = [[-w / 2 - 2.6, -0.4], [w / 2 + 2.6, -0.4], [w / 2 + 2.6, y1 + 1.4], [w / 2 + 1, y1 + 3], [-w / 2 - 1, y1 + 3], [-w / 2 - 2.6, y1 + 1.4]], e = w / 2 - 0.05, hole: P2[] = [[-e, -0.1], [e, -0.1], [e, y1 - 1.65], [e - 1.6, y1 - 0.05], [-e + 1.6, y1 - 0.05], [-e, y1 - 1.65]]; /* it lines the hole in the wall and dips under the floor */ for (const x of [-149.6, -154.2]) k.extrude(frame, 0.9, { mat: 'glowPale', at: [x, 0, -78], rot: 90, holes: [hole], solid: false });
  k.mover('flap', { solid: false, motion: (t, p, q) => { p.set(-151.5, y1 - 0.2, -78); q.setFromAxisAngle(new Vector3(0, 0, 1), (68 + 17 * Math.sin(t * 2.3) + 5 * Math.sin(t * 6.1)) * RAD); }, build: () => { k.box(0.5, 13.4, w - 0.8, { mat: 'flapglass', at: [0, -13.6, 0] }); k.box(0.7, 1, w - 0.8, { mat: 'glowPale', at: [0, -13.8, 0] }); } }); k.sign({ at: [-148.9, y1 + 1.7, -78], rot: 90, size: [12, 1.8], text: 'IN - OUT - IN - NO', fg: N.violet, font: 'pixel' });
  k.light([-160, 9, -78], N.pink, { intensity: 1.1, radius: 34 }); k.light([-141, 9, -78], '#ffb27a', { intensity: 0.8, radius: 30 });
}
const CEILING = 33.5;

export function sink(k: TrackKit): void { k.mat('flapglass', { color: N.mint, shade: 'glass', alpha: 0.4, emissive: 0.35, double: true }); mats(k); basin(k); cereal(k); pipe(k); doorstep(k); }
