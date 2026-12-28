// Painted paper that people run through: the mountain in the alcove and the walls of the revolving stage. It tears, in the shape of whoever came, and it stays torn until the race is over.
//
// How it is remembered: trigger zones side by side across the paper (`keep`, so they go into ctx.fired, which belongs to the race and is empty again for the next one), one for every hole there can be: a cat wide, and no
// more of them than needed, because every cat asks every zone 120 times a second.
// How it gets into the picture: movers without a body stand at coordinates that are the holes themselves, twenty bits in each number. The paint reads them from the matrix texture of all movers and leaves out what is gone.
// Nothing here is solid, so nothing changes a race.
import { Quaternion, Vector3 } from 'three';
import type { V3, ZoneData } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ease, PAINTINGS, STAGE, STAGE_WALLS, Y } from './dojo_kit.ts';

type P2 = [number, number];
/** What it sounds like. */
const TEAR = 'sfx:paperTear';
const UP = new Vector3(0, 1, 0), WORD = 20, AWAY = -900;
/** Heights of the paws that make a difference, and where a hole made at that height begins. */
const ROWS = [{ from: -0.7, to: 1.7, v: 0 }, { from: 1.7, to: 5.6, v: 2.3 }] as const;

const words = (cols: number): number => Math.ceil(cols / WORD), nameOf = (sheet: string, c: number, r: number): string => `${sheet} ${c}.${r}`;

/** The movers that carry the holes of `sheets`: for each sheet and row the columns, `WORD` to a number. Returns the row of the first one in the matrix texture (row 0 stands still). */
function memory(k: TrackKit, name: string, sheets: string[], cols: number): number {
  const W = words(cols), list = sheets.flatMap((s) => ROWS.flatMap((_, r) => Array.from({ length: W }, (_w, w) => Array.from({ length: Math.min(WORD, cols - w * WORD) }, (_c, c) => nameOf(s, c + w * WORD, r))))); let first = -1;
  const read = (names: string[] | undefined, fired: Record<string, number>): number => { let x = 0; if (names) for (let i = 0; i < names.length; i++) if (fired[names[i]] !== undefined) x += 2 ** i; return x; };
  for (let i = 0; i < list.length; i += 3) { const slot = k.mover(`${name}${i / 3}`, { solid: false, castShadow: false, motion: (_t, p, q, c) => { q.identity(); if (c.fired) p.set(read(list[i], c.fired), read(list[i + 1], c.fired), read(list[i + 2], c.fired)); else p.set(0, 0, 0); }, build: () => {} }); if (first < 0) first = slot + 1; }
  return first;
}

