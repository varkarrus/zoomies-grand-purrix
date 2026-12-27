// 3:00 AM, the dark end of the house: a food bowl of which one can see the bottom, and the cupboard where IT lives.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { matte } from './kitchen_room.ts';
import { N, strip, tassels } from './threeam_look.ts';
import { BOWL, SPILL, clamp01, cupPen, ease, line, mix } from './threeam_plan.ts';

const RAD = Math.PI / 180, [BX, BY, BZ] = BOWL.at;
/** The kibble that is left: flat in the middle, heaped up at the rim, trodden down where everybody leaves (to the west). */
const crater = (x: number, z: number): number => { const r = Math.hypot(x, z), west = clamp01((-x / Math.max(1, r) - 0.8) / 0.14); return 0.6 + ease((r - 9) / 9) * (5.4 - 4.2 * ease(west)); };

export function bowl(k: TrackKit): void {
  k.mat('kibble', { color: '#d9822e', scale: 1, foot: 'dirt', glsl: 'vec2 g = uv*1.05, id = floor(g), f = fract(g) - .5; f += (vec2(hash21(id), hash21(id + 5.)) - .5)*.35; float an = hash21(id + 2.)*6.28, c = cos(an), s = sin(an); f = mat2(c, s, -s, c)*f; float d = length(f*vec2(1., 1.5)); float h2 = hash21(id + 9.); vec3 a = h2 < .34 ? vec3(.86,.34,.10) : h2 < .67 ? vec3(.95,.55,.16) : vec3(.66,.22,.10); albedo = mix(vec3(.12,.03,.10), a*(1.15 - d*.9), smoothstep(.46, .40, d));' });
  const rim = (a: number): number => { const w = -Math.sin(a); return w > 0.8 ? 1.4 : w > 0.68 ? 1.4 + ((0.8 - w) / 0.12) * 6.6 : 8 - 2.6 * ease((-w - 0.72) / 0.2); }; // high all round, chipped where the kibble has worn it away, lower where everybody drops in
  const heap = (x: number, z: number): number => { const r = Math.hypot(x, z); return r < 17.8 ? crater(x, z) : mix(crater(x, z), rim(Math.atan2(x, z)) - 0.5, clamp01((r - 17.8) / 2.2)); };
  const O: V3 = [BX, BY, BZ], s = G.shape(), nr = 11, na = 48; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const a = (i / na) * Math.PI * 2, r = (j / nr) * 20.1, x = Math.sin(a) * r, z = Math.cos(a) * r, e = 0.2, nx = heap(x - e, z) - heap(x + e, z), nz = heap(x, z - e) - heap(x, z + e), l = Math.hypot(nx, 2 * e, nz); G.vert(s, x, heap(x, z), z, nx / l, (2 * e) / l, nz / l, x, z); }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; if (j) s.i.push(a, b, a + 1); s.i.push(a + 1, b, b + 1); } k.add(s, { mat: 'kibble', at: O, surf: { type: 'road', foot: 'dirt' }, id: 0.46 });
  const B = G.shape(), n = 72; const prof = (a: number): [number, number][] => { const y = rim(a); return [[17.2, -5], [20.8, Math.min(y - 1, 1)], [21.6, y - 0.7], [21.2, y], [20, y], [19.2, y - 1.2], [18.2, 0]]; };
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, p0 = prof(a0), p1 = prof(a1), P = (a: number, [r, y]: [number, number]): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; for (let j = 0; j < p0.length - 1; j++) G.quad(B, P(a0, p0[j]), P(a1, p1[j]), P(a1, p1[j + 1]), P(a0, p0[j + 1])); }
  k.add(B, { mat: 'p-home-gloss', tint: '#e2306f', at: O, surf: 'slick', id: 0.47 }); k.box(24, 0.8, 24, { mat: 'p-home-gloss', tint: '#8c1a55', at: [BX, BY - 5.6, BZ], solid: false, round: 0.3 });
  k.sign({ at: [BX - 1, BY + 0.72, BZ], rot: [-90, 90, 0], size: [15, 9], text: 'I CAN SEE\nTHE BOTTOM', fg: '#ffe9f2', font: 'display' }); for (const [a, t] of [[90, 'CHAMPION'], [20, 'EMPTY'], [160, '(half full)']] as [number, string][]) k.sign({ at: [BX + Math.sin(a * RAD) * 19.5, BY - 1.9, BZ + Math.cos(a * RAD) * 19.5], rot: [31, a, 0], size: [13, 4.6], text: t, fg: '#ffe9f2', font: 'display' });
  k.deco(() => { const r = k.rng; for (let i = 0; i < 46; i++) { const a = r.range(0, 6.28), d = r.range(10, 17.4); if (Math.sin(a) < -0.7 || (Math.abs(Math.cos(a) * d) < 7.5 && Math.sin(a) > 0)) continue; k.place('kib', { at: [BX + Math.sin(a) * d, BY + crater(Math.sin(a) * d, Math.cos(a) * d) + 0.2, BZ + Math.cos(a) * d], rot: [r.range(0, 90), r.range(0, 360), 0], tint: ['#e8893a', '#c9582a', '#f2ae4e'][i % 3] as Hex, scale: r.range(0.8, 1.3) }); } for (let i = 0; i < 26; i++) k.place('kib', { at: [BX - 24 - r.range(0, 20), BY + r.range(13, 30), BZ + (i % 2 ? 1 : -1) * r.range(4, 28)], rot: [r.range(0, 360), r.range(0, 360), 0], tint: '#e8893a', scale: r.range(0.8, 1.6) }); });
  k.light([BX, BY + 14, BZ], '#ffb45a', { intensity: 1.2, radius: 34 });
}

