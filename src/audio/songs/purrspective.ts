// Purrspective: the Zoomies motif as an Escher print, in 7/8 and E major.
//
//   A A2  The motif walks for a bar (two steps, two steps, three) and then runs for a bar. A second voice does the same a bar later, so
//         one of them always walks while the other runs. In A2 two more voices do it upside down. It all fits because the motif only
//         knows five notes, and those five never argue. Over all this somebody sings: the violin, who has not noticed a thing.
//   S Z   Penrose stairs. Bass, harp, strings and tune climb a whole octave in S and descend one in Z, while the top of every layer fades
//         out and the next one fades in at the bottom: after twelve bars of climbing we are exactly where we started. The flute hangs on to
//         the banister: its long notes are always the last of the old floor and the first of the new one.
//   M     Upside down: the bass has the tune, the music box has the bass line, the kick drum falls on the wrong side of the beat, and the
//         violin sings what it sang before in a mirror, up for down, note for note, over the very same chords.
//   B     Perspective: the music box repeats the same three notes eight times, and every time they stand on a different floor.
//   D     The picture in the picture: the motif in sixteenths, in eighths, in quarters and in halves, all at once.
// The kick keeps counting quarters across the bar lines. Every two bars it is right again.
import { deg, rep, shift, song } from '../sequencer.ts';

const walk = ["5:4 6:4 1':4.", "5:4 6:4 3':4.", "2':4 1':4 6:4.", '5:4 6:4 5:4.'];
const run = ["3' 2' 1' 6 5 6 1'", "5' 3' 2' 1' 2' 1' 6", "1' 2' 3' 5' 3' 2' 1'", "5 6 1' 2' 3' 5' 6'"];
const walkDown = ['6:4 5:4 3:4.', '6:4 5:4 1:4.', '2:4 3:4 5:4.', '6:4 5:4 6:4.'];
const runDown = ['1 2 3 5 6 5 3', '6, 1 2 3 2 3 5', '3 2 1 6, 1 2 3', '6 5 3 2 1 6, 5,'];
const first = (tonic: string, w = walk, r = run): string => deg(tonic, w.flatMap((b, i) => [b, r[i]]));
const second = (tonic: string, w = walk, r = run): string => deg(tonic, w.flatMap((b, i) => [r[(i + 3) % 4], b]));

export const chords = ['E69', 'C#m7', 'Amaj9', 'F#m9', 'Dmaj9', 'A69', 'E/G#', 'B9sus4'], ceiling = ['E69', 'C#m7', 'A69', 'F#m7', 'Dmaj9', 'A69', 'Emaj7/G#', 'B9sus4']; // the same from below: nothing that rubs against the mirror
/** The D chord without its D, which the bass has anyway: up here it would rub against the C sharp. */
const floating = (c: string): string => `*${c === 'Dmaj9' ? 'F#m7' : c}`;
/** What the choir sings above them: two chords that differ in a single note. Only the floor moves. */
const halo = '*E6 | *E6 | *E6 | *F#7sus4 | *F#7sus4 | *F#7sus4 | *E6 | *F#7sus4';
const riff = [
  "E2 . B2 . E3 F#3 B2", 'C#2 . G#2 . C#3 E3 G#2', 'A1 . E2 . A2 B2 E2', 'F#2 . C#3 . F#3 . C#3',
  'D2 . A2 . D3 E3 A2', 'A1 . E2 . A2 C#3 E2', 'G#1 . E2 . G#2 B2 E2', 'B1 . F#2 . B2 C#3 F#2',
];

/** What the violin sings in A2, and what it sees in the mirror: every step up is a step down, turning around the fifth. */
const song2 = ['r:4 B4:4 E5:4.', 'D#5:4. B4:8 G#4:4.', 'C#5:2 B4:4.', 'A4:4 G#4:8 A4 C#5:4.', 'F#5:4. E5:8 C#5:4.', 'B4:4 E5:4 A5{vib}:4.', 'G#5:2 F#5:8 E5:4', 'F#5{vib}:2 r:4.'];
const mirror = ['r:4 B4:4 F#4:4.', 'G#4:4. B4:8 D#5:4.', 'A4:2 B4:4.', 'C#5:4 D#5:8 C#5 A4:4.', 'E4:4. F#4:8 A4:4.', 'B4:4 F#4:4 C#4{vib}:4.', 'D#4:2 E4:8 F#4:4', 'E4{vib}:2 r:4.'];

