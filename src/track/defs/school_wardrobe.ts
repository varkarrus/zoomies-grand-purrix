// KITTEN SCHOOL, part 9: the wardrobe. Drawers, coats, and behind the coats somewhere else entirely. On its roof: the airport.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, paint, type P2 } from '../props/home.ts';
import { DRAWER, PANEL, carved, fir, firs, handle, moulding, pilaster, plate, suitcase } from './school_joinery.ts';
import { C, chalkRoad, guard, vec } from './school_look.ts';
import { BREEZE, CASE, LANE4, ROOF, WARDROBE } from './school_plan.ts';

const { x0, x1, z0, z1, y, door } = WARDROBE, D = z1 - z0, ZC = (z0 + z1) / 2, IN = door + 1.5, OUT = x1 - 3.5, MID = (IN + OUT) / 2;
const RED = '#c4503f', DARK = '#8c2f33', PALE = '#e07a5c', NIGHT0 = -38.5; // painted in Tyrolean red, once

/** Somewhere else: a winter night, painted on the inside of the last half of the wardrobe. The edge is ragged with frost. */
const NIGHT = `bool top = wpos.y > ${(y - 2.4).toFixed(1)}; float side = wpos.x > ${MID.toFixed(1)} ? 1. : -1.; vec2 p = top ? wpos.xz : vec2(wpos.z*side, wpos.y); float edge = wpos.z - ${NIGHT0.toFixed(1)} - 3.4*noise(vec2(top ? wpos.x : wpos.y, 3.)*.55) - 1.2*noise(vec2(top ? wpos.x : wpos.y, 9.)*2.1); if (edge < 0.) discard;
  float h = top ? 1. : wpos.y/${y.toFixed(1)}; vec3 c = mix(${vec('#8fd0dc')}, ${vec('#3f6fb4')}, smoothstep(.12, .5, h)); c = mix(c, ${vec('#22357f')}, smoothstep(.42, .95, h));
  float w = p.x*.16 + 1.6*fbm(vec2(p.x*.09, time*.05)); if (!top) { float band = exp(-pow((p.y - 15. - 3.*sin(w*2.3))*.34, 2.)); c += ${vec('#58e0b0')}*band*(.35 + .35*sin(p.x*1.7 + time*.4 + 4.*noise(vec2(p.x*.4, time*.2)))); }
  vec2 q = p*.62, id = floor(q); float s = hash21(id), tw = .65 + .35*sin(time*2.2 + s*60.); c += vec3(1., .97, .85)*step(.62, s)*step(.3, h)*tw*smoothstep(.13, .03, length(fract(q) - .5 - .6*(vec2(hash21(id + 2.), hash21(id + 5.)) - .5)));
  if (!top) { float ww = .1, hill = 7.2 + 1.8*sin(p.x*.27 + 1.) + .8*sin(p.x*.7), tree = 4.6*max(0., 1. - abs(fract(p.x/3.1) - .5)*3.4)*step(.35, hash21(vec2(floor(p.x/3.1), 1.))); c = mix(c, ${vec('#5d8fc0')}, smoothstep(-ww, ww, hill + tree - p.y)); c = mix(c, ${vec('#bfe0f0')}, smoothstep(-ww, ww, hill - 1.2 - p.y)); }
  c = mix(${vec('#f4fbff')}, c, smoothstep(0., .9, edge)); albedo = c;`;

export function wardrobe(k: TrackKit): void {
  k.mat('wardrobe', { tex: 'planks', color: RED, color2: DARK, scale: 17 }); k.mat('night', { color: '#ffffff', shade: 'glow', emissive: 0.12, scale: 1, ink: 0.4, double: true, glsl: NIGHT }); firs(k);
  const wood = 'wardrobe', body = (a: number, b: number, h: number, yy: number): void => { k.box(b - a, h, D, { mat: wood, at: [(a + b) / 2, yy, ZC], world: true, ...(yy ? { top: 'chestwood' } : {}) }); };
  body(x0, door, y - 2, 0); body(door, IN, y - 2, 0); body(OUT, x1, y - 2, 0); body(x0, x1, 2, y - 2);
  front(k); k.deco(() => { coats(k); winter(k); }); k.light([MID - 8.6, 11.6, z0 + 19], '#ffc974', { intensity: 2.4, radius: 34 }); k.light([MID + 2, 17, z1 - 6], '#a9d4ff', { intensity: 1.7, radius: 30 });
  for (const o of [0, 1]) k.mover(`flakes${o}`, { solid: false, motion: (t, p) => { const u = (t * 0.16 + o * 0.5) % 1; p.set(MID + Math.sin(t * 0.8 + o * 3), 24 - u * 22, z0 + 23); }, build: () => { for (let i = 0; i < 30; i++) k.ball(0.11 + (i % 3) * 0.035, H.lamp(C.white, [((i * 7.3) % 25) - 12.5, ((i * 5.1) % 13) - 6.5, ((i * 3.7) % 17) - 8.5], { seg: 8 })); } });
}

