// Cardboard Kingdom: a hero's march for kazoo, rubber band and shoe boxes, in B flat.
//
// The band is what lies around in a child's room. Then imagination switches on (B) and the same kingdom is a real video game for eight
// bars, in D flat, until somebody is called for dinner. In the middle there is a stop-motion film (C) and a dragon (D): tuba and
// trombone growl the Zoomies motif in minor. The knights win in C major, one step higher than they started, as heroes should.
import { motif, shift, song } from '../sequencer.ts';

// The hook marches up the chord, trips, does it again from one step lower, and then remembers the motif.
export const hook = [
  'Bb4:4. Bb4:8 D5:4 F5:4', 'G5{scoop}:4. F5:8 D5:2', 'Ab4:4. Ab4:8 C5:4 Eb5:4', 'F5{scoop}:4. Eb5:8 C5:2',
  motif('Bb4', 'major', 'half'), 'Eb5:4. D5:8 C5:4 A4:4', 'Bb4:4 r:2.',
];
export const hook2 = [...hook.slice(0, 5), 'Db5:4. Bb4:8 C5:4 Eb5:4', '>F5{shake}:2 r:2'];

const dash = [motif('Bb5', 'major', 'beat'), '.', motif('Ab5', 'major', 'beat'), '.', motif('Bb5', 'major', 'beat'), '.', '.', motif('Bb5', 'major', 'beat')];

export const chop = (bars: string): string => bars.split('|').map((b) => { const [x, y = x] = b.trim().split(' '); return `. *${x}^ . *${x}^ . *${y}^ . *${y}{up}^`; }).join(' | ');
export const kazoo = { drive: 0.42, hp: 260, body: [[900, 2.6, 1], [2600, 5, 1.5]] as [number, number, number][], vibrato: [5.6, 24] as [number, number] };

