// HOMEROOM STRETCH, part 11: what a school is full of. Shoe lockers with a secret in them, notices nobody reads, buckets, a trophy for coming second, and a science room that has given up on tidiness.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import * as S from '../props/street.ts';
import { BUTTER, CREAM, flat, GREEN, INK, NAVY, PINK, RED, ROSE, SCHOOL, SKY, SPIN, TEAL, WHITE, WOOD, YELLOW, Y } from './homeroom_plan.ts';
import { LANDING_X, toast } from './homeroom_school.ts';

const { lane1, lane2, stairs, lab } = SCHOOL, H = Y.hill, U = Y.upper, R = Y.roof;

/** A sliding door with a window in it; its face is z = 0. */
function door(k: TrackKit, at: V3, rot: number, name: string, tint: Hex = '#e9b27a'): void {
  k.group({ at, rot }, () => { k.deco(() => { k.box(9.4, 9.4, 0.4, flat(WHITE, [0, 0, 0.1])); for (const q of [-1, 1]) { k.box(4, 8.6, 0.3, { mat: 'wood', tint, at: [q * 2.1, 0.1, 0.3 + q * 0.1] }); k.box(2.8, 3, 0.2, { mat: 'glow', tint: '#d6f0ff', at: [q * 2.1, 4.6, 0.45 + q * 0.1] }); } }); k.sign({ at: [0, 10.4, 0.5], size: [4.4, 1.7], text: name, fg: INK, bg: WHITE, border: INK }); });
}
/** A cork board with paper on it. */
function notices(k: TrackKit, at: V3, rot: number, w: number, texts: [string, Hex][]): void {
  k.group({ at, rot }, () => { k.deco(() => { k.box(w, 5, 0.3, { mat: 'wood', tint: WOOD, at: [0, 0, 0] }); k.box(w - 0.7, 4.3, 0.2, flat('#d9a566', [0, 0.35, 0.12])); }); texts.forEach(([text, bg], i) => { const x = (i - (texts.length - 1) / 2) * (w / texts.length); k.sign({ at: [x, 2.5 + (i % 2 ? 0.25 : -0.2), 0.3], rot: [0, 0, i % 2 ? 4 : -3], size: [w / texts.length - 0.7, 3.2], text, fg: INK, bg, border: WHITE }); }); });
}

function hall(k: TrackKit): void {
  const y = H + 0.04; door(k, [-52, y, lane1 - 9.05], 0, '2-B'); k.box(9.4, 0.06, 13, { mat: 'sisal', at: [-70, y, lane1] });
  k.sign({ at: [-52, H + 11, lane1 + 0], rot: -90, size: [14, 2.2], text: 'INDOOR PAWS ONLY', fg: WHITE, bg: '#4a6f5c', border: WHITE, double: true }); k.deco(() => { for (const q of [-1, 1]) k.box(0.2, 1.2, 0.2, flat(INK, [-52, H + 11.6, lane1 + q * 6])); });
  notices(k, [stairs[0] + 5, H + 6, lane1 + 9.3], 180, 13, [['LOST:\none sock', YELLOW], ['CHOIR\nmeows at 4', PINK], ['FOUND:\none sock', '#bfe8d0']]);
  // umbrellas, all of them borrowed
  k.cyl(1.2, 2.4, { mat: 'steel', tint: NAVY, at: [-35, y, lane1 + 6.6], sides: 12, open: true }); k.deco(() => [RED, SKY, YELLOW, GREEN].forEach((c, i) => k.cone(0.4, 4.4, flat(c, [-35.4 + (i % 2) * 0.8, y + 0.2, lane1 + 6.2 + (i > 1 ? 0.8 : 0)], { rot: [i * 4 - 6, 0, i * 5 - 7], sides: 7 }))));
}

