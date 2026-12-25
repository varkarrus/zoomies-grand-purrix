// MIND THE CAT, part 15: the last lap above ground. Somebody has told the press; the airline has been informed; every alarm that could be found has been switched on.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { HALL, STREET } from './subway_line.ts';
import { catHead } from './subway_people.ts';
import { BLUE, CREAM, GINGER, INK, NAVY, RED, YELLOW } from './subway_look.ts';
import { BRASS, P } from './subway_parts.ts';

const AWAY = -90; // where things wait for the last lap

/** Leaflets from the ceiling, only in the last lap: two blocks of them that sink and take turns, so that it never stops. */
function rain(k: TrackKit, name: string, [x0, x1, z0, z1]: number[], y0: number, h: number, n: number, v: number): void {
  const r = k.rng, c: Hex[] = [CREAM, '#ffd98a', GINGER, '#9fc4f2'];
  const sheets = Array.from({ length: n }, (_, i) => ({ at: [r.range(x0, x1), (i / n) * h, r.range(z0, z1)] as V3, rot: [r.range(-40, 40), r.range(0, 360), r.range(-40, 40)] as V3, tint: c[i % 4], s: r.range(0.8, 1.3) }));
  for (const b of [0, 1]) k.mover(`${name}${b}`, { solid: false, motion: (t, p, q, m) => { const d = (t * v + b * h) % (2 * h); p.set(Math.sin(t * 0.9 + b) * 0.7, m.finalT > 0.2 ? y0 + h - d : AWAY - h, Math.cos(t * 0.7) * 0.7); q.identity(); }, build: () => { for (const s of sheets) k.box(0.9 * s.s, 0.03, 0.56 * s.s, P(s.tint, { at: s.at, rot: s.rot })); } });
}

