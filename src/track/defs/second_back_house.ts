// MIDNIGHT SNACK, part 6: who lives here, and what they are up to at this hour. A hall full of bedrooms and of boards that creak, an owner who is not in his frame, a hill with a night shift, and a chimney with opinions.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { ease, since } from '../feats.ts';
import { AFTER_IT, sconce } from './second_back_cheese.ts';
import { POST, STOREROOM, WINCH } from './second_back_plan.ts';
import { flat, FLUE, ground, inKitchen, KITCHEN, RAD, yawTo } from './second_plan.ts';
import { portrait } from './second_hall.ts';
import { BRASS, CREAM, DARK, GREEN, INK, OAK, onWall, RED, type Unlit } from './second_parts.ts';
import type { Roads } from './second_road.ts';

/** A candle in a saucer, at the height of somebody's paw. */
function candle(k: TrackKit, at: V3, s = 1): void { k.deco(() => k.group({ at, scale: s }, () => { k.cyl(0.5, 0.12, { mat: 'gloss', tint: BRASS, sides: 10 }); k.cyl(0.2, 0.9, flat(CREAM, [0, 0.1, 0], { sides: 7 })); k.ball(0.2, { mat: 'glow', tint: '#ffd76a', at: [0, 1.25, 0], scale: [0.8, 1.7, 0.8], seg: 6 }); })); }

/**
 * Until the last lap there are only candles indoors; then somebody finds the switch. Both sets of lights belong to a mover that is far below the house when they are out: a light that is merely dark would still take
 * the place of one that burns, as only so many can shine at a time.
 */
export function lights(k: TrackKit, r: Roads, lamps: readonly Unlit[]): void {
  const spots: { at: V3; rot: number; far?: number }[] = [...([[118, 'L'], [96, 'L'], [68, 'R'], [50, 'L'], [36, 'R'], [22, 'L'], [8, 'R']] as const).map(([s, side]) => onWall(r.hall, s, side, 10, 6.6)), ...([[42, 'L'], [46, 'R'], [60, 'L']] as const).map(([s, side]) => onWall(r.pantry, s, side, 10, 8)),
    ...([[5, 'R'], [18, 'L'], [30, 'R'], [44, 'L'], [53, 'R']] as const).map(([s, side]) => onWall(r.honey, s, side, 12.2, 7.4)), ...([[30, 23.2, 16], [62, 23.2, 10], [98, 23.2, 13], [112, 23.2, 9], [112, -23.2, 9], [10, -23.2, 9]] as const).map(([z, x, y]) => ({ at: inKitchen([x, y, z]), rot: KITCHEN.yaw + (x > 0 ? -90 : 90), far: 36 }))];
  for (const p of spots) sconce(k, p);
  k.mover('candlelight', { solid: false, motion: (_t, p, _q, c) => { p.set(0, c.finalT >= 0 ? -400 : 0, 0); }, build: () => { for (const { at: [x, y, z], rot, far = 23 } of spots) k.light([x + Math.sin(rot * RAD) * 1.6, y + 2.6, z + Math.cos(rot * RAD) * 1.6], '#ffb85a', { intensity: far > 30 ? 1.1 : 0.8, radius: far, flicker: 'candle' }); } });
  k.mover('lamplight', { solid: false, motion: (_t, p, _q, c) => { p.set(0, c.finalT >= 0 ? 0 : -400, 0); }, build: () => { k.deco(() => { for (const l of lamps) k.ball(l.r * 1.06, { mat: 'glow', tint: '#ffe39a', at: l.at, seg: 10 }); }); for (const l of lamps) k.light([l.at[0], l.at[1] - 1.4, l.at[2]], '#ffc46a', { intensity: 0.62, radius: l.light }); } });
}

