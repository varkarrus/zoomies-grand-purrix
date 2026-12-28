// BRAIN FREEZE: what stands about, by night. The front's own things turned round, and what has happened here since.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import { gliding } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as B from './ice_back_plan.ts';
import { block, escape, lantern, meowmoth, museum, SHAPE } from './ice_cave.ts';
import { at, crystals } from './ice_land.ts';
import { C, flat, lamp, shine } from './ice_look.ts';
import { crowd, penguin, slider } from './ice_penguins.ts';
import * as P from './ice_plan.ts';
import type { Stop } from './ice_plan.ts';
import { bend, offing, trees, wood } from './ice_shore.ts';
import { company, gate, icecream, oddities, puddles, thermometer, tiers, van } from './ice_stand.ts';
import { bunting, spoon, toppings } from './ice_sundae.ts';

const { Y, Z, CHIMNEY, HIM, SUB } = P, { STRAW, DOCK, STEPS, PING } = B, RAD = Math.PI / 180;

export function back(k: TrackKit): void { stand(k); below(k); dock(k); aboard(k); outside(k); finale(k); }

/** Lanterns beside a road, left and right in turn; every other one really shines. */
function lanterns(k: TrackKit, stops: Stop[], o: { from: number; to: number; every: number; out: number; keep?: (x: number, z: number) => boolean }): void {
  const path = k.curve(stops); for (let s = o.from, i = 0; s < Math.min(o.to, path.length); s += o.every, i++) {
    const f = path.at(s), q = i % 2 ? 1 : -1, x = q * (f.w + o.out), p: V3 = [f.pos.x + f.right.x * x, f.pos.y, f.pos.z + f.right.z * x]; if (o.keep?.(p[0], p[2]) === false) continue;
    k.place('lantern', { at: p, rot: Math.atan2(f.right.x * -q, f.right.z * -q) / RAD - 90, scale: 1.25, solid: false }); if (i % 2 === 0) k.light([p[0], p[1] + 3.4, p[2]], '#ffc46a', { radius: 17, intensity: 1.2, flicker: 'candle' });
  }
}

// ----------------------------------------------------------------------------------------------------- the stand

function stand(k: TrackKit): void {
  lantern(k); gate(k, P.LINE[0] - 6, 'BRAIN FREEZE'); van(k, 'TONIGHT\nVANILLA\nTUNA\nREGRETS', 140); company(k, false); thermometer(k, ['BRRR', 'BRRRR', 'BRRRRR'], 118); puddles(k); tiers(k); k.deco(() => oddities(k));
  lanterns(k, B.HOME, { from: 30, to: 128, every: 13, out: 2.6 }); k.light([-126, Y.stand + 7, 55], '#ffd9a0', { radius: 26, intensity: 1.8 });
  k.sign({ at: [-150, Y.stand + 3.6, 61], rot: 172, size: [8, 2.6], text: 'MOONBATHING ONLY', fg: C.navy, bg: C.lemon, border: C.navy, font: 'hand' }); k.box(0.4, 4, 0.4, flat(C.stick, [-150, Y.stand - 1, 61.3]));
  // the rim, seen from the far side: half the colony hangs over it and watches who is being drunk
  const c = CHIMNEY, r = STRAW.r + STRAW.lip; k.prop('lookout', () => slider(k)); for (let i = 0; i < 7; i++) { const a = 196 + i * 25; k.place('lookout', { at: [c.x + Math.sin(a * RAD) * (r + 1), STRAW.top + 0.1, c.z + Math.cos(a * RAD) * (r + 1)], rot: [10, a + 180, 0], scale: 1.15 - (i % 3) * 0.12, solid: false }); }
  k.deco(() => {
    // a paper umbrella and a slice of lemon: somebody meant this to be a proper drink
    k.group({ at: [c.x - 13, STRAW.top - 3, c.z + 18], rot: [14, 0, 20] }, () => { k.cyl(0.6, 30, { ...flat(C.stick), sides: 8 }); k.cyl(15, 7.6, { mat: 'awning', at: [0, 23, 0], r2: 0.3, sides: 10, open: true, flat: true }); k.ball(1.2, shine(C.cherry, [0, 31.4, 0], { seg: 10 })); });
    k.group({ at: [c.x - 14, STRAW.top + 5, c.z - 17], rot: [0, 28, 0] }, () => { k.cyl(10, 1.6, { ...shine('#ffd21f', [-0.8, 0, 0], { rot: [0, 0, -90] }), sides: 40 }); k.cyl(9, 1.9, { ...flat('#fff6d0', [-0.95, 0, 0], { rot: [0, 0, -90] }), sides: 40 }); for (let i = 0; i < 8; i++) k.group({ rot: [i * 45, 0, 0] }, () => k.extrude([[-2.7, 7.9], [0, 8.3], [2.7, 7.9], [0.3, 1.1], [-0.3, 1.1]], 2.2, { ...shine('#ffe45e'), rot: 90 })); });
  });
  k.sign({ at: [-190, Y.stand + 5.6, 57.6], rot: 118, size: [11, 5.6], text: 'OLD FURFUL\nSMOOTHIE OF THE DAY', fg: C.ink, bg: C.cream, border: C.rasp, font: 'hand' }); for (const q of [-3, 3]) k.box(0.6, 7.6, 0.6, flat(C.stick, [-190.3 + q * 0.47, Y.stand - 1.6, 57.8 + q * 0.88]));
  k.light([c.x, STRAW.top + 3, c.z], '#ff9fc0', { radius: 34, intensity: 1.5 }); for (let i = 0; i < 6; i++) crowd(k, at(-190 + i * 3.1, 61 + (i % 2) * 2), 205 + i * 6);
}

