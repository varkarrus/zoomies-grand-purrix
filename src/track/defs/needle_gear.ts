// Needle Drop, what the booth is full of: all the things with a plug that stand beside the road, and the DJ's arm that lies on it.
import type { CatLook, StarPose, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { CANS, CAP, DESK, GAP, MIXER, ONE, PADS, SPEAKER, beats, hit, turn, type Deck } from './needle_plan.ts';
import { scratch } from './needle_road.ts';

export const HOT = '#ff3dc4', ICE = '#27d3d9', SUN = '#ffcf33', AMBER = '#ff8a2b', CREAM = '#fff0da', NIGHT = '#2a2058', LILAC = '#8f7cf0';

/** A knob with its white line, `r` across. Solid: it stands where nobody has to be. */
const knob = (k: TrackKit, p: V3, r: number, line: number, tint: string): void => { k.cyl(r * 1.25, 0.5, { mat: 'gloss', tint: NIGHT, at: p, sides: 18 }); k.group({ at: [p[0], p[1] + 0.5, p[2]], rot: line }, () => { k.cyl(r, r * 1.05, { mat: 'gloss', tint, sides: 16, r2: r * 0.82 }); k.box(0.42, 0.2, r * 0.8, { mat: 'lamp', tint: '#ffffff', at: [0, r * 1.05, r * 0.38], solid: false }); }); };

/** What belongs to a turntable besides the record: the big button, the pitch fader with its two numbers, the lamp for the needle, four feet. */
export function console_(k: TrackKit, o: { name: string; button: V3; pitch: V3; color: string }): void {
  const [bx, , bz] = o.button, [px, , pz] = o.pitch;
  k.box(19, 1.2, 14, { mat: 'metal', at: [bx, 0, bz], round: 0.5 }); k.mover(`${o.name} button`, { motion: (t, p, q, c) => { p.set(bx, 1.2 - 0.5 * hit(beats(t, c), 4), bz); q.identity(); }, build: () => { k.box(15, 1.1, 10, { mat: 'lamp', tint: '#41e07a', round: 0.4 }); } });
  k.sign({ at: [bx, 1.0, bz + 9.6], rot: [-90, 0, 0], size: [17, 3.4], text: 'START · STOP · NAP', font: 'display', fg: '#ffffff' });
  k.box(46, 0.9, 11, { mat: 'metal', at: [px, 0, pz], round: 0.4 }); k.box(38, 0.12, 1.4, { mat: 'paint', tint: '#120c2c', at: [px, 0.9, pz], solid: false });
  for (let i = 0; i <= 12; i++) k.box(0.36, 0.1, i % 6 ? 1.6 : 3, { mat: 'lamp', tint: i === 2 ? '#41e07a' : '#ffffff', at: [px - 18 + i * 3, 0.9, pz - 3.4], solid: false });
  k.mover(`${o.name} pitch`, { motion: (_t, p, q, c) => { p.set(px + (c.finalT < 0 ? -12 : -12 + 24 * F.ease(0, 1.4, c.finalT)), 0.9, pz); q.identity(); }, build: () => { k.box(4.4, 2.6, 7.4, { mat: 'gloss', tint: o.color, round: 0.6 }); k.box(0.5, 0.2, 7, { mat: 'lamp', at: [0, 2.6, 0], solid: false }); } });
  k.sign({ at: [px - 12, 1.02, pz + 3.8], rot: [-90, 0, 0], size: [6, 3.2], text: '33', font: 'display', fg: '#ffffff' }); k.sign({ at: [px + 12, 1.02, pz + 3.8], rot: [-90, 0, 0], size: [6, 3.2], text: '45', font: 'display', fg: '#ff4565', glow: 1.2 });
}

/** Two who were told that the middle was free. */
export const DOZER: CatLook = { size: 1, chonk: 1.5, legs: 0.8, head: 1.05, ears: 0.9, earFold: 0, snout: 0.85, tail: 1.1, tailFluff: 1.4, fluff: 0.8, coat: { pattern: 'tabby', base: '#f2a65a', second: '#c96a2c', belly: '#fff2dc', socks: '#fff2dc' }, eyes: { left: '#8fd14f', sleepy: 1 }, nose: '#ff8f9c' };
export const GIDDY: CatLook = { ...DOZER, chonk: 1.1, coat: { pattern: 'bicolor', base: '#6d7fb8', second: '#f4f6ff', belly: '#ffffff', socks: '#ffffff' }, eyes: { left: '#ffd23f' }, nose: '#ffb0c0' };

/** The label and who sleeps on it: a cushion on the middle of the record. Belongs into `deck`, it turns along. */
export function nap(k: TrackKit, d: Deck, tint: string, band: string, who: [string, CatLook, StarPose]): void {
  const r = d.puck; k.cyl(r, 13, { mat: 'cushion', tint, r2: r - 1.5, sides: 40, surf: 'slick' }); k.torus(r - 2.4, 2.4, { mat: 'cushion', tint: band, at: [0, 13, 0], seg: 40, sides: 8, surf: 'slick' }); k.cyl(r + 1.2, 0.7, { mat: 'paint', tint: band, sides: 40, solid: false });
  k.star(who[0], who[1], { at: [0, 12.6, -7], rot: 0, scale: 23, act: who[2], watch: false, lod: 1 });
}

/** The arm of a deck: its head with the needle where the road begins, a rail on either side, and the hinge at the other end. */
export function tonearm(k: TrackKit, along: V3[], w: number, o: { head: string; hinge: number }): void {
  const [a, b] = along, yaw = (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI, side = (q: number, lift: number): V3[] => along.map((p, i) => { const s = along[Math.max(0, i - 1)], e = along[Math.min(along.length - 1, i + 1)], L = Math.hypot(e[0] - s[0], e[2] - s[2]); return [p[0] + ((q * (e[2] - s[2])) / L) * (w + 0.4), p[1] + lift, p[2] - ((q * (e[0] - s[0])) / L) * (w + 0.4)]; });
  for (const q of [-1, 1]) k.tube(side(q, 0.1).slice(1), 0.55, { mat: 'lamp', tint: o.head, sides: 8, step: 4, solid: false });
  k.tube(along.slice(1).map((p) => [p[0], p[1] - 2, p[2]] as V3), 1.3, { mat: 'metal', tint: '#aab2e6', sides: 8, step: 5, solid: false });
  k.group({ at: a, rot: yaw }, () => { for (const q of [-1, 1]) { k.box(1.6, 3.4, 13, { mat: 'gloss', tint: o.head, at: [q * (w + 2), -0.3, 4], rot: [-10, 0, 0], round: 0.4, surf: 'slick' }); k.box(0.3, 0.5, 11, { mat: 'lamp', at: [q * (w + 2.85), 1.2, 4], rot: [-10, 0, 0], solid: false }); } });
  const [p, q] = [along[o.hinge], along[o.hinge + 1]], way = (Math.atan2(q[0] - p[0], q[2] - p[2]) * 180) / Math.PI; // the hinge: one runs through it
  k.group({ at: p, rot: way }, () => { k.torus(w + 3, 0.9, { mat: 'metal', rot: [90, 0, 0], seg: 28, sides: 8, solid: false }); k.torus(w + 3, 0.42, { mat: 'lamp', tint: o.head, at: [0, 0, -1], rot: [90, 0, 0], seg: 28, sides: 6, solid: false }); for (const s of [-1, 1]) k.cyl(1.6, 2.4, { mat: 'gloss', tint: o.head, at: [s * (w + 3), 0, 0], rot: [0, 0, s * -90], sides: 12, solid: false }); });
}

/** Two dials that everybody sees from the line, and a needle in each that knows what the song does. */
const dial = (k: TrackKit, name: string, x: number, y: number, z: number, on: number): void => {
  k.box(25, 13, 0.8, { mat: 'metal', at: [x, y, z] }); k.box(23, 11, 0.4, { mat: 'lamp', tint: '#ffe6b0', at: [x, y + 1, z + 0.5], solid: false });
  for (let i = 0; i <= 8; i++) { const a = -48 + i * 12; k.group({ at: [x, y + 1.4, z + 0.95], rot: [0, 0, -a] }, () => { k.box(i > 5 ? 0.9 : 0.5, 1.6, 0.12, { mat: 'paint', tint: i > 5 ? '#ff2a4a' : '#2a2058', at: [0, 7, 0], solid: false }); }); }
  k.sign({ at: [x, y + 4.4, z + 0.98], size: [9, 3], text: 'PURR', font: 'serif', fg: '#2a2058' });
  k.mover(name, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c); p.set(x, y + 1.4, z + 1.15); turn(q, 0, 0, 42 - 74 * Math.max(hit(b, 1, on, 2.4), 0.5 * hit(b, 0.5, on, 3)) - (c.finalT >= 0 ? 16 : 0)); }, build: () => { k.box(0.42, 8.6, 0.12, { mat: 'paint', tint: '#1c1238' }); k.ball(0.9, { mat: 'paint', tint: '#1c1238', seg: 8 }); } });
};

