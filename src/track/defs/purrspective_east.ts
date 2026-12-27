// The end of PURRSPECTIVE, in the east: blocks that rise out of the clouds in front of you, the ribbon with two sides, the bridge you hang from, a cat flap standing in mid-air.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame, Shape } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { arcade, ears, highHedge, tower, tree } from './purrspective_house.ts';
import { frames, lift, PASTELS, tag, target, totem, turned, way } from './purrspective_parts.ts';
import type { Pastel } from './purrspective_parts.ts';
import { dir, last, RAD, spotAt, under } from './purrspective_path.ts';
import type { Plan } from './purrspective_plan.ts';
import { DEEP } from './purrspective_west.ts';
import { gl } from './purrspective_look.ts';

export function east(k: TrackKit, L: Plan): void {
  risingBlocks(k, L); hub(k, L); ribbon(k, L); bridge(k, L); catFlap(k, L);
}

/**
 * A row of columns, one behind the other. The road on them is always there, but to the eye they come up out of the clouds as you come near: the
 * shader cuts every column off at a height that depends on how far away the camera is (uv = the column's own centre), and paints the cut like a top.
 */
export function risingBlocks(k: TrackKit, L: Plan): void {
  const rise = 'float far = distance(cameraPosition.xz, uv) + 3.*sin(uv.x*12.9 + uv.y*4.1), top = 22.9 - 3.4*smoothstep(24., 56., far) - 60.*smoothstep(52., 92., far); if(wpos.y > top) discard;', cap = 'if(!gl_FrontFacing) albedo = vec3(1., .905, .775);';
  const M = (n: string, color: string, extra: string) => k.mat(n, { color, double: true, glsl: rise + extra }), sides: Pastel[] = ['mint', 'peach', 'lilac', 'sand', 'skyb'];
  M('riseTop', '#fdf0e1', `vec2 q = wpos.xz - vec2(floor(uv.x) + .5, uv.y); float a = (fract(uv.x) - .05)/.9*6.2832; vec2 f = vec2(sin(a), cos(a)), p = vec2(dot(q, vec2(-f.y, f.x)), dot(q, f))/2.3; float w = fwidth(p.x) + fwidth(p.y), s = abs(p.x);
    float d = min(length(p*vec2(1., 1.1)) - 1., max(abs(s - .62) - .36*(1. - (p.y - .4)/1.05), .3 - p.y)); float eye = max(abs(length(vec2(s - .42, p.y - .12)) - .2) - .035, p.y - .1), nose = max(abs(p.x) - .1 + (-.18 - p.y)*.8, abs(p.y + .24) - .06);
    float ink = (1. - smoothstep(-w, w, d))*smoothstep(-w, w, min(eye, nose)); float c = floor(fract(floor(uv.x)*.37 + floor(uv.y)*.23)*5.); vec3 fur = c < 1. ? ${gl('#ffc0b4')} : c < 2. ? ${gl('#ffdca6')} : c < 3. ? ${gl('#a8dcd8')} : c < 4. ? ${gl('#b3d2f6')} : ${gl('#d6c1f2')}; albedo = mix(albedo, fur, ink*.9);`); M('riseLip', '#ff7f6b', '');
  // the columns are houses: rows of windows, painted on, because the shader cuts them off anywhere. (On the round ones h is always 0, so they have none.)
  M('rise', '#ffffff', `${cap} if(gl_FrontFacing && abs(n.y) < .3 && wpos.y < 17.){ float h = dot(wpos.xz - uv, normalize(vec2(-n.z, n.x))); vec2 c = vec2(floor(h/4.4), floor(wpos.y/6.4)), p = vec2((fract(h/4.4) - .5)*4.4, (fract(wpos.y/6.4) - .5)*6.4);
    float d = p.y > .5 ? length(p - vec2(0., .5)) - .8 : max(abs(p.x) - .8, -1.3 - p.y), w = max(fwidth(wpos.y) + fwidth(h), .004), g = hash21(c + floor(uv*3.)); vec3 room = g > .78 ? ${gl('#ffdf9c')} : ${gl('#8d7fb5')};
    if(abs(h) > .3){ albedo = mix(albedo, ${gl('#fff4ea')}, 1. - smoothstep(-w, w, d - .22)); albedo = mix(albedo, room, 1. - smoothstep(-w, w, d)); if(g > .78 && d < 0.) emissive += room*.3; } }`);
  const lip = (q: number) => (f: Frame): [number, number][] => { const x = q * f.w, r: [number, number][] = [[x - q * 0.6, 0], [x - q * 0.6, 1.1], [x + q * 0.05, 1.1], [x + q * 0.05, 0]]; return q > 0 ? r : r.reverse(); }, whole = frames(L.blocks, 1.4), S = { mat: '', only: 'collision' } as const;
  k.add(G.sweep(whole, (f) => [[-f.w, 0], [f.w, 0]], { smooth: true }), { ...S, surf: { type: 'sticky', foot: 'stone' } }); k.add(G.sweep(whole, (f) => [[f.w, 0], [f.w, -1], [-f.w, -1], [-f.w, 0]], { caps: true }), { ...S, surf: 'slick' }); for (const q of [-1, 1]) k.add(G.sweep(whole, lip(q), { caps: true }), { ...S, surf: 'slick' });
  const F = frames(L.blocks, 0.3), n = 12;
  k.deco(() => {
    for (let j = 0; j < n; j++) {
      const a = Math.round((j * (F.length - 1)) / n) + (j ? 1 : 0), b = Math.round(((j + 1) * (F.length - 1)) / n) - (j < n - 1 ? 1 : 0), S = F.slice(a, b + 1).filter((_, i) => i % 5 === 0 || i === b - a), mid = S[Math.floor(S.length / 2)], m = mid.pos, turn = (Math.atan2(mid.tan.x, mid.tan.z) / (Math.PI * 2) + (turned() ? 1.5 : 1)) % 1, own = (s: Shape): Shape => tag(s, () => [Math.floor(m.x) + 0.05 + 0.9 * turn, m.z]); // the fraction says which way the road runs there
      const near = [...L.belly, ...L.sw].filter((x) => S.some((f) => Math.hypot(x.p[0] - f.pos.x, x.p[2] - f.pos.z) < x.w + f.w + 1)).map((x) => m.y - x.p[1] - 1.3), foot = near.length ? -Math.max(1, Math.min(9, ...near)) : 0; // the road on the other side passes below some of them
      k.add(own(G.sweep(S, (f) => [[-f.w, 0], [f.w, 0]], { smooth: true })), { mat: 'riseTop' });
      k.add(own(G.sweep(S, (f) => { const y = foot || DEEP - f.pos.y; return [[f.w, 0], [f.w, y], [-f.w, y], [-f.w, 0]]; }, { caps: true })), { mat: 'rise', tint: PASTELS[sides[j % 5]] });
      for (const q of [-1, 1]) k.add(own(G.sweep(S, lip(q), { caps: true })), { mat: 'riseLip' });
    }
  });
}

