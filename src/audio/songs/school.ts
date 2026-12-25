// Kitten School: a very small march in C major for toy piano, plucked strings and woodblock.
//
// One, two, three, PAW: the tune counts three steps and leaves the fourth to a paw. In the lesson (L) teacher plays and the class repeats,
// and one kitten has been looking out of the window. Assembly (M) is the Zoomies motif as the school song, sung a little shyly, in F. Then
// comes a round (R): the counting tune, a skipping tune that lands on the paws, and on top the school song, this time as loud as it goes.
import { motif, song } from '../sequencer.ts';

const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');

const count = ['C5^ D5^ E5^ r', 'G5^ E5^ C5^ r', 'D5^ E5^ F5^ r', 'A5^ F5^ D5^ r'];
const andSoOn = ['G5:8 F5 E5 D5 C#5:4 E5:4', 'F5:8 G5 A5 F5 Ab5:4 D5:4', 'G5:8 E5 C5 E5 D5:4 B4:4'];
const skip = ['E4:8 F4 G4:4 r:8 G4 C5^:4', 'A4:8 B4 C5:4 r:8 C5 E5^:4', 'F4:8 G4 A4:4 r:8 A4 D5^:4', 'G4:8 A4 B4:4 r:8 G4 F4^:4'];
const cadence = 'r *Em7^ r *A7^ | r *Dm7^ r *Fm6^ | r *C^ r *G7^', cadenceBass = 'E2 r A2 C#3 | D3 r F2 Ab2 | G2 r G2 B2';
const sparkle = ['C6 E6 G6 - C6 E6 G6 - E6 C6 G5 - E5 - - -', 'A5 C6 E6 - A5 C6 G6 - E6 C6 A5 - G5 - - -', 'A5 D6 F6 - A5 D6 F6 - D6 A5 F5 - D5 - - -', 'B5 D6 F6 - B5 D6 G6 - F6 D6 B5 - G5 - - -'];

