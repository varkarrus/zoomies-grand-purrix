// Barley There: a waltz in C minor for a squeeze-box, a slow fiddle and five cows who have never been introduced.
//
// Every cow wears one note: G, B flat, C, D and E flat. From the first bar on you hear them graze behind the band, now this one, now that
// one, and nobody thinks anything of it. Then the fog closes in (F), the band stops, only the bells are left, and it turns
// out that together they have been playing the Zoomies motif all along, one cow at a time. After that everybody has heard it: the band
// feels its way back up a slope (G), and when the sun comes over the hill (D) the motif is in C major and belongs to the squeeze-box.
// The dance is quick, one step to a bar; the fiddle takes its time over it and never plays two notes where one long one will do.
// The last lap needs more cowbell.
import { motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
/** Pah, pah: the two and the three of a waltz. */
export const pah = (bars: string): string => bars.split('|').map((c) => (c.trim() === '.' ? '.' : `r *${c.trim()}^ *${c.trim()}@74^`)).join(' | ');
/** One chord to the bar, held while nobody is in a hurry. */
export const long = (bars: string): string => bars.split('|').map((c) => `*${c.trim()}:2.`).join(' | ');

export const field = 'Cm | Cm | Bb | F | Cm | Eb | Bb | Gm | Cm | Cm | Bb | F | Ab | Bb | Cm | Cm';
const fieldBass = 'C3:2 G2:4 | C3:2 G2:4 | Bb2:2 F2:4 | F2:2 A2:4 | C3:2 G2:4 | Eb2:2 G2:4 | Bb2:2 F2:4 | G2:2 D3:4 | C3:2 G2:4 | C3:2 G2:4 | Bb2:2 D3:4 | F2:2 A2:4 | Ab2:2 Eb2:4 | Bb2:2 F2:4 | C3:2 G2:4';
export const waltz = [
  'G4:4 C5:8 D5 Eb5!:4', 'D5:8 Eb5 D5 C5 G4:4', 'F4:4 Bb4:8 C5 D5!:4', 'C5:8 D5 C5 A4 F4:4',
  'G4:4 C5:8 D5 Eb5!:4', 'G5:4. F5:8 Eb5:4', 'F5:8 Eb5 D5 C5 Bb4:4', 'D5:2.',
  'G4:4 C5:8 D5 Eb5!:4', 'D5:8 Eb5 D5 C5 G5:4', 'F5:4 D5:8 F5 Bb5!:4', 'A5:8 Bb5 A5 F5 C5:4',
  'Eb5:8 F5 Eb5 C5 Ab4:4', 'D5:8 Eb5 F5 D5 Bb4:4', 'G4:8 Bb4 C5:2', 'C5^:4 r:2',
];
/** The herd behind the band: the motif, one cow to a bar or two, so slowly that it passes for grazing. */
const grazing = [
  'G4@60 . .', '. Bb4@52 .', 'C5@64 . .', '. . .', 'G4@60 . Bb4@50', '. . Eb5@66', '. D5@60 .', 'Bb4@54 . G4@50',
  'G4@62 . .', '. . Bb4@50', '. . .', 'C5@60 . .', '. Eb5@58 .', 'D5@62 . Bb4@50', 'C5@60 . G4@52', '. . .',
];
export const hills = 'Eb | Bb | Cm | Gm | Ab | Eb | F7 | Bb | Eb | Bb | Cm | Gm | Ab | Fm | Gsus4 | G7';
export const sun = 'C | Am | F | G | F | C | Dm7 | G | C | Am | F | G | F | G7 | C | C';
export const sunrise = [
  motif('C5', 'major', 'waltz'), 'A5:4 C6:8 D6 C6:4', 'G5:4 E5:8 G5 C6:4', 'A5:4 F5:8 A5 D6!:4', 'B5:2 G5:4',
  motif('C5', 'major', 'waltz').replace(/G5:2\./, 'G5:2 B5:4'), 'D6:4 C6:8 A5 F5:4', 'B5:4 D6:8 C6 B5:4', 'G5:8 A5 C6!:2', 'C6^:4 r:2',
].join(' | ');

export default song({
  id: 'barley', title: 'Waltz in Sheep\'s Clothing',
  bpm: 174, meter: '3/4', key: 'C dorian', space: 'hall', reverb: 0.95, echo: { beats: 1.5, feedback: 0.45, tone: 1900 },
  tracks: {
    boots: { kit: 'hands', vol: 0.85 },
    brush: { kit: 'brush', vol: 1 },
    bass: { inst: 'uprightBass', vol: 0.9 },
    drone: { inst: 'bowedBass', vol: 0.55 },
    bellows: { inst: 'accordion', vol: 0.4, pan: 0.36, range: 'G3 G4', voicing: 'triad', fx: { hp: 220 } },
    strum: { inst: 'nylonGuitar', vol: 0.5, pan: -0.4, range: 'E3 C5' },
    herd: { inst: 'cowBells', vol: 0.62, echo: 0.18 },
    mist: { inst: 'airPad', vol: 0.5, range: 'C3 C5' },
    wind: { inst: 'windHowl', vol: 0.3, pan: -0.3 },
    cow: { inst: 'trombone', vol: 0.5, pan: 0.45, rev: 0.6, fx: { lp: 420 } }, // the rest of one of the bells
    box: { inst: 'accordion', vol: 1.05, stem: 'lead', pan: 0.1 },
    fiddle: { inst: 'violin', vol: 0.95, stem: 'lead', pan: -0.18 },
    more: { inst: 'cowBells', vol: 0.8, stem: 'final', pan: 0.1, fx: { drive: 0.15 } },
    cowbell: { kit: 'rock', vol: 1.5, stem: 'final', pan: -0.12 },
    cowbell2: { kit: 'funk', vol: 1.3, stem: 'final', pan: 0.35 },
  },
  sections: {
    // Before breakfast. Somebody is awake: one bell, another bell, and a remark.
    I: { bars: 8, play: {
      herd: ['G4 . .', '. Bb4 .', 'C5 . .', '. . .', 'G4 . Bb4', '. . Eb5', '. . .', 'G4 . .'],
      mist: '*Cm:2. | -:2. | -:2. | -:2. | -:2. | -:2. | *Gm:2. | -:2.', wind: { notes: 'G4:2. | -:2. | >C5:2. | -:2. | >G4:2. | -:2. | -:2. | r:2.', vol: [0.2, 1, 0.3] },
      cow: at(8, { 3: 'r:4 Bb2:8 >C3:8+4', 4: '-:4 >Bb2:4 r:4' }),
      box: ['.', '.', '.', '.', '.', '.', 'r:2 G4:8 F4', 'D4:8 F4 G4 Bb4 C5 D5'],
      bass: at(8, { 7: 'G2:2.', 8: 'G2:4 D3 B2' }), brush: { swish: at(8, { 7: 'x . .', 8: 'x x x' }) },
      boots: { kick: at(8, { 7: 'x . .', 8: 'x . .' }), snare: at(8, { 8: '. x x' }) },
    } },

    // The squeeze-box knows the way. The fiddle joins in the second time the hill comes round.
    A: { bars: 16, play: {
      box: waltz,
      fiddle: [...Array<string>(4).fill('.'), 'Eb5:2.', 'Bb5_:2.', 'D5:2.', 'Bb4_:2.', 'C5:2.', 'G4_:2.', 'D5:2.', 'F5_:2.', 'C5:2.', 'F5_:2.', 'Eb5:2.', '-:4 r:2'],
      strum: pah(field), bellows: { notes: pah(field), vol: 1.1 }, bass: `${fieldBass} | C3:4 G2 Bb2`, herd: { notes: grazing, vol: 1.3 },
      boots: { kick: 'x . .', snare: '. x o | . x o | . x o | . x x', tomH: at(16, { 8: '. . . x x .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . . x', 16: '. . . . x x' }) },
      brush: { ride: 'x . x x x .', swish: 'x x x' },
      more: ['G5 C5 Eb5 G5 Eb5 C5', '%', 'F5 Bb4 D5 F5 D5 Bb4', 'F5 A4 C5 F5 C5 A4', 'G5 C5 Eb5 G5 Eb5 C5', 'G5 Bb4 Eb5 G5 Eb5 Bb4', 'F5 Bb4 D5 F5 D5 Bb4', 'D5 G4 Bb4 D5 Bb4 G4', 'G5 C5 Eb5 G5 Eb5 C5', '%', 'F5 Bb4 D5 Bb5 F5 D5', 'F5 A4 C5 F5 C5 A4', 'Eb5 Ab4 C5 Eb5 C5 Ab4', 'F5 Bb4 D5 F5 D5 Bb4', 'G5 C5 Eb5 G5 Eb5 C5', 'C5 . G4 C5 . .'],
      cowbell: { cow: 'X.x.x.' },
    } },

    // From the top of the hill you can see over it, for a moment. A tune with one step to the bar, for a bow with a whole valley to cross.
    B: { bars: 16, play: {
      fiddle: ['Bb4_:2 Eb5_:4', 'F5{vib}:2.', '>G5_:2 F5_:4', 'D5{vib}:2.', 'C5_:2 Eb5_:4', '>Bb5{vib}:2.', 'A5_:2 G5_:4', 'F5{vib}:2.', 'Bb4_:2 Eb5_:4', '>Bb5{vib}:2 Ab5_:4', 'G5_:2 Eb5_:4', '>D5{vib}:2.', 'C6_:2 Bb5_:4', 'Ab5_:2 F5_:4', 'G5{vib}:2.', '-:2.'],
      box: { notes: ['.', '.', '.', 'r:4 Bb4:8 A4 Bb4 D5', '.', '.', '.', 'r:4 F4:8 G4 A4 Bb4', '.', '.', '.', 'r:4 Bb4:8 A4 Bb4 D5', '.', '.', 'r:4 D5:8 Eb5 D5 C5', 'D5:8 C5 B4 A4 B4 G4'], vol: 0.75 },
      bellows: { notes: long(hills), vol: 0.95 }, strum: { notes: pah(hills), vol: 0.9 },
      bass: 'Eb2:2 Bb2:4 | D3:2 Bb2:4 | C3:2 G2:4 | Bb2:2 G2:4 | Ab2:2 C3:4 | G2:2 Bb2:4 | F2:2 A2:4 | Bb2:2 F2:4 | Eb2:2 Bb2:4 | D3:2 Bb2:4 | C3:2 G2:4 | Bb2:2 G2:4 | Ab2:2 Eb2:4 | F2:2 Ab2:4 | G2:2 D3:4 | G2:4 A2 B2',
      herd: at(16, { 2: '. . Bb4@60', 4: 'G4@60 . .', 6: '. . Eb5@62', 7: '. C5@52 .', 10: '. Bb4@56 .', 12: 'D5@62 . G4@50', 15: '. . G4@60', 16: 'D5@50 . .' }),
      boots: { kick: 'x . .', snare: '. o o' }, brush: { ride: 'x . x x x .', swish: 'x x x', crash: at(16, { 1: 'o . .' }) },
      more: at(16, { 2: 'D5 F5 Bb5 F5 D5 .', 4: 'D5 G5 Bb5 G5 D5 .', 6: 'Eb5 G5 Bb5 G5 Eb5 .', 8: 'D5 F5 Bb5 F5 D5 .', 10: 'D5 F5 Bb5 F5 D5 .', 12: 'D5 G5 Bb5 G5 D5 .', 14: 'C5 F5 Ab5 F5 C5 .', 16: 'D5 F5 G5 B5 G5 F5' }),
      cowbell: { cow: 'X . x' }, cowbell2: { cow: '. . . x . x' },
    } },

    // The thick of it. Do not run; listen. G, B flat, C. G, B flat, E flat.
    F: { bars: 12, play: {
      herd: { notes: ['G4! . .', 'Bb4! . G4?', 'C5! . .', '. Eb5? .', 'G4! . .', 'Bb4! . D5?', 'Eb5! . .', '. G4? .', 'D5! . C5!', '. . .', 'Bb4! . .', 'G4! . .'], vol: 2.1 },
      mist: { notes: '*Cm:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | *Gm:2. | -:2. | -:2. | -:2.', vol: 0.5 },
      wind: { notes: 'C5:2. | -:2. | -:2. | -:2. | >G4:2. | -:2. | -:2. | -:2. | >D5:2. | -:2. | -:2. | -:2.', vol: [0.4, 1, 0.4] },
      cow: at(12, { 10: 'Bb2:4. >C3:4.', 11: '-:8 >G2:4 r:4.' }),
      cowbell: { cow: at(12, { 2: '. . x', 4: '. x x', 6: '. . x', 8: '. x x', 10: 'x x x', 11: 'x . .', 12: '. x X' }) },
    } },

    // Uphill, one paw at a time, and every few steps there is a little more of the band to see.
    G: { bars: 12, play: {
      herd: { notes: ['G4 . Bb4', 'C5 . .', 'G4 . Bb4', 'Eb5 . .', 'G4 . Bb4', 'C5 . Eb5', 'D5 . C5', 'Bb4 . G4', 'C5 Eb5 C5', 'D5 C5 D5', 'Eb5 D5 Eb5', 'D5 . .'], vol: 1.3 },
      drone: 'G1:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2. | -:2 r:4',
      bass: ['G2 . .', '%', '%', '%', 'G2 . G2', '%', '%', '%', 'G2 G2 G2', '%', 'G2 G2 G2 G2 G2 G2', 'G2 . . G2 A2 B2'],
      bellows: { notes: '*Cm/G:2. | -:2. | -:2. | -:2. | *Fm/G:2. | -:2. | *Gm:2. | -:2. | *Fm/G:2. | *Gsus4:2. | *Cm/G:2. | *G7:2 r:4', vol: [0.2, 1.5] },
      fiddle: { notes: ['.', '.', '.', '.', 'C5{roll}:2.', 'Ab4{roll}:2.', 'Bb4{roll}:2.', 'D5{roll}:2.', 'F5{roll}:2.', 'G5{roll}:2.', 'Eb5{roll}:4 G5{roll}:4 C6{roll}:4', 'B5!{vib}:2 r:4'], vol: [0.2, 0.9] },
      box: ['.', '.', 'r:4 G4:8 Bb4 C5:4', '.', '.', '.', 'r:4 D5:8 C5 Bb4:4', 'r:4 G4:8 A4 Bb4:4', 'C5:4 Ab4:8 C5 F5:4', 'D5:4 C5:8 D5 G5:4', 'Eb5:4 D5:8 Eb5 G5:4', 'F5:8 D5 B4 D5 G5 B5'],
      boots: { kick: ['x . .', '%', '%', '%', 'x . x', '%', '%', '%', 'x x x', '%', 'x x x', 'X . .'], snare: at(12, { 7: '. o o', 8: '. o o', 9: '. x x', 10: '. x x', 11: 'xxxxxx', 12: 'X . . x x x' }), tomL: at(12, { 12: '. . . x X X' }) },
      brush: { swish: 'x x x', crash: at(12, { 12: 'x . .' }) },
      more: { notes: ['G4 . . G4 . .', '%', 'G4 . Bb4 G4 . Bb4', '%', 'C5 F5 C5 Ab5 F5 C5', '%', 'D5 G5 D5 Bb5 G5 D5', '%', 'C5 F5 Ab5 C6 Ab5 F5', 'D5 G5 C6 D6 C6 G5', 'Eb5 G5 C6 Eb6 C6 G5', 'D5 F5 G5 B5 . .'], vol: [0.5, 1.1] },
      cowbell: { cow: ['x . .', '%', '%', '%', 'x . x', '%', '%', '%', 'x x x', '%', 'xxxxxx', 'X . . x x x'] },
    } },

    // And there is the valley, with the sun on it. About half of the fog has legs.
    D: { bars: 16, play: {
      box: sunrise,
      fiddle: ['E5:2.', '>C6_:2.', 'A5:2.', '>B5_:2.', 'F5:2.', '>G5_:2.', 'F5:2.', 'D5_:2 G5_:4', 'E5:2 G5_:4', '>E6{vib}:2.', 'C6:2 A5_:4', '>B5{vib}:2.', 'F5_:2 A5_:4', '>D6_:2 F5_:4', 'E5{vib}:2.', '-:4 r:2'],
      strum: pah(sun), bellows: { notes: pah(sun), vol: 1.1 },
      bass: 'C3:2 G2:4 | A2:2 E2:4 | F2:2 C3:4 | G2:2 D3:4 | F2:2 A2:4 | C3:2 E2:4 | D3:2 A2:4 | G2:4 F2 E2 | C3:2 G2:4 | A2:2 E2:4 | F2:2 C3:4 | G2:2 B2:4 | F2:2 A2:4 | G2:4 A2 B2 | C3:2 G2:4 | C3:4 r:2',
      drone: { notes: 'C2:2. | A1:2. | F1:2. | G1:2. | F1:2. | C2:2. | D2:2. | G1:2. | C2:2. | A1:2. | F1:2. | G1:2. | F1:2. | G1:2. | C2:2. | -:4 r:2', vol: 0.8 },
      herd: { notes: ['G4 . .', 'C5 . E5', 'A4 . C5', '. . D5', 'A4 . .', 'G4 . C5', 'D5 . A4', '. B4 .', 'G4 . C5', 'E5 . .', 'C5 . A4', 'G4 . D5', 'A4 . C5', 'D5 . B4', 'G4 A4 C5', 'C5 . .'], vol: 1.3 },
      boots: { kick: 'x . . | x . . | x . . | x . x', snare: '. x x', tamb: 'X o x o x o', tomH: at(16, { 8: '. . . x x .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . . X', 16: '. . . . x X' }) },
      brush: { ride: 'x . x x x .', swish: 'x x x', kick: 'x . .', crash: at(16, { 1: 'x . .', 5: 'o . .', 9: 'x . .', 13: 'o . .' }) },
      more: ['E5 G5 C6 G5 E5 G5', 'E5 A5 C6 A5 E5 A5', 'F5 A5 C6 A5 F5 A5', 'D5 G5 B5 G5 D5 G5', 'F5 A5 C6 A5 F5 A5', 'E5 G5 C6 G5 E5 G5', 'F5 A5 D6 A5 F5 A5', 'D5 G5 B5 G5 D5 G5', 'E5 G5 C6 G5 E5 G5', 'E5 A5 C6 A5 E5 A5', 'F5 A5 C6 A5 F5 A5', 'D5 G5 B5 G5 D5 G5', 'F5 A5 C6 A5 F5 A5', 'D5 G5 B5 F5 D5 B4', 'C5 E5 G5 C6 G5 E5', 'C6 . G5 C5 . .'],
      cowbell: { cow: 'X.xxX. | X.xXx.' }, cowbell2: { cow: '.x.x.x' },
    } },

    // Down the other side, where it is still quite early.
    T: { bars: 8, play: {
      box: ['.', '.', '.', '.', '.', '.', 'r:2 G4:8 F4', 'D4:8 F4 G4 Bb4 C5 D5'],
      fiddle: ['Ab5_:2 G5_:4', 'F5_:2.', 'Eb5_:2 D5_:4', 'C5_:2.', 'Bb4_:2 C5_:4', 'D5{vib}:2.', '-:2 r:4', '.'],
      bellows: { notes: '*Fm:2. | *Fm:2. | *Cm:2. | *Cm:2. | *Bb:2. | *Gm:2. | -:2. | r:2.', vol: [1.2, 0.8] }, strum: { notes: pah('Fm | Fm | Cm | Cm | Bb | Gm | Gm | Gm'), vol: 0.8 },
      bass: 'F2:2 C3:4 | F2:2 Ab2:4 | C3:2 G2:4 | C3:2 Eb2:4 | Bb2:2 F2:4 | G2:2 D3:4 | G2:2. | G2:4 D3 B2',
      herd: ['. . C5', '. . .', 'G4 . .', '. Eb5 .', '. . Bb4', 'D5 . .', '. G4 .', '. . .'],
      boots: { kick: 'x . .', snare: '. o o | . o o | . o o | . o o | . o o | . o o | . o o | . x x' }, brush: { swish: 'x x x', ride: 'x . x x x . | % | % | % | x . . . . . | % | % | .' },
      more: ['F5 Ab5 C6 Ab5 F5 .', '.', 'Eb5 G5 C6 G5 Eb5 .', '.', 'D5 F5 Bb5 F5 D5 .', '.', 'D5 G5 Bb5 G5 D5 .', 'G4 G4 G4 G5 G5 G5'],
      cowbell: { cow: 'X.x.x.' },
    } },
  },
  intro: 'I',
  form: 'A B F G D T',
});
