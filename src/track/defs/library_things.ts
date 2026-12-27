// Quiet, Please!, part 3: the big things in the hall, one function per place, in the order the road meets them.
import type { Hex, Motion, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { broom, bucket, plant } from '../props/home.ts';
import { BINDINGS, BRASS, BURGUNDY, CREAM, DARK, GOLD, INK, IRON, LIGHTSTONE, PAPER, PAW, RED, STONE, WALNUT, WINE, bank, beside, flight, gloss, lamp, lancet, matte, metal, notice, railing, runner, shelf, slab, thin, vec } from './library_hall.ts';
import { ARM, BAY, DESK, GAL, HOME, IN, OUT, TABLE, TOPS, TOP, UP, X1, ZS, bay } from './library_plan.ts';
import type { Step } from './library_plan.ts';

const RAD = Math.PI / 180;
export const still = (x: number, y: number, z: number): Motion => (_t, p, q) => { p.set(x, y, z); q.identity(); };

/** A giant closed book lying on its back: boards, pages, spine to the -x side. `l` long (x), `d` deep (z), `t` thick. */
export function tome(k: TrackKit, at: V3, l: number, d: number, t: number, c: Hex, o: { rot?: number; solid?: boolean; title?: string } = {}): void {
  k.group({ at, rot: o.rot ?? 0 }, () => {
    if (o.solid !== false) k.box(l, t, d, { mat: 'paint', only: 'collision', surf: { type: 'road', foot: 'paper' } });
    k.deco(() => {
      const b = Math.min(0.4, t * 0.16); k.box(l - 0.9, t - b * 2, d - 0.8, matte('#f4e3bd', [0.1, b, 0])); for (const y of [0, t - b]) k.box(l, b, d, gloss(c, [0, y, 0], { id: 0.35 })); k.cyl(t / 2, d, gloss(c, [-l / 2 + 0.15, t / 2, -d / 2], { rot: [90, 0, 0], sides: 10, id: 0.35 }));
      for (const z of [-0.36, -0.28, 0.28, 0.36]) k.cyl(t / 2 + 0.05, d * 0.025, metal(GOLD, [-l / 2 + 0.15, t / 2, z * d - d * 0.0125], { rot: [90, 0, 0], sides: 10, id: 0.6 }));
      if (o.title) k.sign({ at: [-l / 2 + 0.15 - t / 2 - 0.03, t / 2, 0], rot: -90, size: [d * 0.5, t * 0.62], text: o.title, fg: GOLD, font: 'serif' });
    });
  });
}

// ------------------------------------------------------------------------------------------------ great hall

/** The bridge that carries the gallery road over the starting line, with the first and politest of the notices. */
export function bridge(k: TrackKit, o: { front?: boolean } = {}): void { // `front: false` leaves out what only belongs to that side: the banner, the gangway and the gaps for it
  const path = [...UP.part('top', 'gallery', 7.4), { p: [-45, GAL, -41.4] as V3, w: 7.4 }]; k.road(path, { mat: 'planks', side: 'panel', thick: 1.6, step: 3 });
  k.deco(() => {
    for (const x of [-7.2, 7.2]) { // two iron arches under the deck; the south foot stands well back, because on the last lap books fly in past it
      const arc: V3[] = Array.from({ length: 17 }, (_, i): V3 => { const z = -39.2 + i * 4.7; return [-45 + x, 5 + 17.5 * Math.sqrt(Math.max(0, 1 - ((z + 1.6) / 38.2) ** 2)), z]; }); k.tube(arc, 0.8, metal(IRON, undefined, { sides: 6, step: 3 }));
      for (let i = 1; i < 16; i++) { const [, y, z] = arc[i]; if (GAL - 1.8 - y > 1.6) k.cyl(0.32, GAL - 1.8 - y, metal(IRON, [-45 + x, y, z], { sides: 6 })); if (GAL - 1.8 - y > 6) k.torus(Math.min(2, (GAL - 2 - y) * 0.24), 0.22, metal(BRASS, [-45 + x, y + (GAL - 1.8 - y) * 0.62, z + 2.35], { rot: [0, 0, 90], seg: 14, sides: 5 })); }
      for (const z of [-39.7, 36.5]) k.lathe([[2.4, 0], [2.4, 1.6], [1.6, 2.2], [1.6, 5], [2.1, 5.8]], matte(LIGHTSTONE, [-45 + x, 0, z], { sides: 12 }));
    }
    const yAt = (z: number): number => { let i = 1; while (i < path.length - 1 && path[i].p[2] > z) i++; const [a, b] = [path[i - 1].p, path[i].p]; return a[1] + ((b[1] - a[1]) * (z - a[2])) / (b[2] - a[2]); }; const cut = (a: number, b: number) => [a, ...path.map((q) => q.p[2]).filter((z) => z < a - 0.5 && z > b + 0.5), b].map((z) => ({ p: [-45, yAt(z), z] as V3 }));
    k.sweep(path, [[-7.4, 0.15], [-7.9, 0.15], [-7.9, -0.5], [-8.3, -0.9], [-8.3, -1.8], [-7.4, -1.8]], metal(BRASS, undefined, { step: 4 })); for (const [a, b] of o.front === false ? [[68, 61.6], [35.8, -41.4]] : [[68, 53.8], [41.8, 37.6], [22.8, -41.4]]) k.sweep(cut(a, b), [[7.4, -1.8], [8.3, -1.8], [8.3, -0.9], [7.9, -0.5], [7.9, 0.15], [7.4, 0.15]], metal(BRASS, undefined, { step: 4 })); // open where other roads come in
    // the banner over the line
    if (o.front === false) return; k.cyl(0.3, 34, metal(BRASS, [-54.1, 25.4, -17], { rot: [90, 0, 0], sides: 8 })); k.cloth([-54.2, 25.2, -15.5], [-54.2, 25.2, 15.5], [-54.2, 15.4, 15.5], [-54.2, 15.4, -15.5], { ...thin(BURGUNDY), wave: 0.25, folds: 4, seg: 14 });
    k.sign({ at: [-54.65, 20.4, 0], rot: -90, size: [28, 7.6], text: 'QUIET, PLEASE!', fg: GOLD, font: 'serif' });
  });
  k.quad([-46.4, 0.12, -9.5], [-46.4, 0.12, 9.5], [-43.6, 0.12, 9.5], [-43.6, 0.12, -9.5], { mat: 'finish', solid: false, id: 0.31 });
  for (const x of [-7, 7]) for (const z of [57.5, 41]) k.cyl(0.8, GAL - 1.6, metal(IRON, [-45 + x, 0, z], { sides: 10 }));
  const side = (x: number, ...zs: number[]) => railing(k, zs.map((z): V3 => [x, GAL, z]), { iron: true, post: IRON, wood: BRASS }); if (o.front === false) side(-38, 35.6, 16, -6, -31); else { side(-38, 41.4, 37.5); side(-38, 22.4, -6, -31); } railing(k, [...beside(k, UP.part('top', 'bridge', 7.4), -7, 0), [-52, GAL, 5], [-52, GAL, -40.5]], { iron: true, post: IRON, wood: BRASS });
  // the inside of the bend into the gallery is cut off, for that is what everybody does there
  slab(k, [[-37.5, -41.2], [-28.6, -41.2], [-32.4, -39.9], [-35.4, -37.4], [-37.2, -34], [-37.5, -31]], GAL - 2, 2, { mat: 'parquet', world: true, id: 0.34 }); railing(k, [[-38, GAL, -31], [-37.2, GAL, -34.6], [-35, GAL, -38], [-32, GAL, -40.2], [-28.6, GAL, -40.9]], { iron: true, post: IRON, wood: BRASS, ends: false });
  // the gangway to the chandelier
  if (o.front === false) return; const g = ARM.part('arm', 'end', 4); k.road(g, { mat: 'planks', side: 'iron', thick: 0.8, step: 2 }); railing(k, beside(k, g, 4, 0).slice(6, -2), { iron: true, post: IRON, wood: BRASS, h: 2 }); railing(k, [[-38, GAL, 23.2], ...beside(k, g, -4, 0).slice(10, -2)], { iron: true, post: IRON, wood: BRASS, h: 2 }); runner(k, g, { mat: 'green3', w: 3, lift: 0.1 });
}

/** The issue desk, where the OVERDUE stamp works day and night, and the book somebody left lying in front of it: a perfect ramp. */
export function desk(k: TrackKit, book = true): void {
  const x0 = 7, x1 = 49, cx = (x0 + x1) / 2, H = DESK, dz = 15.5; k.box(x1 - x0 - 3, H - 0.9, 11, { mat: 'panel', at: [cx, 0, dz + 0.5], world: true }); k.box(x1 - x0, 0.9, 15, { mat: 'oak', at: [cx, H - 0.9, dz], round: 0.3, uvRot: 90 }); k.box(1.7, H - 0.5, 14.4, { mat: 'sisal', at: [x0 + 0.86, 0, dz], surf: { type: 'scratch', foot: 'cloth' } });
  k.deco(() => { k.box(x1 - x0 + 0.4, 0.35, 0.4, metal(BRASS, [cx, H - 0.65, dz - 7.6])); k.box(x1 - x0 - 2, 1.2, 0.8, matte(DARK, [cx, 0, dz - 5.2])); k.sign({ at: [cx, 4.6, dz - 5.06], rot: 180, size: [20, 3.6], text: 'ISSUES & RETURNS', fg: GOLD, font: 'serif' }); for (const y of [0.6, H - 1.3]) k.box(0.3, 0.7, 14.8, metal(BRASS, [x0 - 0.06, y, dz])); });
  // an open book, face down: up one cover and off its spine
  if (!book) return;
  const r0 = -22, r1 = -8, h = 4, z = 13.5, d = 12; k.quad([r0, 0.02, z - d / 2], [r0, 0.02, z + d / 2], [r1, h, z + d / 2], [r1, h, z - d / 2], { mat: 'cover', surf: { type: 'ramp', foot: 'paper' }, id: 0.35, only: 'collision' }); k.quad([r1, h, z - d / 2], [r1, h, z + d / 2], [r1 + 12, 0.02, z + d / 2], [r1 + 12, 0.02, z - d / 2], { mat: 'cover', only: 'collision' });
  k.extrude([[r0 + 0.3, 0], [r1 + 11.7, 0], [r1, h - 0.08]], d - 0.1, { mat: 'cover', only: 'collision', at: [0, 0, z], surf: 'slick' }); // nobody runs in underneath
  // a page has come loose and hangs over the side towards the road: whoever turns off late goes up over that
  const page = G.shape(), side = z - d / 2, P = (i: number, j: number): V3 => { const u = i / 14, v = j / 4, x = r0 - 0.4 + (r1 + 12.6 - r0) * u, H = x < r1 ? (h * (x - r0)) / (r1 - r0) : h * (1 - (x - r1) / 12); return [x, 0.05 + Math.max(0, H) * (1 - v) ** 1.25, side + 0.05 - (0.4 + 3.1 * Math.sin(Math.PI * u) ** 0.8) * v]; };
  for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) G.quad(page, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); k.add(page, { mat: 'sheet', world: true, id: 0.47 });
  k.deco(() => {
    const slab = (a: number, b: number, q: number) => k.group({ at: [(a + b) / 2, h / 2, z], rot: [0, 0, q * (Math.atan2(h, Math.abs(b - a)) * 180) / Math.PI] }, () => { const L = Math.hypot(b - a, h); k.box(L, 0.35, d, gloss('#2f6f8a', [0, -0.35, 0], { id: 0.35 })); k.box(L - 1.4, 0.9, d - 1.2, matte('#f4e3bd', [-0.2 * q, -1.2, 0])); if (q > 0) { k.sign({ at: [0.6, 0.03, 0], rot: [-90, -90, 0], size: [d * 0.8, 5], text: 'THE GREAT\nCATSBY', fg: GOLD, font: 'serif' }); for (const e of [-1, 1]) k.box(L - 1, 0.05, 0.3, metal(GOLD, [0, 0, e * (d / 2 - 0.9)])); } }); slab(r0, r1, 1); slab(r1, r1 + 12, -1); k.cyl(0.6, d, gloss('#2f6f8a', [r1, h - 0.35, z - d / 2], { rot: [90, 0, 0], sides: 10, id: 0.35 }));
  });
}