/** The bedrooms along the hall: where, on which side, what is on the door and who is behind it. */
const ROOMS: readonly (readonly [s: number, side: 'L' | 'R', text: string, color: Hex, who: string])[] = [
  [104, 'L', 'ASLEEP', '#3f7fc0', 'student1'], [90, 'R', 'ALSO ASLEEP', RED, 'student6'], [50, 'R', 'GUEST ROOM\n(guest asleep)', '#8a6fc0', 'student2'], [36, 'L', 'LARDER\n(light sleeper)', GREEN, 'student4'], [22, 'R', 'BATH\n(asleep)', '#e8952a', 'student5'], [8, 'L', 'LARDER', RED, 'student3'],
];
/** How long somebody who has been woken stands in the door. */
const STAYS = 7;
/** How far a door swings (radians): right round, until it nearly lies against the wall. Half open it would stand in the way of the view. */
const OPEN = 2.72;
/** What hangs on the inside of the doors, to be read one after the other by whoever runs past. */
const INSIDE = ['I HEARD THAT', 'SO DID I', 'IS IT BREAKFAST?', 'NO, IT IS CHEESE', 'EVEN BETTER', 'WAIT FOR ME'];
/** Boards that creak. Each lies on the side of the hall its door is on: whoever weaves past them all wakes nobody. On the last lap everybody is up anyway. */
export function bedrooms(k: TrackKit, r: Roads): void {
  ROOMS.forEach(([s, side, text, color, who], i) => {
    const w = onWall(r.hall, s, side, 10.7, 0.3), a = w.rot * RAD, R = 3.9, up = (t: number, c: MotionContext): number => { let x = c.finalT >= 0 ? ease(i * 0.3, i * 0.3 + 0.4, c.finalT) : 0; for (const l of [1, 2]) { const q = since(t, c, `board${i}.${l}`); if (q >= 0) x = Math.max(x, ease(0.15, 0.5, q) * (1 - ease(STAYS, STAYS + 0.6, q))); } return x; };
    k.group({ at: w.at, rot: w.rot }, () => k.deco(() => { k.torus(R, R * 0.12, { ...flat(DARK, [0, R, 0]), rot: [90, 0, 0], seg: 28, sides: 6, scale: [1, 1.8, 1] }); k.cyl(R, 0.1, { mat: 'glow', tint: '#ffdc8a', at: [0, R, -0.12], rot: [90, 0, 0], sides: 28 }); k.box(3.2, 2.1, 0.12, flat('#c98a5a', [-1.2, 0.5, 0.02])); k.box(2.9, 0.9, 0.16, flat('#9fc4ff', [-1.2, 1.6, 0.04])); k.ball(0.8, { ...flat(CREAM, [-2, 2.8, 0.02]), scale: [1, 0.6, 0.15], seg: 8 }); }));
    // the leaf turns on the far side, away from one, so that one looks in
    const h = side === 'R' ? 1 : -1, hinge: V3 = [w.at[0] + Math.cos(a) * h * R, w.at[1] + R, w.at[2] - Math.sin(a) * h * R]; k.mover(`leaf${i}`, { solid: false, motion: (t, p, q, c) => { const b = (a + h * up(t, c) * OPEN) / 2; p.set(...hinge); q.set(0, Math.sin(b), 0, Math.cos(b)); }, build: () => {
      k.group({ at: [-h * R, 0, 0.12] }, () => { k.deco(() => { k.cyl(R, 0.3, { mat: 'gloss', tint: color, rot: [90, 0, 0], sides: 28 }); for (const x of [-0.55, 0, 0.55]) k.box(0.14, 2 * R * Math.sqrt(1 - x * x) - 0.3, 0.1, flat(INK, [x * R, -R * Math.sqrt(1 - x * x) + 0.15, 0.32])); k.ball(R * 0.13, { mat: 'gloss', tint: BRASS, at: [0, 0, 0.55], seg: 10 }); for (const y of [-0.52, 0.5]) k.box(2 * R * 0.84, 0.75, 0.24, { mat: 'oak', at: [0, y * R - 0.37, -0.12] }); for (const x of [-0.55, 0, 0.55]) k.box(0.14, 2 * R * Math.sqrt(1 - x * x) - 0.3, 0.06, flat(INK, [x * R, -R * Math.sqrt(1 - x * x) + 0.15, -0.02])); }); k.sign({ at: [0, 0, -0.1], rot: 180, size: [R * 1.62, R * 0.5], text: INSIDE[i], font: 'hand', fg: INK, bg: CREAM, border: INK }); k.sign({ at: [0, R * 0.46, 0.42], size: [R * 1.4, R * 0.46], text, font: 'hand', fg: INK, bg: CREAM, border: INK }); });
    } });
    const out = (t: number, c: MotionContext): number => -1.5 + 3.2 * up(t, c), nx = Math.sin(a), nz = Math.cos(a); k.star(`woken ${i}`, who, { at: w.at, rot: w.rot, scale: 2, lod: 1, act: i % 2 ? 'stand' : 'talk', mood: i % 3 ? 'sleepy' : 'angry', when: (t, c) => up(t, c) > 0.2 && (since(t, c, 'loose') < 3 || !(AFTER_IT as readonly string[]).includes(who)), motion: (t, p, _q, c) => { const o = out(t, c); p.set(w.at[0] + nx * o, w.at[1], w.at[2] + nz * o); } });
    k.mover(`light${i}`, { solid: false, motion: (t, p, q, c) => { const o = out(t, c); p.set(w.at[0] + nx * o + nz * 2, w.at[1] - (up(t, c) > 0.2 ? 0 : 30), w.at[2] + nz * o - nx * 2); q.identity(); }, build: () => { candle(k, [0, 0, 0], 1.7); k.light([0, 3, 0], '#ffc46a', { intensity: 1.2, radius: 20, flicker: 'candle' }); } });
    // the board: two planks a shade too light, on the runner and beyond it
    const f = r.hall.at(s + 4), yaw = Math.atan2(f.tan.x, f.tan.z) / RAD, e = side === 'R' ? -1 : 1, x = -e * 5.4, at: V3 = [f.pos.x + f.right.x * x, f.pos.y, f.pos.z + f.right.z * x];
    k.deco(() => k.group({ at, rot: yaw }, () => { for (const z of [-0.75, 0.75]) { k.box(9.6, 0.07, 1.34, { mat: 'crate', at: [0, 0.13, z], rot: [0, 0, z * 0.5] }); for (const q of [-4.4, 4.4]) k.cyl(0.16, 0.05, flat('#4a4452', [q, 0.21, z], { sides: 6 })); } }));
    k.zone('trigger', [at[0], at[1] + 1.2, at[2]], [9.6, 2, 3], { rot: yaw, name: 'sfx:creak' }); for (const l of [1, 2]) k.zone('trigger', [at[0], at[1] + 1.2, at[2]], [9.6, 2, 3], { rot: yaw, name: `board${i}.${l}`, keep: true, when: (_t, c) => c.finalT < 0 && c.leaderLap === l });
  });
}

