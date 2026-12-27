// Cats and Dogs, Mostly Cats: the tarantella with a storm on the drum stool. A storm has terrible timing, but it learns.
//
// Everybody in the street does what one does: sees the flash and counts, on the sticks, until the thunder. First it is four beats away (A), then
// three (A2). Grandmother does not look up; she has put three buckets under the hole in the roof, and the buckets have rhythm (C). The sunny
// tune from the skylight has gone minor, the thunder is two beats off (B), then one (A3), and when the whole street stands in the square and
// shouts the motif, flash and thunder come exactly where the claps used to be (D): it has found the beat. Then it is over, as it always is just
// when one has got all the washing in. Drip.
//   last lap: the gale has the sheets, bows as short as they go, and somebody up in the belfry holding on to a tin whistle.
import { afterDark, shift, song } from '../sequencer.ts';
import { at, chords, chorusLine, pah, shout, skank, spinning, tune } from './washday.ts';

/** From A major to A minor: the same tune with the light gone. The dominant keeps its sharps. */
const cloudy = chorusLine.map((b, i) => (i === 3 || i === 6 ? b : b.replaceAll('C#', 'C').replaceAll('F#', 'F').replaceAll('A#', 'A')));
const cloudyChords = 'Am | Am | Dm6 | D#dim7 | Am | F7 | B7 | E7', fair = 'C | Am7 | F | G7 A7 | D | Bm7 | G | A7 B7 | E | C#m7 | A | B7';
/** Triplets for a gale: one chord a bar, or two. */
const gust = (bars: string): string => bars.split('|').map((b) => { const [a, c] = b.trim().split(/\s+/); return c ? `*${a}:2. *${c}:2.` : `*${a}:1.`; }).join(' | ');
const heel = 'x.....x.....', feet = 'x..x..x..x..';