/** What the paint needs: `hole(q, sheet)` = how far a point of the paper (in units from its lower left corner) is from the nearest hole, below 0 = torn away. */
const pars = (first: number, cols: number, pitch: number): string => `
uniform highp sampler2D uRigid;
int tornIn(int i){ int row = ${first} + i/3; return int(abs(texelFetch(uRigid, ivec2((row & 255)*3 + i%3, row >> 8), 0).w) + .5); }
float shred(vec2 p){ // noise with corners: paper tears in straight little stretches
  vec2 s = p + (p.x + p.y)*.36603, i = floor(s), f = s - i; float lo = min(f.x, f.y), hi = max(f.x, f.y); return (1. - hi)*hash21(i) + (hi - lo)*hash21(i + (f.x > f.y ? vec2(1., 0.) : vec2(0., 1.))) + lo*hash21(i + 1.) - .5;
}
float catHole(vec2 p, float h){ // whoever came through, seen from behind, with everything spread out: paws, body, head, ears, tail
  p /= 1.1; float s = h > .5 ? 1. : -1., d = length((p - vec2(0., .62))/vec2(1.02, 1.18)) - 1.; d = min(d, (length((p - vec2(0., 1.92))/vec2(.94, .74)) - 1.)*.8);
  vec2 e = vec2(abs(p.x) - .62, p.y - 2.2); d = min(d, max((e.y*.42 + abs(e.x - e.y*.12) - .5)*.92, -e.y - .3));
  vec2 a = p - vec2(s*.7, .42), b = vec2(s*1.02, .34); float u = clamp(dot(a, b)/dot(b, b), 0., 1.); d = min(d, length(a - b*u) - .23); a = p - vec2(s*1.72, .76); b = vec2(s*.24, .84); u = clamp(dot(a, b)/dot(b, b), 0., 1.); d = min(d, length(a - b*u) - .23 + .05*u);
  float t = atan(p.x, p.y - 1.1); return d - .42*pow(max(0., cos(2.*t + h*19.)), 60.)*step(-.6, p.y); // and a few slits further than that
}
float hole(vec2 q, int sheet){
  float d = 9.; int c0 = int(floor(q.x/${pitch.toFixed(4)}));
  for (int r = 0; r < ${ROWS.length}; r++) for (int w = 0; w < ${words(cols)}; w++) {
    int bits = tornIn(sheet*${ROWS.length * words(cols)} + r*${words(cols)} + w); if (bits == 0) continue; float v = r < 1 ? ${ROWS[0].v.toFixed(1)} : ${ROWS[1].v.toFixed(1)};
    for (int c = max(c0 - ${Math.ceil(2.6 / pitch)}, w*${WORD}); c <= min(c0 + ${Math.ceil(2.6 / pitch)}, w*${WORD} + ${WORD - 1}); c++) if (((bits >> (c - w*${WORD})) & 1) == 1) d = min(d, catHole(q - vec2((float(c) + .5)*${pitch.toFixed(4)}, v), hash21(vec2(float(c) + 3., float(r + sheet*5) + 1.))));
  }
  return d;
}`;
/** After the painting itself: away with what is torn, and round it the white of the paper where its layers have come apart, with a shadow where it curls. `at` = GLSL that says which point of which sheet this is. */
const tear = (at: string): string => `
  { ${at} float d = hole(q, sheet); if (d < 1.6) { d += shred(q*2.6)*.24 + shred(q*7.)*.15; if (d < 0.) discard;
    float white = step(d, .09 + .13*shred(q*3.4 + 40.) + .08*shred(q*11.)), curl = smoothstep(.8, .1, d); vec3 inside = vec3(.95, .91, .82)*(.84 + .22*noise(q*vec2(17., 13.)));
    albedo = mix(albedo*(1. - .34*curl), inside, white); emissive = mix(emissive*(1. - .34*curl), inside*.24, white); } }`;

// ------------------------------------------------------------------------------------------------------ scraps

/** Where a hole has been made: the middle of it, and which way everything flies. */
type Spot = (cell: { sheet: number; c: number; r: number }, at: number, pos: Vector3, dir: Vector3) => void;
const POOLS = 3, EACH = 6, LIE = 7, DRAG = 2.4, SINK = 3.4, dice = (a: number, b: number): number => { const x = Math.sin(a * 91.7 + b * 47.3 + 5.1) * 43758.5453; return x - Math.floor(x); };

