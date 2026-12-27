// Breakfast Dash, outside: the flower box between the two open windows, the brick front of the house, and the garden behind it all.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { BLUE, BRASS, BUTTER, CEIL, CORAL, CREAM, DEEP, DUCK, INK, SAGE, SILL, STEEL, TEAL, TOMATO, TOP, WHITE, WINDOWS, lamp, matte, runnerRug, shiny, steel } from './kitchen_room.ts';
import { catFace, fan, here } from './kitchen_things.ts';

const LAWN = -8;

/** A name on a stick, for gardeners and other readers. The `back` is for cats who look over their shoulder. */
function label(k: TrackKit, at: V3, rot: number, text: string, back: string, w = 3.2, h = 1.5): void {
  k.group({ at, rot: [-6, rot, (at[0] * 7) % 5] }, () => { k.deco(() => { k.box(0.32, 1.8, 0.16, { mat: 'woodFlat' }); k.box(w, h, 0.2, matte(CREAM, [0, 1.7, 0.04], { round: 0.09 })); }); k.sign({ at: [0, 1.7 + h / 2, 0.16], size: [w - 0.3, h - 0.25], text, fg: INK, font: 'hand' }); k.sign({ at: [0, 1.7 + h / 2, -0.08], rot: 180, size: [w - 0.3, h - 0.25], text: back, fg: INK, font: 'hand' }); });
}

/** Flower box outside, from one window to the next: a trodden path with herbs on both sides. `back`: trodden toward +x. */
export function flowerbox(k: TrackKit, back = false): void {
  const cx = -74, w = 116; k.box(w, 3, 13, { mat: 'planter', at: [cx, SILL - 4, 109.5] }); k.box(w, 1.05, 12, { mat: 'soil', at: [cx, SILL - 1.05, 109.5], world: true });
  k.box(w + 1, 1.6, 1.2, { mat: 'planter', at: [cx, SILL - 0.4, 116.2] }); for (const x of [cx - w / 2, cx + w / 2]) k.box(1.2, 1.6, 13, { mat: 'planter', at: [x, SILL - 0.4, 109.8] });
  for (const o of WINDOWS) if (o.open) k.box(o.w, 0.6, 4.3, { mat: 'trim', at: [o.x, SILL - 0.6, 101.35] }); // sills
  k.wedge(9.4, SILL - TOP, 16, { mat: 'block', tint: 1.2, at: [-16, TOP, 95.3], rot: -90 }); k.box(25, SILL - TOP, 16, { mat: 'block', tint: 1.2, at: [-36.5, TOP, 92] }); // breadboards up to the sill
  const way: V3[] = [[-38.4, SILL, 105.6], [-43.6, SILL, 107.2], [-52, SILL, 108.8], [-70, SILL, 109.7], [-88, SILL, 109.2], [-98, SILL, 107.6], [-105.5, SILL, 105], [-109, SILL, 103.8]]; runnerRug(k, '#ffffff', 4.5, back ? way.reverse() : way, { mat: 'trail', fringe: false, lift: 0.04 });
  k.deco(() => {
    // crumbs, half a loaf and its knife next to the way up
    H.bread(k, [-42.6, SILL, 88.4], { kind: 'round', scale: 2.5, rot: 30 }); H.cutlery(k, [-31, SILL, 86], { kind: 'knife', scale: 3.4, rot: 96 }); for (let i = 0; i < 14; i++) k.ball(0.14 + (i % 4) * 0.07, matte(i % 2 ? '#c98a4a' : '#efc890', [-27 - ((i * 47) % 20), SILL + 0.06, 86.6 + ((i * 31) % 60) / 10], { seg: 5 })); k.torus(1.1, 0.22, matte('#a86b3c', [-46.6, SILL + 0.02, 97.6], { scale: [1, 0.3, 1], seg: 18, sides: 5 })); for (const s of [84.6, 99.4]) k.box(24.4, 0.05, 0.35, matte('#a86b3c', [-36.5, SILL, s])); k.box(0.35, 0.05, 14.8, matte('#a86b3c', [-48.4, SILL, 92]));
    for (let i = 0; i < 29; i++) k.box(0.9, 1.7, 0.5, matte(CREAM, [-18.4 - i * 3.97, SILL - 2.9, 116.1], { rot: [0, 0, (i % 3) * 2 - 2], round: 0.2 })); k.box(w - 1, 0.35, 0.3, matte(CREAM, [cx, SILL - 1.35, 116.2])); // a little picket pattern on its front
  });
  k.prop('k-pebble', () => k.ball(0.62, matte('#fff4df', [0, 0.1, 0], { seg: 7, scale: [1, 0.55, 0.8] }))); for (let i = 0; i < 62; i++) { const x = -45 - i * 0.96, mid = 109.7 - ((x + 72) / 30) ** 2 * (x > -72 ? 1.4 : 2); for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2 && (x > -91 || s > 0)) k.place('k-pebble', { at: [x + s * 0.2, SILL, mid + s * 4.85], rot: i * 67, scale: 0.75 + ((i * 13) % 7) * 0.08, tint: i % 3 ? '#ffffff' : '#dccfd8', solid: false }); }
  k.sign({ at: [-37.6, SILL + 0.06, 90.6], rot: [-90, 90, 0], size: [10, 5], text: 'BREAD', fg: '#a86b3c', font: 'serif' });
  H.doormat(k, [-34.6, SILL + 0.03, 101], { text: 'WIPE\nALL FOUR', scale: 1.5, rot: back ? 299 : 119 }); heights(k); herbs(k); lookouts(k);
}