/** Airship of the Tabby Road Advertiser. Shaped like its owner. */
function airship(k: TrackKit): void {
  const at = (t: number, o: V3): V3 => [2 + Math.sin(t * 0.06) * 13 + o[0], 93 + Math.sin(t * 0.55) * 0.9 + o[1], -34 + o[2]]; const c = GINGER, d: Hex = '#d9692c';
  k.mover('airship', { solid: false, motion: (t, p, q) => { p.set(...at(t, [0, 0, 0])); const a = Math.sin(t * 0.3) * 0.02; q.set(0, 0, Math.sin(a), Math.cos(a)); }, build: () => {
    k.ball(6.4, { ...P(c), scale: [2.55, 1, 1], seg: 30 }); for (const [x, w] of [[-11, 0.5], [-7.4, 0.62], [-3.4, 0.62], [0.8, 0.62], [5, 0.6]]) { const R = 6.4 * Math.sqrt(1 - (x / 16.3) ** 2); k.torus(R + 0.02, 0.3, { ...P(d), at: [x, 0, 0], rot: [0, 0, 90], seg: 26, sides: 5, scale: [1, w / 0.3, 1] }); }
    catHead(k, [15.2, 1, -1.4], 5.4, c, { rot: 152 }); k.tube([[-15.4, 0.6, 0], [-19, 1.6, 0], [-21.6, 5, 0], [-20.6, 9, 0], [-22, 11.6, 0]], (q) => 1.5 - q * 0.55, { ...P(c), sides: 10, step: 1.1 }); k.ball(1.25, { ...P(CREAM), at: [-22, 11.8, 0], seg: 12 }); for (const s of [-1, 1]) k.extrude([[0, 0], [5, 0], [3.6, 4.6], [0.4, 4.6]], 0.4, { ...P(NAVY), at: [-15.6, 0, s * 2.6], rot: [s * 80, 0, 0] });
    k.box(9, 2.5, 3.4, { mat: 'gloss', tint: NAVY, at: [2, -9.2, 0], round: 0.6 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(1.4, 1.1, 0.1, { mat: 'glow', tint: '#ffe9b0', at: [-1 + i * 2, -8.4, s * 1.72] }); for (const x of [-1.4, 5.4]) for (const s of [-1, 1]) k.box(0.12, 1.4, 0.12, { ...P(INK), at: [x, -6.8, s * 1.2] }); k.cyl(0.3, 1.2, { mat: 'gloss', tint: BRASS, at: [-3.6, -8, 0], rot: [0, 0, 90], sides: 8 }); k.box(0.12, 3.4, 0.5, { ...P(CREAM), at: [-4.3, -9.7, 0], rot: [35, 0, 0] });
    k.box(20.6, 4.9, 0.6, { ...P('#232848'), at: [-1.6, -2.6, -6.3], round: 0.2 }); for (const y of [-2.9, 2.1]) k.box(21, 0.5, 0.7, { ...P(YELLOW), at: [-1.6, y, -6.3] }); k.sign({ at: [-1.6, -0.15, -6.64], rot: 180, size: [19.6, 4], text: 'NOW HIRING: LAPS', font: 'pixel', fg: '#ffcf4a', glow: 0.5 });
  } });
  k.mover('airship news', { solid: false, motion: (t, p, q, m) => { p.set(...at(t, [0, 0, 0])); if (!(m.finalT > 0.4)) p.y = AWAY; const a = Math.sin(t * 0.3) * 0.02; q.set(0, 0, Math.sin(a), Math.cos(a)); }, build: () => {
    k.box(20.6, 4.7, 0.2, { ...P('#232848'), at: [-1.6, -2.5, -6.72] }); k.sign({ at: [-1.6, -0.15, -6.86], rot: 180, size: [19.8, 4.2], text: 'DELAYS\n(CAT ON LINE)', font: 'pixel', fg: '#ff6a4a', glow: 0.9 }); for (const s of [-1, 1]) k.ball(1.1, { mat: 'beacon', at: [-1.6 + s * 9.2, -0.15, -6.9], scale: [1, 1, 0.5], seg: 12 });
  } });
}

export function rush(k: TrackKit): void {
  airship(k); rain(k, 'leaflet', [-15, 48, -206, -100], STREET - 2, 34, 110, 4.4); rain(k, 'ticket', [-13, 13, -48, 100], HALL - 1, 22, 70, 3.6);
  // the alarms in the ticket hall come down from the roof, all at once
  k.mover('alarms', { solid: false, motion: (_t, p, q, m) => { const f = Math.min(1, Math.max(0, m.finalT / 0.7)); p.set(0, m.finalT > 0 ? HALL + 9 * (1 - f) * (1 - f) : AWAY, 0); q.identity(); }, build: () => {
    for (const z of [-34, -4, 26, 62, 92]) for (const x of [-6.6, 6.6]) { k.cyl(0.12, 9, { ...P(INK), at: [x, 14.4, z], sides: 5 }); k.cyl(0.95, 0.5, { ...P(INK), at: [x, 14, z], sides: 14 }); k.ball(0.95, { mat: 'beacon', at: [x, 13.6, z], seg: 12 }); }
    k.light([0, 12, 0], '#ff5a3a', { intensity: 1.3, radius: 34, flicker: 'pulse' }); k.light([0, 12, 60], '#ff5a3a', { intensity: 1.3, radius: 34, flicker: 'pulse' });
  } });
  // over the line: where from, where to, and what for
  k.deco(() => { for (const s of [-1, 1]) k.box(0.3, 9, 0.3, { mat: 'steel', tint: '#aab4cc', at: [s * 9.6, HALL + 14.6, 0.4] }); }); const sign = (name: string, text: string, fg: Hex, late: boolean): void => k.mover(name, { solid: false, motion: (_t, p, q, m) => { p.set(0, m.finalT > 0.5 === late ? HALL + 11.8 : AWAY, 0); q.identity(); }, build: () => {
    k.box(19.6, 3.4, 0.6, { ...P('#232848'), round: 0.2 }); k.box(20, 0.4, 0.7, { ...P(late ? RED : YELLOW), at: [0, 3.3, 0] }); k.box(20, 0.4, 0.7, { ...P(late ? RED : BLUE), at: [0, -0.3, 0] }); k.sign({ at: [0, 1.7, -0.34], rot: 180, size: [18.6, 2.7], text, font: 'pixel', fg, glow: 0.6 }); k.sign({ at: [0, 1.7, 0.34], size: [18.6, 2.7], text: 'WRONG WAY.  WELL DONE.', font: 'display', fg });
  } }) as unknown as void;
  sign('departures', 'DEPARTURES:  ALL OF THEM', '#ffcf4a', false); sign('arrivals', 'ARRIVALS:  LATE, BUT WARM', '#ff8a5a', true);
}
