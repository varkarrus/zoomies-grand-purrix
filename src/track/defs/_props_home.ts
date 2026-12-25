// Not a race: every prop of the home family in a labelled grid. Look at it with tools/look.mjs.
import type { TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { LOOKS, knock, knockRow } from '../props/knockables.ts';
import type { KnockName } from '../props/knockables.ts';

/** Where everything stands and how much room it takes, for pointing cameras at it. */
export const SPOTS: Record<string, { at: V3; size: number; row: number }> = {}; let row = 0;
type Entry = [name: string, size: number, build: (k: TrackKit, at: V3) => void];

const SMALL: Entry[] = [
  ['mug stripes', 2.4, (k, at) => H.mug(k, at, { style: 'stripes' })], ['mug dots', 2.4, (k, at) => H.mug(k, at, { style: 'dots' })], ['mug face', 2.4, (k, at) => H.mug(k, at, { style: 'face', color: '#f39a4a' })], ['mug heart', 2.4, (k, at) => H.mug(k, at, { style: 'heart' })], ['mug plain', 2.4, (k, at) => H.mug(k, at, { style: 'plain', fill: 'milk' })],
  ['plate fish', 3.2, (k, at) => H.plate(k, at, { style: 'fish' })], ['plate rim', 3.2, (k, at) => H.plate(k, at, { style: 'rim' })], ['plate flower', 3.2, (k, at) => H.plate(k, at, { style: 'flower' })], ['plates', 3.2, (k, at) => H.plate(k, at, { stack: 7 })],
  ['bowl cereal', 2.6, (k, at) => H.bowl(k, at, { fill: 'cereal' })], ['bowl soup', 2.6, (k, at) => H.bowl(k, at, { fill: 'soup' })], ['bowl fruit', 2.6, (k, at) => H.bowl(k, at, { fill: 'fruit' })], ['glass milk', 2, (k, at) => H.glass(k, at, { fill: 'milk' })], ['glass juice', 2, (k, at) => H.glass(k, at, { fill: 'juice' })], ['glass empty', 2, (k, at) => H.glass(k, at, { fill: 'empty' })],
  ...(['wine', 'milk', 'oil', 'soda', 'catsup'] as const).map((kind): Entry => [`bottle ${kind}`, 2.6, (k, at) => H.bottle(k, at, { kind })]), ...(['jam', 'honey', 'cookies', 'pickles', 'cat'] as const).map((kind): Entry => [`jar ${kind}`, 2.8, (k, at) => H.jar(k, at, { kind })]),
  ...(['dots', 'cat', 'stripes'] as const).map((style): Entry => [`teapot ${style}`, 4.4, (k, at) => H.teapot(k, at, { style })]), ['kettle', 4, (k, at) => H.kettle(k, at)], ...(['lid', 'soup', 'cat'] as const).map((style): Entry => [`pot ${style}`, 4, (k, at) => H.pot(k, at, { style })]),
  ...(['egg', 'smile', 'fish'] as const).map((food): Entry => [`pan ${food}`, 6, (k, at) => H.pan(k, [at[0] - 1.2, 0, at[2]], { food })]), ['fried egg', 2.4, (k, at) => H.friedEgg(k, at)],
  ...(['apple', 'pear', 'lemon', 'orange', 'banana', 'strawberry', 'cherries', 'melon', 'pineapple'] as const).map((kind): Entry => [kind, kind === 'melon' ? 3 : 2.2, (k, at) => H.fruit(k, at, { kind })]),
  ['loaf', 4.4, (k, at) => H.bread(k, at, { kind: 'loaf' })], ['round bread', 3.4, (k, at) => H.bread(k, at, { kind: 'round' })], ['baguette', 6.6, (k, at) => H.bread(k, at, { kind: 'baguette' })], ...(['butter', 'jam', 'fish'] as const).map((on): Entry => [`toast ${on}`, 2.4, (k, at) => H.toast(k, at, { on, standing: on === 'fish' })]), ['cheese', 3.2, (k, at) => H.cheese(k, at, { rot: 30 })],
  ...[0, 1, 2, 3].map((seed): Entry => [`cereal ${seed}`, 3, (k, at) => H.cerealBox(k, at, { seed })]), ['milk carton', 2.4, (k, at) => H.milkCarton(k, at, { seed: 0 })], ...(['fork', 'knife', 'spoon'] as const).map((kind): Entry => [kind, 2.6, (k, at) => H.cutlery(k, at, { kind })]), ['setting', 5, (k, at) => H.cutlery(k, at, { kind: 'setting' })],
  ['salt and pepper', 2.6, (k, at) => H.saltPepper(k, at)], ...(['cucumber', 'bread', 'cheese'] as const).map((food): Entry => [`board ${food}`, 6, (k, at) => H.cuttingBoard(k, at, { food })]), ['utensils', 3.4, (k, at) => H.utensils(k, at)], ['figurine', 2.4, (k, at) => H.figurine(k, at, { seed: 0 })], ['figurine b', 2.4, (k, at) => H.figurine(k, at, { seed: 1 })],
];

const LARGE: Entry[] = [
  ['chair cat', 6, (k, at) => H.chair(k, at, { back: 'cat', color: '#4fa9ab', cushion: 'gingham' })], ['chair slats', 6, (k, at) => H.chair(k, at, { back: 'slats', color: '#f0c04f', cushion: 'none' })], ['chair turned', 6, (k, at) => H.chair(k, at, { rot: 150, color: '#e8694f', cushion: 'dots' })], ['stool', 5, (k, at) => H.stool(k, at, { seat: 'dots' })], ['bar stool', 5, (k, at) => H.stool(k, at, { h: 7.2, seat: 'wood' })], ['stool tufted', 5, (k, at) => H.stool(k, at, { h: 4, seat: 'tufted' })],
  ['table', 17, (k, at) => H.table(k, at)], ['table gingham', 17, (k, at) => H.table(k, at, { cloth: 'gingham' })], ['table runner', 14, (k, at) => H.table(k, at, { w: 12, d: 8, cloth: 'runner' })], ['round table', 11, (k, at) => H.roundTable(k, at)], ['round table cloth', 11, (k, at) => H.roundTable(k, at, { cloth: 'dots' })],
  ['armchair', 11, (k, at) => H.armchair(k, at, { color: '#d9573f', cloth: 'tufted', blanket: true })], ['armchair dots', 11, (k, at) => H.armchair(k, at, { color: '#3f8f96', cloth: 'dots', blanket: false })], ['sofa', 22, (k, at) => H.sofa(k, at, { color: '#6d7fc4', cloth: 'fabric' })], ['sofa small', 16, (k, at) => H.sofa(k, at, { w: 15, color: '#d9573f', cloth: 'tufted' })],
  ...(['dots', 'cat', 'stripes', 'gingham', 'knit'] as const).map((cloth): Entry => [`cushion ${cloth}`, 5, (k, at) => H.cushion(k, at, { cloth })]), ['rug', 20, (k, at) => H.rug(k, at)], ['rug round', 11, (k, at) => H.rug(k, at, { w: 10, round: true })], ['rug stripes', 14, (k, at) => H.rug(k, at, { w: 10, d: 7, style: 'stripes' })],
  ['shelf mixed', 14, (k, at) => H.shelf(k, at)], ['shelf books', 14, (k, at) => H.shelf(k, at, { fill: 'books', seed: 1 })], ['shelf small', 9, (k, at) => H.shelf(k, at, { w: 7, h: 9.5, n: 2, seed: 2 })], ['shelf empty', 14, (k, at) => H.shelf(k, at, { fill: 'none', seed: 3 })], ['wall shelf', 11, (k, at) => H.wallShelf(k, [at[0], 6, at[2]], { fill: 'mixed' })], ['wall shelf empty', 11, (k, at) => H.wallShelf(k, [at[0], 6, at[2]])],
  ...[0, 1, 2, 3, 4, 5].map((seed): Entry => [`book row ${seed}`, 9, (k, at) => H.bookRow(k, at, { seed })]), ...(['flat', 'up', 'open', 'tent'] as const).map((pose, i): Entry => [`book ${pose}`, 5.4, (k, at) => H.book(k, at, { pose, seed: i * 5 + 3 })]), ['book stack', 5, (k, at) => H.bookStack(k, at)], ['book stack tall', 5, (k, at) => H.bookStack(k, at, { n: 7, seed: 3 })],
  ['cabinet doors', 8, (k, at) => H.cabinet(k, at)], ['cabinet sink', 9, (k, at) => H.cabinet(k, at, { kind: 'sink', w: 9 })], ['cabinet oven', 8, (k, at) => H.cabinet(k, at, { kind: 'oven' })], ['cabinet drawers', 8, (k, at) => H.cabinet(k, at, { kind: 'drawers' })], ['cabinet wall', 9, (k, at) => H.cabinet(k, [at[0], 4, at[2]], { kind: 'wall' })], ['fridge', 9, (k, at) => H.fridge(k, at, { color: '#e8694f' })], ['fridge open', 14, (k, at) => H.fridge(k, [at[0] - 2, 0, at[2]], { open: true })],
  ['chest', 11, (k, at) => H.chest(k, at)], ['chest stairs', 12, (k, at) => H.chest(k, at, { stairs: true })], ['radiator', 11, (k, at) => H.radiator(k, at, { cat: true })],
];

/** Something to hang things on, `z` behind the spot. */
const wall = (k: TrackKit, at: V3, w: number, h: number): void => { k.box(w, h, 0.4, { mat: 'wall', at: [at[0], 0, at[2] - 0.2] }); };
const HUNG: Entry[] = [
  ...(['gentleman', 'lady', 'king', 'sailor', 'artist', 'mouse', 'behind', 'loaf', 'fish', 'moon'] as const).map((art, i): Entry => [`frame ${art}`, 6, (k, at) => { wall(k, at, 6, 8); H.pictureFrame(k, [at[0], 4, at[2]], { art, frame: (['gold', 'wood', 'white'] as const)[i % 3] }); }]), ['frame long', 13, (k, at) => { wall(k, at, 13, 8); H.pictureFrame(k, [at[0], 4, at[2]], { art: 'long' }); }],
  ...[0, 1, 2].map((seed): Entry => [`wall clock ${seed}`, 6, (k, at) => { wall(k, at, 6, 10); H.wallClock(k, [at[0], 6, at[2]], { seed }); }]), ...(['day', 'dusk', 'night', 'none'] as const).map((view): Entry => [`window ${view}`, 13, (k, at) => { wall(k, at, 13, 18); H.windowFrame(k, [at[0], 2, at[2]], { view }); }]),
  ['curtains', 17, (k, at) => { wall(k, at, 17, 19); H.windowFrame(k, [at[0], 3, at[2]], { view: 'night', h: 12 }); H.curtains(k, at, { cloth: 'fabric' }); }], ['curtains closed', 17, (k, at) => { wall(k, at, 17, 19); H.curtains(k, at, { closed: true, cloth: 'dots' }); }], ['door', 13, (k, at) => H.door(k, at)], ['door open', 15, (k, at) => H.door(k, at, { open: 65, color: '#d9573f' })],
  ['wall shelf b', 11, (k, at) => { wall(k, at, 11, 12); H.wallShelf(k, [at[0], 5, at[2]], { fill: 'mixed' }); }],
];
const LAMPS: Entry[] = [
  ['floor lamp', 8, (k, at) => H.floorLamp(k, at)], ['table lamp', 5, (k, at) => H.tableLamp(k, at, { cat: '#3a2944' })], ['table lamp b', 5, (k, at) => H.tableLamp(k, at, { seed: 2 })], ['pendant enamel', 6, (k, at) => H.pendantLamp(k, [at[0], 14, at[2]])], ['pendant globe', 6, (k, at) => H.pendantLamp(k, [at[0], 14, at[2]], { style: 'globe' })], ['candle stick', 3, (k, at) => H.candle(k, at, { kind: 'stick' })], ['candle pillar', 3, (k, at) => H.candle(k, at, { kind: 'pillar' })], ['candelabra', 5, (k, at) => H.candle(k, at, { kind: 'candelabra' })],
  ...(['fish', 'bird', 'bars', 'mouse', 'off'] as const).map((show): Entry => [`tv ${show}`, 10, (k, at) => H.television(k, at, { show })]), ['gramophone', 6, (k, at) => H.recordPlayer(k, at)],
  ...(['monstera', 'cactus', 'snake'] as const).map((kind): Entry => [`plant ${kind}`, 6.5, (k, at) => H.plant(k, at, { kind })]), ['plant trailing', 6, (k, at) => { k.box(3, 5, 3, { mat: 'wall', at }); H.plant(k, [at[0], 5, at[2] + 0.4], { kind: 'trailing' }); }], ...(['tulips', 'daisies', 'sunflowers'] as const).map((flowers, form): Entry => [`vase ${flowers}`, 4, (k, at) => H.vase(k, at, { flowers, form })]),
  ...(['yarn', 'laundry', 'cat', 'empty'] as const).map((fill): Entry => [`basket ${fill}`, 5.5, (k, at) => H.basket(k, at, { fill })]), ['box closed', 8, (k, at) => H.cardboardBox(k, at, { pose: 'closed' })], ['box open', 9, (k, at) => H.cardboardBox(k, at, { pose: 'open', cat: true })], ['box tunnel', 9, (k, at) => H.cardboardBox(k, at, { pose: 'tunnel', d: 7 })], ...[0, 1, 2].map((seed): Entry => [`gift ${seed}`, 5, (k, at) => H.gift(k, at, { seed })]),
  ['alarm clock', 3, (k, at) => H.alarmClock(k, at)], ['bucket', 4.5, (k, at) => H.bucket(k, at, { fill: 'foam' })], ['broom', 5, (k, at) => H.broom(k, at)], ['umbrella stand', 5, (k, at) => H.umbrellaStand(k, at)], ['slippers', 6, (k, at) => H.slippers(k, at)], ['doormat', 8, (k, at) => H.doormat(k, at)],
  ['yarn ball', 9, (k, at) => H.yarnBall(k, [at[0] - 2, 0, at[2]])], ['yarn ball big', 9, (k, at) => H.yarnBall(k, at, { r: 3, thread: 0 })], ['toy mouse', 4, (k, at) => H.toyMouse(k, at, { windup: true })], ['feather toy', 5, (k, at) => H.featherToy(k, at)], ['goldfish', 4, (k, at) => H.goldfishBowl(k, at)], ...(['kibble', 'water', 'milk'] as const).map((fill): Entry => [`food ${fill}`, 4, (k, at) => H.foodBowl(k, at, { fill, name: fill === 'milk' ? 'BISCUIT' : undefined })]),
  ['post', 7, (k, at) => H.scratchingPost(k, at)], ['cat bed', 8, (k, at) => H.catBed(k, at)], ['cat bed cat', 8, (k, at) => H.catBed(k, at, { cat: true })], ['tree', 13, (k, at) => H.catTree(k, at)], ['tree ramp', 14, (k, at) => H.catTree(k, [at[0], 0, at[2] - 6], { ramp: true, cat: true })],
];

const board = (k: TrackKit, at: V3, w: number): void => { k.box(w, 3, 3, { mat: 'wall', at }); };
const KNOCKS: Entry[] = [
  ...(Object.keys(LOOKS) as KnockName[]).flatMap((name) => LOOKS[name].map((_, look): Entry => [`${name} ${look}`, 3, (k, at) => knock(k, name, at, { look, rot: 0 })])),
  ['row kitchen', 24, (k, at) => { board(k, at, 23); knockRow(k, ['mug', 'glass', 'plate', 'bowl', 'jar', 'bottle', 'fruit', 'can'], [at[0] - 11, 3, at[2] + 0.4], [at[0] + 11, 3, at[2] + 0.4], 14, { rot: 0 }); }], ['row study', 24, (k, at) => { board(k, at, 23); knockRow(k, ['book', 'pencils', 'clock', 'figurine', 'plant', 'candle', 'lantern'], [at[0] - 11, 3, at[2]], [at[0] + 11, 3, at[2]], 12); }], ['row ancient', 24, (k, at) => { board(k, at, 23); knockRow(k, ['pot', 'scroll', 'goblet', 'vase'], [at[0] - 11, 3, at[2]], [at[0] + 11, 3, at[2]], 12); }],
];

/** Fills rows of about `width` from the front (+z) to the back. */
function layout(k: TrackKit, list: Entry[], x0: number, z0: number, width: number, gap = 5): number {
  let x = x0, z = z0, deep = 0;
  for (const [name, size, build] of list) {
    if (x + size > x0 + width) { x = x0; z -= deep + gap; deep = 0; row++; }
    const at: V3 = [x + size / 2, 0, z - size / 2]; build(k, at); SPOTS[name] = { at, size, row }; const h = Math.min(0.8, size * 0.2);
    k.sign({ at: [at[0], 0.04, z + h * 0.7], rot: [-90, 0, 0], size: [size * 0.92, h], text: name, fg: '#5a4636', font: 'hand' }); x += size; deep = Math.max(deep, size + h);
  }
  row++; return z - deep;
}

export const track: TrackDef = {
  info: { ...INFO.school, id: '_props_home', name: 'Home props' },
  build() {
    const k = new TrackKit({ ...INFO.school, id: '_props_home' }, {});
    k.mat('floor', { color: '#e6cda6' }); k.mat('wall', { color: '#cfe0c8' }); k.box(320, 2, 520, { mat: 'floor', at: [0, -2, -170] });
    layout(k, SMALL, -20, 0, 24); layout(k, LARGE, 10, 0, 60, 15); layout(k, HUNG, -100, 0, 60, 14); layout(k, LAMPS, -100, -170, 60, 15); layout(k, KNOCKS, -158, 0, 50, 6);
    k.start([130, 0, 0], 0); k.items([130, 0, 30]);
    return k.main([{ p: [130, 0, 0] }, { p: [130, 0, 60] }, { p: [100, 0, 60] }, { p: [100, 0, 0] }, { p: [100, 0, -40] }, { p: [130, 0, -40] }]).finish();
  },
};
