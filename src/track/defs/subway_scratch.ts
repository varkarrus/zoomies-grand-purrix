// MIND THE CAT, part 17: walls to run along. The Scratch Line in the tunnel, where the floor ends and the wall does not, and a scratch card beside the station.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { along, BED, line, onLine, STREET } from './subway_line.ts';
import { mainOff } from './subway_places.ts';
import { every, GINGER, INK, lin, NAVY, RED, YELLOW } from './subway_look.ts';
import { hanging, P } from './subway_parts.ts';

/** Where the walkway is missing (u). Everybody leaps, except those who take the wall. */
export const HOLE = [148, 164] as const;
/** The strip of sisal along the left wall: from, to (u), its lower and upper edge, and how far from the rails its surface is. */
export const BAND = { u0: 120, u1: 180, y0: 0.9, y1: 6.7, off: -24.65 };

/** Surfaces that only live here: the line as on the map, wound in rope, and the card that everybody wants to scratch. */
export function scratchMats(k: TrackKit): void {
  k.mat('crypt', { tex: 'hieroglyphs', color: '#f0b565', color2: '#8f4f2a', scale: 8, glsl: 'emissive += albedo*vec3(.62,.4,.15);' });
  const claws = 'vec2 g = vec2(s*.31, y*.5), cl = floor(g), q = fract(g) - .5; float h = hash21(cl); q += (vec2(fract(h*17.), fract(h*41.)) - .5)*.4; q.x += q.y*.5; float m = abs(fract(q.x*8.) - .5)*step(abs(q.x), .21)*step(abs(q.y), .34)*step(h, .3); albedo *= 1. - .45*smoothstep(.3, .42, m);';
  k.mat('scratchline', { tex: 'sisal', color: '#f2c98a', color2: '#b98142', scale: 3, surf: 'scratch', glsl: `float s = uv.x, y = wpos.y - 3.8, l = ${every('s', 16)}, d = length(vec2(l, y)); ${claws}
    albedo = mix(albedo, ${lin(GINGER)}, smoothstep(.62, .56, abs(y))*.9); albedo = mix(albedo, ${lin(NAVY)}, smoothstep(1.5, 1.42, d)); albedo = mix(albedo, vec3(1., .96, .86), smoothstep(1.12, 1.04, d)); albedo *= 1. - .5*smoothstep(2.55, 2.75, abs(y));
    emissive += albedo*vec3(.62,.44,.2)*(.42 + 1.1*exp(-l*l*.035));` });
  k.mat('scratchcard', { tex: 'sisal', color: '#ffd98c', color2: '#c98f46', scale: 3, surf: 'scratch', glsl: `float s = uv.x, y = wpos.y - ${(STREET + 4.4).toFixed(1)}; ${claws}
    float f = abs(fract(s/7.5) - .5)*7.5, box = max(f - 2.7, abs(y + .9) - 1.75); albedo = mix(albedo, ${lin('#c9ccd8')}*(.86 + .2*step(.5, fract((s + y)*.8))), smoothstep(.06, 0., box)*.92); albedo = mix(albedo, ${lin(NAVY)}, smoothstep(.22, .16, abs(box - .1))); albedo = mix(albedo, ${lin(RED)}, smoothstep(2.62, 2.7, abs(y)));` });
}