// ------------------------------------------------------------------------------------------------- under the ice

/** How far a place is from the middle of a road. */
const beside = (stops: Stop[], x: number, z: number): number => { let d = 1e9; for (let i = 1; i < stops.length; i++) { const [a, , c] = stops[i - 1].p, e = stops[i].p[0] - a, f = stops[i].p[2] - c, u = Math.min(1, Math.max(0, ((x - a) * e + (z - c) * f) / (e * e + f * f))); d = Math.min(d, Math.hypot(x - a - e * u, z - c - f * u)); } return d; };

function below(k: TrackKit): void {
  const y = Y.cave; museum(k, true); meowmoth(k); escape(k, true); crystals(k, (x, z) => B.inStraw(x, y + 6, z) > STRAW.r + 5 && beside(B.HALL, x, z) > 12 && Math.hypot(x + 66, z - 53) > 13);
  // the corner he used to stand in, the hole he went through, and where he is now
  k.group({ at: [HIM.wall, 0, Z], rot: 90 }, () => { k.extrude([[-17, y - 3], [17, y - 3], [17, y + 34], [-17, y + 34]], 3, { mat: 'iceWall', holes: [SHAPE.map(([a, b]): [number, number] => [a, y + b - 0.1])], id: 0.8 }); });
  block(k, [-91, y - 0.2, 57], 150, [13, 14, 7.6], 'GONE OUT.\nBACK IN 40,000 YEARS.', () => { k.group({ at: [0, 0.3, 0], scale: 0.78 }, () => k.extrude(SHAPE, 1.2, { ...flat('#123a6e') })); });
  fire(k, [-66, y, 54]);
  lanterns(k, B.HALL, { from: 26, to: 330, every: 23, out: 1.8, keep: (x, z) => B.inStraw(x, y + 6, z) > STRAW.r + 2 && Math.hypot(x + 66, z - 54) > 14 && !(x < -52 && z > 24) }); lanterns(k, [...P.ESCAPE].reverse(), { from: 20, to: 70, every: 21, out: 1.4 });
  k.deco(() => { for (const [x, z, w, l, a] of [[52, 22, 16, 58, -10], [18, 56, 11, 60, 14], [-24, 26, 15, 56, -8], [-80, -20, 10, 34, 8], [-126, -52, 11, 34, -10]] as number[][]) k.group({ at: [x, y, z], rot: [0, 25, a] }, () => { for (const r of [0, 62, 118]) k.group({ rot: r }, () => k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w * 0.3, l, 0], [-w * 0.3, l, 0], { mat: 'shaft' })); }); });
  k.light([P.MOTH.x + 1, y + 11, P.MOTH.z + 13], '#ffe0b0', { radius: 24, intensity: 1.6 }); k.light([-196, y + 8, -8], '#ff9fc0', { radius: 26, intensity: 1.5 }); k.light([-203, y + 9, 27], '#ffb0c8', { radius: 20, intensity: 1.4 });
  // what everybody sees who has fallen through the bite
  k.sign({ at: [-187.6, y + 9.6, 47.4], rot: 206, size: [9, 4.6], text: 'SORRY ABOUT\nTHE STRAW', fg: '#7a2f1c', bg: '#dfe9f2', border: '#c8562a', font: 'hand' }); k.box(0.6, 9, 0.6, flat(C.stick, [-187.4, y, 47.8]));
}

