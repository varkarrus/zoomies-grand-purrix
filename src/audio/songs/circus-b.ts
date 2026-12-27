// Entrance of the Radiators: the music of the Cirque du Sommeil after midnight, on a steam organ that nobody is playing.
//
// It is the same music, note for note, apart from the notes that are not. The organ plays from a roll of cardboard with holes in it, so it
// never gets lost, but mice have been at the roll and nobody has been at the fire. When the steam goes, everything goes: first the speed,
// then the pitch (whole sections stand a few tenths of a semitone too low), then the high pipes, then the lot.
//
//   A1 A2   The galop at little more than half speed. The wrong notes are where the ear is surest: on the last note of a phrase.
//   X       The famous run. It gets as far as F sharp and sticks.
//   G1..G4  The gladiators come in, get slower, lie down. G4 is one chord, dying. Somebody screams.
//   Q       Dark. A musical box in the hay knows the Zoomies motif, in C minor. Something drips. Something else keeps time.
//   U1..U3  Shovelling. Nobody ever finds out who.
//   G5      The gladiators in the minor, with everything it has. The motif goes along on something that is certainly not a theremin, because the
//           cat who plays it has been missing since lap one.
//
// On the last lap the xylophone from the hall of mirrors joins in: the same tune, always a moment before the organ gets there.
import { galop, galopBass, galopChords, gladiators, pah } from './circus.ts';
import { motif, shift, song } from '../sequencer.ts';

const his = (bars: string | string[]): string => shift(bars, -4); // from C to A flat, as in the ring
/** What the mice have done: in bar `n` (from 1) this note is now that one. */
const eaten = (bars: string[], holes: [n: number, was: string, is: string][]): string[] => {
  const out = [...bars];
  for (const [n, was, is] of holes) { if (!out[n - 1].includes(was)) throw new Error(`circus-b: no ${was} in bar ${n}: ${out[n - 1]}`); out[n - 1] = out[n - 1].replace(was, is); }
  return out;
};
const galop2 = eaten(galop, [[2, 'Bb4^', 'B4'], [4, 'C5^', 'C#5'], [6, 'F5^:4 D5^', 'F5^:4 Db5'], [8, 'Bb5!', 'A5!'], [10, 'G5^', 'Gb5'], [12, 'Eb5^', 'E5'], [14, 'C5^ D5^', 'C5^ C5^'], [16, 'Eb5!^:4 r:2', 'E5!:4 Eb5:2']]);
const strain = eaten(gladiators.strain, [[4, 'E5^', 'Eb5^'], [6, 'C#5!:4_ D5', 'C#5!:4_ C#5'], [8, 'A5:4_ G5', 'A5:4_ G#5']]);
/** The same in C minor. He wrote so many semitones that it takes only a handful of changes. */
const dark = eaten([...gladiators.strain, ...gladiators.second], [[4, 'E5^ D#5_ E5', 'Eb5^ D5_ Eb5'], [8, 'G5', 'Ab5'], [12, 'E5^ D#5_ E5', 'Eb5^ D5_ Eb5'], [16, 'G5:4 r:2.', 'G5:4 G5!:8 G5! Gb5!:4 D5!']]);
const minorChords = (from: string): string => from.replaceAll('E3', 'Eb3').replaceAll('B3+E4', 'Bb3+Eb4');
const first8 = (x: string[]): string[] => x.slice(0, 8);