export default song({
  id: 'school', title: 'One, Two, Three, Paw',
  bpm: 112, swing: 0.58, key: 'C major', space: 'room', reverb: 0.9,
  tracks: {
    box: { kit: 'toy', vol: 0.95, fx: { drive: 0.35 } },
    paw: { kit: 'toy', vol: 0.8, stem: 'music', fx: { drive: 0.35 } }, // the punch line, so it stays when the drums go
    ticktock: { kit: 'brush', vol: 0.75, stem: 'music', pan: 0.3 },
    low: { inst: 'pizzicato', vol: 0.8, pan: -0.05 },
    pluck: { inst: 'pizzicato', vol: 0.55, pan: -0.35, range: 'G3 G4', voicing: 'triad' },
    tuba: { inst: 'tuba', vol: 0.6, pan: 0.12 },
    harmonium: { inst: 'accordion', vol: 0.28, pan: 0.3, range: 'C4 C5', voicing: 'triad' },
    twinkle: { inst: 'glockenspiel', vol: 0.4, pan: 0.38 },
    piano: { inst: 'toyPiano', vol: 1, stem: 'lead', pan: -0.12, fx: { drive: 0.2 } },
    recorder: { inst: 'recorder', vol: 0.75, stem: 'lead', pan: 0.12 },
    second: { inst: 'marimba', vol: 0.75, stem: 'lead', pan: 0.3 },
    kitten: { inst: 'meow', vol: 0.8, stem: 'lead', pan: 0.35 },
    recess: { inst: 'glockenspiel', vol: 0.8, stem: 'final', pan: 0.3 },
    rattle: { kit: 'toy', vol: 0.6, stem: 'final', pan: -0.25, fx: { drive: 0.35 } },
  },
  sections: {
    // Ready?
    I: { bars: 2, play: {
      piano: ['E4+G4+C5^:4 E4+G4+C5^:4 E4+G4+C5^:4 r:4', 'r:2 r:8 G4 A4 B4'],
      low: ['C3!^ C3^ C3^ C2!^', 'G2^ r G2^ B2^'], pluck: ['*C^ *C^ *C^ r', 'r *G7^ *G7^ r'],
      paw: { kick: '...X | .', clap: '...x | .' },
      ticktock: { woodH: 'x . x . | x . x .', woodL: '. x . . | . x . x' },
      box: { snare: '. | ..oooxxx' },
    } },

    // One, two, three.
    A: { bars: 8, play: {
      piano: [...count, ...andSoOn, 'C5^ r r r'],
      low: `C3^ r E3^ C2!^ | A2^ r E2^ A2!^ | D3^ r A2^ D2!^ | G2^ r D3^ G2!^ | ${cadenceBass} | C3^ r C2!^ r`,
      pluck: `r *C^ r *C^ | r *Am7^ r *Am7^ | r *Dm7^ r *Dm7^ | r *G7^ r *G7^ | ${cadence} | r r *C!^ r`,
      paw: { kick: '...X | ...X | ...X | ...X | . | . | . | ..X.', clap: '...x | ...x | ...x | ...x | . | . | . | ..x.' },
      ticktock: { woodH: 'x...x... | % | % | % | x.x.x.x. | % | % | x.......', woodL: '..x..... | % | % | % | .x.x.x.x | % | % | ..x.....' },
      twinkle: ['r r r C6^', 'r r r E6^', 'r r r D6^', 'r r r B5^', '.', '.', '.', 'r r G5+C6^ r'],
      recorder: at(8, { 8: 'r:2. r:8 G5' }),
      box: { hat: 'o.xo o.xo', kick: 'x...x...', snare: '. | . | . | ......oo | . | . | . | ....oxox' },
      recess: [...sparkle, 'E6 G6 B6 - E6 G6 B6 - A6 G6 E6 - C#6 - - -', 'D6 F6 A6 - D6 F6 A6 - Ab6 F6 D6 - C6 - - -', 'E6 G6 C7 - G6 E6 C6 - D6 F6 G6 - B5 - - -', 'C6^:4 r:4 C7^:4 r:4'],
      rattle: { tamb: 'xoXo xoXo xoXo xoXo', cow: '. . . x' },
    } },

    // Repeat after me. (Somebody was not listening.)
    L: { bars: 8, play: {
      piano: ['C4+C5^ E4+E5^ G4+G5^ r', '.', 'D4+D5^ F4+F5^ A4+A5^ r', '.', 'D4+D5^ F4+F5^ A4+A5!^ A4+A5!!^', '.', 'G4:8 A4 B4 G4 A4 B4 D5^:4', 'E5+C6:8 D5+Bb5 C5+A5 Bb4+G5 G4+E5^:4 r:4'],
      recorder: ['.', 'C5^ E5^ G5^ r', '.', 'D5^ F5^ r r', '.', 'D5^ F5^ A5!^ r', 'B4:8 C5 D5 B4 C5 D5 F5^:4', 'G5:4 E5:4 C5^:4 r:4'],
      second: ['.', 'E4^ G4^ C5^ r', '.', 'F4^ A4^ r r', '.', 'F4^ A4^ D5!^ r', '.', '.'],
      twinkle: ['.', 'C6^ E6^ G6^ r', '.', 'D6^ F6^ r r', '.', 'D6^ F6^ A6^ r', '.', '.'],
      kitten: at(8, { 4: 'r:2 G#4{scoop}:4 r:4' }),
      low: 'C3^ r G2^ r | C3^ r E3^ C2!^ | D3^ r A2^ r | D3^ r r r | D3^ r A2^ r | D3^ r F3^ D2!^ | G2^ r D3^ G2^ | C3^ E2^ C2!^ r',
      pluck: 'r *C^ r *C^ | r *C^ r *C^ | r *Dm^ r *Dm^ | r *Dm^ r r | r *Dm^ r *Dm^ | r *Dm^ r *Dm^ | r *G7^ r *G7^ | *C7^ *C7^ *C7!^ r',
      paw: { kick: at(8, { 2: '...X', 6: '...X', 8: '..X.' }), clap: at(8, { 2: '...x', 6: '...x', 8: '..x.' }) },
      ticktock: { woodH: 'x...x... | x...x... | x...x... | x....... | x...x.x. | x...x... | x.x.x.x. | x.x.x...', woodL: '..x...x. | ..x..... | ..x...x. | ......x. | ..x....x | ..x..... | .x.x.x.x | .x.x....' },
      box: { hat: 'o.oo o.oo | o.xo o.xo | o.oo o.oo | o....... | o.oo o.oo | o.xo o.xo | oooo xxxx | x.x.x...', kick: at(8, { 2: 'x...x...', 6: 'x...x...', 7: 'x...x...', 8: 'x...x...' }), snare: at(8, { 7: '....oooo', 8: 'x.x.X...' }) },
      recess: ['.', sparkle[0], '.', '.', '.', sparkle[2], sparkle[3], 'C6 E6 G6 - C6 E6 G6 - C7^ r r r r r r r'],
      rattle: { tamb: 'xoXo xoXo xoXo xoXo | % | % | x... .... .... .... | xoXo xoXo xoXo xoXo | % | % | x.x. x.x. X... ....' },
    } },

    // Assembly. Paws on hearts, please.
    M: { bars: 8, play: {
      recorder: [motif('F4', 'major', 'bar').replace('C5 - - -', 'C5{vib}:2. r:4'), 'D5:4 F5:4 A5:4 Bb5:4', '-:4.  G5:8 F5:4 Db5:4', 'C5:4 F5:4 A5:4. G5:8', 'F5:2 D5:4 B4:4'],
      second: { notes: ['A3:8 C4 F4 C4 A3 C4 F4 C4', 'F3:8 A3 D4 A3 F3 A3 D4 A3', 'G3:8 Bb3 D4 Bb3 G3 Bb3 D4 Bb3', 'G3:8 Bb3 C4 Bb3 E4 C4 Bb3 G3', 'F3:8 Bb3 D4 Bb3 F3 Bb3 D4 Bb3', 'F3:8 Bb3 Db4 Bb3 G3 Bb3 Db4 Bb3', 'A3:8 C4 F4 C4 A3 C4 F4 C4', 'F3:8 C4 D4 C4 G3 B3 F4 B3'], vol: 0.6 },
      harmonium: '*F:1 | *Dm:1 | *Gm:1 | *C7:1 | *Bb:1 | *Bbm6:1 | *F:1 | *Dm7:2 *G7:2',
      low: 'F2:2 C3:2 | D3:2 A2:2 | G2:2 D3:2 | C3:2 G2:2 | Bb2:2 F2:2 | Bb2:2 Db3:2 | C3:2 A2:2 | D3:2 G2:2',
      twinkle: ['r:2. F6^:8 C6^:8', '.', 'r:2. D6^:8 Bb5^:8', 'r:2 E6^:8 G6^:8 r:4', '.', 'r:2. Db6^:8 Bb5^:8', '.', 'r:2 G5:8 B5 D6 F6'],
      ticktock: { woodH: 'o...o...', woodL: '..o...o.' },
      box: { hat: 'o...o... | % | % | % | o.oo o.oo | % | % | oooo xxxx', snare: at(8, { 8: '....oxxX' }) },
      recess: [motif('F5', 'major', 'beat'), 'A5 D6 F6 - A5 D6 A6 - F6 D6 A5 - F5 - - -', 'Bb5 D6 G6 - Bb5 D6 G6 - F6 D6 Bb5 - G5 - - -', 'C6 E6 G6 - C6 E6 G6 - E6 C6 Bb5 - G5 - - -', 'Bb5 D6 F6 - Bb5 D6 G6 - F6 D6 Bb5 - F5 - - -', 'Bb5 Db6 F6 - Bb5 Db6 G6 - F6 Db6 Bb5 - G5 - - -', motif('F5', 'major', 'beat'), 'A5 D6 F6 - A5 D6 F6 - B5 D6 F6 - G6 - - -'],
      rattle: { tamb: 'xoXo xoXo xoXo xoXo' },
    } },

    // The round. First row; first and second row; everybody.
    R: { bars: 12, play: {
      piano: [...count, ...count, 'E4+C5!^ G4+D5!^ G4+E5!^ r', 'C5+G5!^ A4+E5!^ E4+C5!^ r', 'F4+D5!^ A4+E5!^ A4+F5!^ r', 'D5+A5!^ B4+F5!^ F4+D5!^ r'],
      second: ['.', '.', '.', '.', ...skip, ...skip],
      recorder: { notes: [at(8, { 8: 'r:2. r:8 B5' }), 'G5:4 A5:4 C6!:2', 'G5:4 A5:4 E6!:2', 'D6:4 C6:4 A5:2', 'G5{vib}:2. r:4'], vol: 1.15 },
      twinkle: { notes: ['r r r C6^', 'r r r E6^', 'r r r D6^', 'r r r B5^', 'r r r C6^', 'r r r E6^', 'r r r D6^', 'r:2 G5:8 A5 B5 D6', 'G6 A6 C7 -', 'G6 A6 E7 -', 'D7 C7 A6 -', 'G6 - B6^ D7^'], vol: [1, 1, 1.4] },
      low: 'C3^ r G2^ C2!^ | A2^ r E2^ A2!^ | D3^ r A2^ D2!^ | G2^ r D3^ G2!^ | C3^ r G2^ C2!^ | A2^ r E2^ A2!^ | D3^ r A2^ D2!^ | G2^ r D3^ B2^ | C3 r G2 C3 | A2 r E2 A2 | D3 r A2 F2 | G2 r D3 G2',
      tuba: ['.', '.', '.', '.', 'C3^ r G2^ r', 'A2^ r E2^ r', 'D3^ r A2^ r', 'G2^ r D3^ r', 'C3 r G2 C3', 'A2 r E2 A2', 'D3 r A2 F2', 'G2 r D3 G2'],
      pluck: [at(4, { 1: 'r *C^ r *C^', 2: 'r *Am7^ r *Am7^', 3: 'r *Dm7^ r *Dm7^', 4: 'r *G7^ r *G7^' }), 'r *C^ r *C^ | r *Am7^ r *Am7^ | r *Dm7^ r *Dm7^ | r *G7^ r *G7^', '*C^:4 *C^:8 *C^:8 *C^:4 *C^:4 | *Am7^:4 *Am7^:8 *Am7^:8 *Am7^:4 *Am7^:4 | *Dm7^:4 *Dm7^:8 *Dm7^:8 *Dm7^:4 *Dm7^:4 | *G7^:4 *G7^:8 *G7^:8 *G7^:4 *G7^:4'],
      harmonium: [at(8, {}), '*C:1 | *Am7:1 | *Dm7:1 | *G7:1'],
      paw: { kick: '...X', clap: '...x' },
      ticktock: { woodH: 'x...x...', woodL: '..x..... | ..x..... | ..x..... | ..x...xx' },
      box: { hat: ['o.xo o.xo', '%', '%', '%', 'o.xo o.xo', '%', '%', '%', 'xoxo xoxo', '%', '%', '%'], kick: 'x...x...', snare: ['.', '.', '.', '......oo', '..x...x.', '..x...x.', '..x...x.', '..x.oxxX', 'x.xx x.x.', 'x.xx x.xx', 'x.xx x.x.', 'x.xx xxxX'], crash: at(12, { 9: 'x.......', 11: 'x.......' }) },
      recess: [...sparkle, ...sparkle, ...sparkle],
      rattle: { tamb: 'xoXo xoXo xoXo xoXo', cow: '. . . x', snare: 'x.xx .xx. x.xx .xx.' },
    } },

    // And that is all for today.
    T: { bars: 4, play: {
      piano: [...andSoOn, 'C5^:4 r:4 E4+G4+C5^:4 r:4'],
      recorder: ['B5:2 A5:2', 'A5:2 Ab5:2', 'G5:2 F5:2', 'E5^:4 r:4 C6!^:4 r:4'],
      low: `${cadenceBass} | C3^ r C2!^ G2^`, pluck: `${cadence} | r r *C!^ r`,
      tuba: 'E2 r A2 r | D3 r F2 r | G2 r G2 r | C3^ r C3^ r',
      paw: { kick: at(4, { 4: '..X.' }), clap: at(4, { 4: '..x.' }) },
      ticktock: { woodH: 'x.x.x.x. | % | % | x.......', woodL: '.x.x.x.x | % | % | ..x.....' },
      twinkle: at(4, { 4: 'r r G5+C6^ r' }),
      box: { hat: 'o.xo o.xo', kick: 'x...x...', snare: '..x...x. | ..x...x. | ..x..xxx | x...X.xx' },
      recess: ['E6 G6 B6 - E6 G6 B6 - A6 G6 E6 - C#6 - - -', 'D6 F6 A6 - D6 F6 A6 - Ab6 F6 D6 - C6 - - -', 'E6 G6 C7 - G6 E6 C6 - D6 F6 G6 - B5 - - -', 'C6^:4 r:4 C7^:4 r:4'],
      rattle: { tamb: 'xoXo xoXo xoXo xoXo' },
    } },
  },
  intro: 'I',
  form: 'A L M R T',
});