/** Knobs by the row, the crossfader, the dials, and what is written on the pads. */
/** `back`: written for those who come from the other side, with other words on the pads (first row = drums). */
export function mixerGear(k: TrackKit, o: { back?: boolean; words?: string[][] } = {}): void {
  const back = o.back ? 180 : 0;
  const M = MIXER.y, C = [HOT, ICE, SUN, '#ff4565'];
  for (let i = 0; i < 5; i++) knob(k, [23.6, M, -76 + i * 9.5], 2.7, -60 + i * 37, C[i % 4]); for (let i = 0; i < 4; i++) knob(k, [-27.5, M, -20 + i * 8.5], 2.1, 40 - i * 31, C[(i + 1) % 4]);
  for (let i = 0; i < 4; i++) { knob(k, (o.back ? [[-28.6, M, 71], [-28.6, M, 78.5], [-26.6, M, 86.5], [-20.5, M, 95.5]] : [[-2, M, 71.5], [5.5, M, 77.5], [6, M, 69.5], [14.5, M, 72]])[i] as V3, 2.4, 70 - i * 44, C[(i + 2) % 4]); }
  k.box(50, 0.14, 1.5, { mat: 'paint', tint: '#120c2c', at: [0, M, 108.6], solid: false }); for (let i = 0; i <= 10; i++) k.box(0.4, 0.12, i % 5 ? 1.4 : 2.6, { mat: 'lamp', at: [-22 + i * 4.4, M, 111.6], solid: false });
  k.mover('crossfader', { motion: (t, p, q, c) => { p.set(20 * Math.sin((beats(t, c) / 16) * Math.PI * 2), M, 108.6); q.identity(); }, build: () => { k.box(4.6, 3, 5.6, { mat: 'gloss', tint: AMBER, round: 0.6 }); k.box(0.5, 0.2, 5.4, { mat: 'lamp', at: [0, 3, 0], solid: false }); } });
  k.sign({ at: [-24, M + 0.1, 104.6], rot: [-90, 0, 0], size: [8, 2.6], text: 'NAP', font: 'display', fg: '#c9beff' }); k.sign({ at: [16, M + 0.1, 104.9], rot: [-90, 0, 0], size: [12, 2.6], text: 'ZOOMIES', font: 'display', fg: HOT, glow: 1.2 });
  // painted on the road, one after the other: what running round this corner does to the song
  for (const [text, x, z, yaw, w] of o.back ? ([['FADE', 17, 96.2, 86, 10], ['TO', -1.4, 92.4, 66, 5.5], ['HOUSE', -13.4, 82.6, 39, 11]] as const) : ([['FADE', -13.2, 83, -141, 9], ['TO', -1.4, 92.4, -114, 5.5], ['HOUSE', 15.5, 96.2, -94, 12]] as const)) k.sign({ at: [x, M + 0.14, z], rot: [-90, yaw, 0], size: [w, 5.4], text, font: 'display', fg: '#ffffff' });
  dial(k, 'dial left', -17, -3, MIXER.z1 + 0.4, 0); dial(k, 'dial right', 17, -3, MIXER.z1 + 0.4, 0.5);
  const words = o.words ?? [['KICK', 'MEOW', '8 BIT'], ['BASS', 'CHOIR', 'CHIP'], ['SAX', 'PURR', 'BLIP']]; words.forEach((w, r) => w.forEach((text, c) => k.sign({ at: [PADS.x + (1 - c) * PADS.size, M + PADS.y + 0.06, PADS.z0 + (r + 0.5) * PADS.size + (o.back ? -2.4 : 2.4)], rot: [-90, 180 + back, 0], size: [11, 5], text, font: 'display', fg: '#2a1048' })));
  for (const z of [GAP.z0 - 0.6, GAP.z1 + 0.6]) k.box(MIXER.x * 2 - 4, 0.3, 0.8, { mat: 'lamp', tint: SUN, at: [-1, M - 0.18, z], solid: false }); // where the table ends
  for (const x of [CAP.a, CAP.b]) k.box(1.3, 0.3, GAP.z1 - GAP.z0, { mat: 'metal', at: [x, MIXER.y - 3.2, (GAP.z0 + GAP.z1) / 2], solid: false });
}