export const ROOM = { x0: -222, x1: -172, z0: -66, z1: 13, y: 22, top: 58 };
const VAC: V3 = [-214, ROOM.y, -17], REACH = 15.5, CYCLE = 3.4;
const phase = (t: number): number => (((t % CYCLE) + CYCLE) % CYCLE) / CYCLE;
/** Where the vacuum cleaner is in its rhythm: 0 at home, 1 at full stretch. It growls first. */
const lunge = (t: number): number => { const x = phase(t); return x < 0.42 ? 0 : x < 0.55 ? ease((x - 0.42) / 0.13) : x < 0.64 ? 1 : x < 0.94 ? 1 - ease((x - 0.64) / 0.3) : 0; };
const growl = (t: number): number => { const x = phase(t); return x > 0.16 && x < 0.42 ? (x - 0.16) / 0.26 : 0; };
/** Whenever it is not lunging out it breathes in, and its hose takes whoever stands under the hood. */
export const inhales = (t: number): boolean => { const x = phase(t); return x < 0.44 || x > 0.56; };

export function room(k: TrackKit, hosed = true): void {
  const { x0, x1, z0, z1, y, top } = ROOM, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, h = top - y; k.mat('cupwall', { tex: 'planks', color: '#4a3390', color2: '#2b1a5e', scale: 16 }); k.mat('cupfloor', { tex: 'planks', color: '#6a4bb4', color2: '#3a2478', scale: 12 });
  k.box(w + 2, 1.6, d + 2, { mat: 'cupfloor', at: [cx, y - 1.6, cz], world: true, surf: { type: 'road', foot: 'wood' } }); k.box(w + 6, 2, d + 6, { mat: 'cupwall', at: [cx, top, cz], world: true });
  k.wall([x1 + 1, z1 + 1], [x1 + 1, z0 - 1], { mat: 'cupwall', h, y, t: 2, openings: [{ at: z1 + 1 - BZ, w: 22, h: 24 }] }); k.wall([x0 - 1, z0 - 1], [x0 - 1, z1 + 1], { mat: 'cupwall', h, y, t: 2 }); k.wall([x0 - 1, z1 + 1], [x1 + 1, z1 + 1], { mat: 'cupwall', h, y, t: 2 }); k.wall([x1 + 1, z0 - 1], [x0 - 1, z0 - 1], { mat: 'cupwall', h, y, t: 2, openings: [{ at: x1 + 1 + 195, w: 24, h: 22 }, ...(hosed ? [{ at: x1 + 1 + 189.6, w: 13, y: 22, h: 12 }] : [])] /* the hose has made itself a hole */ });
  k.deco(() => {
    for (const [px, pz, r, pw] of [[x1 + 2.3, BZ, 90, 22], [-195, z0 - 2.3, 180, 24]]) k.group({ at: [px, y, pz], rot: r }, () => { const ph = pw === 22 ? 24 : 22; for (const q of [-1, 1]) k.box(1.6, ph + 1.55, 1, { mat: 'glowPale', at: [q * (pw / 2 + 0.6), 0, 0] }); k.box(pw + 2.9, 1.7, 1.1, { mat: 'glowPale', at: [0, ph - 0.1, 0] }); });
    // two doors that could not keep it in
    for (const q of [-1, 1]) k.group({ at: [x1 + 2, y, BZ + q * 11.4], rot: q * -34 }, () => { k.box(17, 24, 1, { mat: 'doorpaint', tint: '#6f52d0', at: [8.6, 0, 0] }); for (const z of [-0.6, 0.6]) for (const py of [2, 13]) k.box(13, 9, 0.2, { mat: 'doorpaint', tint: '#8f74e8', at: [8.6, py, z] }); });
    // things people keep, in case
    H.broom(k, [-176, y, 8], { scale: 2, lean: 6, rot: 200 }); H.broom(k, [-181, y, 9.6], { scale: 2.1, lean: 8, rot: 190, color: N.pink }); H.bucket(k, [-186.5, y, 7.4], { fill: 'foam', color: N.teal, scale: 2.2 }); H.umbrellaStand(k, [-174.4, y, -58.6], { scale: 1.9 }); H.cardboardBox(k, [-209, y, 6.4], { w: 11, h: 9, d: 10, pose: 'open', cat: true, rot: 170 }); H.cardboardBox(k, [-217, y, 4], { w: 8, h: 7, d: 8, rot: 20 }); H.cardboardBox(k, [-214, y + 9, 6], { w: 8, h: 6, d: 7, rot: -12 });
    k.cyl(0.5, w, { mat: 'p-home-metal', tint: '#ffb84a', at: [x1, top - 9, 7.6], rot: [0, 0, 90], sides: 8 }); for (let i = 0; i < 7; i++) { const x = x1 - 8 - i * 5.6; k.group({ at: [x, top - 9.4, 7.6], rot: [0, 60 + i * 17, 0] }, () => { k.extrude([[-3.4, -1.4], [3.4, -1.4], [4.6, -9], [3.4, -9.6], [3.6, -17], [-3.6, -17], [-3.4, -9.6], [-4.6, -9]], 1.3, matte(['#8f6be8', '#ff5fa8', '#3fb8b0', '#5a3da8'][i % 4])); k.torus(0.7, 0.16, { mat: 'p-home-metal', at: [0, 0.4, 0], rot: [90, 0, 0], seg: 10, sides: 4 }); }); }
    for (const yy of [16, 27]) k.box(9, 0.9, 44, { mat: 'cupfloor', at: [x0 + 4.6, y + yy, -12] }); for (let i = 0; i < 6; i++) { H.bottle(k, [x0 + 4.4, y + 16.9, 3 - i * 6.4], { kind: (['soda', 'catsup', 'oil'] as const)[i % 3], scale: 2.7, rot: 90 }); if (i % 2) H.jar(k, [x0 + 4.4, y + 27.9, 2 - i * 6], { kind: 'pickles', scale: 2.8 }); }
  });
  // an ironing board closes the corner: whoever misses the hose at full speed slides along it to the way out
  k.mat('ironing', { color: '#2fb9b0', scale: 1, glsl: 'vec2 q = uv/3.1; q.x += .5*step(.5, fract(q.y*.5)); float d = length(fract(q) - .5); albedo = mix(albedo, vec3(1., .86, .95), smoothstep(.23, .2, d));' });
  k.group({ at: [-178.6, y, -55.5], rot: 114.8 }, () => {
    k.box(28.6, 9, 1.4, { mat: 'ironing', only: 'collision', surf: 'slick', at: [0, 0, 0.7] });
    k.deco(() => { k.extrude([[-13, 1.2], [-9, 0.2], [13.8, 0.2], [14.3, 0.7], [14.3, 8.3], [13.8, 8.8], [-9, 8.8], [-13, 7.8], [-14.2, 6], [-14.2, 3]], 1.1, { mat: 'ironing', at: [0, 0, 0.7] }); for (const x of [-4, 5]) k.tube([[x, 8.4, 1.6], [x + 5, 4.6, 4.4], [x + 9, 0.3, 6.4]], 0.32, { mat: 'p-home-metal', sides: 6 }); });
  });
  // and the other corner is where the Human hides what is not for tonight
  k.group({ at: [-214.2, y, -56.6], rot: 53.1 }, () => {
    k.box(25, 9, 3, { mat: 'cupwall', only: 'collision', surf: 'slick', at: [0.4, 0, -1.5] }); const bow = (w: number, h: number, d: number, at: V3, rot: number, paper: Hex, ribbon: Hex): void => k.group({ at, rot }, () => {
      const g = (tint: Hex): { mat: string; tint: Hex } => ({ mat: 'p-home-gloss', tint }); k.box(w, h, d, { ...g(paper), round: 0.1 }); k.box(w + 0.5, h * 0.2, d + 0.5, { ...g(paper), at: [0, h * 0.8, 0], round: 0.1 }); k.box(w * 0.17, h + 0.12, d + 0.64, g(ribbon)); k.box(w + 0.64, h + 0.12, d * 0.17, g(ribbon));
      for (const q of [-1, 1]) { k.ball(1, { ...g(ribbon), at: [q * 0.95, h + 0.72, 0], rot: [0, 0, q * 24], scale: [1.15, 0.62, 0.5], seg: 10 }); k.box(0.5, 0.12, 2.1, { ...g(ribbon), at: [q * 0.7, h + 0.14, 0.9], rot: [0, q * 32, 0] }); } k.ball(0.46, { ...g(ribbon), at: [0, h + 0.7, 0], seg: 8 }); });
    k.deco(() => { bow(5.6, 7.2, 5, [-8.4, 0, -2.9], 0, '#5b46d6', '#ff7ac0'); bow(6, 4.4, 5.6, [-2.2, 0, -3.2], 0, '#1fae9e', '#ffd166'); bow(3.8, 3, 3.6, [-2.5, 4.5, -3], 17, '#ff8a3c', '#ffe9f2'); bow(5.4, 9, 5, [3.9, 0, -2.9], 0, '#e8307c', '#ffe9f2'); bow(4.8, 5.2, 4.6, [9.4, 0, -2.7], 0, '#2d6fe0', '#ffd166'); });
    k.sign({ at: [5.3, 4, -0.02], rot: [0, 0, -7], size: [4.4, 3.4], text: 'TO: THE CAT\nNOT YET.', fg: '#2a1650', bg: '#ffe9f2', font: 'hand' });
  });
  // a bulb on a wire, still swinging from the last visit
  k.mover('bulb', { solid: false, motion: (t, p, q) => { p.set(-190, top, -22); q.setFromAxisAngle(new Vector3(0.6, 0, 0.8), Math.sin(t * 1.35) * 0.32); }, build: () => { k.cyl(0.14, 15, { mat: 'handblack', at: [0, -15, 0], sides: 5 }); k.ball(1.5, { mat: 'glowGold', at: [0, -16.6, 0], seg: 12 }); k.cyl(0.8, 1.2, { mat: 'brass', at: [0, -15.6, 0], sides: 10 }); k.light([0, -17, 0], '#ffcf6a', { intensity: 1.7, radius: 46 }); } });
  k.light([-212, 34, -18], N.red, { intensity: 1.5, radius: 34, flicker: 'pulse' });
  const S = cupPen().spots; const R = k.curve([{ p: [-171.6, SPILL[0][1], BZ] as V3, w: 6 }, ...S.filter((q) => q.s > 23).map((q) => ({ p: q.p, w: 6 }))], { step: 1.5 }), F = R.frames, lies = (f: G.Frame, x: number): number => Math.max(y, line(SPILL, -(f.pos.x + f.right.x * x))) - f.pos.y;
  k.deco(() => k.add(strip(F, 6, 0.16, 8, lies), { mat: 'rug', tint: N.pink, id: 0.31 })); tassels(k, F[0], 6, -1, 0.2); tassels(k, F[F.length - 1], 6, 1, 0.14);
}