/** Six flights of two bars, each a whole tone above (or below) the one before: together an octave. */
const rise = (flight: string, step: number): string => Array.from({ length: 6 }, (_, k) => shift(flight, k * step)).join(' | ');
const up = (tonic: string, flight: string): string => rise(deg(tonic, flight), 2), down = (tonic: string, flight: string): string => rise(deg(tonic, flight), -2);
/** The motif in quarters: each of its bars takes two of ours, and is exactly the same shape. */
const slow = ["5_:2 6_:4.", "-:8 1'_:2.", "5_:2 6_:4.", "-:8 3'{vib}:2.", "2'_:2 1'_:4.", '-:8 6_:2.', '5:2 -:4.', '-:2 -:8 r:4'];
const climb = `${walk[0]} | ${walk[1]}`, descend = '6:4 5:4 3:4. | 6:4 5:4 2:4.';
/** The banister. Going up, the fifth of each floor waits until it is the seventh of the next chord and then gives way by a semitone; going down, every floor ends with a sigh. */
const hangOn = '3:4 5:2_ -:8 | -:4. 6:8 5:4.', sigh = '5:4 3:2 -:8 | 4:8 3 2{vib}:2 -:8';
const gone = { notes: '.', vol: 0 }; // for a layer that has faded out: otherwise its last notes would ring on at full volume
const steps = (a: string, b: string): string => [a, b].map((x) => `${x}! ${x}? ${x} ${x}? ${x}! ${x}? ${x}?`).join(' | ');

