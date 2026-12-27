// Swing, Rinse, Repeat: the breakfast tune after dinner, for a jazz guitar, a man who whistles at the sink, and a dishwasher.
//
// The dishwasher is the drummer. Its arm goes round four times a bar, wssh wssh, whatever happens above it, and it is where the hook comes
// from now: somebody presses three buttons, beep beep BEEP. The tune still leaves its holes, but the crockery that used to rattle in them has
// been washed and is in tune: a row of saucepans finishes every line. Halfway through the main programme somebody opens the door (P). There is
// always one more spoon. Everybody stands there and drips until it is in; then the rinse (R), heard from inside, and the motif with the clean
// plates (D). At the end the machine says that it has finished. It says so three times. Nobody gets up.
//   last lap: he comes to load the next one, turns the radio on, and it is playing the motif. His slippers know the beat.
import { motif, song, afterDark } from '../sequencer.ts';
import { bars, chick, chords, pompe, riff } from './kitchen.ts';

/** The arm of the dishwasher, once round per beat, and what drips off it. */
const wash = { shaker: 'X.x.X.x.', ohat: '...x..x. | .x...x.x', kick: 'o...o...' };
/** What he drops into the basket, two at a time. */
const spoons = '[Xoo] [xoo] [xoo] [xoo]';
const clean = 'G6 E7 | Am7 D9 | G6 G9 | C6 C#dim7 | G6 E7 | Am7 Cm6 | Bm7 E7 | A9 D9';