/** Pencil marks on the post of the first window: how tall somebody was, and when. Right behind the lucky cat, where everybody looks. */
function heights(k: TrackKit): void {
  const marks: [number, string, number, number, Hex][] = [[0.7, '8 weeks', 2.7, 0.8, INK], [1.8, '1 year', 2.4, 0.8, INK], [2.9, 'tiptoe', 2.4, 0.8, BLUE], [4, 'with hat', 2.8, 0.85, TOMATO], [5.6, 'on the\ntoaster', 2.8, 1.5, INK], [9, 'according\nto him', 3, 1.5, BLUE], [17, 'the Human', 3, 1, INK]];
  for (const [y, text, w, h, c] of marks) { k.deco(() => k.box(0.04, 0.08, 3, matte(c, [-47.94, SILL + y, 101.5]))); k.sign({ at: [-47.9, SILL + y + h / 2 + 0.12, 101.5], rot: 90, size: [w, h], text, fg: c, font: 'hand' }); }
}

function herbs(k: TrackKit): void {
  const y = SILL;
  k.deco(() => {
    // house side, low enough to look over
    for (let i = 0; i < 4; i++) N.lavender(k, [-56.4 - i * 1.2, y, 103.9], { len: 5, scale: 0.55, seed: i, rot: 8 }); for (let i = 0; i < 5; i++) N.grassTuft(k, [-62.6 - i * 1.2, y, 103.9 + (i % 2) * 0.4], { h: 3, scale: 0.62, seed: i, color: '#6dbf55' }); for (let i = 0; i < 4; i++) N.fern(k, [-71 - i * 2, y, 104.1], { scale: 0.36, seed: i, color: '#4fae6a', rot: i * 70 }); for (let i = 0; i < 5; i++) N.clover(k, [-80.6 - i * 1.5, y, 104 + (i % 2) * 0.4], { scale: 0.56, seed: i, rot: i * 50 });
    // garden side
    for (let i = 0; i < 5; i++) N.tulip(k, [-44 - i * 1.7, y, 114.7 - (i % 2) * 0.6], { scale: 0.52, seed: i, rot: 180 + i * 30, color: ([TOMATO, BUTTER, '#ff9ec4'] as const)[i % 3] }); for (let i = 0; i < 6; i++) N.daisy(k, [-60.4 - i * 1.5, y, 115 - (i % 2) * 0.4], { scale: 0.5, seed: i, rot: 170 + i * 25 }); for (let i = 0; i < 5; i++) N.poppy(k, [-77 - i * 1.6, y, 114.9 - (i % 2) * 0.5], { scale: 0.5, seed: i, rot: i * 40 }); for (let i = 0; i < 4; i++) N.fern(k, [-89.8 - i * 1.7, y, 114.6], { scale: 0.34, seed: i + 2, color: '#7ccf5e', rot: i * 60 }); for (let i = 0; i < 4; i++) N.strawberry(k, [-98.4 - i * 1.9, y, 114.5 - (i % 2) * 0.5], { scale: 0.6, seed: i, rot: i * 80 }); for (let i = 0; i < 4; i++) N.tulip(k, [-107 - i * 1.7, y, 114.4 - (i % 2) * 0.7], { scale: 0.55, seed: i, rot: 150 + i * 30, color: ([BUTTER, '#ff9ec4', TOMATO] as const)[i % 3] });
    // both ends, where nobody runs
    N.roseBush(k, [-23, y, 111.6], { scale: 0.62, color: '#ff7f9a' }); N.bush(k, [-31, y, 113.4], { scale: 0.42, bloom: WHITE }); N.wateringCan(k, [-22.4, y, 106.4], { scale: 0.85, rot: 60, color: TEAL }); N.pumpkin(k, [-118, y, 113.6], { scale: 0.5 }); N.cabbages(k, [-125.6, y, 112.6], { len: 9, scale: 0.7, rot: 90 }); N.gnome(k, [-121.8, y, 113], { scale: 0.62, rot: 100, hat: TOMATO });
  });
  label(k, [-55.2, y, 105.4], 42, 'LAVENDER', 'sniffed', 3); label(k, [-61.4, y, 105.1], 42, 'CHIVES', 'still\nchives', 2.8); label(k, [-69.6, y, 105], 42, 'BASIL\n(not his\nreal name)', 'GARY', 3.3, 2.2); label(k, [-79.4, y, 105.1], 42, 'CATNIP\n(medicinal)', 'what\ncatnip?', 3.1, 1.7); label(k, [-96.4, y, 114.4], 120, 'MINE', 'ALSO MINE'); label(k, [-58.8, y, 114.7], 118, 'THYME\n(running out)', '(ran out)', 4); label(k, [-75.4, y, 114.7], 118, 'PARSLEY', 'for show'); label(k, [-88.6, y, 114.7], 120, 'WEEDS\n(heirloom)', 'do not\ntell them', 3.8);
}