/** The back of the mixer, which one sees all the way round deck two: two rows of sockets, what they are for, and cables that hang from one to the next. */
export function patchBay(k: TrackKit, x: number, z0: number, step: number): void {
  const names = ['IN', 'OUT', 'IN AND OUT', 'SNACKS', 'OTHER SNACKS', 'NOT THIS ONE'], z = (i: number) => z0 + i * step, C = [HOT, ICE, SUN, '#ff4565', '#41e07a', AMBER];
  names.forEach((text, i) => { for (const y of [8, 17]) k.group({ at: [x, y, z(i)], rot: [0, 0, -90] }, () => { k.cyl(2.1, 0.5, { mat: 'metal', sides: 16, solid: false }); k.cyl(1.3, 0.62, { mat: 'paint', tint: '#120c2c', sides: 14, solid: false }); }); tag(k, [x + 0.3, 12.5, z(i)], [0, 90, 0], [text.length > 6 ? 10.4 : 7.4, 3], text, '#2a1048', C[i]); });
  const plug = (y: number, i: number, tint: string) => k.group({ at: [x + 0.4, y, z(i)], rot: [0, 0, -90] }, () => { k.cyl(1.1, 2.6, { mat: 'gloss', tint, sides: 12, solid: false }); });
  for (const [ya, a, yb, b, sag, tint] of [[17, 0, 17, 3, 5, HOT], [8, 1, 17, 4, 7, SUN], [17, 1, 8, 2, 4, ICE], [8, 3, 8, 5, 5.5, '#41e07a']] as const) { plug(ya, a, tint); plug(yb, b, tint); k.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x + 2.9 + 1.2 * Math.sin(t * Math.PI), ya + (yb - ya) * t - sag * Math.sin(t * Math.PI), z(a) + (z(b) - z(a)) * t] as V3; }), 0.55, { mat: 'gloss', tint, sides: 7, step: 2.5, solid: false }); }
  k.sign({ at: [x + 0.2, 21.8, z(2.5)], rot: [0, 90, 0], size: [46, 3.6], text: 'pull one out and find out', font: 'hand', fg: '#ffd9f4' });
}

