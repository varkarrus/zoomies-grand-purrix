// Feeding Time: "Thank You for Not Feeding the Children". Ten in the morning, three school classes, and it smells of herring.
//
// Idea: the night tune by daylight. The glass bells still take a breath, swim up, hang there and sink back, note for note. But at night the
// bass sank a semitone with every bar, and now it comes up for air: A B C# D E F# G. What was F sharp minor turns out to have been A major
// all along, somebody only had to open the curtains. The breakbeat has become a samba, because the cleaners have the radio on.
//   B    The whale, on a horn, in a very good mood. It is carried once round the hall as at night, but gets out by the front door.
//   C    At night somebody tapped the glass three times. This is the keeper, tapping a bucket. Everything that swims holds its breath.
//   A2   Breakfast. The motif as a fanfare, over the rising bass, and everybody at once.
//   T    Class 3b performs the whale's tune on the recorder. The child at the end always has one note left over.
// On the last lap Otto has eaten, and slides down his tuba to have a rest in the middle of it all.
import { rep, song } from '../sequencer.ts';
import { bells, bells2 } from './aquarium.ts';

const A6 = 'A3+C#4+E4+F#4';
/** One chord for the first three steps, as at night: only the floor comes up. */
const day = [A6, A6, A6, 'A3+D4+F#4', 'A3+D4+E4+F#4', 'A3+C#4+E4', 'A3+B3+D4+F#4', 'G#3+B3+D4+F#4'];
const surface = ['A1 E2', 'B1 F#2', 'C#2 G#2', 'D2 A2', 'E2 B2', 'F#2 C#3', 'G2 D3', 'E2 B2'];
const held = (chords: string[]): string[] => chords.map((c) => `${c}:1`);
/** Two of these bars are one bar of samba. The bass is the big drum, and the piano does everything that the big drum does not. */
const surdo = (roots: string[]): string[] => roots.map((x) => { const [r, f] = x.split(' '); return `${r}:4. ${f}^:8 ${r}!:4. ${f}^:8`; });
const montuno = (chords: string[]): string[] => chords.map((c, i) => (i % 2 ? `. ${c}^ . ${c} - ${c}^ . ${c}^` : `${c}^ . ${c}^ . . ${c}^ . ${c}^`));
const ripple = (six: string): string => { const n = six.split(' '); return Array.from({ length: 16 }, (_, i) => n[i % 6]).join(' '); };

/** The night tune turned sad in two places. Not today. */
const morning2 = bells2.map((b, i) => (i === 3 ? 'D6:4. C#6:8 A5:4 r:4' : i === 7 ? 'E6:4 C#6:8 B5 G#5:4 r:4' : b));
const fanfare = ['E5:4 F#5:4 A5{vib}:2', 'E5:4 F#5:4 C#6{vib}:2', 'B5:4 A5:4 F#5{vib}:2', 'E5{vib}:1', 'E5:4 F#5:4 A5{vib}:2', 'F#5:4 A5:4 C#6{vib}:2', 'B5:4 A5:4 F#5{vib}:2', 'G#5{vib}:2. r:4'];
const second = ['C#5:4 C#5:4 E5:2', 'B4:4 B4:4 E5:2', 'E5:4 E5:4 C#5:2', 'A4:1', 'A4:4 D5:4 E5:2', 'C#5:4 E5:4 A5:2', 'D5:4 D5:4 B4:2', 'B4:2. r:4'];
const between = ['r:2 r:8 C#6:8 G#5 E5', 'r:2 r:8 E6:8 C#6 B5', 'r:2 r:8 B5:8 F#5 C#5', 'r:4 A5:8 C#6 D6:4. r:8', 'r:2 r:8 E6:8 C#6 A5', 'r:2 r:8 E6:8 C#6 A5', 'r:2 r:8 D6:8 B5 F#5', 'r:4 G#5:8 B5 D6:4. r:8'];
/** Three B, more or less together. */
const recital = ['E5:4 F#5:4 A5:2', 'E5:4 F#5:4 C#6:2', 'B5:4 A5:4 F#5:2', 'E5:2 r:2', 'E5:4 F#5:4 A5:2', 'E5:4 F#5:4 C#6:2', 'B5:4 A5:4 B5:2', 'B5:4 r:2.'];

