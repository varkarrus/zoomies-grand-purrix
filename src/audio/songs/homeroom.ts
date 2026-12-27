// Homeroom Stretch: J-pop at a sprint, sung by Catsune Myew. The Zoomies motif gets words at last.
//
// "Ha-shi-re! Ma-ni-ae! Be-ru-ga na-ru": run, make it, the bell is ringing. The words were chosen so that the hook of the game says them by
// itself: short short long, one bar each, in plain sight at the top of the chorus. At the end of each half it comes back twice as fast, as nyas,
// first with its question mark and then with an answer. The story: 8:29, toast, a collision that is not love but breakfast, homework that a dog
// ate, the level crossing, the gate. In the middle everything stops and she admits that she simply likes to run. Then a whole tone up. She makes
// it. It is Sunday. (So it starts again.)
//   V V2  verse in D flat, thin and quick, on the first steps of the hook      N     go go go! a synth runs off with the tune
//   P     the crossing: two bells, and a climb                                D R   the quiet place; three, two, one
//   C C2  the chorus on the royal road (IV V I/3 vi)                          F F2  the chorus a whole tone up, at about the time of the last lap
// The words live in ../karaoke.ts, together with their times, so that the big screen can sing along.
// What is exported below is borrowed by homeroom-b.ts, the evening version in English.
import { deg, motif, rep, shift, song } from '../sequencer.ts';
import { BPM, FORM, wordsOf } from '../karaoke.ts';

/** Written in D because that is easier to read; sung a semitone lower, in D flat, because nobody else in the game lives there. */
const HOME = -1;

/** Off-beat pushes: a dotted quarter, an eighth that jumps ahead, a half. "G A" changes the chord on the push. */
export const push = (...chords: string[]): string => chords.map((c) => { const [a, b = a] = c.split(' '); return `*${a}:4. *${b}^:8 *${b}:4. *${b}^:8`; }).join(' | ');
export const held = (...chords: string[]): string => chords.map((c) => c.split(' ').map((x, _, all) => `*${x}:${all.length}`).join(' ')).join(' | ');
/** Eighths that jump up an octave where the snare is. */
const drive = (...roots: string[]): string => roots.map((c) => { const [a, b = a] = c.split(' '); return `${a} ${a} ${shift(a, 12)} ${a} ${b} ${b} ${shift(b, 12)} ${b}`; }).join(' | ');
/** A quick broken chord for the plucks: the third decides the colour. */
export const twinkle = (...chords: string[]): string => chords.map((c) => { const [r, t = '3'] = c.split(' '); return deg(r, `1 5 1' ${t}' 5 1' ${t}' 5' 1' ${t}' 5' 1'' 5' ${t}' 1' 5`); }).join(' | ');

export const chorus = ['A4 B4 D5 -', 'A4 B4 F#5 -', 'E5 D5 B4 -', 'A4 A4 - .', '. B4 D5 E5 - E5 D5 .', '. C#5 D5 E5 - F#5 E5 -', 'A4 B4 D5 - A4 B4 F#5 -', 'E5 D5 B4 - A4 - . .'];
export const chorus2 = ['A4 B4 D5 -', 'A4 B4 F#5 -', 'E5 D5 B4 -', 'A4 B4 A4 - - - . .', 'D5 E5 F#5 - F#5 E5 D5 -', '. E5 F#5 G5 - F#5 E5 -', 'A4 B4 D5 - A4 B4 F#5 -', 'E5 D5 B4 - D5{vib} - - -'];
export const under = ['D4 G4 B4 -', 'E4 A4 C#5 -', 'B4 A4 F#4 -', 'F#4 F#4 - .', '. G4 B4 B4 - B4 B4 .', '. A4 B4 C#5 - C#5 C#5 -', 'F#4 F#4 B4 - F#4 F#4 C#5 -', 'B4 B4 G4 - E4 - . .'];
export const under2 = ['D4 G4 B4 -', 'E4 A4 C#5 -', 'B4 A4 F#4 -', 'F#4 F#4 F#4 - - - . .', 'B4 B4 D5 - D5 B4 B4 -', '. C#5 D5 E5 - C#5 C#5 -', 'D4 G4 B4 - E4 A4 C#5 -', 'B4 B4 G4 - A4 - - -'];
/** Lead, two doubles and the part below, all with the same words. */
const sung = (notes: string[], low: string[], section: string): Record<'myew' | 'left' | 'right' | 'low', { notes: string[]; words: string }> => {
  const words = wordsOf(section);
  return { myew: { notes, words }, left: { notes, words }, right: { notes, words }, low: { notes: low, words } };
};

