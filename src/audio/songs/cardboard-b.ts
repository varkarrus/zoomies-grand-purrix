// Reduce, Reuse, Reverse: "Fragile, Handle with Claws". Recycling day. The kingdom is being packed, and so is the band.
//
// Idea: the percussion is what one needs for the job. Scissors on every offbeat, a felt pen, a stamp, bubble wrap for the fills, and where
// other songs have a snare drum this one has a yard of parcel tape: rrrrip. The march goes on, a little slower, while the players disappear.
//   A2   The kazoo is wrapped up and put in a box in the middle of its best note.
//   X    It does not stop. One can hear it in there. Now and then it knocks.
//   B    Houses are folded: the motif in four bars, folded in half, and again, and again, until it is flat. (Stamp.)
//   D    The dragon is asked to breathe out, please. It takes three people and a great deal of tape.
//   A3   But this is a story about cats and boxes. They all jump out again, a whole tone higher, and the tape was for nothing.
// On the last lap somebody finds the bubble wrap.
import { motif, rep, shift, song } from '../sequencer.ts';
import { chop, hook, hook2, kazoo } from './cardboard.ts';

const BOX = 420; // Hz: a lid, two layers of newspaper and a jumper
const changes = 'Bb | Gm | Ab | F7 | Eb Bb | Cm7 F | Cm7 F7 | Bb', changes2 = 'Bb | Gm | Ab | F7 | Eb Bb | Cm7 F | Gb Ab | Bb';
/** The rubber band. It goes round the box last, so it stays. */
const band = ['Bb1{scoop} - F2 Bb2^ . F2 Bb2^ D2', 'G1{scoop} - D2 G2^ . D2 G2^ A1', 'Ab1{scoop} - Eb2 Ab2^ . Eb2 Ab2^ G1', 'F1{scoop} - C2 F2^ . C2 A1 F1', 'Eb2 - Bb2^ . D2 - Bb2^ .', 'C2 - G2^ . F2 - C2^ .', 'C2 - G2^ Eb2 F2 - A2^ C3^', 'Bb2^ . . Bb1 . Bb1 D2 F2'];
const band2 = [...band.slice(0, 6), 'Gb1{scoop} - Db2 Gb2^ Ab1{scoop} - Eb2 Ab2^', 'Bb1 . Bb2^ . Bb1 F1 Ab1 C2'];
const boxes = { kick: 'x.....x.x....... | x.....x.x..x....', snare: '....x.......o... | ....x.......o..o' };
/** Snip, snip. Snip-snip. */
const scissors = { hat: '..x...x...x.x.x. | ..x...x...xxx.x.' };
/** A strip of tape every other bar: it takes a beat to pull and stops dead on the next. */
const tape = 'r:2. C7:4 | r:1', busy = 'r:4 Bb6:4 r:4 C7:4', pops = [motif('Bb5', 'major', 'beat'), '.', motif('Ab5', 'major', 'beat'), '.', motif('Bb5', 'major', 'beat'), '.', '.', motif('Bb5', 'major', 'beat')];
const wrap = { phat: 'xx.x.xx.x.xxx.x. | .xx.xx.x.xx.xxxx', hat: 'xoxoxoxoxoxoxoxo' };
const replies = ['r:2 r:8 D6 F6 D6', 'Bb5:4 r:4 r:8 G5 Bb5 D6', 'C6:4 r:4 r:8 C6 Eb6 C6', 'A5:4 r:4 r:8 F5 A5 C6', 'D6:4. Bb5:8 F5:4 Bb5:4', 'Eb6:4. D6:8 C6:4 A5:4', 'Bb5:4 Db6 Eb6 G5{trill}', 'F5:8 D6 F6 D6 Bb5:4 r:4'];