/** Where everything meets: the road, the rail from the tower, and on the other face the road from the waterfall. */
export function hub(k: TrackKit, L: Plan): void {
  way(k, L.hub, { both: true, edge: 'lip', joins: [L.belly, L.lane], hue: ['rose', 'sky'] }); way(k, L.sw, { edge: 'lip', hue: 'sky' }); way(k, L.belly, { edge: 'lip', joins: [under(L.hub, 1)], hue: 'sky' });
  const g = spotAt(L.hub, 20); k.group({ at: g.at, rot: L.inYaw }, () => { arcade(k, 25, 15.5, 2.4, [{ at: 0, w: 16.6, h: 12.5 }], { mat: 'lilacW', peaks: 1.5, trim: 'milkW' }); for (const q of [-1, 1]) k.group({ at: [q * 10.4, DEEP - 20, 0] }, () => tower(k, 2.6, 34 - DEEP + 3.5, 'lilac', { trim: 'rose', windows: 4 })); });
}

/** Half a twist over three quarters of a circle: it has two faces, and they are the same road. */
export function ribbon(k: TrackKit, L: Plan, bats = true): void {
  const loop = lift(L.ribbon, 0.5); way(k, loop, { both: true, edge: 'lip', joins: bats ? [L.lane] : [], hue: ['rose', 'sky'] }); // one face rose, one blue: whoever runs on it long enough finds out what the other side looks like
  if (bats) way(k, L.lane, { edge: 'lip', joins: [L.hub, loop], hue: 'gold' });
  // an island in the middle that is right side up on both sides, like the road around it. Below somebody sleeps, above somebody is wide awake
  const [x, y, z] = L.isle;
  k.group({ at: L.isle }, () => {
    k.lathe([[0, -2.6], [6, -2.2], [10, -1.1], [12, 0], [10, 1.1], [6, 2.2], [0, 2.6]], { mat: 'mint', sides: 48 });
    k.group({ rot: [0, 0, 180] }, () => { k.group({ at: [3.6, 1.8, 2] }, () => tree(k, 13, 'leafSky', { solid: false })); k.group({ at: [-3.4, 1.5, -1.5] }, () => totem(k, 1.7, 'totemMint', { flip: true })); });
    k.group({ at: [-7, 1.6, -5] }, () => tree(k, 12, 'leafRose', { solid: false })); k.group({ at: [0, 2.3, 0], rot: 36 }, () => totem(k, 2.6, 'totem'));
    if (bats) target(k, [4.7, 1.62, 6.5], [15.4, 36, 0], 2.9);
  });
  if (!bats) return;
  k.zone('cannon', [x, y + 6.3, z], [24, 12, 24], { path: L.lob, power: 1.9 }); // it takes them out of the air, just before they touch the ground
  // bap bap bap. The paw never stops, so it always seems to be the paw that did it
  const yaw = 36 * RAD, s = Math.sin(yaw), c = Math.cos(yaw), from: V3 = [x + 3 * c + 1.4 * s, y + 8, z - 3 * s + 1.4 * c];
  k.mover('paw', { solid: false, motion: (t, p, q) => {
    p.set(...from); const u = (t / 0.62) % 1, hit = u < 0.2 ? (u / 0.2) ** 2 : u < 0.62 ? 1 - ((u - 0.2) / 0.42) ** 2 * (3 - 2 * ((u - 0.2) / 0.42)) : 0, a = (-78 + 116 * hit) * RAD * 0.5, h = yaw / 2; q.set(Math.sin(a) * Math.cos(h), Math.cos(a) * Math.sin(h), -Math.sin(a) * Math.sin(h), Math.cos(a) * Math.cos(h));
  }, build: () => {
    k.ball(1.25, { mat: 'milkW', seg: 18 }); k.group({ rot: [90, 0, 0] }, () => k.lathe([[1.2, 0], [1, 2.4], [0.95, 4.6], [1.3, 5.4], [1.55, 6.3], [1.35, 7.2], [0.7, 7.75], [0, 7.8]], { mat: 'milkW', sides: 18 }));
    k.deco(() => { k.ball(0.62, { mat: 'roseW', at: [0, -1.25, 6.1], squash: 0.5, seg: 12 }); for (const i of [-1.5, -0.5, 0.5, 1.5]) k.ball(0.27, { mat: 'roseW', at: [i * 0.52, -0.95 + Math.abs(i) * 0.12, 7.05 - Math.abs(i) * 0.14], seg: 10 }); });
  } });
}