const chorusBeat = {
  kick: 'x..x..x...x.x...', snare: rep(3, '....X.......X...') + ' | ....X.......X.xx', ohat: '..x...x...x...x.', crash: 'X | . | . | . | x | . | . | .',
};
export const chorusChords = ['Gmaj7', 'A6', 'D/F#', 'Bm7', 'G6', 'A', 'Bm7 F#m7', 'Em7 A7'], chorusChords2 = ['Gmaj7', 'A6', 'D/F#', 'Bm7', 'Em7', 'A7', 'Gmaj7 A6', 'A9sus4 D'];
const chorusBass = drive('G1', 'A1', 'F#1', 'B1', 'G1', 'A1', 'B1 F#1', 'E1 A1'), chorusBass2 = drive('G1', 'A1', 'F#1', 'B1', 'E1', 'A1', 'G1 A1', 'A1 D2');
export const strings1 = 'D5:2. B4:4 | C#5:2. E5:4 | A5:2. F#5:4 | D5:4 E5 F#5 A5 | B5:2 A5:4 G5 | E5:2 C#5:4 E5 | F#5:2 A5:2 | G5:4 F#5 E5 C#5';
export const strings2 = 'D5:2. B4:4 | C#5:2. E5:4 | A5:2. F#5:4 | D5:4 E5 F#5 A5 | B5:2 E5:4 B5 | A5:2 E5:4 C#5 | D5:2 E5:2 | E5:2 F#5:4 A5';
const gallop = motif('D5', 'major', 'beat');