/** The world, as cats see it, turning slowly in its brass meridian: the first corner goes round it. */
export function globe(k: TrackKit, mopped = true): void {
  const c: V3 = [82, 24, 35], r = 17.5;
  k.mat('world', { color: '#ffffff', scale: 1, spec: 0.35, glsl: `float lon = uv.x/${r.toFixed(1)}, lat = uv.y/${r.toFixed(1)} - 1.5708, w = fwidth(lat) + .002; vec3 p = vec3(cos(lat)*sin(lon), sin(lat), cos(lat)*cos(lon));
    float land = smoothstep(.0, .03, fbm3(p*2.3 + 4.) - .5 - .12*abs(p.y)); vec2 a = vec2(mod(lon + 3.14159, 6.28318) - 3.14159, lat - .15);
    float cat = min(length(a*vec2(1., 1.15)) - .42, min(max(abs(a.x + .27)*1.5 + a.y - .72, -a.y), max(abs(a.x - .27)*1.5 + a.y - .72, -a.y))); vec2 f = vec2(mod(lon, 6.28318) - 3.0, lat + .1); float fish = min(length(f*vec2(1., 2.1)) - .5, max(abs(f.y) - (f.x - .38)*.8, f.x - .85)); land = mix(land*step(.12, min(cat, fish)), 1., smoothstep(w, -w, min(cat, fish)));
    vec3 col = mix(${vec('#2f8288')}, ${vec('#e8c983')}, land); col = mix(col, ${vec('#a8763f')}, smoothstep(.02, .0, abs(min(cat, fish)))*.8); float g = min(abs(fract(lon*3.8197) - .5), abs(fract(lat*3.8197) - .5)); g = .5 - max(abs(fract(lon*3.8197) - .5), abs(fract(lat*3.8197) - .5)); col *= 1. - .22*smoothstep(.02 + w*4., .0, g); albedo *= col;` });
  k.mover('globe', { solid: false, motion: (t, p, q) => { p.set(c[0], c[1], c[2]); q.set(0, Math.sin(t * 0.09), 0, Math.cos(t * 0.09)); }, build: () => { k.ball(r, { mat: 'world', seg: 40 }); } });
  // it sits in a round map cabinet, under glass: the only way on is round it, not behind it
  const R = 19.6, H = 7.6, S = 16; k.cyl(R, c[1], { mat: 'paint', only: 'collision', at: [c[0], 0, c[2]], sides: S, surf: 'slick' });
  k.prop('mapdrawers', () => { k.box(7.5, 5.9, 1, gloss('#8a5636', [0, 0.9, -0.55])); for (let j = 0; j < 3; j++) { k.box(6.9, 1.7, 0.3, gloss('#a86b42', [0, 1.15 + j * 1.88, 0.02])); for (const x of [-2.4, 2.4]) k.torus(0.42, 0.11, metal(BRASS, [x, 1.95 + j * 1.88, 0.22], { rot: [90, 0, 0], seg: 10, sides: 5 })); k.box(1.9, 0.75, 0.1, metal(BRASS, [0, 1.62 + j * 1.88, 0.17])); } });
  k.deco(() => {
    k.cyl(R + 0.5, 0.9, matte(DARK, [c[0], 0, c[2]], { sides: S })); k.cyl(R + 0.5, 0.8, gloss(WALNUT, [c[0], H - 0.8, c[2]], { sides: S })); k.torus(7, 0.6, metal(BRASS, [c[0], H + 0.2, c[2]], { seg: 32, sides: 8 })); k.cyl(R - 0.2, c[1] - H - 1, { mat: 'lens', at: [c[0], H, c[2]], sides: S, open: true });
    const names = ['HERE BE\nDOGS', 'THE SOFA\nISLES', 'TERRA\nINCOGNITA', 'LOST\nSOCKS', 'WARM\nPLACES', 'GULF OF\nNAPS', 'NORTH\nPILLOW', 'BIRDS,\nFAR SIDE OF']; for (let i = 0; i < S; i++) { const a = ((i + 0.5) / S) * 360, s = Math.sin(a * RAD), co = Math.cos(a * RAD), f = R * Math.cos(Math.PI / S); k.place('mapdrawers', { at: [c[0] + s * f, 0, c[2] + co * f], rot: a }); k.sign({ at: [c[0] + s * (f + 0.3), 3.87, c[2] + co * (f + 0.3)], rot: a, size: [3.6, 1.5], text: names[i % 8], fg: INK, bg: PAPER, font: 'serif' }); const b = (i / S) * Math.PI * 2; k.box(0.5, c[1] - H - 0.6, 0.5, metal(BRASS, [c[0] + Math.sin(b) * (R - 0.2), H, c[2] + Math.cos(b) * (R - 0.2)], { rot: (b * 180) / Math.PI })); }
    // one drawer has nothing left in it
    k.group({ at: [c[0], 0, c[2]], rot: 191.25 }, () => { const f = R * Math.cos(Math.PI / S); k.box(6.7, 0.2, 3.6, gloss(WALNUT, [0, 4.95, f + 1.9])); for (const x of [-3.3, 3.3]) k.box(0.2, 1.5, 3.6, gloss(WALNUT, [x, 4.95, f + 1.9])); k.box(6.9, 1.7, 0.3, gloss('#a86b42', [0, 4.9, f + 3.8])); k.box(6.4, 0.05, 3.4, matte('#f4e3bd', [0, 5.16, f + 1.9])); k.sign({ at: [0, 5.75, f + 4], size: [6, 1.4], text: 'THE WORLD', fg: '#f7e3ad', font: 'serif' }); });
    k.torus(r + 2.2, 0.75, metal(BRASS, c, { seg: 48, sides: 8 })); k.torus(r + 1.1, 0.5, metal(BRASS, c, { rot: [90, 60, 0], seg: 48, sides: 6 }));
    k.ball(1, metal(GOLD, [c[0], c[1] + r + 0.6, c[2]], { seg: 10 }));
  });
  // somebody has just mopped the inside of the corner
  if (!mopped) return;
  k.mat('wet', { color: '#86a9c9', scale: 1, spec: 0.7, foot: 'water', surf: { type: 'puddle', foot: 'water' }, glsl: `vec2 p = wpos.xz*.16; float n = fbm3(vec3(p, time*.12)), s = sin((wpos.x*.55 + wpos.z*.9) + n*5. + time*.35); albedo = mix(albedo, ${vec('#d9ecf2')}, smoothstep(.72, .8, s)*.8); albedo = mix(albedo, ${vec('#5f82ad')}, smoothstep(.1, .0, abs(n - .52))*.45);` });
  const rim: [number, number][] = [], back: [number, number][] = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = (190 - t * 104) * RAD, w = Math.sqrt(Math.max(0, 1 - Math.abs(t * 2 - 1) ** 5)), o = 20 + w * (5.7 + 0.8 * Math.sin(t * 19) + 0.45 * Math.sin(t * 43 + 1)); rim.push([Math.sin(a) * o, Math.cos(a) * o]); back.push([Math.sin(a) * 19.6, Math.cos(a) * 19.6]); }
  k.extrude([...rim, ...back.reverse()], 0.1, { mat: 'wet', at: [c[0], 0.01, c[2]], rot: [90, 0, 0], id: 0.39 });
  bucket(k, [c[0] + Math.sin(118 * RAD) * 22.6, 0, c[2] + Math.cos(118 * RAD) * 22.6], { color: RED, fill: 'foam', scale: 1.35, rot: 60 }); broom(k, [c[0] + Math.sin(133 * RAD) * 21.4, 0, c[2] + Math.cos(133 * RAD) * 21.4], { rot: 133, lean: 7 });
  slab(k, ([[96, 18], [96, 19.6], [111, 25.2], [124, 25.5], [138, 22.8], [153, 19.6], [153, 18]] as const).map(([a, r]) => [c[0] + Math.sin(a * RAD) * r, c[2] + Math.cos(a * RAD) * r]), 0, 6, { mat: 'paint', only: 'collision', surf: 'slick' }); // one slides round them, not in between
  k.group({ at: [c[0] + 6.4, 0, 11.4], rot: -74 }, () => { k.box(4.8, 6.4, 1.4, { mat: 'paint', only: 'collision', surf: 'slick' }); k.deco(() => { for (const s of [0, 180]) k.group({ rot: s }, () => k.group({ at: [0, 0, 1.35], rot: [-11, 0, 0] }, () => { k.extrude([[-2.6, 0.7], [-1.9, 0], [-1.5, 0.8], [1.5, 0.8], [1.9, 0], [2.6, 0.7], [2.2, 6], [1.6, 6.6], [-1.6, 6.6], [-2.2, 6]], 0.25, gloss('#ffc93a')); k.sign({ at: [0, 3.7, 0.16], size: [4, 3.9], text: s ? 'TOO LATE' : 'CAUTION\nWET\nFLOOR', fg: INK, font: 'display' }); })); }); });
  notice(k, [67.5, 8.2, 11.4], -84, 'MISSING:\nTHE WORLD\n(LAST SEEN FOLDED)', [9, 5], { post: 5.6 });
}