const samba = { kick: 'x..xX..x', shaker: 'xoxxxoxx', tamb: '..x...x.' };
const radio = { snare: 'o.x.ox.o | .xo.x.o.', rim: 'x.x.xx.x | .x.xx.x.', hat: 'xxxxxxxx' };
const congas = { congaL: '. . . x | . . x x', congaH: '.x....x. | .x...x..', cow: 'x.xx.x.x | .xx.x.x.' };

export default song({
  id: 'aquarium-b', title: 'Thank You for Not Feeding the Children',
  bpm: 180, swing: 0.53, key: 'A major', space: 'hall', reverb: 0.55, echo: { beats: 0.75, feedback: 0.3, tone: 5200 },
  tracks: {
    drum: { kit: 'funk', vol: 0.8, fx: { high: 5 } },
    perc: { kit: 'hands', vol: 0.85, fx: { low: -2, high: 6 } },
    rush: { kit: 'breaks', vol: 0.55, fx: { hp: 140, high: 4 } }, // what is left of the night
    pail: { kit: 'kitchen', vol: 1.1, stem: 'music', pan: 0.3, rev: 0.4 },
    bass: { inst: 'fingerBass', vol: 0.85, fx: { low: -1.5, mid: 2 } },
    piano: { inst: 'piano', vol: 0.52, pan: -0.32, fx: { low: -2, high: 5 } },
    sun: { inst: 'glassPad', vol: 0.32, pan: 0.4 },
    warm: { inst: 'strings', vol: 0.24, pan: -0.5 },
    ripple: { inst: 'marimba', vol: 0.5, pan: 0.45, fx: { high: 4 } },
    bub: { inst: 'softLead', vol: 0.7, pan: -0.5, echo: 0.35 },
    belly: { inst: 'tuba', vol: 0.9 },
    up: { inst: 'riser', vol: 0.4 },
    // tunes
    bells: { inst: 'vibraphone', vol: 1.45, stem: 'lead', echo: 0.15, fx: { high: 6 } },
    glint: { inst: 'glockenspiel', vol: 0.6, stem: 'lead', pan: 0.25, echo: 0.2 },
    flute: { inst: 'flute', vol: 1.2, stem: 'lead', pan: -0.15 },
    whale: { inst: 'horn', vol: 1.4, stem: 'lead', rev: 0.35 },
    swell: { inst: 'strings', vol: 0.7, stem: 'lead', pan: 0.1 },
    tp: { inst: 'trumpet', vol: 1.15, stem: 'lead', pan: 0.06 }, tp2: { inst: 'trumpet', vol: 0.7, stem: 'lead', pan: -0.3 },
    anna: { inst: 'recorder', vol: 1.25, stem: 'lead', human: 1.5 }, ben: { inst: 'recorder', vol: 0.9, stem: 'lead', pan: -0.45, human: 3, late: 35, fx: { vibrato: [3, 14] } }, zoe: { inst: 'recorder', vol: 0.9, stem: 'lead', pan: 0.45, human: 3, late: 60 },
    // last lap: Otto is not hungry any more
    chop: { kit: 'breaks', vol: 0.7, stem: 'final', pan: -0.15, fx: { hp: 160, high: 3 } },
    spark: { inst: 'xylophone', vol: 0.7, stem: 'final', pan: 0.35 },
    otto: { inst: 'tuba', vol: 1.1, stem: 'final', pan: -0.1, human: 2 },
  },
  sections: {
    // Curtains.
    I: { bars: 4, play: {
      sun: { notes: held([A6, A6, 'A3+D4+E4+F#4', 'G#3+B3+D4+F#4']), vol: [0.6, 1.4] }, bub: '. | C#5{doit} . . E5{doit} F#5{doit} . A5{doit} . | . E5{doit} . A5{doit} . B5{doit} C#6{doit} . | E5{doit} F#5{doit} A5{doit} B5{doit} C#6{doit} E6{doit} F#6{doit} .',
      bass: ['A1:1', 'B1:1', ...surdo(['E2 B2', 'E2 B2'])], piano: ['.', '.', ...montuno(day.slice(6, 8))], glint: 'E6 F#6 A6 - - - - - | . | E6 F#6 C#7 - - - - - | .',
      perc: { shaker: 'xoxxxoxx', kick: '. | . | x..xX..x | x..xX...', congaH: '. | . | .x....x. | .x..xxxx' }, drum: { crash: 'x | . | . | .', snare: '. | . | o.x.ox.o | .xo.xxXX' }, up: '. | . | . | A6:1',
    } },

    // In through the gift shop.
    A: { bars: 16, play: {
      bells: [...bells, ...morning2], flute: { notes: [rep(8, '.'), ...morning2], vol: 0.85 }, glint: ['. | r:2 r:8 A5:8 C#6 E6 | . | .', '. | . | . | r:2 E6:8 A6 G#6 E6', '. | r:2 r:8 E6:8 C#6 A5 | . | r:2. F#6:8 D6', '. | r:2. A6:8 E6 | . | .'],
      bass: surdo([...surface, ...surface]), piano: montuno([...day, ...day]), sun: held([...day, ...day]), warm: { notes: held([...day, ...day]), vol: [0.4, 1.2] },
      ripple: { notes: [rep(8, '.'), ...['A4 C#5 E5 F#5 E5 C#5', 'A4 B4 E5 F#5 E5 B4', 'A4 C#5 E5 F#5 E5 C#5', 'A4 D5 F#5 A5 F#5 D5', 'A4 B4 E5 F#5 E5 B4', 'A4 C#5 E5 F#5 E5 C#5', 'B4 D5 F#5 A5 F#5 D5', 'B4 D5 F#5 G#5 F#5 D5'].map(ripple)], vel: 70 },
      drum: { ...radio, crash: ['x', rep(7, '.'), 'x', rep(7, '.')] }, perc: { ...samba, ...congas }, rush: { hat: 'xoxx xoxx xoxx xoxx', snare: [rep(8, '.'), rep(8, '..o. .o.. o..o .o.o')] },
      chop: { kick: 'x..x ..x. x..x .x..', snare: '..x. x.x. .x.x x.xx', hat: 'xxxx xxxx xxxx xxxx' }, spark: ['. | . | . | E5 F#5 A5 - E5 F#5 C#6 - B5 A5 F#5 - E5 - - -', '. | . | . | F#5 A5 B5 - F#5 A5 B5 - G#5 F#5 E5 - D5 - - -'],
      otto: [rep(2, 'r:1 | r:1 | r:1 | r:2 A2:4 >F#2{fall}:4'), rep(2, 'r:1 | r:1 | r:1 | r:2 A2:4 >F#2{fall}:4')],
    } },

    // Good morning, whale.
    B: { bars: 16, play: {
      whale: ['E4{scoop}:2 >F#4:2', '>A4{vib}:1', 'G4:2 >A4:2', '>E5{vib}:1', 'D5:2 >C5:2', '>A4{vib}:1', 'B4{vib}:1', '-:2. r:4', 'E4:2 F#4:2', 'A4{vib}:1', 'E4:2 F#4:2', 'C#5{vib}:1', 'B4:2 A4:2', 'F#4{vib}:1', 'E4:1', '-:2. r:4'],
      swell: [rep(8, '.'), 'E5:2 F#5:2', 'A5:1', 'E5:2 F#5:2', 'C#6:1', 'B5:2 A5:2', 'F#5:1', 'E5:1', '-:2. r:4'],
      flute: { notes: ['.', 'r:4 E5:8 F#5 A5 C#6 E6:4', '.', 'r:4 G5:8 A5 C6 E6 G6:4', '.', 'r:4 F5:8 A5 C6 D6 F6:4', 'E6:4. D6:8 B5:4 F#5:4', 'G#5:4. B5:8 D6:4 r:4', 'C#6:4. B5:8 A5:4 r:4', 'E6:4. C#6:8 A5:4 r:4', 'F#6:4. E6:8 D6:4 r:4', 'A5:8 C#6 E6 F#6 E6:4 r:4', 'D6:4. C#6:8 B5:4 r:4', 'C#6:4. B5:8 A5:4 r:4', 'A5:4 B5:8 D6 F#6:4 E6:4', 'D6:4 B5:4 G#5:4 r:4'], vol: 0.75 },
      bass: surdo(['A1 E2', 'A1 E2', 'C2 G2', 'C2 G2', 'F2 C3', 'F2 C3', 'E2 B2', 'E2 B2', 'A1 E2', 'F#2 C#3', 'D2 A2', 'D2 A2', 'B1 F#2', 'F#2 C#3', 'D2 A2', 'E2 B2']),
      ...(() => { const c = [A6, A6, 'G3+C4+E4+A4', 'G3+C4+E4+A4', 'A3+C4+D4+F4', 'A3+C4+D4+F4', 'A3+B3+E4+F#4', 'G#3+B3+D4+F#4', A6, 'A3+C#4+E4', 'A3+D4+E4+F#4', 'A3+C#4+F#4', 'A3+B3+D4+F#4', 'A3+C#4+E4', 'A3+D4+E4+F#4', 'G#3+B3+D4+E4']; return { piano: montuno(c), sun: { notes: held(c), vol: 1.3 }, warm: { notes: held(c), vol: 1.2 } }; })(),
      drum: { kick: 'x . . . | x . . x', snare: '. . x . | . . x . | . . x . | ....x..o', ride: 'x.xxx.xx', crash: ['x', rep(7, '.'), 'x', rep(7, '.')] }, perc: { shaker: 'xoxxxoxx', congaL: '. . . x | . . x x', congaH: '.x....x. | .x...x..', tamb: [rep(8, '.'), rep(8, '..x...x.')] }, rush: { hat: 'xoxx xoxx xoxx xoxx', vol: 0.7 },
      chop: { hat: 'xoxx xoxx xoxx xoxx', snare: '..o. .o.. ..o. .o.o' }, otto: ['r:2 A2:4 >E2:4', '>A2:2. r:4', 'r:2 C3:4 >G2:4', '>E2:2. r:4', 'r:2 C3:4 >A2:4', '>F2:2. r:4', '>E2:1', '-:2 r:2', rep(2, 'r:2 A2:4 >E2:4 | >F#2:2. r:4 | r:2 D3:4 >A2:4 | >F#2:2 r:2')],
    } },

    // A bucket. (Listen.) A bucket! (LISTEN.)
    C: { bars: 8, play: {
      pail: { bell: ['. | . x x x | . | . X X X', rep(4, '.')], snare: ['. | . x x x | . | . X X X', rep(4, '.')], ride: [rep(4, '.'), 'x...x... | x.x.x.x. | . | .'] },
      sun: { notes: [`${A6}:1`, '-:1', 'A3+D4+F#4+G4:1', '-:1', 'G#3+B3+D4+F#4:1', '-:1', 'G#3+B3+D4+F#4:1', '-:2. r:4'], vol: [1.2, 0.8, 1.6] }, bub: ['C#5{doit} . E5{doit} . A5{doit} . . .', '.', 'D5{doit} . F#5{doit} . A5{doit} . . .', '. | . | . | . | .'],
      bass: ['A1:4 r:2.', '.', 'D2:4 r:2.', '.', 'E2^ . . E2^ . . E2^ .', '%', 'E2^ . E2^ . E2^ . E2^ .', 'E2^ E2^ E2^ E2^ E2^ E2^ . .'],
      belly: { notes: ['. | . | .', 'r:2 r:8 E2:8 >G2:8 >G#2:8', '. | . | . | .'], vol: 1.2 }, ripple: { notes: [rep(4, '.'), ...['E4 G#4 B4 D5 B4 G#4', 'G#4 B4 D5 E5 D5 B4', 'B4 D5 E5 G#5 E5 D5'].map(ripple), 'D5 E5 G#5 B5 G#5 E5 G#5 B5 D6 B5 G#5 B5 D6 . . .'], vol: [1, 1, 0.9, 1.8] },
      whale: [rep(4, '.'), 'B3:2 >D4:2', '>E4:2 >G#4:2', '>B4:2 >D5:2', '>E5:2. r:4'], swell: [rep(6, '.'), 'B4:2 >D5:2', '>E5:2. r:4'], up: [rep(6, '.'), 'E6:1', 'B6:2. r:4'],
      drum: { snare: [rep(4, '.'), '. . x . | . . x x | x x x x | xxxxXX..'], kick: ['x | . | x | .', 'x . . . | x . x . | x x x x | x x x .'] }, perc: { shaker: [rep(4, '.'), rep(3, 'xoxxxoxx'), 'xxxxxx..'], congaH: [rep(4, '.'), '.x....x. | .x...x.. | .x.x.x.x | xxxxxx..'] }, rush: { hat: ['o . o . | . | o . o . | .', rep(4, 'xoxx xoxx xoxx xoxx')] },
      chop: { hat: ['x.x.x.x. | . | x.x.x.x. | .', rep(3, 'xxxx xxxx xxxx xxxx'), 'xxxx xxxx xxxx ....'] }, otto: [rep(4, '.'), 'r:4 E2:4 >G2:4 >E2:4', 'r:4 E2:4 >B2:4 >G#2:4', '. | .'],
    } },

    // HERRING.
    A2: { bars: 16, like: 'A', play: {
      tp: [...fanfare, ...fanfare.slice(0, 5), 'F#5:4 A5:4 C#6{vib}:2', 'D6:4 B5:4 A5{vib}:2', 'G#5{vib}:2. r:4'], tp2: [...second, ...second], bells: { notes: [...between, ...between], vol: 0.85 }, flute: [rep(8, '.'), ...morning2.slice(0, 4), ...morning2.slice(4)], swell: { notes: [rep(8, '.'), 'E5:1', '-:1', 'E5:1', 'F#5:1', 'E5:1', '-:1', 'D5:1', 'D5:2. r:4'], vol: 0.8 },
      glint: ['. | . | .', 'E6 F#6 A6 F#6 A6 C#7 A6 -', '. | . | .', 'E6 G#6 B6 G#6 B6 - . .', '. | . | .', 'E6 F#6 A6 F#6 A6 C#7 A6 -', '. | . | .', 'E6 G#6 B6 G#6 B6 - . .'], warm: held([...day, ...day]),
      ripple: ['A4 C#5 E5 F#5 E5 C#5', 'A4 B4 E5 F#5 E5 B4', 'A4 C#5 E5 F#5 E5 C#5', 'A4 D5 F#5 A5 F#5 D5', 'A4 B4 E5 F#5 E5 B4', 'A4 C#5 E5 F#5 E5 C#5', 'B4 D5 F#5 A5 F#5 D5', 'B4 D5 F#5 G#5 F#5 D5'].map(ripple),
      drum: { kick: 'x x x x', snare: 'o.X.oX.o | .xX.x.Xo', rim: 'x.x.xx.x | .x.xx.x.', ohat: '.x.x.x.x', crash: ['X', rep(7, '.'), 'X', rep(7, '.')] }, rush: { hat: 'xoxx xoxx xoxx xoxx', snare: '..o. .o.. o..o .o.o' },
      pail: { bell: '. | . | . | ......xx | . | . | . | ....x.xx', vol: 0.7 },
    } },

    // Well done, 3b. Yes. You too, Ben.
    T: { bars: 8, play: {
      anna: recital, ben: { notes: recital.map((b, i) => (i === 3 ? 'E5:2 r:4 E5!^:4' : i === 7 ? 'B5:4 r:4 r:8 B5!^:8 r:4' : b)), oct: 0 }, zoe: ['C#5:4 C#5:4 E5:2', 'C#5:4 C#5:4 A5:2', 'F#5:4 F#5:4 D5:2', 'B4:2 r:2', 'C#5:4 D5:4 F#5:2', 'C#5:4 C#5:4 A5:2', 'F#5:4 F#5:4 F#5:2', 'G#5:4 r:2.'],
      ...(() => { const c = [A6, 'A3+C#4+E4', 'A3+B3+D4+F#4', 'A3+B3+E4+F#4', 'A3+D4+F#4', 'A3+C#4+E4', 'A3+B3+D4+F#4', 'G#3+B3+D4+F#4']; return { piano: montuno(c), sun: held(c), warm: { notes: held(c), vol: [0.5, 1.2] } }; })(),
      bass: surdo(['A1 E2', 'F#2 C#3', 'B1 F#2', 'E2 B2', 'D2 A2', 'F#2 C#3', 'B1 F#2', 'E2 B2']), glint: [rep(3, '.'), '. . . . . . . E6', rep(3, '.'), '. . . . . E6 G#6 B6'],
      drum: { snare: 'o.x.ox.o | .xo.x.o. | o.x.ox.o | .xo.x.o. | o.x.ox.o | .xo.x.o. | o.x.ox.o | .xo.xxXX', rim: 'x.x.xx.x | .x.xx.x.', hat: 'x.x.x.x.' }, perc: { ...samba, ...congas, clap: ['. | . | .', '. . x x', '. | . | .', '. . x x'] }, rush: { hat: 'xoxx xoxx xoxx xoxx', vol: [0.5, 1] },
      chop: { kick: 'x..x ..x. x..x .x..', snare: '..x. x.x. .x.x x.xx', hat: 'xxxx xxxx xxxx xxxx' }, otto: ['. | . | .', 'r:2 B2:4 >E2{fall}:4', '. | . | .', 'r:2 B2:4 >E2{fall}:4'],
    } },
  },
  intro: 'I',
  form: 'A B C A2 T',
});
