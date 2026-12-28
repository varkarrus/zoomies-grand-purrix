// Needle Drop, what lies about and who sits there: boxes, kibble, things to knock over, those who came early, what the music hears.
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import { ARM_ONE, ARM_TWO, BUTTON, CANS, EQ, FLIGHT, MIXER, ONE, PADS, PAWS, RUNWAY, TWO, arc, at } from './needle_plan.ts';
import { HOT, SUN, tag } from './needle_gear.ts';

const M = MIXER.y;
export function goodies(k: TrackKit): void {
  k.items([-64, 0, 101.4], -130); k.items([-19, M, 71], 6, { gap: 3 }); k.items([31, 26, -100.5], -98, { count: 4 }); k.items([RUNWAY.x + RUNWAY.turn, RUNWAY.y, RUNWAY.back + RUNWAY.turn], 90, { gap: 3 }); k.items(CANS[7], 90, { count: 2, gap: 3 }); k.items([TWO.x + 52, TWO.y, 0], 180, { count: 4 });
  k.kibble([[-7.5, 6, 188], [-18, 7.5, 176], [-28, PAWS.y + 1, 164]], 4); k.kibble([[-28, PAWS.y + 1, 164], [-38.5, 3.6, 151], [-49, PAWS.y + 1, 138]], 5); k.kibble([[-49, PAWS.y + 1, 138], [-60, 4, 124], [-70, 0.3, 109]], 5);
  k.kibble(arc(ONE.x, ONE.z, ONE.road + 9, -40, -80, ONE.y), 6); k.kibble(arc(TWO.x, TWO.z, TWO.road - 11, 50, 130, TWO.y), 8); k.kibble(CANS.slice(3, 9), 6); k.kibble(ARM_TWO.slice(1, 8), 8);
  for (let r = 0; r < 3; r++) { const x = PADS.x + (r - 1) * 7, z = PADS.z0 + (r + 0.5) * PADS.size; k.kibble([[x, M + 1.6, z - 2], [x, M + 1.6, z + 2]], 2); }
  k.kibble(FLIGHT.slice(1, 7), 7, 0);
}

/** Drinks beside a turntable: every one of them is somebody's fault already. And singles, which stand on their edge until they do not. */
/** `back`: no singles in front of the mixer right of deck two, because there the desk is open. */
export function clutter(k: TrackKit, back = false): void {
  k.knockKind('single', { radius: 1, height: 2.2, sound: 'plastic', build: () => { k.group({ at: [0, 1.1, 0], rot: [84, 0, 0] }, () => { k.cyl(1.1, 0.12, { mat: 'paint', tint: '#1d1738', at: [0, -0.06, 0], sides: 18 }); k.cyl(0.45, 0.16, { mat: 'lamp', tint: HOT, at: [0, -0.08, 0], sides: 12 }); }); } });
  k.knockKind('tape', { radius: 0.9, height: 1.5, sound: 'plastic', build: () => { k.box(2.3, 1.5, 0.42, { mat: 'gloss', tint: '#fff0da', round: 0.1 }); for (const q of [-1, 1]) { k.box(1.9, 0.7, 0.04, { mat: 'lamp', tint: HOT, at: [0, 0.62, q * 0.22] }); for (const x of [-0.45, 0.45]) k.cyl(0.24, 0.05, { mat: 'gloss', tint: '#2a1048', at: [x, 0.97, q * 0.24 - 0.025], rot: [90, 0, 0], sides: 10 }); } } });
  const drinks = ['glass', 'can', 'goblet', 'glass'] as const;
  knockRow(k, drinks, [-88, 0, 98], [-108, 0, 84], 5); knockRow(k, drinks, [-176, 0, 30], [-178, 0, -14], 5); knockRow(k, ['can', 'glass', 'jar'], [84, 0, 92], [106, 0, 80], 5); knockRow(k, drinks, [176, 0, 40], [178, 0, 4], 5); knockRow(k, ['can', 'glass'], [118, 0, -84], [96, 0, -93], 5);
  for (let i = 0; i < 6; i++) k.knock('single', [-60 - i * 3.4, 0, 108 - i * 0.6 - (i % 2) * 1.6], { rot: 60 + i * 17 }); for (let i = 0; i < 5; i++) k.knock('single', [8 - i * 4.4, M, 83.5 - i * 3.6], { rot: i * 40 }); for (let i = 0; i < (back ? 0 : 5); i++) k.knock('single', [52 + i * 4, 0, 78 - i * 3 + (i % 2) * 3], { rot: 90 + i * 9 });
  for (let i = 0; i < 6; i++) k.knock('tape', [-30 + i * 1.6, M, -52 + i * 3.2], { rot: 60 + i * 13 }); for (let i = 0; i < 5; i++) k.knock('tape', [60 + i * 6, 0, -95.5 + i * 1.7], { rot: 100 - i * 17 }); for (let i = 0; i < 4; i++) k.knock('tape', [36 - i * 4, 25.95, -88 - (i % 2) * 2], { rot: i * 31 });
  knock(k, 'clock', [-24, M, -78]); knock(k, 'pencils', [-20, M, -79]);
}

