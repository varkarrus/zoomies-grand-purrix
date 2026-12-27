// TOMB OF BASTET: finery. Painted borders, inlays and paw prints on every road, servants with fans, famous weighings on the walls of the well, and her breakfast. Nothing in here can be touched.
import type { Hex, V3 } from '../../core/types.ts';
import { shape, vert } from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { flat, line, panel, servant } from './tomb_art.ts';
import { CARN, CREAM, GOLD, INKY, LAPIS, LINEN, TURQ, paint, sunbeam } from './tomb_look.ts';
import * as P from './tomb_plan.ts';

const { F, EAST, TOP, STAIR, GOD } = P;
type Q = [number, number];

export function dressMats(k: TrackKit): void {
  // a border as on the edge of a papyrus: triangles in three colours between two gold lines. u = 0..1 across, v along, in widths; far away it melts into one tone instead of flickering
  k.mat('trim', { color: '#ffffff', scale: 1, glsl: `float id = mod(floor(uv.y), 3.), f = abs(fract(uv.y) - .5)*2., x = uv.x, d = fwidth(uv.y), w = d*1.2 + .02;
    vec3 tri = id < .5 ? vec3(.46,.065,.03) : id < 1.5 ? vec3(.93,.79,.52) : vec3(.045,.4,.33); vec3 c = mix(vec3(.02,.1,.28), tri, smoothstep(w, -w, f - 1. + (x - .16)/.62)*step(.16, x));
    c = mix(c, vec3(.24,.23,.24), smoothstep(.45, 1.5, d)); c = mix(c, vec3(.86,.43,.05), step(x, .13) + step(.87, x)); albedo = c; emissive += c*.13;` });
  // a lotus rosette with a paw in the middle, let into the floor. uv = -1..1
  k.mat('rosette', { color: '#ffffff', scale: 1, ink: 0, glsl: `float r = length(uv), n = atan(uv.x, uv.y)*12./6.2831853, p = abs(fract(n) - .5)*2., id = mod(floor(n), 2.);
    vec3 gold = vec3(.82,.43,.09), cream = vec3(.9,.76,.5), c = vec3(.05,.13,.27); float e = .88 - .3*p*p; if (r > .34 && r < e && p < .88) c = id < .5 ? vec3(.44,.1,.05) : vec3(.07,.33,.28); if (r > .34 && r < e - .1 && p < .14) c = cream;
    if (r > .93 || abs(r - .33) < .035) c = gold; if (r < .295) c = cream; vec2 q = uv*vec2(1., -1.); float paw = length((q - vec2(0., .06))*vec2(1., 1.25)) - .125; for (float i = -1.5; i < 2.; i += 1.) paw = min(paw, length((q - vec2(i*.092, -.105 + abs(i)*.036))*vec2(1.25, 1.)) - .052);
    if (paw < 0.) c = vec3(.35,.12,.05); albedo = c; emissive += c*.12;` });
  k.mat('inlay', { color: '#ffffff', ink: 0, glsl: 'emissive += albedo*.15;' }); // tinted per shape
}

// ------------------------------------------------------------------------------------------------ the road