function lookouts(k: TrackKit): void {
  // the other race. It started on Tuesday
  k.deco(() => { N.snail(k, [-66, SILL + 1.2, 116.2], { seed: 1, flag: true, shell: CORAL, scale: 0.52, rot: -90 }); N.snail(k, [-61.6, SILL + 1.2, 116.2], { shell: BLUE, flag: false, scale: 0.44, rot: -90 }); N.ladybird(k, [-83, SILL + 1.2, 116.2], { scale: 0.36, rot: -80 }); });
  k.group({ at: [-70.4, SILL + 1.2, 116.2], rot: 90 }, () => { k.deco(() => { k.cyl(0.14, 2.5, { mat: 'woodFlat', sides: 6 }); k.box(3.5, 2, 0.2, matte(WHITE, [0, 2.4, 0.2], { round: 0.09 })); }); k.sign({ at: [0, 3.4, 0.33], size: [3.2, 1.8], text: 'LAP 1\n(since Tuesday)', fg: TOMATO, font: 'hand' }); k.sign({ at: [0, 3.4, 0.07], rot: 180, size: [3.2, 1.8], text: 'NO\nSPEEDING', fg: TOMATO, font: 'hand' }); });
  // back in through the next window
  k.group({ at: [-127.4, SILL, 107.4], rot: 78 }, () => { k.deco(() => { k.cyl(0.5, 7, { mat: 'woodFlat', sides: 8 }); k.box(11, 4, 0.7, matte(BUTTER, [1.6, 5.4, 0.3], { round: 0.3 })); k.box(8.4, 2.3, 0.6, matte(CREAM, [0.4, 2.4, 0.3], { round: 0.25, rot: [0, 0, 3] })); }); k.sign({ at: [1.6, 7.4, 0.68], size: [10, 3.6], icon: 'arrowR', fg: TOMATO }); k.sign({ at: [0.4, 3.55, 0.64], rot: [0, 0, 3], size: [7.6, 1.9], text: 'BATHS', fg: BLUE, font: 'serif' }); });
  // sunflowers, on tiptoe
  ([[-39, 122.6, 1.08, 178], [-52.6, 124.4, 1.2, 190], [-70.6, 122.8, 1.12, 172], [-80, 125, 1.24, 185], [-97.6, 122.6, 1.1, 176], [-108.6, 124.6, 1.22, 160], [-123, 122.4, 1.16, 140]] as const).forEach(([x, z, s, r], i) => N.sunflower(k, [x, LAWN, z], { scale: s, rot: r, seed: i, mood: (['happy', 'wow', 'smug', 'happy', 'sleep', 'wow', 'happy'] as const)[i], solid: false }));
  N.roam(k, [-60, SILL + 5.4, 115], { r: 6, d: 2, h: 1, time: 9, seed: 1, scale: 0.42 }, () => N.bee(k, [0, 0, 0])); N.roam(k, [-84, SILL + 5.4, 114.6], { r: 8, d: 2, h: 1.2, time: 12, seed: 2, scale: 0.42 }, () => N.bee(k, [0, 0, 0], { seed: 1 })); N.roam(k, [-73, SILL + 6.4, 116], { r: 12, d: 3, h: 1.6, time: 15, seed: 3, scale: 0.55 }, () => N.butterfly(k, [0, 0, 0], { color: '#5aa8ec' })); N.roam(k, [-46, SILL + 6, 116], { r: 9, d: 4, h: 1.8, time: 13, seed: 4, scale: 0.5 }, () => N.butterfly(k, [0, 0, 0], { color: '#f27fb8' }));
  fan(k, [-31.4, SILL, 110], 215, 4, 'wave'); fan(k, [-120.6, SILL, 105.6], 60, 11, 'sit');
}