// --------------------------------------------------------------------------------------------------- stacks

/** Two canyons of books, with the mice's own road inside the first shelf and the drawers of the great catalogue at the end. */
export function stacks(k: TrackKit): void {
  shelf(k, -28, 2.4, 54.5, 63.5, TOPS, { trim: 0.12, books: 'booksG', back: 'booksR', ends: true }); // middle row, west
  shelf(k, -28, 46, 33.5, 41.5, TOPS, { trim: 0.12, books: 'booksR', back: 'booksG', ends: true }); // along the arcade
  shelf(k, 37, 46, 41.5, 54.5, TOPS, { trim: 0.12, books: 'booksG', along: 'z' });
  bank(k, [[1.8, 41.6], [37.3, 50.65]], TOPS, { trim: 0.12, books: ['booksB'], d: 4, fill: [[37.4, 41.2]] }); // the outside of the bend into the second canyon
  shelf(k, 36.4, 118, 84, 92, TOPS, { trim: 0.12, books: 'booksR', back: 'booksB', ends: true });
  hollowShelf(k, 0.06); catalogue(k); scratchingBoard(k); upTheWall(k);
  // reading matter for giants, laid across the canyons like lintels, and well away from the ladders: whoever climbs one must not meet a book overhead
  k.deco(() => { for (const [x, z, l, c, y] of [[-2, 48, 15.6, 0, 0], [-3.4, 48, 14.2, 3, 1.6], [62, 73.8, 24, 1, 0], [61, 73.8, 21, 4, 1.8]] as const) tome(k, [x, TOPS + y, z], 9, l, 1.7, BINDINGS[c], { rot: y ? 4 : 0 }); });
}

/** Nobody has been up here with a cloth since the library opened. Slow going, unless one dares to keep to the clean edge above the drawers, where the fish are. */
function dust(k: TrackKit): void {
  const g = G.shape(), N = 26, M = 9, at = (i: number, j: number): V3 => {
    const u = i / N, v = j / M, end = Math.min(1, Math.min(u, 1 - u) * 10), side = Math.min(1, Math.min(v, 1 - v) * 4.5), z0 = 55 + (1 - end) * 1.4 + 0.25 * Math.sin(i * 1.3), z1 = 61.7 - (1 - end) * 1.1 + 0.3 * Math.sin(i * 0.9 + 1);
    return [0.4 - 25 * u + (0.5 - u) * 2 * Math.max(0, 1 - end) * (0.2 - 1.6 * Math.sin(v * Math.PI) - 0.3 * Math.sin(v * 9)), TOPS + 0.03 + 0.24 * end * side, z0 + (z1 - z0) * v]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) G.quad(g, at(i + 1, j + 1), at(i, j + 1), at(i, j), at(i + 1, j));
  k.add(g, { mat: 'dust', world: true, id: 0.44 });
  k.group({ at: [-17.6, TOPS + 0.31, 59], rot: -90 }, () => k.sign({ at: [0, 0, 0], rot: [-90, 180, 0], size: [5.2, 7.4], text: 'DUST\nME', fg: '#7a5641', font: 'hand' }));
  // and where there is dust there are dust bunnies
  k.prop('bunny', () => { const c = '#cfc3ba', d = '#a99a96'; k.ball(0.85, matte(c, [0, 0.66, 0], { squash: 0.8, seg: 9 })); k.ball(0.36, matte(d, [0, 0.75, -0.85], { seg: 7 })); k.ball(0.55, matte(c, [0, 1.42, 0.5], { seg: 9 })); for (const s of [-1, 1]) { k.ball(0.17, matte(c, [s * 0.24, 2.2, 0.34], { scale: [1, 3.4, 0.7], rot: [-10, 0, -s * 13], seg: 7 })); k.ball(0.085, matte(INK, [s * 0.2, 1.52, 0.98], { seg: 6 })); k.ball(0.3, matte(d, [s * 0.62, 0.24, 0.42], { seg: 6 })); k.ball(0.22, matte(c, [s * 0.8, 0.95, -0.25], { seg: 5 })); } k.ball(0.07, matte('#d98a94', [0, 1.4, 1.05], { seg: 5 })); });
  for (const odd of [0, 1]) k.mover(`bunnies${odd}`, { solid: false, motion: (t, p) => { p.set(0, Math.max(0, Math.sin(t * 5.2 + odd * 2.4)) * 0.55, 0); }, build: () => { ([[-4.4, TOPS + 3.34, 54.6, 55, 1], [0.2, TOPS + 3.34, 54.2, 75, 0.8], [-13.4, TOPS + 0.2, 56, 60, 1], [-21.6, TOPS + 0.2, 55.7, 80, 1.15], [-16.8, TOPS + 0.2, 55.6, 65, 0.75]] as const).forEach(([x, y, z, r, s], i) => { if (i % 2 === odd) k.place('bunny', { at: [x, y, z], rot: r, scale: s }); }); } });
}

/** Where the mice's road comes out, the next shelf turns its end to it, and somebody has nailed sisal on that. Up, along the top, and over a plank to the head of the stairs. */
function scratchingBoard(k: TrackKit): void {
  const x = 2.4, z = 59, w = 9; k.box(1, TOPS - 0.02, w, { mat: 'sisal', at: [x + 0.5, 0, z], surf: { type: 'scratch', foot: 'cloth' } });
  k.deco(() => { for (const y of [0.5, 7.6, 15.4, TOPS - 1.1]) { k.box(0.3, 0.7, w + 0.3, metal(BRASS, [x + 1.02, y, z])); for (const q of [-1, 1]) k.ball(0.24, metal(GOLD, [x + 1.2, y + 0.35, z + q * (w / 2 - 0.5)], { seg: 6 })); } });
  k.sign({ at: [x + 1.03, 12, z], rot: 90, size: [5.8, 3], text: 'THIS IS\nNOT A TREE', fg: CREAM, bg: WINE, border: GOLD, font: 'serif' });
  dust(k);
  // the plank: a wide one with a rail on either side, because everybody cuts this corner
  const at = (x: number, z: number): V3 => [x, TOPS + 0.03 + (2 * (-27.4 - x)) / 11.1, z], low = (p: V3): V3 => [p[0], p[1] - 0.7, p[2]], S = [at(-27.4, 53.5), at(-33.4, 49.7), at(-38.5, 42)], N = [at(-27.4, 64.4), at(-33.4, 59.9), at(-38.5, 53.6)]; // where they meet the road the rails lie flat enough to glance off
  for (const i of [0, 1]) { const [a, b, c, d] = [N[i], S[i], S[i + 1], N[i + 1]]; k.quad(a, b, c, d, { mat: 'planks', world: true, id: 0.3 }); k.quad(low(d), low(c), low(b), low(a), { mat: 'planks', world: true, id: 0.3 }); k.deco(() => { k.quad(low(b), low(c), c, b, gloss(WALNUT)); k.quad(low(d), low(a), a, d, gloss(WALNUT)); }); }
  for (const l of [S, N]) railing(k, l, { iron: true, post: IRON, wood: BRASS, h: 2.4 }); railing(k, [[-35, TOPS, 71.7], [-37.4, TOPS, 68.3], [-38, TOPS + 0.75, 62], [-38.4, GAL - 0.2, 53.9]], { iron: true, post: IRON, wood: BRASS, h: 2.4, ends: false });
}

/** A giant book left standing half open on a corner, its back to the traffic: whoever cuts the corner glances off a cover instead of meeting the shelf head-on. Ground points: the spine, and the far edges of the two covers. */
function halfOpen(k: TrackKit, s: [number, number], a: [number, number], b: [number, number], h: number, c: Hex, title: string): void {
  const side = (p: [number, number]) => ({ yaw: Math.atan2(p[0] - s[0], p[1] - s[1]) / RAD, len: Math.hypot(p[0] - s[0], p[1] - s[1]) }), A = side(a), B = side(b);
  for (const o of [A, B]) k.group({ at: [s[0], 0, s[1]], rot: o.yaw }, () => {
    k.box(0.5, h, o.len, { ...gloss(c, [0, 0, o.len / 2], { id: 0.35 }), surf: 'slick' }); const out = Math.sin((((o === A ? B.yaw : A.yaw) - o.yaw) * Math.PI) / 180) > 0 ? -1 : 1; // the side that faces away from the other cover
    k.sign({ at: [out * 0.29, h * 0.55, o.len * 0.52], rot: out * 90, size: [o.len * 0.8, h * 0.62], text: title, fg: '#ffd98a', bg: c, border: GOLD, font: 'serif' });
  });
  k.cyl(0.62, h, { ...gloss(c, [s[0], 0, s[1]], { sides: 14, id: 0.35 }), surf: 'slick' });
  k.deco(() => { for (const y of [0.07, 0.15, 0.82, 0.9]) k.cyl(0.7, 0.26, metal(GOLD, [s[0], h * y, s[1]], { sides: 14, id: 0.6 })); let d = B.yaw - A.yaw; d -= Math.round(d / 360) * 360; for (let i = 1; i < 6; i++) k.group({ at: [s[0], 0.3, s[1]], rot: A.yaw + (d * i) / 6 }, () => k.box(0.1, h - 0.6, Math.min(A.len, B.len) - 0.5, matte('#f4e3bd', [0, 0, Math.min(A.len, B.len) / 2]))); });
}