/** What flies about for a moment, and then lies there for another. The last few holes have some each. `turn` = radians per second of the floor they fall on, round the middle of the stage. */
function scraps(k: TrackKit, name: string, sheets: string[], cells: { sheet: number; c: number; r: number }[], floor: number, spot: Spot, turn = 0): void {
  if (!k.hasMat('scrap')) k.mat('scrap', { color: '#ffffff', double: true, surf: 'ghost' });
  const names = cells.map((x) => nameOf(sheets[x.sheet], x.c, x.r)), last: number[] = new Array(POOLS).fill(-1); let seen: Record<string, number> | null = null, when = NaN;
  // the newest first; asked for once in every step
  const look = (t: number, fired: Record<string, number>): void => { if (seen === fired && when === t) return; seen = fired; when = t; last.fill(-1); for (let i = 0; i < names.length; i++) { const x = fired[names[i]]; if (x === undefined || t - x > LIE + 1) continue; for (let p = 0, j = i; p < POOLS && j >= 0; p++) { const o = last[p]; if (o < 0 || fired[names[o]] < fired[names[j]]) { last[p] = j; j = o; } } } };
  const pos = new Vector3(), dir = new Vector3(), side = new Vector3(), flat = new Quaternion(), axis = new Vector3();
  const fly = (j: number, a: number): { f: number; s: number; y: number } => { const w = j / EACH * 6.283 + dice(j, 1), x = (1 - Math.exp(-DRAG * a)) / DRAG; return { f: (8 + 9 * dice(j, 2)) * x, s: Math.cos(w) * (0.6 + 4.2 * x), y: Math.sin(w) * (0.7 + 2.6 * x) + (2.6 + 3 * dice(j, 3)) * x - SINK * (a - x) }; };
  const land = ROWS.map((r) => Array.from({ length: EACH }, (_, j) => { let a = 0.05; while (a < 5 && r.v + 1.3 + fly(j, a).y > 0) a += 0.02; return a; }));
  for (let p = 0; p < POOLS; p++) for (let j = 0; j < EACH; j++) k.mover(`${name} scrap ${p}.${j}`, { solid: false, castShadow: false, motion: (t, o, q, c) => {
    q.identity(); o.set(0, AWAY, 0); if (!c.fired) return; look(t, c.fired); const i = last[p]; if (i < 0) return; const cell = cells[i], T = c.fired[names[i]], age = t - T; if (age < 0 || age > LIE + 0.6) return;
    const down = land[cell.r][j], a = Math.min(age, down), f = fly(j, a), h = dice(j, cell.c * 7 + cell.r + cell.sheet * 31), u = ease((age - down + 0.4) / 0.4); spot(cell, T, pos, dir); side.crossVectors(UP, dir);
    o.copy(pos).addScaledVector(dir, f.f).addScaledVector(side, f.s); o.y = floor + 0.05 + j * 0.006 + Math.max(0, pos.y - floor + 1.3 + f.y) - 0.3 * ease((age - LIE) / 0.6);
    axis.set(dice(j, 5) - 0.5, 0.3, dice(j, 6) - 0.5).normalize(); q.setFromAxisAngle(axis, a * (5 + 6 * dice(j, 7)) + h * 6); flat.setFromAxisAngle(UP, h * 6.283); q.slerp(flat, u);
    if (turn && age > down) { const w = turn * (age - down), x = o.x - STAGE.x, z = o.z - STAGE.z; o.x = STAGE.x + x * Math.cos(w) + z * Math.sin(w); o.z = STAGE.z - x * Math.sin(w) + z * Math.cos(w); q.premultiply(flat.setFromAxisAngle(UP, w)); }
  }, build: () => { // a piece with a crease in it
    const s = G.shape(), z = 0.3 + 0.32 * dice(j, 8), n = 5, P = (i: number): V3 => { const a = i / n * 6.283, r = z * (0.7 + 0.6 * dice(j, 9 + i)); return [Math.cos(a) * r, 0.09 * Math.abs(Math.cos(a)) * (j % 2 ? 1 : 2), Math.sin(a) * r * 0.8]; };
    G.vert(s, 0, 0, 0, 0, 1, 0, 0, 0); for (let i = 0; i < n; i++) G.vert(s, ...P(i), 0, 1, 0, 0, 0); for (let i = 0; i < n; i++) s.i.push(0, 1 + (i + 1) % n, 1 + i); k.add(s, { mat: 'scrap', tint: ['#efc766', '#f4efe0', '#55799c', '#efc766', '#e2b552', '#f4efe0'][j], solid: false });
  } });
}

// ------------------------------------------------------------------------------------------------------ the mountain