/** Everything one sees from the classroom: drawers, doors, columns, the crest. */
function front(k: TrackKit): void {
  k.deco(() => {
    // foot and cornice
    k.add(moulding(x0, IN, z0, z1, [[0, 0], [1, 0], [1, 1.9], [0.7, 2.3], [0, 2.5]], '03'), paint(DARK)); k.add(moulding(OUT, x1, z0, z1, [[0, 0], [1, 0], [1, 1.9], [0.7, 2.3], [0, 2.5]], '01'), paint(DARK));
    k.add(moulding(x0, x1, z0, z1, [[0, 22.3], [0.4, 22.5], [0.4, 23.1], [0, 23.3]], '013'), H.metal(H.GOLD)); k.add(moulding(x0, x1, z0, z1, [[0, 23.5], [0.5, 23.7], [0.8, 24.7], [1.4, 25.3], [1.4, 26], [1.1, 26.3], [1.1, 27], [0, 27.03]], '013'), paint(DARK)); k.add(moulding(x0, x1, z0, z1, [[1.42, 25.5], [1.5, 25.55], [1.5, 25.75], [1.42, 25.8]], '013'), H.metal(H.GOLD));
    k.add(moulding(x0, x1, z0, z1, [[0, 24], [0.7, 24.2], [0.7, 25.4], [0, 25.6]], '2'), paint(DARK));
    for (const [x, z] of [[x0 + 1.6, z0 + 0.4], [IN - 1.4, z0 + 0.4], [x0 + 1.6, z1 - 2], [x1 - 1.6, z0 + 0.4]]) k.lathe([[0, -0.4], [1.2, -0.4], [1.9, 0.5], [1.7, 1.6], [1.1, 2]], H.metal(H.GOLD, [x, 0, z], { sides: 12 }));
    pilaster(k, [x0 + 1.4, 0.2, z0], 22.2, PALE, DARK, 180); pilaster(k, [door + 0.8, 0.2, z0], 22.2, PALE, DARK, 180, 2.6); pilaster(k, [x1 - 1.7, 0.2, z0], 22.2, PALE, DARK, 180, 2.8); pilaster(k, [x0, 0.2, z0 + 1.7], 22.2, PALE, DARK, -90); pilaster(k, [x0, 0.2, z1 - 1.7], 22.2, PALE, DARK, -90);
    // drawers. One is not quite shut, one is taken
    let yy = 2.8; for (const [i, h] of [5.2, 4.8, 4.4, 3.8].entries()) {
      const out = [0, 5.4, 0.2, 3.4][i], X = 93.6; k.group({ at: [X, yy, z0 - out], rot: 180 }, () => { if (out > 1) { for (const s of [-1, 1]) k.box(0.5, h - 1.2, out + 0.4, paint('#d9a06a', [s * 8.2, 0.3, -out / 2])); k.box(16.4, 0.4, out + 0.4, paint('#d9a06a', [0, 0.3, -out / 2])); } k.add(plate(18, h - 0.35, DRAWER), paint(i % 2 ? '#d2604a' : RED)); if (out > 1) k.box(17.6, h - 0.6, 0.3, paint('#d9a06a', [0, 0.1, -0.16])); for (const s of [-1, 1]) handle(k, [s * 5.2, h * 0.62, 0.9], 1.05); k.add(H.flat(grow(H.STAR, 0.8)), H.metal(H.GOLD, [0, h * 0.46, 0.93])); }); yy += h + 0.2;
    }
    k.add(H.pipe([[88, 18.6, z0 - 2], [88.4, 20.3, z0 - 3.6], [89.2, 17.4, z0 - 4.6], [89.6, 13.8, z0 - 4.5], [87.9, 12.6, z0 - 4.6]], 0.95, { sides: 8, step: 0.7 }), H.cloth('stripes', C.sun)); // a sock is escaping
    for (const [x, zz, r, c] of [[88.4, 3, 1.5, C.teal], [91, 2.2, 1.2, C.sun], [98.6, 3.4, 1.4, C.lilac]] as const) H.yarnShape(k, [x, 9.4, z0 - zz], r, c, 10);
    // the doors, thrown open
    for (const [x, s] of [[door - 7, 1], [x1 + 6.6, -1]] as const) k.group({ at: [x, 0.6, z0 - 0.25], rot: 180 }, () => { k.add(plate(13.8, 21.4, [[0, 0], [0, 0.9], [0.3, 1.1], [1.5, 1.1], [1.75, 0.8]]), paint(RED)); for (const [p, h] of [[1.9, 5.4], [8, 11.4]]) k.group({ at: [0, p, 0.8] }, () => { k.add(plate(9.9, h, PANEL.map(([a, b]): P2 => [a, b * 0.7])), paint(PALE)); k.add(plate(6.4, h - 3.4, [[0, 0], [0.12, 0.05]], false), H.metal(H.GOLD, [0, 1.7, 0.3])); }); k.ball(0.75, H.metal(H.GOLD, [s * 5.9, 10.6, 1.6], { seg: 10 })); for (const h of [3, 18]) k.cyl(0.4, 1.8, H.metal(H.GOLD, [-s * 6.9, h, 0.8], { sides: 8 })); });
    // the crest: two swan necks, and between them the founder
    k.group({ at: [MID, y, z0 + 0.6], rot: 180 }, () => {
      const half: P2[] = [[15.4, 0], [15.4, 0.9], [11, 1.7], [7.8, 3.8], [5.4, 6.4], [3.4, 7.3], [0, 7.3]]; k.extrude(H.mirror([...half].reverse()), 0.9, paint(RED)); for (const s of [-1, 1]) { k.add(H.pipe([[s * 15.6, 1.1, 0], [s * 11.2, 2.2, 0], [s * 8.2, 4.4, 0], [s * 5.8, 7.2, 0], [s * 3.9, 8.1, 0], [s * 2.8, 7.1, 0], [s * 3.5, 6, 0], [s * 4.5, 6.5, 0]], (t) => 0.85 - 0.35 * t, { sides: 8, step: 0.8 }), paint(PALE)); k.ball(0.7, H.metal(H.GOLD, [s * 3.8, 6.9, 0.7], { seg: 8 })); k.lathe([[0, 0], [1.1, 0], [1.1, 0.8], [0.5, 1.2], [1, 2.2], [0.5, 3], [0, 3.4]], H.metal(H.GOLD, [s * 14.6, 0.9, 0], { sides: 10 })); k.add(H.flat(grow(H.STAR, 0.9)), H.metal(H.GOLD, [s * 8.6, 1.9, 0.5])); }
      carved(k, [0, 6.9, 0.5], 3.5, '#f0c878', 'smug', { deep: 1.4, crown: true });
    });
    // nobody ever sees the back, so nobody ever paints it
    k.box(door - x0 - 1, 20.6, 0.2, { mat: 'chestwood', at: [(x0 + door) / 2, 2.6, z1 + 0.1] }); k.box(IN - x0, 1.1, 0.5, paint('#b9773f', [(x0 + IN) / 2, 12.6, z1 + 0.3]));
    k.box(OUT - IN, 0.14, 4, paint(DARK, [MID, 0, z0 + 1.4])); // a threshold
  });
  k.spectator([MID - 12.6, 0, z0 + 10.4], 84, { pose: 'sit', coat: 1 }); k.spectator([MID + 11.6, y - 2.9, z0 + 11.4], -96, { pose: 'loaf', coat: 4 }); // somebody lives here
  k.sign({ at: [101, 18.4, z1 + 0.3], size: [26, 5.2], text: 'THIS SIDE TO WALL', font: 'display', fg: '#6a3c28' }); k.spectator([96.4, 9.6, z0 - 2.4], 188, { pose: 'loaf', coat: 3 });
}

