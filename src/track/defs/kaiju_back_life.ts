// Behind the Scenes, small things: houses to run through, notices of the props department, who sits and watches, what one hears, and everything one picks up on the way.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { paint } from './kaiju_beasts.ts';
import { DOCK, FINISH, HOLE, HOUSE, SEA, STADIUM, TOWER } from './kaiju_plan.ts';
import { BACK } from './kaiju_places.ts';
import { houses, settle } from './kaiju_quarter.ts';
import type { Roads } from './kaiju_back_road.ts';
import { CAMERA, LIP } from './kaiju_back_plan.ts';
import { words } from './kaiju_back_set.ts';
import { hoarding } from './kaiju_sets.ts';

/** The understudies: houses that stand in the road and weigh nothing. */
export function extras(k: TrackKit, R: Roads): void {
  houses(k); settle(k, BACK, { street: R.bay, town: R.town, bowl: R.bowl, span: R.rise, line: R.east, pier: R.floor });
  for (const [x, z] of [[-168, -72], [-152, -112], [-124, -106], [-118, -84]]) k.knock('dish', [x, HOUSE.top, z]);
}

export function notices(k: TrackKit): void {
  const say = (x: number, z: number, rot: number, text: string, o: Parameters<typeof hoarding>[4] = {}, y = -0.1): void => hoarding(k, [x, y, z], rot, text, o), sign = (at: V3, rot: number | V3, w: number, h: number, text: string, fg: string, bg: string, font: 'display' | 'hand' | 'serif' = 'display', glow?: number): void => { k.sign({ at, rot, size: [w, h], text, font, fg, bg, glow }); };
  // the fork: up to the bridge, or through the gate to lunch
  say(-99, 192.6, 112, 'STUNT CATS: UP\nTHE BRIDGE', { w: 11, h: 4.6, up: 4, bg: '#ffd23f' }); say(-97, 167.6, 66, 'EVERYBODY ELSE:\nLUNCH, STRAIGHT ON', { w: 11, h: 4.4, up: 3.6, bg: '#d8346a', fg: '#fff3b8' });
  k.group({ at: [-163.5, SEA - 1, 164], rot: 76 }, () => { for (const s of [-1, 1]) k.box(0.5, 9, 0.5, paint('#5a4a6a', [s * 2, 0, -0.35])); k.box(6.4, 5.4, 0.3, paint('#5a4a6a', [0, 8.6, -0.2])); k.sign({ at: [0, 11.3, 0], size: [6, 5], icon: 'arrowR', fg: '#ffffff', bg: '#2f9e6f', glow: 0.7 }); });
  // on the way up
  k.sign({ at: [-150, 27.8, 122.9], size: [17, 3], text: 'ONE BRIDGE AT A TIME', font: 'hand', fg: '#3a2342', bg: '#fff4dc' }); k.sign({ at: [-150, 47.6, 80.9], size: [18, 3.4], text: 'LEAP. IT IS ONLY WATER', font: 'display', fg: '#fff3b8', bg: '#c8432e', glow: 0.5 });
  sign([-187.6, 39.6, -14], 58, 16, 5, 'CLOSED SET.\nTHE CLIMB IS OVER THERE', '#ffffff', '#c8432e', 'hand');
  // the lip over the town, and the roof beneath it
  k.group({ at: [LIP.x - 1, LIP.y, -92], rot: -90 }, () => { for (const s of [-1, 1]) k.box(0.7, 12.4, 0.7, { mat: 'steel', at: [s * 9.8, -1, 0], solid: false }); k.box(20.4, 0.7, 0.7, { mat: 'steel', at: [0, 11, 0], solid: false }); k.sign({ at: [0, 9, 0.1], size: [16, 3.4], text: 'FLYING SCENE', font: 'display', fg: '#ffffff', bg: '#2f7fd0', glow: 0.9 }); });
  say(-116, -72, -62, 'STUDIO TOUR:\nTHIS WAY DOWN', { w: 8, h: 3.6, up: 2.4, font: 'hand', bg: '#ffe0ea' }, HOUSE.top); say(-157, -122, -20, 'ROOF OF THE YEAR\n(only year so far)', { w: 9, h: 3.4, up: 2.2, font: 'hand', bg: '#fff4dc' }, HOUSE.top);
  // Broadcasting House: which way across so much roof
  for (const [x, z, r] of [[-166, -66, 66], [-152, -86, 38], [-131, -94, 3]]) k.sign({ at: [x, HOUSE.top + 0.05, z], rot: [-90, 0, r], size: [7, 7], icon: 'chevrons', fg: '#ffd23f' });
  // stadium
  sign([91, 21.6, -101.8], -78, 6, 2.4, 'CAMERA CAR ONLY', '#ffffff', '#c8432e'); say(103, -88.6, 196, 'KEEP OFF THE GRASS.\nIT IS PAINT', { w: 9, h: 3.4, up: 3, font: 'hand', bg: '#fff4dc' });
  // town
  k.group({ at: [57, -0.1, -60], rot: 150 }, () => { for (const s of [-1, 1]) k.box(0.3, 11.4, 0.3, paint('#5a4a6a', [s * 3.4, 0, -0.35])); k.box(10, 5, 0.35, paint('#5a4a6a', [0, 10.8, -0.25])); k.board({ at: [0, 13.3, 0.02], size: [9.4, 4.4], fg: '#3a2342', bg: '#ffd23f', small: '#6b4a3a', words: words(['SHORT CUT', 'while he is asleep'], ['SHORT CUT', 'he is still asleep'], ['TOO LATE', 'he is up and has a job']) }); }); say(89.6, -66, 210, 'WINDOWS: PAINTED.\nDOORS: PAINTED', { w: 9.6, h: 3.6, up: 3, font: 'hand', bg: '#fff4dc' });
  say(66, 98.4, 196, 'STUNT CUSHION\none cat at a time', { w: 8, h: 3.6, up: 2.6, font: 'hand', bg: '#ffe0ea' }); k.sign({ at: [76, -2.1, DOCK.from - 0.5], rot: 180, size: [15, 2.3], text: 'YOU ALMOST HAD IT', font: 'display', fg: '#ffffff', bg: '#c8432e' });
  sign([57.6, 9.4, 140.4], 128, 11, 3, 'FISH MARKET', '#ffffff', '#e2503f', 'display', 0.5);
  // the home stretch, for those who have time to read
  say(-12, 191.8, 112, 'NO HOUSE WAS HURT', { w: 9, h: 2.6, up: 3.4, bg: '#2f9e6f', fg: '#ffffff' }); say(-34, 192.6, 112, '(one was tickled)', { w: 8, h: 2.2, up: 3.2, font: 'hand', bg: '#fff4dc' });
  say(-190, 192, 62, 'MY SISTER BUILT\nTHE TINY ONES', { w: 11, h: 4.6, up: 3.6, font: 'hand', bg: '#ffe0ea' });
}

