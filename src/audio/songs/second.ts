// Second Breakfast: a walk to the pantry in A major, and what becomes of it when there is still something in the pantry.
//
// The walk (A) goes at 132 steps a minute. The jig (J) is the same tune at the same 132 steps; only the feet have changed their minds and
// put three quavers in every step where there were two. Every verse ends on the first three notes of the Zoomies motif (5 6 1), which the
// flute then carries through the hungry part in the minor (B), over a stomach. The chorus (K) says it outright. Down in the cellar (C)
// nobody plays but the flute, a guitar and eight saucepans, on tiptoe; then something large wakes up on its hoard, and everybody runs
// home a tone higher and rather faster (D), the tune and the motif at the same time.
import { motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
export const each = (bars: string, play: (a: string, b: string) => string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return play(a, b); }).join(' | ');
/** The guitar on a walk: only the off-beats, and a flick upwards before the next step. One or two chords a bar. */
export const stroll = (bars: string): string => each(bars, (a, b) => `r:4 *${a}^:8 *${a}{up}@50^:8 r:4 *${b}^:8 *${b}{up}@50^:8`);
/** The guitar in a jig: hum-pa, hum-pa. */
export const lilt = (bars: string): string => each(bars, (a, b) => `*${a}@74:4 *${a}@100^:8 *${b}@74:4 *${b}@100^:8`);

export const walk = 'D | G D | D Bm | Em A | D | G D | Em A | D';
export const stroller = [
  'F#5:4 D5:8 F#5 A5!:4 F#5:4', 'G5:4 E5:8 G5 F#5:2', 'F#5:4 D5:8 F#5 B5!:4 A5:4', 'G5:4. F#5:8 E5:2',
  'F#5:4 D5:8 F#5 A5!:4 F#5:4', 'G5:4 B5:8 A5 F#5:2', 'G5:4 F#5:8 E5 C#5:4 E5:4', 'D5:4 A4:8 B4 D5:2',
];
export const jigChords = 'D | D | G | D | D | Bm | Em | A | D | D | G | D | Em | A | D | D';
export const jig = [
  'F#5! E5 D5 D5 E5 F#5', 'A5! F#5 A5 F#5 E5 D5', 'G5! F#5 G5 E5 F#5 G5', 'F#5! - D5 A4 B4 D5',
  'F#5! E5 D5 D5 E5 F#5', 'B5! - A5 F#5 D5 F#5', 'G5! - F#5 E5 D5 B4', 'A4! B4 C#5 E5 - -',
  'F#5! E5 D5 D5 E5 F#5', 'A5! F#5 A5 F#5 E5 D5', 'G5! A5 B5 B5 A5 G5', 'F#5! - A5 D5 - F#5',
  'G5! F#5 E5 E5 F#5 G5', 'A5! G5 E5 C#5 B4 C#5', 'D5! - F#5 A4 - B4', 'D5! - - A4 B4 D5',
];
export const chorus = 'D | Bm | G | A | G | A | Bm | E7 A7 | D | Bm | G | A | Em | A7 | D | D';
export const pub = [
  'A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - -',
  'B5 - D6 G6! - -', 'E6 - C#6 A5 - -', 'D6 - B5 F#5 - B5', 'G#5 - B5 A5 - -',
  'A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - C#6',
  'B5 - D6 G6! - F#6', 'E6 - C#6 A5 - C#6', 'D6! - A5 F#5 A5 B5', 'D6! - - . . .',
];
/** Bass for a jig: the root and the fifth, a crotchet and a quaver's worth of getting out of the way. */
export const hop = (notes: string): string => notes.split('|').map((bar) => { const [a, b, c] = bar.trim().split(/\s+/); return c ? `${a}:4. ${b}:4 ${c}:8` : `${a}:4. ${b}:4.`; }).join(' | ');
export const jigBass = hop('D2 A2 | D3 A2 F#2 | G2 D3 | D3 A2 | D2 A2 | B2 F#2 | E2 B2 | A2 E2 C#2 | D2 A2 | D3 A2 F#2 | G2 D3 B2 | D3 A2 | E2 G2 | A2 C#3 E2 | D2 A2 | D3 A2');
export const pubBass = hop('D2 A2 | B2 F#2 | G2 D3 | A2 E2 | G2 B2 | A2 C#3 | B2 F#2 | E2 A2 G2 | D2 A2 F#2 | B2 F#2 | G2 D3 | A2 E2 | E2 B2 | A2 E2 C#2 | D2 F#2 A2 | D3 A2');
/** Eight saucepans, hung up in a row and gone round and round. */
const rack: Record<string, string> = { D: 'D4 A4 F#4 A4', G: 'D4 B4 G4 B4', Em: 'E4 B4 G4 B4', A: 'E4 A4 C#4 A4', Bm: 'D4 B4 F#4 B4' };
export const pans = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `${rack[a]} ${rack[b]}`; }).join(' | ');
/** The same saucepans in a hurry. */
const dash: Record<string, string> = { D: 'A5 F#5 D5 F#5 A5 D6', G: 'B5 G5 D5 G5 B5 D6', Em: 'B5 G5 E5 G5 B5 E6', A: 'A5 E5 C#5 E5 A5 C#6', A7: 'G5 E5 C#5 E5 G5 A5', Bm: 'B5 F#5 D5 F#5 B5 D6', 'E7 A7': 'B5 G#5 E5 G5 A5 C#6' };
export const rush = (bars: string): string => bars.split('|').map((bar) => dash[bar.trim()]).join(' | ');