/** The scroll in the alcove: only paint and paper. From x -17.7 to -7.3, 8 high. `way` = 1: they come out of the hall, -1: into it. */
export function mountain(k: TrackKit, way: 1 | -1): void {
  const x0 = -17.7, W = 10.4, H = 8, z = 33.75, y = Y.hall, cols = 10, pitch = W / cols, name = 'mountain';
  const cells = ROWS.flatMap((_, r) => Array.from({ length: cols }, (_c, c) => ({ sheet: 0, c, r })));
  k.zone('trigger', [x0 + W / 2, y + 3, z], [W, 7.6, 1.4], { name: TEAR });
  for (const { c, r } of cells) F.remember(k, nameOf(name, c, r), [x0 + (c + 0.5) * pitch, y + (ROWS[r].from + ROWS[r].to) / 2, z], [pitch, ROWS[r].to - ROWS[r].from, 1.4]);
  const first = memory(k, 'mountain holes', [name], cols), paint = G.shape();
  k.matLike('byobuFuji', 'byobuFuji', { pars: pars(first, cols, pitch), glsl: `${PAINTINGS.byobuFuji}${tear(`vec2 q = vec2(wpos.x - ${x0.toFixed(1)}, wpos.y - ${y.toFixed(1)}); int sheet = 0;`)}` });
  G.quad(paint, [x0 + W, 0, -0.05], [x0, 0, -0.05], [x0, H, -0.05], [x0 + W, H, -0.05], [0, 0, 1, 1]); G.quad(paint, [x0, 0, 0.05], [x0 + W, 0, 0.05], [x0 + W, H, 0.05], [x0, H, 0.05], [0, 0, 1, 1]);
  k.mover('mountain', { solid: false, motion: (_t, p, q) => { p.set(0, y, z); q.identity(); }, build: () => { k.add(paint, { mat: 'byobuFuji', solid: false }); } });
  scraps(k, 'mountain', [name], cells, y, (cell, _t, pos, dir) => { pos.set(x0 + (cell.c + 0.5) * pitch, y + ROWS[cell.r].v, z); dir.set(0, 0, way); });
}

// ------------------------------------------------------------------------------------------------------ the revolving stage

/** A cat who sits and looks at you, tail up beside it: as a door. */
const SITTING: P2[] = [[-7.4, 0.25], [-7.1, 3], [-6.1, 5], [-5.5, 6], [-5.9, 7.6], [-5.6, 11.9], [-2.7, 9.9], [0, 10.2], [2.7, 9.9], [5.6, 11.9], [5.9, 7.6], [5.5, 6], [6.1, 5], [7, 5.4], [7.5, 7], [7.1, 8.6], [7.7, 9.6], [8.5, 8.8], [8.7, 6.6], [8.2, 4.2], [7.4, 2.6], [7.3, 0.25]];
/** A leaping cat, as a hole in a paper wall. */
const CAT: P2[] = [[-2.6, 0.5], [-1.9, 1.3], [-2.3, 2], [-3.4, 2.3], [-4.1, 3.3], [-3.7, 4.2], [-3.4, 3.4], [-2.7, 2.9], [-1.4, 3], [0.6, 2.9], [1, 3.6], [1.1, 4.7], [1.75, 4.05], [2.4, 4.1], [2.9, 4.8], [3.1, 3.7], [3.3, 3], [2.9, 2.3], [2.3, 2], [3.2, 1.3], [4, 0.6], [3.4, 0.2], [2.2, 0.8], [1.2, 1.3], [-0.6, 1.2], [-1.4, 0.4], [-2.1, -0.2]];
const SPAN = 26, TALL = 12.6, R0 = 10.5, MANY = STAGE_WALLS.length;
const doorOf = (i: number): P2[] => { const m = i % 2 ? -1 : 1, d = SITTING.map(([u, v]): P2 => [16.9 + u * m, v]); return m < 0 ? d.reverse() : d; }, flapOf = (i: number): P2[] => CAT.map(([u, v]): P2 => [3.4 + u * 0.7 * (i % 2 ? -1 : 1), 1.6 + v * 0.7]);
const within = (P: P2[], x: number, y: number): boolean => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };

/**
 * The walls of the revolving stage: painted paper across the whole road, each with a hole the size of a road where an enormous cat went through, and one by a kitten who
 * did not want to be left out. Down to the floor: nobody loses sight of the road, or of himself, while a wall passes. Whoever comes through beside the doors makes a door of their own.
 */