/** Everybody who is not needed in this scene. */
export function audience(k: TrackKit): void {
  const S: [number, number, number, number, number, 'sit' | 'loaf' | 'sleep' | 'wave'][] = [[130.1, 0, 29.9, -122, 7, 'sit'], [134.5, 0, 20.9, -110, 1, 'wave'], [116, 0, -34, -60, 9, 'loaf'], [90, 0, -76, -110, 3, 'sit'], [-113, HOUSE.top, -50, 200, 5, 'sit'], [-174, HOUSE.top, -98, 70, 8, 'sleep'], [-120, HOUSE.top, -120, 10, 0, 'loaf'], [-228, 0, 181, 170, 4, 'wave'], [-244, 0, 168, 130, 6, 'sit'], [-248, 0, 150, 100, 10, 'loaf'], [-243.4, 7.5, 112, 60, 1, 'sleep'], [91, 0, 142, -110, 11, 'wave']];
  for (const [x, y, z, r, c, pose] of S) k.spectator([x, y, z], r, { coat: c, pose }); for (const a of [-150, -182, -214, -246, -290, -322]) { const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180); k.spectator([STADIUM.x + 58.5 * s, 22, STADIUM.z + 58.5 * c], a + 180, { pose: a % 4 ? 'sit' : 'wave' }); }
}