/** He has found out about ice cream, and about fire, and is trying to work out why the two do not go together. */
function fire(k: TrackKit, [x, y, z]: V3): void {
  k.star('at home', 'nyanderthal2', { at: [x + 1, y + 0.2, z], rot: 205, scale: 4.4, act: 'eat', mood: 'happy', lod: 0 });
  k.group({ at: [x - 6.4, y, z - 5] }, () => {
    for (let i = 0; i < 7; i++) { const a = i * 0.9; k.ball(0.9, flat('#8fa0bc', [Math.sin(a) * 2.5, 0.3, Math.cos(a) * 2.5], { scale: [1, 0.7, 1], seg: 8 })); } for (let i = 0; i < 4; i++) k.box(0.7, 0.7, 4, flat('#6b4a34', [0, 0.35 + (i % 2) * 0.5, 0], { rot: [0, i * 47, 0] }));
    k.deco(() => { for (const [r, h, c, o] of [[1.5, 4.2, '#ff7a2a', 0], [1, 3.4, '#ffb52e', 0.5], [0.55, 2.4, '#fff0a0', 0.9]] as const) k.cone(r, h, { ...lamp(c, [o * 0.3, 0.7, o * 0.4]), sides: 7 }); });
  });
  k.light([x - 6, y + 4, z - 4.6], '#ff9a4a', { radius: 24, intensity: 2.2, flicker: 'candle' });
  icecream(k, { at: [x + 6.2, y - 1.6, z - 3.4], rot: [-10, 0, -8], h: 5.6, r: 2.1, scoops: [C.mint, C.rasp, C.mango] }); for (const [i, c] of [C.rasp, C.mango, C.mint, C.lemon].entries()) k.cyl(1.5, 1.7, { ...flat(c, [x - 1.6 + (i % 2) * 3.1, y + (i > 1 ? 1.75 : 0.05), z + 6.6]), r2: 1.7, sides: 14 }); // tubs, mostly empty
  k.sign({ at: [x + 8.6, y + 3.4, z + 0.6], rot: 206, size: [6.4, 3.2], text: 'FIRE: HOT.\nICE CREAM: HOT TOO?', fg: '#7a2f1c', bg: '#dfe9f2', font: 'hand' }); k.box(0.4, 3, 0.4, flat(C.stick, [x + 8.7, y, z + 0.8]));
}

// ------------------------------------------------------------------------------------------------ dock and boat