/** The middle shelf, east half: from outside a bookcase like any other, inside a street. Mice only. */
export function hollowShelf(k: TrackKit, off = 0): void { // `off`: how far the paper stands off the boards behind it, so that the two do not flicker
  const x0 = 36, x1 = 78, z0 = 54.5, z1 = 63.5, H = 7.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; shelf(k, x0, x1, z0, z1, TOPS, { books: 'booksB', back: 'booksB', solid: false, hollow: H }); k.box(x1 - x0, TOPS - H, z1 - z0, { mat: 'planks', only: 'collision', at: [cx, H, cz] }); for (const z of [z0 + 0.35, z1 - 0.35]) k.box(x1 - x0, H, 0.7, { mat: 'planks', only: 'collision', at: [cx, 0, z] });
  k.deco(() => {
    for (const [x, q] of [[x0 + 0.02, -1], [x1 - 0.02, 1]] as const) { // a mouse hole at either end
      k.group({ at: [x, -off, cz], rot: q * 90 }, () => { const hole = lancet(7, 7, 3.2, 0, 0); k.extrude([[-4.5, 0], [4.5, 0], [4.5, TOPS - 1], [-4.5, TOPS - 1]], 0.9, { mat: 'panel', holes: [hole], world: true }); k.tube(hole.map(([a, b]): V3 => [a, b, 0.5]), 0.35, metal(BRASS, undefined, { sides: 6, straight: true, step: 2 })); if (q > 0) k.sign({ at: [0, 9.6, 0.5], size: [6.6, 2.4], text: 'STAFF ONLY', fg: CREAM, bg: WINE, border: GOLD, font: 'serif' }); });
    }
    const top = H - off, w0 = z0 + 0.7 + off, w1 = z1 - 0.7 - off; k.quad([x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1], { mat: 'planks', world: true }); k.quad([x0, 0, w0], [x1, 0, w0], [x1, H, w0], [x0, H, w0], { mat: 'pages' }); k.quad([x1, 0, w1], [x0, 0, w1], [x0, H, w1], [x1, H, w1], { mat: 'pages' });
    for (let x = x0 + 7; x < x1 - 3; x += 7) { for (const z of [z0 + 0.8, z1 - 0.8]) k.box(0.6, H, 0.5, gloss(WALNUT, [x, 0, z])); k.box(0.5, 0.6, z1 - z0 - 1.4, gloss(WALNUT, [x, H - 0.6, cz])); }
    // the street itself: front doors, windows with somebody still up, a letter box or two
    for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { if ((i * 5 + q) % 4 === 0) continue; k.group({ at: [x0 + 3.6 + i * 7, 0, cz + q * (cz - z0 - 0.7)], rot: q > 0 ? 180 : 0 }, () => {
      const c = BINDINGS[(i * 3 + (q > 0 ? 1 : 0)) % BINDINGS.length]; k.extrude(lancet(1.7, 1.9, 0.9, 0, 0), 0.2, gloss(c, [-0.9, 0, 0])); k.tube(lancet(1.9, 2, 1, 0, 0).map(([a, b]): V3 => [a - 0.9, b, 0.16]), 0.12, metal(BRASS, undefined, { sides: 5, straight: true })); k.ball(0.12, metal(GOLD, [-0.35, 1.2, 0.26], { seg: 6 }));
      k.box(1.5, 1.5, 0.1, lamp('#ffd98a', [1.3, 2.4, 0.02])); k.box(1.7, 0.16, 0.5, gloss(WALNUT, [1.3, 2.2, 0.1])); for (const x of [0.5, 1.3, 2.1]) k.box(0.13, 1.6, 0.16, gloss(WALNUT, [x, 2.35, 0.06])); k.box(1.7, 0.13, 0.16, gloss(WALNUT, [1.3, 3.1, 0.06])); }); }
  });
  halfOpen(k, [84.4, 63.3], [78.2, 62.4], [77, 64.1], 7.2, '#2b7f86', 'AROUND\nTHE WORLD\nIN 80 NAPS');
  for (const x of [44, 57, 70]) { k.deco(() => { k.cyl(0.05, 1.1, metal(GOLD, [x, H - 1.1, cz], { sides: 4 })); k.ball(0.55, lamp('#ffd98a', [x, H - 1.5, cz], { seg: 10 })); }); k.light([x, H - 1.8, cz], '#ffc46a', { intensity: 1.1, radius: 13 }); }
}

/** Where the corner carries everybody towards the books anyway, one of them lies open, face down. Up its cover, along the spines (somebody's paws were golden from the carpet), and off the wall onto the first drawer. */
export const SPINES: V3[] = [[62, 9.6, 83.4], [56, 11.4, 83.4], [50, 12.9, 83.4], [44, 14.1, 83.4], [39, 14.8, 83.4]];
function upTheWall(k: TrackKit): void {
  const w = 2.3, h = 2.9, a = -11.5, b = 5.5; k.group({ at: [72, 0, 81.7], rot: 280 }, () => {
    k.extrude([[a, 0], [b, 0], [0.4, h - 0.1], [0, h], [-0.4, h - 0.1]], w * 2, { mat: 'cover', only: 'collision', rot: -90, surf: { type: 'ramp', foot: 'paper' } });
    k.deco(() => { for (const e of [a, b]) k.group({ at: [0, h / 2, e / 2], rot: [(Math.atan2(h, e) / RAD) + (e < 0 ? 180 : 0), 0, 0] }, () => {
      const L = Math.hypot(e, h); k.box(w * 2, 0.32, L, gloss('#8e2f45', [0, -0.32, 0], { id: 0.35 })); k.box(w * 2 - 0.8, 0.7, L - 1, matte('#f4e3bd', [0, -1, 0])); if (e < 0) { k.sign({ at: [0, 0.03, 0.4], rot: [-90, 180, 0], size: [3.9, 5.4], text: 'UP\nTHE\nWALL', fg: GOLD, font: 'serif' }); for (const x of [-w + 0.3, w - 0.3]) k.box(0.18, 0.05, L - 0.8, metal(GOLD, [x, 0, 0])); } }); k.cyl(0.42, w * 2, gloss('#8e2f45', [-w, h - 0.3, 0], { rot: [0, 0, -90], sides: 8, id: 0.35 })); });
  });
  k.prop('spinepaw', () => { const g = (at: V3, r: number, s: V3 = [1, 1, 1]) => k.cyl(r, 0.08, matte(GOLD, at, { rot: [90, 0, 0], sides: 12, scale: s })); g([0, 0, 0], 0.62, [1, 1, 1.15]); for (const [x, y, r] of [[-0.5, 0.72, 0.27], [-0.86, 0.24, 0.27], [-0.86, -0.3, 0.27], [-0.5, -0.74, 0.27]] as const) g([x, y, 0], r); });
  k.deco(() => { for (let i = 0; i < 9; i++) { const t = (i / 8) * (SPINES.length - 1), j = Math.min(SPINES.length - 2, Math.floor(t)), f = t - j, p = SPINES[j], q = SPINES[j + 1]; const x = p[0] + (q[0] - p[0]) * f, post = Math.abs(((x - 36.4 + 5.83) % 11.66) - 5.83) < 1.8; k.place('spinepaw', { at: [x, p[1] + (q[1] - p[1]) * f + 0.7 + (i % 2 ? 0.75 : -0.75), post ? 83.66 : 83.91], rot: [0, 0, (-Math.atan2(q[1] - p[1], p[0] - q[0]) * 180) / Math.PI], scale: 1.15 }); } });
}

/** East end, west end, height and label of the drawers that are pulled out. */
export const DRAWERS = [[12, -4, 6, 'A - CAT'], [-4, -13, 12, 'CAT - CATS'], [-13, -22, 18, 'MORE CATS'], [-22, -35, TOPS, 'DOGS (see: No)']] as const;
/** The card catalogue. Its drawers are not stairs, says the sign, and they do look exactly like stairs. */
export function catalogue(k: TrackKit, down = false): void { // `down`: the paw prints on the carpet walk down the drawers. One looks at the top of the cabinet, so no two boards end at the same height
  const z0 = 84, z1 = 92;
  k.box(72.4, TOPS, z1 - z0, { mat: 'drawers', top: 'planks', at: [0.2, 0, (z0 + z1) / 2], world: true, id: 0.52 });
  k.deco(() => { k.box(73, 1.1, z1 - z0 + 0.9, matte(DARK, [0.2, 0, (z0 + z1) / 2])); k.box(73, 0.8, 1, matte(WALNUT, [0.2, TOPS - 0.71, z0])); });
  const zf = 71.5, d = z0 - zf + 1, cz = zf + d / 2; DRAWERS.forEach(([x1, x0, top, name], i) => { const w = x1 - x0, cx = (x0 + x1) / 2, h = Math.max(5, top - (i ? DRAWERS[i - 1][2] : 0) - 1); // so deep that nobody gets in underneath
    k.box(w - 0.3, h, d, { mat: 'paint', only: 'collision', at: [cx, top - h, cz], surf: { type: 'road', foot: 'paper' } });
    k.deco(() => { const y0 = top - h; k.box(w - 0.7, 0.6, d - 0.3, { mat: 'oak', at: [cx, y0, cz] }); for (const x of [x0 + 0.5, x1 - 0.5]) k.box(0.7, h, d - 0.9, { mat: 'oak', at: [x, y0, cz - 0.45], id: 0.44 }); k.box(w - 1.6, h - 0.9, d - 0.6, { mat: 'cards', top: 'cards', at: [cx, y0 + 0.6, cz] });
      k.box(w + 0.2, h + 0.5, 0.9, gloss(WALNUT, [cx, y0 - 0.15, zf], { round: 0.2 })); k.box(6.4, 2.3, 0.3, metal(BRASS, [cx, top - 3, zf - 0.5])); k.sign({ at: [cx, top - 1.85, zf - 0.68], rot: 180, size: [5.8, 1.7], text: name, fg: INK, bg: PAPER, font: 'serif' }); k.torus(1.1, 0.24, metal(BRASS, [cx, top - 4.1, zf - 0.8], { rot: [90, 0, 0], seg: 14, sides: 6 }));
      k.box(1.6, 0.1, d - 2, matte(RED, [cx + w * 0.3, top - 0.05, cz])); }); });
  // and yet somebody has laid a stair carpet: up the side of every drawer and along its top, held by brass rods, and claws hold in it as well
  const rz = 77.5, rw = 3.2, f = 12 / (rw * 2); let v = 0; const lay = (p: V3, q: V3): void => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * f, s = G.shape(); G.quad(s, [p[0], p[1], rz + rw], [p[0], p[1], rz - rw], [q[0], q[1], rz - rw], [q[0], q[1], rz + rw], down ? [6, -v, -6, -v - L] : [-6, v, 6, v + L]); k.add(s, { mat: 'green6', solid: false, id: 0.31 }); v += L; };
  lay([36, 0.09, 0], [11.98, 0.09, 0]); let low = 0; for (const [x1, x0, top] of DRAWERS) {
    const xf = x1 - 0.02, rod = low + 0.25; lay([xf, low + 0.09, 0], [xf, top + 0.07, 0]); lay([xf, top + 0.07, 0], [x0 + (top === TOPS ? 0.2 : -0.02), top + 0.07, 0]); k.box(0.3, top - low - 0.05, rw * 2 + 0.6, { mat: 'paint', only: 'collision', at: [x1 - 0.2, low, rz], surf: { type: 'scratch', foot: 'cloth' } });
    k.deco(() => { k.cyl(0.2, rw * 2 + 1, metal(BRASS, [xf + 0.2, rod, rz - rw - 0.5], { rot: [90, 0, 0], sides: 8 })); for (const q of [-1, 1]) k.ball(0.36, metal(GOLD, [xf + 0.2, rod, rz + q * (rw + 0.5)], { seg: 8 })); });
    low = top;
  }
  // from the last drawer over to the head of the spiral
  k.quad([-34.8, TOPS, 72.5], [-34.8, TOPS, 84], [-41.6, TOPS, 81], [-39, TOPS, 71], { mat: 'planks', world: true, id: 0.3 });
}

