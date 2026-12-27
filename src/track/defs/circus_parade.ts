// CIRQUE DU SOMMEIL, part 7: the parade. For two laps its street is empty and only signs talk about it. When the leader begins the last lap it marches in,
// float behind float behind patchwork elephant, along the outside of the road home, and whoever runs up the ramp behind the hall goes home over its backs.
import { Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import { STAR } from '../props/home.ts';
import { arc, BLUE, CREAM, GOLD, GREY, HOME, INK, KICK2, n, ORANGE, P, PARADE, PINK, PLUM, RAD, RED, TEAL, WHITE, type Pt, type XZ } from './circus_plan.ts';

const C0: XZ = [KICK2[0] + HOME.r, HOME.z - HOME.r], C1: XZ = [HOME.x1, HOME.z - HOME.r], R = HOME.r + PARADE.side, UP = new Vector3(0, 1, 0);
/** From the tent where it lines up to the stable where it lies down. */
const lane = (): Pt[] => [{ p: [-156, 0, 233] }, { p: [-138, 0, 233.4] }, { p: [-122, 0, 236] }, { p: [-110, 0, 240.6] }, ...arc(C0, R, -37, 0, 0, 0, 4), ...arc(C1, R, 0, 90, 0, 0, 7), { p: [PARADE.side, 0, 182] }, { p: [16.4, 0, 168] }, { p: [22, 0, 153] }, { p: [30, 0, 140] }, { p: [36, 0, 126] }, { p: [39, 0, 110] }];
const RAMP = { r0: 44.4, r1: 46.6, a0: -72, a1: -43, w: 3.6, top: PARADE.top + 1.4 } as const;
const ramp = (): Pt[] => Array.from({ length: 9 }, (_, i) => { const u = i / 8, t = (RAMP.a0 + (RAMP.a1 - RAMP.a0) * u) * RAD, r = RAMP.r0 + (RAMP.r1 - RAMP.r0) * F.ease(0, 0.8, u); return { p: [C0[0] + Math.sin(t) * r, 0.06 + RAMP.top * Math.min(1, u * 1.08), C0[1] + Math.cos(t) * r] as V3, w: RAMP.w }; });

/** Flat on top, all of them: 17 long, 8 wide, with a gangplank to the next one, and somebody in a corner of every other one. */
function float(k: TrackKit, i: number): void {
  const top = PARADE.top, kind = i % 4, c = ([RED, BLUE, PLUM, TEAL] as Hex[])[i % 4], c2 = ([GOLD, PINK, ORANGE, GOLD] as Hex[])[i % 4]; k.box(8.4, 0.8, 17.6, { mat: 'floatdeck', tint: [CREAM, '#ffd9e6', '#ffe9b0', '#d8f4ec'][i % 4], at: [0, top - 0.8, 0] }); k.box(5.4, 0.4, 5, { mat: 'floatdeck', tint: c2, at: [0, top - 0.44, -10.6] });
  k.deco(() => {
    if (kind === 1) {
      // an elephant like the one in the tent, only lower; its four cats have changed shifts
      k.ball(1, P('suit', GREY, { at: [0, top - 2.6, -0.6], scale: [4.6, 2.5, 8.2], seg: 18 })); k.ball(1, P('suit', GREY, { at: [0, top - 2.6, 9.4], scale: [3, 2.6, 2.8], seg: 14 })); k.tube([[0, top - 3, 11.6], [0, top - 4.4, 13], [0, 0.9, 12.8], [0, 0.6, 13.8]], 0.8, P('suit', GREY, { sides: 9 })); for (const q of [-1, 1]) { k.ball(0.45, P('gloss', INK, { at: [q * 1.7, top - 1.8, 11.4], seg: 8 })); k.ball(1, P('suit', '#bdb7d0', { at: [q * 3.4, top - 2.8, 8.6], scale: [1.4, 2.3, 0.4], seg: 12 })); for (const z of [-6, 5]) k.cyl(1.5, top - 3, P('suit', GREY, { at: [q * 2.6, 0.2, z], r2: 1.8, sides: 12 })); }
      for (const q of [-1, 1]) k.quad([q * 4.25, top - 3.4, q * 6.5], [q * 4.25, top - 3.4, q * -6.5], [q * 4.25, top - 0.7, q * -6.5], [q * 4.25, top - 0.7, q * 6.5], P('sheen', RED));
    } else {
      k.box(7.6, top - 2.2, 16.6, P('gloss', c, { at: [0, 1.4, 0] })); k.box(8.2, 0.6, 17.2, P('gloss', c2, { at: [0, 1.2, 0] })); for (const q of [-1, 1]) for (const z of [-5.6, 5.6]) { k.cyl(1.5, 0.5, P('gloss', GOLD, { at: [q * 4 - 0.25, 1.5, z], rot: [0, 0, -90], sides: 16 })); k.ball(0.5, P('gloss', RED, { at: [q * 4.3, 1.5, z], seg: 8 })); }
      for (const q of [-1, 1]) for (let j = 0; j < 5; j++) k.extrude(STAR.map(([a, b]): XZ => [a * 1.05, b * 1.05]), 0.2, P('gloss', j % 2 ? CREAM : GOLD, { at: [q * 3.85, 3.6, -6.4 + j * 3.2], rot: [0, q * 90, 0] }));
      if (kind === 2) for (const q of [-1, 1]) for (let j = 0; j < 8; j++) k.ball(0.8, P('paint', [PINK, WHITE, GOLD][j % 3], { at: [q * 4.1, top - 0.9, -7.6 + j * 2.2], seg: 8 }));
    }
    for (const q of [-1, 1]) for (let j = 0; j < 7; j++) k.ball(0.32, P('glow', j % 2 ? '#ffe9a0' : '#ffb0d0', { at: [q * 4.3, top - 0.35, -8 + j * 2.66], seg: 6 }));
  });
  const who = ['noodle', 'bean', 'saffron', 'lucky', 'duchess'] as const, q = i % 2 ? 1 : -1; if (i % 2 === 0) k.star(`rider${i}`, who[i % 5], { at: [q * 3.2, top, -6.6], rot: q * -60, scale: 1.25, act: i % 3 ? 'wave' : 'sleep', mood: 'happy', when: (_t, c) => c.finalT >= 0 });
}

/** Seconds of the last lap -> how far float `i` has come; -1 = still in the tent. */
const along = (c: MotionContext, i: number, total: number): number => { if (c.finalT < 0) return -1; const s = 74 + c.finalT * PARADE.speed - i * PARADE.gap; return s < 0 ? -1 : s % total; };

export function parade(k: TrackKit): Road {
  const path = k.curve(lane(), { step: 1 }), L = path.length, N = Math.ceil(L / PARADE.gap), total = N * PARADE.gap, at = new Vector3();
  for (let i = 0; i < N; i++) k.mover(`float${i}`, { build: () => float(k, i), motion: (_t, p, q, c) => { const s = along(c, i, total); if (s < 0 || s > L - 1) { p.set(0, -300, 0); q.identity(); return; } const u = (s / L) * (path.frames.length - 1), f = path.frames[Math.floor(u)], g = path.frames[Math.floor(u) + 1], w = u - Math.floor(u); p.copy(f.pos).lerp(g.pos, w); at.copy(f.tan).lerp(g.tan, w); q.setFromAxisAngle(UP, Math.atan2(at.x, at.z)); } });
  const nodes = path.nodes(13).filter((q) => q.p[0] > -97 && q.p[0] < 17.5).map((q) => ({ ...q, p: [q.p[0], PARADE.top, q.p[2]] as V3, w: 3 })), r = ramp(), last = nodes[nodes.length - 1];
  k.alt('parade', { from: 'out', to: 'plaza', when: 'final', settle: 23, weight: 0.65, skill: 0 }, [n([KICK2[0] - 4, 0, 211], 4), n([r[0].p[0] + 0.4, 0, r[0].p[2] - 0.5], 3), n(r[3].p, 3), n(r[7].p, 3), n(r[8].p, 3, { air: true }), ...nodes.slice(0, -1), n(last.p, 3, { air: true }), n([12, 4, 158], 4, { air: true }), n([5.5, 0, 143], 6)]);
  street(k, path); return path;
}

/** The street, the tent at its beginning, the ramp with its gate, and the signs that have been promising it since lap one. */
function street(k: TrackKit, path: Road): void {
  const pts = path.frames.filter((_, i) => i % 6 === 0).map((f): Pt => ({ p: [f.pos.x, 0, f.pos.z] })); k.road(pts.map((q) => ({ p: [q.p[0], 0.01, q.p[2]] as V3, w: 5.4 })), { mat: 'street', thick: 0, step: 2 });
  k.road(ramp(), { mat: 'deck', tint: '#ffd25a', thick: 0.7, step: 1.5 }); k.sweep(ramp().filter((_, i) => i > 1), [[-3.6, 0], [-3.9, 1.5], [-4.3, 1.5], [-4.3, -0.7]], { mat: 'gloss', tint: RED, step: 1.5, surf: 'slick' }); k.deco(() => { for (const q of ramp().filter((_, i) => i > 2)) for (const e of [-1, 1]) k.box(0.7, q.p[1] - 0.6, 0.7, P('gloss', e > 0 ? RED : CREAM, { at: [q.p[0] + e * 1.8, 0, q.p[2] - e * 1.8] })); });
  // the gate sinks when the leader begins the last lap; until then it stands aslant, so that nobody runs against it but only along
  const [a, b] = ramp(), yaw = Math.atan2(b.p[0] - a.p[0], b.p[2] - a.p[2]); k.mover('paradeGate', { motion: (_t, p, q, c) => { p.set(a.p[0] + 0.6, 0.1 - 9 * F.ease(0, 1.5, c.finalT), a.p[2] + 1.6); q.setFromAxisAngle(UP, yaw + Math.PI + 0.8); }, build: () => { k.box(9.6, 3.6, 0.8, P('gloss', RED, { surf: 'slick' })); k.box(10, 0.5, 1, P('gloss', GOLD, { at: [0, 3.6, 0] })); for (const x of [-3, 0, 3]) k.extrude(STAR.map(([u, v]): XZ => [u * 0.8, v * 0.8]), 0.16, P('gloss', CREAM, { at: [x, 0.9, 0.42] })); k.sign({ at: [0, 2.6, 0.46], size: [8.6, 1.5], text: 'PARADE: LAP THREE', font: 'display', fg: CREAM }); } });
  tent(k, [-142, 0, 233.3], 22, 17, 12, 90, [RED, CREAM]); tent(k, [37.4, 0, 118], 26, 15, 12, 168, [BLUE, CREAM]);
  k.sign({ at: [-130.8, 9.6, 233.4], rot: 90, size: [12, 2], text: 'PARADE LINES UP HERE', font: 'display', fg: INK, bg: CREAM, shape: 'round' }); k.sign({ at: [34.4, 9.6, 131.4], rot: -12, size: [12, 2], text: 'PARADE LIES DOWN HERE', font: 'display', fg: INK, bg: CREAM, shape: 'round' });
  for (const [t, text] of [[-14, 'KEEP CLEAR\nUNTIL LAP THREE'], [30, 'No, really.']] as const) { const c = t < 0 ? C0 : C1, r = R + 8.5, x = c[0] + Math.sin(t * RAD) * r, z = c[1] + Math.cos(t * RAD) * r; k.sign({ at: [x, 4.6, z], rot: t + 180, size: [11, 3], text, font: 'display', fg: CREAM, bg: RED, border: GOLD, shape: 'round', double: true }); k.deco(() => { for (const q of [-4, 4]) k.box(0.5, 3.4, 0.5, P('gloss', GOLD, { at: [x + Math.cos(t * RAD) * q, 0, z - Math.sin(t * RAD) * q] })); }); }
}

/** A small striped tent open at both ends (along its local z), `w` wide. */
export function tent(k: TrackKit, at: V3, l: number, w: number, h: number, rot: number, [c1, c2]: [Hex, Hex]): void {
  k.group({ at, rot }, () => {
    const m = Math.round(l / 2.4), d = l / m; for (let i = 0; i < m; i++) { const z = -l / 2 + i * d, c = i % 2 ? c2 : c1, e = h * 0.62; for (const q of [-1, 1]) { const side: [V3, V3, V3, V3] = [[q * w / 2, 0, z], [q * w / 2, 0, z + d], [q * w / 2, e, z + d], [q * w / 2, e, z]], roof: [V3, V3, V3, V3] = [[q * (w / 2 + 0.8), e - 0.7, z], [q * (w / 2 + 0.8), e - 0.7, z + d], [0, h, z + d], [0, h, z]]; for (const f of [side, roof]) k.quad(...f, P('sheen', c, { surf: 'slick' })); } }
    k.deco(() => { for (const z of [-l / 2, l / 2]) { for (const q of [-1, 1]) k.cyl(0.45, h * 0.62, P('gloss', GOLD, { at: [q * w / 2, 0, z], sides: 8 })); k.extrude([[-w / 2 - 0.8, h * 0.62 - 0.7], [w / 2 + 0.8, h * 0.62 - 0.7], [0, h]], 0.12, P('paint', c1, { at: [0, 0, z], holes: [[[-w / 2 + 1.6, h * 0.62 - 0.2], [w / 2 - 1.6, h * 0.62 - 0.2], [0, h - 1.4]]] })); k.ball(0.6, P('gloss', GOLD, { at: [0, h + 0.5, z], seg: 10 })); } });
  });
}