/** The house from outside: brick, shutters, ivy, a gutter. */
export function facade(k: TrackKit): void {
  const y0 = LAWN, y1 = CEIL + 5, z = 103.15; k.deco(() => {
    let x = 153; const pier = (to: number): void => { if (x - to > 0.1) k.box(x - to, y1 - y0, 0.5, { mat: 'facade', at: [(x + to) / 2, y0, z], world: true }); };
    for (const o of WINDOWS) {
      pier(o.x + o.w / 2 + 1.2); x = o.x - o.w / 2 - 1.2; k.box(o.w + 2.4, o.y - 1 - y0, 0.5, { mat: 'facade', at: [o.x, y0, z], world: true }); k.box(o.w + 2.4, y1 - o.y - o.h - 1, 0.5, { mat: 'facade', at: [o.x, o.y + o.h + 1, z], world: true });
      k.box(o.w + 5, 2.6, 0.9, { mat: 'trim', at: [o.x, o.y + o.h, z + 0.3] }); for (const s of [-1, 1]) { k.box(1.8, o.h, 0.9, { mat: 'trim', at: [o.x + s * (o.w / 2 + 0.6), o.y, z + 0.3] });
        const sx = o.x + s * (o.w / 2 + 8.2); k.group({ at: [sx, o.y, z + 0.5], rot: s * 5 }, () => { k.box(12, o.h, 0.7, matte(DUCK, undefined, { round: 0.2 })); k.box(9.3, o.h - 2.8, 0.1, matte('#4f9fa6', [0, 1.4, 0.36])); for (let i = 0; i < Math.floor((o.h - 3) / 1.55); i++) k.box(9.4, 1.45, 0.24, matte(DUCK, [0, 1.55 + i * 1.55, 0.6], { rot: [-30, 0, 0], id: (i % 3) * 0.3 })); }); } // louvres: cameras come very close here
      if (!o.open) { k.box(o.w + 6, 1, 3, { mat: 'trim', at: [o.x, o.y - 1, z + 1.2] }); }
    }
    pier(-153); k.box(312, 2, 9, { mat: 'trim', at: [0, y1, z + 3.5] }); k.add(H.pipe([[-156, y1 + 0.4, z + 8.6], [156, y1 + 0.4, z + 8.6]], 1.3, { sides: 9 }), steel(STEEL)); k.add(H.pipe([[-140, y1, z + 8], [-140, y1 - 3, z + 5], [-140, y1 - 7, z + 1.8], [-140, -6, z + 1.8], [-140, -7.4, z + 5]], 1.1, { sides: 9, step: 2 }), steel(STEEL)); for (const y of [6, 26]) k.torus(1.3, 0.3, steel(BRASS, [-140, y, z + 1.8], { seg: 12, sides: 5 }));
    for (const [x, w, h, s] of [[-62.4, 10.4, 20, 0], [-75, 13, 26, 1]]) N.ivy(k, [x, SILL, z + 0.3], { w, h, seed: s, bloom: s === 1 ? '#ffd0e0' : undefined }); N.ivy(k, [-146, LAWN, z + 0.3], { w: 14, h: 40, seed: 3 }); N.ivy(k, [12, LAWN, z + 0.3], { w: 18, h: 36, seed: 1, bloom: '#fff0c8' });
    N.birdhouse(k, [-54.6, 27, z + 2], { pole: false, scale: 1.1, color: TOMATO });
  });
  // hangs out over the path like the sign of an inn, so that you read it while running; the camera passes below
  k.group({ at: [-79.6, 20.6, z + 4.4], rot: 90 }, () => {
    k.deco(() => { k.box(6, 3.9, 0.36, shiny(WHITE, undefined, { round: 0.3 })); k.box(8, 0.34, 0.34, matte(INK, [0.6, 4.7, 0], { round: 0.1 })); k.ball(0.36, matte(BUTTER, [-3.5, 4.87, 0])); for (const x of [-2, 2]) k.torus(0.34, 0.09, matte(INK, [x, 4.2, 0], { rot: [90, 0, 0] })); });
    k.sign({ at: [0, 1.95, 0.2], size: [5.5, 3.4], text: 'BEWARE\nOF THE\nHUMAN', fg: BLUE, font: 'serif' }); k.sign({ at: [0, 1.95, -0.2], rot: 180, size: [5.5, 3.4], text: 'he means\nwell', fg: TOMATO, font: 'hand' });
  });
}