export default song({
  id: 'circus-b', title: 'Entrance of the Radiators',
  bpm: 168, key: 'Eb major', space: 'hall', reverb: 1.05,
  tracks: {
    // the drums are bolted to the organ and hang on the same steam
    drum: { kit: 'orchestra', vol: 0.62, human: 2 },
    clock: { kit: 'toy', vol: 0.7, stem: 'music', pan: 0.35, human: 2 },
    pedal: { inst: 'pipeOrgan', vol: 0.88, pan: -0.05, human: 2 },
    pah: { inst: 'coldCalliope', vol: 0.74, pan: -0.25, voicing: 'close', range: 'C4 C5', gate: 0.5 },
    steam: { inst: 'downer', vol: 0.42, pan: 0.2 }, coal: { inst: 'riser', vol: 0.42, pan: -0.2 },
    air: { inst: 'windHowl', vol: 0.4, pan: 0.1 },
    // tunes
    organ: { inst: 'coldCalliope', vol: 1.05, stem: 'lead', pan: 0.06 },
    low: { inst: 'coldCalliope', vol: 0.55, stem: 'lead', pan: -0.12 },
    box: { inst: 'musicBox', vol: 1.05, stem: 'lead', pan: 0.2, rev: 0.5 },
    ghost: { inst: 'theremin', vol: 0.75, stem: 'lead', pan: -0.2, rev: 0.45 },
    cat: { inst: 'meow', vol: 0.55, stem: 'lead', pan: -0.4, rev: 0.6 },
    // last lap: the mirror
    mirror: { inst: 'xylophone', vol: 0.95, stem: 'final', pan: -0.3, late: -80 },
    rattle: { kit: 'toy', vol: 0.85, stem: 'final', pan: 0.3 },
  },
  sections: {
    // The boiler. One pipe, then the wrong one, then all right.
    I: { bars: 4, play: {
      coal: 'F6:1 | . | . | G6:1', air: { notes: 'Eb3:1 | -:1 | -:1 | Bb3:1', vol: [0.4, 1] },
      organ: '. | r:2 Bb4!:8 r r:4 | r:4 B4:8 r Bb4!:4 r | Bb4:8 C5 E5:4 r D5',
      pah: '. | . | . | . *Bb7^ . *Bb7^', pedal: '. | . | Eb2?:1 | Bb1:2 Bb1:2',
      drum: { snare: '. | . | ...x .... | ..x. ..x.', kick: '. | x... .... | .... .x.. | x . x .' }, clock: { woodL: '. | . | x . x . | x . x x' },
    } },

    A1: { bars: 8, play: {
      organ: first8(galop2), low: { notes: first8(galop2), oct: -1, vol: 0.8 },
      pedal: first8(galopBass), pah: pah(galopChords.split('|').slice(0, 8).join('|')),
      drum: { kick: 'x . x .', snare: '..x. ..x. | ..x. ..xo | ..x. ..x. | ..x. .xo.' }, clock: { woodH: '. x . x', guiro: '. | . | . | . . . x' },
      steam: '. | . | . | . | . | . | . | r:2 C7?:2',
      mirror: galop.slice(0, 8), rattle: { claves: '..xx ..xx', shaker: 'xoxo xoxo' },
    } },
    A2: { bars: 8, bpm: 164, transpose: -0.15, play: {
      organ: galop2.slice(8), low: { notes: galop2.slice(8), oct: -1, vol: 0.8 },
      pedal: galopBass.slice(8), pah: [pah(galopChords.split('|').slice(8).join('|')), '*Bb7^ *Edim^ *Eb^ .'],
      drum: { kick: 'x . x . | x . x . | x . x . | x . . x', snare: '..x. ..x. | ..x. ..xo | ..x. .x.. | ..x. xo..' }, clock: { woodH: '. x . x', guiro: '. | . | . | . . . x' },
      steam: '. | . | . | r:2 D7?:2 | . | . | . | r:2 C7:2',
      mirror: galop.slice(8), rattle: { claves: '..xx ..xx', shaker: 'xoxo xoxo' },
    } },

    // The fanfare, the run, the roll of cardboard, the mouse.
    X: { bars: 4, bpm: 152, transpose: -0.2, play: {
      organ: his(['G5!:2. G5:8 G5', 'G4 G#4 A4 A#4 B4 C5 C#5 D5', 'D#5 E5 F5 F#5 F5 F#5 F5 F#5', 'F5:8 F#5 F5 F#5 F5!:4 B4']),
      low: his(['G4!:2. G4:8 G4', '. | . | .']), pedal: his('G2:1 | G2:1 | G2:1 | G2:2. G2:4'),
      pah: his('F4+G4+B4:1 | F4+G4+B4:1 | . F4+G4+B4^ . F4+G4+B4^ | . F4+G4+B4^ . F4+G4+D5^'),
      drum: { snare: 'r | r | x.x. x.x. | x.x. x...', kick: 'X | . | x... .... | x... x...', crash: 'x | . | . | .', vol: 0.7 }, clock: { woodL: '. | . | .... xxxx | xxxx ..x.' }, // the cog that goes over the same tooth
      steam: '. | . | . | r:4 F7:2.',
      mirror: his(['.', gladiators.climb, '.']), rattle: { shaker: 'xoxo xoxo' },
    } },

    G1: { bars: 8, play: {
      organ: his(first8(strain)), low: { notes: his(first8(strain)), oct: -1, vol: 0.7 },
      pedal: his(first8(gladiators.bass)), pah: { notes: his(first8(gladiators.chords)), oct: 1 },
      drum: { kick: 'x . x .', snare: '..x. ..x. | ..x. ..xo | ..x. ..x. | ..x. .xo.', crash: 'x | . | . | . | . | . | . | .' }, clock: { woodH: '. x . x' },
      mirror: his(first8(gladiators.strain)), rattle: { claves: '..xx ..xx', shaker: 'xoxo xoxo' },
    } },
    G2: { bars: 4, bpm: 150, transpose: -0.3, play: {
      organ: his(strain.slice(8)), low: { notes: his(strain.slice(8)), oct: -1, vol: 0.7 },
      pedal: his(gladiators.bass.slice(8)), pah: { notes: his(gladiators.chords.slice(8)), oct: 1 },
      drum: { kick: 'x . x . | x . . x', snare: '..x. ..x. | ..x. .x..' }, clock: { woodH: '. x . x', guiro: '. | . . . x' }, steam: '. | . | . | r:2 E7:2',
      mirror: his(gladiators.strain.slice(8)), rattle: { claves: '..xx ..xx', shaker: 'xoxo xoxo' },
    } },
    G3: { bars: 4, bpm: 122, transpose: -0.8, play: {
      organ: { notes: his(['D#5:4 D#5^:8 D#5^ F#5:4_ B4', 'G5^:8 A5^ G5^ F#5^ E5:4_ A#4', 'B5!:4 B5:8 A5 B5:4 r', 'B5:8 r Bb5 r A5:4 r']), vol: [1, 1, 0.8] },
      pedal: his(['B2 . B2 .', 'E3 . E3 .', 'B2 . . B2', 'B2:4 r Bb2:2']), pah: { notes: his(['. F#3+B3+D#4^ . F#3+B3+D#4^', '. G3+B3+E4^ . G3+B3+E4^', '. D#3+F#3+B3 . .', '. . D3+F3+A3 .']), oct: 1 },
      drum: { kick: 'x . x . | x . . x | x . . . | x . . .', snare: '..x. ..x. | ..x. .x.. | .... x... | .' }, clock: { woodH: '. x . x | . x . . | . x . . | . . x .' }, steam: '. | . | r:2 D7:2 | C7:1',
      mirror: his(gladiators.first), rattle: { claves: '..x. ..x. | ..x. .... | x... .... | .', shaker: 'x.x. x.x. | x.x. x... | . | .' },
    } },
    G4: { bars: 2, bpm: 84, transpose: -1.4, play: {
      organ: { notes: 'Eb5+G5+Bb5{fall}:1 | .', vol: [1.1, 0.7] }, low: 'Bb3{fall}:1 | .', pedal: { notes: 'Eb2:1 | -:4 r:2.', vol: [1, 0.3] }, pah: { notes: 'G4+Db5{fall}:1 | .', vol: 1.2 },
      steam: 'C7:1 | .', cat: '. | r:4 C6!{fall}:2 r:4', drum: { kick: 'x | . . . .' }, clock: { crash: '. | . . . x' },
      rattle: { shaker: 'o | .' },
    } },

    // Lights out. It is only a box, and only a tap.
    Q: { bars: 8, bpm: 138, play: {
      box: [motif('C5', 'minor', 'bar').replace(/\| G5 - - -$/, '| F#5 - - -'), motif('C5', 'minor', 'bar').replace(/^G5 Bb5 C6 -/, 'G5 Bb5 B5 -')],
      air: { notes: 'C4:1 | -:1 | Ab3:1 | -:1 | F3:1 | -:1 | G3:1 | -:1', vol: [0.7, 1.1, 0.8, 1.2] },
      pedal: { notes: 'C2:1 | . | Ab2:1 | . | F2:1 | . | G2:1 | .', vel: 50, vol: 0.8 },
      ghost: { notes: '. | . | . | . | . | r:2 >Eb5:2 | >D5:1 | >B4:1', vol: [0, 0.3, 0.5, 0.6] },
      clock: { woodH: 'x . . .', woodL: '. . x .', rim: '. | . . . x' }, drum: { tri: '. . . o | . | . o . . | .', kick: '. | . | . | . | . | . | o . . . | o . o .' },
      mirror: { notes: 'G5^? Eb5^? C5^? Eb5^?', vol: 0.7 }, rattle: { claves: '..o. ..o.' },
    } },

    // Somebody shovels. The pipes come back from the bottom, and from below.
    U1: { bars: 2, bpm: 112, transpose: -1, play: {
      coal: 'C6:2 C6:2 | D6:2 D6:2', low: 'Bb3:4 C4 Eb4:2 | Bb3:4 C4 G4:2', pedal: 'Eb2:2 Eb2:2', clock: { guiro: 'x . x .', shaker: '..xx ..xx' }, drum: { kick: 'x . . . | x . x .' }, rattle: { shaker: 'xoxo xoxo' },
    } },
    U2: { bars: 2, bpm: 136, transpose: -0.5, play: {
      coal: 'E6:2 E6:2 | F6:2 F6:2', low: 'Bb3:4 C4 Eb4:2 | Bb3:4 C4 G4:2', organ: { notes: 'Bb4:4 C5 Eb5:2 | Bb4:4 C5 G5:2', vol: 0.7 }, pedal: 'Eb2:2 Eb2:2', pah: '. *Eb^ . *Eb^', clock: { guiro: 'x . x .', shaker: '..xx ..xx' }, drum: { kick: 'x . x .', snare: '.... ..x. | ..x. ..xx' }, rattle: { shaker: 'xoxo xoxo' },
    } },
    U3: { bars: 2, bpm: 160, transpose: -0.1, play: {
      coal: 'G6:1 | A6:1', organ: { notes: his(gladiators.climb), vol: 0.8 }, low: { notes: his(gladiators.climb), oct: -1 }, pedal: his('G2:2 G2:2 | G2 G2 G2 G2'), pah: { notes: his('G3+B3+F4:1 | . G3+B3+F4^ G3+B3+F4^ G3+D4+F4^'), oct: 1 },
      drum: { snare: 'r | r', kick: 'x . x . | x x x x', vol: [0.35, 0.8] }, mirror: his(gladiators.climb), rattle: { shaker: 'xoxo xoxo' },
    } },

    // And the show goes on. There is applause, but nobody is sitting there.
    G5: { bars: 16, bpm: 172, play: {
      organ: { notes: his(dark), vol: 1.1 }, low: { notes: his(dark), oct: -1, vol: 0.9 },
      ghost: { notes: his([motif('C4', 'minor', 'bar').replaceAll(' C5 -', ' >C5 -'), 'D4 F4 >G4 - | D4 F4 >B4 - | Ab4 G4 >F4 - | >D4:2. r:4', motif('C4', 'minor', 'bar'), 'A4 C5 >D5 -', 'G4 Bb4 >Eb5 -', '>D5:2. >C5:4', '>B4:4 r:2.'].join(' | ')), vol: 1.2 },
      pedal: his([...gladiators.bass, ...gladiators.bassSecond.slice(0, 3), 'G2:4 G2!:8 G2! F2!:4 D2!']), pah: { notes: his(minorChords([...gladiators.chords, ...gladiators.chordsSecond].join(' | '))), oct: 1 },
      drum: { kick: 'x . x . | x . x . | x . x . | x . x x', snare: '..x. ..x. | ..x. ..xo | ..x. ..x. | ..x. oxxx', crash: ['x | . | . | . | . | . | . | .', 'x | . | . | . | . | . | . | x'] },
      clock: { woodH: '. x . x', guiro: '. | . | . | . . . x' }, steam: '. | . | . | . | . | . | . | r:2 E7?:2 | . | . | . | . | . | . | . | r:2 E7:2',
      mirror: his(dark), rattle: { claves: '..xx ..xx', shaker: 'xoxo xoxo', clap: 'x.xx x.x.' },
    } },
  },
  intro: 'I',
  form: 'A1 A2 X G1 G2 G3 G4 Q U1 U2 U3 G5',
});
