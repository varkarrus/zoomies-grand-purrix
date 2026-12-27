// Cirque du Sommeil: a galop in E flat, much too fast, for a circus band that wants to get home.
//
//   A   The galop. Its last four bars are the Zoomies motif twice, first in the wrong key and then in the right one; nobody notices at this speed.
//   B   The strong man, in C minor, on the trombone. He lifts a chord. The clowns behind him do not take it seriously.
//   F   Then the band throws the notes away and plays the piece that everybody has been thinking of anyway: Julius Fucik, "Entrance of the
//       Gladiators", op. 68, 1897. Twelve bars of fanfare and chromatic runs, then the first strain, once through each of its endings, note for
//       note from the piano reduction of 1897, in its own note values. It is printed in C and stands here in A flat. That is where a march goes
//       for its trio, and it is also the way home: his second ending closes on the fifth, which is our E flat.
//   G2  Second time round the horns and trombones have the Zoomies motif against it. It fits over his four bars of C major without a scratch.
//       When he goes to the dominant, it goes along.
//   S   The greatest nap on earth: the galop at half speed on a music box, over somebody large who snores (in by trombone, out by whistle).
//   R   Somebody treads on a tail. Up the stairs in semitones, two bars of his run, and
//   Z   everything at once: the galop in the woodwinds, the motif in the trumpets, and both have always been the same tune.
//
// One bar is two steps of the horse. 288 quarters a minute sounds like a printing error, but it was the usual speed: the animals set it.
import { harmony, motif, shift, song } from '../sequencer.ts';

/** His notes as printed, in C, so that they can be compared. The octave below is played by whoever has a hand free. */
export const gladiators = {
  /** Bars 1 to 12: the call three times, one step higher each time, and what tumbles down or climbs up in between. */
  call: 'E5!:2. E5:8 E5 | E5!:2. E5:8 E5 | E5:1 | -:1 | F#5!:2. F#5:8 F#5 | F#5!:2. F#5:8 F#5 | F#5:1 | -:1 | G5!:2. G5:8 G5 | G5!:2. G5:8 G5 | . | .',
  tumble: '. | . | E4 Eb4 D4 Db4 C4 B3 Bb3 A3 | Ab3 G3 Gb3 F3 E3 Eb3 D3 C#3 | . | . | F#4 F4 E4 Eb4 D4 Db4 C4 B3 | Bb3 A3 Ab3 G3 F#3 F3 E3 D#3 | . | . | . | .',
  climb: 'G4 G#4 A4 A#4 B4 C5 C#5 D5 | D#5 E5 F5 F#5 G5 G#5 A5 B5',
  /** The first strain without its last four bars, and the two ways it can end. */
  strain: [
    'C6^:4 B5^ Bb5^:8 B5^ Bb5^ A5^', 'Ab5^:4 G5^ F#5!_ G5', 'A5^:4 Ab5^ G5^:8 Ab5^ G5^ F#5^', 'F5^:4 E5^ D#5_ E5',
    'G5:8 r F5^ F5^ C#5!:4_ D5', 'G5:8 r F5^ F5^ C#5!:4_ D5', 'B4_:8 C5_ C#5_ D5_ D#5_ E5_ F5_ F#5_', 'G5_:8 G#5_ A5_ B5 A5:4_ G5',
    'C6^:4 B5^ Bb5^:8 B5^ Bb5^ A5^', 'Ab5^:4 G5^ F#5!_ G5', 'A5^:4 Ab5^ G5^:8 Ab5^ G5^ F#5^', 'F5^:4 E5^ D#5_ E5',
  ],
  first: ['D#5:4 D#5^:8 D#5^ F#5:4_ B4', 'G5^:8 A5^ G5^ F#5^ E5:4_ B4', 'B5!^:4 B5!^:8 B5!^ B5!^:4 B5!^', 'B5^:8 B5^ B5^ B5^ B5^ B5^ B5!:4'],
  second: ['D5:4 D5^:8 D5^ A5:4_ D5', 'Eb5:4 Eb5^:8 Eb5^ Bb5!:2', 'B5^:8 D6^ C#6^ C6^ B5:4 A5', 'G5:4 r:2.'],
  /** The left hand. */
  bass: [
    'C3 . G2 .', 'C3 . G2 .', 'C3 . G2 .', 'C3 . G2 .', 'B2 . G2 .', 'B2 . G2 .', 'D3 . G2 .', 'D3 . G2 .', 'C3 . G2 .', 'C3 . G2 .', 'C3 . G2 .', 'C3 . G2 .',
  ],
  bassFirst: ['B2 . B2 .', 'E3 . E3 .', 'B2!:4 B2!:8 B2! B2!:4 B2!', 'B2:8 Bb2 A2 Ab2 G2 F#2 F2 D2'],
  bassSecond: ['D3 . D3 .', 'C#3 . C#3 .', 'D3 . D3 .', 'G2:4 G2!:8 G2! G2! F2! E2! D2!'],
  chords: [
    ...['C', 'C', 'C', 'C'].fill('. C3+E3+G3^ . C3+E3+G3^'), ...['G', 'G', 'G', 'G'].fill('. F3+G3+B3^ . F3+G3+B3^'), ...['C', 'C', 'C', 'C'].fill('. C3+E3+G3^ . C3+E3+G3^'),
  ],
  chordsFirst: ['. F#3+B3+D#4^ . F#3+B3+D#4^', '. G3+B3+E4^ . G3+B3+E4^', 'D#3+F#3+B3!^:4 D#3+F#3+B3!^:8 D#3+F#3+B3!^ D#3+F#3+B3!^:4 D#3+F#3+B3!^', '.'],
  chordsSecond: ['. F#3+A3+C4^ . F#3+A3+C4^', '. G3+Bb3+Eb4^ . G3+Bb3+Eb4^', '. G3+B3+D4^ . F#3+C4+D4^', 'G3+B3+D4^ . . .'],
};
/** From C, where he wrote it, down to A flat. */
const his = (bars: string | string[]): string => shift(bars, -4);
/** The motif against his strain: as it is over the tonic, bent over the dominant, and polite during the cadence. */
const counter = [motif('C4', 'major', 'bar'), 'D4 F4 G4 - | D4 F4 B4 - | A4 G4 F4 - | D4:2. r:4', motif('C4', 'major', 'bar')];