/** The painted border on both edges of a road. */
export function edging(k: TrackKit, frames: Frame[], width = 1.3, inset = 0.25, lift = 0.05): void {
  for (const side of [-1, 1]) {
    const s = shape(); frames.forEach((f, i) => {
      for (const q of side > 0 ? [0, 1] : [1, 0]) { const x = side * (f.w - inset - width * (1 - q)); vert(s, f.pos.x + f.right.x * x + f.up.x * lift, f.pos.y + f.right.y * x + f.up.y * lift, f.pos.z + f.right.z * x + f.up.z * lift, f.up.x, f.up.y, f.up.z, q, f.s / width); }
      if (i) { const j = i * 2; s.i.push(j - 2, j - 1, j + 1, j - 2, j + 1, j); }
    }); k.add(s, { mat: 'trim', solid: false });
  }
}
/** The same border along a wall. Seen from the front, `a` is on the left ([x, z]). */
export function frieze(k: TrackKit, a: Q, b: Q, y: number, h: number): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) / h, nx = -(b[1] - a[1]) / (L * h), nz = (b[0] - a[0]) / (L * h), s = shape();
  vert(s, a[0], y, a[1], nx, 0, nz, 0, 0); vert(s, b[0], y, b[1], nx, 0, nz, 0, L); vert(s, b[0], y + h, b[1], nx, 0, nz, 1, L); vert(s, a[0], y + h, a[1], nx, 0, nz, 1, 0); s.i.push(0, 1, 2, 0, 2, 3); k.add(s, { mat: 'trim', solid: false });
}
function medallion(k: TrackKit, f: Frame, r: number, dir: number, lift = 0.045): void {
  const s = shape(), at = (x: number, z: number): void => { const p = (c: 'x' | 'y' | 'z') => f.pos[c] + f.right[c] * x * r * dir + f.up[c] * lift + f.tan[c] * z * r * dir; vert(s, p('x'), p('y'), p('z'), f.up.x, f.up.y, f.up.z, x, z); };
  const n = 36; at(0, 0); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; at(Math.cos(a), Math.sin(a)); if (i) s.i.push(0, i, i + 1); } k.add(s, { mat: 'rosette', solid: false }); // round, or its corners cast shadows
}
/** Four thousand years of the same shortcut: paw prints worn into the stone, along the line one ought to take. */
function trail(k: TrackKit, frames: Frame[], from: number, to: number, phase: number, tint: Hex): void {
  let i = 0, j = 0; for (let s = from; s < to; s += 2.5) {
    while (j < frames.length - 1 && frames[j].s < s) j++; const f = frames[j], a = frames[Math.max(0, j - 6)].tan, b = frames[Math.min(frames.length - 1, j + 6)].tan, bend = Math.max(-1, Math.min(1, (a.z * b.x - a.x * b.z) * 2.2)), e = s - f.s; // + = turns left
    const x = -bend * f.w * 0.36 + Math.sin(s * 0.045 + phase) * 1.2 + (i++ & 1 ? 0.62 : -0.62); k.place('pawmark', { at: [f.pos.x + f.right.x * x + f.up.x * 0.06 + f.tan.x * e, f.pos.y + f.right.y * x + f.up.y * 0.06 + f.tan.y * e, f.pos.z + f.right.z * x + f.up.z * 0.06 + f.tan.z * e], rot: [(-Math.asin(f.tan.y) * 180) / Math.PI, (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, 0], tint, solid: false });
  }
}
function pawmark(k: TrackKit, dir: number): void {
  k.prop('pawmark', () => {
    const oval = (x: number, z: number, rx: number, rz: number, n: number): void => { const s = shape(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; vert(s, x + Math.sin(a) * rx, 0, z + Math.cos(a) * rz, 0, 1, 0, 0, 0); if (i > 1) s.i.push(0, i - 1, i); } k.add(s, { mat: 'inlay', solid: false }); };
    oval(0, -0.1 * dir, 0.42, 0.33, 14); for (const [x, z] of [[-0.46, 0.32], [-0.17, 0.52], [0.17, 0.52], [0.46, 0.32]]) oval(x * dir, z * dir, 0.13, 0.19, 10);
  }, { shadow: false });
}

/** `dir`: -1 = the paws walk the other way, as they do on the Backside. */
export function roads(k: TrackKit, r: { hall: Road; chamber: Road; well: Road; dunes: Road }, dir: 1 | -1 = 1): void {
  pawmark(k, dir); const OUT = '#d9ab68', IN = '#bb8145';
  const straight = (a: V3, b: V3, w: number): Frame[] => k.curve([{ p: a, w }, { p: b, w }], { step: 3 }).frames;
  const avenue = straight([0, 0, -20], [0, 0, P.DOOR - 2], 9), blades = straight([-2, F + 0.1, 232], [-2, F + 0.1, 316], 8);
  const slim = r.well.frames.filter((f) => f.s < r.well.length - 1); // its left edge has an inlay of its own
  edging(k, avenue); edging(k, blades, 1.2, 0.2); edging(k, r.hall.frames, 1.2); edging(k, r.chamber.frames.slice(2), 1.3); edging(k, r.dunes.frames.filter((f) => f.s > 3), 1.3); edging(k, slim, 1.1, 0.2);
  trail(k, avenue, 26, 100, 0, OUT); trail(k, r.hall.frames, 6, r.hall.length - 3, 1, IN); trail(k, r.chamber.frames, 14, r.chamber.length - 6, 2, IN); trail(k, slim, 6, r.well.length - 8, 0.5, IN); trail(k, r.dunes.frames, 4, r.dunes.length - 3, 3, OUT);
  for (const s of [10, 45, 63]) medallion(k, avenue[Math.round(s / 3)], s === 45 ? 5.6 : 4.4, dir); // round the start and in front of the boxes
  for (const [road, s, q] of [[r.hall, 62, 4.6], [r.chamber, 104, 4.8], [r.chamber, r.chamber.length - 12, 5], [r.well, 67, 4.2], [r.dunes, 72, 5], [r.dunes, 160, 5], [r.dunes, 236, 5]] as const) medallion(k, road.at(s), q, dir);
  // the great steps wear a carpet, held down by golden rods
  const n = 40, h = TOP / n, d = (STAIR[0] - STAIR[1]) / n, low = Math.max(h / 2, h - 0.35), w = 4.4, lift = 0.05; for (let i = 0; i < n; i++) {
    const y = h * (i + 1) - low + lift, z = STAIR[1] + d * i - lift, s = shape(), u = i * (h + d); // tread and riser
    for (const [y0, z0, y1, z1, ny, nz, v0, v1] of [[y - h, z, y, z, 0, -1, u, u + h], [y, z, y, z + d, 1, 0, u + h, u + h + d]] as const) { const b = vert(s, EAST + w, y0, z0, 0, ny, nz, -w, v0); vert(s, EAST - w, y0, z0, 0, ny, nz, w, v0); vert(s, EAST - w, y1, z1, 0, ny, nz, w, v1); vert(s, EAST + w, y1, z1, 0, ny, nz, -w, v1); s.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    k.add(s, { mat: 'runner', solid: false, id: 0.42 }); if (i % 4 === 0) k.box(w * 2 + 0.8, 0.16, 0.16, { mat: 'gold', at: [EAST, y - h + 0.02, z - 0.1], solid: false });
  }
}

// ------------------------------------------------------------------------------------------------ people

/** Servants as they really were: seven high, two hands, and both of them busy. */
export function people(k: TrackKit): void {
  const body = (skin: Hex, trim: Hex): void => {
    for (const s of [-1, 1]) { k.cyl(0.3, 2.6, { ...paint(skin, [s * 0.42, 0.1, s * 0.15]), r2: 0.42, sides: 7 }); k.box(0.5, 0.26, 1, { ...paint(skin, [s * 0.42, 0, s * 0.15 + 0.22]), round: 0.12 }); }
    k.lathe([[1.15, 1.7], [0.98, 2.9], [0.74, 3.8]], { ...paint(LINEN, [0, 0, 0]), sides: 10, scale: [1, 1, 0.8] }); k.cyl(0.76, 0.26, { mat: 'gold', at: [0, 3.66, 0], sides: 10, scale: [1, 1, 0.82] });
    k.lathe([[0.7, 3.8], [0.98, 5], [0.9, 5.4], [0.3, 5.75], [0.28, 6]], { ...paint(skin, [0, 0, 0]), sides: 10, scale: [1, 1, 0.68] }); k.lathe([[1.24, 4.72], [1.2, 5.1], [1.02, 5.5], [0.44, 5.86]], { ...paint(trim, [0, 0, 0]), sides: 12, scale: [1, 1, 0.76] });
    k.ball(0.64, { ...paint(skin, [0, 6.5, 0.08]), scale: [0.92, 1.05, 0.95], seg: 10 }); k.ball(0.72, { ...paint(INKY, [0, 6.68, -0.14]), scale: [1.05, 0.95, 0.95], seg: 10 }); k.box(1.45, 1.15, 0.7, { ...paint(INKY, [0, 5.55, -0.36]), round: 0.25 }); k.torus(0.7, 0.09, { mat: 'gold', at: [0, 6.82, -0.06], rot: [-8, 0, 0], seg: 12, sides: 4 });
    for (const s of [-1, 1]) k.ball(0.09, { ...paint(INKY, [s * 0.24, 6.56, 0.68]), seg: 5 });
  };
  const arm = (skin: Hex, a: V3, b: V3, c: V3): void => { k.tube([a, b, c], 0.21, { ...paint(skin, [0, 0, 0]), sides: 8, step: 0.6 }); };
  k.prop('fanner', () => { const S = '#a4552f'; body(S, TURQ); arm(S, [0.95, 5.3, 0], [1.35, 4.3, 0.7], [0.85, 4.7, 1.25]); arm(S, [-0.95, 5.3, 0], [-0.9, 4.1, 0.9], [0.6, 3.7, 1.25]);
    k.tube([[0.35, 1.6, 1.2], [1.1, 8.6, 1.4]], 0.1, { mat: 'gold', sides: 5, straight: true, step: 8 }); const f: Q[] = []; for (let j = 0; j <= 10; j++) { const a = (j / 10) * Math.PI; f.push([Math.cos(a) * 1.9, Math.sin(a) * 2.5]); }
    k.group({ at: [1.12, 8.5, 1.4], rot: [0, 0, -6] }, () => { k.extrude(f, 0.12, paint(CREAM, [0, 0, 0])); k.extrude(f.map(([x, y]): Q => [x * 0.62, y * 0.62]), 0.2, paint(CARN, [0, -0.05, 0])); k.extrude(f.map(([x, y]): Q => [x * 0.3, y * 0.3]), 0.28, { mat: 'gold', at: [0, -0.1, 0] }); }); });
  k.prop('bearer', () => { const S = '#c27a45'; body(S, CARN); for (const s of [-1, 1]) arm(S, [s * 0.95, 5.3, 0], [s * 1.35, 6.3, 0.3], [s * 0.9, 7.65, 0.3]);
    k.cyl(1.5, 0.22, { mat: 'gold', at: [0, 7.7, 0.2], r2: 1.8, sides: 14 }); k.ball(1, { ...paint(TURQ, [0, 8.4, 0.2]), scale: [1.45, 0.62, 0.5], seg: 10 }); k.cone(0.75, 1, { ...paint(TURQ, [2, 8.4, 0.2]), rot: [0, 0, 90], sides: 4, scale: [1, 1, 0.35] }); k.ball(0.1, { ...paint(INKY, [-0.95, 8.58, 0.66]), seg: 5 }); });
  const put = (what: string, x: number, y: number, z: number, rot: number, tint = 1): void => { k.place(what, { at: [x, y, z], rot, solid: false, tint }); };
  // beside the pedestals; two of them for each guest is the rule
  for (const s of [-1, 1]) for (const [z, what] of [[-19, 'fanner'], [s > 0 ? 15.6 : -2.6, 'bearer'], [32.4, 'fanner']] as const) put(what, s * 13, -0.6, z, -s * 90 + (z > 20 ? s * 20 : 0));
  // on her plinth, facing the traffic
  for (const [a, what] of [[8, 'fanner'], [52, 'bearer'], [96, 'fanner'], [140, 'bearer'], [172, 'fanner']] as const) { const t = (a * Math.PI) / 180; put(what, GOD[0] + Math.cos(t) * 22.6, F + 7, GOD[1] + Math.sin(t) * 22.6, 90 - a); }
}

// ------------------------------------------------------------------------------------------------ rooms

type Thing = 'none' | 'fish' | 'heart' | 'cat' | 'box' | 'gold' | 'servant' | 'bowl';
/** What lies in a pan, about 3 wide, standing on y = 0. */
function thing(k: TrackKit, what: Thing): void {
  if (what === 'fish') { flat(k, [[-1.7, 0.9], [-0.8, 0.15], [0.5, 0.1], [1.3, 0.7], [2.2, 0], [2.1, 1.7], [1.3, 1.05], [0.4, 1.65], [-0.8, 1.6]], TURQ, 0.2); k.ball(0.16, { ...paint(INKY, [-1, 1.05, 0.36]), seg: 6 }); }
  if (what === 'heart') flat(k, [[0, 0], [1.3, 1.2], [1.35, 2], [0.8, 2.45], [0.2, 2.3], [0, 1.95], [-0.2, 2.3], [-0.8, 2.45], [-1.35, 2], [-1.3, 1.2]], '#d8402f', 0.2);
  if (what === 'cat' || what === 'box') { const y = what === 'box' ? 1 : 0; flat(k, [[-1.9, y], [1.9, y], [2, y + 0.9], [1.5, y + 1.7], [0.2, y + 1.8], [0, y + 2.3], [0, y + 3.3], [-0.45, y + 2.75], [-1.05, y + 2.75], [-1.5, y + 3.3], [-1.55, y + 2.2], [-1.9, y + 1.2]], INKY, 0.2); for (const x of [-1.1, -0.45]) k.ball(0.17, { mat: 'eye', at: [x, y + 2.25, 0.36], seg: 6 }); if (what === 'box') { flat(k, [[-1.5, 0], [1.5, 0], [1.6, 1.6], [-1.6, 1.6]], '#c9935a', 0.32); flat(k, [[1.6, 1.6], [2.5, 1.2], [2.6, 1.45], [1.6, 1.85]], '#b07c48', 0.34); } }
  if (what === 'gold') for (const [x, y] of [[-1.3, 0], [0, 0], [1.3, 0], [-0.65, 0.7], [0.65, 0.7], [0, 1.4]]) flat(k, [[x - 0.62, y], [x + 0.62, y], [x + 0.46, y + 0.6], [x - 0.46, y + 0.6]], '#ffc94a', 0.2 + y * 0.05);
  if (what === 'servant') servant(k, -0.6, 0, 0.42, 1, 'horror');
  if (what === 'bowl') { flat(k, [[-1.6, 1], [1.6, 1], [1, 0], [-1, 0]], LAPIS, 0.24); flat(k, [[-1.3, 1], [-0.6, 1.7], [0.5, 1.8], [1.3, 1]], '#d99a4a', 0.16); }
}
/** A famous case. `lean` > 0: the right pan goes down. */
function weighing(k: TrackKit, cx: number, y: number, s: number, left: Thing, right: Thing, lean: number): void {
  k.group({ at: [cx, y, 0.15], scale: s }, () => {
    const dy = lean * 2.2, R = 5.4; flat(k, [[-1.8, 0], [1.8, 0], [1, 0.8], [-1, 0.8]], GOLD, 0.15); flat(k, [[-0.34, 0.6], [0.34, 0.6], [0.24, 9.6], [-0.24, 9.6]], GOLD, 0.1); line(k, [[-R, 9 + dy, 0.35], [0, 9.3, 0.35], [R, 9 - dy, 0.35]], 0.26, GOLD); k.ball(0.62, { mat: 'gold', at: [0, 9.7, 0.3], seg: 10 });
    for (const q of [-1, 1]) { const x = q * R, top = 9 - q * dy, pan = top - 5; for (const e of [-1, 1]) line(k, [[x, top, 0.3], [x + e * 2.3, pan, 0.3]], 0.09, CREAM); flat(k, [[x - 2.6, pan], [x + 2.6, pan], [x + 1.6, pan - 0.8], [x - 1.6, pan - 0.8]], GOLD, 0.35); k.group({ at: [x, pan, 0] }, () => thing(k, q < 0 ? left : right)); }
  });
}
export function court(k: TrackKit): void {
  const caption = (x: number, y: number, w: number, text: string): void => { k.deco(() => k.box(w + 1, 3.2, 0.35, paint(CREAM, [x, y - 1.6, 0.35]))); k.sign({ at: [x, y, 0.62], size: [w, 2.7], text, fg: '#7a2a1c', font: 'serif' }); };
  // over the judges; on the south wall, right ahead in the long bend; on the west wall on the way in
  k.group({ at: [-121.8, 0, 259], rot: 90 }, () => { k.deco(() => { panel(k, -21, 21, F + 18.6, 17.4); weighing(k, -10.5, F + 19.8, 1.08, 'heart', 'fish', 1); weighing(k, 10.5, F + 19.8, 1.08, 'cat', 'gold', -1.1); }); caption(0, F + 34.2, 34, 'HEART v. FISH: THE COURT ATE THE FISH.   CAT v. GOLD: CAT.'); });
  k.group({ at: [-104, 0, 222.2] }, () => { k.deco(() => { panel(k, -16, 16, F + 9, 18); weighing(k, 0, F + 10, 1.3, 'servant', 'bowl', 0.9); }); caption(0, F + 7.3, 28, 'SERVANT v. BREAKFAST: LATE'); });
  k.group({ at: [-46.2, 0, 283], rot: -90 }, () => { k.deco(() => { panel(k, -12, 12, F + 9, 18); weighing(k, 0, F + 10, 1.25, 'gold', 'box', 0.9); }); caption(0, F + 7.3, 21, 'CAT v. BOX: IT FITS'); });
  k.group({ at: [-46.2, 0, 240], rot: -90 }, () => { k.deco(() => { panel(k, -16, 16, F + 9, 18); weighing(k, 0, F + 10, 1.3, 'none', 'cat', 1); }); caption(0, F + 7.3, 29, 'MOUSE v. CAT: THE MOUSE DID NOT APPEAR'); }); // the first thing one sees coming round
  // the same border runs round all four walls, over everybody's heads
  frieze(k, [-121.7, 298.8], [-121.7, 222.2], F + 36.2, 1.7); frieze(k, [-121.8, 222.3], [-46.2, 222.3], F + 36.2, 1.7); frieze(k, [-46.3, 222.2], [-46.3, 298.8], F + 36.2, 1.7);
}

export function rooms(k: TrackKit): void {
  // light through cracks in the vault of the slide
  sunbeam(k, -9, 116, -13, 13, 2.4); sunbeam(k, -29, 172, -33, 13, 2.2);
  // her breakfast. The second one: somebody was late with the first
  k.deco(() => H.foodBowl(k, [-83.4, F, 518], { name: 'BASTET', fill: 'kibble', scale: 6.6, rot: 128, color: LAPIS, solid: false }));
  // fire bowls on the outside of the long bend, well clear of the way the stone balls take
  k.prop('brazier', () => { k.lathe([[1.5, 0], [0.5, 0.9], [0.36, 3.4], [0.9, 4], [2, 5.4], [1.8, 5.5]], { mat: 'bronze', sides: 12 }); k.torus(1.95, 0.16, { mat: 'gold', at: [0, 5.4, 0], seg: 16, sides: 5 }); k.lathe([[1.2, 0], [1.6, 0.8], [1.5, 1.6], [0.85, 2.9], [0.3, 4], [0, 5.1]], { mat: 'flame', at: [0.1, 5.2, 0], sides: 12 }); });
  for (const a of [76, 100, 160]) { const t = (a * Math.PI) / 180; k.place('brazier', { at: [GOD[0] + Math.cos(t) * 46.6, F, GOD[1] + Math.sin(t) * 46.6], solid: false }); }
  for (const [x, z] of [[-14.5, 330], [-17.4, 390], [25, 412.5]]) k.place('brazier', { at: [x, F, z], solid: false });
  // house rules, beside the way out of the treasury
  k.deco(() => { k.box(20, 7, 0.4, { mat: 'gold', at: [-46, F + 17.5, P.TREASURY[0] + 0.3] }); k.box(19, 6, 0.4, paint(CREAM, [-46, F + 18, P.TREASURY[0] + 0.45])); }); k.sign({ at: [-46, F + 21, P.TREASURY[0] + 0.72], size: [18, 5.2], text: 'PLEASE DO NOT TOUCH\nTHE GOLD.\nCATS EXEMPT', fg: '#7a2a1c', font: 'serif' });
  // borders in the pillared hall
  const [z0, z1] = P.HALL; frieze(k, [30.7, z0], [30.7, z1], F + 2.6, 1.5); frieze(k, [-30.7, z1], [-30.7, z0], F + 2.6, 1.5); frieze(k, [30.8, z0], [30.8, z1], F + 27.6, 2); frieze(k, [-30.8, z1], [-30.8, z0], F + 27.6, 2);
  frieze(k, [-12.3, 313.9], [-12.3, 229.5], F + 24, 1.7); frieze(k, [12.3, 229.5], [12.3, 313.9], F + 24, 1.7);
  const [t0, t1] = P.TREASURY; frieze(k, [-107.8, t1], [-107.8, t0], F + 38.6, 2.4); frieze(k, [-34.2, t0], [-34.2, t1], F + 38.6, 2.4); frieze(k, [-107.8, t0 + 0.2], [-34.2, t0 + 0.2], F + 38.6, 2.4);
}