export function early(k: TrackKit): void {
  const face = (x: number, z: number, tx: number, tz: number): number => (Math.atan2(tx - x, tz - z) * 180) / Math.PI, sit = (x: number, y: number, z: number, tx: number, tz: number, pose?: 'sit' | 'loaf' | 'sleep' | 'wave') => k.spectator([x, y, z], face(x, z, tx, tz), pose ? { pose } : {});
  sit(-152, 1.2, 103, -90, 80, 'wave'); sit(-172, 2.3, 97, -120, 60, 'loaf'); sit(-160, 1.2, 104, -100, 70); sit(-181, 0, 10, -150, 0); sit(-182, 0, -22, -150, -20, 'wave');
  sit(26, M, -44, 0, -40); sit(25.5, M, 4, 0, 0, 'sleep'); sit(30.5, 25, -30, 0, -20); sit(30.5, 25, -10, 0, 0, 'wave'); sit(30.5, 25, 6, 0, 10, 'loaf'); sit(30.5, 25, 66, 0, 50, 'wave'); sit(-29.5, M, 88, 0, 84); sit(-24, M, 101, 10, 95, 'wave');
  sit(176, 2.3, 97, 130, 60, 'loaf'); sit(152, 1.2, 104, 120, 70); sit(140, 1.2, 104, 110, 70, 'wave'); sit(182, 0, -30, 160, -10); sit(40, 44, -124, 20, -100, 'wave'); sit(34, 44, -122, 0, -106, 'sleep'); sit(-87, 46, -98, -60, -106, 'wave');
}

/** What the song hears: which pad, how far the fader, how high on the equaliser, and that somebody leans on the button. */
export function ears(k: TrackKit): void {
  k.zone('trigger', at(ONE.x, ONE.z, ONE.road, -150, 4), [22, 8, 14], { name: 'my-sfx:vinylScratch', rot: 30 }); k.zone('trigger', [ARM_ONE[1][0], 6, ARM_ONE[1][2]], [6, 8, 14], { name: 'my-sfx:needleDrop' });
  k.zone('trigger', [32, 10, 94], [34, 30, 74], { name: 'fader:all:house', rot: 90 });
  k.zone('trigger', [(EQ.x0 + 22 + BUTTON.x + 9) / 2, 44, EQ.z], [24, 38, EQ.x0 + 22 - BUTTON.x - 9], { name: 'fader:filter', rot: 90 });
  k.zone('trigger', [BUTTON.x + 6, BUTTON.y + 4, BUTTON.z], [4, 9, 24], { name: 'my-music:drop' }); k.zone('trigger', [BUTTON.x + 1, BUTTON.y + 4, BUTTON.z], [8, 9, 24], { name: 'sfx:cannon' });
  k.zone('trigger', [RUNWAY.x, RUNWAY.y + 4, RUNWAY.land + 14], [24, 14, 20], { name: 'sfx:crowd' });
}

/** Everything that is written in this booth was written by somebody who has seen what happens. */
export function notes(k: TrackKit): void {
  tag(k, [-94, 9, -124], 0, [40, 9], 'NO REQUESTS. NO WATER BOWLS.', '#ffffff', '#5b2fb0'); tag(k, [118, 9, -125], 0, [44, 9], 'THE RECORD IS NOT A CHAIR', '#ffffff', '#1f6fb8'); k.box(1, 9, 1, { mat: 'metal', at: [-106, 0, -124.8], solid: false }); k.box(1, 9, 1, { mat: 'metal', at: [-82, 0, -124.8], solid: false }); k.box(1, 9, 1, { mat: 'metal', at: [104, 0, -125.8], solid: false }); k.box(1, 9, 1, { mat: 'metal', at: [132, 0, -125.8], solid: false });
  tag(k, [28.9, 21.8, -46], [0, -90, 0], [26, 5], 'IF IT IS TOO LOUD YOU ARE A DOG', '#2a1048', SUN); tag(k, [32.2, 18.4, 30], [0, 90, 0], [40, 9], 'NEEDLE DROP', '#ffffff', HOT); tag(k, [32.2, 9.5, 30], [0, 90, 0], [34, 4.6], 'please lick the contacts clean', '#2a1048', '#bff6ff');
  // the wall beside the pads was once the lid of a flight case, and has seen a few baggage belts
  tag(k, [28.9, 20.4, -18], [0, -90, 7], [15, 8], 'FRAGILE\n(THE DJ)', '#ffffff', '#ff4565'); tag(k, [28.9, 18.2, 2], [0, -90, -5], [15, 6], 'THIS SIDE UP. MOSTLY', '#2a1048', '#8ff2ea'); tag(k, [28.9, 15.6, -30], [0, -90, -4], [9, 4], '9 LIVES TOUR', '#2a1048', '#ffb070');
  tag(k, [28.9, 22, 34], [0, -90, 0], [30, 4.4], 'PURR LEVEL: GOOD CAT', '#2a1048', '#41e07a');
  tag(k, [-86, -9.4, 114.25], 0, [46, 6.6], 'THE FLOOR IS LAVA', '#2a1048', SUN); // on the edge of the desk, for whoever comes by on a paw
  tag(k, [-32.08, 7.4, 40], [0, -90, 0], [40, 7], 'DJ SCRATCHPOST', '#fff0da', '#c9462f'); tag(k, [-32.08, 1.9, 40], [0, -90, 0], [32, 3], 'resident since the club was a sofa', '#2a1048', '#fff0da');
}
export function flyover(k: TrackKit): void {
  k.flyover({ from: [-60, 30, 300], to: [20, 22, 236], lookFrom: [-10, 40, -100], lookTo: [0, 44, -130], dur: 3.6 }, { from: [-150, 44, 90], to: [-60, 34, 40], lookFrom: [-80, 2, -30], lookTo: [10, 12, -10], dur: 3.4 }, { from: [70, 60, -20], to: [30, 34, 268], lookFrom: [-60, 46, -106], lookTo: [0, 6, 200], dur: 3.8 });
}