export default song({
  id: 'cardboard-b', title: 'Fragile, Handle with Claws',
  bpm: 140, swing: 0.56, key: 'Bb major', space: 'room', reverb: 1, echo: { beats: 0.75, feedback: 0.3, tone: 2600 },
  tracks: {
    boxes: { kit: 'toy', vol: 0.95 },
    snip: { kit: 'kitchen', vol: 1, pan: 0.3, fx: { hp: 500, high: 3 } },
    desk: { kit: 'clinic', vol: 0.55, pan: -0.3, fx: { hp: 200 } }, // felt pen, rubber gloves
    tape: { inst: 'riser', vol: 0.9, stem: 'drums', pan: -0.15, rev: 0.05 },
    knock: { kit: 'toy', vol: 1.5, stem: 'music', pan: 0.25, fx: { lp: 1600 } },
    band: { inst: 'fmBass', vol: 0.92 },
    tuba: { inst: 'tuba', vol: 0.8 },
    twang: { inst: 'kalimba', vol: 0.62, pan: -0.4, voicing: 'close', range: 'F4 F5' },
    pizz: { inst: 'pizzicato', vol: 0.55, pan: 0.38, voicing: 'close', range: 'D4 D5' },
    bells: { inst: 'glockenspiel', vol: 0.34, pan: 0.3 },
    // tunes
    kazoo: { inst: 'oboe', vol: 0.5, stem: 'lead', fx: kazoo, human: 1.5, pan: -0.05 },
    kazoo2: { inst: 'oboe', vol: 0.29, stem: 'lead', fx: kazoo, human: 1.9, pan: -0.45 },
    kazoo3: { inst: 'oboe', vol: 0.29, stem: 'lead', fx: kazoo, human: 1.9, pan: 0.45 },
    recorder: { inst: 'recorder', vol: 0.62, stem: 'lead', pan: 0.25 },
    toy: { inst: 'toyPiano', vol: 1.05, stem: 'lead', pan: 0.1 },
    toy2: { inst: 'marimba', vol: 0.7, stem: 'lead', pan: -0.2 },
    dragon: { inst: 'trombone', vol: 1.15, stem: 'lead', pan: 0.1 },
    // last lap
    pop: { kit: 'toy', vol: 0.55, stem: 'final', pan: 0.15, fx: { drive: 0.6 } },
    turbo: { inst: 'chipPulse', vol: 0.38, stem: 'final', pan: 0.35 }, // the games console, from the bottom of a box,
  },
  sections: {
    // Rrrrip. Snip. Next!
    I: { bars: 4, play: {
      tape: 'Bb6:2 r:2 | r:4 C7:4 r:2 | r:2. C7:4 | Bb6:4 r:4 C7:4 r:4', snip: { hat: '. | ........x.x..... | ..x...x...x.x.x. | ..x...x.xxx.x.x.' }, boxes: { kick: '........x....... | ........x....... | x.....x.x....... | x.....x.x.x.x.x.', snare: '. | . | ....x.......o... | ....x...ooxxxxxx', crash: 'x............... | . | . | .' },
      desk: { rim: '. | ............xoxx | . | .' }, kazoo: { notes: ['.', '.', 'r:2 r:8 F4 F5{scoop}:4', '.'], cut: 5000 }, twang: '. | . | . *Bb^ . *Bb^ . *Bb^ . *Bb{up}^ | . *F7^ . *F7^ . *F7^ . *F7{up}^', band: '. | . | Bb1{scoop} - F2 Bb2^ . F2 Bb2^ D2 | F1{scoop} - C2 F2^ . F2 G2 A2',
    } },

    // This side up. No, that side.
    A: { bars: 8, play: {
      kazoo: hook, toy: { notes: hook.map((b) => b.replaceAll(/\{.*?\}/g, '')), vol: 0.55 }, twang: chop(changes), band, boxes: { ...boxes, tomH: [rep(7, '.'), '....x.x.........'], tomL: [rep(7, '.'), '..........x.x...'] }, snip: scissors, tape: [rep(3, tape), 'r:2. C7:4 | Bb6:4 r:2.'],
      desk: { rim: '. | . | . | ......x.oo..x... | . | . | . | .' }, bells: '. | r:2 G6:4 D6:4 | . | r:2 F6:4 C6:4 | . | . | . | r:4 F6:8 D6:8 Bb5:4 r:4', pop: wrap, turbo: pops,
    } },

    // Careful with that one, it is still pl-
    A2: { bars: 8, play: {
      kazoo: { notes: [...hook2.slice(0, 6), '>F5{shake}:1'], cut: [18000, 18000, 18000, 18000, 18000, 18000, 18000, 16000, BOX] }, recorder: [...replies.slice(0, 7), 'F5:8 D6 F6 D6 Bb5:2'], bells: 'Bb5 . D6 F6 . . . . | . . . . G6 . D6 . | Ab5 . C6 Eb6 . . . . | . . . . F6 . C6 . | . . . . F6 G6 D7 - | C7 Bb6 G6 - F6 - . . | . . . . . . . . | F6 . D6 . Bb5 . . .',
      twang: chop(changes2), pizz: { notes: chop(changes2).replaceAll('{up}', ''), vol: 0.7 }, band: band2, tuba: 'Bb1^:4 r:4 F2^:4 r:4 | G1^:4 r:4 D2^:4 r:4 | Ab1^:4 r:4 Eb2^:4 r:4 | F1^:4 r:4 C2^:4 r:4 | Eb2^:4 r:4 D2^:4 r:4 | C2^:4 r:4 F2^:4 r:4 | Gb1:2 Ab1:2 | Bb1^:4 r:2.',
      boxes: { kick: 'x..x..x.x..x....', snare: '....x..o....o..o | ....x..o.o..x...', crash: [rep(7, '.'), '..xo.x..........'], tamb: '....x.......x...' }, snip: scissors, tape: ['r:2. C7:4', busy, 'r:2. C7:4', busy, 'r:2. C7:4', busy, 'r:1', 'r:4 C7:2.'], desk: { clap: [rep(6, '.'), '........x...x...', '.'] }, pop: wrap, turbo: pops,
    } },

    // It is still playing.
    X: { bars: 4, play: {
      kazoo: { notes: ['Bb4:4. Bb4:8 D5:4 F5:4', 'G5{scoop}:4. F5:8 D5:2', 'Ab4:4. Ab4:8 C5:4 Eb5:4', 'F5{shake}:2 r:4 F5^:8 F5^:8'], cut: BOX, vol: 2 }, knock: { snare: '. | ........x.x.x... | . | ........x.xx.x.x', kick: '. | ........x.x.x... | . | ........x.xx.x.x' },
      pizz: { notes: '*Bb^ . . *Bb^ . . *Bb^ . | *Gm^ . . *Gm^ . . . . | *Ab^ . . *Ab^ . . *Ab^ . | *F7^ . . *F7^ . . . .', vol: 1.5 }, toy: { notes: 'r:2 F5:8 G5:8 Bb5:4 | r:1 | r:2 Eb5:8 F5:8 Ab5:4 | r:1', vol: 0.8 }, band: 'Bb1^ . . F2^ . . Bb2^ . | G1^ . . D2^ . . G2^ . | Ab1^ . . Eb2^ . . Ab2^ . | F1^ . . C2^ . . F2^ A2^',
      boxes: { kick: 'x.....x.........' }, snip: { hat: '..x...x...x.x.x.' }, tape: ['Bb6:4 r:4 C7:4 r:4', 'Bb6:4 C7:4 r:2', 'Bb6:4 r:4 C7:4 r:4', 'Bb6:4 C7:4 r:2'], desk: { rim: 'xoxx.oxo.xox.... | .' }, pop: { ...wrap, clap: '....x.......x...' },
    } },

    // Fold here. And here. And here. And here.
    B: { bars: 8, play: {
      toy: [motif('Bb4', 'major', 'bar'), motif('Bb4', 'major', 'half'), motif('Bb4', 'major', 'beat'), 'F5:16 G5:16 Bb5:16 F5:16 G5:16 D6:16 C6:16 Bb5:16 F5+A5+C6!^:4 r:4'], toy2: { notes: [motif('Bb4', 'major', 'bar'), motif('Bb4', 'major', 'half'), motif('Bb4', 'major', 'beat'), 'F5:16 G5:16 Bb5:16 F5:16 G5:16 D6:16 C6:16 Bb5:16 F5!^:4 r:4'], oct: -1 },
      bells: { notes: ['. . . . . . F6 G6', '. . . . . . D7 -', '. . . . . . G6 F6', '. . . . C6 D6 F6 -', '. | .', '.', '.'], vol: 1.1 },
      pizz: '*Ebmaj7^ . . *Ebmaj7^ . . . . | *Bb/D^ . . *Bb/D^ . . . . | *Cm7^ . . *Cm7^ . . . . | *Dm7^ . . *F7^ . . *F7^ . | *Eb^ . *Eb^ . *Eb^ . *Eb^ . | *Cm7^ . *Cm7^ . *F7^ . *F7^ . | *Bb^ *Bb^ *Bb^ *Bb^ *Bb^ *Bb^ *Bb^ *Bb^ | *F7^ *F7^ *F7^ *F7^ *F7!^ . . .', twang: { notes: ['. | . | . | .', chop('Eb | Cm7 F7 | Bb'), '. *F7^ . *F7^ *F7!^ . . .'], vol: 0.9 },
      band: 'Eb2^ . . Bb2^ . . Bb2^ . | D2^ . . Bb2^ . . F2^ . | C2^ . . G2^ . . C2^ . | D2^ . . F2^ . . A2^ . | Eb2 - Bb2^ Eb2 . Bb2^ Eb2 D2 | C2 - G2^ C2 F2 - C2^ F2 | Bb1 Bb1 Bb2^ Bb1 F2 F2 Bb2^ F2 | F2 F2 F2 F2 F1!^ . . .',
      boxes: { kick: ['x.....x.........', 'x.....x.........', 'x.....x.........', 'x.....x...x.....', 'x...x...x...x...', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxX.......'], snare: '. | . | . | ............o.o. | ....x.......x... | ....x.......x..o | ..x...x...x...x. | oxoxxxxxX.......', crash: ['. | . | .', '............x...', '.', '............x...', '............x...', '........X.......'] },
      snip: { hat: ['..x...x...x.x.x.', '%', '%', '%', '..x...x...x.x.x.', '%', 'x.x.x.x.x.x.x.x.', 'xxxxxxxx........'] }, tape: ['r:1', 'r:1', 'r:1', 'r:2. C7:4', 'r:1', 'r:2. C7:4', 'r:2. C7:4', 'r:2 r:4 Bb6:4'], pop: { ...wrap }, turbo: ['. | . | . | . | .', '.', motif('Bb5', 'major', 'beat'), '.'],
    } },

    // Breathe out. More.
    D: { bars: 8, play: {
      dragon: { notes: [motif('G2', 'minor', 'half').replace(/D3 - - -$/, 'D3{fall} - - -'), 'r:2 F#3:4 A3{fall}:4', 'r:2 C4:4 F#3{fall}:4', motif('C3', 'minor', 'half').replace(/G3 - - -$/, 'G3{fall} - - -'), 'Ab3!:4. Ab3:8 Ab3:4 Eb4:4', 'G3!:4. G3:8 F3{fall}:2'], cut: [18000, 18000, 18000, 18000, 18000, 18000, 9000, 2500, BOX] },
      tuba: { notes: [motif('G1', 'minor', 'half'), 'D2!^:4 r:4 D2!^:4 r:4', 'D2!^:4 D2^ F#2^ A2^', motif('C2', 'minor', 'half'), 'Ab1!:4. Ab1:8 Ab1:4 Eb2:4', 'G1!:4. G1:8 G1:2'], cut: [18000, 18000, 18000, 18000, 18000, 18000, 9000, 2500, BOX] },
      kazoo: { notes: ['.', '.', 'r:8 D5 Eb5 F#5 G5{shake}:4 F#5:8 Eb5', 'D5:8 Eb5 F#5 A5 C6{shake}:2', '.', '.', '.', 'r:2 D5^:8 D5^:8 G5{scoop}:4'], cut: BOX, vol: 2.2 }, recorder: ['.', '.', '.', '.', 'r:2 G5:8 Ab5 G5 F5', 'Eb5:4 r:2.', 'C5:8t Eb5 Ab5 C5 Eb5 Ab5 C5:8t Eb5 Ab5 C6:4', 'D5:8t F5 B5 D5 F5 B5 D6{trill1}:4 r:4'],
      pizz: '*Gm^ . . . *Gm^ . . . | *Gm^ . . . *Gm^ . . . | . *D7^ . *D7^ . *D7^ . *D7^ | . *D7^ . *D7^ . *D7^ . *D7^ | *Cm^ . . . *Cm^ . . . | *Cm^ . . . *Cm^ . . . | *Ab^ . . *Ab^ *Ab^ . *Ab^ . | *G7^ . . *G7^ *G7^ . *G7^ .',
      band: { notes: 'G2 G2 G3^ G2 G2 G2 G3^ G2 | G2 G2 G3^ G2 G2 F2 F#2 G2 | D2 D2 D3^ D2 D2 D2 D3^ D2 | D2 D2 D3^ D2 D3 C3 A2 F#2 | C2 C2 C3^ C2 C2 C2 C3^ C2 | C2 C2 C3^ C2 C2 Bb1 B1 C2 | Ab1 Ab1 Ab2^ Ab1 Ab1 Ab1 Eb2 Ab2^ | G1 G1 G2^ G1 G1 G1 G2^ .', vol: 0.8 },
      boxes: { tomL: 'x...x.x.x...x.x. | x...x.x.x...x... | x.....x...x..... | x.....x...x..... | x...x.x.x...x.x. | x...x.x.x...x... | x.....x.x...x... | x.....x.x...x...', kick: 'x.......x.......', snare: '....x.......x... | ....x.......x... | ....x.......x... | ....x.......x... | ....x.......x... | ....x.......x..o | x.x.x.x.x.x.x.xx | x.x.x.x.xxxxxxXX' },
      snip: { hat: '..x...x...x.x.x.' }, tape: ['r:2. C7:4', busy, 'r:2. C7:4', busy, busy, busy, 'Bb6:4 C7:4 Bb6:4 C7:4', 'Bb6:4 C7:4 D7:2'], knock: { snare: '. | . | . | . | . | . | . | ........x.x.....' }, desk: { ohat: '. | ........x....... | . | ........x....... | . | . | . | .' },
      pop: { ...wrap, tomH: '. | ..............xx' }, turbo: { notes: ['.', '.', 'D5:8 F#5 A5 C6 A5 F#5 D5 F#5', 'A5:8 C6 D6 F#6 D6 C6 A5 F#5', '.', '.', 'Ab5:8 C6 Eb6 Ab6 Eb6 C6 Ab5 C6', 'G5:8 B5 D6 F6 D6 B5 G5 B5'], vol: 0.8 },
    } },

    // Surprise!
    A3: { bars: 8, play: {
      kazoo: shift(hook2, 2), kazoo2: 'G4:4. G4:8 C5:4 C5:4 | C5{scoop}:4. C5:8 C5:2 | F4:4. F4:8 Bb4:4 Bb4:4 | B4{scoop}:4. B4:8 G4:2 | C5:8 C5 F5:4 E5:8 E5 G5:4 | A5:8 F5 D5:4 D5:2 | Ab4:4. Ab4:8 F4:4 Bb4:4 | C5{shake}:2 r:2', kazoo3: 'E4:4. E4:8 G4:4 G4:4 | A4{scoop}:4. A4:8 E4:2 | D4:4. D4:8 F4:4 F4:4 | G4{scoop}:4. G4:8 D4:2 | A4:8 A4 C5:4 G4:8 C5 C5:4 | F5:8 D5 A4:4 B4:2 | C4:4. C4:8 D4:4 F4:4 | E4{shake}:2 r:2',
      recorder: { notes: shift(replies, 2), vol: 0.8 }, bells: shift('Bb5 . D6 F6 . . . . | . . . . G6 . D6 . | Ab5 . C6 Eb6 . . . . | . . . . F6 . C6 . | . . . . F6 G6 D7 - | C7 Bb6 G6 - F6 - . . | . . . . . . . . | F6 . D6 . Bb5 . . .', 2), dragon: { notes: ['C3:4. C3:8 E3:4 G3:4', 'A3:2 E3:2', 'Bb2:4. Bb2:8 D3:4 F3:4', 'G3:2 D3:2', 'F3:4 A3:4 G3:4 E3:4', 'D3:4 F3:4 G3:2', 'Ab3:2 Bb3:2', 'C4{shake}:2 r:2'], vol: 0.6 },
      twang: chop('C | Am | Bb | G7 | F C | Dm7 G | Ab Bb | C'), pizz: { notes: chop('C | Am | Bb | G7 | F C | Dm7 G | Ab Bb | C').replaceAll('{up}', ''), vol: 0.8 }, band: [shift(band2.slice(0, 7), 2), 'C2 . C3^ . C2 G1 C2 G2'], tuba: 'C2^:4 r:4 G1^:4 r:4 | A1^:4 r:4 E2^:4 r:4 | Bb1^:4 r:4 F2^:4 r:4 | G1^:4 r:4 D2^:4 r:4 | F2^:4 r:4 E2^:4 r:4 | D2^:4 r:4 G1^:4 r:4 | Ab1:2 Bb1:2 | C2^:4 r:4 G1^:4 r:4',
      boxes: { kick: 'x..x..x.x..x.... | x..x..x.x...x...', snare: '....X..o....X..o | ....X..o.o..X... | ....X..o....X..o | ....X..o.o..X.oo', crash: 'X............... | . | . | . | x............... | . | . | .', tamb: '....x.......x...', bell: 'x............... | . | . | . | x............... | . | . | .' }, snip: scissors, tape: ['r:1', busy, 'r:2. C7:4', busy], pop: wrap, turbo: shift(pops, 2),
    } },

    // Whose box is this now? Mine. And whose is that? Mine.
    T: { bars: 4, play: {
      toy: [motif('C5', 'major', 'beat'), '.', '.', '.'], recorder: ['.', motif('C5', 'major', 'beat'), '.', '.'], dragon: { notes: ['.', '.', 'G3:8 A3 C4:4 G3:8 A3 E4:4', 'Eb4{fall}:2 r:2'], vol: 0.7 }, kazoo: { notes: ['.', '.', '.', 'r:2 r:8 F4 F5{scoop}:4'], vol: 0.8 },
      twang: `${chop('C | F | C')} | *F7^ . . *F7^ . . . .`, band: 'C2 - G2^ . C2 - G2^ . | F2 - C3^ . F2 - A2^ . | C2 - G2^ . E2 - G2^ E2 | F2 . . F2 . F2 G2 A2', tuba: 'C2^:4 r:4 G1^:4 r:4 | F1^:4 r:4 C2^:4 r:4 | C2^:4 r:4 G1^:4 r:4 | F1:2 r:2',
      boxes: { kick: 'x.....x.x....... | x.....x.x....... | x.....x.x....... | x.....x.........', snare: '....x.......o... | ....x.......o..o | ....x.......o..o | x.....x.oooxxxXX', crash: '. | ............x... | . | .' }, snip: scissors, tape: ['r:2. C7:4', 'r:1', 'r:2. C7:4', 'Bb6:4 r:4 C7:4 r:4'], desk: { rim: '. | ......x.oo..x... | . | .' }, pop: wrap, turbo: ['.', '.', motif('C6', 'major', 'beat'), '.'],
    } },
  },
  intro: 'I',
  form: 'A A2 X B D A3 T',
});