/** The owner's frame, without the owner; and the owner, in the kitchen, with his mouth full. */
export function owner(k: TrackKit, r: Roads): void {
  const p = onWall(r.hall, 110, 'R', 8.1, 5.3); portrait(k, p.at, p.rot, 'BACK IN\nFIVE MINUTES');
  k.group({ at: inKitchen([-12.6, 0, 78]), rot: KITCHEN.yaw + 62 }, () => {
    k.star('the owner', 'bilbo', { at: [0, 0, 0], scale: 2.6, act: 'eat', mood: 'panic', lod: 1, when: (_t, c) => c.finalT < 0 }); candle(k, [-3.4, 0, 1.2], 2); k.light([-3.4, 4, 1.4], '#ffb85a', { intensity: 1.3, radius: 26, flicker: 'candle' });
    k.group({ at: [2.6, 0, 1.4], rot: 24 }, () => k.deco(() => { k.cyl(2.2, 1.7, { ...flat('#ffc53a', [0, 0, 0]), sides: 18 }); k.cyl(2.24, 1.1, { ...flat('#d8412f', [0, 0.1, 0]), sides: 18, open: true }); for (const a of [20, 58, 96]) k.ball(0.62, flat('#fff0c0', [Math.sin(a * RAD) * 1.75, 1.7, Math.cos(a * RAD) * 1.75], { seg: 7 })); }));
    k.sign({ at: [6.6, 3.4, 0.2], rot: -14, size: [6, 2], text: 'JUST CHECKING\nWHETHER IT IS STILL GOOD', font: 'hand', fg: INK, bg: CREAM, border: INK }); k.deco(() => k.box(0.3, 3.4, 0.3, flat(OAK, [6.6, 0, -0.1])));
  });
  // the dough sleeps under a blanket. It rises
  const d = inKitchen([15, 0, 52]); k.mover('dough', { solid: true, motion: (t, q, o) => { q.set(d[0], d[1] - 0.5 + 0.35 * Math.sin(t * 1.4), d[2]); o.set(0, Math.sin(KITCHEN.yaw * RAD / 2), 0, Math.cos(KITCHEN.yaw * RAD / 2)); }, build: () => { k.ball(5.2, { mat: 'dough', at: [0, 0, 0], squash: 0.8, seg: 16, part: 0.52 }); k.deco(() => { k.ball(5.36, { mat: 'napkin', at: [0, 0.1, 0], squash: 0.8, seg: 16, part: 0.3 }); for (const s of [-1, 1]) k.torus(0.55, 0.12, { ...flat(INK, [-4.95, 1.75, s * 1.3]), rot: [90, 90, 0], arc: 170, seg: 8, sides: 4 }); }); } });
  k.sign({ at: inKitchen([22.6, 7, 52]), rot: KITCHEN.yaw - 90, size: [8.6, 2.8], text: 'PROVING.\nDO NOT WAKE BEFORE SIX', font: 'hand', fg: INK, bg: CREAM, border: INK });
}