/** Crate, headphones: what the way over the band is made of, underneath. */
/** `band` false: only the crate, the headphones are somewhere else. */
export function cansGear(k: TrackKit, band = true): void {
  const titles = ['GREATEST HISS', 'LIVE AT 3 A.M.', 'MUSIC FOR NAPS', 'NINE LIVES, ONE TAKE', 'SCRATCH THIS', 'THE BEST OF THE DOOR', 'BIRDS (UNPLUGGED)'];
  k.group({ at: [-171, 0, -66], rot: 0 }, () => { k.box(1, 9, 38, { mat: 'wood', at: [5.4, 0, 0] }); k.box(1, 9, 38, { mat: 'wood', at: [-10, 0, 0] }); for (const z of [-18.6, 18.6]) k.box(15.4, 9, 0.9, { mat: 'wood', at: [-2.3, 0, z] });
    titles.forEach((_, i) => k.box(13.4, 13.4, 1.6, { mat: 'paint', tint: [HOT, ICE, SUN, LILAC, '#ff4565', '#41e07a', AMBER][i], at: [-2.3, 0.6, 14 - i * 4.7], rot: [-9, 0, 0] })); });
  titles.forEach((text, i) => k.sign({ at: [-173.3, 10.2, -66 + 14 - i * 4.7 - 0.55], rot: [-9, 0, 0], size: [12.2, 4.6], text, font: 'display', fg: '#1c1238' }));
  if (!band) return;
  const cup = (p: V3, r: number, q: number) => k.group({ at: p, rot: [0, 0, 90] }, () => { k.cyl(r, 6, { mat: 'gloss', tint: ICE, at: [0, -3, 0], sides: 28 }); k.cyl(r * 0.92, 5, { mat: 'cushion', tint: HOT, at: [0, q > 0 ? -8 : 3, 0], sides: 28 }); k.cyl(r * 0.55, 0.5, { mat: 'lamp', tint: SUN, at: [0, q > 0 ? 3 : -3.5, 0], sides: 20, solid: false }); });
  cup([-139, 7.6, -96], 8.6, -1); cup([-52, 8.4, -87], 8.4, 1);
  for (const [x, z, y] of [[-116, -92, 29.4], [-92, -87.6, 32]] as const) k.group({ at: [x, y - 1.2, z - 7.4], rot: [-16, 0, 0] }, () => { k.extrude([[-6.5, 0], [6.5, 0], [0, 12]], 1.6, { mat: 'gloss', tint: ICE, solid: false }); k.extrude([[-3.6, 1], [3.6, 1], [0, 8]], 0.4, { mat: 'lamp', tint: HOT, at: [0, 0, 1.1], solid: false }); }); // even their headphones have ears
  for (const q of [-1, 1]) k.tube(CANS.slice(4, 10).map((p) => [p[0], p[1] + 0.1, p[2] + q * 5.4] as V3), 0.8, { mat: 'cushion', tint: HOT, sides: 8, step: 4, solid: false });
}