/** An iron stair wound round the pile of returned books. */
export function spiral(k: TrackKit): void {
  const c: V3 = [-65, 0, 68], path = UP.part('foot', 'top'); flight(k, path, { w: 6.8, mat: 'tread', side: 'iron', rise: 0.6, thick: 0.9, nose: BRASS });
  const long = beside(k, path, 7.1, 0), n = long.length; railing(k, long.slice(Math.round(n * 0.1), Math.round(n * 0.87)), { iron: true, post: IRON, wood: BRASS, h: 3 }); railing(k, beside(k, path, -7.1, 0).slice(Math.round(n * 0.16)), { iron: true, post: IRON, wood: BRASS, h: 3 });
  k.cyl(9.5, 26, { mat: 'paint', only: 'collision', at: c, sides: 14, surf: 'slick' });
  k.deco(() => { let y = 0, i = 0; while (y < 27) { const t = 2.4 + ((i * 7) % 4) * 0.35; tome(k, [c[0] + ((i * 5) % 3) - 1, y, c[2] + ((i * 3) % 3) - 1], 15 - (i % 3), 12 - ((i + 1) % 3), t, BINDINGS[(i * 3) % BINDINGS.length], { rot: i * 37 }); y += t; i++; }
    for (let a = 20; a < 330; a += 45) { const x = c[0] + Math.sin(a * RAD) * 27.6, z = c[2] + Math.cos(a * RAD) * 27.6; if (z < 55 || (x > -52 && z < 80)) continue; const h = z < 60 ? 19 : 30; k.cyl(0.55, h, metal(IRON, [x, 0, z], { sides: 8 })); k.ball(1, metal(BRASS, [x, h + 0.6, z], { seg: 9 })); } /* the flock comes over the short one */ });
}

// -------------------------------------------------------------------------------------------------- gallery

/** The floor above the reading tables, its railing toward the hall, and the shelves under the windows. */
export function gallery(k: TrackKit, whole = true): void { // `whole: false` leaves out what stands in the way of the Backside
  const x0 = -62, x1 = X1, w = x1 - x0, cx = (x0 + x1) / 2, z1 = -41, d = z1 - ZS; k.box(w, 2, d, { mat: 'parquet', bottom: 'coffer', at: [cx, GAL - 2, (z1 + ZS) / 2], world: true, id: 0.34 });
  k.deco(() => { for (const [y, h, q, c] of [[-2.6, 0.8, 0.8, DARK], [-1.8, 1.5, 0.45, WALNUT], [-0.54, 0.5, 0.9, BRASS]] as const) { k.box(w + q, h, q, matte(c, [cx, GAL + y, z1 + q / 2])); k.box(q, h, d, matte(c, [x0 - q / 2, GAL + y, (z1 + ZS) / 2])); } });
  const front = (a: number, b: number) => railing(k, [[a, GAL, z1 + 0.1], [(a + b) / 2, GAL, z1 + 0.1], [b, GAL, z1 + 0.1]], {}); front(x0, -53.3); front(-28.6, 4); front(30, x1 - 0.6); railing(k, [[x0, GAL, z1], [x0, GAL, -60], [x0, GAL, ZS + 0.6]], {});
  for (const x of [x0 + 1.5, 47, 89.5, 120]) { k.cyl(1.5, GAL - 2, matte(LIGHTSTONE, [x, 0, z1 - 2], { sides: 14 })); k.deco(() => { k.lathe([[2.6, 0], [2.6, 1], [2, 1.6], [1.6, 2.4]], matte(LIGHTSTONE, [x, 0, z1 - 2], { sides: 14 })); k.lathe([[1.5, 0], [1.8, 0.4], [1.6, 1], [2.6, 2.6], [2.8, 3.4]], matte(LIGHTSTONE, [x, GAL - 5.4, z1 - 2], { sides: 14 })); }); }
  // the quiet room is quiet because of the glass: and nobody hops from here to the clock's landing
  const gx0 = 34.6, bays = 7, gw = (x1 - 0.6 - gx0) / bays; const thick = whole ? 2.2 : 0.7 /* so that nobody is squeezed through it between a wall and an armchair */; k.box(gw * bays, 26, thick, { mat: 'paint', only: 'collision', at: [gx0 + (gw * bays) / 2, GAL, z1 - 0.25 + thick / 2], surf: 'slick' }); k.deco(() => {
    for (let i = 0; i <= bays; i++) { k.box(0.8, 17, 0.8, gloss(DARK, [gx0 + i * gw, GAL, z1 + 0.1])); k.ball(0.75, metal(GOLD, [gx0 + i * gw, GAL + 17.4, z1 + 0.1], { seg: 9 })); if (i === bays) break; const x = gx0 + (i + 0.5) * gw; k.box(gw - 0.8, 12.6, 0.08, { mat: 'lens', at: [x, GAL + 3.4, z1 + 0.1] }); k.tube(lancet(gw - 1.6, 12.4, 4.6, x, GAL + 3.4).map(([a, b]): V3 => [a, b, z1 + 0.1]), 0.26, metal(BRASS, undefined, { sides: 5, straight: true, step: 2 })); k.box(0.3, 12.3, 0.3, metal(BRASS, [x, GAL + 3.4, z1 + 0.1])); }
    for (const y of [3.2, 16]) k.box(gw * bays, 0.6, 0.9, gloss(DARK, [gx0 + (gw * bays) / 2, GAL + y, z1 + 0.1]));
  });
  // a balcony for whoever comes by chandelier, and the shelf that keeps everybody else out of the quiet room
  k.box(26, 2, 16.2, { mat: 'parquet', bottom: 'coffer', at: [17, GAL - 2, z1 + 8], world: true, id: 0.34 }); if (whole) railing(k, [[30.06, GAL, z1 + 0.76], [30.06, GAL, z1 + 8], [30.06, GAL, z1 + 15.6]], {}); railing(k, [[29.6, GAL, z1 + 15.8], [27, GAL, z1 + 15.8], [24.5, GAL, z1 + 15.8]], { ends: false }); k.deco(() => { for (const x of [6.5, 27.5]) k.extrude([[0, 0], [0, 9], [11, 9], [11, 7.6], [4, 5], [1.6, 0]], 1.6, { ...matte(LIGHTSTONE, [x, GAL - 11, z1 + 0.06], { rot: -90 }) }); k.box(27, 0.6, 16.8, metal(BRASS, [17, GAL - 0.75, z1 + 8.2])); });
  // slantwise and without a gap, like everything on the outside of a bend
  if (whole) { const W: [number, number] = [bay(OUT) + 9.5, ZS + 0.4], len = 50.4; k.group({ at: [W[0], GAL, W[1]], rot: -140 }, () => { shelf(k, 0, len, -4.8, 0, 13, { books: 'booksB', back: 'booksR' }); k.box(5.6, 12.4, 0.7, { mat: 'panel', at: [len + 2.6, 0, -0.35], world: true }); });
  slab(k, [W, [bay(OUT) + 14.1, ZS - 3.5], [bay(OUT) + 14.1, ZS + 4.6], [W[0] + 3.1, W[1] + 3.7]], GAL, 13, { mat: 'panel', world: true }); } // as far as the outer edge of the window
  if (whole) bank(k, [[-58.8, -44.5], [-55, -52], [-41.5, -68.7], [-35.6, -72.5], [-31, ZS + 4.5]], 10, { y: GAL, books: ['booksR', 'booksB', 'booksG', 'booksR'], d: 3, fill: [[x0 + 0.5, -46.5], [x0 + 0.5, ZS], [-32, ZS]] });
  if (whole) { shelf(k, -31, -9, ZS, ZS + 4.5, 9.5, { y: GAL, books: 'booksR' }); slab(k, [[-9.2, ZS - 0.2], [bay(OUT) - 14, ZS - 0.2], [-9.2, ZS + 4.6]], GAL, 9.3, { mat: 'panel', world: true }); } shelf(k, bay(5) - 13, bay(5) + 13, ZS, ZS + 4.5, 9.5, { y: GAL, books: 'booksB' }); shelf(k, bay(IN) + 19, bay(7) + 13, ZS, ZS + 4.5, 9.5, { y: GAL, books: 'booksG' });
  slab(k, [[bay(IN) + 14, ZS - 0.2], [bay(IN) + 19, ZS - 0.2], [bay(IN) + 19, ZS + 4.6]], GAL, 9.3, { mat: 'panel', world: true }); bank(k, [[99, ZS + 4.4], [X1, -67.9]], 9.6, { y: GAL, books: ['booksR'], d: 3, fill: [[X1, ZS + 0.5], [104, ZS + 0.5]] }); // and none beside the clock's door
}

