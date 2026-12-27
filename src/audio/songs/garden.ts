// Backyard Bolt: a calypso with the manners of a bossa nova, in F major, for ukulele, steel pan, marimba and flute.
//
// A hot afternoon, and a very large dog asleep in the middle of it. The tune rocks along in threes against the beat (3+3+2); its notes are
// those of the Zoomies motif. Halfway round, everybody goes past the dog on tiptoe (C): he snores in the trombone and whistles when he
// breathes out, and the cat burglar of the title theme has a cameo. Then somebody treads on a squeaky toy, and it is the motif at full size
// with a samba band behind it (D), up a minor third in mid leap, until the fence is between us and the dog.
import { motif, song } from '../sequencer.ts';

/** Calypso strum: down, down-up, up-down-up. The hand never stops, it only misses the strings on beat three. One or two chords a bar. */
const strum = (bars: string): string => bars.split('|').map((bar) => {
  const [a, b = a] = bar.trim().split(/\s+/);
  return `*${a}@72:4 *${a}@104^:8 *${a}{up}@66:4 *${b}{up}@84^:8 *${b}@100^:8 *${b}{up}@56:8`;
}).join(' | ');

export const chords = 'F6 | Dm7 | Gm7 | C9 | F6 | Am7b5 D7b9 | Gm7 Bbm6';
export const tune = ['C5:4. D5:4. F5:4', 'A5:4. G5:4. F5:4', 'G5:4. F5:4. D5:4', 'C5:2. r:4', 'C5:4. D5:4. F5:4', 'A5:4. C6:4. A5:4', 'Bb5:4. G5:8 F5:4 Db5:4'];
// The same tune leaning forward: every bar line is crossed an eighth early.
export const eager = ['C5:4. D5:4. F5:8 A5', '-:4. G5:4. F5:8 G5', '-:4. F5:4. D5:8 C5', '-:2 r:2', 'C5:4. D5:4. F5:8 A5', '-:4. C6:4. A5:8 Bb5', '-:4. G5:8 F5:4 Db5:4'];
const clave = 'x..x ..x. | ..x. .x..';