// ------------------------------------------------------------------------------------------------ the garden

/** What you see through the windows, painted like the backdrop of a puppet theatre: hills, fence, treehouse, washing on the line. `evening`: the flowers on the lawn have shut, and there is a trellis in front of them anyway. */
export function garden(k: TrackKit, evening = false): void {
  k.box(1400, 1, 560, { mat: 'lawn', at: [0, LAWN - 1, 390], world: true }); facade(k);
  k.deco(() => {
    // hills, one behind the other, each a little paler
    const hill = (x: number, z: number, w: number, h: number, c: Hex): void => { k.ball(1, matte(c, [x, LAWN - h * 0.12, z], { seg: 30, part: 0.5, scale: [w, h, w * 0.4], id: 0.6 })); };
    hill(-420, 560, 300, 120, '#b9e08c'); hill(-60, 640, 330, 175, '#c9e8a8'); hill(330, 590, 280, 135, '#aedb86'); hill(-250, 500, 190, 74, '#93cf70'); hill(120, 520, 200, 86, '#9ed67a'); hill(520, 480, 240, 92, '#93cf70'); hill(-660, 420, 260, 105, '#a5d880');
    for (const [x, z, s, y] of [[-300, 455, 1, 46], [-270, 450, 1.3, 52], [-228, 452, 1, 55], [90, 470, 1.2, 62], [136, 468, 0.9, 66], [160, 472, 1.2, 64], [330, 500, 1.3, 92], [372, 500, 1, 92], [-500, 470, 1.4, 80], [-455, 468, 1.1, 90]]) N.cypress(k, [x, y + LAWN - 4, z], { scale: s, seed: x > 0 ? 1 : 0 });
    k.group({ at: [-96, 101, 556], rot: 178, scale: 1.5 }, () => { // the village
      k.box(30, 16, 14, matte('#fff3dc', [15, 0, 0])); k.prism(16, 9, 32, matte(CORAL, [15, 16, 0], { rot: 90 })); k.box(11, 32, 11, matte('#fff3dc', [-5, 0, 0])); k.cone(8.4, 17, matte(DUCK, [-5, 32, 0], { sides: 4, rot: 45 })); k.cyl(2.6, 0.5, matte(INK, [-5, 24, 5.6], { rot: [90, 0, 0], sides: 14 }));
    });
    for (const [x, z, y, r, c, q] of [[-172, 548, 76, 170, CREAM, TOMATO], [-28, 552, 96, 185, '#ffe3b8', '#d97a4e'], [22, 556, 93, 172, WHITE, TEAL], [64, 560, 84, 184, '#f9d2c0', TOMATO]] as [number, number, number, number, Hex, Hex][]) S.house(k, [x, y, z], { scale: 1.1, w: 34, d: 24, base: 20, rot: r, floors: 1, color: c, roofColor: q, roof: 'gable', timber: false });
    N.fenceRun(k, [[-330, LAWN, 60], [-330, LAWN, 330], [330, LAWN, 330], [330, LAWN, 60]], { h: 20, color: '#fff6e4' });
    // trees whose tops look in at the windows
    N.cherryTree(k, [-22, LAWN, 262], { scale: 2.5, seed: 0 }); N.appleTree(k, [72, LAWN, 238], { scale: 2.5, seed: 1 }); N.birch(k, [-108, LAWN, 296], { scale: 2.1, seed: 1 }); N.tree(k, [150, LAWN, 285], { scale: 2.7, seed: 2 }); N.birch(k, [222, LAWN, 240], { scale: 2.2, seed: 0 }); N.tree(k, [-318, LAWN, 285], { scale: 2.2, seed: 0, leaf: '#8ccf5a' }); N.pine(k, [285, LAWN, 300], { scale: 2 });
    S.house(k, [-440, LAWN, 112], { scale: 2.7, w: 96, d: 70, rot: 96, floors: 2, color: '#ffd9a8', roofColor: '#d9604e', roof: 'gable', ridge: 'x', shutters: TEAL }); for (let i = 0; i < 9; i++) N.bush(k, [-316, LAWN, 78 + i * 24], { scale: 1.9, seed: i, bloom: i % 3 ? undefined : '#ffc2d6' });
    for (const [x, z, s, c] of [[-150, 152, 2.4, '#ff9ec4'], [-176, 140, 2, BUTTER], [20, 146, 2.2, WHITE], [100, 150, 2.4, TOMATO], [130, 140, 2, '#ffb0d0']] as [number, number, number, Hex][]) if (!evening) N.roseBush(k, [x, LAWN, z], { scale: s, color: c });
    if (!evening) N.meadow(k, [-70, LAWN, 170], { w: 220, d: 70, n: 90, seed: 4, scale: 1.3 }); N.wheelbarrow(k, [-28, LAWN, 160], { scale: 1.7, rot: 60, load: 'flowers', color: TEAL }); N.birdBath(k, [-92, LAWN, 178], { scale: 1.9 }); N.parasol(k, [40, LAWN, 196], { r: 18, h: 26, colors: [TOMATO, CREAM], scale: 1.4 }); N.deckChair(k, [36, LAWN, 190], { scale: 2, rot: 150, seed: 2 }); N.kite(k, [44, 112, 330], { scale: 3.4, rot: 190, colors: [TOMATO, BUTTER], to: [26, -34, 6] });
    // washing: everybody was very wet
    for (const [x, z] of [[-196, 196], [-44, 214]]) { k.cyl(1.6, 58, { mat: 'woodFlat', at: [x, LAWN, z], sides: 9 }); k.box(14, 1.6, 1.6, { mat: 'woodFlat', at: [x, LAWN + 54, z], rot: 90 }); } S.washingLine(k, [-196, LAWN + 55, 196], [-44, LAWN + 55, 214], { scale: 2.1, sag: 6, seed: 3 });
  });
  treehouse(k); trampoline(k); balloon(k); windmill(k);
}