/** Out in the evening air: a ledge between two open windows, under the flying buttresses, with the roofs of the town far below. */
export function ledge(k: TrackKit, west?: number, ways: readonly number[] = [OUT, IN]): void { // `west`: how far it goes on beyond the first window; what keeps cats on it there is up to whoever asks
  const x0 = west ?? bay(OUT) - 18, x1 = bay(IN) + 18, cx = (x0 + x1) / 2, w = x1 - x0, zo = -101; k.box(w, 3, ZS - 3 - zo, { mat: 'slab', at: [cx, GAL - 3, (ZS - 3 + zo) / 2], world: true, id: 0.34 }); const deep = 3.2; /* as far as the gallery's floor and no further, or the two flicker */ for (const i of ways) k.box(28.4, 2, deep, { mat: 'slab', at: [bay(i), GAL - 2, ZS - 3.2 + deep / 2], world: true, id: 0.34 });
  // the balustrade swings out of one window and back into the other, and takes everybody along who was looking at the view
  const zr = zo + 0.8, R = 20, turn = 36 * RAD, jx = bay(IN) + 14, jz = ZS - 0.2, bx = jx - Math.sin(turn) * R - (jz - zr - R + Math.cos(turn) * R) / Math.tan(turn), look = { post: LIGHTSTONE, wood: LIGHTSTONE };
  const arc: V3[] = Array.from({ length: 6 }, (_, i): V3 => [bx + Math.sin((turn * i) / 5) * R, GAL, zr + R - Math.cos((turn * i) / 5) * R]), [ex, , ez] = arc[5];
  const bow: V3[] = Array.from({ length: 8 }, (_, i): V3 => { const a = 50 * (1 - i / 7) * RAD; return [35.6 - Math.sin(a) * 44, GAL, zr + 44 - Math.cos(a) * 44]; }); if (west === undefined) railing(k, [[bay(OUT) - 13.8, GAL, ZS - 3], ...bow], look); railing(k, [bow[7], [(35.6 + bx) / 2, GAL, zr], [bx, GAL, zr]], look); const round: V3[] = [...arc, [(ex + jx) / 2, GAL, (ez + jz) / 2], [jx, GAL, jz]]; railing(k, round, look);
  k.sweep(round.map((p) => ({ p })), [[0, 3], [0, 12], [0.4, 12], [0.4, 3]], { mat: 'paint', only: 'collision', surf: 'slick', step: 2 }); // no leaping over that part
  k.box(w, 60, 6, { mat: 'stone', at: [cx, GAL - 63, zo + 5], world: true });
  k.deco(() => {
    k.box(w + 1.4, 1, 2.6, matte(LIGHTSTONE, [cx, GAL - 1.2, zo + 0.4])); for (let x = x0 + 4; x < x1; x += 4.6) k.box(1.5, 2.4, 2, matte(STONE, [x, GAL - 3.6, zo + 0.2]));
    for (let i = 1; i <= 7; i++) { // flying buttresses
      const x = bay(i) - BAY / 2; if (x < x0 - 2 || x > x1 + 2) continue; k.box(5, 78, 6, { mat: 'stone', at: [x, -30, zo - 3.4], world: true }); k.prism(6, 5, 7, matte(LIGHTSTONE, [x, 48, zo - 3.4])); k.cone(1.6, 9, matte(LIGHTSTONE, [x, 52, zo - 3.4], { sides: 8 })); k.ball(1.1, metal(GOLD, [x, 61.6, zo - 3.4], { seg: 9 }));
      const arc: V3[] = Array.from({ length: 8 }, (_, j): V3 => { const a = (j / 7) * 80 * RAD; return [x, 40 + Math.sin(a) * 25, zo - 0.6 + (1 - Math.cos(a)) * 24]; }); k.tube(arc, 1.4, matte(LIGHTSTONE, undefined, { sides: 6, step: 2.5 }));
    }
  });
  k.box(5, 14, 6, { mat: 'paint', only: 'collision', at: [bay(5) - BAY / 2, GAL, zo - 3.4] });
}

/** The town at dusk: one roof after another, down to the haze. */
export function town(k: TrackKit): void {
  k.deco(() => {
    k.box(900, 1, 700, matte('#a05f5a', [40, -62, -440])); const r = k.rng;
    k.prop('house', () => { k.box(16, 30, 20, { mat: 'facade' }); k.prism(18, 11, 21, { mat: 'tiles', at: [0, 30, 0] }); k.box(2.4, 8, 2.4, matte('#9c5b4e', [4, 33, 5])); });
    for (let i = 0; i < 110; i++) { const x = r.range(-330, 420), z = -135 - r.range(0, 1) ** 1.6 * 330, s = r.range(0.85, 1.5); k.place('house', { at: [x, -62 + r.range(-6, 10), z], rot: r.pick([0, 90, 4, 86]), scale: [s, r.range(0.8, 1.15), s], tint: r.pick(['#ffffff', '#f3d2b8', '#e6c0c0', '#ffe2b0']) }); }
    for (let x = -170; x < 260; x += r.range(17, 24)) { const s = r.range(0.85, 1.1); k.place('house', { at: [x, -62 + r.range(-4, 3), -124 - r.range(0, 12)], rot: r.pick([0, 90]), scale: [s, r.range(0.85, 1), s], tint: r.pick(['#ffffff', '#f3d2b8', '#e6c0c0', '#ffe2b0']) }); }
    for (const [x, z, h] of [[-120, -300, 80], [170, -360, 95], [310, -230, 60]] as const) { k.box(16, h, 16, { mat: 'stone', at: [x, -62, z], world: true }); k.cone(12.5, 34, { mat: 'tiles', at: [x, -62 + h, z], sides: 4, rot: 45 }); }
  });
}

// ------------------------------------------------------------------------------------------- stairs and table

/** The grand staircase: one long S from the front door of the clock down to the reading tables. */
export function staircase(k: TrackKit): void {
  const e = UP.at('edge'), path = [...UP.part('front', 'edge', 8.6), { p: [e[0] - 3, e[1], e[2]] as V3, w: 8.6 }]; flight(k, path, { w: 8.6, mat: 'slab', side: 'stoneT', rise: 0.62, thick: 1.7, nose: BRASS });
  k.box(15, 1.9, 34, { mat: 'slab', at: [X1 - 7.5, GAL - 1.95, 0], world: true, id: 0.3 }); // its north corner is shut by a gate, its south corner is where the banister starts: a wide gate, no post in the way
  railing(k, [[X1 - 0.6, GAL, 16.7], [X1 - 14.4, GAL, 16.7]], {}); railing(k, [[X1 - 0.6, GAL, -16.7], [X1 - 14.4, GAL, -16.7]], {});
  const down = [...UP.part('landing', 'edge', 8.6), path[path.length - 1]]; railing(k, beside(k, down, 8.3).slice(4), { post: LIGHTSTONE }); railing(k, beside(k, down, -8.3).slice(1), { post: LIGHTSTONE });
  k.deco(() => { for (const z of [-10, 10]) { k.cyl(1.6, GAL - 2, matte(LIGHTSTONE, [X1 - 6, 0, z], { sides: 14 })); k.lathe([[1.6, 0], [1.9, 0.5], [2.8, 2.6], [2.8, 3.6]], matte(LIGHTSTONE, [X1 - 6, GAL - 5.5, z], { sides: 14 })); } });
  for (const [x, z, y] of [[74.5, -28, 16.6], [35, -50, 9.2], [35, -62, 9.2]] as const) { k.cyl(1.7, y, matte(LIGHTSTONE, [x, 0, z], { sides: 14 })); k.deco(() => k.lathe([[2.8, 0], [2.8, 1], [2, 1.8]], matte(LIGHTSTONE, [x, 0, z], { sides: 14 }))); }
}

/** One of the green lamps every library has, as tall as a tree. Stands at the edge of the table and leans over it (+x). */
export function bankersLamp(k: TrackKit, at: V3, rot: number, o: { h?: number; reach?: number; light?: boolean } = {}): void {
  const h = o.h ?? 11, r = o.reach ?? 6.5; k.group({ at, rot }, () => {
    k.cyl(1.8, 0.9, { ...metal(BRASS, undefined, { sides: 18 }) }); k.cyl(0.5, h * 0.7, { mat: 'metal', only: 'collision', at: [0, 0.9, 0], sides: 8 });
    k.deco(() => { k.lathe([[1.8, 0.9], [1.1, 1.3], [0.5, 2], [0.42, 3]], metal(GOLD, undefined, { sides: 16 })); k.tube([[0, 2.6, 0], [0, h * 0.66, 0], [r * 0.24, h * 0.96, 0], [r * 0.7, h, 0], [r, h - 0.5, 0]], 0.42, metal(BRASS, undefined, { sides: 8 })); k.group({ at: [r - 5.5, h - 2.4, 0], rot: [90, 90, 0] }, () => k.cyl(3, 11, { mat: 'shade', arc: 180, open: true, sides: 14, rot: 90 })); for (const x of [-5.6, 5.4]) k.group({ at: [r + x, h - 2.4, 0], rot: [90, 90, 0] }, () => k.cyl(3.1, 0.25, metal(BRASS, undefined, { arc: 180, sides: 14, rot: 90 }))); k.cyl(0.55, 9, lamp('#ffeeb0', [r - 4.5, h - 2.3, 0], { rot: [90, 90, 0], sides: 8 })); k.cyl(0.07, 2.2, metal(GOLD, [r + 3.6, h - 4.8, 0], { sides: 4 })); k.ball(0.3, metal(GOLD, [r + 3.6, h - 4.9, 0], { seg: 7 })); });
    if (o.light !== false) k.light([r, h - 4, 0], '#ffdf8e', { intensity: 1.5, radius: 24 });
  });
}