export default song({
  id: 'garden', title: 'Calypso for a Sleeping Dog',
  bpm: 132, swing: 0.55, swingOn: 16, key: 'F major', space: 'room', reverb: 1.1, echo: { beats: 0.75, feedback: 0.3, tone: 2800 },
  tracks: {
    trap: { kit: 'funk', vol: 0.7 },
    hands: { kit: 'hands', vol: 0.95 },
    bass: { inst: 'fingerBass', vol: 0.85 },
    uke: { inst: 'ukulele', vol: 0.55, pan: -0.38, range: 'G3 C5' },
    marimba: { inst: 'marimba', vol: 0.6, pan: 0.4, range: 'C4 E5' },
    toes: { inst: 'pizzicato', vol: 0.75, pan: 0.3, range: 'F3 F4', voicing: 'rootless' },
    snaps: { kit: 'brush', vol: 1.1, stem: 'music', pan: -0.25 },
    dog: { inst: 'trombone', vol: 0.75, pan: 0.15 },
    nose: { inst: 'whistle', vol: 0.35, pan: 0.15 },
    toy: { inst: 'ocarina', vol: 0.9, pan: -0.3 },
    flute: { inst: 'flute', vol: 1.1, stem: 'lead', pan: -0.06 },
    pan: { inst: 'steelDrum', vol: 0.95, stem: 'lead', pan: 0.2 },
    burglar: { inst: 'mutedTrumpet', vol: 1.15, stem: 'lead', pan: -0.1 },
    horns: { inst: 'brass', vol: 0.5, stem: 'lead', pan: 0.28, range: 'D4 D5' },
    lips: { inst: 'whistle', vol: 0.7, stem: 'lead', pan: 0.1 },
    chase: { inst: 'xylophone', vol: 1, stem: 'final', pan: 0.35 },
    bloco: { kit: 'funk', vol: 1, stem: 'final', pan: -0.2 },
  },
  sections: {
    // The hook at racing speed, twice, and a deep breath.
    I: { bars: 4, play: {
      pan: [motif('F4', 'major', 'beat'), 'r:4. E5+G5:8 r:8 F5+A5:8 E5+G5^:4', motif('F4', 'major', 'beat'), 'D5+F5^:4 r:2.'],
      flute: ['.', '.', motif('F5', 'major', 'beat'), 'G5{trill}:2. A5:16 Bb5 B5 C6'],
      marimba: ['.', 'r:4. C5+E5:8 r:8 D5+F5:8 C5+E5^:4', '.', '.'],
      uke: [strum('F6 | Gm7 C9 | F6 Dm7'), '*Gm7^:4 r:4 *C9{roll}:2'],
      bass: 'F2:4. C3:4. A2:4 | G2:4. D3:8 C3:4. E2:8 | F2:4. C3:8 D3:4. A2:8 | G2^:4 r:4 C2:2',
      trap: { kick: 'x..xx..x | % | % | x... ..x.', rim: 'x..x..x. | ..x..x.. | x..x..x. | x.......', snare: '. | . | . | .... .... ..oo xxxX' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo | % | % | xoXo xoXo XXXX XXXX', congaS: '..x. .... | % | % | X... ....', congaH: '.... ..xx | % | % | .... ....' },
    } },

    // The tune, with room around it. The marimba nods at the ends of the lines.
    A: { bars: 8, play: {
      flute: [...tune, 'C5:4. D5:8 F5^:4 r:4'],
      marimba: ['.', '.', '.', 'r:2 E5+G5:8 F5+A5 D5+F5 E5+G5', '.', '.', '.', 'r:2 r:8 A5+C6^:8 r:8 G5+Bb5^:8'],
      uke: strum(`${chords} | F6 C9`),
      bass: 'F2:4. C3:4. A2:4 | D2:4. A2:4. F2:8 A2 | G2:4. D3:4. Bb2:4 | C3:4. G2:4. E2:8 G2 | F2:4. C3:4. A2:4 | A2:4. Eb3:8 D3:4. A2:8 | G2:4. D3:8 Bb2:4. Db3:8 | F2:4. C3:8 A2:4 G2:8 E2',
      trap: { kick: 'x..xx..x | x..xx..x | x..xx..x | x..xx.xx', rim: clave },
      hands: { shaker: 'xoXo xoXo xoXo xoXo', congaS: '..x. .... | ..x. .o..', congaH: '.... ..xx | .... ..x. | .... ..xx | .... .xxx', congaL: '.... .... | .... ...x | .... .... | ...x x...' },
      chase: [motif('F5', 'major', 'beat'), motif('D5', 'minor', 'beat'), 'D6 F6 G6 - D6 F6 A6 - G6 F6 D6 - Bb5 - - -', 'C6 E6 G6 - C6 E6 Bb6 - A6 G6 E6 - C6 - - -', motif('F5', 'major', 'beat'), 'C6 Eb6 G6 - C6 Eb6 A6 - F#6 Eb6 C6 - A5 - - -', 'Bb5 D6 G6 - D6 G6 Bb6 - G6 F6 Db6 - Bb5 - - -', 'C6 D6 F6 - C6 D6 A6 - G6 D6 C6 - G5 - - -'],
      bloco: { cow: 'x.x. xx.x .x.x x.x.', snare: 'xoox ooxo oxoo xoxo' },
    } },

    // Again, leaning into the bends, with the steel pan a sixth below.
    A2: { bars: 8, like: 'A', play: {
      flute: [...eager, 'C5:4. D5:8 F5^:4 r:4'],
      pan: ['A4:4. F4:4. A4:8 C5', '-:4. D5:4. A4:8 Bb4', '-:4. D5:4. Bb4:8 E4', '-:2 E5+G5:8 F5+A5 D5+F5 E5+G5', 'A4:4. F4:4. A4:8 C5', '-:4. Eb5:8 D5:4 F#5:8 D5', '-:4. Bb4:8 Bb4:4 G4:4', 'A4:4. F4:8 A4^:4 F4+A4^:8 A4+C5'],
      marimba: { notes: ['F4^ A4^ C5 r D5^ r C5^ A4 r F4 A4^ r C5^ r A4 r', 'D4^ F4^ A4 r C5^ r A4^ F4 r D4 F4^ r A4^ r F4 r', 'D4^ G4^ Bb4 r D5^ r Bb4^ G4 r F4 G4^ r Bb4^ r G4 r', 'E4^ G4^ Bb4 r C5^ r Bb4^ G4 r E4 G4^ r Bb4^ r D5 r', 'F4^ A4^ C5 r D5^ r C5^ A4 r F4 A4^ r C5^ r A4 r', 'Eb4^ G4^ C5 r Eb5^ r C5^ A4 r F#4 A4^ r C5^ r Eb5 r', 'D4^ G4^ Bb4 r D5^ r Bb4^ G4 r Db4 F4^ r G4^ r Bb4 r', 'F4^ A4^ C5 r D5^ r C5^ A4 r Eb4 G4^ r A4^ r C5 r'], vol: 0.8 },
      uke: strum(`${chords} | F6 F9`),
      bass: 'F2:4. C3:4. A2:8 F2 | D2:4. A2:4. F2:8 D2 | G2:4. D3:4. F3:8 D3 | C3:4. G2:4. Bb2:8 E2 | F2:4. C3:4. A2:8 F2 | A2:4. Eb3:8 D3:4 F#2:8 A2 | G2:4. D3:8 Bb2:4 Db3:8 Bb2 | F2:4. C3:8 A2:4 F2:8 A2',
      trap: { kick: 'x..xx..x', rim: clave, hat: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . x . x x', snare: '. | . | . | . | . | . | . | .... .... ..ox x.X.' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo', congaS: '..x. ..o.', congaH: '.... ...x | .... ..xx', congaL: '...x x... | .... ....', tamb: '. . x . . . x .' },
    } },

    // Steel pan and flute throw a ball to and fro over the washing line. It sinks by semitones at the end: d, d flat, c.
    B: { bars: 8, play: {
      pan: ['Bb4+D5:8 Bb4+D5 Bb4+D5 D5+F5:4 F5+A5:4.', 'E5+G5:8 E5+G5 E5+G5 C5+E5:4 Bb4+C5:4.', '.', 'r:2 r:8 D5+F5:8 r:8 F5+A5^:8', 'Bb5:8 Bb5 Bb5 G5:4 D5:4.', 'Bb5:8 Bb5 Bb5 G5:4 Db5:4.', 'A5:8 A5 A5 F5:4 C5:4.', 'E5:4. G5:8 E5^:4 r:4'],
      flute: ['.', '.', 'C6:8 C6 C6 A5:4 G5:4.', 'F5:8 F5 F5 A5:4 D6{vib}:4.', 'D6:8 D6 D6 Bb5:4 G5:4.', 'Db6:8 Db6 Db6 Bb5:4 G5:4.', 'C6:8 C6 C6 A5:4 F5:4.', 'G5:4. Bb5:8 G5^:4 r:4'],
      marimba: { notes: ['r *Bb6^ r *Bb6^ r *Bb6^ *Bb6^ r', 'r *C9^ r *C9^ r *C9^ *C9^ r', 'r *Am7^ r *Am7^ r *Am7^ *Am7^ r', 'r *Dm7^ r *Dm7^ r *Dm7^ *Dm7^ r', 'r *Gm7^ r *Gm7^ r *Gm7^ *Gm7^ r', 'r *Bbm6^ r *Bbm6^ r *Bbm6^ *Bbm6^ r', 'r *F6^ r *F6^ r *F6^ *F6^ r', '*C7:4. *C7:8 *C#dim7^:4 r:4'], vol: 0.9 },
      uke: [strum('Bb6 | C9 | Am7 | Dm7 | Gm7 | Bbm6 | F6'), '*C7:4. *C7:8 *C#dim7^:4 r:4'],
      bass: 'Bb2:4. F2:8 Bb2:4 D3 | Bb2:4. C3:8 Bb2:4 G2 | A2:4. E2:8 A2:4 C3 | D3:4. A2:8 F2:4 A2 | G2:4. D3:8 Bb2:4 A2 | Bb2:4. Db3:8 Bb2:4 G2 | C3:4. A2:8 F2:4 A2 | C3:4. C3:8 C#3^:4 r:4',
      trap: { kick: 'x..xx..x | % | % | % | % | % | % | x..x x...', snare: '..x...x. | ..x...x. | ..x...x. | ..x...xx | ..x...x. | ..x...x. | ..x...x. | .... ....', hat: 'x.xx x.xx x.xx x.xx | % | % | % | % | % | % | x..... x. x... ....' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo | % | % | % | % | % | % | xoXo xoXo x... ....', congaH: '.... ..xx | ...x ..x. | % | .... .xxx | .... ..xx | ...x ..x. | % | .... ....', congaL: 'x... x... | % | % | % | % | % | % | x..x x...', tamb: '. | . | . | . | ..x...x. | % | % | .' },
      chase: ['D6 F6 A6 - D6 F6 Bb6 - A6 F6 D6 - F6 - - -', 'E6 G6 Bb6 - E6 G6 C7 - Bb6 G6 E6 - C6 - - -', 'C6 E6 G6 - C6 E6 A6 - G6 E6 C6 - A5 - - -', motif('D5', 'minor', 'beat'), 'Bb5 D6 G6 - Bb5 D6 A6 - G6 F6 D6 - G5 - - -', 'Bb5 Db6 G6 - Bb5 Db6 G6 - F6 Db6 Bb5 - G5 - - -', motif('F5', 'major', 'beat'), 'E6:4. G6:8 E6^:4 r:4'],
      bloco: { cow: 'x.x. xx.x .x.x x.x. | % | % | % | % | % | % | x..... x. x... ....', snare: 'xoox ooxo oxoo xoxo | % | % | % | % | % | % | x..... x. x... ....' },
    } },

    // Shh.
    C: { bars: 8, play: {
      burglar: ['A4^ . C5^ .', 'D5:4. Db5:8 C5:4 A4:4', 'A4^ . C5^ .', 'F5{scoop}:4. E5:8 Eb5:4 D5:4', 'E5^ . D5^ .', 'C5:4. B4:8 Bb4:4 G4:4', 'G4:4. Bb4:8 A4{vib}:4. r:8', '.'],
      toes: ['. *Dm6^ . *Dm6^', '. *Dm6^ . *Dm6^', '. *Dm6^ . *Dm6^', '. *Bb9^ . *Bb9^', '. *Gm6^ . *Gm6^', '. *C9^ . *C9^', '*Em7b5^ *Em7b5^ *A7b9^ *A7b9^', '.'],
      snaps: { snap: '. x . x | . x . x | . x . x | . x . x | . x . x | . x . x | . x . x | .' },
      bass: 'D3^ . A2^ . | D2 F2 A2 B2 | D3^ . A2^ . | Bb2 F2 Ab2 Bb2 | G2^ . D3^ . | C3 G2 E2 C3 | E2 Bb2 A2 C#3 | D3^ . . .',
      dog: { notes: ['r:4 F2{shake}:2.', '.', 'r:4 F2{shake}:2.', '.', 'r:4 G2{shake}:2.', '.', 'r:4 G2{shake}:4. r:4.', 'r:2 G2{fall}!:8 r:8 G2{fall}!!:8 r:8'], vol: 0.9 },
      nose: ['.', 'r:4 A6{fall}:2 r:4', '.', 'r:4 Bb6{fall}:2 r:4', '.', 'r:4 C7{fall}:2 r:4', '.', '.'],
      toy: ['.', '.', '.', '.', '.', '.', '.', 'r:4 A5:16 >E6^:16 r:8 r:2'],
      trap: { kick: 'x . o . | x . o . | x . o . | x . o . | x . o . | x . o . | x x x x | x . X X', snare: '. | . | . | . | . | . | . | .... .... X...X.xx' },
      hands: { shaker: 'x.oo x.oo x.oo x.oo | % | % | % | x.oo x.oo x.oo x.oo | % | oooo oooo xxxx XXXX | .', congaL: '. | .... ..oo | . | .... ..oo | . | .... ..oo | ..o.o.oo | .', rim: 'x..x ..x. | ..x. .x.. | x..x ..x. | ..x. .x.. | x..x ..x. | ..x. .x.. | x..x ..x. | .' },
      bloco: { cow: 'o.o. oo.o .o.o o.o. | % | % | % | % | % | % | .', hat: 'oooo oooo oooo oooo | % | % | % | % | % | xxxx xxxx XXXX XXXX | .' },
    } },

    // Run! The motif at full size. The dog clears the flower bed in the fifth bar, but so do we.
    D: { bars: 8, play: {
      flute: ['D6:4 E6:8 G6:4. r:4', 'D6:4 E6:8 B6:4. r:4', 'A6:4 G6:8 E6:4. r:4', 'D6:2. r:4', 'F6:4 G6:8 Bb6:4. r:4', 'F6:4 G6:8 D6:4. r:4', 'C6:4 D6:8 Eb6:4. r:4', 'F6:2 E6:4 D6:4'],
      pan: ['D5:4 E5:8 G5!:2 r:8', 'D5:4 E5:8 B5!:2 r:8', 'A5:4 G5:8 E5!:2 r:8', 'D5{roll}:2. r:4', 'F5:4 G5:8 Bb5!:2 r:8', 'F5:4 G5:8 D6!:2 r:8', 'C6:4 Bb5:8 G5!:2 r:8', 'F5{roll}:2 E5:4 D5:4'],
      horns: ['r:2 r:8 *G6^:8 r:8 *G6^:8', 'r:2 r:8 *Em7^:8 r:8 *Em7^:8', 'r:2 r:8 *Am7^:8 r:8 *Am7^:8', 'r:4 *D9^:8 *D9^:4 *F9^:4 *Bb6!:8', '-:8 r:4. r:8 *Bb6^:8 r:8 *Bb6^:8', 'r:2 r:8 *Gm7^:8 r:8 *Gm7^:8', 'r:2 r:8 *Cm7^:8 r:8 *Cm7^:8', '*C9sus4:2 *C9:2'],
      marimba: ['G4 B4 D5 E5 D5 B4 G4 B4 D5 E5 D5 B4 G4 B4 D5 B4', 'G4 B4 D5 E5 D5 B4 G4 B4 D5 E5 D5 B4 G4 B4 E5 D5', 'G4 A4 C5 E5 C5 A4 G4 A4 C5 E5 C5 A4 G4 A4 C5 A4', 'F#4 A4 C5 D5 C5 A4 F#4 A4 C5 D5 C5 A4 Eb4 G4 Bb4 D5', 'F4 G4 Bb4 D5 Bb4 G4 F4 G4 Bb4 D5 Bb4 G4 F4 G4 Bb4 G4', 'F4 G4 Bb4 D5 Bb4 G4 F4 G4 Bb4 D5 Bb4 G4 F4 G4 D5 Bb4', 'G4 Bb4 C5 Eb5 C5 Bb4 G4 Bb4 C5 Eb5 C5 Bb4 G4 Bb4 C5 Bb4', 'F4 G4 Bb4 D5 Bb4 G4 F4 G4 E4 G4 Bb4 C5 Bb4 G4 E4 G4'],
      uke: [strum('G6 | Em7 | Am7'), '*D9@72:4 *D9@104^:8 *D9{up}@66^:8 r:8 *F9{up}@84^:8 *F9@100^:8 *Bb6{up}@84:8', strum('Bb6 | Gm7 | Cm7'), '*C9sus4@72:4 *C9sus4@104^:8 *C9sus4{up}@66^:8 *C9@84:4 *C9@100^:8 *C9{up}@56:8'],
      bass: 'G2:4. D3:8 G2:4. D3:8 | E2:4. B2:8 E3:4. B2:8 | A2:4. E3:8 A2:4. E2:8 | D3:4. A2:8 F2:4 A2:8 F2 | Bb2:4. F2:8 Bb2:4. D3:8 | G2:4. D3:8 G2:4. F2:8 | C3:4. G2:8 C3:4. Bb2:8 | C3:4 G2:4 C3:4 E2:4',
      trap: { kick: 'x..xx..x x..xx..x', snare: 'x.xx .xx. x.xx .x.x | xoxx .xx. x.xx .x.x | x.xx .xx. x.xx .x.x | xoxx .xx. x.xx XxXx', hat: '..x. ..x. ..x. ..x.', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo', tomL: '. X . x', tamb: '..x...x.', congaH: 'x.xx .x.x .x.. x.x. | % | % | x.xx .x.x xxxx xxxx' },
      chase: [motif('G5', 'major', 'beat'), 'B5 D6 G6 - B5 E6 B6 - A6 G6 E6 - D6 - - -', 'C6 E6 G6 - C6 E6 A6 - G6 E6 C6 - A5 - - -', 'C6 D6 F#6 - A5 D6 A6 - G6 Eb6 C6 - D6 - - -', motif('Bb5', 'major', 'beat').replace(/D7/g, 'D6'), 'D6 F6 G6 - D6 F6 Bb6 - G6 F6 D6 - Bb5 - - -', 'Eb6 G6 Bb6 - G6 Bb6 C7 - Bb6 G6 Eb6 - C6 - - -', 'D6 F6 G6 - D6 F6 Bb6 - G6 E6 C6 - Bb5 - - -'],
      bloco: { cow: 'x.x. xx.x .x.x x.x.', rim: 'x.x. xx.x .x.x xx..', snare: 'xoox ooxo oxoo xoxo' },
    } },

    // Over the fence. The tune again, from everybody.
    A3: { bars: 8, like: 'A2', play: {
      flute: [...eager, 'C5:4. D5:8 F5^:4 r:4'],
      lips: { notes: [...eager, 'C5:4. D5:8 F5^:4 r:4'], oct: 1 },
      horns: ['.', 'r:2. r:8 *Dm7^:8', '.', 'r:4 *C9^:8 *C9^:4 *C9^:4 *C9^:8', '.', 'r:2. r:8 *D7b9^:8', '.', 'r:2 *F6^:8 *F6^:8 r:4'],
      trap: { kick: 'x..xx..x x..xx..x', snare: 'x.xx .xx. x.xx .x.x | xoxx .xx. x.xx .x.x | x.xx .xx. x.xx .x.x | xoxx .xx. x.xx XxXx', hat: '..x. ..x. ..x. ..x.', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo', tomL: '. X . x', tamb: '..x...x.', congaH: 'x.xx .x.x .x.. x.x. | % | % | x.xx .x.x xxxx xxxx' },
      uke: strum(`${chords} | F6 F6`),
      bass: 'F2:4. C3:4. A2:8 F2 | D2:4. A2:4. F2:8 D2 | G2:4. D3:4. F3:8 D3 | C3:4. G2:4. Bb2:8 E2 | F2:4. C3:4. A2:8 F2 | A2:4. Eb3:8 D3:4 F#2:8 A2 | G2:4. D3:8 Bb2:4 Db3:8 Bb2 | F2:4. C3:8 F2^:4 C2:4',
    } },

    // He has lain down again.
    T: { bars: 4, play: {
      flute: ['r:4 A5:8 C6 D6:4. C6:8', '-:4 A5:8 G5 F5:4. D5:8', '-:4 F5:8 G5 Bb5:4. A5:8', 'G5:2 r:2'],
      marimba: ['r *F6^ r *F6^ r *F6^ *F6^ r', 'r *Dm7^ r *Dm7^ r *Dm7^ *Dm7^ r', 'r *Gm7^ r *Gm7^ r *Gm7^ *Gm7^ r', 'r:2 E5+G5:8 F5+A5 D5+F5 E5+G5'],
      uke: strum('F6 | Dm7 | Gm7 | C9'),
      dog: { notes: ['.', 'r:4 F2{shake}:2.', '.', '.'], vol: 0.8 }, nose: ['.', '.', 'r:4 G6{fall}:2 r:4', '.'],
      bass: 'F2:4. C3:4. A2:4 | D2:4. A2:4. F2:4 | G2:4. D3:4. Bb2:4 | C3:4. G2:4. E2:8 G2',
      trap: { kick: 'x..xx..x', rim: clave, snare: '. | . | . | .... .... ..oo x.X.' },
      hands: { shaker: 'xoXo xoXo xoXo xoXo', congaS: '..x. ....', congaH: '.... ..xx' },
      chase: [motif('F5', 'major', 'beat'), motif('D5', 'minor', 'beat'), 'D6 F6 G6 - D6 F6 A6 - G6 F6 D6 - Bb5 - - -', 'C6 E6 G6 - C6 E6 Bb6 - A6 G6 E6 - C6 - - -'],
      bloco: { cow: 'x.x. xx.x .x.x x.x.' },
    } },
  },
  intro: 'I',
  form: 'A A2 B C D A3 T',
});