/** The spill of kibble that leads from the bowl down to the cupboard's floor. */
export function spill(k: TrackKit): void { k.road(SPILL.map(([x, y], i) => ({ p: [-x, y, BZ] as V3, w: [8, 8, 8.5, 9][i] })), { mat: 'kibble', thick: 3, step: 2, surf: { type: 'road', foot: 'dirt' } }); k.box(3.6, 3, 36, { mat: 'kibble', only: 'collision', surf: 'slick', at: [-169.3, 20.35, BZ] }); /* no gutter between the bowl and the wall */ }

export function vacuum(k: TrackKit): void {
  k.mat('vac', { color: '#c4123f', spec: 1 }); k.mat('vacdark', { color: '#1a0d33', spec: 0.6 });
  // where it will be in a moment: stripes that come up through the floor and flash
  k.mover('stripes', { solid: false, motion: (t, p) => { const x = phase(t); p.set(VAC[0], ROOM.y + (x > 0.14 && x < 0.66 && (x > 0.42 || (t * 7) % 1 < 0.6) ? 0.12 : -0.6), VAC[2]); }, build: () => { for (const q of [-1, 1]) { k.box(REACH + 11, 0.05, 0.5, { mat: 'glowRed', at: [(REACH + 11) / 2, 0, q * 7.4] }); for (let i = 0; i < 6; i++) k.add(H.flat([[0, -1.6], [1.5, 0], [0, 1.6], [-0.9, 1.6], [0.6, 0], [-0.9, -1.6]]), { mat: 'glowRed', at: [4 + i * 4.2, 0.03, q * 5], rot: [-90, 0, 0] }); } } });
  k.mover('vacuum', {
    hazard: { kind: 'bonk', radius: 6.6, offset: [0, 5, 0], when: (t) => lunge(t) > 0.12 || growl(t) > 0 }, solid: false,
    motion: (t, p, q) => { const g = growl(t), l = lunge(t); p.set(VAC[0] - g * 1.6 + l * REACH + Math.sin(t * 61) * 0.14 * g, VAC[1] + Math.abs(Math.sin(t * 47)) * 0.18 * g, VAC[2] + Math.sin(t * 53) * 0.14 * g); q.setFromAxisAngle(new Vector3(0, 0, 1), g * 0.12 - l * 0.1); },
    build: () => { // it looks along +x
      k.group({ rot: 90 }, () => {
        k.ball(7, { mat: 'vac', at: [0, 6.4, -1.5], seg: 26, scale: [0.94, 0.86, 1.18] }); k.ball(6, { mat: 'vacdark', at: [0, 5, 2.4], seg: 22, scale: [0.98, 0.7, 1] }); k.torus(6.3, 0.5, { mat: 'chromeg', at: [0, 6.2, -1], scale: [1.02, 1, 1.24], sides: 6, seg: 36 });
        for (const q of [-1, 1]) { k.cyl(3.4, 1.6, { mat: 'vacdark', at: [q * 6.2, 3.2, -4], rot: [0, 0, 90 * q], sides: 18 }); k.cyl(1.4, 1.9, { mat: 'chromeg', at: [q * 6.2, 3.2, -4], rot: [0, 0, 90 * q], sides: 12 }); k.ball(1.75, { mat: 'glowRed', at: [q * 2.8, 9, 4.6], seg: 14, scale: [1, 0.8, 0.7] }); k.ball(0.7, { mat: 'vacdark', at: [q * 2.6, 9, 5.75], seg: 8 }); k.box(4, 0.9, 1.6, { mat: 'vacdark', at: [q * 3, 10.2, 4.7], rot: [0, 0, q * 24], round: 0.3 }); }
        // the mouth: a brush as wide as the road, with teeth of dust
        k.box(11.5, 2.2, 3.4, { mat: 'vacdark', at: [0, 0.2, 7.2], round: 0.7 }); k.box(12, 0.8, 3.8, { mat: 'chromeg', at: [0, 2.2, 7.2], round: 0.3 }); for (let i = 0; i < 10; i++) k.cone(0.5, 1.4, { mat: 'glowPale', at: [-4.95 + i * 1.1, 1.8, 9], rot: [180, 0, 0], sides: 5 }); k.box(3, 5, 3, { mat: 'vacdark', at: [0, 1.4, 5.4], rot: [-24, 0, 0], round: 0.8 });
        k.box(2.4, 1.1, 5.6, { mat: 'chromeg', at: [0, 12.4, -2], round: 0.5 }); k.tube([[0, 5, -8.6], [0, 5.4, -14], [0, 6, -26]], 1.5, { mat: 'vacdark', sides: 10 }); for (let i = 0; i < 9; i++) k.torus(1.5, 0.35, { mat: 'chromeg', at: [0, 5.1 + i * 0.1, -9.6 - i * 1.7], rot: [90, 0, 0], sides: 5, seg: 12 });
      }); k.sign({ at: [0.4, 7.4, 6.75], rot: 0, size: [7, 1.8], text: 'SUCKO 3000', fg: '#ffe9f2', font: 'display' }); k.light([9, 8, 0], N.red, { intensity: 1.6, radius: 22 });
    },
  });
}