/** Most cats hang from this bridge, some run on top of it. */
function bridge(k: TrackKit, L: Plan): void {
  way(k, L.bridge, { both: true, edge: 'lip', hue: ['rose', 'sky'] }); way(k, L.brink, { both: true, edge: 'none', mat: 'plain', hue: ['rose', 'sky'] });
  for (const s of [56, 70, 84]) { const g = spotAt(L.bridge, s), y = g.at[1]; k.group({ at: [g.at[0], 0, g.at[2]], rot: L.outYaw }, () => { for (const q of [-1, 1]) k.group({ at: [q * 10.6, DEEP, 0] }, () => tower(k, 1.1, y - DEEP + 6, 'peach', { trim: 'rose', windows: 0 })); k.box(21, 1, 1.4, { mat: 'peachW', at: [0, y - 15, 0] }); k.box(4, 0.7, 1.4, { mat: 'peachW', at: [9.4, y - 1.4, 0] }); k.box(4, 0.7, 1.4, { mat: 'peachW', at: [-9.4, y - 1.4, 0] }); }); }
  { const g = spotAt(under(L.bridge, 1), 61, -8.45); k.group(g, () => { k.box(1.9, 1.3, 27, { mat: 'peachW', at: [0, -1.1, 0] }); k.group({ rot: 90 }, () => highHedge(k, 26.4, 2.2, 'leafMint', 0.62)); }); } // a flower box on the side toward the hub: from there a long leap would just reach the top
}

