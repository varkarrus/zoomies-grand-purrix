// Eine Kleine Nachtsnack: the walk to the pantry again, at midnight, on tiptoe. The tune is plucked, because a bow would wake somebody.
//
// It works for four bars. Then a floorboard creaks, and everybody stands still for exactly one bar while the clock goes on (A). Every board
// wakes somebody, and whoever has been woken comes along: first a clarinet that only wanted to know what the noise was, then the tuba, then
// a guitar, then half the village (A2, B). They tiptoe in six eight (J), which cannot be done, and from there it is no longer a secret (K, D).
// Then somebody finds the light switch (Z): one chord, a long silence, a mew. Good night. After a decent interval it starts again.
//
// On the last lap the cheese is loose. It rolls straight through the bars in which one is supposed to stand still.
import { motif, song } from '../sequencer.ts';
import { at, chorus, each, jig, jigBass, jigChords, lilt, pub, pubBass, rush, stroll, stroller } from './second.ts';

/** On tiptoe: every note as short as it will go. */
const tip = (bars: string[]): string[] => bars.map((b) => b.replace(/[A-G][b#]?\d!?/g, '$&^'));
/** Four bars of anything, a creak, four more, another creak. */
const boards = (bars: string[], first = '.', second = '.'): string[] => [...bars.slice(0, 4), first, ...bars.slice(4, 8), second];
const split = (x: string): string[] => x.split('|').map((b) => b.trim());
const walk = split('D | G D | D Bm | Em A | D | G D | Em A | D');
const steps = split('D2:4 r A2 r | G2:4 r D2 r | D2:4 r B2 r | E2:4 r A2 r | D2:4 r F#2 r | G2:4 r D2 r | E2:4 r A2 r | D2:4 A2 D2 r');
const chuck = walk.map((b) => { const [a, c = a] = b.split(' '); return `r *${a}^ r *${c}^`; });
const quiet = split('x.o.x.o. | x.o.x.o. | x.o.x.o. | x.o.x.oo | x.o.x.o. | x.o.x.o. | x.o.x.o. | x.o.x.oo');

/** Written in D, as in the morning, and played in G, a tone lower than one would dare in daylight. */
const G = -7;

export default song({
  id: 'second-b', title: 'Eine Kleine Nachtsnack',
  bpm: 116, swing: 0.6, key: 'G major', space: 'room', reverb: 1.25,
  tracks: {
    clock: { kit: 'toy', vol: 0.95, pan: 0.3, human: 0 },
    toes: { kit: 'brush', vol: 1 },
    board: { kit: 'hands', vol: 1.1, stem: 'music', pan: -0.35, rev: 0.35 },
    pots: { kit: 'kitchen', vol: 0.8 },
    lids: { kit: 'kitchen', vol: 0.8, rev: 0.2 },
    bass: { inst: 'uprightBass', transpose: G, vol: 0.95 },
    under: { inst: 'pizzicato', transpose: G, vol: 0.6, pan: 0.35, voicing: 'triad', range: 'F#4 F#5' },
    guitar: { inst: 'nylonGuitar', transpose: G, vol: 0.52, pan: -0.38, voicing: 'open', range: 'G3 E5' },
    tummy: { inst: 'tuba', transpose: G + 12, vol: 0.8, pan: -0.15 },
    locals: { inst: 'choir', transpose: G, vol: 0.5, pan: 0.1, range: 'A3 A4', voicing: 'open' },
    pluck: { inst: 'pizzicato', transpose: G, vol: 1.5, stem: 'lead', pan: -0.08 },
    mando: { inst: 'mandolin', transpose: G, vol: 0.85, stem: 'lead', pan: 0.2 },
    yawn: { inst: 'clarinet', transpose: G, vol: 1, stem: 'lead', pan: 0.22 },
    fiddle: { inst: 'violin', transpose: G, vol: 1.1, stem: 'lead', pan: -0.14 },
    flute: { inst: 'flute', transpose: G, vol: 1.1, stem: 'lead', pan: 0.18 },
    who: { inst: 'meow', transpose: G, vol: 0.7, stem: 'lead', pan: 0.4, rev: 0.5 },
    // last lap: the cheese, and what it runs over
    cheese: { kit: 'orchestra', vol: 0.4, stem: 'final', pan: 0.1 },
    pennies: { inst: 'tinWhistle', transpose: G, vol: 1.25, stem: 'final', pan: 0.36 },
    clatter: { inst: 'saucepans', transpose: G, vol: 0.85, stem: 'final', pan: -0.2 },
  },
  sections: {
    // A clock. A stomach. Socks.
    I: { bars: 3, play: {
      clock: { woodH: 'x . x .', woodL: '. x . x' }, tummy: 'r:2 D2{shake}:4 >A1:4 | . | .', toes: { swish: '. | . | . . x x', snap: '. | . | . . x .' },
      pluck: { notes: ['.', 'r:4 A4^:8 B4^ D5^:4 r', 'r:2. A4^:8 E5^'], vol: 0.8 }, bass: '. | . | D2:4 r A2 r',
    } },

    // Mind the fifth board.
    A: { bars: 10, play: {
      pluck: { notes: boards(tip(stroller)), vol: 0.72 },
      yawn: { notes: boards([...Array<string>(4).fill('.'), 'D4_:2 F#4_:2', 'D4_:2 A3_:4 D4:4', 'B3_:2 A3_:2', 'F#4:4 r:2.'], 'r:2 A3^:8 D4?^:8 r:4'), vol: 0.9 },
      under: boards(chuck), bass: boards(steps),
      tummy: at(10, { 10: 'r:2 D2{shake}:4 >A1:4' }),
      clock: { woodH: 'x . x .', woodL: '. x . x', shaker: boards(split('oxoxoxox | % | % | % | % | % | % | %')) },
      toes: { swish: boards(Array<string>(8).fill('x . x .'), '. . . x', '. . . x'), kick: boards(Array<string>(8).fill('o . o .')), snap: boards(Array<string>(8).fill('. x . x')) },
      board: { guiro: at(10, { 5: 'X . . .', 10: 'X x . .' }), tomL: at(10, { 5: '. x . . . . . .', 10: '. . . x . . . .' }) },
      cheese: { tomL: 'xooxooxooxooxoox', kick: 'x . . .' },
      pennies: boards(['A5^:8 D6^ F#6^ D6^ A5^ D6^ F#6^ D6^', 'B5^:8 D6^ G6^ D6^ A5^ D6^ F#6^ D6^', 'A5^:8 D6^ F#6^ D6^ B5^ D6^ F#6^ D6^', 'B5^:8 E6^ G6^ E6^ C#6^ E6^ A6^:4', 'F#6^:8 D6^ A5^ D6^ F#6^ D6^ A5^ D6^', 'G6^:8 D6^ B5^ D6^ F#6^ D6^ A5^:4', 'E6^:8 G6^ B6^ G6^ E6^ C#6^ A5^ C#6^', 'D6^:4 r:2.']),
    } },

    // There are four of us now. Keep to the edge of the stairs.
    A2: { bars: 10, like: 'A', play: {
      pluck: { notes: boards(tip(stroller)), vol: 0.76 }, mando: { notes: boards(stroller), vol: 0.45 },
      yawn: boards(['A3_:2 F#4_:2', 'B3_:2 A3:2', 'D4_:2 D4_:2', 'E4_:4 G4_:4 C#4{vib}:2', 'A3_:2 F#4_:2', 'B3_:2 A3:2', 'B3_:2 A3_:2', 'F#4:4 r:2.']),
      guitar: { notes: boards(split(stroll(walk.join(' | ')))), vol: 0.9 },
      tummy: { notes: boards(split('D2:4 r A1 r | G2:4 r D2 r | D2:4 r B1 r | E2:4 r A1 r | D2:4 r F#2 r | G2:4 r D2 r | E2:4 r A1 r | D2:4 r:2.'), '.', 'r:4 D2{shake}:4 >F#2{shake}:4 >A1:4'), vol: 0.5 },
      who: at(10, { 5: 'r:2 A4{scoop}:4 r:4' }),
      pots: { hat: boards(quiet), kick: boards(Array<string>(8).fill('x . o .')), vol: 0.6 },
      lids: { splash: at(10, { 5: '. . . . o . . .', 10: 'x . . . . . . .' }) },
      board: { guiro: at(10, { 5: 'X . . .', 10: 'X . x .' }) },
    } },

    // It is very dark, and one is very hungry.
    B: { bars: 8, play: {
      yawn: { notes: [motif('B4', 'minor', 'bar'), 'F#5_:4 A5_:4 B5_:4 D6{vib}:4', 'E6_:4 D6_:4 B5{vib}:2', 'G5_:4 A5_:4 B5_:4 G5_:4', 'A5{vib}:2. A4:8 B4'], vol: 1.05 },
      pluck: { notes: 'B4^ . F#4^ . D4^ . F#4^ . | B4^ . G4^ . D4^ . G4^ . | A4^ . E4^ . C#4^ . E4^ . | A4^ . F#4^ . C#4^ . F#4^ . | B4^ . F#4^ . D4^ . F#4^ . | B4^ . G4^ . D4^ . G4^ . | B4^ . G4^ . E4^ . G4^ . | A4^ G4^ E4^ C#4^ E4^ G4^ A4^ B4^', vol: 0.7 },
      under: 'r *Bm^ r *Bm^ | r *G^ r *G^ | r *A^ r *A^ | r *F#m^ r *F#m^ | r *Bm^ r *Bm^ | r *G^ r *G^ | r *Em^ r *Em^ | r *A7^ r *A7^',
      guitar: '*Bm:1 | *G:1 | *A:1 | *F#m:1 | *Bm:1 | *G:1 | *Em:1 | *A7:2. r:4',
      bass: 'B2 - F#2 - | G2 - D2 - | A2 - E2 - | F#2 - C#3 A2 | B2 - F#2 - | G2 - B2 - | E2 - G2 - | A2 G2 E2 C#2',
      tummy: at(8, { 4: 'F#2{shake}:4. >C#2:8 r:2', 8: 'A2{shake}:4 >E2{shake}:4 >A1:4 r:4' }),
      clock: { woodH: 'x . x .', woodL: '. x . x', shaker: 'oxoxoxox' }, toes: { swish: 'x x x x', kick: 'o . o .', snap: '. x . x' },
      pots: { hat: 'x.o.x.o.', tomH: at(8, { 8: '. . . . x x . .' }), tomL: at(8, { 8: '. . . . . . x x' }), vol: 0.7 },
      cheese: { tomL: 'xooxooxooxooxoox', kick: 'x . . .' }, pennies: at(8, { 2: 'r:2 D6:8 E6 F#6:4', 4: 'C#6{trill}:2 r:2', 6: 'r:2 B5:8 D6 G6:4', 8: 'A6{trill}:2. r:4' }),
    } },

    // A jig on tiptoe. The second half is not on tiptoe any more.
    J: { bars: 16, meter: '6/8', bpm: 180, swing: 0.5, play: {
      pluck: { notes: tip(jig), vol: [0.68, 0.9] }, mando: { notes: jig, vol: [0.25, 0.75] },
      fiddle: { notes: [at(8, { 8: 'r:4. E5:8 F#5 G5' }), ...jig.slice(8)], vol: 0.75 },
      guitar: { notes: lilt(jigChords), vol: [0.7, 1] }, bass: jigBass, under: { notes: each(jigChords, (a) => `r:4 *${a}^:8 r:4 *${a}^:8`), vol: 0.8 },
      clock: { woodH: 'x..x..' }, toes: { swish: 'x x', snap: '...x..', kick: 'o..o..' },
      pots: { kick: [at(8, {}), 'x..x..', '%', '%', '%', '%', '%', '%', '%'], hat: 'o.oo.o', snare: [at(8, { 8: '...oxx' }), '...x..', '...x..', '...x..', '...x.o', '...x..', '...x..', '...x..', 'x.xxxx'] },
      cheese: { tomL: 'xooxoo', kick: 'x..x..' }, clatter: rush(jigChords),
    } },

    // Everybody. Including three people who do not live here.
    K: { bars: 16, meter: '6/8', bpm: 190, swing: 0.5, play: {
      flute: pub, yawn: { notes: pub, oct: -1, vol: 0.6 }, fiddle: { notes: [
        'F#5 A5 F#5 D5 F#5 A5', 'D5 F#5 D5 B4 D5 F#5', 'B4 D5 G5 D5 G5 D5', 'C#5 E5 A5 G5 F#5 E5', 'D5 G5 B5 G5 D5 B4', 'C#5 E5 A5 E5 C#5 E5', 'F#5 D5 B4 D5 F#5 D5', 'E5 D5 B4 C#5 E5 G5',
        'F#5 A5 F#5 D5 F#5 A5', 'D5 F#5 D5 B4 D5 F#5', 'B4 D5 G5 D5 G5 D5', 'C#5 E5 A5 G5 F#5 E5', 'G5 E5 B4 E5 G5 A5', 'G5 E5 C#5 E5 C#5 A4', 'F#5 - D5 D5 F#5 G5', 'F#5! - - A4 B4 C#5'], vol: 0.8 },
      locals: { notes: each(chorus, (a, b) => (a === b ? `*${a}:2.` : `*${a}:4. *${b}:4.`)), vol: [0.8, 1.1] },
      guitar: lilt(chorus), bass: pubBass, pluck: { notes: rush(chorus), oct: -1, vol: 0.45 },
      clock: { woodH: 'x..x..' }, toes: { swish: 'x x', kick: 'x..x..' },
      pots: { kick: 'x..x.x', snare: '..x..x | ..x..x | ..x..x | ..xx.x', hat: 'xooxoo', tomL: at(16, { 8: '. . . . x x', 16: '. . . . x x' }) }, lids: { crash: at(16, { 1: 'x . . . . .', 9: 'x . . . . .' }), clap: '...x.. | ...x.. | ...x.. | ...x.x' },
      cheese: { tomL: 'xooxoo', kick: 'x..x..' }, clatter: rush(chorus),
    } },

    // And a tone higher, the tune and the motif at once, straight down the hall.
    D: { bars: 16, meter: '6/8', bpm: 200, swing: 0.5, transpose: 2, play: {
      fiddle: [...jig.slice(0, 15), 'D5! - - D5 - -'], pluck: { notes: tip(jig), vol: 0.7 },
      flute: ['A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - -', 'A5 - B5 D6! - -', 'B5 - D6 F#6! - -', 'G6 - F#6 E6 - D6', 'E6 - C#6 A5 - -', 'A5 - B5 D6! - -', 'A5 - B5 F#6! - -', 'E6 - D6 B5 - -', 'A5 - - - - D6', 'E6 - F#6 G6! - F#6', 'A6 - G6 E6 - C#6', 'D6! - A5 F#5 A5 B5', 'D6! - - D6 - -'],
      locals: { notes: each(jigChords, (a) => `*${a}:2.`), vol: 1.1 }, guitar: lilt(jigChords), bass: jigBass,
      tummy: { notes: each(jigChords, (a) => ({ D: 'D2:4. A1:4.', G: 'G2:4. D2:4.', Bm: 'B1:4. F#2:4.', Em: 'E2:4. B1:4.', A: 'A1:4. E2:4.' })[a]!), vol: 0.7 },
      clock: { woodH: 'x..x..' }, toes: { swish: 'x x', kick: 'x..x..' },
      pots: { kick: 'x..x.x', snare: '..x..x | ..x..x | ..x..x | ..xx.x', hat: 'XooXoo', tomM: at(16, { 8: '. . x x . .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . x x', 16: '. . . . x X' }) },
      lids: { crash: at(16, { 1: 'X . . . . .', 5: 'x . . . . .', 9: 'X . . . . .', 13: 'x . . . . .' }), clap: '...x.. | ...x.. | ...x.. | ...x.x' },
      cheese: { tomL: 'xooxoo', kick: 'x..x..', snare: 'xooxoo' }, clatter: rush(jigChords), pennies: { notes: tip(jig), oct: 1, vol: 0.5 },
    } },

    // Click. Ah. We can explain.
    Z: { bars: 4, play: {
      guitar: '*A7!:4 r:2. | . | . | r:2. *A7^:4', locals: '*A7!^:4 r:2. | . | . | .', bass: 'A2!:4 r:2. | . | r:2 A2:2 | A2 r E2 r', fiddle: 'C#5!^:4 r:2. | . | . | .', flute: 'G5!^:4 r:2. | . | . | .',
      under: { notes: '. | . | r *A7^ r *A7^ | r *A7^ r *A7^', vol: 1.1 }, tummy: '. | r:2 A2{shake}:4 >E2:4 | . | .', who: '. | . | r:4 C#5{scoop}:4 E5:4 r:4 | .',
      pluck: '. | . | . | r:4 E5^:8 C#5^ A4^:4 A4^:8 B4^', lids: { crash: 'X . . . | . | . | .' }, pots: { kick: 'X . . . | . | . | .' },
      clock: { woodH: '. . x . | x . x . | x . x . | x . x .', woodL: '. x . x', shaker: '. | ...x.x.. | .x.x.... | oxoxoxox' }, // somebody is still chewing
      toes: { swish: '. | . . x . | . | x . x x', snap: '. | . | . | . x . x' },
      cheese: { tomL: 'xooxooxooxooxoox | xooxooxooxoo.... | xoo.oo..o...x... | ............oxxX' },
    } },
  },
  intro: 'I',
  form: 'A A2 B J K D Z',
});