export default afterDark(song({
  id: 'kitchen-b', title: '',
  bpm: 138, swing: 0.64, key: 'G major', space: 'room', reverb: 1.1,
  tracks: {
    washer: { kit: 'rain', vol: 1.05, pan: -0.15, human: 0.4 },
    brushes: { kit: 'brush', vol: 0.9 },
    plates: { kit: 'kitchen', vol: 0.95, stem: 'music', rev: 0.25 },
    bass: { inst: 'uprightBass', vol: 0.92 },
    pump: { inst: 'nylonGuitar', vol: 0.5, pan: -0.4, voicing: 'open', range: 'D3 B4' },
    pans: { inst: 'saucepans', vol: 0.85, pan: 0.32 },
    vibes: { inst: 'vibraphone', vol: 0.4, pan: 0.4, voicing: 'rootless', range: 'F3 D5' },
    buttons: { inst: 'ping', vol: 0.55, pan: 0.2, rev: 0.2 },
    steam: { inst: 'downer', vol: 0.4 },
    guitar: { inst: 'jazzGuitar', vol: 1.45, stem: 'lead', pan: -0.06 },
    reed: { inst: 'clarinet', vol: 0.95, stem: 'lead', pan: 0.2 },
    lips: { inst: 'whistle', vol: 0.95, stem: 'lead', pan: 0.08 },
    radio: { inst: 'trumpet', vol: 1.9, stem: 'final', pan: -0.35, rev: 0.15, fx: { hp: 420, lp: 4200, drive: 0.2 } }, // on the window sill, small and brown
    cutlery: { kit: 'kitchen', vol: 1.5, stem: 'final', pan: 0.15 },
    slippers: { kit: 'toy', vol: 0.75, stem: 'final', pan: -0.1 },
    glasses: { inst: 'celesta', vol: 1.7, vel: 108, stem: 'final', pan: 0.35, voicing: 'close', range: 'G5 A6', arp: { rate: 8, mode: 'updown', octaves: 1 } },
  },
  sections: {
    // Eco? Intensive? Eco. The button for the start is the third one.
    I: { bars: 4, play: {
      buttons: ['D5:8 E5 G5!:4 r:2', 'D5:8 E5 B5!:4 r:2', '.', '.'],
      guitar: ['.', '.', '.', 'r:2 r:8 B3 C4 C#4'],
      plates: { crash: '. | . | . | .', tomL: '. | . . . . . . X .', ohat: '. | . . . . . . x .' },
      washer: { shaker: '. | . | x . x . | X.x.X.x.', kick: '. | . . . X | o . o . | o.o.o.o.', ohat: '. | . | ...x...x | ...x..x.' },
      bass: '. | . | G2:2 D2:2 | D2 E2 F#2 A2',
      pump: ['.', '.', pompe('G6'), pompe('D7 D7#5 D9')],
      brushes: { snare: '. | . | . x . x | ..x...xo' },
    } },

    // Main wash. The guitar asks, the saucepans answer, and they have thought about it.
    A: { bars: 8, play: {
      guitar: { notes: [...riff, 'G5^:4 r:2.'], oct: -1 },
      pans: ['.', 'r:4 G#4^:8 B4^ D5^:4 E5!:4', '.', 'r:4 A4^:8 C5^ E5^:4 F#5!:4', '.', '.', '.', 'r:4 D5^:8 E5^ B4^:4 G4!:4'],
      pump: pompe(`${chords} | G6 D7`),
      bass: 'G2:2 D2:2 | E2:2 G#2:4 B2:4 | A2:2 E2:2 | D2:2 F#2:4 A2:4 | A2:2 C3:2 | B2:2 G#2:2 | A2:2 D2:2 | G2 B2 A2 F#2',
      washer: wash, brushes: { snare: '..x...x. | ..x...xo | ..x...x. | ..x..oxo', phat: '. x . x' },
      plates: { hat: bars(8, { 2: '. . x . x . . .', 4: '. . x . x . . .', 8: '. . . . . . x [xx]' }), rim: '. | x.....x.' },
      radio: [motif('G4', 'major', 'bar'), motif('G4', 'major', 'bar')],
      cutlery: { hat: spoons, ohat: '. x . x' }, slippers: { snare: '. x . x', hat: 'X.oxX.ox' }, glasses: '*G6:1 | *E7:1 | *Am7:1 | *D9:1 | *Am7:2 *Cm6:2 | *G6:2 *G#dim7:2 | *A9:2 *D9:2 | *G6:2 *D7:2',
    } },

    // Now he whistles it himself, and the clarinet has remembered something else: a tune of its own, mostly downstairs.
    A2: { bars: 8, like: 'A', play: {
      guitar: null, lips: [riff[0], riff[1], riff[2], riff[3], 'G5:4 A5:8 C6!:4 A5:8 G5 Eb5', ...riff.slice(5), 'G5^:4 r:2.'],
      reed: ['B4{vib}:2. A4:4', 'G#4:4 B4:8 D5:4. E4:4', 'C5{vib}:2. B4:4', 'A4:4 F#4:8 E5:4. D5:4', 'C5:4. E5:8 Eb5:2', 'D5:4. B4:8 B4:4 G#4:4', 'G4:4. E4:8 F#4:4 A4:4', 'B4:4 D5:8 E5:4. D5:4'],
      vibes: '. *G6^ . *G6^ | . *E7^ . *E7^ | . *Am7^ . *Am7^ | . *D9^ . *D9^ | . *Am7^ . *Cm6^ | . *G6^ . *G#dim7^ | . *A9^ . *D9^ | . *G6^ . *E7^',
      pump: pompe(`${chords} | G6 E7`),
      bass: 'G2 B2 D3 B2 | E2 G#2 B2 D3 | A2 C3 E3 C3 | D3 C3 A2 F#2 | A2 E2 C3 G2 | B2 D3 G#2 B2 | A2 C#3 D3 F#2 | G2 D3 B2 G#2',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o..o | ..o...x.' },
    } },

    // The part where one looks out of the window over the sink. It is dark out there.
    B: { bars: 8, play: {
      reed: { notes: [motif('E4', 'minor', 'half'), 'r:8 A4 C5 D#5 F#5 A5 C6 A5', 'B5{vib}:4. G5:8 E5:4 D5:4', motif('A4', 'minor', 'half'), 'E5:4. C#5:8 B4:4 G4:4', 'F#4:4 A4:8 C5:4. r:4'], vol: 1.2 },
      guitar: { notes: ['.', 'r:4 G4:8 B4 D5:4 B4:4', '.', 'r:4 D4:8 E4 G#4:4 B4:4', '.', 'r:4 G4:8 B4 D5:4 B4:4', '.', 'r:2 r:8 B3 C4 C#4'], vol: 0.8 },
      pump: pompe('Am7 | Em7 | B7 | Em7 G#dim7 | Am7 | Em7 | A9 | D9'),
      vibes: { notes: '*Am7:1 | *Em7:1 | *B7:1 | *Em7:2 *G#dim7:2 | *Am7:1 | *Em7:1 | *A9:1 | *D9:1', vol: 1.1 },
      bass: 'A2 C3 E3 C3 | E3 D3 B2 G2 | F#2 A2 B2 D#3 | E3 D3 B2 G#2 | A2 E2 A2 C3 | E3 D3 B2 E2 | A2 C#3 E3 C#3 | D3 A2 F#2 D2',
      washer: wash, brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o...' },
      pans: ['.', '.', '.', '.', '.', '.', 'r:2 G4^:8 A4^ C#5^:4', 'r:4 F#4^:8 A4^ C5^:4 E5!:4'],
      radio: 'E5:2 A5:2 | G5:1 | D#5:2 F#5:2 | E5:2 D5:2 | C5:2 E5:2 | G5:1 | G5:2 E5:2 | F#5:1',
      cutlery: { hat: spoons, ohat: '. x . x' }, slippers: { snare: '. x . x', hat: 'X.oxX.ox' }, glasses: '*Am7:1 | *Em7:1 | *B7:1 | *Em7:2 *G#dim7:2 | *Am7:1 | *Em7:1 | *A7:1 | *D9:1',
    } },

    // Wait. One more. (The door. The steam. The spoon. The door.)
    P: { bars: 4, play: {
      steam: 'C7:1 | . | . | .',
      guitar: { notes: 'G4^!:4 r:2. | . | . | r:2 r:8 B3 C4 C#4' },
      pump: '*G6!^:4 r:2. | . | . | .', bass: 'G2!^ . . . | . . . D2^ | . . D2^ . | . . D2 F#2',
      lips: '. | r:4 D5:8 E5 G5:2 | . | .',
      buttons: '. | . | . | D5:8 E5 G5!:4 r:2',
      plates: { tomL: 'X . . . | . | . | X . . .', ohat: 'x . . . | . | . . . . X . x [xx] | .', hat: '. | . | x . . . . . . . | .' },
      washer: { ohat: '. . x . . . x . | . . x . . . x . | . . x . . . x . | . . x . . x x x', tomH: '. | . . . . . x . . | . | .', tomM: '. . . . . x . . | . | . x . . . . . . | .', shaker: '. | . | . | . . X . X . X .', kick: '. | . | . | . x x x' },
      brushes: { snare: '. | . | . | .....oxx' },
      slippers: { hat: '. | X . . . X . . . | . . X . . . . . | X . x . X . x .', snare: '. | . | . | . x . x' },
    } },

    // Where were we. Oh yes.
    A3: { bars: 8, like: 'A2', play: {
      guitar: { notes: [...riff, 'G5^:4 r:2.'], oct: -1, vol: 0.8 },
      reed: null,
      pans: ['.', 'r:4 G#4^:8 B4^ D5^:4 E5!:4', '.', 'r:4 A4^:8 C5^ E5^:4 F#5!:4', '.', '.', '.', 'r:4 D5^:8 E5^ G4!:4 r:4'],
      pump: pompe(`${chords} | G6 G9`), bass: 'G2 B2 D3 B2 | E2 G#2 B2 D3 | A2 C3 E3 C3 | D3 C3 A2 F#2 | A2 E2 C3 G2 | B2 D3 G#2 B2 | A2 C#3 D3 F#2 | G2 D3 B2 B2',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o..o | ..x...xo | ....o..o | ..x..oxx' },
    } },

    // Rinse. We are inside now, with the plates.
    R: { bars: 8, play: {
      lips: { notes: ['r:4 E5:8 G5 A5:4 G5:4', 'Bb5{scoop}:4. G5:8 E5:2', 'r:4 D5:8 G5 B5:4 G5:4', 'B5{scoop}:4. G#5:8 F5:2', 'r:4 C6:8 A5 G5:4 E5:4', 'Eb6{scoop}:4. C6:8 A5:2', 'B5:4 A5:8 G5:4. E5:4', 'F#5:4 A5:8 C6:4. r:4'], cut: [900, 900, 1400, 9000] },
      vibes: { notes: '*C6:1 | *C#dim7:1 | *G6:1 | *G#dim7:1 | *Am7:1 | *Cm6:1 | *G6:1 | *D9:1', vol: 1.6 },
      pans: { notes: ['C4 . . G4 . . E4 .', 'C#4 . . G4 . . E4 .', 'D4 . . G4 . . B4 .', 'D4 . . G#4 . . B4 .', 'C4 . . A4 . . E4 .', 'C4 . . Eb4 . . A4 .', 'D4 . . G4 . . B4 .', 'D4 . F#4 . A4 . C5 E5'], cut: [700, 700, 1000, 9000], vol: 0.8 },
      pump: { notes: chick('C6 | C#dim7 | G6 | G#dim7 | Am7 | Cm6 | G6 | D9'), cut: [600, 600, 900, 6000], vol: 1.2 },
      bass: 'C3:2 G2:2 | C#3:2 Bb2:2 | D3:2 B2:2 | B2:2 G#2:2 | A2:2 E2:2 | C3:2 Eb3:2 | D3:4 B2 G2 D2 | D2 D2 D2 F#2',
      washer: { shaker: 'XxxXxxXx', ohat: '.x.xx.x. | x.x..xx.', kick: 'x...x...', tomH: '. | . . . . . x . .', vol: [1.1, 1.1, 1.1, 1] },
      brushes: { snare: ['....o...', '....o...', '....o...', '....o..o', '....x...', '....x...', '....x..o', '..x.x.xx'] },
      radio: 'E5:1 | G5:1 | D5:2 G5:2 | F5:2 D5:2 | E5:2 G5:2 | Eb5:1 | D5:2 B4:2 | C5:2 A4:2',
      cutlery: { hat: spoons, ohat: '. x . x' }, slippers: { snare: '. x . x', hat: 'X.oxX.ox' }, glasses: '*C6:1 | *C#dim7:1 | *G6:1 | *G#dim7:1 | *Am7:1 | *Cm6:1 | *G6:1 | *D9:1',
    } },

    // Clean. One can see one's face in it, and the face is a cat's.
    D: { bars: 8, play: {
      guitar: [motif('G4', 'major', 'half'), 'D4:4 G4:8 B4:4. D5:4', 'E5:4 C5:8 A4:4. G4:4', motif('G4', 'major', 'half'), 'B4:4 F#4:8 G#4:4. B4:4', 'E4:4 G4:8 C5:4. r:4'],
      lips: { notes: [motif('G5', 'major', 'half'), '.', '.', motif('G5', 'major', 'half'), '.', '.'], vol: 0.8 },
      reed: ['.', '.', 'D5:4. B4:8 F5:4 D5:4', 'E5:4 G5:8 E5:4. C#5:4', '.', '.', 'D5:4. F#5:8 B5:4 G#5:4', 'G5:4. E5:8 F#5:4 r:4'],
      pans: { notes: ['D4 G4 B4 D5^ G#4 B4 E5! .', 'A4 C5 E5 G5^ F#4 A4 D5! .', 'D4 G4 B4 D5^ B4 D5 F5! .', 'C5 E5 G5 A5^ C#5 E5 G5! .', 'D4 G4 B4 D5^ G#4 B4 E5! .', 'A4 C5 E5 G5^ C5 Eb5 A5! .', 'D4 F#4 B4 D5^ G#4 B4 E5! .', 'C#4 E4 G4 A4^ F#4 A4 C5! .'], vol: 0.75 },
      pump: pompe(clean),
      bass: 'G2 D3 E2 G#2 | A2 E2 D2 F#2 | G2 D2 B2 F2 | C3 E3 C#3 E3 | D3 B2 G#2 E2 | A2 C3 C3 Eb3 | F#2 B2 E2 G#2 | A2 C#3 D3 F#2',
      washer: wash, brushes: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'x . o .', snare: '....x..o | ..o.x.x. | ....x..o | ..x.x.xx', crash: 'x . . . | . | . | .' },
      plates: { snare: '.x.x .x.x', hat: 'x.xx x.xx' },
      radio: 'D5:2 B4:2 | C5:2 A4:2 | B4:2 D5:2 | E5:2 G5:2 | D5:2 E5:2 | E5:2 G5:2 | D5:2 B4:2 | C#5:2 C5:2',
      cutlery: { hat: spoons, ohat: '. x . x' }, slippers: { snare: '. X . X', kick: 'x . x .', hat: 'X.oxX.ox' }, glasses: '*G6:2 *E7:2 | *Am7:2 *D9:2 | *G6:2 *G9:2 | *C6:2 *C#dim7:2 | *G6:2 *E7:2 | *Am7:2 *Cm6:2 | *Bm7:2 *E7:2 | *A9:2 *D9:2',
    } },

    // I have finished. I have finished. I have finished.
    T: { bars: 4, play: {
      buttons: { notes: 'G5!:4. r:8 G5!:4. r:8 | G5!:4. r:8 r:2 | . | .', vol: 1.1 },
      guitar: { notes: ['.', 'r:2 D4:8 E4 G4^:4', 'D4:8 E4 B4!:4 A4:8 G4 E4:4', 'D4^:4 r:4 r:8 B3 C4 C#4'] },
      pump: [pompe('G6 E7 | Am7 D9 | G6 E7'), '*D9^:4 r:2.'],
      bass: 'G2:2 E2:2 | A2:2 D2:2 | G2 B2 E2 G#2 | D2 E2 F#2 A2',
      washer: { shaker: 'X . x . | x . o . | . | . . x .', ohat: '...x..x. | . . . x . . . . | . . . . . x . . | .' },
      brushes: { swish: 'x . x .', snare: '. x . x | . x . x | . x . x | ..x..oxx' },
      plates: { ride: '. | . | . . x . x x . . | .', bell: '. | . | . . . . . . X . | .', ohat: '. | . | . | x . . .' },
      radio: 'B4:2 G#4:2 | A4:2 C5:2 | B4:2 D5:2 | C5:2 r:2',
      cutlery: { hat: spoons, ohat: '. x . x' }, slippers: { snare: '. x . x', hat: 'X.oxX.ox | X.oxX.ox | X.oxX.ox | X.x.X.xx' }, glasses: '*G6:2 *E7:2 | *Am7:2 *D9:2 | *G6:2 *E7:2 | *D9:1',
    } },
  },
  intro: 'I',
  form: 'A A2 B P A3 R D T',
}), 'kitchen-b', { title: 'Swing, Rinse, Repeat', tempo: 1, down: 3, awake: 'all' });