/** The cable, its posts, the cheeses that go home on it, and the one who sees to that. */
export function winch(k: TrackKit): void {
  const F = G.curve(WINCH.map((p) => ({ p })), { step: 0.5 }), L = F[F.length - 1].s, at = (s: number): G.Frame => F[Math.max(0, Math.min(F.length - 1, Math.round(s / 0.5)))];
  k.deco(() => { for (const s of [1, 24, 50, 76, 104, L - 1]) { const f = at(s), x = f.pos.x + f.right.x * 2.6, z = f.pos.z + f.right.z * 2.6, y = ground(x, z) - 1; k.cyl(0.42, f.pos.y + 0.6 - y, flat(DARK, [x, y, z], { r2: 0.3, sides: 7 })); k.tube([[x, f.pos.y + 0.1, z], [f.pos.x, f.pos.y - 0.35, f.pos.z]], 0.2, { ...flat(DARK, [0, 0, 0]), sides: 5, straight: true }); k.ball(0.45, { mat: 'glow', tint: '#ffd98a', at: [x, f.pos.y + 1, z], seg: 8 }); } });
  for (const s of [26, 78, L - 1]) { const f = at(s); k.light([f.pos.x + f.right.x * 2.6, f.pos.y + 1.6, f.pos.z + f.right.z * 2.6], '#ffc46a', { intensity: 0.9, radius: 22 }); }
  k.prop('hung cheese', () => k.deco(() => { k.cyl(0.06, 1.5, flat(CREAM, [0, -1.6, 0], { sides: 4 })); k.cyl(0.95, 0.8, { ...flat('#ffc53a', [0, -2.4, 0]), sides: 14 }); k.cyl(0.98, 0.3, { ...flat('#d8412f', [0, -2.2, 0]), sides: 14, open: true }); }));
  for (let i = 0; i < 6; i++) k.mover(`homeward${i}`, { solid: false, motion: (t, p, q) => { const f = at((((t * 7 + (i * L) / 6) % L) + L) % L); p.set(f.pos.x, f.pos.y - 0.1, f.pos.z); q.set(0, 0, 0.05 * Math.sin(t * 2 + i), 1).normalize(); }, build: () => k.place('hung cheese', { at: [0, 0, 0] }) });
  // the treadwheel at its upper end
  const x = -40, z = -28, y = ground(x, z), yaw = yawTo([x, z], [-56, -42]); k.group({ at: [x, y, z], rot: yaw }, () => { k.deco(() => { for (const s of [-1, 1]) k.tube([[s * 2.6, -1, -2.6], [s * 2.6, 5, 0], [s * 2.6, -1, 2.6]], 0.34, { mat: 'oak', sides: 6, straight: true }); k.cyl(0.3, 6.4, { mat: 'gloss', tint: BRASS, at: [3.2, 5, 0], rot: [0, 0, 90], sides: 8 }); }); k.star('the night shift', 'student1', { at: [0, 0.75, 0], scale: 1.9, act: 'run', lod: 1, speed: 14, mood: 'sleepy' }); k.sign({ at: [0, 11.4, 0], size: [8, 2.4], text: 'NIGHT SHIFT', font: 'display', fg: CREAM, bg: '#3f4a9a', border: CREAM }); k.light([0, 7, 4], '#ffc46a', { intensity: 1, radius: 20 }); });
  k.mover('treadwheel', { solid: false, motion: (t, p, q) => { const a = yaw * RAD / 2, b = -t * 1.4 / 2, [sy, cy, sr, cr] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)]; p.set(x, y + 5, z); q.set(cy * sr, sy * cr, -sy * sr, cy * cr); }, build: () => k.deco(() => { for (const s of [-1.8, 1.8]) k.torus(4.5, 0.28, { mat: 'oak', at: [s, 0, 0], rot: [0, 0, 90], seg: 24, sides: 5 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI; k.box(3.8, 0.2, 0.9, { mat: 'crate', at: [0, Math.cos(a) * 4.5, Math.sin(a) * 4.5], rot: [(a / RAD), 0, 0] }); } }) });
}