export function noises(k: TrackKit): void {
  const at = (name: string, x: V3, size: V3, when: (t: number, c: MotionContext) => boolean = () => true): void => { k.zone('trigger', x, size, { name: name.includes(':') ? name : `sfx:${name}`, when }); }, early = (_t: number, c: MotionContext): boolean => c.finalT < 0;
  at('camera', [FINISH[0] - 6, 3, 180], [8, 12, 24]); at('vinylScratch', [FINISH[0] - 14, 3, 180], [6, 12, 24], early); at('crowd', [-212, 3, 176], [8, 12, 22]); at('flyby', [-150, 34, 44], [24, 16, 8], early); at('whoosh', [LIP.x + 5, LIP.y + 4, -92], [6, 16, 20]); at('dogBark', [-22, 18, -76], [12, 12, 20], early); at('monsterYawn', [70, 18, -90], [8, 12, 20]); at('feather', [2, 14, 141], [22, 34, 22]);
}

export function goodies(k: TrackKit): void {
  k.start(FINISH, -90, { width: 11 });
  k.items([-150, 13.5, 114], 180, { count: 5 }); k.items([-238, 7.5, 112], 180, { count: 3 }); k.items([22, 13.4, -75.8], 90, { count: 5 }); k.items([84.6, 0, -44], 40, { count: 5 }); k.items([60, 0, 174.4], -70, { count: 5 }); k.mover('tower boxes', { solid: false, motion: (_t, p, q, c) => { q.identity(); p.set(0, c.finalT < 0 ? 0 : -900, 0); }, build: () => { k.items([TOWER.x, 7, -22], 0, { count: 2, gap: 5 }); } });
  k.kibble([[-90, 0, 180], [-122, 0, 178], [-142, 0, 168], [-150, 1, 146]], 7); k.kibble([[-150, 36.4, 31], [-151, 40.4, 24], [-152, 41, 17]], 4); k.kibble([[-152, 45, 14.8], [-152, 57, 14.8]], 3); k.kibble([[LIP.x + 4, 57.4, -92], [-104, 58, -91.4], [-88, 46, -90], [-74, 29, -88]], 7);
  k.kibble([[-172, 0.1, 180], [-204, 0, 178], [-226, 0, 168], [-236, 0, 150]], 5); k.kibble([[-238, 7.5, 120], [-236, 9.4, 82], [-221, 21.4, 38], [-206, 27.2, -2], [-182, 33.2, -38]], 8); k.kibble([[-164, HOUSE.top, -70], [-150, HOUSE.top, -90], [-114, HOUSE.top, -95]], 5); k.kibble([[HOLE.to - 0.5, 17, -74], [-1, 17.8, -74], [5, 15.4, -74]], 3);
  k.kibble(CAMERA.map((p): V3 => [p[0], p[1] + 0.2, p[2]]), 9); k.kibble([[138, 11, -112], [141, 9, -130], [126, 4.6, -152]], 5); k.kibble([[65, 6.9, -36], [65, 6.9, 4], [65, 2, 36]], 6); k.kibble([[60, -1, 86], [58, -4.6, 105]], 3); k.kibble([[76, 2.8, 110], [76, 3.6, 115], [76, 2.2, 121]], 3);
  // none on the ways of the last lap: until then there is nothing under them
  for (const [x, y, z, yaw] of [[-94, 0, 180, -90], [118, 0, -20.4, 48], [-192, 0, 180, -90]]) k.boostPad([x, y + 0.035, z], yaw, { w: 6 }); k.boostPad([-226.6, 0.035, 164.6], -141, { w: 6 }); k.boostPad([-238, 7.54, 103], 180, { w: 6 }); k.boostPad([-122, HOUSE.top + 0.035, -94.6], 90, { w: 7 }); k.boostPad([-173.9, 34.035, -47.8], 139, { w: 6, l: 6 }); k.boostPad([-232.4, 12.64, 71], [-15.6, 161.5, 0], { w: 6, l: 7 }); k.boostPad([-200.5, 28.76, -11.5], [-7.6, 150, 0], { w: 6, l: 7 });
  k.flyover({ from: [-36, 20, 196], to: [-46, 9, 181], lookFrom: [-120, 26, 150], lookTo: [-150, 40, 60], dur: 3.6 }, { from: [-72, 78, -40], to: [30, 52, 10], lookFrom: [-150, 52, -80], lookTo: [104, 6, -110], dur: 3.8 }, { from: [30, 9, 170], to: [-38, 5, 183], lookFrom: [-60, 16, 180], lookTo: [-66, 13, 180], dur: 3 });
}