/** Coats on two rails, hats above, boots below, and somebody who lives here. */
function coats(k: TrackKit): void {
  const colors: Hex[] = ['#8a5a3a', C.teal, C.rasp, '#6b5a94', '#d9a441', '#54705a', '#b0506a', '#44588a'];
  for (const s of [-1, 1]) {
    const x = MID + s * 11.6; k.cyl(0.35, 12, H.metal(H.STEEL, [x, y - 4.6, z0 + 1], { rot: [90, 0, 0], sides: 8 })); k.box(5, 0.5, 12, paint(DARK, [MID + s * 11.4, y - 3.4, z0 + 7]));
    for (let i = 0; i < 5; i++) {
      const c = colors[(i * 3 + (s > 0 ? 4 : 0)) % 8], z = z0 + 2.2 + i * 2.5, len = 11.6 + ((i * 5) % 4); k.group({ at: [x - s * (i % 2) * 0.9, y - 5.4 - len, z], rot: s * (4 + i * 3) }, () => {
        k.lathe([[0, 0.4], [3.1, 0], [3.3, 0.5], [2.4, len * 0.6], [2.3, len * 0.86], [0.9, len], [0, len]], { ...H.cloth('fabric', c), sides: 12, scale: [1, 1, 0.42] }); for (const q of [-1, 1]) k.add(H.pipe([[q * 1.7, len * 0.9, 0], [q * 2.7, len * 0.68, 0.1], [q * 2.9, len * 0.36, 0.3]], (t) => 0.95 - 0.1 * t, { sides: 8, step: 1.4 }), H.cloth('fabric', c));
        if (i % 2 === 0) { k.torus(1.25, 0.55, { ...H.cloth('knit', '#f3e6d0'), at: [0, len - 0.5, 0], scale: [1, 1, 0.8], seg: 14, sides: 6 }); k.torus(3.1, 0.5, { ...H.cloth('knit', '#f3e6d0'), at: [0, 0.4, 0], scale: [1, 1, 0.45], seg: 16, sides: 6 }); } for (const q of [0.3, 0.48, 0.66]) k.ball(0.26, gloss('#ffe3a0', [0, len * q, 1.12 + (0.66 - q) * 0.7], { seg: 6 }));
      });
      k.lathe([[0, 1.5], [0.9, 1.4], [1, 0.3], [1.9, 0.12], [1.9, 0], [0, 0]], { ...H.cloth('fabric', colors[(i * 5 + (s > 0 ? 1 : 3)) % 8]), at: [x + s * 0.4, y - 2.9, z0 + 2.4 + i * 2.5], sides: 12 }); // the hats
    }
    for (let i = 0; i < 4; i++) k.group({ at: [MID + s * (12 - (i % 2) * 0.5), 0.05, z0 + 3 + i * 2.6], rot: s * -80 + i * 9 }, () => { k.cyl(0.62, 2.2, gloss(colors[(i * 3 + 2) % 8], undefined, { sides: 9 })); k.ball(0.75, gloss(colors[(i * 3 + 2) % 8], [0, 0.5, 0.7], { squash: 0.75, seg: 8 })); });

  }
}

