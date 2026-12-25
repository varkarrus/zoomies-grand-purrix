// Title theme: cat burglar jazz in D minor, and the example every other song can learn from.
//
// Idea: the tune of the A section IS the Zoomies motif (A C D' | A C F' | E' D' C | A), but on tiptoe: two careful steps with a finger
// snap between them, then a chromatic slink downhill. In the B section the same notes come back four times as fast, in sunny
// F major, played by a whole brass section: the cat has been spotted. Then everybody pretends nothing happened.
import { motif, rep, song } from '../sequencer.ts';

// Patterns that several sections share are ordinary strings (or lists of strings, one per bar or two).
const walk = 'D2 E2 F2 F#2 | G2 A2 C3 C#3 | D3 A2 F2 A2 | Bb2 Ab2 G2 F2 | E2 F2 G2 Bb2 | A2 G2 E2 C#2 | D2 F2 A2 C3 | B2 Bb2 A2 C#2';
const tiptoe = [
  'A4^ . C5^ .', 'D5:4. Db5:8 C5:4 A4:4',
  'A4^ . C5^ .', 'F5{scoop}:4. E5:8 Eb5:4 D5:4',
  'E5^ . D5^ .', 'C5:4. B4:8 C5:4 A4:4',
  'A4:4. G4:8 F4:4 E4^:4', 'D4{vib}:2 r:2',
];
// The shout: the motif in F major, every note with its own three-part harmony underneath.
const shoutBrass = [
  'F4+A4+C5 G#4+B4+D5 A4+C5+F5! - F4+A4+C5 G#4+B4+D5 C5+F5+A5! -', 'B4+D5+G5 B4+D5+F5 G4+B4+D5! - E4+Bb4+C5! - - .',
  'F4+A4+C5 G#4+B4+D5 A4+C5+F5! - F4+A4+C5 G#4+B4+D5 C5+F5+A5! -', 'D5+F5+Bb5 C5+F5+A5 A4+D5+F5! - A4+C5+D5! - - .',
];
const gallop = motif('D5', 'minor', 'beat'), sunnyGallop = motif('F5', 'major', 'beat');

