// The B-Side, what lies about, who has come, what the song hears, and what is written where.
import { CREAM, HOT, SUN, tag } from './needle_gear.ts';
import type { BackKit } from './needle_back_look.ts';
import { BAND, FACE, GULLET, HOLE_AT, LEDGE, LIFT } from './needle_back_plan.ts';
import { BUTTON, MIXER, ONE, PADS, RUNWAY, SLAB, TWO, arc, at } from './needle_plan.ts';

const M = MIXER.y;
/** What the wall says. Lap by lap somebody gets nearer to it. */
export const MESSAGE = [{ big: 'SU DEEF', small: 'there is no hidden message' }, { big: 'DEEF SU', small: 'getting warmer' }, { big: 'FEED US', small: 'it was never hidden' }];
export const NIGHT = { club: 'ENIN BULC', door: 'esaelp ,rood eht ta sevil thgie', tonight: 'TONIGHT:\nLAST NIGHT', dogs: 'IF YOU CAN READ THIS\nBRING A SPOON' };

export function goodies(k: BackKit): void {
  k.items([RUNWAY.x + RUNWAY.turn, RUNWAY.y, RUNWAY.back + RUNWAY.turn], -90, { gap: 3 }); k.items([31, LEDGE.y, -116.6], 110, { count: 3, gap: 2.8 }); k.items([105.2, 1, -60], 0, { count: 4 }); k.items([-3, M, 91], -115, { count: 4, gap: 2.8 }); k.items(at(ONE.x, ONE.z, ONE.road, -62, ONE.y), 0, { count: 4 }); k.items(BAND[5], -45, { count: 2, gap: 3 });
  k.kibble(LIFT.slice(1, 7), 7, 0); k.kibble([[104, 0.9, -40], ...GULLET.slice(2, 6)], 6); k.kibble(arc(TWO.x, TWO.z, TWO.road - 9, 120, 30, TWO.y), 7); k.kibble(BAND.slice(2, 10), 8); k.kibble([[-67, 1.5, 112], [-61, 5, 126], [-56, -3, 139]], 4); k.kibble([[-56, -3, 139], [-42, 7, 153], [-29, -3, 167]], 5);
  for (const [i, s] of [-1, 0, 1].entries()) { const p = [...SLAB].reverse()[2 + i * 2]; k.kibble([[p[0], M, p[2]], [p[0] - 2, M, p[2] - (s + 1)]], 2); }
  for (let r = 0; r < 3; r++) { const x = PADS.x + (1 - r) * 7, z = PADS.z0 + (r + 0.5) * PADS.size; k.kibble([[x, M + 1.6, z - 2], [x, M + 1.6, z + 2]], 2); }
}
export function guests(k: BackKit): void {
  const sit = (x: number, y: number, z: number, tx: number, tz: number, pose?: 'sit' | 'loaf' | 'sleep' | 'wave') => k.spectator([x, y, z], (Math.atan2(tx - x, tz - z) * 180) / Math.PI, pose ? { pose } : {});
  sit(-172, 2.3, 97, -130, 80, 'loaf'); sit(-162, 1.2, 103, -120, 80, 'wave'); sit(-181, 0, 10, -150, 0); sit(-182, 0, -22, -150, -20, 'wave'); sit(-180, 0, -96, -140, -50);
  sit(26, M, -44, 0, -40, 'sleep'); sit(25.5, M, 6, 0, 10); sit(30.5, 25, -30, 0, -20); sit(30.5, 25, -10, 0, 0, 'wave'); sit(30.5, 25, 12, 0, 20, 'loaf'); sit(30.5, 25, 50, 0, 60, 'wave'); sit(-29.5, M, 92, 0, 90, 'wave'); sit(-10, M, 103, 10, 95);
  sit(176, 2.3, 97, 130, 60, 'loaf'); sit(152, 1.2, 104, 120, 70, 'wave'); sit(140, 1.2, 104, 110, 70); sit(182, 0, -30, 160, -10); sit(132, 0, -108, 104, -100, 'wave'); sit(76, 0, -92, 100, -100); sit(-72, BUTTON.y, -98.4, -72, -106, 'wave'); sit(24, LEDGE.y, -101, 26, -114, 'loaf');
}
/** What the song hears. Under the desk it is as dull as under a pillow, and before the button it sinks lower and lower. */
export function ears(k: BackKit): void {
  const R = RUNWAY; k.zone('trigger', [R.x, R.y + 4, 229], [22, 12, 44], { name: 'fader:filter', rot: 180 }); k.zone('trigger', [R.x, R.y + 4, 202], [22, 12, 9], { name: 'fader:filter' });
  k.zone('trigger', [R.x, R.y + 4, 199], [22, 10, 4], { name: 'my-music:drop' }); k.zone('trigger', [R.x, R.y + 4, 196], [22, 10, 4], { name: 'sfx:cannon' });
  k.zone('trigger', [FACE.x, 2, -52], [22, 9, 12], { name: 'sfx:monsterYawn' }); k.zone('trigger', [104, -4, -14], [20, 14, 34], { name: 'fader:filter' }); k.zone('trigger', [78, -5, 64], [20, 15, 42], { name: 'fader:filter', rot: 131 });
  k.zone('trigger', [8, M + 6, 88], [44, 14, 50], { name: 'fader:all:house', rot: -90 }); k.zone('trigger', [-72, 7, -56], [8, 12, 14], { name: 'my-sfx:needleDrop' }); k.zone('trigger', at(ONE.x, ONE.z, ONE.road, -150, 4), [22, 8, 14], { name: 'my-sfx:vinylScratch', rot: 30 }); k.zone('trigger', [-62, 0, 118], [40, 14, 6], { name: 'sfx:crowd' });
}
/** Somebody has laid the table where everybody comes down. Written for those in the air. */
export function placemat(k: BackKit): void {
  k.group({ at: [73.6, 0, -95.6] }, () => k.plain(() => {
    k.box(24, 0.06, 17, { mat: 'paint', tint: '#1f8f78', solid: false }); for (const q of [-1, 1]) { k.box(24, 0.1, 0.7, { mat: 'lamp', tint: SUN, at: [0, 0, q * 7.6], solid: false }); k.box(0.7, 0.1, 14.5, { mat: 'lamp', tint: SUN, at: [q * 11, 0, 0], solid: false }); }
    k.cyl(5.2, 0.16, { mat: 'gloss', tint: CREAM, at: [2.6, 0, 0], sides: 32, solid: false }); k.cyl(3.5, 0.22, { mat: 'paint', tint: '#e8c9a4', at: [2.6, 0, 0], sides: 28, solid: false });
    k.box(6, 0.18, 0.5, { mat: 'steel', at: [1.2, 0, 6.2], solid: false }); k.cyl(1, 0.2, { mat: 'steel', at: [5, 0, 6.2], sides: 16, solid: false }); // a spoon, to the right of the plate, as it should be
  }));
  k.sign({ at: [65.2, 0.12, -95.6], rot: [-90, -90, 0], size: [13, 3.6], text: 'RESERVED FOR DINNER', font: 'display', fg: '#fff0da' });
}
export function notes(k: BackKit): void {
  tag(k, [156, 13, -106], -90, [40, 9], 'DO NOT FEED THE RECORD', '#ffffff', '#5b2fb0'); for (const z of [-120, -92]) k.box(1, 13, 1, { mat: 'metal', at: [156.8, 0, z], solid: false });
  tag(k, [-94, 9, -124], 0, [40, 9], 'NO REQUESTS. EXCEPT FOOD.', '#ffffff', '#5b2fb0'); for (const x of [-106, -82]) k.box(1, 9, 1, { mat: 'metal', at: [x, 0, -124.8], solid: false });
  tag(k, [HOLE_AT[0], HOLE_AT[1], HOLE_AT[2]], [0, 128, 0], [13, 4.4], 'BURP. SORRY', '#2a1018', SUN);
  tag(k, [28.9, 21.8, -46], [0, -90, 0], [26, 5], 'THIS SIDE DOWN', '#2a1018', SUN); tag(k, [28.9, 18.6, -14], [0, -90, 4], [20, 7], 'FRAGILE\n(THE COOK)', '#ffffff', '#ff4565'); tag(k, [28.9, 22, 30], [0, -90, 0], [30, 4.4], 'PURR LEVEL: EMPTY', '#2a1018', '#41e07a'); tag(k, [32.2, 18.4, 26], [0, 90, 0], [38, 9], 'THE B-SIDE', '#ffffff', HOT);
  tag(k, [-32.08, 7.4, 40], [0, -90, 0], [40, 7], 'TSOPHCTARCS JD', '#fff0da', '#c9462f'); tag(k, [-32.08, 1.9, 40], [0, -90, 0], [32, 3], 'has not eaten since the A-side', '#2a1018', '#fff0da');
  tag(k, [-86, -9.4, 114.25], 0, [46, 6.6], 'SOUP OF THE DAY: LAVA', '#2a1018', SUN);
}
export function flyover(k: BackKit): void {
  k.flyover({ from: [-30, 34, 170], to: [-90, 46, 90], lookFrom: [0, 30, 340], lookTo: [-40, 60, -200], dur: 3.6 }, { from: [106, 34, -112], to: [101, 9, -58], lookFrom: [104, 4, -20], lookTo: [104, 7, 0], dur: 3.6 }, { from: [-150, 52, 96], to: [30, 30, 176], lookFrom: [-100, 16, -10], lookTo: [0, 10, 260], dur: 3.8 });
}