/** Always winter, and always nearly Christmas. */
function winter(k: TrackKit): void {
  const w = NIGHT0, e = z1 - 0.3, wall = (x: number, s: 1 | -1): void => { const a: V3 = [x, 0, s > 0 ? w : e], b: V3 = [x, 0, s > 0 ? e : w]; k.quad(a, b, [x, y - 2.05, b[2]], [x, y - 2.05, a[2]], { mat: 'night' }); }; wall(OUT - 0.08, 1); wall(IN + 0.08, -1); k.quad([IN, y - 2.08, w], [OUT, y - 2.08, w], [OUT, y - 2.08, e], [IN, y - 2.08, e], { mat: 'night' });
  for (const s of [-1, 1]) { // snow, heaped up on both sides of the path
    k.add(H.sheet(6, 16, (u, v) => { const z = w - 1 + (1 - v) * (e - w + 3.2), inner = 6.9 + 0.9 * Math.sin(z * 0.9 + s) + 0.5 * Math.sin(z * 2.1), q = s > 0 ? u : 1 - u, r = Math.min(1, Math.min(v + 0.02, 1 - v) * 7), x = inner + q * (OUT - MID - inner); return [MID + s * x, 0.05 + r * (0.16 + 2.7 * q * q * (1 + 0.35 * Math.sin(z * 0.8 + s * 2))), z]; }, 14, 20), { mat: 'snow' });
    for (let i = 0; i < 3; i++) k.cyl(2.3 - i * 0.6, 0.07, { mat: 'snow', at: [MID + s * (10.6 - i * 1.1), 0.05 + i * 0.02, z1 + 1.4 + i * 2.1], sides: 22, scale: [1.2, 1, 0.8], id: 0.34 }); // some of it has come along into the room
  }
  for (const [x, z, h, r] of [[11.8, -36, 12, 0], [-12.2, -36.4, 14, 40], [12.4, -30.6, 16.5, 80], [-12, -27.4, 17, 10], [11.4, -25, 11, 50], [-12.6, -22, 12, 30], [12.6, -21.4, 14, 120]]) fir(k, [MID + x, 1, z], h, r);
  for (let i = 0; i < 19; i++) { const x = IN + 1 + i * 1.45; k.cone(0.3 + 0.12 * ((i * 7) % 3), 1.4 + ((i * 5) % 4) * 0.7, gloss('#d9f1ff', [x, y - 2, z1 - 0.7], { rot: [180, 0, 0], sides: 6 })); } k.box(OUT - IN, 0.5, 1, { mat: 'snow', at: [MID, y - 2.5, z1 - 0.6] });
  // the lamp post
  k.group({ at: [MID - 8.6, 0.4, z0 + 19.4], rot: 20 }, () => {
    k.lathe([[0, 0], [1.2, 0], [1.2, 0.5], [0.75, 0.9], [0.6, 2], [0.34, 2.4], [0.3, 9.2], [0.55, 9.5], [0.3, 9.8], [0.7, 10.2]], paint('#2f3550', undefined, { sides: 10 })); k.add(H.bar([-1.5, 8.4, 0], [1.5, 8.4, 0], 0.14, 0.14, 5), paint('#2f3550')); k.lathe([[0.75, 10.2], [1.35, 12.9], [0, 12.9]], H.lamp('#ffdf8e', undefined, { sides: 6 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; k.add(H.bar([Math.sin(a) * 0.78, 10.2, Math.cos(a) * 0.78], [Math.sin(a) * 1.42, 12.9, Math.cos(a) * 1.42], 0.1, 0.1, 4), paint('#2f3550')); }
    k.lathe([[1.6, 12.85], [1.5, 13.1], [0.6, 14.2], [0.25, 14.4], [0.3, 14.9], [0, 15.1]], paint('#2f3550', undefined, { sides: 6 })); k.lathe([[1.3, 13.4], [0.7, 14.24], [0.3, 14.44], [0, 14.6]], { mat: 'snow', at: [0, 0.08, 0], sides: 6 });
  });
  // a gentleman with an umbrella, who is late
  k.group({ at: [MID - 7.4, 0.5, z0 + 23.6], rot: 74 }, () => { H.toyMouse(k, [0, 0, 0], { scale: 2.3, color: '#c98a55' }); k.add(H.bar([0.9, 1.6, 1], [1.2, 6.2, 0.6], 0.1, 0.1, 5), paint(C.timber)); k.cone(2.7, 1.5, { ...gloss(C.rasp, [1.2, 5, 0.6]), sides: 10 }); k.cone(2, 1.12, { mat: 'snow', at: [1.2, 5.45, 0.6], sides: 10 }); H.giftShape(k, 1.2, 0.9, 1, C.sun, C.teal, true); k.torus(0.85, 0.3, { ...H.cloth('knit', C.rasp), at: [0, 1.7, 1.2], rot: [60, 0, 0], seg: 12, sides: 6 }); });
  // and somebody who will melt if he comes any nearer
  k.group({ at: [MID + 8.8, 0.8, z0 + 23], rot: -64 }, () => { k.ball(2.1, { mat: 'snow', at: [0, 1.5, 0], squash: 0.9 }); k.ball(1.5, { mat: 'snow', at: [0, 4.2, 0], squash: 0.92 }); H.ears(k, [0, 5.2, 0], 0.8, 1.1, '#eaf6ff', { inner: '#ffb3bd' }); k.cone(0.22, 1.1, gloss(C.orange, [0, 4.2, 1.3], { rot: [90, 0, 0], sides: 6 })); for (const s of [-1, 1]) { k.ball(0.2, gloss(C.ink, [s * 0.5, 4.65, 1.25], { seg: 6 })); for (const q of [-0.1, 0.35]) k.add(H.bar([s * 0.6, 4 + q * 0.4, 1.2], [s * 2, 3.9 + q, 1.4], 0.05, 0.05, 4), paint(C.timber)); } k.torus(1.15, 0.4, { ...H.cloth('stripes', C.rasp), at: [0, 3, 0], seg: 16, sides: 7 }); k.add(H.pipe([[0.9, 3, 0.8], [1.2, 2.2, 1.5], [1.1, 1.2, 1.9]], 0.36, { sides: 6 }), H.cloth('stripes', C.rasp)); });
}

// ------------------------------------------------------------------------------------------------ the airport

/** The top of the wardrobe: departures, luggage, a runway, and a long way down. */
export function takeoff(k: TrackKit): void {
  chalkRoad(k, ROOF, 0.08); guard(k, [[x0 + 0.4, y, z1 - 0.4], [112, y, z1 - 0.4]], 6); guard(k, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [128, y, z1]], 6);
  const c = CASE, L = c.x1 - c.x0, X = (c.x0 + c.x1) / 2; suitcase(k, [X, y, c.z], L, c.y - y, 4.8, C.teal, { rot: 180, solid: true, bare: true }); k.boostPad([93, c.y + 0.15, c.z], -90, { w: 3.4 });
  for (const [x, z, w, h, d, col, r, yy] of [[142, -28, 12, 5, 9, C.teal, 192, 0], [142.4, -28.6, 9.4, 4, 7, C.sun, 172, 5], [141.6, -28.2, 6.6, 3, 5, C.rasp, 200, 9], [139, -42.6, 11, 6, 8, C.orange, 118, 0], [139.6, -42, 8, 3.4, 6, C.lilac, 96, 6], [127.4, -46.4, 8.4, 4.4, 6, C.rasp, 170, 0]] as [number, number, number, number, number, Hex, number, number][]) suitcase(k, [x, y + yy, z], w, h, d, col, { rot: r, seed: Math.round(w) });
  k.deco(() => {
    k.box(1.3, 0.24, 15, { ...paint(C.cream), at: [x0 + 0.7, y - 0.05, LANE4] }); for (let i = 0; i < 6; i++) k.box(1.32, 0.26, 1.25, paint(C.rasp, [x0 + 0.7, y - 0.05, LANE4 - 6.25 + i * 2.5]));
    for (let i = 0; i < 6; i++) k.box(4.6, 0.04, 0.8, paint(C.white, [x0 + 5.6, y + 0.1, LANE4 - 4.5 + i * 1.8], { id: 0.33 })); // the piano keys of a runway
    for (let i = 0; i < 6; i++) for (const z of [LANE4 - 7.8, ...(i > 3 ? [LANE4 + 7.4] : [])]) { k.cyl(0.5, 0.34, paint(C.ink, [x0 + 2 + i * 4.6, y, z], { sides: 8 })); k.ball(0.42, H.lamp(i % 2 ? '#ffd24a' : '#8fe0ff', [x0 + 2 + i * 4.6, y + 0.46, z], { seg: 8 })); }
    // the wind has a direction here
    k.lathe([[0, 0], [1, 0], [0.8, 0.5], [0.3, 0.8], [0.26, 9.6], [0, 9.8]], gloss(C.white, [x0 + 1.8, y, LANE4 + 12.6], { sides: 9 }));
  });
  k.mover('windsock', { solid: false, motion: (t, p, q) => { const a = 0.13 * Math.sin(t * 2.1) + 0.05 * Math.sin(t * 5.3), b = 0.12 + 0.07 * Math.sin(t * 3.1); p.set(x0 + 1.8, y + 9, LANE4 + 12.6); q.set(0, Math.sin(a / 2) * Math.cos(b / 2), Math.sin(b / 2) * Math.cos(a / 2), Math.cos(a / 2) * Math.cos(b / 2)); }, build: () => { for (let i = 0; i < 5; i++) k.cyl(1.25 - i * 0.17, 1.7, { ...H.cloth('fabric', i % 2 ? C.cream : C.orange), at: [-0.5 - i * 1.68, 0, 0], rot: [0, 0, 90], r2: 1.25 - (i + 1) * 0.17, sides: 12, open: true }); k.torus(1.25, 0.12, H.metal(H.STEEL, [-0.5, 0, 0], { rot: [0, 0, 90], seg: 14, sides: 5 })); } });
  // departures, on time as always
  k.group({ at: [107, y, z0 + 2.6], rot: 8 }, () => { k.deco(() => { for (const s of [-1, 1]) k.box(0.8, 5, 0.8, paint('#39415f', [s * 6.4, 0, 0])); k.box(17, 9.4, 1.4, { ...paint('#39415f', [0, 3.6, 0]), round: 0.3 }); for (let i = 0; i < 3; i++) k.box(15.8, 1.7, 0.2, paint('#20263d', [0, 4.2 + i * 1.95, 0.72])); }); k.sign({ at: [0, 11.6, 0.8], size: [13, 1.9], text: 'DEPARTURES', font: 'display', fg: C.sun }); for (const [i, [a, b]] of ([['now   FLOOR', 'boarding'], ['now   FLOOR', 'boarding'], ['5 pm  DINNER', 'delayed']] as const).entries()) { const yy = 9 - i * 1.95; k.sign({ at: [-3, yy, 0.86], size: [9, 1.4], text: a, font: 'pixel', fg: '#fff0c0' }); k.sign({ at: [5, yy, 0.86], size: [5.4, 1.3], text: b, font: 'pixel', fg: i === 2 ? '#ff8f6b' : '#8ff0a8' }); } });
  k.spectator([x0 + 6, y, LANE4 - 10.6], 60, { pose: 'wave', coat: 6 }); k.spectator([142, y + 12, -28.2], -100, { pose: 'sleep' }); k.spectator([127.4, y + 4.4, -46.2], 20, { pose: 'sit' });
  k.blocker(20, 12, 20, { at: [141, y, -35] }); fan(k);
}
/** Somebody has left the fan on. It turns the glide into the quick way. */
function fan(k: TrackKit): void {
  const at: V3 = [126.4, y, -40.4], yaw = -84; k.group({ at, rot: yaw }, () => {
    k.cyl(3.6, 1, gloss(C.teal, [0, 0, 0], { r2: 3.2, sides: 22, solid: false })); k.cyl(0.7, 6.4, gloss(C.teal, [0, 1, -1.2], { sides: 10, solid: false })); k.cyl(1.7, 3.4, gloss(C.teal, [0, 8.4, -3], { rot: [90, 0, 0], sides: 16, solid: false }));
    k.deco(() => {
      for (const [r, z] of [[6, 0.9], [5.9, 2.3], [3.9, 2.8], [1.4, 3]]) k.torus(r, r > 5 ? 0.24 : 0.13, H.metal(H.STEEL, [0, 8.4, z], { rot: [90, 0, 0], seg: 30, sides: 5 })); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; k.add(H.bar([Math.sin(a) * 1.3, 8.4 + Math.cos(a) * 1.3, 3], [Math.sin(a) * 5.9, 8.4 + Math.cos(a) * 5.9, 2.3], 0.07, 0.07, 4), H.metal(H.STEEL)); }
      for (const [i, [a, l]] of ([[0.3, 7], [2.3, 5.6], [4.1, 6.4]] as const).entries()) { const px = Math.sin(a) * 5, py = 8.4 + Math.cos(a) * 5; k.cloth([px - 0.35, py, 3.1], [px - 0.35, py - 0.3, 3.1 + l], [px + 0.35, py - 0.7, 3.1 + l], [px + 0.35, py - 0.2, 3.1], { ...H.leaf([C.rasp, C.sun, C.teal][i]), wave: 0.5, folds: 2, seg: 8 }); } // ribbons, so that one can see it blow
    });
  });
  const q = (yaw * Math.PI) / 360; k.mover('fan', { solid: false, motion: (t, p, r) => { const s = t * 11; p.set(at[0], at[1] + 8.4, at[2]); const cy = Math.cos(q), sy = Math.sin(q), cz = Math.cos(s / 2), sz = Math.sin(s / 2); r.set(sy * sz, sy * cz, cy * sz, cy * cz); }, build: () => { k.cyl(1.1, 0.8, gloss(C.rasp, [0, 0, 1.2], { rot: [90, 0, 0], sides: 14 })); for (let i = 0; i < 4; i++) k.group({ rot: [0, 0, i * 90] }, () => k.ball(2.3, gloss('#bfe9e2', [0, 3, 1.5], { rot: [0, 24, 0], scale: [0.8, 1.05, 0.1], seg: 12 }))); } });
  const b = BREEZE; k.zone('wind', [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, LANE4], [b.x1 - b.x0, b.y1 - b.y0, 30], { dir: [-b.push, 0, 0] });
}