/** Backyard Bolt, seen from the kitchen. */
function treehouse(k: TrackKit): void {
  k.group({ at: [-246, LAWN, 190], rot: 118 }, () => {
    k.deco(() => {
      N.tree(k, [0, 0, -12], { scale: 3, seed: 0, rot: 40 }); k.cyl(8.6, 40, { mat: 'timber', at: [0, 0, -10], r2: 6.6, sides: 12 }); for (const s of [-1, 1]) k.add(H.pipe([[s * 3, 24, -8], [s * 9, 33, 0], [s * 15, 40, 6]], 1.8, { sides: 7 }), { mat: 'timber' });
      k.box(44, 2.4, 34, { mat: 'timber', at: [0, 38, 4] }); k.box(29, 21, 22, { mat: 'wood', at: [-5, 40.4, 0] }); k.prism(29, 15, 36, matte(TOMATO, [-5, 61.4, 0], { rot: 90 })); k.box(2.4, 17, 0.6, matte(CREAM, [-14, 40.4, 11.3])); k.box(8, 14, 0.8, matte(TEAL, [-12.6, 40.4, 11.1])); k.box(8.4, 8.4, 0.8, matte(CREAM, [1.4, 47, 11])); k.box(6.8, 6.8, 1, lamp('#ffe08a', [1.4, 47.8, 11])); k.box(0.6, 6.8, 1.2, matte(CREAM, [1.4, 47.8, 11])); k.box(6.8, 0.6, 1.2, matte(CREAM, [1.4, 50.9, 11]));
      for (let i = 0; i < 9; i++) k.cyl(0.7, 8, matte(i % 2 ? CREAM : BUTTER, [-21 + i * 5.2, 40.4, 20.4], { sides: 6 })); k.box(43, 1, 1.2, matte(CREAM, [0, 47.6, 20.4])); S.ladder(k, [15, 0, 23], { length: 44, lean: 0, scale: 1.05 }); k.cyl(0.5, 20, matte(CREAM, [9, 68, 0], { sides: 6 })); k.add(H.flat([[0, 0], [13, 1.4], [10.4, 4.4], [13, 7.6], [0, 8.4]]), { mat: 'dark', at: [9.4, 79, 0.2] });
    });
    k.sign({ at: [-5, 66.4, 18.12], size: [12, 6], text: 'NO DOGS', fg: CREAM, font: 'display' }); k.sign({ at: [-12.6, 49.6, 11.7], size: [6, 4], icon: 'paw', fg: CREAM });
  });
  const put = here(k); k.mover('tyre', { solid: false, motion: (t, pos, q) => { const a = 0.42 * Math.sin(t * 1.25); pos.set(-214, 66, 206); q.set(0, 0.35, 0, 1).normalize(); q.premultiply(q.clone().set(0, 0, Math.sin(a / 2), Math.cos(a / 2))); put(pos, q); }, build: () => { k.cyl(0.35, 50, matte('#c9a060', [0, -50, 0], { sides: 5 })); k.torus(6, 2.2, matte(INK, [0, -56, 0], { rot: [90, 0, 0], seg: 18, sides: 8 })); } });
}