export default song({
  id: 'homeroom', title: 'Eight Twenty-Nyan',
  bpm: BPM, key: 'Db major', space: 'plate', reverb: 0.7, echo: { beats: 0.75, feedback: 0.3, tone: 3400 },
  tracks: {
    kit: { kit: 'rock', vol: 0.72 },
    ticks: { kit: 'electro', vol: 0.5 },
    claps: { kit: 'hands', vol: 0.55 },
    bass: { inst: 'fingerBass', vol: 0.85 },
    keys: { inst: 'piano', vol: 0.5, pan: -0.28, range: 'E3 E5', vel: 86 },
    scratch: { inst: 'funkGuitar', vol: 0.42, pan: 0.45, voicing: 'triad', range: 'A3 A4' },
    crunch: { inst: 'distGuitar', vol: 0.3, pan: -0.5, voicing: 'power', range: 'D3 D4' },
    crunch2: { inst: 'distGuitar', vol: 0.3, pan: 0.5, voicing: 'power', range: 'A2 A3', late: 9 },
    pluck: { inst: 'synthPluck', vol: 0.26, pan: 0.32, echo: 0.25, vel: 74 },
    sky: { inst: 'strings', vol: 0.42, pan: 0.15 },
    bed: { inst: 'warmPad', vol: 0.34, voicing: 'open', range: 'D3 D5' },
    crossing: { inst: 'glockenspiel', vol: 0.42, pan: 0.4 },
    bell: { inst: 'tubularBells', vol: 0.5, pan: -0.2 },
    air: { inst: 'riser', vol: 0.34 },
    // the singer, and the singer, and the singer
    myew: { inst: 'catsune', vol: 1.6, stem: 'lead', human: 0.3, echo: 0.1 },
    left: { inst: 'catsune', vol: 0.5, stem: 'lead', pan: -0.7, human: 2, vel: 84 },
    right: { inst: 'catsune', vol: 0.5, stem: 'lead', pan: 0.7, human: 2, late: 8, vel: 84 },
    low: { inst: 'catsune', vol: 0.6, stem: 'lead', pan: 0.25, human: 1.2, vel: 80 },
    comet: { inst: 'sawLead', vol: 0.62, stem: 'lead', pan: -0.12, echo: 0.25 },
    // last lap
    gang: { inst: 'catsune', vol: 0.95, stem: 'final', pan: -0.35, human: 1.5, echo: 0.2 },
    chip: { inst: 'chipPulse', vol: 0.36, stem: 'final', pan: 0.35, echo: 0.2 },
    feet: { kit: 'breaks', vol: 0.62, stem: 'final' },
  },
  sections: {
    // Eyes open, one look at the clock.
    I: { bars: 4, transpose: HOME, play: {
      myew: { notes: ['A4 B4 D5 - A4 B4 F#5 -', 'E5 D5 B4 - D5 - - -', 'B4 B4 D5 . C#5 C#5 E5 .', 'E5 - F#5{vib} - - - . .'], words: wordsOf('I') },
      left: { notes: ['. | .', 'G4 G4 B4 . A4 A4 C#5 .', 'B4 - D5 - - - . .'], words: '. | . | chi ko ku chi ko ku | da nya' },
      right: { notes: ['. | .', 'B4 B4 D5 . C#5 C#5 E5 .', 'E5 - F#5 - - - . .'], words: '. | . | chi ko ku chi ko ku | da nya' },
      keys: push('Gmaj7 A6', 'A9sus4 D', 'G A', 'Bm7'),
      crunch: { notes: '. | . | *G:2 *A:2 | *B:1', vol: 1 }, crunch2: '. | . | *G:2 *A:2 | *B:1',
      sky: '. | . | B4:2 C#5:2 | D5:2 B4:4 A4',
      bass: `. | r:2 r:8 D3:8 A2 F#2 | ${drive('G1 A1', 'B1')}`,
      air: '. | C7:1 | . | .',
      kit: { crash: 'X | . | X | .', kick: '. | . | x...x...x...x... | x...x...x...x...', snare: '. | ........o.o.xxxx | ....X.......X... | ....X...X.XxXXXX' },
      ticks: { hat: 'x.x.x.x.x.x.x.x.' },
      chip: { notes: [gallop, '.', gallop, '.'], oct: 0 }, feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // 8:29. Out of the door.
    V: { bars: 8, transpose: HOME, play: {
      myew: { notes: ['D4 E4 F#4 - F#4 E4 D4 -', 'E4 E4 - F#4 - E4 C#4 .', '. D4 E4 F#4 F#4 A4 - .', 'A4 - F#4 E4 - - . .', 'G4 F#4 E4 D4 - E4 F#4 -', '. A4 A4 G4 - F#4 - .', 'E4 - G4 G4 F#4 E4 D4 -', 'E4 F#4 E4 C#4 - E4 - .'], words: wordsOf('V'), vel: 86 },
      scratch: rep(4, '*D^:16 *D^ r *D^ r *D^ *D^ r r *D^ r *D^ *D^ r *D^ r | *A^:16 *A^ r *A^ r *A^ *A^ r r *A^ r *A^ *A^ r *A^ r').split(' | ').map((b, i) => b.replaceAll(i & 1 ? '*A' : '*D', `*${['D', 'A/C#', 'Bm', 'F#m', 'G', 'D/F#', 'Em', 'A'][i]}`)),
      keys: { notes: 'r:2 r:8 F#5:8 E5 A4 | . | r:2 r:8 D5:8 F#5 A5 | r:2 r:4 C#5:8 E5 | r:2 r:8 B4:8 D5 F#5 | . | r:2 r:8 D5:8 E5 G5 | r:2 E5:8 D5 C#5 B4', vel: 74 },
      pluck: { notes: twinkle('D4', 'A3', 'B3 b3', 'F#3 b3', 'G3', 'D4', 'E4 b3', 'A3'), vol: 0.7 },
      bass: 'D2 . D2 A2 . D3 A2 E2 | C#2 . C#2 A2 . C#3 A2 E2 | B2 . B2 F#2 . B2 D3 B2 | F#2 . F#2 C#3 . F#2 A2 F#2 | G2 . G2 D3 . G3 D3 G2 | F#2 . F#2 A2 . D3 A2 F#2 | E2 . E2 B2 . E3 D3 B2 | A2 . A2 E3 . A2 B2 C#3',
      kit: { kick: 'x..x..x...x..... | x..x..x...x...x.', snare: '....X..o.o..X... | ....X..o.o..X..o', hat: '7.4.6.4.7.4.6.4.', crash: 'x | . | . | . | . | . | . | .' },
      chip: [gallop, '.', gallop, '.', gallop, '.', '.', '.'], feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // The corner. Excuses.
    V2: { bars: 8, like: 'V', transpose: HOME, play: {
      myew: { notes: ['D4 E4 F#4 - F#4 F#4 E4 D4', 'E4 E4 F#4 - A4 - F#4 .', 'D4 - F#4 - F#4 F#4 A4 -', 'A4 A4 F#4 E4 - E4 . .', 'G4 F#4 E4 D4 E4 F#4 - .', '. A4 B4 A4 - - . .', '. G4 A4 B4 - B4 - .', 'A4 A4 B4 C#5 - A4 - .'], words: wordsOf('V2'), vel: 90 },
      sky: { notes: 'F#5:2. E5:4 | E5:2 C#5:2 | D5:2. C#5:4 | C#5:2 A4:2 | B4:2. D5:4 | D5:2 A4:2 | B4:2 E5:2 | C#5:4 E5 A5 C#6', vol: 0.75 },
      keys: { notes: 'r:2. F#5:8 A5 | r:2. r:8 A5:8 | F#5:8 D5 r:2. | r:2. E5:8 A5 | r:2. r:8 D6:8 | r:2 F#5:8 A5 D6:4 | r:2. r:8 G5:8 | r:2 E5:8 A5 C#6 E6', vel: 76 },
      claps: { clap: '. x . x' },
      kit: { kick: 'x..x..x...x..... | x..x..x...x...x.', snare: rep(7, '....X..o.o..X..o') + ' | ....X..oX.o.XxXX', hat: 'x.7.x.7.x.7.x.7.', crash: 'x | . | . | . | . | . | . | .' },
    } },

    // Two red lights, two notes. The gate closes in six bars.
    P: { bars: 8, transpose: HOME, play: {
      myew: { notes: ['B4 - A4 F#4 - A4 B4 -', 'C#5 - A4 F#4 - - . .', 'D5 - B4 - D5 - B4 -', '.', 'G4 A4 B4 - D5 B4 - .', 'A#4 B4 C#5 - E5 C#5 - .', 'D5 D5 C#5 D5 - E5 F#5 -', 'E5 - D5 - E5{vib} - - -'], words: wordsOf('P') },
      left: { notes: ['. | . | .', 'D5 - B4 - D5 - B4 -', '. | . | .', 'C#5 - B4 - C#5 - - -'], words: '. | . | . | kan kan kan kan | . | . | . | ma e ni' },
      right: { notes: ['. | . | .', 'F#5 - D5 - F#5 - D5 -', '. | . | .', 'E5 - D5 - E5 - - -'], words: '. | . | . | kan kan kan kan | . | . | . | ma e ni' },
      crossing: { notes: '. | . | D6 B5 D6 B5 D6 B5 D6 B5 | D6 B5 D6 B5 D6 B5 D6 B5 | . | . | . | .', vel: 78 },
      keys: held('Bm', 'F#m7', 'G', 'G', 'Em7', 'F#7', 'Gmaj7', 'A7sus4 A7'),
      pluck: { notes: twinkle('B3 b3', 'F#3 b3', 'G3', 'G3', 'E3 b3', 'F#3', 'G3', 'A3 4'), vol: [0.5, 1.1] },
      sky: { notes: 'D5:1 | C#5:1 | B4:1 | -:2 A4:4 G4 | G4:2 B4:2 | A#4:2 C#5:2 | D5:2 F#5:2 | G5:2 E5:4 C#5', vol: [0.7, 1.1] },
      bass: { notes: `B2:1 | F#2:1 | G2:1 | -:2. F#2:4 | ${drive('E2', 'F#2', 'G2')} | A2 A2 A2 A2 A1 A1 A1 A1` },
      air: '. | . | . | . | . | . | . | E7:1',
      kit: { kick: 'x...x...x...x... | % | x...x...x...x... | % | x...x...x...x... | % | x.x.x.x.x.x.x.x. | X...............', snare: '. | . | . | ............x.xx | ....x.......x... | ....x.......x.x. | x.x.x.x.x.x.x.x. | xxxxxxxx xxXXXXXX', crash: 'x | . | . | . | x | . | . | .', hat: 'x.4.x.4.x.4.x.4.' },
      chip: { notes: ['. | .', '. . . . B5 C#6 D6 F#6 . . . . B5 C#6 D6 F#6', '%', '. | .', gallop, '.'] }, feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // Run! Make it! The bell is ringing.
    C: { bars: 8, transpose: HOME, play: {
      ...sung(chorus, under, 'C'),
      keys: push(...chorusChords), crunch: push('G', 'A', 'D', 'B', 'G', 'A', 'B F#', 'E A'), crunch2: push('G', 'A', 'D', 'B', 'G', 'A', 'B F#', 'E A'),
      pluck: twinkle('G3', 'A3', 'D3', 'B3 b3', 'G3', 'A3', 'B3 b3', 'E3 b3'),
      sky: strings1, bass: chorusBass, kit: chorusBeat, claps: { clap: '. x . x' }, ticks: { hat: 'xoxoxoxoxoxoxoxo' },
      gang: { notes: '. | r:2 r:8 A5^ A5^ r | . | r:4 A5^:8 A5^ F#5:4. r:8 | . | . | . | r:2 r:8 A5^ A5^ r', words: '. | go go | . | nya nya nya | . | . | . | go go' },
      chip: [gallop, '.', gallop, '.', gallop, '.', gallop, '.'], feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },
    // Leap! The same hook, and at the end it finds its answer.
    C2: { bars: 8, like: 'C', transpose: HOME, play: {
      ...sung(chorus2, under2, 'C2'),
      keys: push(...chorusChords2), crunch: push('G', 'A', 'D', 'B', 'E', 'A', 'G A', 'A D'), crunch2: push('G', 'A', 'D', 'B', 'E', 'A', 'G A', 'A D'),
      pluck: twinkle('G3', 'A3', 'D3', 'B3 b3', 'E3 b3', 'A3', 'G3', 'A3 4'),
      sky: strings2, bass: chorusBass2, crossing: { notes: `${rep(3, '. | .')} | ${motif('D6', 'major', 'half')}`, vel: 84 },
      kit: { ...chorusBeat, snare: rep(7, '....X.......X...') + ' | ....X..x..X.XXXX', bell: 'x...x...x...x...' },
    } },

    // The synthesiser grabs the tune and bolts, on the true royal road.
    N: { bars: 4, transpose: HOME, play: {
      comet: 'B4:16 D5 F#5 A5 B5:4 A5:8 F#5 r:4 | E5:8 A5 C#6 A5 B5 A5 E5 C#5 | C#5:16 E5 F#5 A5 C#6:4 B5:8 A5 r:4 | F#5:8 B5 D6 B5 C#6 B5 F#5 D5',
      myew: { notes: 'r:2 F#5^:8 F#5^ F#5:4 | E5:2. r:4 | r:2 E5^:8 E5^ E5:4 | D5:4. F#5:4. r:4', words: wordsOf('N') },
      left: { notes: 'r:2 D5^:8 D5^ D5:4 | . | r:2 C#5^:8 C#5^ C#5:4 | .', words: 'go go go | . | go go go | .' }, right: { notes: 'r:2 F#5^:8 F#5^ F#5:4 | . | r:2 E5^:8 E5^ E5:4 | .', words: 'go go go | . | go go go | .' },
      keys: push('Gmaj7', 'A7', 'F#m7', 'Bm7'), crunch: push('G', 'A', 'F#', 'B'), crunch2: push('G', 'A', 'F#', 'B'),
      bass: drive('G1', 'A1', 'F#1', 'B1'), sky: 'D5:1 | E5:1 | A4:1 | B4:2 D5:2',
      kit: { kick: 'x..x..x...x.x...', snare: '....X.......X... | ....X.......X... | ....X.......X... | ....X..xX.x.XXXX', ohat: '..x...x...x...x.', crash: 'X | . | x | .' }, claps: { clap: '. x . x' }, ticks: { hat: 'xoxoxoxoxoxoxoxo' },
      chip: [gallop, '.', gallop, '.'], feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // The clock forgets to tick. A piano, a bell, a confession.
    D: { bars: 8, transpose: HOME, play: {
      myew: { notes: 'r:4 D5:4. C#5:8 r:4 | r:4 A4:8 B4 C#5:4 A4 | A4:4 B4 D5 A4 | . | G4 A4 B4 B4 A4 G4 B4 - | A4:4 F#4:8 A4 C#5:4. r:8 | D5 C#5 B4 - . A4 B4 D5 | D5 D5 E5 E5 F#5 E5{vib} - -', words: wordsOf('D'), vel: 70 },
      bell: 'r:1 | r:1 | A4:4 B4 D5 A4 | A4:4 B4 F#5 r:4 | r:1 | r:1 | r:1 | r:1',
      keys: { notes: held('Gmaj7', 'A/G', 'D/F#', 'Bm7', 'Em7', 'F#m7', 'Gmaj7', 'A9sus4 A'), vel: 62, vol: 1.15 },
      bed: held('Gmaj7', 'A', 'D', 'Bm7', 'Em7', 'F#m7', 'Gmaj7', 'A7sus4 A7'),
      bass: { notes: 'G2:1 | G2:1 | F#2:1 | B2:1 | E2:1 | F#2:1 | G2:1 | A2:2 A2:4 B2', vel: 70 },
      sky: { notes: '. | . | . | . | B4:1 | C#5:1 | D5:1 | E5:1', vol: [0, 0.8] },
      ticks: { hat: '. | . | . | . | x...x...x...x... | % | x.x.x.x.x.x.x.x. | %', vol: 0.6 },
      kit: { kick: '. | . | . | . | x............... | . | x............... | ........x...x...', snare: '. | . | . | . | . | . | . | ........o.o.oxxx' },
      chip: { notes: ['. | . | . | .', '. . . . . . . . A5 B5 D6 . . . . .', '.', '. . . . . . . . A5 B5 F#6 . . . . .', '.'], vel: 74 },
    } },

    // Three, two, one, and every one of them a step higher, until D is out of sight.
    R: { bars: 4, transpose: HOME, play: {
      myew: { notes: 'D5:8 D5:4. r:2 | E5:4. r:8 r:2 | F#5:4. r:8 r:2 | B4 B4 C#5 C#5 D#5 D#5 F#5 -', words: wordsOf('R') },
      left: { notes: 'B4:8 B4:4. r:2 | C#5:4. r:8 r:2 | C#5:4. r:8 r:2 | F#4 F#4 A4 A4 B4 B4 D#5 -', words: wordsOf('R') }, right: { notes: 'D5:8 D5:4. r:2 | E5:4. r:8 r:2 | F#5:4. r:8 r:2 | B4 B4 C#5 C#5 D#5 D#5 F#5 -', words: wordsOf('R') },
      keys: push('G', 'A', 'Bsus4', 'B7'), crunch: push('G', 'A', 'B', 'B'), crunch2: push('G', 'A', 'B', 'B'), bass: drive('G1', 'A1', 'B1', 'B1'),
      sky: 'r:2 G5:8 A5 B5 D6 | r:2 A5:8 B5 C#6 E6 | r:2 B5:8 C#6 E6 F#6 | A5:2 B5:2',
      air: '. | . | . | B6:1',
      kit: { kick: 'x...x...x...x...', snare: '....x.......x... | ....x.......x... | x...x...x...x... | xxxxxxxxXXXXXXXX', crash: 'X | x | x | .', ohat: '..x...x...x...x.' }, claps: { clap: '. x . x | . x . x | x x x x | xxxx xxxx' },
      chip: ['. . . . . . . . G5 A5 B5 D6 B5 D6 G6 .', '. . . . . . . . A5 B5 C#6 E6 C#6 E6 A6 .', '. . . . . . . . B5 C#6 E6 F#6 E6 F#6 B6 .', 'B5 C#6 D#6 F#6 B5 C#6 D#6 F#6 A5 C#6 D#6 F#6 A6 F#6 D#6 C#6'], feet: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // Ten seconds, a whole tone higher, everybody.
    F: { bars: 8, like: 'C', transpose: HOME + 2, play: {
      ...sung(chorus, under, 'F'),
      crossing: { notes: 'A6 F#6 A6 F#6 A6 F#6 A6 F#6 | A6 E6 A6 E6 A6 E6 A6 E6', vel: 66 },
      kit: { ...chorusBeat, bell: 'x...x...x...x...' },
    } },
    F2: { bars: 8, like: 'C2', transpose: HOME + 2, play: {
      ...sung(chorus2, under2, 'F2'),
      comet: { notes: 'D5:2 B4:4 D5 | C#5:2. A5:4 | F#5:2 A5 | D6:2 A5 | B5:1 | C#6:2 E6 | D6:2 C#6 | B5:2 A5', vol: 0.55 },
      gang: { notes: 'r:2 r:8 A5^ A5^ r | . | r:2 r:8 A5^ A5^ r | . | . | . | . | r:2 A5:2', words: 'go go | . | go go | . | . | . | . | nya' },
      kit: { ...chorusBeat, snare: rep(7, '....X.......X..o') + ' | ....X...X.......', bell: 'x...x...x...x...', crash: 'X | . | . | . | x | . | . | ........X.......' },
    } },

    // Safe! ... Wait.
    T: { bars: 4, transpose: HOME, play: {
      myew: { notes: 'G#5:4. F#5:8 r:2 | . | D5:4 r:4 A4 B4 | A4:8 B4 C#5:4 E5{doit}:4. r:8', words: wordsOf('T') },
      left: { notes: 'E5:4. D#5:8 r:2 | . | . | .', words: 'se fu | . | . | .' }, right: { notes: 'G#5:4. F#5:8 r:2 | . | . | .', words: 'se fu | . | . | .' },
      bell: '. | B4:4 C#5 F#5 B4 | . | .',
      keys: { notes: '*Amaj7:4. *Amaj7^:8 *Amaj7:4. *Amaj7^:8 | *B6:4. *B6^:8 *B6:4. *B6^:8 | *Gmaj7:1 | *A7^:4 r:2.' }, crunch: '*A:1 | *B:2. r:4 | . | .', crunch2: '*A:1 | *B:2. r:4 | . | .',
      bass: `${drive('A1')} | B1 B1 B2 B1 B1 . . . | G2:4 r:2. | A2^:4 r:2 r:8 C#2:8`,
      sky: 'C#5:2 E5:2 | D#5:2 F#5:4 r:4 | . | r:2 r:8 A5:8 E5 C#5',
      kit: { kick: 'x..x..x...x..... | x..x..x......... | x............... | x...........x.x.', snare: '....X.......X... | ....X...X....... | . | ..........xxXXXX', crash: 'X | . | . | .', rim: '. | . | ....x...x...x... | .' },
      claps: { clap: '. x . x | . x . . | . | .' },
      chip: [shift(gallop, 2), '.', '.', '. . . . . . . . . . . . A5 C#6 E6 A6'], feet: { kick: 'x.x.......xx.... | x.x............. | . | .', snare: '....x..o.o..x..o | ....x........... | . | ............xxxx' },
    } },
  },
  intro: 'I',
  form: FORM.map(([s]) => s).join(' '),
});