/** A front door in mid-air, with a cat flap. On this side down is up; on the other side down is down again. */
export function catFlap(k: TrackKit, L: Plan): void {
  const e = last(L.brink).p, d = dir(L.outYaw), at: V3 = [e[0] + d.x * 1.6, 0, e[2] + d.z * 1.6], W = 12.5, hole: [number, number][] = [[-8.8, 9.5], [-8.8, 23], [-6.8, 26.5], [6.8, 26.5], [8.8, 23], [8.8, 9.5]];
  k.group({ at, rot: L.outYaw }, () => {
    k.extrude([[-W, 3], [-W, 38], [W, 38], [W, 3]], 1.6, { mat: 'lilacW', holes: [hole] }); k.box(W * 2 + 3, 1.6, 2.6, { mat: 'milkW', at: [0, 38, 0] }); k.box(W * 2 + 3, 1.4, 5, { mat: 'milkW', at: [0, 1.6, 0] }); for (const q of [-1, 1]) k.box(1.5, 35, 2.4, { mat: 'milkW', at: [q * (W + 0.7), 3, 0] });
    ears(k, [0, 39.4, 0], 6, 15, 'lilac', 'roseW', turned() ? 0.06 : 0); k.deco(() => { for (const z of [-0.86, 0.86]) { for (const q of [-1, 1]) k.box(8.6, 6.5, 0.2, { mat: 'milkW', at: [q * 5.6, 29.5, z] }); k.box(19, 3.6, 0.2, { mat: 'milkW', at: [0, 4.6, z] }); k.ball(0.8, { mat: 'sand', at: [10.6, 17, z * 1.7], seg: 14 }); } k.box(15, 0.35, 7, { mat: 'rose', at: [0, 2.6, 5] }); });
  });
  k.mover('flap', { solid: false, motion: (t, p, q) => { p.set(at[0], 26.4, at[2]); const a = (112 + 9 * Math.sin(t * 1.3) + 4 * Math.sin(t * 3.1)) * RAD * 0.5, y = (L.outYaw * RAD) / 2; q.set(Math.sin(-a) * Math.cos(y), Math.cos(a) * Math.sin(y), Math.sin(a) * Math.sin(y), Math.cos(a) * Math.cos(y)); }, build: () => { k.box(17, 16.4, 0.4, { mat: 'skybW', at: [0, -16.6, 0] }); k.box(12, 11, 0.6, { mat: 'milkW', at: [0, -14, 0] }); } });
}