export default song({
  id: 'cardboard', title: 'This Side Up',
  bpm: 150, swing: 0.54, key: 'Bb major', space: 'room', reverb: 0.9, echo: { beats: 0.75, feedback: 0.35, tone: 2600 },
  tracks: {
    boxes: { kit: 'toy', vol: 0.81 },
    pencils: { kit: 'toy', vol: 0.8, pan: 0.2 },
    console: { kit: 'chip', vol: 0.85 },
    band: { inst: 'fmBass', vol: 0.98 }, // the rubber one
    tuba: { inst: 'tuba', vol: 0.8 },
    uke: { inst: 'ukulele', vol: 0.58, pan: -0.4, voicing: 'close', range: 'F4 F5' },
    pizz: { inst: 'pizzicato', vol: 0.55, pan: 0.35, voicing: 'close', range: 'D4 D5' },
    arp: { inst: 'chipThin', vol: 0.26, pan: 0.45, echo: 0.3, range: 'F4 F5', arp: { rate: 16, mode: 'up', octaves: 2 } },
    bells: { inst: 'glockenspiel', vol: 0.34, pan: 0.3 },
    kazoo: { inst: 'oboe', vol: 0.46, stem: 'lead', fx: kazoo, human: 1.5, pan: -0.05 },
    kazoo2: { inst: 'oboe', vol: 0.29, stem: 'lead', fx: kazoo, human: 1.9, pan: -0.45 },
    kazoo3: { inst: 'oboe', vol: 0.29, stem: 'lead', fx: kazoo, human: 1.9, pan: 0.45 },
    recorder: { inst: 'recorder', vol: 0.55, stem: 'lead', pan: 0.25 },
    hero: { inst: 'chipPulse', vol: 1.1, stem: 'lead', echo: 0.25 },
    squire: { inst: 'chipSquare', vol: 0.4, stem: 'lead', pan: -0.35 },
    toy: { inst: 'toyPiano', vol: 0.95, stem: 'lead', pan: 0.1 },
    dragon: { inst: 'trombone', vol: 1.22, stem: 'lead', pan: 0.1 },
    // last lap: the console has gone into overdrive
    turbo: { inst: 'chipPulse', vol: 0.4, stem: 'final', pan: 0.3 },
    blast: { kit: 'chip', vol: 0.8, stem: 'final' },
  },
  sections: {
    // His Majesty, by the grace of the recycling bin.
    I: { bars: 4, play: {
      kazoo: 'F5:4 F5:8t F5 F5 Bb5:4. F5:8 | G5{shake}:2 r:4 F5:8 F5 | Ab5:4. G5:8 F5:4 Eb5:4 | F5{shake}:2 r:2',
      kazoo2: 'D5:4 D5:8t D5 D5 D5:4. D5:8 | Eb5{shake}:2 r:4 D5:8 D5 | C5:4. Bb4:8 Ab4:4 C5:4 | C5{shake}:2 r:2',
      kazoo3: 'Bb4:4 Bb4:8t Bb4 Bb4 F4:4. Bb4:8 | Bb4{shake}:2 r:4 Bb4:8 Bb4 | Eb4:4. Eb4:8 C4:4 Ab4:4 | A4{shake}:2 r:2',
      tuba: 'Bb1:4 r:4 Bb1:4 r:4 | Eb2:4 r:4 Eb2:4 r:4 | Ab1:4 r:4 Ab1:4 r:4 | F2:4 C2 F1:4 r:4',
      band: 'r:1 | r:1 | r:1 | r:2 r:8 F2{scoop} G2 A2',
      boxes: { snare: 'x...o.oox...x... | x.x.....oooooooo | x...o.oox...x... | x.x.....x.xxx.xx', kick: 'x.......x....... | x............... | x.......x....... | x.........x...x.', tomL: '. | . | . | ............x.x.' },
      pencils: { woodH: '. | . | . | ........xoxoxoxo' },
    } },

    A: { bars: 8, play: {
      kazoo: hook,
      uke: chop('Bb | Gm | Ab | F7 | Eb Bb | Cm7 F | Cm7 F7 | Bb'),
      band: 'Bb1{scoop} - F2 Bb2^ . F2 Bb2^ D2 | G1{scoop} - D2 G2^ . D2 G2^ A1 | Ab1{scoop} - Eb2 Ab2^ . Eb2 Ab2^ G1 | F1{scoop} - C2 F2^ . C2 A1 F1 | Eb2 - Bb2^ . D2 - Bb2^ . | C2 - G2^ . F2 - C2^ . | C2 - G2^ Eb2 F2 - A2^ C3^ | Bb2^ . . Bb1 . Bb1 D2 F2',
      boxes: {
        kick: 'x.....x.x....... | x.....x.x...x...', snare: '....x..o....x..o | ....x..o....x... | ....x..o....x..o | ....x..o....x.oo | ....x..o....x..o | ....x..o....x... | ....x..o....x..o | x...............',
        tomH: '. | . | . | . | . | . | . | ....x.x.........', tomM: '. | . | . | . | . | . | . | ........x.x.....', tomL: '. | . | . | . | . | . | . | ............x..x',
      },
      pencils: { woodH: 'x.oox.oox.oox.oo', shaker: '..x...x...x...x.' },
      turbo: dash, blast: { hat: 'xoxoxoxoxoxoxoxo', kick: 'x...x...x...x...' },
    } },

    // Again, with everybody who owns a recorder.
    A2: { bars: 8, play: {
      kazoo: hook2,
      recorder: ['r:2 r:8 D6 F6 D6', 'Bb5:4 r:4 r:8 G5 Bb5 D6', 'C6:4 r:4 r:8 C6 Eb6 C6', 'A5:4 r:4 r:8 F5 A5 C6', 'D6:4. Bb5:8 F5:4 Bb5:4', 'Eb6:4. D6:8 C6:4 A5:4', 'Bb5:4 Db6 Eb6 G5{trill}', 'F5:8 D6 F6 D6 Bb5:4 r:4'],
      bells: 'Bb5 . D6 F6 . . . . | . . . . G6 . D6 . | Ab5 . C6 Eb6 . . . . | . . . . F6 . C6 . | . . . . F6 G6 D7 - | C7 Bb6 G6 - F6 - . . | . . . . . . . . | F6 . D6 . Bb5 . . .',
      uke: chop('Bb | Gm | Ab | F7 | Eb Bb | Cm7 F | Gb Ab | Bb'),
      arp: { notes: '*Bb | *Gm | *Ab | *F7 | *Eb:2 *Bb:2 | *Cm7:2 *F:2 | *Gb:2 *Ab:2 | *Bb', vol: [0.5, 1.2] },
      band: 'Bb1{scoop} - F2 Bb2^ . F2 Bb2^ D2 | G1{scoop} - D2 G2^ . D2 G2^ A1 | Ab1{scoop} - Eb2 Ab2^ . Eb2 Ab2^ G1 | F1{scoop} - C2 F2^ . C2 A1 F1 | Eb2 - Bb2^ . D2 - Bb2^ . | C2 - G2^ . F2 - C2^ . | Gb1{scoop} - Db2 Gb2^ Ab1{scoop} - Eb2 Ab2^ | Bb1 . Bb2^ . Bb1 F1 Ab1 C2',
      tuba: 'Bb1^:4 r:4 F2^:4 r:4 | G1^:4 r:4 D2^:4 r:4 | Ab1^:4 r:4 Eb2^:4 r:4 | F1^:4 r:4 C2^:4 r:4 | Eb2^:4 r:4 D2^:4 r:4 | C2^:4 r:4 F2^:4 r:4 | Gb1:2 Ab1:2 | Bb1^:4 r:2.',
      boxes: {
        kick: 'x..x..x.x..x.... | x..x..x.x...x...', snare: '....x..o....x..o | ....x..o.o..x... | ....x..o....x..o | ....x..o.o..x.oo | ....x..o....x..o | ....x..o.o..x... | ....x...x...x.xx | x..x..x.........',
        tomL: '. | . | . | . | . | . | . | ........x.x.xxxx', bell: '. | . | . | . | . | . | . | x...............',
      },
      pencils: { woodH: 'x.oox.oox.oox.oo', shaker: '..x...x...x...x.', tamb: '....x.......x...' },
      turbo: dash, blast: { hat: 'xoxoxoxoxoxoxoxo', kick: 'x...x...x...x...' },
    } },

    // It is not a box.
    B: { bars: 8, play: {
      hero: [
        'Ab4:4. Db5:8 F5:2', 'Eb5:4. F5:8 Eb5:8 C5 Ab4 C5', 'Db5:4. F5:8 Bb5:2', 'Bb5:16 Ab5 Gb5 F5 Gb5:4 Db5:16 Gb5 Bb5 Db6 Bb5:4',
        'Ab5:4. F5:8 Db5:4 F5:8 Ab5', 'Bb5:4. Ab5:8 Gb5:4 Bb5:8 Db6', 'Eb6{vib}:4. Db6:8 Bb5:16 Db6 Bb5 Gb5 Eb5 Gb5 Bb5 Db6', 'C6:4 A5:8 F5 Eb6:16 C6 A5 F5 C6 A5 F5 Eb5',
      ],
      squire: 'F4:2 Ab4 | Ab4:2 Eb4 | F4:2 Db5 | Bb4:2 Gb4 | F4:2 Ab4 | Db5:2 Bb4 | Gb4:2 Bb4 | A4:2 C5',
      arp: { notes: '*Db | *Ab/C | *Bbm7 | *Gb | *Db | *Gb | *Ebm7 | *F7', vol: 1.9 },
      band: { notes: 'Db2 Db3 Db2 Db3 Db2 Db3 Ab2 Db3 | C2 C3 C2 C3 Eb2 Eb3 C2 C3 | Bb1 Bb2 Bb1 Bb2 F2 Bb2 Ab2 Bb2 | Gb1 Gb2 Gb1 Gb2 Bb1 Bb2 Db2 Db3 | F2 F3 F2 F3 Db2 Db3 F2 F3 | Gb2 Gb3 Gb2 Gb3 Db2 Db3 Gb2 Gb3 | Eb2 Eb3 Eb2 Eb3 Bb2 Eb3 Gb2 Eb3 | F2 F3 F2 F3 A2 A3 C3 Eb3', gate: 0.7 },
      bells: { notes: '. . . . . . Ab5 Db6 | . . . . . . . . | . . . . . . Bb5 F6 | . . . . . . . . | . | . | . | F6 . Eb6 . C6 . A5 .', vol: 0.8 },
      console: {
        kick: 'x.....x.x...x...', snare: '....X.......X... | ....X.......X..o | ....X.......X... | ....X..x....X.xx | ....X.......X... | ....X.......X..o | ....X.......X... | ....X.x.x.x.xxxx', hat: 'x.x.x.x.x.x.x.x.', ohat: '..o...o...o...o.', crash: 'x | . | . | . | . | . | . | .',
      },
      pencils: { shaker: 'x.oox.oox.oox.oo' },
      turbo: { notes: '*Db | *Ab | *Bbm7 | *Gb | *Db | *Gb | *Ebm7 | *F7'.replace(/\*(\S+)/g, '*$1:4 =:4 =:4 =:4'), vol: 0.7 }, blast: { hat: 'xoxoxoxoxoxoxoxo', tomH: '..x..x..x..x..x.' },
    } },

    // Twelve pictures per second. Nobody breathe.
    C: { bars: 8, play: {
      toy: ['F5:4 G5 Bb5:2', 'F5:4 G5 D6:2', 'C6:4 Bb5 G5:2', 'F5:2. r:4', 'F5:4 G5 Bb5:2', 'F5:4 G5 D6:2', 'C6:4 Bb5 G5:2', 'F5:2. r:4'],
      bells: { notes: '. | . | . | . | F6 . G6 . Bb6 . . . | F6 . G6 . D7 . . . | C7 . Bb6 . G6 . . . | F6 . . . . . . .', vol: 0.8 },
      pizz: '*Ebmaj7^ . . *Ebmaj7^ . . . . | *Bb/D^ . . *Bb/D^ . . . . | *Cm7^ . . *Cm7^ . . . . | *Dbmaj7^ . . *Dbmaj7^ . *Dbmaj7^ . . | *Db6^ . . *Db6^ . . *Db6^ . | *G7^ . . *G7^ . . *G7^ . | *C9^ . . *C9^ . . *C9^ . | *D7^ . *D7^ . *D7^ *D7^ *D7^ *D7^',
      band: 'Eb2^ . . Bb2^ . . . . | D2^ . . Bb2^ . . . . | C2^ . . G2^ . . . . | Db2^ . . Ab2^ . Db3^ . . | Db2^ . . Ab2^ . . F2^ . | G1^ . . D2^ . . G2^ . | C2^ . . G2^ . . E2^ . | D2^ . D2^ . D2^ D2^ D2^ D2^',
      pencils: { claves: 'x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x.x.x.x.', guiro: '. | . | . | ........r.......' },
      boxes: { kick: 'x.....x......... | x.....x......... | x.....x......... | x.....x...x..... | x.....x.....x... | x.....x.....x... | x.....x.....x... | x...x...x.x.x.x.', snare: '. | . | . | . | ..............oo | ..............oo | ........o.o.o.oo | ooooooooxxxxxxxx' },
      kazoo: { notes: '. | . | . | r:2 r:8 C5^:8 F5^:4 | . | . | . | r:4 F#5{trill1}:2.', vel: 70 },
      turbo: { notes: '. | . | . | . | *Db:2 =:2 | *G7:2 =:2 | *C9:2 =:2 | *D7:2 =:2', vol: 0.5 }, blast: { hat: 'x...x...x...x...' },
    } },

    // The dragon. The dragon is a cat, obviously.
    D: { bars: 8, play: {
      dragon: [motif('G2', 'minor', 'half').replace(/D3 - - -$/, 'D3{fall} - - -'), '.', '.', motif('C3', 'minor', 'half').replace(/G3 - - -$/, 'G3{fall} - - -'), 'Ab3!:4. Ab3:8 Ab3:4 Eb4:4', 'G3!:4. G3:8 B3:4 D4:4'],
      tuba: [motif('G1', 'minor', 'half'), 'D2!^:4 r:4 D2!^:4 r:4', 'D2!^:4 D2^ F#2^ A2^', motif('C2', 'minor', 'half'), 'Ab1!:4. Ab1:8 Ab1:4 Eb2:4', 'G1!:4. G1:8 B1:4 D2:4'],
      kazoo: ['.', '.', 'r:8 D5 Eb5 F#5 G5{shake}:4 F#5:8 Eb5', 'D5:8 Eb5 F#5 A5 C6{shake}:2', '.', '.', 'C5:8t Eb5 Ab5 C5 Eb5 Ab5 C5:8t Eb5 Ab5 C6:4', 'D5:8t F5 B5 D5 F5 B5 D5:8t G5 B5 D6{fall}:4'],
      recorder: ['.', '.', 'D6{trill1}:2 r:2', 'A5{trill1}:2 r:2', '.', '.', '.', '.'],
      pizz: '*Gm^ . . . *Gm^ . . . | *Gm^ . . . *Gm^ . . . | . *D7b9^ . *D7b9^ . *D7b9^ . *D7b9^ | . *D7b9^ . *D7b9^ . *D7b9^ . *D7b9^ | *Cm^ . . . *Cm^ . . . | *Cm^ . . . *Cm^ . . . | *Ab^ . . *Ab^ *Ab^ . *Ab^ . | *G7^ . . *G7^ *G7^ . *G7^ .',
      band: { notes: 'G2 G2 G3^ G2 G2 G2 G3^ G2 | G2 G2 G3^ G2 G2 F2 F#2 G2 | D2 D2 D3^ D2 D2 D2 D3^ D2 | D2 D2 D3^ D2 D3 C3 A2 F#2 | C2 C2 C3^ C2 C2 C2 C3^ C2 | C2 C2 C3^ C2 C2 Bb1 B1 C2 | Ab1 Ab1 Ab2^ Ab1 Ab1 Ab1 Eb2 Ab2^ | G1 G1 G2^ G1 B1 G1 D2 G2^', vol: 0.8 },
      boxes: {
        tomL: 'x...x.x.x...x.x. | x...x.x.x...x... | x.....x...x..... | x.....x...x..... | x...x.x.x...x.x. | x...x.x.x...x... | x.....x.x...x... | x.....x.x...x...', kick: 'x.......x.......', tomH: '. | ..............xx | ..x...x...x...x. | ..x...x...x..xxx | . | ..............xx | . | ............x.xx',
        snare: '....x.......x... | ....x.......x... | . | . | ....x.......x... | ....x.......x... | X.....X.X...X.xx | X..xxxX.XxxxXxxx', bell: '. | . | ....x.....x..... | ....x.....x..... | . | . | . | .',
      },
      turbo: { notes: ['.', '.', '*D7b9:4 =:4 =:4 =:4 | %', '.', '.', '*Ab:4 =:4 =:4 =:4 | *G7:4 =:4 =:4 =:4'], vol: 0.7 }, blast: { hat: 'xoxoxoxoxoxoxoxo', kick: 'x...x...x...x...' },
    } },

    // All hail. (Up a step: the cardboard throne has two cushions.)
    A3: { bars: 8, play: {
      kazoo: shift(hook2, 2),
      kazoo2: 'G4:4. G4:8 C5:4 C5:4 | C5{scoop}:4. C5:8 C5:2 | F4:4. F4:8 Bb4:4 Bb4:4 | B4{scoop}:4. B4:8 G4:2 | C5:8 C5 F5:4 E5:8 E5 G5:4 | A5:8 F5 D5:4 D5:2 | Ab4:4. Ab4:8 F4:4 Bb4:4 | C5{shake}:2 r:2',
      kazoo3: 'E4:4. E4:8 G4:4 G4:4 | A4{scoop}:4. A4:8 E4:2 | D4:4. D4:8 F4:4 F4:4 | G4{scoop}:4. G4:8 D4:2 | A4:8 A4 C5:4 G4:8 C5 C5:4 | F5:8 D5 A4:4 B4:2 | C4:4. C4:8 D4:4 F4:4 | E4{shake}:2 r:2',
      hero: { notes: '. | r:2 E5:8 G5 C6:4 | . | r:2 D5:8 G5 B5:4 | . | . | . | r:4 G5:8 C6 E6:4 G5:4', vol: 0.7 },
      recorder: { notes: shift(['r:2 r:8 D6 F6 D6', 'Bb5:4 r:4 r:8 G5 Bb5 D6', 'C6:4 r:4 r:8 C6 Eb6 C6', 'A5:4 r:4 r:8 F5 A5 C6', 'D6:4. Bb5:8 F5:4 Bb5:4', 'Eb6:4. D6:8 C6:4 A5:4', 'Bb5:4 Db6 Eb6 G5{trill}', 'F5:8 D6 F6 D6 Bb5:4 r:4'], 2), vol: 0.8 },
      bells: shift('Bb5 . D6 F6 . . . . | . . . . G6 . D6 . | Ab5 . C6 Eb6 . . . . | . . . . F6 . C6 . | . . . . F6 G6 D7 - | C7 Bb6 G6 - F6 - . . | . . . . . . . . | F6 . D6 . Bb5 . . .', 2),
      uke: chop('C | Am | Bb | G7 | F C | Dm7 G | Ab Bb | C'),
      arp: { notes: '*C | *Am | *Bb | *G7 | *F:2 *C:2 | *Dm7:2 *G:2 | *Ab:2 *Bb:2 | *C', vol: 1.2 },
      band: shift('Bb1{scoop} - F2 Bb2^ . F2 Bb2^ D2 | G1{scoop} - D2 G2^ . D2 G2^ A1 | Ab1{scoop} - Eb2 Ab2^ . Eb2 Ab2^ G1 | F1{scoop} - C2 F2^ . C2 A1 F1 | Eb2 - Bb2^ . D2 - Bb2^ . | C2 - G2^ . F2 - C2^ . | Gb1{scoop} - Db2 Gb2^ Ab1{scoop} - Eb2 Ab2^ | Bb1 . Bb2^ . Bb1 F1 Bb1 F2', 2),
      tuba: 'C2^:4 r:4 G1^:4 r:4 | A1^:4 r:4 E2^:4 r:4 | Bb1^:4 r:4 F2^:4 r:4 | G1^:4 r:4 D2^:4 r:4 | F2^:4 r:4 E2^:4 r:4 | D2^:4 r:4 G1^:4 r:4 | Ab1:2 Bb1:2 | C2^:4 r:4 G1^:4 r:4',
      boxes: {
        kick: 'x..x..x.x..x.... | x..x..x.x...x...', snare: '....X..o....X..o | ....X..o.o..X... | ....X..o....X..o | ....X..o.o..X.oo | ....X..o....X..o | ....X..o.o..X... | ....X...X...X.xx | X..x..x...x.x.x.', bell: 'x............... | . | . | . | x............... | . | . | .',
      },
      console: { hat: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', crash: 'x | . | . | . | x | . | . | .', vol: 0.8 },
      pencils: { woodH: 'x.oox.oox.oox.oo', shaker: '..x...x...x...x.', tamb: '....x.......x...' },
      turbo: shift(dash, 2), blast: { hat: 'xoxoxoxoxoxoxoxo', tomH: '..x..x..x..x..x.' },
    } },

    // Whose turn is it? Everybody's.
    T: { bars: 4, play: {
      toy: [motif('C5', 'major', 'beat'), '.', '.', '.'],
      hero: ['.', motif('C5', 'major', 'beat'), '.', 'r:2 F5:16 A5 C6 F6 Eb6 C6 A5 F5'],
      kazoo: ['.', '.', 'G4:8 A4 C5:4 G4:8 A4 E5:4', 'Eb5{shake}:2 r:2'],
      kazoo2: ['.', '.', 'E4:8 F4 G4:4 E4:8 F4 C5:4', 'C5{shake}:2 r:2'], kazoo3: ['.', '.', 'C4:8 C4 E4:4 C4:8 C4 G4:4', 'A4{shake}:2 r:2'],
      uke: chop('C | F | C') + ' | *F7^ . . *F7^ . . . .',
      band: 'C2 - G2^ . C2 - G2^ . | F2 - C3^ . F2 - A2^ . | C2 - G2^ . E2 - G2^ E2 | F2 . . F2 . F2 G2 A2',
      tuba: 'C2^:4 r:4 G1^:4 r:4 | F1^:4 r:4 C2^:4 r:4 | C2^:4 r:4 G1^:4 r:4 | F1:2 r:2',
      boxes: { kick: 'x.......x....... | x.......x....... | x...x...x...x... | x.....x.........', snare: '....x.......x... | ....x.......x..o | ....x..o....x..o | x.....x.oooxxxXX' },
      pencils: { woodH: 'x.oox.oox.oox.oo', claves: 'x...x...x...x...' },
      turbo: ['.', '.', motif('C6', 'major', 'beat'), '*F7:4 =:4 =:4 =:4'], blast: { hat: 'xoxoxoxoxoxoxoxo' },
    } },
  },
  intro: 'I',
  form: 'A A2 B C D A3 T',
});