/** The tunnel: rope along the wall, a hole in the floor beside it, and somebody who has thought about how to put it. */
export function scratchLine(k: TrackKit): void {
  const { u0, u1, y0, y1, off } = BAND, [h0, h1] = HOLE, road = -mainOff(130);
  k.sweep(along(u0, u1, 0, 0, 10).map((p) => ({ p })), [[off - 0.4, y1], [off, y1], [off, y0], [off - 0.4, y0]], { mat: 'scratchline', uvRot: 90, uvAt: [u0 - 118, 0], step: 6, smooth: false, caps: true });
  onLine(k, 126, () => hanging(k, [road - 0.3, 10.4, 0], 180, 12, 3.4, 'FLOOR ENDS.\nWALL CONTINUES.', { bg: YELLOW, fg: NAVY, rod: 5.4 })); onLine(k, h1 + 5, () => hanging(k, [road - 0.3, 10.8, 0], 180, 10.4, 2.4, 'FLOOR RESUMES. SORRY.', { bg: NAVY, rod: 5.4 }));
  onLine(k, 118, () => { const o = { mat: 'walk', tint: '#5267cc' }; k.box(14, 0.4, 2.6, { ...o, at: [18, -0.43, 0], only: 'collision' }); k.box(13.8, 0.4, 2.6, { ...o, at: [18.1, -0.43, 0], only: 'visual' }); }); // closes the crack where platform and tunnel meet
  onLine(k, 121.4, () => hanging(k, [23.4, 8.6, 0], 180, 3, 2.4, 'SCRATCH\nLINE', { bg: GINGER, rod: 0 }));
  // the edge: broken concrete, bars, lamps on both sides, and what others have written down there
  k.deco(() => {
    for (const [u, s] of [[h0, 1], [h1, -1]]) onLine(k, u, () => {
      k.box(13.6, 0.08, 1.2, { mat: 'hazard', at: [18, 0, -s * 0.75] }); for (let i = 0; i < 9; i++) k.box(1.1 + (i % 3) * 0.3, 0.5, 0.7 + ((i * 7) % 4) * 0.22, { mat: 'walk', tint: '#7f8fd8', at: [11.8 + i * 1.55, -0.55 - (i % 2) * 0.12, s * 0.2], rot: [(i * 11) % 9, (i * 23) % 17 - 8, 0] }); for (let i = 0; i < 5; i++) k.tube([[12.6 + i * 2.8, -0.45, 0], [12.6 + i * 2.8, -0.5, s * 1.2], [12.9 + i * 2.8, -0.9 - (i % 2) * 0.3, s * 1.9]], 0.07, { ...P('#b5562c'), sides: 5, step: 0.7 });
      for (const x of [11.7, 24]) { k.box(0.2, 2.2, 0.2, { ...P(INK), at: [x, 0, -s * 0.8] }); k.box(1.2, 0.55, 0.16, { mat: 'hazard', at: [x, 1.2, -s * 0.8] }); k.ball(0.36, { mat: 'beacon', at: [x, 2.45, -s * 0.8], seg: 8 }); }
    });
  });
  onLine(k, h0 + 5, () => { k.sign({ at: [24.9, BED + 3.1, 0], rot: [0, -90, 3], size: [7.4, 1.9], text: 'TOM FELL IN HERE', font: 'brush', fg: '#ff9db0', glow: 0.4 }); k.sign({ at: [24.9, BED + 1.5, 1.4], rot: [0, -90, -2], size: [5, 1.3], text: 'so did tom', font: 'brush', fg: '#9fe6ff', glow: 0.4 }); });
}

/** Beside the bus stop: a whole house front of sisal. First prize is speed. */
export const CARD = { x: -17, z0: -150, z1: -105.4, y0: STREET + 1.6, y1: STREET + 7.2 };
export function scratchCard(k: TrackKit): void {
  const { x, z0, z1, y0, y1 } = CARD, X = x + 0.4;
  k.sweep([{ p: [X, 0, z0] }, { p: [X, 0, z1] }], [[0.5, y0], [0, y0], [0, y1], [0.5, y1]], { mat: 'scratchcard', uvRot: 90, step: 50, straight: true, smooth: false, caps: true });
  const board = (z: number, w: number, y: number, h: number, text: string, bg: Hex, fg: Hex): void => { k.deco(() => k.box(0.3, h + 0.4, w + 0.4, { ...P(INK), at: [x + 0.12, y - 0.2, z] })); k.sign({ at: [x + 0.3, y + h / 2, z], rot: 90, size: [w, h], text, font: 'display', fg, bg }); };
  hanging(k, [-11, STREET + 11.6, -152.4], 180, 7.8, 3.8, 'SCRATCH\nAND WIN', { bg: RED }); k.deco(() => { for (const y of [8.4, 11.2]) k.box(11, 0.3, 0.3, { ...P(INK), at: [-12, STREET + y, -152] }); }); (['fish', 'milk', 'fish', 'yarn', 'fish', 'heart'] as const).forEach((icon, i) => { const z = z0 + (i + 0.5) * 7.5; k.deco(() => k.ball(1, { ...P('#fff3da'), at: [X, STREET + 3.45, z], scale: [0.05, 1.45, 2.1], seg: 12 })); k.sign({ at: [X + 0.08, STREET + 3.45, z], rot: 90, size: [2.3, 2.3], icon, fg: icon === 'fish' ? RED : NAVY }); }); // three fish: somebody has won
  board(-110.6, 9, STREET + 8, 3.6, '1ST PRIZE: SPEED\n2ND PRIZE: SPEED', YELLOW, NAVY);
}
/** Points along a wall, `d` in front of it. */
export const onBand = (u: number, y: number, d = 0.6): V3 => line(u, BAND.off + d, y);
