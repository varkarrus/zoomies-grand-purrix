// LONG, LONG AGO, what is up: something bright in the sky that gets bigger from age to age, what it loses on the way down, and what it is.
import { Quaternion, Vector3 } from 'three';
import type { Motion, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { LAPS, STONE, FUTURE, PARK, here, type Era, type P } from './time_plan.ts';
import { on } from './time_life.ts';
import { back } from './time_back_plan.ts';
import { GOLD, INK, PINK, WHITE, flat, glow } from './time_shapes.ts';

/** Where in the sky it is, seen from the middle of the valley: first ahead of whoever comes down the sleeper, then ahead of whoever runs home along the tar. And which way its tail points. */
const DIR = new Vector3(-0.96, 0.21, 0.16).normalize(), LAST = new Vector3(-0.44, 0.19, 0.84).normalize(), TAIL = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-0.66, 0.62, -0.42).normalize());
/** Seconds of the last lap (at 150 cc) until it is as near as it can come without landing here. It will not land here. That is not what happened. */
const NEAR = 32;

function wool(k: TrackKit, r: number, seg: number): void { k.ball(r, { mat: 'thread', at: [0, 0, 0], seg }); for (const [i, a] of [[0, 20], [1, 75], [2, 130]] as const) k.torus(r * 0.99, r * 0.05, { mat: 'thread', tint: '#ffd0e8', at: [0, 0, 0], rot: [a, i * 50, a / 2], seg: seg + 4, sides: 4 }); }
function comet(k: TrackKit, name: string, era: Era, r: number, seg: number, dist: number, near?: number): void {
  k.mover(name, { solid: false, castShadow: false, motion: here(era, (_t, p, q, c) => { const T = Math.max(0, c?.finalT ?? 0) * (c?.pace ?? 1), u = Math.min(1, T / NEAR); if (near) p.copy(DIR).lerp(LAST, F.ease(16, 27, T)).normalize().multiplyScalar(dist + (near - dist) * u * u); else p.copy(DIR).multiplyScalar(dist); q.copy(TAIL); }), build: () => k.deco(() => { wool(k, r, seg); k.cone(r * 1.12, r * 7, glow('#ff7a3c', [0, r * 0.25, 0], { sides: 12 })); k.cone(r * 0.74, r * 9.4, glow('#ffd98a', [r * 0.3, r * 0.5, 0], { sides: 9 })); for (const x of [-1, 1]) k.cone(r * 0.5, r * 4.4, glow('#ff9a5a', [x * r * 0.62, r * 0.3, x * r * 0.4], { sides: 7, rot: [0, 0, x * -9] })); }) });
}

/** Loose ends: they come down on the road in the same places every time, and where one is due there is a ring on the ground first. */
function crumbs(k: TrackKit): void {
  const T = 5.4, FALL = 1.5, L = LAPS.stone, R = 1.7, spots: [P[], number, number][] = [[back(L.rim), 0.36, -4.6], [back(L.tar), 0.3, 4.4], [back(L.tar), 0.72, -4.6], [back(L.meadow), 0.34, 5], [back(L.meadow), 0.62, -5.4]], X = new Vector3(1, 0, 0);
  spots.forEach(([list, at, x], i) => {
    const [a, y, b] = on(k, STONE, list, at, x).at, u = (t: number): number => (t + 60 + i * 2.3) % T, up = (s: number): number => (s < FALL ? 74 * (1 - s / FALL) : 3.4 * Math.abs(Math.sin((s - FALL) * 5)) * Math.exp(-(s - FALL) * 2.4));
    k.mover(`crumb${i}`, { solid: false, motion: here(STONE, (t, p, q) => { const s = u(t); if (s > T - 0.5) p.set(a, -300, b); else p.set(a, y + R + up(s), b); q.setFromAxisAngle(X, Math.min(s, 2.6) * 5); }), hazard: { kind: 'spin', radius: R, when: (t) => { const s = u(t); return s > FALL - 0.2 && s < T - 0.6; } }, build: () => k.deco(() => wool(k, R, 8)) });
    k.mover(`mark${i}`, { solid: false, castShadow: false, motion: here(STONE, (t, p, q) => { const s = u(t); p.set(a, s < FALL ? y + 0.12 : -300, b); q.identity(); }), build: () => k.deco(() => { k.torus(R * 1.35, 0.16, glow(PINK, [0, 0, 0], { seg: 18, sides: 4 })); k.torus(R * 0.6, 0.12, glow(PINK, [0, 0, 0], { seg: 12, sides: 4 })); }) });
  });
}