/** The other end of it: a hood over the inside of the bend, a hose of glass, and a long way out. */
export const HOOD: V3 = [-189.4, 27.6, -46];
export const GULP: V3[] = [[-189.4, 33.5, -47.4], [-189.4, 43, -52.4], [-189.6, 48.6, -61], [-189.6, 48.4, -72], [-189, 42, -88], [-192.6, 33, -102], [-199.6, 24.4, -113.4], [-207.6, 18.4, -121.2]];
/** How many of these points are inside the hose. The rest is a spit. */
const HOSED = 6;
function hose(k: TrackKit): void {
  k.mat('hoseglass', { color: '#c9a8ff', shade: 'glass', alpha: 0.26, emissive: 0.25, emissiveColor: '#8a4dff', double: true, spec: 1 }); const [x, y, z] = HOOD, R = 2.9;
  k.deco(() => {
    k.lathe([[5.8, 0], [5.2, 1.4], [3.2, 4.6], [3, 6]], { mat: 'vacdark', at: HOOD, sides: 28 }); k.lathe([[2.8, 6], [3, 4.65], [5.1, 1.45], [5.7, 0.05]], { mat: 'glowMint', tint: 0.5, at: HOOD, sides: 28 }); k.torus(5.8, 0.5, { mat: 'glowMint', at: HOOD, seg: 32, sides: 6 });
    const C = k.curve([{ p: [x, y + 5.4, z] as V3 }, ...GULP.slice(1, HOSED).map((p) => ({ p }))], { step: 1 }); k.tube(C.frames.map((f): V3 => [f.pos.x, f.pos.y, f.pos.z]), R, { mat: 'hoseglass', sides: 16, straight: true });
    for (let s = 0.4; s < C.length; s += 2.6) { const f = C.at(s); k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: [(-Math.asin(f.tan.y)) / RAD + 90, Math.atan2(f.tan.x, f.tan.z) / RAD, 0] }, () => k.torus(R + 0.05, 0.3, { mat: Math.round(s / 2.6) % 3 ? 'vacdark' : 'glowMint', sides: 5, seg: 18 })); }
    // the muzzle, and the long way back to its owner
    const e = C.at(C.length); k.group({ at: [e.pos.x, e.pos.y, e.pos.z], rot: [(-Math.asin(e.tan.y)) / RAD + 90, Math.atan2(e.tan.x, e.tan.z) / RAD, 0] }, () => { k.lathe([[3, -1.6], [4.4, 1.2], [4.8, 1.4], [4.8, 0.8], [3.3, -1.8]], { mat: 'chromeg', sides: 20 }); }); k.tube([[-222, 30, -18], [-218, 45, -24], [-207, 51, -38], [-198.4, 49.6, -50], [-192, 46.6, -57]], 1.5, { mat: 'vacdark', sides: 9 });
  });
  k.sign({ at: [x + 1, y + 1.5, z + 5.2], rot: 20, size: [9, 2.4], text: 'NOT IN HERE', fg: '#ffe9f2', bg: '#c4123f', font: 'display' });
  // while it breathes in, the air under the hood is full of stripes
  k.mat('suck', { color: N.mint, shade: 'holo', alpha: 0.42, scale: 1, double: true, glsl: 'float r = fract(uv.y/3.2 - time*3.2 + .16*sin(uv.x*1.1 + time*4.)); alpha *= smoothstep(.0, .55, r)*smoothstep(1., .9, r);' });
  k.mover('breath', { solid: false, motion: (t, p) => { p.set(x, inhales(t) ? ROOM.y + 0.1 : ROOM.y - 30, z); }, build: () => { k.cyl(3.4, 7, { mat: 'suck', at: [0, 0, 0], r2: 5, open: true, sides: 18 }); k.torus(3.6, 0.16, { mat: 'glowMint', at: [0, 0.05, 0], seg: 28, sides: 4 }); } });
  k.zone('cannon', [x, ROOM.y + 2.6, z], [7.4, 5.4, 6], { path: GULP, power: 1.5, when: (t) => inhales(t) }); k.light([x, y - 1, z], N.mint, { intensity: 1.1, radius: 18, flicker: 'pulse' });
}

export const kib = (k: TrackKit): void => { k.prop('kib', () => k.torus(0.8, 0.42, { mat: 'p-home-paint', seg: 9, sides: 6, solid: false })); };
export function cupboard(k: TrackKit): void {
  kib(k); bowl(k); spill(k); room(k); vacuum(k); hose(k);
}