function stairwell(k: TrackKit): void {
  k.deco(() => { for (const q of [-1, 1]) { const z = lane1 + q * 8.5, a: V3 = [stairs[0], H + 3.6, z], b: V3 = [stairs[1], U + 3.6, z]; k.tube([a, b], 0.28, { mat: 'wood', tint: WOOD, sides: 7, straight: true, step: 20 }); for (let i = 0; i <= 6; i++) k.cyl(0.14, 3.2, flat(WHITE, [a[0] + ((b[0] - a[0]) * i) / 6, H + 0.5 + ((U - H) * i) / 6, z], { sides: 5 })); } });
  k.sign({ at: [stairs[0] + 14, H + 15.4, lane1 - 8.94], size: [15, 3], text: 'PLEASE WALK. PLEASE.', fg: WHITE, bg: SKY, border: WHITE });
  [['MATHS', 'milk + milk\n= more milk', '#ffd9d0'], ['ART', 'sit on it\nuntil dry', '#cdeed8'], ['P.E.', 'red dot\n(again)', '#d8e4ff']].forEach(([a, b, bg], i) => k.sign({ at: [stairs[0] + 26 + i * 6.4, H + 17.5 + i * 2, lane1 - 8.94], rot: [0, 0, i * 3 - 3], size: [5.4, 5.6], text: `${a}\n${b}`, fg: INK, bg: bg as Hex, border: WHITE }));
}

function landing(k: TrackKit): void {
  const y = U, w = LANDING_X; k.group({ at: [w - 1.4, y, -114], rot: -90 }, () => { k.box(16.56, 1.2, 2.36, { mat: 'wood', tint: WOOD }); k.box(16.56, 0.4, 2.36, { mat: 'wood', tint: WOOD, at: [0, 4.4, 0] }); k.deco(() => { k.box(16.56, 8.4, 0.3, { mat: 'wood', tint: '#a56a42', at: [0, 0, -1] }); for (const q of [-1, 1]) k.box(0.4, 8.4, 2.4, { mat: 'wood', tint: '#a56a42', at: [q * 8.5, 0, 0] });
    for (let i = 0; i < 7; i++) { const at: V3 = [-6.6 + i * 2.2, i % 2 ? 4.8 : 1.2, 0], c = ['#ffd24a', '#cfd6e6', '#e0a060'][i % 3] as Hex; k.lathe([[0, 0], [0.55, 0], [0.5, 0.35], [0.14, 0.6], [0.14, 1.1], [0.66, 1.6], [0.74, 2.5], [0, 2.4]], { mat: 'gloss', tint: c, at, sides: 12 }); } }); k.sign({ at: [0, 9.6, 0.4], size: [14, 2], text: 'NAPPING: 2ND PLACE', fg: NAVY, bg: BUTTER, border: NAVY }); });
  S.vendingMachine(k, [w - 2.2, y, -96.4], { rot: -90, scale: 0.36, color: RED, text: 'MILK' }); S.vendingMachine(k, [w - 2.2, y, -101], { rot: -90, scale: 0.36, color: SKY, text: 'TEA' }); k.sign({ at: [w - 0.06, y + 14, -98.6], rot: -90, size: [15, 6], text: 'CLASS OF THE YEAR\n(we did not say which)', fg: NAVY, bg: '#fff3dc', border: ROSE }); k.sign({ at: [w - 0.06, y + 12, -130], rot: -90, size: [12, 6], text: 'NO CATNIP\nBEFORE NOON', fg: WHITE, bg: GREEN, border: WHITE });
  for (const z of [-90.6, -135]) knock(k, 'plant', [w - 2, y, z], { scale: 1.6 });
  // what one looks at while sliding round the corner
  k.sign({ at: [30, y + 10.6, SCHOOL.z0 + 0.68], size: [12, 6.4], text: 'CLEANING DUTY\nMON: the dog\nTUE: the dog', fg: WHITE, bg: '#4a6f5c', border: WOOD }); k.sign({ at: [17, y + 10, SCHOOL.z0 + 0.68], rot: [0, 0, 4], size: [6.4, 6.4], text: 'MISSING\nour dog', fg: INK, bg: '#fff3dc', border: RED });
  k.star('cleaning duty', 'student4', { at: [33.6, y, SCHOOL.z0 + 3], rot: 20, scale: 2.6, act: 'sit', mood: 'sleepy' });
  // the core of the bend: glass cases with the frogs of year one
  k.box(0.6, R - U - 1, 15, { mat: 'wall', tint: CREAM, at: [stairs[1] + 1.4, y, (lane1 + lane2) / 2] }); notices(k, [stairs[1] + 1.8, y + 3.4, -114], 90, 12, [['EXAM\ntoday', '#ffd9d0'], ['EXAM\ntomorrow', '#fff0c0'], ['NAP\nalways', '#cdeed8']]);
}