/** The flour store. It is where everything ends up that anybody has ever put into the dumb waiter. */
export function lost(k: TrackKit): void {
  const { y } = STOREROOM; for (const [x, z, n] of [[-80.6, -7, 9], [-80.4, -3.4, 14], [-80.8, 0.4, 6], [-79.6, 9.4, 11]] as const) for (let i = 0; i < n; i++) k.place('plate', { at: [x + 0.2 * Math.sin(i * 1.7), y + i * 0.42, z + 0.2 * Math.cos(i * 2.3)], rot: i * 40, scale: 1.25 });
  k.place('listener', { at: [-79.4, y, 4.8], rot: 100, scale: 1.3 }); for (const [x, z, r] of [[-60.6, 2.6, 10], [-63.6, 4.4, 70]] as const) k.group({ at: [x, y, z], rot: r }, () => { k.lathe([[0, 0], [1.9, 0], [2.3, 1.2], [1.9, 3], [0.6, 3.6], [1.1, 4.4]], { mat: 'sack', sides: 10, surf: 'slick' }); });
  k.sign({ at: [-82.4, y + 8.4, -1.6], rot: 90, size: [11, 3.4], text: 'LOST PROPERTY\n(dishes only)', font: 'hand', fg: INK, bg: CREAM, border: INK });
}

/** What the chimney has to say to visitors, outside and, for those who do not listen, inside. */
export function warnings(k: TrackKit): void {
  const { x, z, r } = FLUE, out = (yaw: number, y: number, off: number, text: string, bg: Hex, size: [number, number]): void => { const a = yaw * RAD; k.sign({ at: [x - Math.sin(a) * off, y, z - Math.cos(a) * off], rot: yaw + 180, size, text, font: 'hand', fg: INK, bg, border: INK }); };
  out(POST.yaw + 50, 87, r + 2.3, 'DELIVERIES:\nFRONT DOOR', CREAM, [8, 3]); out(POST.yaw - 50, 87, r + 2.3, 'NOT A\nFRONT DOOR', '#ffe08a', [7, 3]);
  const s = 116 * RAD; for (const [y, text] of [[78, 'WE SAID\nFRONT DOOR'], [60, 'MIND THE KETTLE\nit is asleep']] as const) k.sign({ at: [x + Math.sin(s) * (r - 1.7), y, z + Math.cos(s) * (r - 1.7)], rot: [-52, 296, 0], size: [9, 3], text, font: 'hand', fg: INK, bg: CREAM, border: INK });
  for (const y of [84, 68, 54]) k.light([x, y, z], '#ffa85a', { intensity: 1, radius: 20 });
}