function dock(k: TrackKit): void {
  const { x1, y1, x2, y2, w } = DOCK, h = w / 2;
  k.deco(() => {
    for (const q of [-1, 1]) { const z = Z + q * (h + 0.5); for (const [x, top] of [[x1 + 0.6, y1], [x2 - 0.4, y1], [x2 + 1.4, y2]]) k.cyl(0.8, top - Y.cave + 2.6, { ...flat('#a5714a', [x, Y.cave - 1, z]), sides: 9 }); k.tube([[x1 + 0.6, y1 + 1.2, z], [(x1 + x2) / 2, y1 + 0.5, z], [x2 - 0.4, y1 + 1.2, z]], 0.24, { ...flat('#e9d7a8'), sides: 6 }); for (const [a, b, u, v] of [[x1 + 1, x2 - 1, Y.cave, y1 - 1], [x2 + 1.4, x2 - 1, Y.cave, y1 - 1]]) k.tube([[a, u, z], [b, v, z]], 0.36, { ...flat('#8a5a3a'), sides: 6 }); }
    for (const [x, y] of [[x1 + 0.02, y1 - 1.6], [x2 + 0.02, y2 - 1.6]]) for (let i = 0; i < 6; i++) k.cone(0.4, 1.2 + (i % 3) * 0.5, { mat: 'cream', at: [x - 0.3, y, Z - 7.5 + i * 3], rot: [180, 0, 0], sides: 6 });
  });
  // the vault above, seen by whoever flies through it in the last lap
  const L = B.LOFT, r = k.rng; for (let i = 0, n = 0; i < 400 && n < 30; i++) { const a = r.range(L.x - 19, L.x + 15), b = r.range(Z - 18, Z + 18), up = P.roof(a, b) + L.lift * Math.min(1, Math.max(0, (20 - Math.hypot(a - L.x, b - L.z)) / 8)); if (Math.abs(b - Z) < 4.5 || P.inSub(a, up, b)[0] < SUB.hull + 3) continue; n++; k.place('icicle', { at: [a, up + 0.8, b], rot: r.range(0, 360), scale: r.range(0.5, 1.15), tint: r.pick(['#8fe6ff', '#b8f2ff', '#a8b8ff']), solid: false }); }
  k.place('lantern', { at: [x1 + 2, y1, Z - h + 0.4], rot: 90, scale: 1.3, solid: false }); k.place('lantern', { at: [x2 + 3, y2, Z - h + 1], rot: 90, scale: 1.3, solid: false }); k.light([x1 + 3, y1 + 5, Z - 5], '#ffc46a', { radius: 24, intensity: 1.6 }); k.light([x2 + 4, y2 + 5, Z - 4], '#ffc46a', { radius: 22, intensity: 1.5 }); k.light([x1 - 9, Y.cave + 6, Z], '#ffc46a', { radius: 24, intensity: 1.4 });
  k.sign({ at: [x1 - 1.2, Y.cave + 5.4, Z - h - 5.2], rot: -72, size: [9.4, 5], text: 'CREW ENTRANCE\nPLEASE SCRATCH', fg: C.white, bg: C.navy, border: C.brass }); k.box(0.6, 4, 0.6, flat(C.stick, [x1 - 1, Y.cave - 1, Z - h - 5.2]));
  // the post goes out with the ping
  k.sign({ at: [x2 - 0.7, y2 + 7.6, Z + h - 1.2], rot: -98, size: [8.4, 4.4], text: 'TORPEDO POST\nWAIT FOR THE PING', icon: 'arrowR', fg: C.white, bg: '#1f6a4a', border: C.brass }); k.box(0.5, 12, 0.5, flat(C.stick, [x2 - 0.3, y2 - 6, Z + h + 0.2]));
  crowd(k, [x1 + 4, y1, Z - 7.6], -70, 0.95); crowd(k, [x1 + 7, y1, Z - 7.9], -84, 0.95); crowd(k, [x2 + 5, y2, Z - 7.2], -90, 0.95);
}

const UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), across = new Vector3().subVectors(new Vector3(...P.sub(0, 1, 0)), new Vector3(...P.sub(0, 0, 0))).normalize(), LEVEL = new Quaternion().setFromUnitVectors(X, across), TURN = new Quaternion();
function aboard(k: TrackKit): void {
  const rot: V3 = [SUB.pitch, SUB.yaw, 0];
  // whoever stacked the tins under the ceiling did not think of the slope: they drop, and roll. When the water comes, they are the first to leave
  // and at the pad they take off, over the step and the heads of everybody on it (0 = on the deck, up to 1 = down again)
  const T = 8.4, f0 = 24, f1 = 138, roll = (g: number): number => f0 + (f1 - f0) * Math.min(1, Math.max(0, (g - 0.12) / 0.78)), r = 1.25, hop0 = B.HATCH.f - 16, hop = (f: number): number => (f > hop0 && f < hop0 + 26 ? (f - hop0) / 26 : 0); for (const [i, side] of [-2.7, 1.7].entries()) { const go = (t: number): number => (((t / T + i * 0.5) % 1) + 1) % 1; k.mover(`tin${i}`, { solid: false, hazard: { kind: 'spin', radius: 1.15, when: (_t: number) => go(_t) > 0.14 && go(_t) < 0.9 && !hop(roll(go(_t))) }, avoid: 2, motion: (t, p, q, c) => { const g = go(t), f = roll(g), h = hop(f), drop = Math.max(0, 1 - g / 0.1); p.set(...P.sub(f, side + 0.5 * Math.sin(f * 0.09), (h ? 34 * h * (1 - h) : B.deckUp(f)) + r + 9 * drop * (2 - drop))); if (g >= 0.9 || c.finalT >= 0) p.y = -400; q.copy(LEVEL).premultiply(TURN.setFromAxisAngle(across, (f - f0) / r)); }, build: () => { k.cyl(r, 3.2, { ...shine(C.steel, [-1.6, 0, 0], { rot: [0, 0, -90] }), sides: 18 }); k.cyl(r + 0.03, 2.3, { ...flat([C.rasp, C.teal][i], [-1.15, 0, 0], { rot: [0, 0, -90] }), sides: 18 }); for (const a of [0, 120, 240]) k.group({ rot: [a, 0, 0] }, () => k.box(1.5, 1, 0.12, flat(C.cream, [0, -0.5, r + 0.02]))); } }); }
  // the ping itself, running up the tube
  k.mover('ping', { solid: false, motion: (t, p, q) => { const u = (((t % PING.every) + PING.every) % PING.every) / PING.open; p.set(...P.sub(P.CHUTE.to - 60 * u, P.CHUTE.side, P.chuteUp(P.CHUTE.to - 60 * u) + 1.8)); if (u > 1) p.y = -400; q.identity(); }, build: () => k.group({ rot }, () => { for (const s of [0, 3, 6]) k.torus(2.3 - s * 0.12, 0.17, { ...lamp('#6dffb0', [0, 0, s], { rot: [90, 0, 0] }), seg: 26, sides: 6 }); }) });
}

// ------------------------------------------------------------------------------------------------------ outside