function corridor(k: TrackKit): void {
  const y = U, z = lane2 + 7.85; door(k, [2, y, z], 180, '2-A'); door(k, [-28, y, z], 180, '2-B');
  k.deco(() => { for (const x of [-7.4, -20.6]) { k.group({ at: [x, y, z], rot: 180 }, () => { k.box(7.6, 5, 0.3, flat(WHITE, [0, 3, 0])); for (const q of [-1, 1]) k.box(3.3, 4.2, 0.2, { mat: 'glow', tint: '#d6f0ff', at: [q * 1.75, 3.4, 0.16] }); // heads that turn after whoever runs past
    for (const q of [-1.5, 1.7]) { k.cyl(0.8, 0.1, flat(NAVY, [q, 4.4, 0.4], { rot: [90, 0, 0], sides: 12 })); for (const e of [-1, 1]) k.box(0.5, 0.5, 0.1, flat(NAVY, [q + e * 0.5, 4.9, 0.4], { rot: [0, 0, 45] })); } }); } });
  // outside wall: windows with the sky in them
  k.deco(() => { for (let i = 0; i < 6; i++) { const x = 6 - i * 11; if (x < -52) continue; k.box(8, 6, 0.4, flat(WHITE, [x, y + 3, lane2 - 9.35])); for (const q of [-1, 1]) k.box(3.5, 5.2, 0.3, { mat: 'glow', tint: '#a9dcf6', at: [x + q * 1.85, y + 3.4, lane2 - 9.15] }); } });
  k.sign({ at: [lab + 0.56, U + 17, lane2], rot: 90, size: [15, 5.4], text: 'SCIENCE ROOM\nBUTTER SIDE DOWN', fg: WHITE, bg: TEAL, border: YELLOW });
}

/** Toasters in a row, a board full of proof, and cables: it turns out that this runs the whole town. */
function science(k: TrackKit, down = false): void {
  const y = U, z = SCHOOL.z1 - 1.4; k.group({ at: [-54, y, z], rot: 180 }, () => { k.box(17, 8, 0.4, { mat: 'wood', tint: WOOD, at: [0, 5, 0] }); k.box(16, 7, 0.3, { mat: 'board', at: [0, 5.5, 0.12] }); }); k.sign({ at: [-54, y + 9, z - 0.36], rot: 180, size: [15, 6.4], text: 'TOAST falls butter down\nCAT falls feet down\nTOAST + CAT = town electricity', fg: '#f4fff6' });
  if (!down) for (const [x, w] of [[-71.4, 6], [-66, 4]] as const) k.box(w, 3.4, 3, { mat: 'wood', tint: '#d9b48a', at: [x, y, -122] });
  if (!down) k.deco(() => { for (let i = 0; i < 3; i++) { const x = -73 + i * 2.6; k.box(2, 1.5, 1.5, { mat: 'steel', tint: [RED, SKY, YELLOW][i], at: [x, y + 3.4, -122], round: 0.3 }); k.box(1.2, 0.9, 0.3, flat('#e8a552', [x, y + 4.6, -122.2])); } for (const [a, b] of [[[-70, y + 0.2, -95], [SPIN[0] - 7, y + 0.2, SPIN[2] + 5]], [[-66, y + 0.2, -95], [SPIN[0] - 4, y + 0.2, SPIN[2] + 7]]] as [V3, V3][]) k.tube([a, [(a[0] + b[0]) / 2 + 3, y + 0.2, (a[2] + b[2]) / 2], b], 0.3, { mat: 'paint', tint: INK, sides: 6, step: 2 }); });
  if (!down) knockRow(k, ['bottle', 'glass', 'jar'], [-67.4, y + 3.4, -122], [-64.6, y + 3.4, -122], 3); k.group({ at: [-44, y, -92] }, () => { k.box(9, 3.4, 3.6, { mat: 'wood', tint: '#d9b48a' }); k.group({ at: [-1, 3.4, 0] }, () => toast(k, 1.3)); });
  k.sign({ at: [-69.8, y + 3.4, -89.9], rot: 180, size: [5, 2], text: 'POWERS THE TOWN', fg: YELLOW, bg: INK });
}