export default afterDark(song({
  id: 'washday-b', title: '',
  bpm: 192, meter: '12/8', key: 'A minor', space: 'hall', reverb: 1.05,
  tracks: {
    storm: { inst: 'thunder', vol: 1.05, stem: 'drums', rev: 0.3 },
    flash: { kit: 'orchestra', vol: 0.7, pan: 0.25 },
    skin: { kit: 'taiko', vol: 0.7 },
    hands: { kit: 'hands', vol: 0.85 },
    rain: { kit: 'rain', vol: 0.62, pan: -0.1 },
    count: { kit: 'brush', vol: 0.9, stem: 'music', pan: 0.2 },     // one, two, three ...
    buckets: { kit: 'rain', vol: 1.1, stem: 'music' },
    tuba: { inst: 'tuba', vol: 0.85 },
    bass: { inst: 'bowedBass', vol: 0.6 },
    chop: { inst: 'nylonGuitar', vol: 0.6, pan: -0.4, range: 'E3 C5' },
    bows: { inst: 'spiccato', vol: 0.45, pan: 0.4, range: 'G3 B4' },
    shiver: { inst: 'tremoloStrings', vol: 0.42, pan: -0.15, range: 'E4 E5', voicing: 'triad' },
    wind: { inst: 'windHowl', vol: 0.5, rev: 0.4 },
    cuckoo: { inst: 'ocarina', vol: 0.6, pan: 0.35 },
    fiddle: { inst: 'violin', vol: 1.05, stem: 'lead', pan: 0.08 },
    reed: { inst: 'clarinet', vol: 1, stem: 'lead', pan: -0.25 },
    mandolin: { inst: 'mandolin', vol: 0.8, stem: 'lead', pan: 0.25 },
    horns: { inst: 'horn', vol: 0.75, stem: 'lead', pan: 0.3 },
    gale: { inst: 'spiccato', vol: 0.95, stem: 'final', pan: -0.35, voicing: 'triad', range: 'C5 E6', arp: { rate: 8, mode: 'updown', octaves: 1 } },
    fife: { inst: 'tinWhistle', vol: 0.8, stem: 'final', pan: 0.3 },
    sheets: { kit: 'taiko', vol: 0.8, stem: 'final' },
  },
  sections: {
    // Is that a lorry?
    I: { bars: 4, play: {
      storm: 'E1:1. | . | r:2. D2:2. | .',
      fiddle: ['.', 'E5 F5 E5 D#5 E5 A5 C6! - - r r r', '.', 'E5 F5 E5 D#5 E5 F5 E5 D#5 E5 F5 G#5 B5'],
      count: { claves: '. | ...x..x..x.. | . | .' }, flash: { splash: '. | . | x........... | .' },
      buckets: { tomM: 'x........... | ......x..... | x........x.. | x..x..x..x..', tomH: '. | . | .....x...... | .....x.....x' },
      tuba: ['.', 'A2 r r r', '.', 'E2 E2 E2 G#2'], wind: { notes: 'A3:1. | -:1. | E3:1. | -:1.', vol: [0.3, 1] },
      hands: { tamb: '. | . | x..x..x..x.. | XooxooXooxxx' }, bows: '. | r *Am^ r *Am^ | . | r *E7^ *E7^ *E7^',
    } },

    // Four beats. That is miles away.
    A: { bars: 8, play: {
      fiddle: [...tune, 'A5 - - E5 - - A5!^ r r r r r'],
      tuba: 'A2 r E2 r | G2 r D2 r | F2 r C3 r | E2 r B2 G#2 | A2 r C3 r | D3 r F2 r | B2 r E2 G#2 | A2 E2 A2 r',
      chop: pah(`${chords} | Am`),
      flash: { splash: at(8, { 1: 'x...........', 5: 'x...........' }) }, count: { claves: at(8, { 1: '...x..x..x..', 5: '...x..x..x..' }) },
      storm: at(8, { 2: 'D2:1.', 6: 'D2:1.' }), skin: { kick: at(8, { 2: 'X...........', 6: 'X...........' }) },
      hands: { tamb: 'XooxooXooxoo | % | % | XooxooXooxxx', kick: heel, snare: '...x.....x..' },
      rain: { hat: 'x....x..x... | ..x...x....x', ohat: '....x....... | .........x..' },
      gale: gust(`${chords.replace('Bm7b5 Bm7b5 Am E7', 'Bm7b5 E7')} | Am`), sheets: { snare: 'x.xo.xx.xo.x', tomL: 'x.....x.....' },
      fife: at(8, { 2: 'r:2. G6{trill}:2.', 4: 'r:2. G#6{trill}:2.', 6: 'r:2. A6{trill}:2.', 8: 'r r r r r r E6 - - F6 G#6 B6' }),
    } },

    // Three. The clarinet has gone to fetch the sheets.
    A2: { bars: 8, like: 'A', play: {
      fiddle: [...tune.map((b, i) => (i % 2 ? b : spinning[i])), 'A5 - - E5 - - A5!^ r r r r r'],
      reed: ['A4:2. G4:4. E4:4.', 'G4:2. F4:4. D4:4.', 'F4:2. E4:4. C4:4.', 'E4:2. D4:4. E4:4.', 'C4:4. E4:4. A4:4. C5:4.', 'B4:2. A4:4. F4:4.', 'D4:4. F4:4. E4:2.', 'C4:4. E4:4. A3^:4. r:4.'],
      bows: skank(`${chords} | Am E7`), chop: pah(`${chords} | Am E7`),
      tuba: 'A2 E2 A2 C3 | G2 D2 G2 B2 | F2 A2 C3 A2 | E2 G#2 B2 D3 | C3 E3 A2 E2 | D3 A2 F2 D2 | B2 F2 E2 G#2 | A2 E2 A2 E2',
      flash: { splash: at(8, { 1: 'x...........', 5: 'x...........' }) }, count: { claves: at(8, { 1: '...x..x.....', 5: '...x..x.....' }) },
      storm: at(8, { 1: 'r:2. r:4. E2:4.', 5: 'r:2. r:4. A2:4.' }), skin: { kick: at(8, { 1: '.........X..', 5: '.........X..' }) },
      hands: { tamb: 'XooxooXooxoo | % | % | XooxooXooxxx', kick: feet, snare: '...x.....x.x' },
      rain: { hat: 'x..x.x..x.x.', ohat: '....x....x..', shaker: 'x..... ......' },
    } },

    // Drip, drop, drup. The motif, very slowly, as every evening at seven.
    C: { bars: 8, play: {
      mandolin: { notes: ['E5{roll}:4. G5{roll}:4. A5{roll}:2.', 'E5{roll}:4. G5{roll}:4. C6{roll}:2.', 'B5{roll}:4. A5{roll}:4. G5{roll}:2.', 'E5{roll}:2. r:2.', 'E5{roll}:4. G5{roll}:4. A5{roll}:2.', 'E5{roll}:4. G5{roll}:4. C6{roll}:2.', 'B5{roll}:4. A5{roll}:4. F5{roll}:2.', 'E5{roll}:2. r:2.'], vol: [0.75, 0.8, 1] },
      buckets: { tomL: 'x........... | x........x..', tomM: '...x..x..... | ...x........', tomH: '.....x...x.x | ......x.x..x', vol: 0.75 },
      chop: { notes: pah('Fmaj7 | C | G7 | Am | Fmaj7 | C | Dm6 | E7'), vol: 0.85 },
      reed: { notes: ['.', '.', '.', 'r:2. C4:4. E4:4.', 'A4:2. G4:2.', 'E4:2. G4:2.', 'F4:2. A4:2.', 'G#4:4. B4:4. D5:4. B4:4.'], vol: 0.9 },
      tuba: 'F2 r C3 r | E2 r G2 r | D2 r G2 r | A2 r E2 r | F2 r A2 r | E2 r C3 r | F2 r D2 r | E2 E2 E2 G#2',
      count: { woodH: 'x . x .', woodL: '. x . x' }, cuckoo: at(8, { 4: 'r:2. E6^:4. C6^:4.', 8: 'r:2. E6^:4. B5^:4.' }),
      hands: { kick: heel, tamb: '...o.....o.. | % | % | % | ...x.....x.. | % | ...x..x..x.x | X..X..XxxXXX' },
      wind: { notes: 'A3:1. | G3:1. | G3:1. | A3:1. | A3:1. | G3:1. | A3:1. | B3:1.', vol: [0.3, 0.3, 0.9] }, storm: { notes: at(8, { 3: 'G1:1.', 7: 'r:2. F1:2.' }), vol: 0.8 },
      bass: { notes: 'F2:1. | E2:1. | D2:1. | A2:1. | F2:1. | E2:1. | F2:2. D2:2. | E2:1.', vol: 0.8 },
      gale: { notes: gust('Fmaj7 | C | G7 | Am | Fmaj7 | C | Dm6 | E7'), vol: [0.4, 0.4, 1] }, sheets: { snare: at(8, { 5: 'x..o..x..o..', 6: 'x..o..x..o..', 7: 'x.xo.xx.xo.x', 8: 'xxxxxxXXXXXX' }) },
    } },

    // Two. The skylight: up here it was sunny once.
    B: { bars: 8, play: {
      fiddle: [...cloudy, 'G#5:4 F5:8 E5:4 G#5:8 B5^:4. r:4.'],
      horns: ['A3:2. E4:2.', 'E4:4. C4:4. A3:2.', 'D4:2. F4:2.', 'F#4:4. D#4:4. C4:2.', 'E4:2. A4:2.', 'A4:4. F4:4. C4:2.', 'D#4:2. F#4:2.', 'E4:4. D4:4. B3^:4. r:4.'],
      reed: ['.', 'r:2. E4:8 A4 C5 E5 C5 A4', '.', 'r:2. F#4:8 A4 C5 D#5 C5 A4', '.', 'r:2. F4:8 A4 C5 Eb5 C5 A4', '.', '.'],
      tuba: 'A2 r E2 r | C3 r A2 r | D3 r A2 r | D#3 r C3 r | E3 r A2 r | F2 r A2 r | B2 r F#2 D#2 | E2 B2 E2^ r',
      chop: skank(cloudyChords), bows: skank(cloudyChords), shiver: '*Am:1. | *Am:1. | *Dm6:1. | *D#dim7:1. | *Am:1. | *F7:1. | *B7:1. | *E7:2. r:2.',
      flash: { splash: 'x........... | .' }, count: { claves: '...x........ | .' }, storm: 'r:2. E2:2. | . | r:2. A2:2. | . | r:2. A2:2. | . | r:2. B2:2. | r:2. B2:2.', skin: { kick: '......X..... | . | ......X..... | . | ......X..... | . | ......X..... | X..X..X.....' },
      hands: { tamb: '..x..x..x..x', kick: feet, snare: '...x.....x.x' }, rain: { hat: 'x.xx.xx.xx.x', ohat: '....x....x..', shaker: 'x.....o.....' },
      wind: { notes: 'E4:1. | -:1. | A4:1. | -:1. | E4:1. | F4:1. | F#4:1. | G#4:1.', vol: [0.5, 1.2] },
      gale: gust(cloudyChords), sheets: { snare: 'x.xo.xx.xo.x | % | % | xxxxxxxxxxxx', tomL: 'x..x..x..x..' }, fife: at(8, { 2: 'r:2. E6{trill}:2.', 4: 'r:2. F#6{trill}:2.', 6: 'r:2. A6{trill}:2.', 8: 'r:2. B6!^:4. r:4.' }),
    } },

    // One. Everybody pulls.
    A3: { bars: 8, like: 'A2', play: {
      fiddle: [...spinning, 'A5 - - E5 - - B5!^ r r D6!^ r r'],
      reed: { notes: [...tune, 'A5 - - E5 - - F5!^ r r B5!^ r r'], oct: -1 },
      horns: ['C4{vib}:2. E4:2.', 'B3:2. D4:2.', 'A3:2. C4:2.', 'G#3:2. B3:4. D4:4.', 'C4:4. E4:4. E4:2.', 'F4:2. D4:4. B3:4.', 'D4:4. F4:4. E4:4. D4:4.', 'C4:4. E4:4. F4:4. G4:4.'],
      shiver: { notes: '*Am:1. | *G:1. | *F:1. | *E7:1. | *Am:1. | *Dm6:1. | *Bm7b5:2. *Am:4. *E7:4. | *Am:2. *G7:2.', vol: 0.9 },
      tuba: 'A2 E2 A2 C3 | G2 D2 G2 B2 | F2 A2 C3 A2 | E2 G#2 B2 D3 | C3 E3 A2 E2 | D3 A2 F2 D2 | B2 F2 E2 G#2 | A2 E2 G2 B2',
      bows: skank(`${chords} | Am G7`), chop: skank(`${chords} | Am G7`),
      flash: { splash: 'x........... | .' }, count: { claves: '.' }, storm: 'r:4. A2:2.+4. | . | r:4. C3:2.+4. | . | r:4. A2:2.+4. | . | r:4. D3:2.+4. | .', skin: { kick: '...X........ | . | ...X........ | ......x..x..' },
      hands: { tamb: 'XooxooXooxoo | % | % | XooxooXooxxx', kick: feet, snare: '...x.....x.x' }, rain: { hat: 'xxxxxxxxxxxx', ohat: '..x..x..x..x', shaker: 'x..x..x..x..' },
      wind: { notes: 'E4:1. | D4:1. | C4:1. | B3:1. | E4:1. | D4:1. | D4:1. | G4:1.', vol: [0.8, 1.3] }, gale: gust('Am | G | F | E7 | Am | Dm6 | Bm7b5 E7 | Am G7'),
    } },

    // None. It is here, and it is in time.
    D: { bars: 12, play: {
      fiddle: { notes: [...shout, 'G5:2. E5:8 F#5 G5 A5 B5 C#6', ...shout.map((b) => shift(b, 2)), 'A5:2. F#5:8 G#5 A5 B5 C#6 D#6', ...shout.map((b) => shift(b, 4)), 'B5{vib}:2. r:2.'], vol: 1.1 },
      horns: { notes: [...shout, 'G5:2. A5:2.', ...shout.map((b) => shift(b, 2)), 'A5:2. B5:2.', ...shout.map((b) => shift(b, 4)), 'B5:2. B5!^:4. r:4.'], oct: -1, vol: 1.15 },
      storm: { notes: 'r:2. r:4. C3:4. | r:2. r:4. C3:4. | r:2. C3:2. | . | r:2. r:4. D3:4. | r:2. r:4. D3:4. | r:2. D3:2. | . | r:2. r:4. E3:4. | r:2. r:4. E3:4. | r:2. E3:2. | r:2. B3!:2.', vol: 0.85 },
      flash: { splash: '.........x.. | .........x.. | ......x..... | . | .........x.. | .........x.. | ......x..... | . | .........x.. | .........x.. | ......x..... | ......X.....', crash: at(12, { 1: 'x...........', 5: 'x...........', 9: 'x...........' }) },
      skin: { kick: '.........X.. | .........X.. | ......X..... | x..x..x..x..', tomL: '..........xx | ..........xx | ........xx.. | xxxxxxxxxxxx' },
      tuba: 'C3 G2 C3 E3 | A2 E2 A2 C3 | F2 C3 A2 F2 | G2 B2 A2 C#3 | D3 A2 D3 F#3 | B2 F#2 B2 D3 | G2 D3 B2 G2 | A2 C#3 B2 D#3 | E3 B2 G#2 E2 | C#3 G#2 C#3 E3 | A2 E3 C#3 A2 | B2 F#2 B2^ r',
      chop: skank(fair), bows: skank(fair), shiver: '*C:1. | *Am7:1. | *F:1. | *G7:2. *A7:2. | *D:1. | *Bm7:1. | *G:1. | *A7:2. *B7:2. | *E:1. | *C#m7:1. | *A:1. | *B7:2. r:2.',
      hands: { tamb: 'xoXxoXxoXxoX | % | % | xoXxoXxxXXXX', kick: feet, snare: '...x.....x..' }, rain: { hat: 'xxxxxxxxxxxx' },
      wind: { notes: 'G4:1. | -:1. | A4:1. | G4:1. | A4:1. | -:1. | B4:1. | A4:1. | B4:1. | -:1. | C#5:1. | B4:1.', vol: [0.8, 1.2] },
      gale: gust(fair), sheets: { snare: 'x.xo.xx.xo.x | % | % | xxxxxxxxxxxx', tomL: 'x..x..x..x..' }, fife: at(12, { 1: 'r:2. G6{trill}:2.', 2: 'r:2. A6{trill}:2.', 5: 'r:2. A6{trill}:2.', 6: 'r:2. B6{trill}:2.', 9: 'r:2. B6{trill}:2.', 10: 'r:2. B6{trill}:2.', 12: 'B6{trill}:2. r:2.' }),
    } },

    // And that was that. Somebody forgot a sock.
    T: { bars: 4, play: {
      fiddle: ['E6 D6 C6 B5 C6 D6 C6 B5 A5 G#5 A5 B5', 'A5 G5 F5 E5 F5 G5 F5 E5 D5 C5 D5 E5', 'D5 C5 B4 A4 B4 C5 B4 A4 G#4 F4 G#4 B4', 'E4^ r r r r r r r r E5 F5 G#5'],
      tuba: 'E2 r E2 r | F2 r F2 r | E2 r E2 r | E2^ r r r',
      chop: [pah('E7 | F | E7'), '.'], rain: { hat: 'x..x.x..x.x. | x....x..x... | x.....x..... | .', ohat: '....x....x.. | ....x....... | .........x.. | .' },
      hands: { tamb: 'XooxooXooxoo | XooxooXooxoo | XooxooX..... | .........xxx', kick: `${heel} | ${heel} | ${heel} | .` },
      buckets: { tomL: '. | . | . | ......x.....', tomH: '. | . | . | ...x........', tomM: '. | . | x.....x..... | x...........' },
      storm: { notes: '. | r:2. F1:2. | . | .', vol: 0.8 }, wind: { notes: 'E4:1. | F4:1. | E4:1. | .', vol: [0.7, 0.3, 0] },
      gale: 'r:1. | r:1. | *E7:1. | .', sheets: { snare: 'x..o..x..o.. | % | x.xo.xx.xo.x | .........xxx' }, cuckoo: '. | . | . | r:2. E6^:8 C6^:4 r:4.',
    } },
  },
  intro: 'I',
  form: 'A A2 C B A3 D T',
}), 'washday-b', { title: 'Cats and Dogs, Mostly Cats', tempo: 1, down: 3, awake: 'all' });