export default song({
  id: 'purrspective', title: 'Every Way Is Up',
  bpm: 140, meter: '7/8', key: 'E major', space: 'dream', reverb: 0.6, echo: { beats: 1.5, feedback: 0.35, tone: 3000 },
  tracks: {
    beat: { kit: 'electro', vol: 0.95 },
    wood: { kit: 'hands', vol: 0.75 },
    bass: { inst: 'fingerBass', vol: 0.85 }, bass2: { inst: 'fingerBass', vol: 0.85 },
    marimba: { inst: 'marimba', vol: 0.8, pan: 0.3 },
    // the mirror images
    celesta: { inst: 'celesta', vol: 0.42, pan: -0.55, echo: 0.15 }, kalimba: { inst: 'kalimba', vol: 0.42, pan: 0.6 },
    glass: { inst: 'glassPad', vol: 0.4, voicing: 'open', range: 'E3 G#4' },
    ooh: { inst: 'choirOoh', vol: 0.4, voicing: 'open', range: 'G#3 G#5' },
    // the stairs: the same instrument in several octaves, and nobody notices who leaves
    harp: { inst: 'harp', vol: 0.55, pan: -0.3 }, harp2: { inst: 'harp', vol: 0.55, pan: -0.3 },
    strings: { inst: 'strings', vol: 0.4, pan: 0.2 }, strings2: { inst: 'strings', vol: 0.4, pan: 0.2 },
    horn: { inst: 'horn', vol: 0.5, pan: 0.15 },
    box: { inst: 'musicBox', vol: 1.02, stem: 'lead', pan: -0.12, echo: 0.22 },
    box2: { inst: 'musicBox', vol: 1.02, stem: 'lead', pan: -0.12, echo: 0.22 }, box3: { inst: 'musicBox', vol: 1.02, stem: 'lead', pan: -0.12, echo: 0.22 },
    ocarina: { inst: 'ocarina', vol: 1.09, stem: 'lead', rev: 0.35 },
    violin: { inst: 'violin', vol: 1.28, stem: 'lead' }, flute: { inst: 'flute', vol: 0.61, stem: 'lead', pan: 0.2 },
    // last lap: somebody has found the short cut
    dash: { inst: 'xylophone', vol: 0.42, stem: 'final', pan: 0.4 },
    paws: { kit: 'hands', vol: 0.55, stem: 'final' },
  },
  sections: {
    I: { bars: 4, play: {
      marimba: { notes: deg('E3', ["5, 6, 1 2 3 5 6", "1 2 3 5 6 1' 2'", "3 5 6 1' 2' 3' 5'", "6 1' 2' 3' 5' 6' 1''"]), vol: [0.8, 1.1] },
      box: ['.', deg('E4', "5, 6, 1 2 3 5 6"), deg('E4', "1 2 3 5 6 1' 2'"), deg('E4', "3 5 6 1' 2' 3' 5'")],
      glass: '*A69 | *B9sus4 | *Amaj9 | *B9sus4',
      bass: 'A1:4 A1:4 A2:4. | B1:4 B1:4 B2:4. | A1:4 A1:4 A2:4. | B1:4 B1:4 B2:8 F#2 D#2',
      wood: { claves: 'x.x.x..', shaker: '. | . | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo' },
      beat: { kick: '. | . | x.x.x.x | .x.x.xx', snare: '. | . | . | ......xx.xxxxx', crash: 'o | . | . | .' },
    } },

    // Two voices, one tune.
    A: { bars: 8, play: {
      box: first('E4'), marimba: second('E3'),
      glass: chords.map(floating),
      bass: 'E2:4 B2:4 E3:4. | C#2:4 G#2:4 C#3:4. | A1:4 E2:4 A2:4. | F#2:4 C#3:4 F#2:4. | D2:4 A2:4 D3:4. | A1:4 E2:4 A2:4. | G#1:4 E2:4 G#2:4. | B1:4 F#2:4 B2:8 A2 F#2',
      wood: { claves: 'x.x.x..', shaker: '..x...x...x.x.', congaL: '. | ......x', congaH: '. | ....x..' },
      beat: { kick: 'x...x.. | .x...x.', snap: '..x...x | ...x...', hat: '4.4.4.4 | .4.4.4.', snare: '. | . | . | .....oo | . | . | . | ........o.oxxx' },
      dash: first('E5'),
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },

    // Four voices, one tune.
    A2: { bars: 8, play: {
      violin: song2,
      box: { notes: first('E4'), vol: 0.75 }, marimba: second('E3'), celesta: first('E5', walkDown, runDown), kalimba: second('E4', walkDown, runDown),
      glass: chords.map(floating),
      ooh: { notes: halo, vol: [0.4, 1] },
      bass: riff,
      wood: { claves: 'x.x.x..', shaker: 'x.o.x.o.x.o.o. | o.x.o.x.o.x.o.', congaL: '......x | .....xx', congaH: '...x... | ..x....' },
      beat: { kick: 'x.x.x.x | .x.x.x.', clap: '..x...x | ...x...', hat: '..5...5...5... | 5...5...5...5.', ohat: '. | . | . | ......x | . | . | . | ......x', snare: '. | . | . | .......o..o.xx | . | . | . | ..o..o..xxoxxX', crash: 'x | . | . | . | . | . | . | .' },
      dash: first('E5'),
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },

    // Up.
    S: { bars: 12, play: {
      box3: { notes: up('E3', climb), vol: [0, 0.7] }, box: { notes: up('E4', climb), vol: [0.7, 1, 0.7] }, box2: { notes: up('E5', climb), vol: [0.7, 0] },
      flute: { notes: ['.', '.', '.', '.', ...up('E4', hangOn).split(' | ').slice(4)], vol: [1, 1, 1.5, 1.2] },
      harp: { notes: up('E3', "1 3 5 1' 3' 5' 1'' | #1 3 5 6 #1' 3' 5'"), vol: [1, 0.7, 0] }, harp2: { notes: up('E2', "1 3 5 1' 3' 5' 1'' | #1 3 5 6 #1' 3' 5'"), vol: [0, 0.7, 1] },
      strings: { notes: rise('B3+E4+G#4 | B3+F4+G#4', 2), vol: [1, 0.7, 0] }, strings2: { notes: rise('B2+E3+G#3 | B2+F3+G#3', 2), vol: [0, 0.7, 1.3] },
      bass: { notes: up('E2', steps('1', '#1')), vol: [1, 0.8, 0] }, bass2: { notes: up('E1', steps('1', '#1')), vol: [0, 0.8, 1] },
      wood: { claves: 'x.x.x..', shaker: 'x.o.x.o.x.o.o. | o.x.o.x.o.x.o.' },
      beat: {
        kick: rep(2, '. | .') + ' | x...x.. | .x...x. | x...x.. | .x...x. | x.x.x.x | .x.x.x. | x.x.x.x | .x.x.xx',
        hat: '4.4.4.4 | .4.4.4. | 4.4.4.4 | .4.4.4. | 5.5.5.5 | .5.5.5. | 5.5.5.5 | .5.5.5. | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo',
        snare: '. | . | . | . | . | . | . | . | ..x...x | ...x... | ..x...x | ..o.o.xoxxxxXX', crash: 'x | . | . | . | . | . | . | . | . | . | . | .', vol: [0.5, 1],
      },
      dash: { notes: up('E4', "1 3 5 1' 5 3 5 | #1 3 5 6 5 3 5"), vol: [0.6, 1] },
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },

    // And here we are again, but on the ceiling.
    M: { bars: 8, play: {
      violin: mirror,
      bass: first('E1'), marimba: second('E3'),
      box: riff.map((b) => shift(b, 36)),
      celesta: first('E5', walkDown, runDown),
      box2: gone, harp: gone, strings: gone,
      glass: ceiling.map(floating),
      wood: { claves: '..x.x.x', shaker: 'x.o.x.o.x.o.o. | o.x.o.x.o.x.o.', congaL: 'x...... | .x.....', congaH: '....x.. | .....x.' },
      // even the drum fills are at the wrong end of the bar
      beat: { kick: '..x...x | ...x...', clap: 'x...x.. | .x...x.', hat: '.5.5.5. | 5.5.5.5', snare: '. | . | . | xx.oo......... | . | . | . | XxxoxXo.......', crash: 'x | . | . | . | . | . | . | .' },
      dash: first('E5'),
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },

    // Look at it from here. Now from here.
    B: { bars: 8, play: {
      ocarina: 'G#5:4. F#5:8 E5:4. | F#5:4. E5:8 D5:4. | E5:4. F#5:8 A5:4. | G#5:2 -:4. | B5:4. G#5:8 E5:4. | C#6{vib}:4. B5:8 G#5:4. | G5:4. F#5:8 E5:4. | F#5:2 -:4.',
      box: { notes: deg('E4', walk[0]), vol: 0.8 },
      ooh: '*E6 | *Em7 | *F#7sus4 | *C#m7 | *C#m7 | *F#7sus4 | *Em6 | *F#7sus4',
      harp: 'E3 B3 E4 G#4 F#4 E4 B3 | G2 D3 B3 D4 F#4 D4 B3 | D3 A3 D4 F#4 E4 D4 A3 | A2 E3 B3 C#4 G#4 E4 B3 | C#3 G#3 C#4 E4 G#4 E4 C#4 | F#2 C#3 G#3 B3 E4 C#4 B3 | E3 B3 C#4 G4 B4 G4 E4 | B2 F#3 A3 C#4 E4 C#4 A3',
      bass: 'E2:2 -:4. | G2:2 -:4. | D2:2 -:4. | A1:2 -:4. | C#2:2 -:4. | F#2:2 -:4. | E2:2 -:4. | B1:2 -:8 F#2:4',
      wood: { claves: 'o.o.o..', shaker: '..o...o...o.o.', tri: 'o...... | .' },
      dash: { notes: deg('E5', "5 6 1' 5 6 1' 6"), vol: 0.7 },
      paws: { bongoH: 'o.oo.oo.oo.oo.', tamb: '..o...o | ...o...' },
    } },

    // Down.
    Z: { bars: 12, play: {
      box3: { notes: down('E6', descend), vol: [0, 0.7] }, box: { notes: down('E5', descend), vol: [0.7, 1, 0.7] }, box2: { notes: down('E4', descend), vol: [0.7, 0] },
      flute: { notes: down('E5', sigh), vol: [1, 1.2, 1.5] },
      harp: { notes: down('E3', "1'' 5' 3' 1' 5 3 1 | 7' 5' 2' 7 5 2 7,"), vol: [1, 0.7, 0] }, harp2: { notes: down('E4', "1'' 5' 3' 1' 5 3 1 | 7' 5' 2' 7 5 2 7,"), vol: [0, 0.7, 1] },
      strings: { notes: rise('B3+E4+G#4 | B3+D#4+F#4', -2), vol: [1, 0.7, 0] }, strings2: { notes: rise('B4+E5+G#5 | B4+D#5+F#5', -2), vol: [0, 0.7, 1.2] },
      bass: { notes: down('E2', steps('1', '7,')), vol: [1, 0.8, 0] }, bass2: { notes: down('E3', steps('1', '7,')), vol: [0, 0.8, 1] },
      wood: { claves: '..x.x.x', shaker: '..x...x...x.x.', congaL: '. | ......x', congaH: '. | ....x..' },
      beat: {
        kick: '. | . | . | . | x...x.. | .x...x. | x...x.. | .x...x. | x.x.x.x | .x.x.x. | x.x.x.x | .x.x.xx',
        hat: '. | . | 4.4.4.4 | .4.4.4. | 5.5.5.5 | .5.5.5. | 5.5.5.5 | .5.5.5. | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo | xoxoxoxoxoxoxo',
        snare: '. | . | . | . | . | . | . | . | ..x...x | ...x... | xoxoxoxoxoxoxo | xxxxxxxxxxxxXX', tomH: '. | . | . | . | . | . | . | x.....x | . | . | . | .', tomL: '. | . | . | . | . | . | . | ..x.x.. | . | . | . | .', vol: [0.4, 0.9],
      },
      dash: { notes: down('E5', "1' 5 3 5 1' 5 3 | 7 5 2 5 7 5 2"), vol: [0.6, 1] },
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },

    // A cat looking at a picture of a cat looking at a picture of a cat.
    D: { bars: 8, play: {
      box2: gone, harp: gone,
      violin: deg('E4', slow), flute: deg('E5', slow),
      box: { notes: deg('E5', [...walk, ...walk]), vol: 0.8 }, marimba: { notes: deg('E3', [...walk, ...walk]), vol: 1.1 },
      celesta: rep(4, deg('E6', "5 . 6 . 1' . . 5 . 6 . 3' . . | 2' . 1' . 6 . . 5 . 6 . 5 . .")),
      horn: deg('E3', ["5:2 -:4.", "-:8 6:2.", "-:4 1':2 -:8", "-:2 -:4.", "5:2 -:4.", "-:8 6:2.", "-:4 5:2 -:8", '-:2 -:4.']),
      ooh: halo, strings: { notes: 'E4+G#4 | E4+G#4 | E4+G#4 | C#4+G#4 | C#4+F#4 | C#4+F#4 | B3+G#4 | B3+F#4', vol: 0.8 },
      bass: riff,
      wood: { claves: 'x.x.x..', shaker: 'x.o.x.o.x.o.o. | o.x.o.x.o.x.o.', congaL: '......x | .....xx', congaH: '...x... | ..x....' },
      beat: { kick: 'x.x.x.x | .x.x.x.', clap: '..x...x | ...x...', ohat: '.x.x.x. | x.x.x.x', ride: 'x.x.x..', snare: '. | . | . | .......o.xoxxX | . | . | . | ..x..x..xxxxXX', tomL: '. | . | . | . | . | . | . | x..x..x.......', crash: 'X | . | . | . | x | . | . | .' },
      dash: first('E5'),
      paws: { bongoH: 'xoxxoxxoxxoxxo', bongoL: '..x..x..x..x..', tamb: '..x...x | ...x...' },
    } },
  },
  intro: 'I',
  form: 'A A2 S M B Z D',
});