/** The galop itself. The left hand of a galop never does anything else. */
export const galop = [
  'Eb5!^:4 G4^:8 Bb4^ Eb5^:4 G4^:8 Bb4^', 'Eb5:8 F5 G5 F5 Eb5^:4 Bb4^', 'C5!^:4 Ab4^:8 C5^ F5^:4 Ab4^:8 C5^', 'F5:8 G5 Ab5 G5 F5^:4 C5^',
  'Bb4^:8 C5^ D5^:4 Bb4^:8 C5^ Ab5!:4', 'G5:8 F5 D5^:4 F5^:4 D5^', 'Eb5:8 D5 Eb5 F5 G5^:4 Eb5^', 'Bb5!:4 r:4 Bb4:8 C5 D5^:4',
  'Eb5!^:4 G4^:8 Bb4^ Eb5^:4 G4^:8 Bb4^', 'Eb5:8 F5 G5 A5 Bb5^:4 G5^', 'C6!^:4 Ab5^:8 C6^ Bb5^:4 G5^:8 Bb5^', 'Ab5^:4 F5^:8 Ab5^ G5^:4 Eb5^',
  motif('F4', 'major', 'half').split('|')[0], 'G5:8 F5 D5^:4 C5^ D5^', 'Bb4:8 C5 Eb5:4 Bb4:8 C5 G5:4', 'F5:8 D5 Eb5!^:4 r:2',
];
export const galopBass = [
  'Eb2 . Bb2 .', 'Eb2 . Bb2 .', 'F2 . C3 .', 'F2 . C3 .', 'Bb1 . F2 .', 'Bb1 . F2 .', 'Eb2 . Bb1 .', 'Bb1:4 Bb1 C2 D2',
  'Eb2 . Bb2 .', 'Eb2 . Db3 .', 'Ab2 . G2 .', 'F2 . Eb2 .', 'F2 . C3 .', 'Bb2 . F2 .', 'Eb2 . Bb1 .', 'Bb1 Eb2 . .',
];
/** Chords on the off-beats, one or two to the bar. */
export const pah = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `. *${a}^ . *${b}^`; }).join(' | ');
export const galopChords = 'Eb | Eb | Fm | Fm | Bb7 | Bb7 | Eb | Bb7 | Eb | Eb7 | Ab Eb | Bb7 Eb | F7 | Bb7 | Eb';
const lastPah = '*Bb7^ *Eb^ . .';