/** One very large loudspeaker with a carpet, and the stack beside it. */
/** `arrows` false: nobody is meant to climb it, and there is no stack beside it. */
export function speakerGear(k: TrackKit, arrows = true): void {
  const S = SPEAKER; k.group({ at: S.at, rot: S.yaw }, () => {
    for (const [x, y, r] of [[-14.5, 9, 6.4], [14.5, 9, 6.4], [-14.5, 20.4, 3.6], [14.5, 20.4, 3.6]] as const) { k.group({ at: [x, y, 0.05], rot: [90, 0, 0], scale: [r, 1, r] }, () => { k.cyl(1, 0.12, { mat: 'woofer', sides: 26, solid: false }); }); }
    for (const x of [-S.w / 2 + 0.5, S.w / 2 - 0.5]) k.box(1.2, S.h, 0.8, { mat: 'metal', at: [x, 0, 0.1], solid: false });
    if (arrows) for (const q of [-1, 1]) for (let i = 0; i < 4; i++) k.group({ at: [q * 0.2, 6.4 + i * 6, 0.12], rot: [0, 0, q * 48] }, () => { k.box(1, 6.4, 0.12, { mat: 'lamp', tint: SUN, at: [0, -6.4, 0], solid: false }); }); // up here
  });
  if (arrows) k.group({ at: [48.7, 0, -123] }, () => { for (const [y, r] of [[8, 4.6], [19, 4.6], [30, 4.6], [39, 2.8]] as const) k.group({ at: [-0.1, y, 0], rot: [0, 0, -90], scale: [r, 1, r] }, () => { k.cyl(1, 0.2, { mat: 'woofer', sides: 22, solid: false }); }); });
}

/** The monitors at the edge of the stage. The DJ hears himself in them, and nobody who leaps off the mixer too hard ends up in the crowd. */
export function monitors(k: TrackKit): void {
  for (let i = 0; i < 5; i++) k.group({ at: [41 + i * 14.8, 0, 133.5], rot: 180 + (i - 2) * 3 }, () => {
    k.extrude([[-4.6, 0], [4.6, 0], [4.6, 4], [-1.6, 11], [-4.6, 11]], 14, { mat: 'gloss', tint: '#5a4cae', at: [0, 0, 0], rot: [0, -90, 0], surf: 'slick' });
    k.group({ at: [0, 7.3, 1.75], rot: [41.5, 0, 0] }, () => { for (const q of [-1, 1]) k.group({ at: [q * 3.3, 0.55, 0], scale: [2.9, 1, 2.9] }, () => { k.cyl(1, 0.12, { mat: 'woofer', sides: 20, solid: false }); }); });
    k.box(12.6, 0.5, 0.3, { mat: 'lamp', tint: ICE, at: [0, 0.8, 4.7], solid: false });
  });
  k.blocker(80, 26, 11, { at: [72, 0, 133] });
  // the rail along the front of the mixer, for the same people
  for (const y of [1.6, 4.4]) k.box(64, 0.5, 0.5, { mat: 'lamp', tint: y < 2 ? ICE : HOT, at: [0, MIXER.y + y, 113], solid: false }); for (let i = 0; i < 9; i++) k.cyl(0.42, 5.2, { mat: 'metal', at: [-32 + i * 8, MIXER.y, 113], sides: 8, solid: false }); k.blocker(66, 16, 1, { at: [0.5, MIXER.y, 113] });
}