/** The long reading table: a road of oak and green leather between lamps and chair backs. */
export function readingTable(k: TrackKit, back = false): void {
  const x0 = -52, x1 = 12, cx = (x0 + x1) / 2, cz = -56; k.box(x1 - x0, 1.1, 20, { mat: 'oak', at: [cx, TABLE - 1.1, cz], round: 0.35, uvRot: 90 }); const cloth = TOP.part('table', 'tableEnd'); runner(k, back ? cloth.reverse() : cloth, { mat: 'green6', w: 6 });
  k.deco(() => { for (const z of [-8, 8]) k.box(x1 - x0 - 3, 1.3, 0.7, gloss(WALNUT, [cx, TABLE - 2.3, cz + z])); for (const x of [x0 + 1.7, x1 - 1.7]) k.box(0.7, 1.3, 16, gloss(WALNUT, [x, TABLE - 2.3, cz])); });
  for (const x of [x0 + 2.4, cx, x1 - 2.4]) for (const z of [-7.4, 7.4]) k.lathe([[0.9, 0], [1.3, 0.7], [0.7, 1.4], [1.1, 2.6], [1.25, 4.2], [0.8, 5.1], [1.2, 5.6], [1.2, TABLE - 1.1]], gloss(WALNUT, [x, 0, cz + z], { sides: 12 }));
  k.prop('chair', () => { for (const x of [-2.7, 2.7]) { k.box(0.7, 15, 0.7, gloss('#ffffff', [x, 0, 0])); k.box(0.7, 5.4, 0.7, gloss('#ffffff', [x, 0, 5.6])); k.ball(0.55, metal(GOLD, [x, 15.4, 0], { seg: 8 })); } k.box(6.4, 0.8, 6.6, gloss('#ffffff', [0, 5, 2.8])); k.box(5.8, 0.7, 6, matte(BURGUNDY, [0, 5.7, 2.9], { round: 0.3 })); k.box(5.2, 2.2, 0.5, gloss('#ffffff', [0, 12.6, 0])); k.box(5.2, 1, 0.5, gloss('#ffffff', [0, 8.2, 0])); for (const x of [-1.5, 0, 1.5]) k.box(0.6, 4, 0.36, gloss('#ffffff', [x, 9, 0])); });
  for (const x of [-41, -29, -17, -5, 6]) k.place('chair', { at: [x, 0, cz - 13.8], rot: 0, tint: WALNUT }); // pushed back, so that their legs are out of the way of whoever runs underneath
  // towards the hall they stand shoulder to shoulder: the finish line is just over there, and nobody leaves the table early
  [1.5, -2, 0.5, 2.5, -1, 2, -2.5, 1, -1.5, 2].forEach((r, i) => k.place('chair', { at: [-48.8 + i * 6.3, 0, cz + 11.6 + (i % 3) * 0.14], rot: 180 + r, tint: WALNUT })); k.box(64, GAL - 2, 0.9, { mat: 'paint', only: 'collision', at: [-20.6, 0, cz + 11.7], surf: 'slick' });
  [[4, -1], [-12, 1], [-28, -1], [-44, 1]].forEach(([x, s]) => bankersLamp(k, [x, TABLE, cz + s * 8.5], s > 0 ? 90 : -90, { h: 12, reach: 8 }));
}

/** Glass cases between the reading room and the hall, from the last chair to the poet: one sees everything through them and gets nowhere. */
export function exhibits(k: TrackKit): void {
  const A: [number, number] = [-54.6, -39], B: [number, number] = [-81.6, -30.4], n = 3, dx = (B[0] - A[0]) / n, dz = (B[1] - A[1]) / n, w = Math.hypot(dx, dz) - 0.25, rot = Math.atan2(-dz, dx) / RAD, D = 4.6;
  const label = ['EXHIBIT A\nA BOX. DO NOT SIT.', 'EXHIBIT B\nHAIRBALL, c. 1703', 'EXHIBIT C\nTHE RED DOT (ESCAPED)'];
  for (let i = 0; i < n; i++) k.group({ at: [A[0] + dx * (i + 0.5), 0, A[1] + dz * (i + 0.5)], rot }, () => {
    k.box(w + 0.3, 16.6, D, { mat: 'paint', only: 'collision', surf: 'slick' }); k.deco(() => {
      k.box(w, 0.9, D + 0.5, matte(DARK)); k.box(w - 0.3, 4.1, D, { mat: 'panel', at: [0, 0.9, 0], world: true }); k.box(w, 0.5, D + 0.4, gloss(WALNUT, [0, 5, 0])); k.box(w - 0.8, 0.2, D - 0.7, matte('#7d2b3f', [0, 5.5, 0]));
      for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.36, 9.3, 0.36, metal(BRASS, [x * (w / 2 - 0.2), 5.5, z * (D / 2 - 0.2)])); for (const z of [-1, 1]) k.box(w - 0.6, 9.2, 0.08, { mat: 'lens', at: [0, 5.5, z * (D / 2 - 0.2)] }); for (const x of [-1, 1]) k.box(0.08, 9.2, D - 0.6, { mat: 'lens', at: [x * (w / 2 - 0.2), 5.5, 0] });
      for (const s of [-1, 1]) { k.box(w, 0.9, 0.7, gloss(WALNUT, [0, 14.7, s * (D / 2 - 0.1)])); k.box(0.7, 0.9, D - 0.9, gloss(WALNUT, [s * (w / 2 - 0.35), 14.7, 0])); k.box(w - 2, 0.2, 0.3, lamp('#ffe9b0', [0, 14.4, s * (D / 2 - 0.6)])); } k.box(w - 1, 0.08, D - 1, { mat: 'lens', at: [0, 15.2, 0] });
      if (i === 0) { const c = '#c89a62'; k.box(4.6, 0.2, 3, matte(c, [0, 5.7, 0])); for (const z of [-1.5, 1.5]) { k.box(4.6, 2.3, 0.16, matte(c, [0, 5.7, z])); k.box(4.6, 0.12, 1.3, matte('#d9ae78', [0, 7.75, z * 1.42], { rot: [z > 0 ? 24 : -24, 0, 0] })); } for (const x of [-2.3, 2.3]) k.box(0.16, 2.3, 3, matte(c, [x, 5.7, 0])); }
      else { k.box(3.4, 1.1, 2.6, matte(i === 1 ? '#3f5a92' : '#a83a3c', [0, 5.7, 0], { round: 0.5 })); for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) k.ball(0.28, metal(GOLD, [x, 6.2, z], { seg: 7 })); }
      if (i === 1) { k.ball(1.15, matte('#8a6a4c', [0, 7.5, 0], { scale: [1.35, 0.85, 1], seg: 12 })); for (let j = 0; j < 9; j++) { const a = j * 2.4, y = 7.1 + (j % 4) * 0.3; k.tube([[Math.cos(a) * 1.2, y, Math.sin(a) * 0.9], [Math.cos(a + 0.4) * 1.7, y + 0.35, Math.sin(a + 0.4) * 1.3], [Math.cos(a + 0.9) * 1.6, y + 0.8, Math.sin(a + 0.9) * 1.1]], 0.07, matte('#6d5038', undefined, { sides: 4 })); } }
      if (i === 2) { k.torus(1.1, 0.13, metal(GOLD, [0, 6.85, 0], { seg: 20, sides: 6 })); k.box(2.6, 2.4, 0.08, { mat: 'lens', at: [2.4, 5.9, 1], rot: [0, 20, -38] }); }
      for (const s of [-1, 1]) { k.box(w - 2, 2.1, 0.2, metal(BRASS, [0, 1.9, s * (D / 2 + 0.05)])); k.sign({ at: [0, 2.95, s * (D / 2 + 0.18)], rot: s > 0 ? 0 : 180, size: [w - 2.4, 1.8], text: label[i], fg: INK, bg: PAPER, font: 'serif' }); }
    });
  });
  k.spectator([A[0] + dx * 0.5, 6, A[1] + dz * 0.5], rot + 14, { pose: 'loaf', coat: 3 }); // of course somebody sits in it
  plant(k, [-54, 0, -43.1], { kind: 'monstera', scale: 1.6 }); k.box(2.2, 16.4, 6, { mat: 'paint', only: 'collision', at: [-53.4, 0, -42.2], surf: 'slick' });
  // the dot, at large. Nobody has ever caught it
  k.mover('dot', { solid: false, motion: (t, p, q) => { const a = t * 0.9, j = Math.sin(t * 0.37) > 0.55 ? Math.sin(t * 23) * 0.35 : 0; p.set(-97.5 + Math.sin(a * 1.31) * 4.6 + Math.sin(a * 3.7) * 1.2 + j, 0.09, -31 + Math.cos(a * 0.83) * 9 + Math.sin(a * 2.9) * 1.6); q.identity(); }, build: () => { k.cyl(0.55, 0.05, lamp('#ff2a2a', undefined, { sides: 14 })); } });
}

// -------------------------------------------------------------------------------------------- the last corner