const boom = 'x . x .', chick = '.x.x .x.x', horse = '..x. ..x. | ..x. ..xo | ..x. ..x. | ..x. oxxx';
/** Fourteen bars of the same, with something extra in every fourth. */
const most = (bar: string, fourth = bar): string => Array.from({ length: 14 }, (_, i) => (i % 4 === 3 ? fourth : bar)).join(' | ');
/** The off-beats of a band that is nearly asleep. */
const doze = (chords: string): string => chords.split('|').map((c) => `. *${c.trim()}^ *${c.trim()}^ .`).join(' | ');
/** Half a motif per stair; then his run, moved to where it lands on the first note of the finale. */
const stair = (tonic: string): string => motif(tonic, 'major', 'half').split('|')[0];
const run4 = shift(gladiators.climb, -2);
const bars = (n: number, at: Record<number, string>): string => Array.from({ length: n }, (_, i) => at[i + 1] ?? '.').join(' | ');

export default song({
  id: 'circus', title: 'Send in the Cats',
  bpm: 288, key: 'Eb major', space: 'club', reverb: 0.95,
  tracks: {
    // the drummer has one foot, two hands and a box of toys
    drum: { kit: 'orchestra', vol: 0.62 },
    toys: { kit: 'toy', vol: 0.65, pan: 0.2 },
    gag: { kit: 'brush', vol: 0.9, stem: 'music', pan: -0.2 },
    // the band
    tuba: { inst: 'tuba', vol: 1.25 },
    pah: { inst: 'horn', vol: 0.95, pan: -0.3, voicing: 'triad', range: 'Bb3 Bb4', gate: 0.4 },
    cart: { inst: 'accordion', vol: 0.62, pan: 0.35, voicing: 'close', range: 'D4 D5', gate: 0.4 },
    snore: { inst: 'trombone', vol: 0.7, pan: 0.15 },
    // tunes
    cornet: { inst: 'trumpet', vol: 1, stem: 'lead', pan: -0.06 },
    second: { inst: 'trumpet', vol: 0.55, stem: 'lead', pan: -0.28 },
    reed: { inst: 'clarinet', vol: 0.8, stem: 'lead', pan: 0.2 },
    picc: { inst: 'flute', vol: 0.6, stem: 'lead', pan: 0.28 },
    bones: { inst: 'xylophone', vol: 0.5, stem: 'lead', pan: 0.12 },
    bone: { inst: 'trombone', vol: 1.05, stem: 'lead', pan: 0.12 },
    horns: { inst: 'horn', vol: 0.8, stem: 'lead', pan: -0.2 },
    box: { inst: 'musicBox', vol: 1, stem: 'lead', rev: 0.4 },
    slide: { inst: 'whistle', vol: 0.6, stem: 'lead', pan: -0.25, rev: 0.3 },
    // last lap: the steam organ on its cart has caught up with the band
    steam: { inst: 'calliope', vol: 0.8, stem: 'final', pan: 0.3 },
    parade: { kit: 'orchestra', vol: 0.75, stem: 'final', pan: -0.2 },
  },
  sections: {
    // Ladies and gentlemen. The drum roll is longer than the acrobat would like.
    I: { bars: 8, play: {
      cornet: 'Bb4:4 Bb4:8 Bb4 Eb5!:2 | Bb4:4 Bb4:8 Bb4 G5!:2 | F5:4 F5:8 F5 Eb5:4 C5 | Bb4!:1 | . | . | . | r:2 Bb4:8 C5 D5:4',
      second: 'G4:4 G4:8 G4 Bb4!:2 | G4:4 G4:8 G4 Eb5!:2 | C5:4 C5:8 C5 Ab4:4 Ab4 | F4!:1 | . | . | . | .',
      bone: 'Eb3:1 | Eb3:1 | F3:1 | Bb3!:1 | . | . | r:2 Bb3:4 >E3:4 | .',
      slide: '. | . | . | . | r:2. F5:4 | >D7:2. >C6:4 | . | .',
      tuba: 'Eb2:1 | Eb2:1 | F2:1 | Bb1:1 | . | . | . | Bb1:4 Bb1 C2 D2',
      drum: { snare: 'X.xx x... | X.xx x... | X.xx x.x. | X... .... | r | r | . | ..x. xxxx', kick: 'X . x . | X . x . | X . x . | X . . . | . | . | . | x . x .', crash: '. | . | . | X . . . | . | . | . | .', vol: [1, 1, 1, 0.8, 0.5, 1, 1, 1] },
      gag: { splash: bars(8, { 7: '. . . X' }), cow: bars(8, { 7: '. . . x' }) }, // it was only a very small acrobat
    } },

    // The galop. The first time the cornet has it, and the horse is still walking on its toes.
    A: { bars: 16, play: {
      cornet: { notes: galop, vol: 1.45 }, reed: { notes: galop, vol: 1.15 },
      bones: { notes: bars(16, { 4: 'r:2 F5:8 Ab5 C6:4', 6: 'r:2 F5:8 D5 Bb4:4', 8: 'r:4 Bb5:8 Bb5 Bb5:4 r', 16: 'r:2 G5:8 G5 G5:4' }), vol: 1.2 },
      picc: { notes: '. | r:2 G6:8 F6 Eb6:4 | . | r:2 Ab6:8 G6 F6:4 | . | . | . | Bb6{trill}:2 r:2 | . | r:2 Bb6:8 A6 G6:4 | . | . | . | . | Eb6{trill}:1 | D6:8 F6 Eb6:4 r:2' },
      tuba: galopBass, pah: [pah(galopChords), lastPah], cart: [pah(galopChords), lastPah],
      drum: { kick: boom, snare: horse, crash: bars(16, { 1: 'x . . .', 9: 'x . . .' }) },
      toys: { woodH: bars(16, { 16: '. . x x' }), hat: chick },
      steam: ['Eb6{trill}:1 | G6:8 F6 Eb6 F6 G6:4 Bb6 | F6{trill}:1 | Ab6:8 G6 F6 G6 Ab6:4 C6', 'D6:8 F6 Bb5 F6 D6 F6 Bb5 F6 | Bb6:8 F6 D6 F6 Bb6 F6 D6 F6 | Eb6:8 D6 Eb6 F6 G6 F6 G6 Ab6 | Bb6:4 r:4 Bb6:8 Ab6 F6 D6', 'Eb6{trill}:1 | G6:8 F6 Eb6 F6 G6:4 Db6 | C6:8 Eb6 Ab6:4 Bb6:8 G6 Eb6:4 | D6:8 F6 Ab6:4 G6:8 Bb6 G6:4', 'A6{trill}:1 | Ab6:8 F6 D6 F6 Bb6:4 D6 | G6{trill}:1 | D6:8 F6 G6:4 r:2'],
      parade: { snare: 'xoxx xoxx', tamb: '. x . x' },
    } },

    // The strong man. Each time he has lifted something, somebody small runs off with it.
    B: { bars: 16, play: {
      bone: [
        'G3:4. C4:8 Eb4!:2', 'D4:8 C4 B3 C4 G3:2', 'G3:4. B3:8 D4!:2', 'Eb4:8 D4 C#4 D4 B3:2', 'G3:4. B3:8 F4!:2', 'Eb4:8 D4 C4 D4 B3:4 G3', 'Eb4!:4. D4:8 C4:4 G3', 'C3!:2 r:2',
        'C4:4. F4:8 Ab4!:2', 'G4:8 F4 E4 F4 C4:2', 'C4:4. Eb4:8 G4!:2', 'F4:8 Eb4 D4 Eb4 C4:2', 'D4:4 F#4 A4!{shake}:2', 'Ab4!:4 F#4 D4 C4', 'B3:4 D4 >G4{fall}:2', '.',
      ],
      reed: ['.', 'r:2 G5:8 F#5 G5:4', '.', 'r:2 G5:8 F#5 G5:4', '.', '.', '.', 'r:4 G4:8 C5 Eb5 G5 C6:4', '.', 'r:2 C6:8 B5 C6:4', '.', 'r:2 G5:8 F#5 G5:4', '.', '.', '.', 'D5:8 F5 Bb4 F5 D5 F5 Ab5 F5'],
      picc: ['.', 'r:2 Eb6:8 D6 Eb6:4', '.', 'r:2 D6:8 C#6 D6:4', '.', '.', '.', 'r:4 G5:8 C6 Eb6 G6 C7:4', '.', 'r:2 Ab6:8 G6 Ab6:4', '.', 'r:2 Eb6:8 D6 Eb6:4', '.', '.', 'r:4 G6!^:4 r:2', '.'],
      bones: ['.', 'r:2 Eb5:8 D5 Eb5:4', '.', 'r:2 D5:8 C#5 D5:4', '.', '.', '.', 'r:4 G5:8 C6 Eb6 G6 C7:4', '.', 'r:2 Ab5:8 G5 Ab5:4', '.', 'r:2 Eb5:8 D5 Eb5:4', '.', '.', '.', 'D5:8 F5 Bb4 F5 D5 F5 Ab5 F5'],
      tuba: ['C2 . G2 .', 'C2 . G2 .', 'D2 . G2 .', 'G2 . D2 .', 'B1 . G2 .', 'G1 . B1 .', 'C2 . G1 .', 'C2 . . .', 'F2 . C2 .', 'F2 . C2 .', 'C2 . G2 .', 'Eb2 . C2 .', 'D2 . A2 .', 'Ab2 . D2 .', 'G2 . G2 .', 'Bb1 . Bb2 .'],
      pah: [pah('Cm | Cm | G7 | G7 | G7 | G7 | Cm'), '*Cm^ . . .', pah('Fm | Fm | Cm | Cm | D7 | D7b5 | G7 | Bb7')],
      cart: [pah('Cm | Cm | G7 | G7 | G7 | G7 | Cm'), '*Cm^ . . .', pah('Fm | Fm | Cm | Cm | D7 | D7b5 | G7 | Bb7')],
      drum: { kick: 'X . x .', snare: '..x. ..x. | ..x. ..xo', crash: bars(16, { 1: 'x . . .', 8: 'x . . .', 9: 'x . . .' }), tomL: bars(16, { 7: 'x . x .', 14: 'x . x .' }) },
      toys: { hat: chick }, gag: { cow: bars(16, { 15: '. x . .' }), woodH: bars(16, { 2: '. . x x', 4: '. . x x', 10: '. . x x', 12: '. . x x' }) },
      steam: ['G5 Eb5 C5 Eb5 G5 Eb5 C5 Eb5', 'G5 Eb5 C5 Eb5 G5 F#5 G5 .', 'G5 D5 B4 D5 G5 D5 B4 D5', 'F5 D5 B4 D5 G5 F#5 G5 .', 'F5 D5 B4 D5 F5 D5 B4 D5', 'F5 D5 B4 D5 G5 F5 D5 B4', 'Eb5 G5 C6 G5 Eb5 G5 C6 G5', 'C6 . . . . . . .', 'Ab5 F5 C5 F5 Ab5 F5 C5 F5', 'Ab5 F5 C5 F5 C6 B5 C6 .', 'G5 Eb5 C5 Eb5 G5 Eb5 C5 Eb5', 'G5 Eb5 C5 Eb5 G5 F#5 G5 .', 'A5 F#5 D5 F#5 A5 F#5 D5 F#5', 'Ab5 F#5 D5 F#5 Ab5 F#5 D5 C5', 'B4 D5 G5 D5 B4 D5 G5 D5', 'F5 Ab5 D5 F5 Bb5 Ab5 F5 D5'],
      parade: { snare: 'xoxx xoxx', tamb: '. x . x' },
    } },

    // 1897. Everybody knows it by heart, which is the only reason it is together.
    F: { bars: 12, play: {
      cornet: his(gladiators.call), second: { notes: his(gladiators.call), oct: -1 }, reed: { notes: [his(gladiators.call).split('|').slice(0, 10).join('|'), his(gladiators.climb)], vel: 100 },
      picc: { notes: ['. | . | . | . | . | . | . | . | . | .', his(gladiators.climb)], oct: 1 }, bones: { notes: ['. | . | . | . | . | . | . | . | . | .', his(gladiators.climb)], vol: 1.3 },
      bone: his(gladiators.tumble), horns: { notes: his(gladiators.tumble), vol: 0.7 },
      cart: [bars(8, {}), his('F4+G4+B4{roll}:1 | F4+G4+B4{roll}:1 | F4+G4+B4{roll}:1'), his('. F4+G4+B4^ F4+G4+B4^ F4+G4+D5^')], pah: [bars(8, {}), his('G3+B3+F4:1 | G3+B3+F4:1 | G3+B3+F4:1'), his('. G3+B3+F4!^ G3+B3+F4!^ G3+D4+F4!^')],
      tuba: [bars(8, {}), his('G2:1 | G2:1 | G2:1 | G2!^:4 r:2.')],
      drum: { snare: [bars(8, { 1: '.... ..xx', 2: '.... ..xx', 3: 'x...', 5: '.... ..xx', 6: '.... ..xx', 7: 'x...', 8: '. . r .' }), 'r | r | r | x.x. x.x.'], kick: ['X | X | . | . | X | X | . | . | X | X | . | X...'], crash: 'X | . | . | . | X | . | . | . | X | . | . | .' },
      steam: { notes: [his(gladiators.call).split('|').slice(0, 10).join('|'), his(gladiators.climb)] },
    } },
    G1: { bars: 16, play: {
      cornet: his([...gladiators.strain, ...gladiators.first]), reed: { notes: his([...gladiators.strain, ...gladiators.first]), vol: 0.8 },
      picc: { notes: his([...gladiators.strain, ...gladiators.first]), oct: 1, vol: 0.85 }, bones: his([...gladiators.strain, ...gladiators.first]),
      tuba: his([...gladiators.bass, ...gladiators.bassFirst]), bone: his([bars(15, {}), gladiators.bassFirst[3]]),
      pah: { notes: his([...gladiators.chords, ...gladiators.chordsFirst]), oct: 0 }, cart: { notes: his([...gladiators.chords, ...gladiators.chordsFirst]), oct: 1 },
      drum: { kick: [most('x . x .'), 'X . X X', 'X . . .'], snare: [most('..x. ..x.', '..x. ..xo'), 'X.XX X.X.', 'x.x. x.X.'], crash: bars(16, { 1: 'X . . .', 9: 'x . . .', 15: 'X . . .' }) },
      toys: { hat: chick },
      steam: his([...gladiators.strain, ...gladiators.first]), parade: { snare: 'xoxx xoxx', tamb: '. x . x' },
    } },
    G2: { bars: 16, like: 'G1', play: {
      cornet: his([...gladiators.strain, ...gladiators.second]), second: { notes: his([...gladiators.strain, ...gladiators.second]), oct: -1, vol: 0.8 }, reed: { notes: his([...gladiators.strain, ...gladiators.second]), vol: 0.8 },
      picc: { notes: his([...gladiators.strain, ...gladiators.second]), oct: 1, vol: 0.85 }, bones: his([...gladiators.strain, ...gladiators.second]),
      horns: his([...counter, 'A4 C5 D5 -', 'G4 Bb4 Eb5 -', 'D5:2. C5:4', 'B4:4 r:2.']),
      bone: his([shift(counter, -12), 'A3 C4 D4 -', 'G3 Bb3 Eb4 -', 'D4:2. C4:4', 'G3:4 G3!:8 G3! G3! F3! E3! D3!']),
      tuba: his([...gladiators.bass, ...gladiators.bassSecond]), pah: { notes: his([...gladiators.chords, ...gladiators.chordsSecond]), oct: 0 }, cart: { notes: his([...gladiators.chords, ...gladiators.chordsSecond]), oct: 1 },
      drum: { kick: [most('x . x .'), 'x . x .', 'X . . .'], snare: [most('..x. ..xo', '..x. oxxx'), '..x. ..x.', 'X.XX XXXX'], crash: bars(16, { 1: 'X . . .', 9: 'X . . .', 14: '. . X .' }), ohat: '. x . x' },
      steam: { notes: his([motif('C5', 'major', 'half'), motif('C5', 'major', 'half'), 'D5 F5 G5 - D5 F5 B5 - | A5 G5 F5 - D5 - - - | G5 G#5 A5 A#5 B5 C6 C#6 D6 | F6 E6 D6 C6 B5 A5 G5 -', motif('C5', 'major', 'half'), motif('C5', 'major', 'half'), 'A5 C6 D6 - A5 C6 F#6 - | G5 Bb5 Eb6 - G5 Bb5 G6 - | B5 D6 G6 - F#6 - D6 - | G6:4 r:2.']) },
    } },

    // Sommeil. The elephant (four cats) lies down in the middle of the ring, and the band finds that it is tired, too.
    S: { bars: 16, play: {
      box: 'Eb5:2 G4:4 Bb4 | Eb5:2 G4:4 Bb4 | Eb5:4 F5 G5 F5 | Eb5:2 Bb4:2 | C5:2 Ab4:4 C5 | F5:2 Ab4:4 C5 | F5:4 G5 Ab5 G5 | F5:2 C5:2 | Bb4:4 C5 D5:2 | Bb4:4 C5 Ab5:2 | G5:4 F5 D5:2 | F5:2 D5:2 | Bb4:4 C5 Eb5:2 | Bb4:4 C5 G5:2 | F5:2 D5:2 | .',
      snore: { notes: 'Bb2?:2 >Eb3:2 | . | . | . | Ab2?:2 >F3:2 | . | . | . | Bb2?:2 >F3:2 | . | . | . | Bb2?:2 >G3:2 | . | . | .' },
      slide: { notes: '. | . | Bb6?:2 >Eb6:2 | . | . | . | C7?:2 >F6:2 | . | . | . | Bb6?:2 >D6:2 | . | . | . | . | .', vol: 0.8 },
      tuba: { notes: 'Eb2^:4 r:2. | Bb1^:4 r:2. | Eb2^:4 r:2. | Bb1^:4 r:2. | F2^:4 r:2. | C2^:4 r:2. | F2^:4 r:2. | C2^:4 r:2. | Bb1^:4 r:2. | F2^:4 r:2. | Bb1^:4 r:2. | F2^:4 r:2. | Eb2^:4 r:2. | Eb2^:4 r:2. | Bb1^:4 r:2. | .', vel: 60 },
      cart: { notes: [doze('Eb | Eb | Eb | Eb | Fm | Fm | Fm | Fm | Bb7 | Bb7 | Bb7 | Bb7 | Eb | Eb | Bb7'), '.'], vel: 55, vol: 0.9 },
      drum: { tri: 'x . . . | . . x .', rim: 'o . . . | .', vol: 0.7 },
      steam: { notes: 'r:2 G6^?:4 Bb6^? | r:2 G6^?:4 Bb6^? | . | . | r:2 Ab6^?:4 C7^? | r:2 Ab6^?:4 C7^? | . | . | r:2 F6^?:4 Bb6^? | r:2 F6^?:4 Bb6^? | . | . | r:2 G6^?:4 Bb6^? | r:2 G6^?:4 Bb6^? | . | .', vol: 0.5 },
    } },

    // A tail, a foot, and up through the tent roof in semitones.
    R: { bars: 8, play: {
      cornet: [...['Eb4', 'E4', 'F4', 'F#4', 'G4', 'Ab4'].map(stair), run4],
      reed: [...['Eb4', 'E4', 'F4', 'F#4', 'G4', 'Ab4'].map(stair), run4],
      picc: { notes: [bars(4, {}), stair('G4'), stair('Ab4'), run4], oct: 1 }, bones: { notes: [bars(6, {}), run4], oct: 1 },
      tuba: 'Eb2 . Eb2 . | E2 . E2 . | F2 . F2 . | F#2 . F#2 . | G2 . G2 . | Ab2 . Ab2 . | Bb1 . Bb1 . | Bb1 Bb1 Bb1 Bb1',
      pah: pah('Eb | E | F | F# | G | Ab | Bb7 | Bb7'), cart: { notes: [pah('Eb | E | F | F# | G | Ab'), '*Bb7{roll}:1', '*Bb7{roll}:1'], vol: [0.6, 1.6] },
      drum: { snare: 'r', kick: 'x . x . | x . x . | x . x . | x . x . | x . x . | x . x . | x x x x | x x x x', crash: 'X | . | . | . | . | . | . | .', vol: [0.35, 1.15] },
      gag: { cow: bars(8, { 1: 'x . . .' }) },
      steam: { notes: ['Eb', 'E', 'F', 'F#', 'G', 'Ab'].map((c) => `*${c}{roll}:1`).join(' | ') + ' | F6:8 F#6 G6 G#6 A6 A#6 B6 C7 | Bb6{trill}:1', vol: [0.3, 1] },
    } },

    // The grand finale. Above, the motif, one step to a quarter; below it the galop, which was cut to fit from the beginning.
    Z: { bars: 16, like: 'A', play: {
      cornet: { notes: [motif('Eb4', 'major', 'bar'), motif('Bb3', 'major', 'bar'), motif('Eb4', 'major', 'bar'), ...galop.slice(12)], vel: 104 },
      second: { notes: [harmony([motif('Eb4', 'major', 'bar'), motif('Bb3', 'major', 'bar'), motif('Eb4', 'major', 'bar')], 'Eb major', -2), harmony(galop.slice(12), 'Eb major', -2)], vol: 1.1 },
      horns: { notes: [motif('Eb4', 'major', 'bar'), motif('Bb3', 'major', 'bar'), motif('Eb4', 'major', 'bar'), 'A4:1 | Ab4:1 | G4:1 | F4:4 G4!^ r:2'], vol: 0.8 },
      reed: { notes: galop, vol: 1.1 }, picc: { notes: galop, oct: 1, vol: 1.1 }, bones: { notes: galop, oct: 1 },
      bone: ['Eb3:4 G3 Bb3 Eb4 | Bb3:4 G3 Eb3 r | Ab3:4 C4 F4 C4 | Ab3:4 F3 D3 r', 'Bb3:4 D4 F4 D4 | Bb3:4 Ab3 F3 D3 | G3:4 Bb3 Eb4 Bb3 | Bb3:4 r Bb3:8 C4 D4:4', 'Eb4:4 Bb3 G3 Bb3 | Eb4:4 Db4 Bb3 G3 | C4:4 Ab3 Bb3 G3 | F3:4 Ab3 G3 Eb3', 'A3{shake}:1 | Bb3:4 C4 D4 F4 | G4:2 Eb4:4 Bb3 | D4:4 Eb4!^ r:2'],
      pah: [pah('Eb | Eb | Fm | Bb7 | Bb7 | Bb7 | Eb | Bb7 | Eb | Eb7 | Ab Eb | Bb7 Eb | F7 | Bb7 | Eb'), lastPah], cart: [pah('Eb | Eb | Fm | Bb7 | Bb7 | Bb7 | Eb | Bb7 | Eb | Eb7 | Ab Eb | Bb7 Eb | F7 | Bb7 | Eb'), lastPah],
      tuba: [...galopBass.slice(0, 3), 'Bb2 . F2 .', ...galopBass.slice(4)],
      drum: { kick: boom, snare: '..x. ..xo | ..x. oxxx', ohat: '. x . x', crash: bars(16, { 1: 'X . . .', 5: 'x . . .', 9: 'X . . .', 13: 'x . . .', 16: '. X . .' }) },
    } },

    // Going home, with a stumble. The last run is the horse coming in again.
    T: { bars: 8, play: {
      cornet: 'Bb4:8 C5 Eb5:4 E5:8 G5 Bb5:4 | A5:8 G5 Eb5:4 D5:8 F5 Ab5:4 | G5!^:4 r:2. | . | . | . | G5:4 Eb5 F5 D5 | Eb5!^:4 r Bb4:8 C5 D5:4',
      reed: 'Bb4:8 C5 Eb5:4 E5:8 G5 Bb5:4 | A5:8 G5 Eb5:4 D5:8 F5 Ab5:4 | G5!^:4 r:2. | . | . | . | Bb5:4 G5 Ab5 F5 | G5!^:4 r Bb4:8 C5 D5:4',
      picc: '. | . | r:4 G6^ Bb6^ r | . | . | . | Eb6:4 Bb5 D6 Bb5 | Eb6!^:4 r:2.',
      bone: 'G3:2 C4:2 | A3:2 Ab3:2 | G3!^:4 r:2. | r:2 D4{fall}:2 | r:2 G3{fall}:2 | >E2:1 | G3:4 Eb3 Bb3 Ab3 | G3!^:4 r:2.',
      bones: '. | . | r:4 G5^ Bb5^ r | . | G6:8 F6 Eb6 D6 C6 Bb5 Ab5 G5 | F5:8 Eb5 D5 C5 Bb4 Ab4 G4 F4 | . | Eb5!^:4 r Bb5:8 C6 D6:4',
      tuba: 'Eb2 . C2 . | F2 . Bb1 . | Eb2 . . . | . | . | E1:1 | Bb1 . Bb1 . | Eb2 . Bb1 .',
      pah: 'r:4 *Eb^ r *C7^ | r:4 *F7^ r *Bb7^ | *Eb^:4 r:2. | . | . | . | r:4 *Eb^ r *Bb7^ | *Eb^:4 r:2 *Bb7^:4', cart: 'r:4 *Eb^ r *C7^ | r:4 *F7^ r *Bb7^ | *Eb^:4 r:2. | . | . | . | r:4 *Eb^ r *Bb7^ | *Eb^:4 r:2 *Bb7^:4',
      drum: { kick: 'x . x . | x . x . | X . . . | . | . | X . . . | x . x . | X . x .', snare: '..x. ..x. | ..x. ..x. | X... .... | . | . | . | ..x. ..x. | X.x. xxxx', crash: bars(8, { 6: '. . X .', 8: 'X . . .' }) },
      gag: { cow: bars(8, { 3: '. x x .' }), tomH: bars(8, { 5: 'xx.. ....' }), tomM: bars(8, { 5: '..xx ....' }), tomL: bars(8, { 5: '.... xxxx' }), splash: bars(8, { 6: '. . . x' }) },
      steam: { notes: 'Bb5:8 C6 Eb6:4 E6:8 G6 Bb6:4 | A6:8 G6 Eb6:4 D6:8 F6 Ab6:4 | G6!^:4 r:2. | . | . | . | Bb5:8 C6 Eb6 G6 D6 F6 Bb6 Ab6 | G6!^:4 r:2.' },
      parade: { snare: 'xoxx xoxx | xoxx xoxx | X... .... | . | . | . | xoxx xoxx | X.x. xxxx' },
    } },
  },
  intro: 'I',
  form: 'A B F G1 G2 S R Z T',
});