export default song({
  id: 'title', title: 'Nine Lives and Counting',
  bpm: 132, swing: 0.64, key: 'D minor', space: 'club',
  tracks: {
    // rhythm section
    kit: { kit: 'brush', vol: 1.1 },
    snaps: { kit: 'hands', vol: 0.6, stem: 'music', rev: 0.3 }, // part of the tune, so they stay when the drums go
    bass: { inst: 'uprightBass', vol: 0.9 },
    comp: { inst: 'piano', vol: 0.4, pan: -0.35, voicing: 'rootless', range: 'C3 C5', vel: 78 },
    // colours
    toes: { inst: 'pizzicato', vol: 0.5, pan: 0.2, voicing: 'rootless', range: 'F3 F5' },
    cool: { inst: 'vibraphone', vol: 0.5, pan: 0.3, voicing: 'rootless', range: 'F3 D5', vel: 80 },
    // tunes
    sly: { inst: 'mutedTrumpet', vol: 1.25, stem: 'lead', pan: -0.08 },
    solo: { inst: 'vibraphone', vol: 0.9, stem: 'lead', pan: 0.15 },
    loud: { inst: 'trumpet', vol: 0.75, stem: 'lead', pan: -0.1 },
    shout: { inst: 'brass', vol: 0.62, stem: 'lead', pan: 0.12 },
    // last lap: the hook at full gallop
    chase: { inst: 'xylophone', vol: 0.6, stem: 'final', pan: 0.35 },
  },
  sections: {
    // Eight fingers, one bass and a plan.
    I: { bars: 4, play: {
      snaps: { snap: '. x . x' },
      bass: 'D2:4. D2:8 F2:4 G2:4 | Ab2:4. G2:8 F2:4 C2:4 | D2:4. D2:8 F2:4 G2:4 | Ab2:4. G2:8 E2:4 C#2:4',
      cool: { notes: '. | . | r:2 r:8 D5?:8 F5?:8 A5?:8 | *Bb7:4. *A7b9:8 -:2', vel: 70 },
      kit: { phat: '. | . | . x . x | . x . x', swish: '. | . | x . x . | x . x .', snare: '. | . | . | ........ ..oo' },
    } },

    // The tune, on tiptoe.
    A: { bars: 8, play: {
      sly: tiptoe,
      snaps: { snap: '. x . x' },
      bass: walk,
      toes: '. E5+A5^ . E5+A5^ | . | . E5+A5^ . E5+A5^ | . | . G5+Bb5^ . G5+Bb5^ | . | . | r:2 r:8 A4:8 C5:8 D5:8',
      cool: '. | r:4. *G9sus4:8 -:2 | . | r:4. *Bb9:8 -:2 | . | r:4. *A7#9:8 -:2 | *Dm6:1 | -:2 r:2',
      kit: { swish: 'x . x .', phat: '. x . x', kick: 'o . o . | o . . .' },
      chase: [gallop, '.', gallop, '.', gallop, '.', 'A5 C6 D6 - A5 C6 D6 - A5 C6 D6 F6 E6 D6 C6 A5', 'D6 - - - . . . . D6 . A5 . D6 - . .'],
    } },

    // Again, with the ride cymbal, a piano that comments, and the vibraphone shadowing the trumpet an octave up.
    A2: { bars: 8, like: 'A', play: {
      sly: ['(G#4)A4^ . (B4)C5^ .', 'D5:4. Db5:8 C5:4 A4:4', '(G#4)A4^ . (B4)C5^ .', 'F5{scoop}:4. E5:8 Eb5:4 D5:4',
        '(Eb5)E5^ . (C#5)D5^ .', 'C5:4. B4:8 C5:4 A4:4', 'A4:8 C5:8 D5:4 F4:4 E4^:4', 'D4{vib}:4. r:8 r:2'],
      solo: { notes: 'A5? . C6? . | . | A5? . C6? . | . | E6? . D6? . | . | . | r:4 r:8 A4:8 C5:8t D5:8t F5:8t A5:4', vel: 74 },
      comp: 'r:4. *Dm9^:8 r:4 *Dm9^:4 | r:4 *G9sus4:4. *G9sus4^:8 r:4 | r:4. *Dm9^:8 r:2 | *Bb9^:4 r:8 *Bb9:4. r:4 | r:4. *Em7b5^:8 r:4 *Em7b5^:4 | r:4 *A7#9:4. *A7b13^:8 r:4 | *Dm69^:4 r:2. | *Bb7^:4 *Bb7^:4 *A7#9!:4 r:4',
      cool: null, toes: null,
      kit: { ride: 'x.xx x.xx', phat: '. x . x', snare: '........ | ....o... | ........ | ..o..o.. | ........ | ....o..o | ........ | ..o. X.xX', kick: 'o . o .' },
    } },

    // Spotted!
    B: { bars: 8, play: {
      loud: [motif('F4', 'major', 'half'), 'C5 D5 F5 - C5 D5 A5 -', 'Bb5 A5 F5 - D5{fall} - - .', motif('F4', 'major', 'half'), 'r:4. A5!:8 -:4 G5:8 E5:8', 'C#5!{shake}:2. r:4'],
      shout: [...shoutBrass, ...shoutBrass.slice(0, 2), 'r:4. C#4+G4+C5+F5!:8 -:2', 'C#4+G4+A4+E5!{fall}:2. r:4'],
      comp: '*F69:4. *F69^:8 r:4 *D7#9^:4 | *G13^:4 r:8 *G13^:8 *C9:4. r:8 | *F69:4. *F69^:8 r:4 *F9^:4 | *Bb69^:4 r:8 *Bb69^:8 *Dm7:4. r:8 | *F69:4. *F69^:8 r:4 *D7#9^:4 | *G13^:4 r:8 *G13^:8 *C9:4. r:8 | r:4. *A7alt!:8 -:2 | *A7b13!:2. r:4',
      bass: 'F2 A2 C3 D3 | G2 B2 C3 E2 | F2 G2 A2 A2 | Bb2 Bb2 D3 A2 | F2 A2 C3 D3 | G2 B2 C3 Bb2 | A2:4. A2!:8 -:2 | A2!:4. E2:8 G2:4 C#2:4',
      kit: {
        ride: rep(6, 'x.xx x.xx') + ' | . | .', phat: rep(6, '. x . x') + ' | . | .', kick: rep(6, 'x . o .') + ' | ...X .... | X... ....',
        snare: '....o..o | ..o..x.. | ....o..o | ..x..xxx | ....o..o | ..o..x.x | ...X ..xx | X... .oxX', crash: 'X . . . | . | . | . | x . . . | . | ...x .... | x . . .',
      },
      chase: [sunnyGallop, 'G6 F6 D6 - C6 - - - G6 F6 D6 - C6 - - -', sunnyGallop, 'Bb6 A6 F6 - D6 - - - Bb6 A6 F6 - D6 - - -', sunnyGallop, 'G6 F6 D6 - C6 - - - G6 F6 D6 - C6 - - -', '. . . . . . C6 - - - - - . . . .', '.'],
    } },

    // Nothing to see here. The vibraphone improvises around a circle of fifths; listen for the motif hiding in bar 7.
    C: { bars: 8, play: {
      solo: [
        'r:8 D5 F5 A5 Bb5 A5 F5 D5', 'E5:4. C5:8 r:8 D5 E5 G5', 'A5:4. G5:8 E5:4 C5:4', 'D5:8 F5 A5 C6 Bb5:4. A5:8',
        'G5:8 E5 Bb4 D5 G5:4 r:4', 'r:8 C#5 E5 G5 Bb5 A5 G5 E5', 'r:8 A4 C5 D5:4. A4:8 C5:8', 'F5:4. E5:8 D5^:4 r:4',
      ],
      bass: 'G2 A2 Bb2 D3 | C3 Bb2 G2 E2 | F2 G2 A2 C3 | Bb2 A2 G2 F2 | E2 G2 Bb2 G2 | A2 B2 C#3 E3 | D3 C3 A2 F2 | Bb2 Ab2 A2 C#2',
      toes: { notes: 'r:4. *Gm9^:8 r:2 | r:4. *C13^:8 r:2 | r:4. *Fmaj9^:8 r:2 | r:4. *Bbmaj9^:8 r:2 | r:4. *Em7b5^:8 r:2 | r:4. *A7b9^:8 r:2 | r:4. *Dm9^:8 r:2 | *Bb7^:4 r:4 *A7b9^:4 r:4', vol: 0.8 },
      snaps: { snap: '. x . x' },
      kit: { ride: 'x.xx x.xx', phat: '. x . x', rim: '....x... | ........ | ....x... | ......x.', kick: 'o . . .' },
      chase: { notes: ['. A5 C6 D6 . . . . . A5 C6 F6 . . . .', '.'], vel: 80 },
    } },

    // The tune once more: a vibraphone plays it straight, and the trumpet answers from the shadows.
    A3: { bars: 8, like: 'A2', play: {
      solo: { notes: ['A4+A5 . C5+C6 .', 'D5+D6:4. Db5+Db6:8 C5+C6:4 A4+A5:4', 'A4+A5 . C5+C6 .', 'F5+F6:4. E5+E6:8 Eb5+Eb6:4 D5+D6:4', 'E5+E6 . D5+D6 .', 'C5+C6:4. B4+B5:8 C5+C6:4 A4+A5:4', 'A4+A5:4. G4+G5:8 F4+F5:4 E4+E5:4', 'D4+D5:2 r:2'], vol: 0.72 },
      sly: ['. | r:2 r:8 E4:8 F4:8 F#4:8', 'G4:2. r:4 | r:2 r:8 F4:8 A4:8 Bb4:8', '. | r:2 r:8 E4:8 G4:8 A4:8', 'C5?:4. B4?:8 A4?:4 r:4 | r:4 A4:8t C5:8t D5:8t F5!{fall}:4. r:8'],
      toes: '. E5+A5^ . E5+A5^ | . | . E5+A5^ . E5+A5^ | . | . G5+Bb5^ . G5+Bb5^ | . | . E5+A5^ . E5+A5^ | .',
    } },

    // The whole brass section again, now with claps, and a last look over the shoulder.
    B2: { bars: 8, like: 'B', play: {
      snaps: { clap: rep(6, '. x . x') + ' | . | .' },
      cool: { notes: ['C6? D6? F6? - C6? D6? A5? -', 'G5? F6? D6? - C6? - - -', 'C6? D6? F6? - C6? D6? A5? -', 'Bb5? A5? F6? - D6? - - -', 'C6? D6? F6? - C6? D6? A5? -', 'G5? F6? D6? - C6? - - -', '. | .'], vel: 84 },
    } },

    // Tail: the hook at half speed, bass alone, one raised eyebrow.
    T: { bars: 4, play: {
      sly: 'A4:8 C5:8 D5:2. | A4:8 C5:8 F5{vib}:2. | E5:8 D5:8 C5:4 A4:4. Ab4:8 | A4{fall}:2 r:2',
      cool: '*Dm6:1 | *Bbmaj7:1 | *Em7b5:2 *A7:2 | *Dm6^:4 r:2.',
      bass: 'D2:2 A2:4 F2:4 | Bb2:2 F2:4 D2:4 | E2:2 A2:2 | D2^:4 r:4 r:4 C#2:4',
      snaps: { snap: '. x . x | . x . x | . x . x | . x . X' },
      kit: { swish: 'x . x . | x . x . | x . x . | .', phat: '. x . x | . x . x | . x . x | . x . .' },
      chase: [gallop, gallop, 'E6 D6 C6 - A5 - - - E6 D6 C6 - A5 - - -', 'D6 . . . . . . . . . . . . . . .'],
    } },
  },
  intro: 'I',
  form: 'A A2 B C A3 B2 T',
});