function outside(k: TrackKit): void {
  const bare: [number, number][] = [[172.5, 9.1], [164.8, 7.6], [158.1, 6.5], [185, -19.1], [156.8, 12.7], [130.2, -33.4]]; // off the wave one arrives fast, and is carried into the first four. The next stands where the tins are, and the last one grew out of the wafers
  trees(k); wood(k, true, P.RUNNY, (x, z) => bare.every(([a, b]) => Math.hypot(x - a, z - b) > 1) && (x < 286 || Math.hypot(x - B.WAVE.x, z - B.WAVE.z) > B.WAVE.r + 27)); bend(k, true); offing(k); bunting(k); toppings(k, [340, 38]); spoon(k);
  const wall = STEPS[0]; lanterns(k, [...P.WOOD].reverse(), { from: 14, to: 74, every: 15, out: 2.8 }); lanterns(k, [...P.TERRACE].reverse(), { from: 8, to: 150, every: 19, out: 3 }); lanterns(k, P.BEND, { from: 12, to: 84, every: 14, out: 3.4, keep: (x, z) => Math.hypot(x - P.TURN.x, z - P.TURN.z) < 37 });
  k.sign({ at: [wall.x + 1.4, 5 + 6.6, wall.z - 15.4], rot: 62, size: [10, 5.4], text: 'WAFERS\nPLEASE TAKE THREE', fg: C.ink, bg: C.cream, border: C.rasp, font: 'hand' }); k.box(0.6, 7, 0.6, flat(C.stick, [wall.x + 1.2, 3.4, wall.z - 15.6]));
  k.sign({ at: [STEPS[1].x - 3, STEPS[1].y + 5, -40.4], rot: 68, size: [7.6, 4.2], text: 'CHERRY', icon: 'arrowU', fg: C.white, bg: C.cherry, border: C.cream }); k.box(0.5, 4, 0.5, flat(C.stick, [STEPS[1].x - 3.2, STEPS[1].y, -40.6]));
  // Gerald, and what he has had today
  const [gx, , gz] = B.GERALD, d = at(gx + 8, gz + 24.4), e = at(gx + 2, gz + 17); /* up on the bank, not behind the kerb: whoever is carried out of the bend runs along there */ k.group({ at: [d[0], d[1] - 0.9, d[2]] }, () => { for (let i = 0; i < 6; i++) k.cyl(1.5, 1.7, { ...flat([C.rasp, C.mint, C.mango][i % 3], [(i < 3 ? i - 1 : i < 5 ? i - 3.5 : 0) * 3.3, i < 3 ? 0 : i < 5 ? 1.75 : 3.5, 0]), r2: 1.7, sides: 14 }); }); k.sign({ at: [e[0] + 0.2, e[1] + 5, e[2]], rot: 104, size: [7.4, 4.2], text: 'GERALD\nON A DIET\n(TOMORROW)', fg: C.ink, bg: C.cream, border: C.rust, font: 'hand' }); k.box(0.5, 5, 0.5, flat(C.stick, [e[0], e[1] - 1, e[2]]));
  for (const p of [[104, 26, -16], [86, 34, -18], [122, 15, -10], [57, 57, -34]] as V3[]) k.light(p, '#ffcf8a', { radius: 26, intensity: 1.1 }); k.light([279, 10, -18], '#ffd9a0', { radius: 26, intensity: 1.3 }); k.light([292, 26, 40], '#ff9fb0', { radius: 26, intensity: 1.2 });
}

// ------------------------------------------------------------------------------------------------- the last lap