const stride = { kick: 'x...x...', snare: '..x...xo', hat: 'xoxoxoxo' };
const jigKit = { kick: 'x..x..', snare: '..x..x', hat: 'xooxoo' };

/** Written in D, where a fiddler's fingers fall by themselves, and played in A, because the neighbours in the burrow are in D already. */
const IN_A = -5;

export default song({
  id: 'second', title: 'Once More unto the Breakfast',
  bpm: 132, swing: 0.6, key: 'A major', space: 'room', reverb: 1.1,
  tracks: {
    pots: { kit: 'kitchen', vol: 0.86 }, // the drum kit: a stock pot, a frying pan and the spoons
    lids: { kit: 'kitchen', vol: 0.9, rev: 0.2 },
    brush: { kit: 'brush', vol: 0.7 },
    bass: { inst: 'uprightBass', transpose: IN_A, vol: 0.9 },
    guitar: { inst: 'steelGuitar', transpose: IN_A, vol: 0.5, pan: -0.38, voicing: 'open', range: 'G3 E5' },
    pans: { inst: 'saucepans', transpose: IN_A, vol: 0.5, pan: 0.3 },
    tummy: { inst: 'tuba', transpose: IN_A + 12, vol: 0.75, pan: -0.15 },
    toes: { inst: 'pizzicato', transpose: IN_A, vol: 0.5, pan: 0.4, range: 'G4 G5' },
    locals: { inst: 'choir', transpose: IN_A, vol: 0.5, pan: 0.1, range: 'G3 G4', voicing: 'open' },
    fiddle: { inst: 'violin', transpose: IN_A, vol: 1.15, stem: 'lead', pan: -0.14 },
    flute: { inst: 'flute', transpose: IN_A, vol: 1.15, stem: 'lead', pan: 0.18 },
    pennies: { inst: 'tinWhistle', transpose: IN_A, vol: 1, stem: 'final', pan: 0.36 },
    spoons: { kit: 'kitchen', vol: 1, stem: 'final', pan: -0.3, fx: { drive: 0.25 } },
    clatter: { inst: 'saucepans', transpose: IN_A, vol: 0.8, stem: 'final', pan: 0.1 },
  },
  sections: {
    // A stomach. A saucepan. A stomach again. All right, all right.
    I: { bars: 4, play: {
      tummy: ['D2{shake}:4. >A1:8 r:2', '.', 'D2{shake}:4 >F#2{shake}:4 >A1:4 r:4', '.'],
      pots: { tomH: at(4, { 2: 'x . . . . . . .' }), tomM: at(4, { 2: '. . x . . . . .' }), tomL: at(4, { 2: '. . . x . . . .' }), crash: at(4, { 4: 'x . . . . . . .' }), kick: '. | . | . | x . x . x . x .', snare: '. | . | . | . . x . . . x x', hat: '. | . . . . x . x . | . | xoxoxoxo' },
      fiddle: ['.', 'r:2. A4:8 B4', 'D5^:4 r:2.', 'r:4 A4{trill}:2.'],
      guitar: ['.', '.', '.', '*A7:4 *A7^:8 *A7{up}@50^:8 *A7:4 *A7^:8 *A7{up}@50^:8'],
      bass: '. | . | . | A2 B2 C#3 A2', pans: '. | . | . . . . A4 F#4 D4 . | .',
    } },

    // Off to the pantry, hands behind the back.
    A: { bars: 8, play: {
      fiddle: stroller,
      flute: ['.', '.', '.', 'r:2 r:8 E5 G5 A5', 'D5_:2 F#5_:2', 'D5_:2 A4:4 D5:4', 'B4_:2 A4_:2', 'F#4:4 F#4:8 G4 F#4:2'],
      guitar: stroll(walk), pans: pans(walk),
      bass: 'D2 F#2 A2 F#2 | G2 B2 D3 A2 | D2 A2 B2 F#2 | E2 G2 A2 C#3 | D3 A2 F#2 A2 | G2 B2 D3 A2 | E2 G2 A2 C#3 | D3 A2 F#2 A2',
      pots: { ...stride, snare: '..x...xo | ..x...x. | ..x...xo | ..x..ox. | ..x...xo | ..x...x. | ..x...xo | ..x.o.xx', tomH: at(8, { 4: '. . . . . . x .', 8: '. . . . x . . .' }), tomL: at(8, { 4: '. . . . . . . x', 8: '. . . . . . x x' }) },
      brush: { swish: 'x . x .' },
      pennies: ['A5 D6 F#6 D6 A5 D6 F#6 D6', 'B5 D6 G6 D6 A5 D6 F#6 -', 'A5 D6 F#6 D6 B5 D6 F#6 D6', 'B5 E6 G6 E6 C#6 E6 A6 -', 'F#6 D6 A5 D6 F#6 D6 A5 D6', 'G6 D6 B5 D6 F#6 D6 A5 -', 'E6 G6 B6 G6 E6 C#6 A5 C#6', 'D6 - A5 B5 D6 - - .'],
      spoons: { hat: '[xoo] x [xoo] x', cow: '. x . x' },
    } },

    // Halfway there it turns out that one is really very hungry indeed.
    B: { bars: 8, play: {
      flute: [motif('B4', 'minor', 'bar'), 'F#5_:4 A5_:4 B5_:4 D6{vib}:4', 'E6_:4 D6_:4 B5{vib}:2', 'G5_:4 A5_:4 B5_:4 G5_:4', 'A5{vib}:2. A4:8 B4'],
      fiddle: { notes: ['D5_:2 F#5_:2', 'E5_:2 D5_:2', 'E5_:2 C#5_:2', 'A4_:4 C#5_:4 F#5^:8 F#5^ E5^ C#5^', 'D5_:2 B4_:2', 'B4_:2 D5_:2', 'B4_:2 E5_:2', 'C#5{roll}:2. r:4'], vol: 0.6 },
      tummy: at(8, { 4: 'F#2{shake}:4. >C#2:8 r:2', 8: 'A2{shake}:4 >E2{shake}:4 >A1:4 r:4' }),
      toes: 'r *Bm r *Bm | r *G r *G | r *A r *A | r *F#m r *F#m | r *Bm r *Bm | r *G r *G | r *Em r *Em | r *A7 r *A7',
      pans: { notes: 'B4 . F#4 . D4 . F#4 . | B4 . G4 . D4 . G4 . | A4 . E4 . C#4 . E4 . | A4 . F#4 . C#4 . F#4 . | B4 . F#4 . D4 . F#4 . | B4 . G4 . D4 . G4 . | B4 . G4 . E4 . G4 . | A4 G4 E4 C#4 . . A4 B4', vol: 0.9 },
      guitar: '*Bm:1 | *G:1 | *A:1 | *F#m:1 | *Bm:1 | *G:1 | *Em:1 | *A7:2. r:4',
      bass: 'B2 - F#2 - | G2 - D2 - | A2 - E2 - | F#2 - C#3 A2 | B2 - F#2 - | G2 - B2 - | E2 - G2 - | A2 G2 E2 C#2',
      pots: { hat: 'x.x.x.x. | x.x.x.xo', rim: '..x...x. | ..x...x. | ..x...x. | ..x..xx.', kick: 'x.......', tomL: at(8, { 8: '. . . . . . x x' }), tomH: at(8, { 8: '. . . . x x . .' }) },
      brush: { swish: 'x x x x' },
      pennies: ['.', 'r:2 D6:8 E6 F#6:4', '.', 'C#6{trill}:2 r:2', '.', 'r:2 B5:8 D6 G6:4', '.', 'A6{trill}:2. r:4'],
      spoons: { hat: '[xoo] x [xoo] x', cow: 'x . . x' },
    } },

    // The pantry! Same tune, same steps, twice the feet.
    J: { bars: 16, meter: '6/8', bpm: 198, swing: 0.5, play: {
      fiddle: jig,
      flute: [...Array<string>(7).fill('.'), 'r:4. E5:8 F#5 G5', ...jig.slice(8)],
      guitar: lilt(jigChords), bass: jigBass,
      toes: at(16, { 4: '. . . . A5^ A5^', 8: 'A5^ - - E5^ - -' }),
      pots: { ...jigKit, snare: '..x..x | ..x..x | ..x..x | ..x.xx', tomH: at(16, { 8: '. . . x . .', 16: 'x x . . . .' }), tomM: at(16, { 8: '. . . . x .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . . x', 16: '. . . . x x' }) },
      lids: { crash: at(16, { 1: 'x . . . . .', 9: 'x . . . . .' }), clap: at(16, { 12: '. . . x . x', 16: 'x . . . . .' }) },
      brush: { swish: 'x x' },
      clatter: rush(jigChords), spoons: { cow: 'x.xx.x', hat: 'XooXoo' },
    } },

    // What the whole village sings with its mouth full.
    K: { bars: 16, meter: '6/8', bpm: 198, swing: 0.5, play: {
      flute: pub,
      fiddle: [
        'F#5 A5 F#5 D5 F#5 A5', 'D5 F#5 D5 B4 D5 F#5', 'B4 D5 G5 D5 G5 D5', 'C#5 E5 A5 G5 F#5 E5', 'D5 G5 B5 G5 D5 B4', 'C#5 E5 A5 E5 C#5 E5', 'F#5 D5 B4 D5 F#5 D5', 'E5 D5 B4 C#5 E5 G5',
        'F#5 A5 F#5 D5 F#5 A5', 'D5 F#5 D5 B4 D5 F#5', 'B4 D5 G5 D5 G5 D5', 'C#5 E5 A5 G5 F#5 E5', 'G5 E5 B4 E5 G5 A5', 'G5 E5 C#5 E5 C#5 A4', 'F#5 - D5 D5 F#5 G5', 'F#5! - - A4 B4 C#5',
      ],
      locals: { notes: each(chorus, (a, b) => (a === b ? `*${a}:2.` : `*${a}:4. *${b}:4.`)), vol: [0.8, 1.1] },
      guitar: lilt(chorus), bass: pubBass,
      pots: { ...jigKit, kick: 'x..x.x', snare: '..x..x | ..x..x | ..x..x | ..xx.x', tomH: at(16, { 8: '. . . x x .', 16: '. . . x . .' }), tomL: at(16, { 8: '. . . . . x', 16: '. . . . x x' }) },
      lids: { crash: at(16, { 1: 'x . . . . .', 5: 'x . . . . .', 9: 'x . . . . .', 13: 'x . . . . .' }), clap: '...x.. | ...x.. | ...x.. | ...x.x' },
      brush: { swish: 'x x', kick: 'x..x..' },
      clatter: rush(chorus), spoons: { cow: 'x.xx.x', hat: 'XooXoo' },
    } },

    // The cellar. Mind the step. Somebody thin is talking to a ring, and that heap of tins over there is breathing.
    C: { bars: 8, play: {
      flute: { notes: ['F#4_:4 D4_:8 F#4 A4{vib}:2', 'G4_:4 E4_:8 G4 F#4{vib}:2', 'F#4_:4 D4_:8 F#4 B4_:4 A4_:4', 'G4{vib}:2 r:2', '.', 'D5_:4 Bb4_:8 D5 F5{vib}:2', '.', 'E5{trill}:2 r:2'], oct: 1 },
      guitar: { notes: 'D3:8 A3 F#4 A3 D4 A3 F#4 A3 | G3:8 B3 E4 B3 D3 A3 F#4 A3 | D3:8 A3 F#4 A3 B3 D4 F#4 D4 | E3:8 B3 G4 B3 E3 B3 G4 B3 | D3:8 A3 F4 A3 D4 A3 F4 A3 | Bb3:8 D4 F4 D4 Bb3 D4 F4 D4 | G3:8 Bb3 D4 Bb3 G3 Bb3 D4 Bb3 | A3:8 C#4 E4 G4 *A7:2', vol: 1.2 },
      pans: { notes: '. . . . . . A5^ F#5^ | . . . . . . D5^ A4^ | . . . . . . A5^ F#5^ | . . . . D5^ B4^ G4^ E4^ | F5 . D5 . A4 . D5 . | . . . . . . . . | G4 . Bb4 . D5 . Bb4 . | A4 C#5 E5 G5 A4 C#5 E5 G5', vol: 1.3 },
      tummy: at(8, { 5: 'D2{shake}:2 >A1:4 r:4', 6: 'Bb1{shake}:2 >F2:4 r:4', 7: 'G1{shake}:2 >D2{shake}:2', 8: 'A1{shake}:1' }),
      bass: { notes: 'D2:1 | . | D2:2 B2:2 | E2:1 | D2:1 | Bb2:1 | G2:1 | A2 A2 A2 A2', vol: 0.8 },
      pots: { kick: at(8, { 6: 'o...o...', 7: 'x...x...', 8: 'x.x.x.xx' }), hat: 'o . . . o . . . | o . . . o . . . | o . . . o . . . | o . . . o . . . | . . x . . . x . | . . x . . . x . | x . x . x . x . | xxxxxxxx', snare: at(8, { 8: 'o.o.xxXX' }) },
      fiddle: { notes: ['.', '.', '.', '.', 'D4{roll}:1', 'D4{roll}:1', 'Bb4{roll}:1', 'C#5{roll}:2 G5{roll}:2'], vol: [0, 0.2, 0.8] },
      spoons: { cow: at(8, { 5: '. . x x', 6: '. . x x', 7: '. x . x', 8: 'x x x x' }), hat: at(8, { 8: '[xxx] [xxx] [xxx] [xxx]' }) },
      pennies: at(8, { 8: 'A5{trill}:1' }),
    } },

    // It would like breakfast too. The way out is over its back: a tone higher, the tune, the motif and every lid in the house.
    D: { bars: 16, meter: '6/8', bpm: 212, swing: 0.5, transpose: 2, play: {
      fiddle: [...jig.slice(0, 15), 'D5! - - D5 E5 F#5'],
      flute: ['A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - -', 'A5 - B5 D6! - -', 'B5 - D6 F#6! - -', 'G6 - F#6 E6 - D6', 'E6 - C#6 A5 - -', 'A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - D6', 'E6 - F#6 G6! - F#6', 'A6 - G6 E6 - C#6', 'D6! - A5 F#5 A5 B5', 'D6! - - . . .'],
      locals: { notes: each(jigChords, (a) => `*${a}:2.`), vol: 1.1 },
      guitar: lilt(jigChords), bass: jigBass,
      toes: { notes: lilt(jigChords), vol: 0.8 },
      tummy: { notes: hop('D2 A1 | D2 A1 | G2 D2 | D2 A1 | D2 A1 | B1 F#2 | E2 B1 | A1 E2 | D2 A1 | D2 A1 | G2 D2 | D2 A1 | E2 B1 | A1 E2 | D2 A1 | D2 A1'), vol: 0.75 },
      pots: { kick: 'x..x.x', snare: '..x..x | ..x..x | ..x..x | ..xx.x', hat: 'XooXoo', tomH: at(16, { 8: 'x x . . . .', 16: 'x x . . . .' }), tomM: at(16, { 8: '. . x x . .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . x x', 16: '. . . . x X' }) },
      lids: { crash: at(16, { 1: 'X . . . . .', 5: 'x . . . . .', 9: 'X . . . . .', 13: 'x . . . . .' }), clap: '...x.. | ...x.. | ...x.. | ...x.x' },
      brush: { swish: 'x x', kick: 'x..x..' },
      clatter: rush(jigChords), spoons: { cow: 'x.xx.x', hat: '[xx][xx]x[xx][xx]x' },
    } },

    // Out of breath, back at the table. Is there any toast left?
    T: { bars: 4, play: {
      flute: ['G5:4 F#5:8 E5 D5:4 B4:4', 'A4:4 F#5:8 E5 D5:2', '.', '.'],
      fiddle: ['B4:4 A4:8 G4 B4:4 G4:4', 'F#4:4 A4:8 G4 F#4:2', 'G5:4 F#5:8 E5 D5:4 B4:4', 'A4{trill}:2 r:8 A4 B4 E5'],
      guitar: [stroll('G | D | G | A7')], bass: 'G2 D3 B2 G2 | D3 A2 F#2 D2 | G2 F#2 E2 D2 | A2 B2 C#3 A2',
      pans: pans('G | D | Em | A'), tummy: at(4, { 3: 'r:2 G2{shake}:4 >D2:4' }),
      pots: { ...stride, snare: '..x...x. | ..x...xo | ..x...x. | ..x.x.xx', tomL: at(4, { 4: '. . . . . . x x' }) }, brush: { swish: 'x . x .' },
      pennies: ['B5 D6 G6 D6 B5 D6 G6 D6', 'A5 D6 F#6 D6 A5 - - .', 'B5 E6 G6 E6 B5 E6 G6 E6', 'C#6{trill}:2 r:2'],
      spoons: { hat: '[xoo] x [xoo] x', cow: '. x . x' },
    } },
  },
  intro: 'I',
  form: 'A B J K C D T',
});
