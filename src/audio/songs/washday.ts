// Washday Heights: a tarantella that has found its way into a ska club. A minor, twelve eighths to the bar, 148 steps a minute.
//
// The tune spins on the spot and leaps, one step lower each time, down the old staircase A minor - G - F - E. Upstairs it is sunny (B, in
// A major), and behind one window grandmother is playing the mandolin to a cuckoo clock (C): that is the Zoomies motif, in the minor and very
// slow. At the end the whole street shouts the motif and claps the answer, in C, then in D, then in E (D), which happens to be just the
// chord that leads back to the beginning.
import { shift, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
/** One, two or four chords a bar, dealt out to its four beats. */
export const deal = (bars: string, play: (c: string[]) => string): string => bars.split('|').map((bar) => { const c = bar.trim().split(/\s+/), n = c.length; return play([0, 1, 2, 3].map((i) => c[Math.floor((i * n) / 4)])); }).join(' | ');
/** Ska: the guitar only ever plays the last third of a beat. */
export const skank = (bars: string): string => deal(bars, (c) => c.map((x) => `r r *${x}^`).join(' '));
/** Tarantella: oom from the tuba, pah from here. */
export const pah = (bars: string): string => deal(bars, (c) => `r *${c[1]}^ r *${c[3]}^`);

export const chords = 'Am | G | F | E7 | Am | Dm6 | Bm7b5 Bm7b5 Am E7';
export const tune = [
  'E5 F5 E5 D#5 E5 A5 C6! - B5 A5 - -', 'D5 E5 D5 C#5 D5 G5 B5! - A5 G5 - -', 'C5 D5 C5 B4 C5 F5 A5! - G5 F5 - -', 'B4 C5 B4 A#4 B4 E5 G#5! - F5 E5 - -',
  'E5 F5 E5 D#5 E5 A5 C6! - B5 A5 - -', 'D6 - A5 F5 A5 D6 E6! - D6 C6 - -', 'B5 C6 B5 A5 B5 D6 C6 - B5 G#5 - -',
];
export const spinning = [
  'E5 F5 E5 D#5 E5 A5 C6! D6 B5 A5 C6 A5', 'D5 E5 D5 C#5 D5 G5 B5! C6 A5 G5 B5 G5', 'C5 D5 C5 B4 C5 F5 A5! Bb5 G5 F5 A5 F5', 'B4 C5 B4 A#4 B4 E5 G#5! A5 F5 E5 G#5 E5',
  'E5 F5 E5 D#5 E5 A5 C6! D6 B5 A5 C6 A5', 'D6 C6 A5 F5 A5 D6 E6! C6 D6 C6 A5 F5', 'B5 C6 B5 A5 B5 D6 C6! D6 B5 G#5 B5 E5',
];
// The motif as a street party would shout it, two beats of tune and room for the hands. In C; it is moved up twice.
export const shout = ['G5:4 A5:8 C6!:2. r:4.', 'G5:4 A5:8 E6!:2. r:4.', 'D6:4 C6:8 A5!:2. r:4.'];
export const chorusLine = ['E5:4 C#5:8 E5:4 A5!:8 -:2.', 'G#5:4 A5:8 B5:4 A5:8 E5:2.', 'F#5:4 D5:8 F#5:4 B5!:8 -:2.', 'A5:4 B5:8 C6:4 B5:8 F#5:2.', 'C#6:4 B5:8 A5:4 E5:8 C#6:4. A5:4.', 'A#5:4 B5:8 C#6:4 D6!:8 C#6:2.', 'B5:4 A5:8 F#5:4 D#5:8 B5:4. A5:4.'];
const chorusBelow = ['C#5:4 A4:8 C#5:4 E5!:8 -:2.', 'E5:4 F#5:8 G#5:4 F#5:8 C#5:2.', 'D5:4 A4:8 D5:4 F#5!:8 -:2.', 'F#5:4 F#5:8 A5:4 F#5:8 D#5:2.', 'A5:4 G#5:8 E5:4 C#5:8 A5:4. E5:4.', 'F#5:4 G#5:8 A#5:4 B5!:8 A#5:2.', 'F#5:4 F#5:8 D#5:4 B4:8 F#5:4. D#5:4.'];
const chorusChords = 'A | A | D | D#dim7 | A | F#7 | B7 | E7';

export default song({
  id: 'washday', title: 'Tarantella on a Hot Tin Roof',
  bpm: 222, meter: '12/8', key: 'A minor', space: 'hall', reverb: 0.75,
  tracks: {
    kit: { kit: 'rock', vol: 0.7 },
    hands: { kit: 'hands', vol: 0.85 },
    claps: { kit: 'hands', vol: 1.1, stem: 'music' }, // part of the tune, so they stay when the drums go
    clock: { kit: 'brush', vol: 0.8, stem: 'music', pan: 0.2 },
    tuba: { inst: 'tuba', vol: 0.9 },
    bass: { inst: 'fingerBass', vol: 0.9 },
    chop: { inst: 'nylonGuitar', vol: 0.5, pan: -0.4, range: 'E3 C5' },
    strings: { inst: 'mandolin', vol: 0.42, pan: 0.42, range: 'G3 B4' },
    bellows: { inst: 'accordion', vol: 0.35, pan: -0.15, range: 'E3 E4', voicing: 'triad' },
    horns: { inst: 'brass', vol: 0.5, pan: 0.25, range: 'E4 E5' },
    bells: { inst: 'tubularBells', vol: 0.5, pan: -0.25 },
    cuckoo: { inst: 'ocarina', vol: 0.6, pan: 0.35 },
    box: { inst: 'accordion', vol: 0.85, stem: 'lead', pan: -0.08 },
    mandolin: { inst: 'mandolin', vol: 0.6, stem: 'lead', pan: 0.28 },
    fiddle: { inst: 'violin', vol: 0.85, stem: 'lead', pan: 0.12 },
    reed: { inst: 'clarinet', vol: 0.9, stem: 'lead', pan: -0.3 },
    fife: { inst: 'tinWhistle', vol: 0.6, stem: 'lead', pan: 0.05 },
    pegs: { inst: 'xylophone', vol: 0.8, stem: 'final', pan: 0.35 },
    castanets: { kit: 'hands', vol: 1, stem: 'final', pan: -0.3 },
  },
  sections: {
    I: { bars: 4, play: {
      box: ['E5+A5+C6!^:4. r:4. E5+A5+C6!^:4. r:4.', 'E5 F5 G#5 A5 B5 C6 D6 C6 B5 G#5 F5 D5', 'C5+E5+A5!^:4. r:4. r:2.', 'r:2. E5{trill}:2.'],
      fiddle: ['A5!^:4. r:4. C6!^:4. r:4.', 'E6 D6 C6 B5 A5 G#5 F5 E5 D5 C5 B4 G#4', 'A4!^:4. r:4. r:2.', '.'],
      tuba: ['A2 r A2 r', 'E2 r E2 r', 'A2 r E2 r', 'A2 r E2 G#2'],
      chop: ['*Am!^ r *Am!^ r', pah('E7'), pah('Am | Am E7')],
      strings: ['.', '.', skank('Am | Am E7')],
      claps: { clap: '. . . . x x . . . . x x | . | . . . . x x . . . . x x | .' },
      hands: { tamb: 'X..xxxX..xxx | r..r..r..r.. | XooxooXooxoo | XooxooXooxxx', kick: 'x.....x..... | x..x..x..x.. | x.....x..... | x.....x.....' },
    } },

    // Round and round on the third step, and down one. The whole song is in these four bars.
    A: { bars: 8, play: {
      box: [...tune, 'A5 - - E5 - - A5!^ r r r r r'],
      mandolin: [...tune, 'A5 - - E5 - - A5!^ r r r r r'],
      tuba: 'A2 r E2 r | G2 r D2 r | F2 r C3 r | E2 r B2 G#2 | A2 r C3 r | D3 r F2 r | B2 r E2 G#2 | A2 E2 A2 r',
      chop: pah(`${chords} | Am`), strings: skank(`${chords} | Am`),
      claps: { clap: at(8, { 8: '.........x.x' }) },
      hands: { tamb: 'XooxooXooxoo | % | % | XooxooXooxxx | XooxooXooxoo | % | % | XooxooX.....', kick: 'x.....x.....', snare: '...x.....x.x' },
      pegs: ['E6 A6 E6 C6 E6 A6 E6 A6 E6 C6 E6 A6', 'D6 G6 D6 B5 D6 G6 D6 G6 D6 B5 D6 G6', 'C6 F6 C6 A5 C6 F6 C6 F6 C6 A5 C6 F6', 'B5 E6 B5 G#5 B5 E6 B5 E6 G#6 B6 G#6 E6', 'E6 A6 E6 C6 E6 A6 E6 A6 E6 C6 E6 A6', 'D6 F6 A6 F6 D6 B5 D6 F6 A6 F6 D6 B5', 'D6 F6 B6 F6 D6 B5 G#5 B5 D6 E6 G#6 B6', 'A6 - - E6 - - A6^ r r r r r'],
      castanets: { rim: 'x.xxxxx.xxxx | % | % | xxxxxxxxxxxx | x.xxxxx.xxxx | % | % | x..x..x..x.x' },
    } },

    // The band has understood. The clarinet walks down the back stairs while the accordion runs down the front.
    A2: { bars: 8, like: 'A', play: {
      box: [...tune.map((b, i) => (i % 2 ? b : spinning[i])), 'A5 - - E5 - - A5!^ r r r r r'], mandolin: null, // every other step a pirouette
      fiddle: ['.', '.', '.', '.', '.', '.', '.', 'r:2. r:8 A5 B5 C#6 D6 D#6'],
      reed: ['A4:2. G4:4. E4:4.', 'G4:2. F4:4. D4:4.', 'F4:2. E4:4. C4:4.', 'E4:2. D4:4. E4:4.', 'C4:4. E4:4. A4:4. C5:4.', 'B4:2. A4:4. F4:4.', 'D4:4. F4:4. E4:2.', 'C4:4. E4:4. A3^:4. r:4.'],
      tuba: null, bass: 'A2 E2 A2 C3 | G2 D2 G2 B2 | F2 A2 C3 A2 | E2 G#2 B2 D3 | C3 E3 A2 E2 | D3 A2 F2 D2 | B2 F2 E2 G#2 | A2 E2 A2^ r',
      horns: at(8, { 2: 'r r r r r r r r *G^ *G^ r r', 4: 'r r r r r r r r *E7^ *E7^ r r', 6: 'r r r r r r r r *Dm6^ *Dm6^ r r', 8: '*Am^ r r *E7^ r r *Am!^ r r r r r' }),
      kit: { kick: 'x..x..x..x..', snare: '...X.....X.. | ...X.....X.. | ...X.....X.. | ...X.....X.x | ...X.....X.. | ...X.....X.. | ...X.....X.x | ...X..X...xx', hat: 'x.xx.xx.xx.x' },
      hands: { tamb: 'XooxooXooxoo | % | % | XooxooXooxxx | XooxooXooxoo | % | % | XooxooX.....' },
      claps: { clap: at(8, { 8: '.........x..' }) },
      // The whole band stops dead, and the fiddle runs up into the major by itself.
      chop: [pah(chords), 'r *E7^ r r'], strings: [skank(chords), 'r r *Am^ r r *E7^ r r r r r r'],
    } },

    // Up through the skylight: A major, sun, sheets. The bass climbs a, c sharp, d, d sharp, e.
    B: { bars: 8, play: {
      fiddle: { notes: [...chorusLine, 'G#5:4 F#5:8 E5:4 G#5:8 B5^:4. r:4.'], vol: 1.2 },
      mandolin: [...chorusBelow, 'E5:4 D5:8 B4:4 E5:8 G#5^:4. r:4.'],
      horns: ['r:2. *A^:4 *A^:8 *A^:4.', '.', 'r:2. *D^:4 *D^:8 *D^:4.', '.', 'r:2. *A^:4 *A^:8 *A^:4.', '.', 'r:2. *B7^:4 *B7^:8 *B7^:4.', '*E7^:4. *E7^:4. *E7!^:4. r:4.'],
      reed: ['.', 'r:2. E4:8 A4 C#5 E5 C#5 A4', '.', 'r:2. F#4:8 A4 C5 D#5 C5 A4', '.', 'r:2. F#4:8 A#4 C#5 E5 C#5 A#4', '.', '.'],
      bass: 'A2 - A2 C#3 - - E3 - E3 C#3 - - | C#3 - C#3 A2 - - E2 - E2 A2 - - | D3 - D3 A2 - - F#2 - F#2 A2 - - | D#3 - D#3 C3 - - A2 - A2 D#3 - - | E3 - E3 C#3 - - A2 - A2 E2 - - | F#2 - F#2 A#2 - - C#3 - C#3 A#2 - - | B2 - B2 A2 - - F#2 - F#2 D#3 - - | E3 - - B2 - - E2^ r r r r r',
      chop: skank(chorusChords), strings: skank(chorusChords),
      bellows: { notes: '*A | *A | *D | *D#dim7 | *A | *F#7 | *B7 | *E7:2. r:2.', vol: 0.9 },
      kit: { kick: 'x....xx..... | % | % | % | % | % | % | x..x..X.....', snare: '...X.....X.. | ...X.....X.x | ...X.....X.. | ...X.....Xxx | ...X.....X.. | ...X.....X.x | ...X.....X.. | ...X..X.xXxX', hat: 'x.xx.xx.xx.x', crash: 'x........... | . | . | . | x........... | . | . | .' },
      hands: { tamb: '..x..x..x..x' }, claps: { clap: at(8, { 1: '...x.....x..', 2: '...x.....x..', 3: '...x.....x..', 4: '...x.....xxx', 5: '...x.....x..', 6: '...x.....x..', 7: '...x.....x..', 8: '.........x.x' }) },
      pegs: ['E6 A6 C#6 E6 A6 C#6 E6 A6 C#6 E6 A6 C#6', 'E6 A6 C#6 E6 A6 C#6 E6 A6 C#6 E6 A6 C#6', 'F#6 A6 D6 F#6 A6 D6 F#6 A6 D6 F#6 A6 D6', 'F#6 A6 C6 F#6 A6 C6 F#6 A6 C6 F#6 A6 C6', 'E6 A6 C#6 E6 A6 C#6 E6 A6 C#6 E6 A6 C#6', 'E6 F#6 A#5 E6 F#6 A#5 E6 F#6 A#5 E6 F#6 A#5', 'D#6 F#6 A5 D#6 F#6 A5 D#6 F#6 A5 D#6 F#6 A5', 'D6 E6 G#5 D6 E6 G#5 B6^ r r r r r'],
      castanets: { rim: 'x.xxxxx.xxxx | % | % | xxxxxxxxxxxx | x.xxxxx.xxxx | % | % | x..x..x..xxx' },
    } },

    // Grandmother does not look up. The motif, in the minor, one step to a beat; the clock says what clocks say.
    C: { bars: 8, play: {
      mandolin: { notes: ['E5{roll}:4. G5{roll}:4. A5{roll}:2.', 'E5{roll}:4. G5{roll}:4. C6{roll}:2.', 'B5{roll}:4. A5{roll}:4. G5{roll}:2.', 'E5{roll}:2. r:2.', 'E5{roll}:4. G5{roll}:4. A5{roll}:2.', 'E5{roll}:4. G5{roll}:4. D6{roll}:2.', 'C6{roll}:4. B5{roll}:4. A5{roll}:2.', 'G#5{roll}:4. B5{roll}:4. D6{roll}:2.'], vol: [1.2, 1.2, 1.2, 1.5] },
      bellows: { notes: '*Fmaj7 | *C | *G7 | *Am | *Fmaj7 | *C7 | *F6 *Dm6 | *E7', vol: [1, 1, 1.4, 2] },
      reed: ['.', '.', '.', 'r:2. C4:4. E4:4.', 'A4:2. C5:2.', 'Bb4:2. G4:2.', 'A4:2. B4:2.', 'B4:2. G#4:2.'],
      tuba: 'F2:2. C3:2. | E2:2. G2:2. | D2:2. G2:2. | A2:2. E2:2. | F2:2. A2:2. | E2:2. C3:2. | F2:2. D2:2. | E2 E2 E2 G#2',
      chop: ['r *Fmaj7^ r *Fmaj7^ | r *C^ r *C^ | r *G7^ r *G7^ | r *Am^ r *Am^ | r *Fmaj7^ r *Fmaj7^ | r *C7^ r *C7^ | r *F6^ r *Dm6^', skank('E7')],
      clock: { woodH: 'x . x . | % | % | % | % | % | % | x . x . ', woodL: '. x . x | % | % | % | % | % | % | . x . x' },
      cuckoo: at(8, { 4: 'r:2. E6^:4. C6^:4.', 8: 'r:4. D6^:8 B5^:4 D6^:8 B5^:4 D6^:8 B5^:4' }),
      kit: { kick: at(8, { 5: 'x.....x.....', 6: 'x.....x.....', 7: 'x.....x..x..', 8: 'x..x..x..x..' }), snare: at(8, { 7: '.........o.o', 8: 'o..o..xxxXXX' }), hat: at(8, { 5: '..o..o..o..o', 6: '..o..o..o..o', 7: '..x..x..x..x', 8: 'x.xx.xx.xx.x' }) },
      hands: { tamb: '...o.....o.. | % | % | % | ...x.....x.. | ...x.....x.. | ...x..x..x.x | X..X..XxxXXX' },
      pegs: at(8, { 5: 'A5 C6 E6 A5 C6 E6 A5 C6 E6 A5 C6 E6', 6: 'G5 Bb5 E6 G5 Bb5 E6 G5 Bb5 E6 G5 Bb5 E6', 7: 'A5 C6 F6 A5 C6 F6 A5 B5 F6 A5 B5 F6', 8: 'G#5 B5 D6 G#5 B5 E6 B5 D6 G#6 D6 E6 B6' }),
    } },

    // The tune again, from every window at once, with a fiddle leaning out over the top of it.
    A3: { bars: 8, like: 'A2', play: {
      box: [...spinning, 'A5 - - E5 - - B5!^ r r D6!^ r r'],
      fiddle: ['C6{vib}:2. E6:2.', 'B5{vib}:2. D6:2.', 'A5{vib}:2. C6:2.', 'G#5{vib}:2. B5:4. D6:4.', 'C6{vib}:4. E6:4. E6:2.', 'F6{vib}:2. E6:4. D6:4.', 'D6:4. F6:4. E6:4. D6:4.', 'C6 - - E6 - - r r r G5 A5 B5'],
      mandolin: { notes: [...tune, 'A5 - - E5 - - D5+G5!^ r r F5+B5!^ r r'], vol: 0.9 },
      reed: ['A4:2. G4:4. E4:4.', 'G4:2. F4:4. D4:4.', 'F4:2. E4:4. C4:4.', 'E4:2. D4:4. E4:4.', 'C4:4. E4:4. A4:4. C5:4.', 'B4:2. A4:4. F4:4.', 'D4:4. F4:4. E4:2.', 'C4:4. E4:4. F4:4. D4:4.'],
      bass: 'A2 - A2 E2 - - A2 - A2 C3 - - | G2 - G2 D2 - - G2 - G2 B2 - - | F2 - F2 A2 - - C3 - C3 A2 - - | E2 - E2 G#2 - - B2 - B2 D3 - - | C3 - C3 E3 - - A2 - A2 E2 - - | D3 - D3 A2 - - F2 - F2 D2 - - | B2 - B2 F2 - - E2 - E2 G#2 - - | A2 - - E2 - - G2 - - B2 - -',
      chop: skank(`${chords} | Am G7`), strings: skank(`${chords} | Am G7`),
      horns: at(8, { 1: 'r r r r r r r r *Am^ *Am^ r r', 2: 'r r r r r r r r *G^ *G^ r r', 3: 'r r r r r r r r *F^ *F^ r r', 4: 'r r r r r r r r *E7^ *E7^ r r', 5: '*Am:1.', 6: '*Dm6:2. *Dm:2.', 7: '*Bm7b5:2. *Am:4. *E7:4.', 8: '*Am^ r r *Am^ r r *G7!^ r r *G7!^ r r' }),
      claps: { clap: at(8, { 1: '...x.....x..', 2: '...x.....x..', 3: '...x.....x..', 4: '...x.....x.x', 5: '...x.....x..', 6: '...x.....x..', 7: '...x.....x..' }) },
      kit: { kick: 'x..x..x..x..', snare: '...X.....X.. | ...X.....X.x | ...X.....X.. | ...X.....Xxx | ...X.....X.. | ...X.....X.x | ...X.....X.. | ...X..XxxXxx', hat: 'x.xx.xx.xx.x', crash: 'x........... | . | . | . | x........... | . | . | .' },
      pegs: ['E6 A6 E6 C6 E6 A6 E6 A6 E6 C6 E6 A6', 'D6 G6 D6 B5 D6 G6 D6 G6 D6 B5 D6 G6', 'C6 F6 C6 A5 C6 F6 C6 F6 C6 A5 C6 F6', 'B5 E6 B5 G#5 B5 E6 B5 E6 G#6 B6 G#6 E6', 'E6 A6 E6 C6 E6 A6 E6 A6 E6 C6 E6 A6', 'D6 F6 A6 F6 D6 B5 D6 F6 A6 F6 D6 B5', 'D6 F6 B6 F6 D6 B5 G#5 B5 D6 E6 G#6 B6', 'A6 - - E6 - - G6 - - B6 - -'],
    } },

    // The street party. Shout, clap; shout, clap. One floor higher. One more.
    D: { bars: 12, play: {
      fiddle: [...shout, 'G5:2. E5:8 F#5 G5 A5 B5 C#6', ...shout.map((b) => shift(b, 2)), 'A5:2. F#5:8 G#5 A5 B5 C#6 D#6', ...shout.map((b) => shift(b, 4)), 'B5{vib}:2. r:2.'],
      fife: { notes: [...shout, 'G5:2. r:2.', ...shout.map((b) => shift(b, 2)), 'A5:2. r:2.', ...shout.map((b) => shift(b, 4)), 'B5:2. r:2.'], oct: 0, vol: [0.7, 0.7, 1.1] },
      box: [
        'C5+E5+G5:4 C5+F5+A5:8 E5+G5+C6!:2. r:4.', 'C5+E5+G5:4 C5+E5+A5:8 G5+C6+E6!:2. r:4.', 'F5+A5+D6:4 F5+A5+C6:8 C5+F5+A5!:2. r:4.', 'B4+D5+G5:2. C#5+E5+A5:2.',
        'D5+F#5+A5:4 D5+G5+B5:8 F#5+A5+D6!:2. r:4.', 'D5+F#5+A5:4 D5+F#5+B5:8 F#5+B5+D6!:2. r:4.', 'G5+B5+E6:4 G5+B5+D6:8 D5+G5+B5!:2. r:4.', 'C#5+E5+A5:2. D#5+F#5+B5:2.',
        'E5+G#5+B5:4 E5+A5+C#6:8 G#5+B5+E6!:2. r:4.', 'E5+G#5+B5:4 E5+G#5+C#6:8 B5+C#6+E6!:2. r:4.', 'A5+C#6+E6:4 A5+C#6+E6:8 E5+A5+C#6!:2. r:4.', 'D#5+F#5+A5+B5:2. D#5+F#5+A5+B5!^:4. r:4.',
      ],
      horns: at(12, { 1: 'r:2. r:4. *C^:4 *C^:8', 2: 'r:2. r:4. *Am7^:4 *Am7^:8', 3: 'r:2. *F^:4 *F^:8 *F^:4.', 4: '*G7:2. *A7:2.', 5: 'r:2. r:4. *D^:4 *D^:8', 6: 'r:2. r:4. *Bm7^:4 *Bm7^:8', 7: 'r:2. *G^:4 *G^:8 *G^:4.', 8: '*A7:2. *B7:2.', 9: 'r:2. r:4. *E^:4 *E^:8', 10: 'r:2. r:4. *C#m7^:4 *C#m7^:8', 11: 'r:2. *A^:4 *A^:8 *A^:4.', 12: '*B7:2. *B7!^:4. r:4.' }),
      bells: ['C5:2. G4:2.', 'A4:2. E4:2.', 'F4:2. C5:2.', 'G4:2. A4:2.', 'D5:2. A4:2.', 'B4:2. F#4:2.', 'G4:2. D5:2.', 'A4:2. B4:2.', 'E5:2. B4:2.', 'C#5:2. G#4:2.', 'A4:2. E5:2.', 'B4:2. B4:2.'],
      claps: { clap: '.........xxx | .........xxx | ......x.xx.. | ...x.....x.. | .........xxx | .........xxx | ......x.xx.. | ...x.....x.. | .........xxx | .........xxx | ......x.xx.. | ...x..x..x.x' },
      bass: 'C3 - C3 G2 - - C3 - C3 E3 - - | A2 - A2 E2 - - A2 - A2 C3 - - | F2 - F2 C3 - - A2 - A2 F2 - - | G2 - G2 B2 - - A2 - A2 C#3 - - | D3 - D3 A2 - - D3 - D3 F#3 - - | B2 - B2 F#2 - - B2 - B2 D3 - - | G2 - G2 D3 - - B2 - B2 G2 - - | A2 - A2 C#3 - - B2 - B2 D#3 - - | E3 - E3 B2 - - G#2 - G#2 E2 - - | C#3 - C#3 G#2 - - C#3 - C#3 E3 - - | A2 - A2 E3 - - C#3 - C#3 A2 - - | B2 - B2 F#2 - - B2^ r r r r r',
      chop: skank('C | Am7 | F | G7 A7 | D | Bm7 | G | A7 B7 | E | C#m7 | A | B7'), strings: skank('C | Am7 | F | G7 A7 | D | Bm7 | G | A7 B7 | E | C#m7 | A | B7'),
      kit: { kick: 'x..x..x..x..', snare: '...X.....X.. | ...X.....X.x | ...X.....X.. | ...X.....Xxx', hat: 'x.xx.xx.xx.x', crash: 'x........... | . | . | . | x........... | . | . | . | x........... | . | . | .' },
      hands: { tamb: 'xoXxoXxoXxoX | xoXxoXxoXxxX | xoXxoXxoXxoX | xoXxoXxxXXXX' },
      pegs: ['G6 C6 E6 G6 C6 E6 G6 C6 E6 G6 C6 E6', 'G6 A5 C6 G6 A5 C6 G6 A5 C6 G6 A5 C6', 'A6 C6 F6 A6 C6 F6 A6 C6 F6 A6 C6 F6', 'G6 B5 F6 G6 B5 F6 A6 C#6 G6 A6 C#6 G6', 'A6 D6 F#6 A6 D6 F#6 A6 D6 F#6 A6 D6 F#6', 'A6 B5 D6 A6 B5 D6 A6 B5 D6 A6 B5 D6', 'B6 D6 G6 B6 D6 G6 B6 D6 G6 B6 D6 G6', 'A6 C#6 G6 A6 C#6 G6 B6 D#6 A6 B6 D#6 A6', 'B6 E6 G#6 B6 E6 G#6 B6 E6 G#6 B6 E6 G#6', 'B6 C#6 E6 B6 C#6 E6 B6 C#6 E6 B6 C#6 E6', 'C#6 E6 A6 C#6 E6 A6 C#6 E6 A6 C#6 E6 A6', 'B5 D#6 A6 B5 D#6 A6 B6^ r r r r r'],
      castanets: { rim: 'x.xxxxx.xxxx | % | % | xxxxxxxxxxxx' },
    } },

    // And down all the stairs at once.
    T: { bars: 4, play: {
      box: ['E6 D6 C6 B5 C6 D6 C6 B5 A5 G#5 A5 B5', 'A5 G5 F5 E5 F5 G5 F5 E5 D5 C5 D5 E5', 'D5 C5 B4 A4 B4 C5 B4 A4 G#4 F4 G#4 B4', 'E4 G#4 B4 D5 F5 G#5 B5!^ r r r r r'],
      fiddle: ['.', 'r:2. r:4. A5:8 B5 C6', 'B5 A5 G#5 F5 G#5 A5 G#5 F5 E5 D5 E5 F5', 'G#4 B4 D5 F5 G#5 B5 D6!^ r r r r r'],
      tuba: 'E2 r E2 r | F2 r F2 r | E2 r E2 r | E2 r E2^ r',
      chop: [pah('E7 | F | E7'), 'r *E7b9^ *E7b9!^ r'],
      strings: [skank('E7 | F | E7'), '.'],
      claps: { clap: at(4, { 4: '.........x.x' }) },
      hands: { tamb: 'XooxooXooxoo | % | XooxooXxxxxx | r..r..X.....', kick: 'x.....x..... | % | % | x..x..x.....' },
      pegs: ['.', '.', 'B5 E6 B5 G#5 B5 E6 B5 E6 G#6 B6 G#6 E6', 'E5 G#5 B5 D6 F6 G#6 B6^ r r r r r'],
      castanets: { rim: 'xxxxxxxxxxxx | xxxxxxxxxxxx | xxxxxxxxxxxx | x..x..x..x.x' },
    } },
  },
  intro: 'I',
  form: 'A A2 B C A3 D T',
});