/** Behind the finish somebody has kept a place free for it. */
export const SPOT: V3 = [0, 0, -60];
const DUE = 3.1, SIZE = 7.6;
function landing(k: TrackKit): void {
  F.remember(k, 'home stretch', [0, 8, 146], [28, 18, 8]);
  k.deco(() => { k.torus(8.6, 0.12, { mat: 'flat', tint: GOLD, at: [SPOT[0], 0.06, SPOT[2]], seg: 40, sides: 4 }); k.torus(7.8, 0.08, { mat: 'flat', tint: GOLD, at: [SPOT[0], 0.05, SPOT[2]], seg: 40, sides: 4 }); });
  k.sign({ at: [SPOT[0], 0.1, SPOT[2]], rot: [-90, 0, 0], size: [12, 6], text: 'RESERVED', font: 'serif', fg: '#ffe6a8' });
  k.group({ at: [7.6, 0, -35], rot: -16 }, () => { k.cyl(0.9, 0.3, flat(GOLD, [0, 0, 0], { sides: 12 })); k.cyl(0.16, 4.6, flat(GOLD, [0, 0, 0], { sides: 6 })); k.sign({ at: [0, 5.6, 0.1], size: [6.4, 3], text: 'NEXT EXHIBIT\nROUND. SOFT.\nMIND YOUR HEAD', font: 'serif', fg: INK, bg: WHITE, border: GOLD, double: true }); });
  const pace = (c: Parameters<Motion>[3]): number => c?.pace ?? 1, s = (t: number, c: Parameters<Motion>[3]): number => { const x = F.since(t, c, 'home stretch'); return x < 0 ? -9 : x * pace(c) - DUE; }, X = new Vector3(1, 0, 0);
  k.mover('the ball', { solid: false, motion: (t, p, q, c) => { const u = s(t, c); p.set(SPOT[0], u < -2 ? -300 : u < 0 ? SIZE - 150 * u : SIZE + 7 * Math.abs(Math.sin(u * 3.4)) * Math.exp(-u * 1.7), SPOT[2]); q.setFromAxisAngle(X, u < 0 ? u * 3 : 0.9 * (1 - Math.exp(-u * 1.4))); }, build: () => k.deco(() => wool(k, SIZE, 18)) });
  k.mover('its fire', { solid: false, castShadow: false, motion: (t, p, q, c) => { const u = s(t, c); p.set(SPOT[0], u < -2 || u > 0 ? -300 : SIZE - 150 * u, SPOT[2]); q.identity(); }, build: () => k.deco(() => { k.cone(SIZE * 1.1, SIZE * 5, glow('#ff7a3c', [0, SIZE * 0.3, 0], { sides: 12 })); k.cone(SIZE * 0.7, SIZE * 7, glow('#ffd98a', [0, SIZE * 0.6, 0], { sides: 9 })); }) });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3; k.mover(`plaster${i}`, { solid: false, motion: (t, p, q, c) => { const u = s(t, c), v = Math.min(u, 1.1), R = 3 + 6.4 * v; p.set(SPOT[0] + Math.sin(a) * R, u < 0 ? -300 : Math.max(0.3, 27 + 3 * v - 27 * v * v), SPOT[2] + Math.cos(a) * R); q.setFromAxisAngle(X, v * 5 + i); }, build: () => k.box(2.4, 0.7, 1.8, { mat: 'panel', tint: '#8a86b8', at: [0, 0, 0] }) }); }
  k.zone('trigger', [0, 8, 42], [28, 18, 8], { name: 'sfx:giantStep' });
}

export function sky(k: TrackKit): void {
  comet(k, 'a star', FUTURE, 6, 8, 620); comet(k, 'a bright star', PARK, 15, 10, 560); comet(k, 'not a star', STONE, 44, 22, 760, 330);
  crumbs(k); landing(k);
}