/** Beds of vegetables, sheets of the sick room, and what the art club left. */
function garden(k: TrackKit): void {
  const y = R; for (let i = 0; i < 4; i++) { const x = -8 + i * 13; k.box(9, 1.1, 2.6, { mat: 'wood', tint: WOOD, at: [x, y, -92.6] }); k.deco(() => { for (let j = 0; j < 4; j++) { const px = x - 3 + j * 2; if (i % 2) { k.cone(0.7, 1.7, flat(GREEN, [px, y + 1, -92.6], { sides: 6 })); k.ball(0.34, { mat: 'gloss', tint: RED, at: [px + 0.5, y + 1.6, -92.1], seg: 7 }); } else { k.cyl(0.08, 2.4, flat(GREEN, [px, y + 1, -92.6], { sides: 4 })); k.ball(0.8, { mat: 'paint', tint: YELLOW, at: [px, y + 3.6, -92.8], squash: 0.5, seg: 9 }); k.ball(0.4, { mat: 'paint', tint: '#7a4a34', at: [px, y + 3.8, -92.6], seg: 7 }); } } }); }
  S.washingLine(k, [-4, y + 5.6, -122], [22, y + 5.6, -122], { clothes: 7, scale: 0.42 }); for (const x of [-4, 22]) k.cyl(0.2, 5.8, flat(TEAL, [x, y, -122], { sides: 6 }));
}
function top(k: TrackKit): void {
  garden(k); const y = R; S.waterTank(k, [-14, y, -130], { scale: 0.62, color: SKY, text: 'TEA' }); S.airCon(k, [8, y, -133], { mount: 'roof', scale: 0.6 }); S.airCon(k, [16, y, -133], { mount: 'roof', scale: 0.6 }); S.bench(k, [33, y, -131], { scale: 0.5, rot: 20 }); S.ventPipe(k, [-26, y, -134], { scale: 0.6 });
  k.box(12, 0.08, 8, { mat: 'awnRed', at: [44, y, -126], rot: 14, surf: 'road' }); for (const [x, z, c] of [[41, -127, NAVY], [46, -124.6, ROSE], [48, -128, GREEN]] as [number, number, Hex][]) k.box(2, 0.8, 1.4, { mat: 'gloss', tint: c, at: [x, y + 0.08, z], rot: x * 7 }); knock(k, 'fruit', [44, y + 0.1, -125], { look: 1 }); knock(k, 'mug', [43, y + 0.1, -128.4]); knock(k, 'bottle', [47, y + 0.1, -122.6], { look: 1 });
  k.sign({ at: [21, y + 3.4, SCHOOL.z1 - 1.3], rot: 180, size: [12, 3], text: 'NO JUMPING\nOFF THE ROOF', fg: WHITE, bg: RED, border: WHITE });
  k.sign({ at: [30.6, y + 3, -91], rot: 180, size: [4.6, 2], text: '(this way)', fg: INK, bg: YELLOW }); k.cyl(0.18, 2.2, flat(INK, [30.6, y, -90.8], { sides: 5 }));
}

/** `down`: the middle of the science room is needed for something else. */
export function dress(k: TrackKit, o: { down?: boolean } = {}): void { hall(k); stairwell(k); landing(k); corridor(k); science(k, o.down); top(k); }
