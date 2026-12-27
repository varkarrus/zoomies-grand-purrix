// The Fog of Wool: the waltz of the five cows on an evening on which one cannot see the cows.
//
// The feet still dance, quietly, on a frame drum. The tune has slowed to half its speed and belongs to the fiddle, who feels its way along the
// hedge with it (A). All of that comes through a fog, and the fog is real: every section opens the treble of the band a little further.
// The bells hang on lanterns now and ring the Zoomies motif as a round, cow after cow (F), until the last of it lifts (D). No sun, though: a
// moon, the whole valley full of small lights, and the tune from the morning in C, which is to say, down here, in A.
//
// There is somebody else in the field. Whenever the fiddle stops, somebody plays its last note again on a bone: a whole bar too late at first,
// then two beats, then one. In the moonlight they end together, and nobody turns round. (It is only the scarecrow. It is only straw.)
// On the last lap the sheep lie down, and one hears that there have been rather a lot of them.
import { song } from '../sequencer.ts';
import { at, field, hills, long, pah, sun, sunrise } from './barley.ts';

/** Written in the C of the morning, played in A. */
const DUSK = -3;
const twice = (chords: string): string => chords.split('|').slice(0, 8).map((c) => `${c.trim()} | ${c.trim()}`).join(' | ');
/** The morning's tune, two bars for one. */
const slow = [
  'G4_:2 C5_:4', 'D5_:4 Eb5{vib}:2', 'D5:4 Eb5 D5', 'C5_:4 G4:2', 'F4_:2 Bb4_:4', 'C5_:4 D5{vib}:2', 'C5:4 D5 C5', 'A4_:4 F4:2',
  'G4_:2 C5_:4', 'D5_:4 Eb5{vib}:2', 'G5{vib}:2.', 'F5_:4 Eb5:2', 'F5:4 Eb5 D5', 'C5_:4 Bb4:2', 'D5{vib}:2.', '-:2 r:4',
];
const dim = twice(field), dimBass = 'C3:2 G2:4 | C3:2 Eb2:4 | C3:2 G2:4 | C3:2 G2:4 | Bb2:2 F2:4 | Bb2:2 D3:4 | F2:2 C3:4 | F2:2 A2:4 | C3:2 G2:4 | C3:2 G2:4 | Eb2:2 Bb2:4 | Eb2:2 G2:4 | Bb2:2 F2:4 | Bb2:2 F2:4 | G2:2 D3:4 | G2:4 A2 B2';
const step = { kick: 'x . . | x . . | x . . | x . x', snare: 'o.oxoo | o.oxoo | o.oxoo | o.oxxo' };
const cows = ['G4! . Bb4', 'C5! . .', 'G4! . Bb4', 'Eb5! . .', 'D5! . C5', 'Bb4! . .', 'G4! . .', '. . .'];
/** Eighth notes over a chord, for lanterns. */
const glow: Record<string, string> = { C: 'E5 G5 C6 G5 E5 G5', Am: 'E5 A5 C6 A5 E5 A5', F: 'F5 A5 C6 A5 F5 A5', G: 'D5 G5 B5 G5 D5 G5', Dm7: 'F5 A5 D6 A5 F5 A5', G7: 'D5 G5 B5 F5 D5 B4', Cm: 'G5 C5 Eb5 G5 Eb5 C5', Bb: 'F5 Bb4 D5 F5 D5 Bb4', Eb: 'G5 Bb4 Eb5 G5 Eb5 Bb4', Gm: 'D5 G4 Bb4 D5 Bb4 G4', Ab: 'Eb5 Ab4 C5 Eb5 C5 Ab4', F7: 'F5 A4 C5 F5 C5 A4', Fm: 'F5 Ab4 C5 F5 C5 Ab4', Gsus4: 'D5 G4 C5 D5 C5 G4' };
const lights = (chords: string): string => chords.split('|').map((c) => glow[c.trim()]).join(' | ');
/** Sheep, being lain down upon. */
const baa = (chords: string): string => chords.split('|').map((c, i) => (i % 2 ? '-:2.' : `*${c.trim()}:2.`)).join(' | ');