/** Cables, lamps along the edge, feet: the desk itself. */
export function deskGear(k: TrackKit): void {
  for (const [x0, x1] of [[-188, -84], [36, 188]] as const) { const z = x0 < 0 ? DESK.z1 : DESK.z2;  k.box(x1 - x0, 1.1, 1.4, { mat: 'lamp', tint: x0 < 0 ? HOT : ICE, at: [(x0 + x1) / 2, 0, z - 0.8] }); k.box(x1 - x0, 1.6, 0.6, { mat: 'lamp', tint: x0 < 0 ? HOT : ICE, at: [(x0 + x1) / 2, -4, z + 0.2], solid: false }); }
  const cable = (pts: V3[], tint: string) => k.tube(pts, 1, { mat: 'gloss', tint, sides: 7, step: 3, solid: false });
  cable([[174, 0.3, -124], [178, 0.3, -90], [184, 0.4, -60], [182, 0.4, -20], [186, 0.3, 20], [183, 0.3, 60], [186, 0.3, 118], [184, -2, 138.4], [184, -12, 143], [186, -24, 149]], HOT); cable([[-184, 0.3, -110], [-178, 0.3, -100], [-184, 0.4, -84], [-186, 0.3, -30], [-183, 0.3, 30], [-186, 0.3, 80], [-184, 0.3, 112], [-184, -10, 118], [-186, -24, 122]], ICE);
}

/** The paw that plays deck one. It hangs from a shoulder behind the glass, and where it lies the floor moves with it. */
export function paw(k: TrackKit): void {
  const arm: V3[] = [[-82, 58, -178], [-112, 84, -164], [-134, 88, -140], [-133, 68, -108], [-129.5, 38, -82], [-127, 14, -69.5]];
  k.mover('paw', { solid: false, motion: (t, p, q, c) => { p.set(ONE.x, 0, ONE.z); turn(q, scratch(t, c)); }, build: () => k.group({ at: [-ONE.x, 0, -ONE.z] }, () => {
    k.tube(arm, (x) => 9.5 - 3 * x, { mat: 'sisal', sides: 14, step: 5 }); k.torus(6.6, 1.5, { mat: 'sisal', tint: '#ffd9a0', at: [-127.4, 18, -71.2], rot: [68, 8, 0], seg: 18, sides: 8 });
    k.tube([[-127.4, 18, -71.4], [-127, 9, -67.5], [-126.7, 5, -65.5]], (x) => 5.8 - 0.6 * x, { mat: 'fur', tint: CREAM, sides: 14, step: 3 }); k.ball(6.4, { mat: 'fur', tint: CREAM, at: [-126.6, 5, -65], scale: [1.12, 0.68, 1.1], seg: 16 });
    for (let i = 0; i < 4; i++) k.ball(2.5, { mat: 'fur', tint: i > 1 ? '#e89a5a' : CREAM, at: [-131.4 + i * 3.3, 3.2, -60.2 + Math.abs(i - 1.5) * 0.9], scale: [0.9, 0.86, 1.3], seg: 10 });
  }) });
}

/** What is written over the dome one runs into: a gate, wide and high enough for whoever is shot through it. */
export function dropSign(k: TrackKit, at_: V3, text = 'DROP'): void {
  const [x, y, z] = at_; k.sign({ at: [x - 12.4, y + 23, z], rot: [0, 90, 0], size: [27, 12], text, font: 'display', fg: '#ffffff', bg: '#ff2a4a', border: '#ffffff', shape: 'round', glow: 0.35, double: true });
  for (const q of [-1, 1]) { k.box(1.6, 32, 1.6, { mat: 'metal', at: [x - 13, y - 4, z + q * 15.4], solid: false }); k.box(0.5, 17, 0.7, { mat: 'lamp', tint: SUN, at: [x - 12, y, z + q * 15.4], solid: false }); }
}
export const tag = (k: TrackKit, p: V3, rot: V3 | number, size: [number, number], text: string, fg: string, bg: string): void => { k.sign({ at: p, rot, size, text, font: 'display', fg, bg, border: fg, shape: 'round' }); };
