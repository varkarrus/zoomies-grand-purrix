// Breakfast Dash: gypsy swing in G major for guitars, fiddle, clarinet and everything in the cutlery drawer.
//
// The tune is a riff that leaves holes, and the crockery fills them: tink, tinka-tink. It is built so that the Zoomies motif, one step per
// bar, fits on top of it from beginning to end, but for most of the song nobody lets on. The fiddle plays the motif in the minor (B), the
// whole band shouts it twice as fast (D), and then both tunes are heard at the same time, a semitone higher (Q). After that there is a mug
// near the edge of a shelf.
import { motif, song } from '../sequencer.ts';

/** La pompe, the pump of a gypsy guitar: a soft strum, a dry one with an accent, a flick upwards into the next. One to three chords a bar. */
export const pompe = (bars: string): string => bars.split('|').map((bar) => {
  const [a, b = a, c = b] = bar.trim().split(/\s+/);
  return `*${a}@66:4 *${a}@104^:8 *${a}{up}@42^:8 *${b}@66:4 *${c}@104^:8 *${c}{up}@42^:8`;
}).join(' | ');
/** The second guitar only plays the dry strums. */
export const chick = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a, c = b] = bar.trim().split(/\s+/); return `. *${a}^ . *${c}^`; }).join(' | ');

export const chords = 'G6 | E7 | Am7 | D9 | Am7 Cm6 | G6 G#dim7 | A9 D7#5 D9';
export const riff = [
  'D5:4 E5:8 G5!:4 E5:8 D5:4', 'B4^:4 r:2.',
  'E5:4 F#5:8 A5!:4 F#5:8 E5:4', 'C5^:4 r:2.',
  'G5:4 A5:8 C6!:4 A5:8 G5 Eb5', 'D5:4. E5:8 F5:4 E5:4',
  'C#5:8 E5 G5 B5 Bb5!:4 A5:8 F#5',
];
const upbeat = 'G5^:4 r:4 r:8 B4 C5 C#5'; // the last bar, and the way into the next chorus
const tinkle = { ride: '. . x . x x . .', bell: '. . . . . . X .' }, clonk = { tomH: '. . x . . . . .', tomM: '. . . . x x . .', tomL: '. . . . . . X .' };
export const bars = (n: number, at: Record<number, string>): string => Array.from({ length: n }, (_, i) => at[i + 1] ?? '.').join(' | ');
const spoonRoll = '[Xoo] [xoo] [xoo] [xoo]';