/** It has been going since they were called in for breakfast. */
function trampoline(k: TrackKit): void {
  const c: V3 = [-168, LAWN, 160]; k.deco(() => { k.cyl(17, 0.6, matte(INK, [c[0], LAWN + 7, c[2]], { sides: 26 })); k.torus(17, 1.2, matte(TEAL, [c[0], LAWN + 7.4, c[2]], { seg: 28, sides: 7 })); for (let i = 0; i < 6; i++) k.cyl(0.8, 7.4, steel(STEEL, [c[0] + 15 * Math.cos(i * 1.047), LAWN, c[2] + 15 * Math.sin(i * 1.047)], { sides: 6 })); });
  const put = here(k); k.mover('bounceball', { solid: false, motion: (t, pos, q) => { const u = ((t * 0.62) % 1 + 1) % 1; pos.set(c[0], LAWN + 8 + 150 * u * (1 - u), c[2]); q.set(Math.sin(t * 0.9), 0, 0, Math.cos(t * 0.9)); put(pos, q); }, build: () => k.group({ scale: 2 }, () => N.beachBall(k, [0, -3.5, 0], { solid: false })) });
}

/** A balloon with ears, going nowhere, slowly. */
function balloon(k: TrackKit): void {
  const put = here(k); k.mover('balloon', { solid: false, motion: (t, pos, q) => { pos.set(-150 + 70 * Math.sin(t * 0.021), 138 + 5 * Math.sin(t * 0.33), 430); q.set(0, Math.sin(-0.12 + 0.08 * Math.sin(t * 0.2)), 0, 1).normalize(); put(pos, q); }, build: () => {
    k.group({ rot: 180 }, () => { k.lathe([[0, 34], [9, 33], [20, 27], [27, 16], [28, 6], [24, -6], [15, -18], [7, -26], [5, -28]], matte('#ff9a4a', undefined, { sides: 22 })); for (const s of [-1, 1]) k.cone(8.6, 15, matte('#ff9a4a', [s * 15, 25, 0], { rot: [0, 0, -s * 26], sides: 10 })); k.lathe([[27.6, 0], [28.3, 0.6], [28.5, 4], [28, 5]], matte(CREAM, undefined, { sides: 22 })); catFace(k, [0, 9, 28.8], 15, '#ff9a4a'); k.box(9, 7, 9, matte('#c98a4a', [0, -44, 0], { round: 1.4 })); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.35, 14, matte(INK, [x * 4, -38, z * 4], { sides: 4 })); });
  } });
}

function windmill(k: TrackKit): void {
  k.deco(() => { k.cyl(15, 46, matte('#fff3dc', [236, 98, 520], { r2: 10, sides: 14 })); k.cone(12, 14, matte(TOMATO, [236, 144, 520], { sides: 14 })); k.box(7, 11, 1, matte(DEEP, [236, 98, 505.4])); k.cyl(2.4, 0.8, matte(SAGE, [236, 124, 508.8], { rot: [90, 0, 0], sides: 12 })); });
  const put = here(k); k.mover('sails', { solid: false, motion: (t, pos, q) => { pos.set(236, 141, 506); q.set(0, 0, Math.sin(t * 0.18), Math.cos(t * 0.18)); put(pos, q); }, build: () => { for (let i = 0; i < 4; i++) k.group({ rot: [0, 0, i * 90 + 20] }, () => { k.box(1.4, 40, 0.8, matte('#b9784a')); k.box(8, 28, 0.4, matte(CREAM, [4.4, 11, 0])); }); k.cyl(2.4, 3, matte(INK, [0, 0, 1], { rot: [-90, 0, 0], sides: 10 })); } });
}