export function scenery(k: TrackKit, spin: number): void {
  const { x: cx, z: cz } = STAGE, y = Y.hall, cols = 20, pitch = SPAN / cols, names = STAGE_WALLS.map((_, i) => `wall${i}`), way = spin < 0 ? -1 : 1, FIFTH = (2 * Math.PI) / MANY;
  // a cat in the doorway touches no paper
  const cells = STAGE_WALLS.flatMap((_, sheet) => { const door = doorOf(sheet); return ROWS.flatMap((row, r) => Array.from({ length: cols }, (_c, c) => ({ sheet, c, r })).filter(({ c }) => { const u = (c + 0.5) * pitch; return !([-0.4, 0, 0.4].every((x) => [0.4, 1, 1.5].every((h) => within(door, u + x, row.v + h)))); })); });
  // the walls go round, so their zones do: asked for its hour, each of them first goes to where the wall is then. (`dir` only says whether the track has been mirrored.)
  const along = (sheet: number, u: number) => { let last = NaN; return function (this: ZoneData, t: number): boolean { if (t === last) return true; last = t; const a = sheet * FIFTH - spin * t, m = this.dir![0]; this.center[0] = m * (cx + (R0 + u) * Math.cos(a)); this.center[2] = cz - (R0 + u) * Math.sin(a); this.quat[1] = m * Math.sin(a / 2); this.quat[3] = Math.cos(a / 2); return true; }; };
  for (let i = 0; i < MANY; i++) k.zone('trigger', [cx, y + 3, cz], [8, 7.6, 1.4], { name: TEAR, dir: [1, 0, 0], when: along(i, 4) });
  for (const { sheet, c, r } of cells) k.zone('trigger', [cx, y + (ROWS[r].from + ROWS[r].to) / 2, cz], [pitch, ROWS[r].to - ROWS[r].from, 1.4], { name: nameOf(names[sheet], c, r), keep: true, dir: [1, 0, 0], when: along(sheet, (c + 0.5) * pitch) });
  const first = memory(k, 'stage holes', names, cols), paper = pars(first, cols, pitch);
  for (const mat of new Set(STAGE_WALLS)) k.matLike(mat, mat, { pars: paper, glsl: `${PAINTINGS[mat]}${tear(`vec2 o = vec2(wpos.x*vWorld.x < 0. ? -vObj.x : vObj.x, -vObj.z); vec2 q = vec2(length(o) - ${R0.toFixed(1)}, vObj.y); int sheet = int(mod(floor(atan(o.y, o.x)*${(1 / FIFTH).toFixed(6)} + .5), ${MANY.toFixed(1)}));`)}` });
  k.mover('scenery', { solid: false, motion: (t, p, q) => { p.set(cx, y, cz); q.setFromAxisAngle(UP, -spin * t); }, build: () => STAGE_WALLS.forEach((mat, i) => k.group({ rot: i * 72 }, () => {
    k.extrude([[0, 0.25], ...doorOf(i), [SPAN, 0.25], [SPAN, TALL], [0, TALL]], 0.14, { mat, at: [R0, 0, 0], solid: false, surf: 'ghost', holes: [flapOf(i)] }); k.box(SPAN + 1, 0.5, 0.5, { mat: 'lacquer', at: [R0 + SPAN / 2, TALL, 0], solid: false, id: 0.47 }); for (const x of [0, SPAN]) k.box(0.5, TALL + 0.5, 0.5, { mat: 'lacquer', at: [R0 + x, 0, 0], solid: false, id: 0.47 });
  })) });
  scraps(k, 'stage', names, cells, y + 0.1, (cell, at, pos, dir) => { const a = cell.sheet * FIFTH - spin * at, r = R0 + (cell.c + 0.5) * pitch; pos.set(cx + r * Math.cos(a), y + ROWS[cell.r].v, cz - r * Math.sin(a)); dir.set(-Math.sin(a), 0, -Math.cos(a)).multiplyScalar(-way); }, -spin);
}