export default song({
  id: 'kitchen', title: 'Hot Club de Fridge',
  bpm: 168, swing: 0.62, key: 'G major', space: 'club', reverb: 0.85,
  tracks: {
    // the rhythm section
    brushes: { kit: 'brush', vol: 1 },
    pots: { kit: 'kitchen', vol: 0.8 },
    bass: { inst: 'uprightBass', vol: 0.88 },
    pump: { inst: 'steelGuitar', vol: 0.5, pan: -0.42, voicing: 'open', range: 'D3 B4' },
    pump2: { inst: 'nylonGuitar', vol: 0.4, pan: 0.45, voicing: 'rootless', range: 'E3 B4' },
    // colours
    crockery: { kit: 'kitchen', vol: 1, stem: 'music', rev: 0.2 }, // finishes the tune's sentences, so it stays when the drums go
    toes: { inst: 'pizzicato', vol: 0.55, pan: 0.25, voicing: 'close', range: 'G3 G5' },
    musette: { inst: 'accordion', vol: 0.32, pan: 0.32, voicing: 'close', range: 'D4 D5' },
    kettle: { inst: 'riser', vol: 0.4, pan: -0.2 },
    // tunes
    reed: { inst: 'clarinet', vol: 1.45, stem: 'lead', pan: -0.12 },
    fiddle: { inst: 'violin', vol: 1, stem: 'lead', pan: 0.22 },
    django: { inst: 'steelGuitar', vol: 1.15, stem: 'lead', pan: 0.12 },
    lips: { inst: 'whistle', vol: 1.05, stem: 'lead', pan: 0.06 },
    band: { inst: 'accordion', vol: 0.58, stem: 'lead', pan: 0.08 },
    // last lap
    bottles: { inst: 'glockenspiel', vol: 0.75, stem: 'final', pan: 0.35 },
    drawer: { kit: 'kitchen', vol: 1, stem: 'final', fx: { drive: 0.3 } },
  },
  sections: {
    // Three notes and a tinkle. Three notes and a clonk. Everybody in.
    I: { bars: 4, play: {
      reed: ['D5:8 E5 G5!^:4 r:2', 'D5:8 E5 B5!^:4 r:2', 'A4{trill}:2 C5{trill}:2', 'D5{trill}:2 r:8 B4 C5 C#5'],
      fiddle: ['D5:8 E5 G5!^:4 r:2', 'D5:8 E5 B5!^:4 r:2', '.', '.'],
      pump: ['*G6^:4 *G6!^:4 r:2', '*E7^:4 *E7!^:4 r:2', pompe('Am7 D9 | D7#5 D7#5 D9')],
      bass: ['G2^:4 G2!^:4 r:2', 'E2^:4 E2!^:4 r:2', 'A2:2 D2:2', 'D2 E2 F#2 A2'],
      crockery: { ride: '. . . . x x . . | . | . | .', bell: '. . . . . . X . | . | . | .', tomH: '. | . . . . x . . . | . | .', tomM: '. | . . . . . x . . | . | .', tomL: '. | . . . . . . X . | . | .' },
      pots: { crash: 'x . . . | . | . | .', kick: 'x x . . | x x . . | x . . . | x . . .', rim: '. | . | x.xx x.xx | x.xx x.xx', hat: '. | . | x.xx x.xx | x.[xxx]x [xxx][xxx][xxx]x' },
      brushes: { snare: '. x . . | . x . . | . x . x | . x . x', swish: '. | . | x . x . | x . x .' },
    } },

    // The riff. The clarinet asks, the crockery answers.
    A: { bars: 8, play: {
      reed: [...riff, upbeat],
      crockery: { ride: bars(8, { 2: tinkle.ride, 8: '. . x x . . . .' }), bell: bars(8, { 2: tinkle.bell, 8: '. . . . X . . .' }), tomH: bars(8, { 4: clonk.tomH }), tomM: bars(8, { 4: clonk.tomM }), tomL: bars(8, { 4: clonk.tomL }) },
      pump: pompe(`${chords} | G6 D7`),
      bass: 'G2:2 D2:2 | E2:2 G#2:4 B2:4 | A2:2 E2:2 | D2:2 F#2:4 A2:4 | A2:2 C3:2 | B2:2 G#2:2 | A2:2 D2:2 | G2 B2 A2 F#2',
      brushes: { swish: 'x . x .', snare: '..x...x. | ..x...xo | ..x...x. | ..x.o.xo | ..x...x. | ..x..ox. | ..x...xo | ..x.oxxx', kick: 'o...o... | o...o..o | o...o... | o..oo...' },
      pots: { hat: 'x.xx x.xx | x.xx x.[xxx]x' },
      bottles: [
        'D6 E6 G6 - D6 E6 B6 -', 'D6 E6 G#6 - D6 E6 B6 -', 'C6 E6 A6 - C6 E6 B6 -', 'D6 F#6 B6 - A6 F#6 E6 D6',
        'E6 G6 B6 - Eb6 G6 A6 -', 'D6 G6 B6 - D6 G#6 B6 -', 'C#6 E6 G6 - C6 F#6 A6 -', 'G6 - B6 - D6 E6 D6 .',
      ],
      drawer: { hat: spoonRoll, snare: '.x.x .x.x' },
    } },

    // Again, and now the fiddle answers.
    A2: { bars: 8, like: 'A', play: {
      reed: ['(C#5)D5:4 E5:8 G5!:4 E5:8 D5:4', riff[1], '(D#5)E5:4 F#5:8 A5!:4 F#5:8 E5:4', ...riff.slice(3), 'G5^:4 r:2.'],
      fiddle: [
        '.', 'r:4 [E5 G#5 B5]:4 D6!:8 B5 G#5:4', '.', 'r:4 [F#5 A5 C6]:4 E6!:8 C6 A5:4',
        'E5:4 E5:8 A5:4 E5:8 Eb5 C5', 'B4:4. B4:8 D5:4 B4:4', 'A4:8 C#5 E5 G5 F#5:4 F#5:8 C5', 'B4^:4 r:8 B4 D5 F5 G#5 B5',
      ],
      crockery: { ride: bars(8, { 8: '. x x . . . . .' }), bell: bars(8, { 8: '. . . X . . . .' }) },
      pump: pompe(`${chords} | G6 G#dim7`), pump2: chick(`${chords} | G6 E7b9`),
      bass: 'G2 B2 D3 B2 | E2 G#2 B2 D3 | A2 C3 E3 C3 | D3 C3 A2 F#2 | A2 E2 C3 G2 | B2 D3 G#2 B2 | A2 C#3 D3 F#2 | G2 D3 B2 G#2',
      brushes: { swish: 'x . x .', snare: '..x..ox. | ..x...xo | ..x..ox. | ..x.o.[oxx]. | ..x..ox. | ..x...xo | ..x..oxo | ..x.o.[oxx][xxx]', kick: 'o...o..o | o...o... | o..oo... | o...o..o' },
    } },

    // Somewhere else for a moment: the fiddle in E minor, the bass walking, the motif in disguise. The clarinet repeats what it has heard.
    B: { bars: 8, play: {
      fiddle: [
        motif('E4', 'minor', 'half'), 'r:8 A4 C5 D#5 F#5 A5 C6 D#6', 'E6{vib}:4. B5:8 G#5:4 E5:4',
        motif('A4', 'minor', 'half'), 'r:8 C#5 E5 G5 B5!:4 A5:8 G5', 'F#5^:4 r:2.',
      ],
      reed: { notes: ['.', 'r:2 E4:8 G4 B4:4', 'A4{vib}:2. F#4:4', 'G4:2 G#4:2', 'A4:2 r:2', 'r:2 B4:8 D5 E5:4', 'E5:2 C#5:2', 'C5^:4 r:4 r:8 B4 C5 C#5'], vol: 0.85 },
      pump: [pompe('Am7 | Em9 | B7b9 | Em7 G#dim7 | Am7 | Em7 | A9'), '*D9!^:4 r:2.'],
      pump2: [chick('Am7 | Em9 | B7b9 | Em7 E7b9 | Am7 | Em7 | A9'), '*D9!^ . . .'],
      bass: 'A2 C3 E3 C3 | E3 D3 B2 G2 | F#2 A2 B2 D#3 | E3 D3 B2 G#2 | A2 E2 A2 C3 | E3 D3 B2 E2 | A2 C#3 E3 C#3 | D3!^ . . .',
      brushes: { ride: bars(8, { 1: 'x.xx x.xx', 2: '%', 3: '%', 4: '%', 5: '%', 6: '%', 7: '%', 8: 'x.......' }), phat: '. x . x | % | % | % | % | % | % | .', kick: 'o . o . | % | % | % | % | % | % | x . . .', snare: '....o... | ....o..o | ....o... | ..o.o.o. | ....o... | ....o..o | ....o.xx | X.......' },
      pots: { hat: bars(8, { 8: '. . x x [xxx] [xxx] x x' }), tomH: bars(8, { 8: '. . . . . x . .' }), tomL: bars(8, { 8: '. . . . . . . x' }) },
      crockery: { ride: bars(8, { 8: '. . x . x . . .' }), bell: bars(8, { 8: '. . . . . . X .' }) }, // somebody counts the guitarist in on a mug
      bottles: [
        'B5 D6 E6 - B5 D6 G6 -', 'F#6 E6 D6 - B5 - - -', 'D#6 F#6 A6 - F#6 A6 C7 -', 'B6 - G6 - E6 - B5 -',
        'E6 G6 A6 - E6 G6 C7 -', 'B6 A6 G6 - E6 - - -', 'C#6 E6 G6 - E6 G6 B6 -', 'F#6 . . . . . . .',
      ],
      drawer: { hat: spoonRoll, snare: '.x.x .x.x' },
    } },

    // The guitarist has waited long enough.
    G: { bars: 8, like: 'A', play: {
      django: [
        '[G4 B4 D5]:4 [E5 D5 B4]:4 G5!:4 D5:8 E5', 'F5!:8 E5 D5 B4 G#4 B4 D5 E5',
        '[A4 C5 E5]:4 [G5 E5 C5]:4 A5!:4 E5:4', 'F#5!:8 Eb5 C5 A4 F#4 A4 C5 Eb5',
        'E5!:4 C5:8 E5 Eb5!:4 C5:8 Eb5', 'D5:4. B4:8 [D5 F5 D5]:4 [B4 G#4 F4]:4',
        '[C#4 D4 D#4]:4 [E4 F4 F#4]:4 [G4 G#4 A4]:4 [A#4 B4 C5]:4', '[C#5 D5 G5]:4 r:8 D5 G5!^:4 r:4',
      ],
      fiddle: { notes: 'D5:1 | D5:1 | C5:1 | C5:1 | . | . | . | .', vel: 60, vol: 0.55 },
      reed: { notes: '. | . | . | . | E4:2 Eb4:2 | D4:1 | C#4:2 C4:2 | B3:4 r:2.', vel: 70, vol: 0.8 }, // the oldest inner voice there is, one semitone at a time
      crockery: null,
      pump: { notes: pompe(`${chords} | G6 G9`), vol: 0.85 },
      bass: 'G2 A2 B2 D3 | E3 D3 B2 G#2 | A2 E2 A2 C3 | D3 A2 F#2 D2 | A2 B2 C3 Eb3 | D3 B2 G#2 B2 | A2 E2 D2 F#2 | G2 B2 D3 F2',
      pots: { hat: 'x.xx x.xx | x.xx x.[xxx]x', rim: bars(8, { 4: '. . . . . . x .', 8: '. . x . . . x x' }) },
    } },

    // Meanwhile somebody puts the kettle on, whistling. Listen to the chopping board; and to the kettle.
    K: { bars: 8, play: {
      lips: [
        'r:4 E5:8 G5 A5:4 C6:4', 'Bb5{scoop}:4. G5:8 E5:2', 'r:4 D5:8 G5 B5:4 D6:4', 'D6{scoop}:4. B5:8 G#5:2',
        'r:4 A5:8 C6 E6:4 G6:4', 'G6{scoop}:4. Eb6:8 C6:2', 'r:4 B5:8 D6 B5:4 G5:4', 'A5:4. C6:8 D6{doit}:2',
      ],
      kettle: '. | . | . | . | . | . | . | D7:1',
      toes: [chick('C6 | C#dim7 | G6 | G#dim7 | Am7 | Cm6 | G6'), '*D7^:4 *D7^:4 *D7{roll}:2'],
      musette: { notes: '. | . | . | . | *Am7:1 | *Cm6:1 | *G6:1 | *D7:1', vol: [0.3, 0.5, 0.9, 1.6] },
      bass: 'C3:2 G2:2 | C#3:2 Bb2:2 | D3:2 B2:2 | E2:2 G#2:2 | A2:2 E2:2 | C3:2 Eb3:2 | D3:4 B2 G2 D2 | D2 D2 D2 F#2',
      pots: {
        rim: ['x.xx x.xx', 'x.xx x.x.', 'x.xx x.xx', 'x.xx ....', 'x.xx x.xx', 'x.xx x.x.', 'x.xx x.xx', 'x.xx x.xx'],
        ride: bars(8, { 2: '......x.', 4: '....x.x.', 6: '......x.' }), hat: bars(8, { 8: 'x x x x [xxx] [xxx] [xxx] [xxx]' }), kick: 'o . . . | o . . . | o . . . | o . . . | o . o . | o . o . | o . o . | x x x x',
      },
      brushes: { swish: 'x . x .', snare: bars(8, { 8: '. . . r' }) },
      bottles: ['.', '.', '.', '.', 'A5 C6 E6 - A5 C6 G6 -', 'G6 Eb6 C6 - A5 - - -', 'G5 B5 D6 - G5 B5 G6 -', 'F#5 A5 C6 D6 F#6 A6 C7 .'],
    } },

    // Breakfast is served: the motif, out loud. The last bar is a trap door into A flat.
    D: { bars: 8, play: {
      band: [
        'G4+B4+D5:8 A#4+C#5+E5 B4+D5+G5!:4 G#4+B4+D5:8 G#4+D5+E5 D5+G#5+B5!:4', 'C5+E5+A5:8 C5+E5+G5 A4+C5+E5!:4 F#4+C5+D5:4. r:8', '.', '.',
        'G4+B4+D5:8 A#4+C#5+E5 B4+D5+G5!:4 G#4+B4+D5:8 G#4+D5+E5 D5+G#5+B5!:4', 'A5+C6:8 C6+E6 C6+E6!:4 A5+D6:8 G5+C6 Eb5+A5:4', 'D5+F#5+B5:4. C#5+F#5+A5:8 B4+D5+G#5:4 D5+G#5+B5:4', 'C#5+G5+A5:4. G5+A5+C#6:8 F5+Bb5:4 Bb4+Db5+G5^:4',
      ],
      fiddle: [
        motif('G4', 'major', 'half'), 'r:4 [D5 G5 B5]:4 D6!:4 B5:8 F5', 'E5:8 G5 A5:4 A#5!:8 G5 E5:4',
        'D5:8 E5 G5:4 D5:8 E5 B5:4', 'C6:8 D6 E6!:4 D6:8 C6 A5:4', 'B5:4. A5:8 G#5:4 B5:4', 'A5:4. C#6:8 Bb5:4 G5:4',
      ],
      reed: ['.', '.', 'r:2 D4:8 G4 B4 D5', 'C5:4 E5:8 G5:4 E5:8 C#5 E5', '.', '.', 'D5:2 D5:2', 'C#5:2 r:8 C5 Db5 D5'],
      lips: { notes: [motif('G5', 'major', 'half'), '.', '.', 'D6:8 E6 G6:4 D6:8 E6 B6:4', '.', '.', '.'], vol: 0.6 },
      pump: pompe('G6 E7 | Am7 D9 | G6 G9 | C6 C#dim7 | G6 E7 | Am7 Cm6 | Bm7 E7 | A9 Eb9'), pump2: chick('G6 E7 | Am7 D9 | G6 G9 | C6 C#dim7 | G6 E7 | Am7 Cm6 | Bm7 E7 | A9 Eb9'),
      bass: 'G2 D3 E2 G#2 | A2 E2 D2 F#2 | G2 D2 B2 F2 | C3 E3 C#3 E3 | D3 B2 G#2 E2 | A2 C3 C3 Eb3 | F#2 B2 E2 G#2 | A2 C#3 Eb3 Bb2',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'x . o .', snare: '....o..o | ..o.o.x. | ....o..o | ..x.x.xx | ....o..o | ..o.o.x. | ....o..o | ..x.xxxX', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      pots: { snare: '.x.x .x.x', hat: 'x.xx x.xx' },
      bottles: [
        'D6 E6 G6 - D6 E6 B6 -', 'A6 G6 E6 - D6 - - -', 'D6 E6 G6 - D6 F6 B6 -', 'E6 G6 A6 - E6 G6 Bb6 -',
        'D6 E6 G6 - D6 E6 B6 -', 'C6 E6 A6 - C6 Eb6 G6 -', 'D6 F#6 B6 - D6 G#6 B6 -', 'C#6 G6 A6 - Db6 F6 Bb6 -',
      ],
      drawer: { hat: spoonRoll, ohat: '. x . x' },
    } },

    // And this is how it all fits together: the riff below, the motif on top.
    Q: { bars: 8, like: 'A2', transpose: 1, play: {
      reed: [riff[0], riff[1], 'E5:4 G5:8 A5!:4 G5:8 E5:4', ...riff.slice(3), 'G5^:4 r:2.'],
      fiddle: { notes: [motif('G5', 'major', 'bar'), motif('G5', 'major', 'bar')], vol: 1.05 },
      lips: { notes: [motif('G5', 'major', 'bar'), motif('G5', 'major', 'bar')], vol: 0.75 },
      crockery: { ride: bars(8, { 2: tinkle.ride, 8: tinkle.ride }), bell: bars(8, { 2: tinkle.bell, 8: tinkle.bell }), tomH: bars(8, { 4: clonk.tomH }), tomM: bars(8, { 4: clonk.tomM }), tomL: bars(8, { 4: clonk.tomL }) },
      musette: '*G6:1 | *E7:1 | *Am7:1 | *D9:1 | *Am7:2 *Cm6:2 | *G6:2 *G#dim7:2 | *A9:2 *D7#5:4 *D9:4 | *G6:2 *G7:2',
      pump: pompe(`${chords} | G6 G7`), pump2: chick(`${chords} | G6 G7`),
      bass: 'G2 B2 D3 B2 | E2 G#2 B2 D3 | A2 C3 E3 C3 | D3 C3 A2 F#2 | A2 E2 C3 G2 | B2 D3 G#2 B2 | A2 C#3 D3 F#2 | G2 D3 B2 G2',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'x . o .', snare: '....o..o | ..o.o.x. | ....o..o | ..x.x.xx | ....o..o | ..o.o.x. | ....o..o | ..x.x.xX', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      pots: { snare: '.x.x .x.x', hat: 'x.xx x.xx | x.xx x.[xxx]x' },
    } },

    // Nobody saw anything. (A mug. The edge of the shelf. One paw.)
    T: { bars: 4, play: {
      reed: { notes: [motif('G3', 'major', 'half'), '.', 'r:2 r:8 B4 C5 C#5'], vol: [0.8, 0.8, 1, 1] },
      pump: [pompe('G6 E7 | Am7 D9'), '*G6^:4 r:2.', '.'],
      bass: 'G2:2 E2:2 | A2:2 D2:2 | G2^:4 r:2. | r:2 D2:4 F#2:4',
      lips: ['.', '.', 'r:2. A6{fall}:4', '.'],
      crockery: { ride: '. | . | . x . x . . . . | .', crash: '. | . | . | X . . .', snare: '. | . | . | X . . .', ohat: '. | . | . | X x . .', bell: '. | . | . | . . x .' },
      brushes: { swish: 'x . x . | x . x . | . | .', snare: '. x . x | . x . x | . | ....x.xx', kick: 'o . o . | o . o . | . | .' },
      pots: { hat: 'x.xx x.xx | x.xx x.xx | . | .' },
      bottles: ['D6 E6 G6 - D6 E6 B6 -', 'A6 G6 E6 - D6 - - -', '.', 'r:2 r:8 B5 C6 C#6'],
      drawer: { hat: `${spoonRoll} | ${spoonRoll} | . | . . [xxx] [xxx]` },
    } },
  },
  intro: 'I',
  form: 'A A2 B G K D Q T',
});