/** The ice lets go. A pillar of warm water comes up under the tail, the boat fills with cats, and out they go. */
function finale(k: TrackKit): void {
  k.mover('spout', { solid: false, motion: (t, p, q, c) => { const u = c.finalT < 0 ? 0 : Math.min(1, c.finalT); p.set(0, u > 0 ? -34 * (1 - u) + 0.5 * Math.sin(t * 5) : -400, 0); q.identity(); }, build: () => {
    k.tube([[84, Y.cave - 1, Z], ...B.SPOUT], (u) => 8 - 4.4 * u, { mat: 'steam', sides: 18, step: 3 }); k.tube([[84, Y.cave - 1, Z], ...B.SPOUT], (u) => 5.4 - 3.2 * u, { mat: 'spring', sides: 12, step: 3 });
    for (let i = 0; i < 12; i++) { const a = i * 0.524, r = 8 + (i % 3) * 1.4; k.ball(1.6 + (i % 4) * 0.5, { mat: 'drift', at: [84 + Math.sin(a) * r, Y.cave + 0.3, Z + Math.cos(a) * r], scale: [1, 0.6, 1], seg: 9 }); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7, [x, y, z] = P.sub(140 + Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0.2); k.ball(1 + (i % 3) * 0.35, { mat: 'drift', at: [x, y, z], scale: [1, 0.7, 1], seg: 8 }); } // and foam where it comes down
  } });
  // what has been frozen under the ice for forty years goes up with it: the night watch, with rubber rings
  const path = k.curve(B.SPOUT.map((p) => ({ p }))), glide = gliding(path.frames); for (let i = 0; i < 4; i++) k.mover(`swimmer${i}`, { solid: false, motion: (t, p, q, c) => { const u = (((t / 2.8 + i / 4) % 1) + 1) % 1, f = glide(4 + u * (path.length - 12)), a = t * 2.2 + i * 1.6; p.copy(f.pos).addScaledVector(f.right, Math.sin(a) * 6.4); p.y += 1.6 + Math.cos(a) * 2; if (c.finalT < 1) p.y = -400; q.setFromAxisAngle(UP, a); }, build: () => { penguin(k, { scarf: [C.lemon, C.teal, C.rasp, C.mango][i] }); k.torus(1.35, 0.42, { ...shine([C.rasp, C.mango, C.teal, C.lemon][i], [0, 1.2, 0]), seg: 16, sides: 7 }); } });
  // the water runs on through the boat, uphill, because nobody has told it
  const S = B.STREAM; k.mover('stream', { motion: (_t, p, q, c) => { const u = c.finalT < 0 ? 0 : Math.min(1, c.finalT / 1.2); p.set(0, u > 0 ? -7 * (1 - u) : -400, 0); q.identity(); }, build: () => k.group({ at: SUB.at, rot: [SUB.pitch, SUB.yaw, 0] }, () => k.sweep(Array.from({ length: 41 }, (_, i) => { const f = S.from + ((S.to - S.from) * i) / 40; return { p: [S.side, B.streamUp(f), f] as V3 }; }), [[-S.half, -0.3], [-S.half + 0.5, 0], [0, 0], [S.half - 0.5, 0], [S.half, -0.3]], { mat: 'stream', step: 2 })) });
  // and out of the mouth again, up to the wave: whoever is thrown rides on top of it
  k.mover('jet', { solid: false, motion: (t, p, q, c) => { const u = c.finalT < 0 ? 0 : Math.min(1, c.finalT); p.set(0, u > 0 ? -30 * (1 - u) + 0.35 * Math.sin(t * 6) : -400, 0); q.identity(); }, build: () => {
    const up: V3[] = [[270, 17, Z], [274.6, 26, Z], [280.4, 35.4, Z], [286, 42.6, Z], [290.6, 45.4, Z]]; k.tube(up, (u) => 5.6 - 2.2 * u, { mat: 'steam', sides: 16, step: 3 }); k.tube(up, (u) => 3.5 - 1.3 * u, { mat: 'spring', sides: 12, step: 2.4 });
    for (let i = 0; i < 11; i++) { const a = i * 0.571, r = 4 + (i % 3) * 0.9; k.ball(1.1 + (i % 4) * 0.35, { mat: 'drift', at: [272 + Math.sin(a) * r, Y.nose + 0.1, Z + Math.cos(a) * r], scale: [1, 0.6, 1], seg: 8 }); } for (let i = 0; i < 9; i++) { const a = i * 0.7; k.ball(0.8 + (i % 3) * 0.35, { mat: 'drift', at: [288.6 + (i % 3) * 0.8, 44.2 + Math.cos(a) * 1.4, Z + Math.sin(a) * 5.4], seg: 8 }); }
  } });
  k.mover('all hands', { solid: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 0 ? -400 : 0, 0); q.identity(); }, build: () => {
    const [x, y, z] = P.sub(40, 0, 11.6); k.sign({ at: [x, y, z], rot: [SUB.pitch, SUB.yaw, 0], size: [9.6, 3.8], text: 'ICE IS OFF.\nEVERYBODY OUT', fg: C.navy, bg: C.mango, border: C.navy });
    // the crew leaves the way it has always wanted to
    for (const [i, [px, py, pz]] of ([[262, 58, 62], [318, 62, 8], [303, 55, -8], [292, 72, 22], [322, 74, -12]] as V3[]).entries()) k.group({ at: [px, py, pz], rot: i * 70 }, () => { penguin(k, { scarf: [C.rasp, C.teal, C.lemon][i % 3] }); k.cyl(0.09, 4.4, { ...flat(C.stick, [1.2, 1.6, 0.3]), sides: 5 }); k.cyl(2.6, 1.2, { mat: 'awning', at: [1.2, 5.3, 0.3], r2: 0.1, sides: 9, open: true, flat: true }); });
  } });
}