export default song({
  id: 'barley-b', title: 'The Fog of Wool',
  bpm: 148, meter: '3/4', key: 'A dorian', space: 'hall', reverb: 1.35, echo: { beats: 1.5, feedback: 0.48, tone: 1900 },
  tracks: {
    skin: { kit: 'hands', vol: 1 },
    brush: { kit: 'brush', vol: 1.05 },
    bass: { inst: 'uprightBass', transpose: DUSK, vol: 0.95 },
    drone: { inst: 'bowedBass', transpose: DUSK, vol: 0.5 },
    strum: { inst: 'nylonGuitar', transpose: DUSK, vol: 0.52, pan: -0.4, range: 'G3 C5' },
    bellows: { inst: 'accordion', transpose: DUSK, vol: 0.4, pan: 0.36, range: 'G3 G4', voicing: 'triad', fx: { hp: 200 } },
    herd: { inst: 'cowBells', transpose: DUSK, vol: 0.75, pan: 0.15, echo: 0.25 },
    herd2: { inst: 'cowBells', transpose: DUSK, vol: 0.55, pan: -0.55, echo: 0.3, rev: 0.6 },
    chapel: { inst: 'churchBell', transpose: DUSK, vol: 0.5, pan: -0.25, rev: 0.6 },
    mist: { inst: 'airPad', transpose: DUSK, vol: 0.5, range: 'Eb3 Eb5' },
    wind: { inst: 'windHowl', transpose: DUSK, vol: 0.28, pan: -0.3 },
    lanterns: { inst: 'celesta', transpose: DUSK, vol: 0.5, pan: 0.3, echo: 0.2 },
    fiddle: { inst: 'violin', transpose: DUSK, vol: 1.2, stem: 'lead', pan: -0.1, rev: 0.4 },
    box: { inst: 'accordion', transpose: DUSK, vol: 0.85, stem: 'lead', pan: 0.2 },
    straw: { inst: 'boneFlute', transpose: DUSK, vol: 0.7, stem: 'lead', pan: 0.55, rev: 0.7 },
    // last lap: wool
    sheep: { inst: 'meowChoir', transpose: DUSK, vol: 0.55, stem: 'final', pan: -0.2, range: 'G3 G4', voicing: 'triad' },
    hooves: { kit: 'logs', vol: 0.4, stem: 'final', pan: 0.2 },
    more: { inst: 'glockenspiel', transpose: DUSK, vol: 0.5, stem: 'final', pan: 0.35 },
  },
  sections: {
    // Six o'clock, says the chapel, wherever it is.
    I: { bars: 6, play: {
      chapel: 'C4:2. | -:2. | C4:2. | -:2. | . | .', herd: ['. . .', 'G4 . .', '. Bb4 .', 'C5 . .', '. . .', 'G4 . .'], mist: '*Cm:2. | -:2. | -:2. | -:2. | *Gm:2. | -:2.', wind: { notes: 'G4:2. | -:2. | >C5:2. | -:2. | >G4:2. | -:2.', vol: [0.3, 1, 0.5] },
      skin: { kick: 'x . .', snare: 'o.oxoo', vol: [0, 1] }, fiddle: '. | . | . | . | . | r:4 D4_:4 F4_:4', bass: '. | . | . | . | G2:2. | G2:4 A2 B2',
    } },

    // Follow the hedge. Is that the hedge?
    A: { bars: 16, play: {
      fiddle: { notes: slow, cut: [1300, 2600] }, straw: at(16, { 9: 'F5:2 r:4', 16: '. . D5' }),
      strum: { notes: pah(dim), cut: [900, 2200] }, bellows: { notes: long(dim), cut: [700, 2000], vol: 0.8 }, bass: { notes: dimBass, cut: [500, 1200] }, mist: { notes: long(dim), vol: [0.9, 0.5] }, wind: { notes: at(16, { 1: 'G4:2.', 2: '-:2.', 3: '-:2.', 9: 'C5:2.', 10: '-:2.', 11: '-:2.' }), vol: 0.8 },
      herd: ['. . .', '. G4 .', '. . .', '. . Bb4@60', '. . .', '. . .', 'C5@66 . .', '. . .', '. . G4@60', '. . .', '. Bb4@60 .', '. . .', '. . .', 'F4@60 . .', '. . .', 'G4@70 . Bb4@60'],
      skin: { ...step, cut: [1500, 4000] }, brush: { swish: 'x x x', ride: 'o . o o o .' },
      sheep: baa(dim), hooves: { woodH: 'x.xx.x', tomL: 'x . .' }, more: { notes: lights(dim), oct: 1, vol: 0.8 },
    } },

    // Over the top of the hill there ought to be a view.
    B: { bars: 16, play: {
      fiddle: { notes: ['Bb4_:2 Eb5_:4', 'F5{vib}:2.', '>G5_:2 F5_:4', 'D5{vib}:2.', 'C5_:2 Eb5_:4', '>Bb5{vib}:2.', 'A5_:2 G5_:4', 'F5{vib}:2 r:4', 'Bb4_:2 Eb5_:4', '>Bb5{vib}:2 Ab5_:4', 'G5_:2 Eb5_:4', '>D5{vib}:2.', 'C6_:2 Bb5_:4', 'Ab5_:2 F5_:4', 'G5{vib}:2.', '-:4 r:2'], cut: [2600, 6000] },
      straw: at(16, { 4: '. . D5', 8: '. . F5', 12: '. . D5', 16: '. . G5' }),
      strum: { notes: pah(hills), cut: [2200, 4000] }, bellows: { notes: long(hills), cut: [2000, 4000] }, mist: { notes: long(hills), vol: [0.5, 0.2] },
      bass: { notes: 'Eb2:2 Bb2:4 | D3:2 Bb2:4 | C3:2 G2:4 | Bb2:2 G2:4 | Ab2:2 C3:4 | G2:2 Bb2:4 | F2:2 A2:4 | Bb2:2 F2:4 | Eb2:2 Bb2:4 | D3:2 Bb2:4 | C3:2 G2:4 | Bb2:2 G2:4 | Ab2:2 Eb2:4 | F2:2 Ab2:4 | G2:2 D3:4 | G2:4 A2 B2', cut: [1200, 3000] },
      herd: at(16, { 2: '. . Bb4@60', 4: 'G4@60 . .', 6: '. . Eb5@62', 8: '. Bb4@56 .', 10: '. Bb4@56 .', 12: 'D5@62 . G4@50', 15: '. . G4@60', 16: 'D5@50 . .' }), chapel: { notes: at(16, { 1: 'Eb4:2.', 9: 'Eb4:2.' }), vol: 0.8 },
      skin: { ...step, tomL: at(16, { 8: '. . . . x x', 16: '. . . x x x' }) }, brush: { swish: 'x x x', ride: 'x . x x x .', phat: '. x x' },
      sheep: { notes: long(hills), vol: 0.9 }, hooves: { woodH: 'x.xx.x', tomL: 'x . .' }, more: { notes: lights(hills), oct: 1, vol: 0.9 },
    } },

    // It is thicker on this side. Stand still. That one is a cow. That one is a cow. That one is not a cow.
    F: { bars: 16, play: {
      herd: { notes: [...cows, ...cows], vol: 1.5 }, herd2: { notes: ['. . .', '. . .', ...cows, ...cows.slice(0, 6)], vol: 1.4 }, chapel: at(16, { 1: 'C4:2.', 5: 'G3:2.', 9: 'C4:2.', 13: 'G3:2.' }),
      mist: { notes: '*Cm:2. | -:2. | -:2. | -:2. | -:2. | -:2. | *Gm:2. | -:2. | *Cm:2. | -:2. | -:2. | -:2. | -:2. | -:2. | *Gsus4:2. | *G:2.', vol: [1.1, 0.7] }, wind: { notes: 'C5:2. | -:2. | -:2. | -:2. | >G4:2. | -:2. | -:2. | -:2. | >C5:2. | -:2. | -:2. | -:2. | >G4:2. | -:2. | . | .', vol: [0.6, 1, 0.4] },
      drone: 'C2:2. | -:2. | -:2. | -:2. | -:2. | -:2. | G2:2. | -:2. | C2:2. | -:2. | -:2. | -:2. | -:2. | -:2. | G2:2. | -:2.',
      bass: at(16, { 9: 'C3 . .', 10: 'C3 . .', 11: 'C3 . .', 12: 'C3 . G2', 13: 'C3 . .', 14: 'C3 . G2', 15: 'G2 G2 G2', 16: 'G2 G2 A2 A2 B2 B2' }),
      fiddle: { notes: [at(16, {}).split('|').slice(0, 10).join('|'), 'r:4 G4{roll}:2', 'Bb4{roll}:2.', 'Eb5{roll}:2.', 'C5{roll}:2.', 'D5{roll}:2.', 'B4{roll}:4 D5{roll}:4 G5{roll}:4'], vol: [0.4, 0.4, 0.9] },
      straw: at(16, { 3: '. C5 .', 7: '. G5 .', 11: '. Eb5 .' }),
      skin: { kick: 'x . .', snare: 'o.oxoo', tomL: at(16, { 15: 'x x x', 16: 'x.xxXX' }), vol: [0.6, 0.7, 1.1] }, brush: { swish: 'x x x', vol: [0.7, 1] },
      sheep: { notes: '*Cm:2. | -:2. | . | . | *Cm:2. | -:2. | *Gm:2. | -:2. | *Cm:2. | -:2. | . | . | *Cm:2. | -:2. | *Gsus4:2. | *G:2.', vol: 1.1 }, hooves: { woodH: 'x.xx.x', tomL: 'x . .' }, more: { notes: [...cows, ...cows].map((b) => b.replaceAll('!', '')), oct: 1, vol: 0.9 },
    } },

    // And there is everything. It was never far.
    D: { bars: 16, play: {
      fiddle: { notes: sunrise, vol: 1.1 }, box: { notes: ['E4:2.', 'C5_:2.', 'A4:2.', 'B4_:2.', 'F4:2.', 'G4_:2.', 'F4:2.', 'D4_:2 G4_:4', 'E4:2 G4_:4', 'E5:2.', 'C5:2 A4_:4', 'B4:2.', 'F4_:2 A4_:4', 'D5_:2 F4_:4', 'E4:2.', '-:4 r:2'], vol: 0.8 },
      straw: { notes: at(16, { 4: 'G5:2.', 8: '. . G5', 12: 'G5:2 r:4', 16: 'C5^:4 r:2' }), vol: 0.9 },
      strum: pah(sun), bellows: { notes: long(sun), vol: 0.9 }, lanterns: lights(sun), chapel: at(16, { 1: 'C4:2.', 5: 'F4:2.', 9: 'C4:2.', 13: 'F4:2.', 15: 'C4:2.' }),
      bass: 'C3:2 G2:4 | A2:2 E2:4 | F2:2 C3:4 | G2:2 D3:4 | F2:2 A2:4 | C3:2 E2:4 | D3:2 A2:4 | G2:4 F2 E2 | C3:2 G2:4 | A2:2 E2:4 | F2:2 C3:4 | G2:2 B2:4 | F2:2 A2:4 | G2:4 A2 B2 | C3:2 G2:4 | C3:4 r:2',
      herd: ['G4 . .', 'C5 . E5', 'A4 . C5', '. . D5', 'A4 . .', 'G4 . C5', 'D5 . A4', '. B4 .', 'G4 . C5', 'E5 . .', 'C5 . A4', 'G4 . D5', 'A4 . C5', 'D5 . B4', 'G4 . C5', 'C5 . .'],
      skin: { kick: 'x . . | x . . | x . . | x . x', snare: 'o.oxox', tamb: '. x x', tomH: at(16, { 8: '. . . x x .', 16: '. . x x . .' }), tomL: at(16, { 8: '. . . . . x', 16: '. . . . x x' }) }, brush: { swish: 'x x x', ride: 'x . x x x .', phat: '. x x', crash: at(16, { 1: 'o . .', 9: 'o . .' }) },
      sheep: long(sun), hooves: { woodH: 'x.xx.x', tomL: 'x . .', clap: '. x x' }, more: { notes: lights(sun), oct: 1 },
    } },

    // Down the other side, and into the next one.
    T: { bars: 8, play: {
      fiddle: { notes: ['Ab5_:2 G5_:4', 'F5_:2.', 'Eb5_:2 D5_:4', 'C5_:2.', 'Bb4_:2 C5_:4', 'D5{vib}:2.', '-:2 r:4', 'r:4 D4_:4 F4_:4'], cut: [9000, 1500] }, straw: at(8, { 7: '. . D5' }),
      bellows: { notes: '*Fm:2. | *Fm:2. | *Cm:2. | *Cm:2. | *Bb:2. | *Gm:2. | -:2. | -:2.', cut: [6000, 900] }, strum: { notes: pah('Fm | Fm | Cm | Cm | Bb | Gm | Gm | Gm'), cut: [6000, 900] }, mist: { notes: '*Fm:2. | -:2. | *Cm:2. | -:2. | *Bb:2. | *Gm:2. | -:2. | -:2.', vol: [0.1, 0.9] },
      bass: { notes: 'F2:2 C3:4 | F2:2 Ab2:4 | C3:2 G2:4 | C3:2 Eb2:4 | Bb2:2 F2:4 | G2:2 D3:4 | G2:2. | G2:4 A2 B2', cut: [3000, 500] }, herd: ['. . C5', '. . .', 'G4 . .', '. Eb5 .', '. . Bb4', 'D5 . .', '. G4 .', '. . .'],
      skin: { ...step, cut: [9000, 1500] }, brush: { swish: 'x x x', ride: 'x . x x x . | % | % | % | o . o o o . | % | % | %' },
      sheep: '*Fm:2. | -:2. | *Cm:2. | -:2. | *Bb:2. | *Gm:2. | -:2. | .', hooves: { woodH: 'x.xx.x', tomL: 'x . .' }, more: { notes: lights('Fm | Fm | Cm | Cm | Bb | Gm | Gm | Gm'), oct: 1, vol: 0.8 },
    } },
  },
  intro: 'I',
  form: 'A B F D T',
});