/** Catullus, poet, in marble. Somebody lent him reading glasses. He shakes his head at everyone who comes round the corner, until the clock strikes. */
export function bust(k: TrackKit, yaw = 118, polished = false): void { // `polished`: no claws hold in him, so nobody runs along his pedestal instead of round the corner
  const c: V3 = [-88, 0, -28], m = '#fff2de', M = (at?: V3, o = {}) => gloss(m, at, { id: 0.44, ...o }); k.cyl(9, 1.5, matte(STONE, c, { sides: 8 })); k.cyl(7, 9, { mat: 'slab', at: [c[0], 1.5, c[2]], sides: 8, surf: polished ? 'slick' : undefined }); k.cyl(8, 1.4, matte(LIGHTSTONE, [c[0], 10.5, c[2]], { sides: 8 })); k.cyl(6, 26, { mat: 'paint', only: 'collision', at: [c[0], 11, c[2]], surf: polished ? 'slick' : undefined });
  k.deco(() => k.group({ at: [c[0], 11.9, c[2]], rot: yaw }, () => { // shoulders and toga
    k.lathe([[3.6, 0], [4, 0.7], [2.6, 1.6], [2.6, 2.6]], M()); k.ball(6.4, M([0, 7.4, -0.2], { scale: [1.16, 0.86, 0.74], seg: 26 })); k.cyl(3.5, 5, M([0, 10.6, 0], { r2: 3, sides: 20 })); k.ball(2.6, M([0, 8.6, 3.4], { squash: 1.2, seg: 14 }));
    for (const [y, r, t] of [[10.6, 0.95, 0], [8.7, 1.05, 0.5], [6.5, 1.1, 0.9]] as const) k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = -1.35 + (i / 8) * 2.7; return [Math.sin(a) * (6.2 + t), y - 3.4 * Math.sin((i / 8) * Math.PI) * (0.6 + t * 0.4) + (i / 8) * 1.6, Math.cos(a) * (4.4 + t) - 0.2]; }), r, M(undefined, { sides: 8, id: 0.47 + t * 0.03 }));
    k.cyl(1.5, 0.7, metal(GOLD, [5.7, 11.2, 2.4], { rot: [70, 50, 0], sides: 14 }));
  }));
  k.mover('catullus', { solid: false, motion: (t, p, q, ctx) => { // no, no, no; and then, after all, yes
    const f = ctx.finalT < 0 ? 0 : Math.min(1, ctx.finalT / 2), a = (yaw + Math.sin(t * 1.15) * 24 * (1 - f)) * RAD * 0.5, b = (4 + Math.sin(t * 5.2) * 11 * f) * RAD * 0.5, s1 = Math.sin(b), c1 = Math.cos(b), s2 = Math.sin(a), c2 = Math.cos(a); p.set(c[0], 30.4, c[2]); q.set(s1 * c2, c1 * s2, -s1 * s2, c1 * c2);
  }, build: () => {
    k.ball(6.1, M(undefined, { scale: [1.04, 0.92, 0.96], seg: 30 })); for (const q of [-1, 1]) {
      k.cone(2.7, 5, M([q * 3.7, 3.4, -0.4], { rot: [-6, 0, -q * 20], sides: 12 })); k.cone(1.6, 3.4, matte('#e7c4ad', [q * 3.75, 3.6, 0.75], { rot: [-6, 0, -q * 20], sides: 10 })); k.ball(2.15, M([q * 1.65, -2.1, 4.7], { squash: 0.82, seg: 16 })); k.ball(1.5, M([q * 2.7, 0.75, 4.75], { squash: 0.9, seg: 14, id: 0.5 })); k.cyl(1.52, 0.12, matte('#b99a7c', [q * 2.7, 0.5, 4.8], { rot: [6, 0, 0], sides: 16 })); // lids, half shut: he has read worse
      k.tube([[q * 1.5, 3.1, 5], [q * 2.9, 3.4, 4.7], [q * 4.2, 2.6, 3.9]], 0.42, M(undefined, { sides: 6 })); k.torus(2.35, 0.34, metal(GOLD, [q * 2.75, 0.5, 6.7], { rot: [90, 0, 0], seg: 26, sides: 7 })); k.cyl(2.2, 0.08, { mat: 'lens', at: [q * 2.75, 0.5, 6.66], rot: [90, 0, 0], sides: 20 }); k.tube([[q * 5, 0.8, 6.6], [q * 6.5, 1.2, 4], [q * 6.2, 1.3, -1]], 0.24, metal(GOLD, undefined, { sides: 5 }));
      for (const y of [-1.5, -2.3]) k.tube([[q * 3, y, 5.6], [q * 5.6, y + 0.5, 5.4], [q * 8, y + 0.2, 4]], 0.13, M(undefined, { sides: 4 }));
    }
    k.ball(1.5, M([0, -3.7, 4.2], { seg: 12 })); k.ball(0.85, matte('#e0b8a2', [0, -1.1, 6.6], { scale: [1.2, 0.72, 0.8], seg: 10 })); k.box(1.2, 0.34, 0.34, metal(GOLD, [0, 0.8, 6.9]));
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + 0.14, up = i % 2; if (Math.cos(a) > 0.97) continue; k.cone(0.75, 2.5, metal(GOLD, [Math.sin(a) * 5.6, 3 + up * 0.5, Math.cos(a) * 5.3], { rot: [64, (a * 180) / Math.PI + (Math.sin(a) > 0 ? -52 : 52), 0], scale: [1, 1, 0.4], sides: 6 })); }
  } });
  k.deco(() => { for (let i = 0; i < 8; i++) k.group({ at: c, rot: i * 45 + 22.5 }, () => k.sign({ at: [0, 6, 6.53], size: i % 2 ? [4.8, 2.4] : [4.9, 1.7], text: i % 2 ? 'PLEASE DO\nNOT PET\nTHE POET' : 'CATULLUS', fg: INK, font: 'serif' })); });
  // the inside of the corner: soft, thick and forbidden. Straight across costs more than it saves, unless you come with a boost
  k.mat('shag', { color: '#6a58a4', scale: 1, foot: 'cloth', surf: { type: 'rough', foot: 'cloth' }, glsl: `vec2 p = wpos.xz - vec2(-88., -28.); float r = length(p), a = atan(p.x, p.y), n = noise(p*vec2(1.7, 1.7))*.55 + noise(p*4.3)*.45, wob = r + (n - .5)*.9;
    vec3 rim = ${vec('#f1dcae')}; albedo = mix(albedo, rim, smoothstep(15.3, 15.5, wob)*smoothstep(16.6, 16.4, wob)); albedo = mix(albedo, rim, smoothstep(.62, .7, sin(a*12.) - abs(wob - 12.6)*1.1 + .4)*.9); albedo *= .74 + .5*n;
    float t = a*14.2/1.5, sd = mod(floor(t), 2.)*2. - 1.; vec2 q = vec2(r - 14.2 - sd*.45, (fract(t) - .5)*1.5)/2.6; float w = fwidth(q.x) + .008, paw = ${PAW('q')}; albedo = mix(albedo, ${vec('#5a3a30')}, smoothstep(w, -w, paw)*.85*step(p.x, -1.));` });
  k.group({ at: c }, () => { k.lathe([[17.6, 0.07], [8.6, 0.07]], { mat: 'shag', sides: 56, id: 0.38 }); k.deco(() => { k.torus(17.6, 0.2, matte('#4d3f7e', [0, 0.05, 0], { seg: 56, sides: 5 })); }); });
  notice(k, [-77.4, 6.6, -37.4], 118, 'KEEP OFF\nTHE RUG', [6.6, 3.6], { post: 4.2, back: 'WHO DID\nTHIS?' });
}

/** The foot of the spiral is in full view of the finish line, and that is as close as one gets: twelve years of unpaid fines stand between the pillar, the feet of the bridge and the stairs. */
export function fines(k: TrackKit): void {
  const h = 11, z0 = 34.8, z1 = 38.3, row = { trim: 0.12, solid: false, ends: true }; shelf(k, -50, -40.1, z0, z1, h, { ...row, books: 'booksG', back: 'booksB' }); shelf(k, -70, -54.4, z0, z1, h, { ...row, books: 'booksB', back: 'booksR' });
  k.group({ at: [-70, 0, z0], rot: 180 - 42 }, () => shelf(k, 0, 10.4, -3.5, 0, h + 0.06, { ...row, books: 'booksR', back: 'booksG' })); slab(k, [[-34, z0], [-70, z0], [-77.7, 41.8], [-75.4, 44.4], [-68.7, z1], [-34, z1]], 0, h, { mat: 'paint', only: 'collision', surf: 'slick' });
  k.box(3.4, TOPS - 0.5, 3.6, { mat: 'panel', at: [-29.6, 0, 38], world: true, surf: 'slick' }); // the crack between the pillar and the tall shelf
  slab(k, [[-34.9, 34.7], [-34.9, 38.3], [-27.9, 38.3], [-27.9, 33.4], [-29.6, 34.7]], 0, TOPS - 0.2, { mat: 'paint', only: 'collision', surf: 'slick' }); // and neither pillar nor shelf is a ladder there
  k.deco(() => { for (const [x, w] of [[-52.2, 4.4], [-37.6, 5]]) { k.box(w, h - 0.7, 2.4, { mat: 'panel', at: [x, 0, (z0 + z1) / 2], world: true }); k.box(w, 0.6, 3.2, gloss(WALNUT, [x, h - 0.7, (z0 + z1) / 2])); } }); // behind the feet of the bridge
  // and nobody gets in under the steps from the other side
  k.group({ at: [-65, 0, 68], rot: 110 }, () => {
    k.box(18, 3.7, 0.8, { mat: 'panel', at: [18, 0, 0], world: true, surf: 'slick' }); k.box(3.9, 9, 2, { mat: 'panel', at: [11, 0, 0], world: true, surf: 'slick' }); k.deco(() => { k.box(4.3, 0.6, 2.4, gloss(WALNUT, [11, 9, 0])); k.box(18, 0.5, 1.2, gloss(DARK, [18, 0, 0])); k.box(4, 2.8, 0.3, gloss('#1d5a48', [18.4, 0.5, -0.45])); k.ball(0.24, metal(GOLD, [17, 1.8, -0.75], { seg: 7 })); });
    k.sign({ at: [23, 2, -0.46], rot: 180, size: [4.6, 2], text: 'CUPBOARD\n(TAKEN)', fg: INK, bg: PAPER, font: 'serif' });
  });
  notice(k, [-62.6, h + 3.6, z0 + 1.6], 204, 'TO THE STAIRS:\nONCE ROUND THE WORLD', [11, 3.6], { post: 1.4, back: 'YOU ARE HERE.\nWELL DONE.' });
}

/** What Catullus has written so far, left on his rug: too high to leap and too shiny to climb, so that there is nothing to be won by hopping over that corner of it. */
export function verses(k: TrackKit): void {
  const l = 8.6, d = 13; k.group({ at: [-95, 0, -18.6], rot: 53 }, () => {
    k.box(l, 8.4, d, { mat: 'paint', only: 'collision', surf: 'slick' }); let y = 0;
    for (const [t, c, title, rot, w] of [[3.1, '#3f5a92', 'COLLECTED WORKS', 0, 0], [2.6, '#a83a3c', 'UNCOLLECTED WORKS', 4, 0.8], [2.7, '#2f7463', 'ODES TO A LAP', -5, 1.3]] as const) { tome(k, [0, y, 0], l - w, d - w, t, c, { rot, title, solid: false }); y += t; }
  });
}

/** The road goes on: the carpet on the hall floor, up in the gallery, on the ledge, and to the bust and home. */
/** A hand's breadth further, under the edge of the stair carpet: otherwise a bright hairline shows between the two. */
const tuck = (p: Step[]): Step[] => { const e = p[p.length - 1], a = p[p.length - 2].p, b = e.p, l = 0.25 / Math.hypot(b[0] - a[0], b[2] - a[2]); return [...p, { ...e, p: [b[0] + (b[0] - a[0]) * l, b[1], b[2] + (b[2] - a[2]) * l] }]; };
export function carpets(k: TrackKit): void { runner(k, tuck(UP.part('line', 'foot'))); runner(k, tuck(UP.part('top', 'wheel').slice(0, -10).reverse()).reverse()); runner(k, tuck(UP.part('wheel2', 'front').slice(9))); const green = (...p: V3[]) => runner(k, p.map((q) => ({ p: q, w: 3 })), { mat: 'green3', w: 3, lift: 0.1 }); green([80, 0, 59], [57, 0, 59], [34, 0, 59]); green([140, GAL, -3], [127, GAL, -5.6], [118, GAL, -8.6], [112, GAL, -11]); green([140, GAL, 5.4], [127, GAL, 9], [112, GAL, 11.8]); // red is the road; green is everything the notices are about
  runner(k, [{ p: [22, 0, -56], w: 6 }, { p: [-30, 0, -56], w: 6 }, { p: [-72, 0, -56], w: 6 }, ...HOME.part('floor', 'home'), { p: [-70, 0, 0], w: 6 }, { p: [-55, 0, 0], w: 6 }, { p: [-45, 0, 0], w: 6 }]); }
