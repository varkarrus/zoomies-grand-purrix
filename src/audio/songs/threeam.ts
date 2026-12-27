// 3:00 AM: the Breakfast Dash, remembered by somebody who cannot sleep. The same riff over the same harmony (see kitchen.ts), but in
// G minor, a third slower, on a music box with a tired spring, with the fridge humming G all night long.
//
// Twice the cat gets the zoomies (Z): the song jumps to exactly double time and runs through the riff the way it goes in daylight, falls
// over something, and it is 3:00 AM again. The motif comes slowly, in brass (B), and is laid over the riff in the last chorus (A3), as in
// the kitchen. Only its second note from the top is a semitone too low, as if someone had moved the furniture.
import { motif, song } from '../sequencer.ts';

export const riff = [
  'D5:4 Eb5:8 G5!:4 Eb5:8 D5:4', 'Bb4{fall}:2 r:2', 'Eb5:4 F5:8 Ab5!:4 F5:8 Eb5:4', 'C5{fall}:2 r:2',
  'G5:4 Ab5:8 C6!:4 Ab5:8 G5 Eb5', 'D5:4. Eb5:8 F5:4 Eb5:4', 'C#5:8 E5 G5 Bb5 Bb5!:4 A5:8 F#5', 'G5{fall}:2 r:2',
];
// diminished sevenths over the roots D and A: D7b9 and A7b9, without the root rubbing against the ninth
const chords = 'Gm | Eb | Ab | F#dim7 | Cm7 Ab | Gm Eb | C#dim7 D7#5 | Gm';
const last = 'Gm | Gm7 | Ab | D7 | Cm7 | Gm Eb | C#dim7 D7 | Gm'; // where the motif has to fit as well
const long = (t = chords): string => t.split('|').map((b) => { const [x, y] = b.trim().split(' '); return y ? `*${x}:2 *${y}:2` : `*${x}:1`; }).join(' | ');

/** Sixteenths that gallop on one note and kick an octave higher at the end of the bar. */
const half = (r: string): string => `${r}! . ${r} ${r} ${r} . ${r} ${r}`;
const drive = (bars: string): string => bars.split('|').map((b) => { const [x, y = x] = b.trim().split(' '); return `${half(x)} ${half(y)}`; }).join(' | ');
const roots = 'G1 | Eb2 | Ab1 | D2 | C2 Ab1 | Bb1 Eb2 | A1 D2 | G1';

const tock = { woodH: 'x.......x.......', woodL: '....x.......x...' };
// the crockery that finishes the sentences of the riff by day, from somewhere behind the sink
const drip = { ride: '. | ..x.xx.. | . | . | . | . | . | ..x.xx..', bell: '. | ......X. | . | . | . | . | . | ......X.', tomH: '. | . | . | ..x..... | . | . | . | .', tomM: '. | . | . | ....xx.. | . | . | . | .', tomL: '. | . | . | ......X. | . | . | . | .' };

export default song({
  id: 'threeam', title: 'Why Are You Awake',
  bpm: 118, key: 'G minor', space: 'hall', reverb: 0.8, echo: { beats: 0.75, feedback: 0.42, tone: 2200 },
  tracks: {
    kit: { kit: 'electro', vol: 0.88, fx: { hp: 46 } }, // the fridge already hums down there
    zoom: { kit: 'breaks', vol: 0.74 },
    clock: { kit: 'toy', vol: 0.8, stem: 'music', rev: 0.25 },
    sink: { kit: 'kitchen', vol: 0.5, stem: 'music', rev: 0.6 },
    hum: { inst: 'subBass', vol: 0.42, fx: { tremolo: [1.6, 0.25] } },
    bass: { inst: 'synthBass', vol: 0.95, pump: 0.35, fx: { hp: 62 } },
    pad: { inst: 'warmPad', vol: 0.42, voicing: 'open', range: 'G3 G5', pump: 0.45 },
    saws: { inst: 'superSaw', vol: 0.3, voicing: 'open', range: 'G3 G5', pump: 0.6, pan: 0.15 },
    arp: { inst: 'synthPluck', vol: 0.32, pan: -0.4, echo: 0.3, range: 'G3 G4', arp: { rate: 16, mode: 'up', octaves: 2 } },
    fear: { inst: 'tremoloStrings', vol: 0.4, pan: 0.25 },
    choir: { inst: 'choir', vol: 0.42, voicing: 'open', range: 'G3 G5' },
    bell: { inst: 'churchBell', vol: 0.7, pan: 0.2 },
    stabs: { inst: 'spiccato', vol: 0.5, pan: 0.3, voicing: 'close', range: 'G3 G4' },
    air: { inst: 'riser', vol: 0.4 },
    // tunes
    box: { inst: 'musicBox', vol: 0.95, stem: 'lead', echo: 0.25, rev: 0.4, fx: { vibrato: [0.9, 34] } }, // the spring is tired
    lead: { inst: 'sawLead', vol: 1.17, stem: 'lead', echo: 0.18, fx: { chorus: 0.35 } },
    brass: { inst: 'synthBrass', vol: 1.06, stem: 'lead' },
    ghost: { inst: 'theremin', vol: 0.6, stem: 'lead', pan: -0.3, rev: 0.5 },
    felt: { inst: 'feltPiano', vol: 1.35, stem: 'lead', echo: 0.3, rev: 0.4 },
    chase: { inst: 'xylophone', vol: 0.82, stem: 'lead', pan: 0.12 },
    cat: { inst: 'meow', vol: 0.7, stem: 'lead', echo: 0.35, rev: 0.6 },
    // last lap: it is behind you
    paws: { kit: 'breaks', vol: 0.75, stem: 'final' },
    heels: { inst: 'chipPulse', vol: 0.38, stem: 'final', pan: 0.35, echo: 0.2 },
  },
  sections: {
    // One. Two. Three.
    I: { bars: 3, play: {
      bell: 'G3!:1 | G3!:1 | G3!:1', clock: tock, hum: 'G1:1 | G1:1 | G1:1',
      bass: { notes: drive('G1 | G1 | G1 Ab1'), cut: [120, 2400] },
      fear: { notes: 'G4+Ab4:1 | G4+Ab4:1 | D5+Eb5:1', vol: [0.1, 1.2] },
      kit: { kick: '. | x...x...x...x... | x...x...x...x...', snare: '. | . | ........x.x.xxxX' },
      air: '. | . | G6:1',
    } },

    A: { bars: 8, play: {
      box: riff, clock: tock, sink: drip, hum: 'G1:1',
      bass: { notes: drive(roots), cut: [500, 2600] },
      pad: { notes: long(), vol: 0.8 },
      kit: { kick: 'x...x...x...x...', hat: '..5...5...5...5. | ..5...5...5...55', clap: '. | . | . | . | ....x.......x... | ....x.......x... | ....x.......x... | ....x.......x.x.', tomL: '. | . | . | ..........x.x... | . | . | . | .' },
      fear: { notes: '. | . | . | F#4+A4:1 | . | . | Bb4+C#5:2 Bb4+C5:2 | .', vol: 0.7 },
      paws: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
      heels: ['.', motif('G5', 'minor', 'beat'), '.', '.', '.', '.', '.', motif('G5', 'minor', 'beat')],
    } },

    // It is in the hallway now.
    A2: { bars: 8, play: {
      lead: riff.map((b) => b.replace('{fall}', '')), box: { notes: riff, oct: 1, vol: 0.4 },
      ghost: ['.', 'r:4 Eb5:4 >G5:2', '.', 'r:4 F#5:4 >A5:2', '.', '.', '.', 'r:4 D5:4 >Bb5:4. >A5:8'],
      clock: tock, sink: drip,
      bass: drive(roots), saws: long(), pad: long(), arp: long(),
      kit: { kick: 'x...x...x...x...', snare: '....X.......X... | ....X.......X..o', clap: '....x.......x...', hat: 'x.oxx.oxx.oxx.ox', ohat: '..x...x...x...x.', tomH: '. | . | . | ........x.x..... | . | . | . | ........xx......', tomL: '. | . | . | ............x.x. | . | . | . | ............xxxx', crash: 'x | . | . | . | . | . | . | .' },
      paws: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
      heels: ['.', motif('G5', 'minor', 'beat'), '.', '.', '.', '.', '.', motif('G5', 'minor', 'beat')],
    } },

    // !!!
    Z: { bars: 4, bpm: 236, play: {
      chase: ['D5:4 E5:8 G5!:4 E5:8 D5:4', 'B4^:4 r:4. D5:8 G5 B5', 'E5:4 F#5:8 A5!:4 F#5:8 E5:4', 'C5^:4 r:4. E5:8 A5 C6'],
      lead: { notes: ['D5:4 E5:8 G5!:4 E5:8 D5:4', 'B4^:4 r:2.', 'E5:4 F#5:8 A5!:4 F#5:8 E5:4', 'C5^:4 r:2.'], vol: 0.7 },
      bass: 'G2 D2 B2 G2 | E2 B2 G#2 E2 | A2 E2 C3 A2 | D2 A2 F#2 D2',
      stabs: '. *G6^ . *G6^ | . *E7^ . *E7^ | . *Am7^ . *Am7^ | . *D9^ . *D9^',
      zoom: { kick: 'x.x...x...x.....', snare: '....x..x.x..x..x', hat: 'x.x.x.x.x.x.x.x.', crash: 'x | . | . | .' },
      paws: { kick: 'x...x...x...x...', tamb: 'xoxoxoxoxoxoxoxo' },
      heels: { notes: '*G6 | *E7 | *Am7 | *D9'.replace(/\*(\S+)/g, '*$1:8 =:8 =:8 =:8 =:8 =:8 =:8 =:8'), vol: 0.7 },
    } },

    // Nothing. It was nothing.
    B: { bars: 8, play: {
      brass: [motif('G3', 'minor', 'bar'), motif('G3', 'minor', 'bar')],
      ghost: { notes: 'r:2 >D5:2 | -:4 >G5:2. | >F5:2 >C5:2 | >D5:4 >F#5:2. | >G5:2 >F5:2 | >D5:2 >Bb4:2 | >A4:2 >C#5:2 | >D5:4 >C5:4 >A4:2', vol: 0.8 },
      choir: '*Gm7:1 | *Gm:1 | *F:1 | *D7:1 | *Gm7:1 | *Bb:1 | *A7#5:1 | *D7:1', // over E flat in 2 and 5, over A flat in 6
      saws: '*Gm:1 | *Gm:1 | *F:1 | *D:1 | *Gm:1 | *Bb:1 | *A7#5:1 | *D7:1',
      arp: '*Gm7 | *Gm9 | *F | *D7 | *Gm9 | *Bb | *A7#5 | *D7',
      bass: drive('G1 | Eb2 | A1 | D2 | Eb2 | Ab1 | A1 | D2'), bell: 'G3:1 | . | . | D3:1 | G3:1 | . | . | D3:1',
      clock: tock,
      kit: { kick: 'x.....x...x..... | x.....x...x...x.', snare: '........X.......', clap: '........x.......', hat: '7.4.6.4.7.4.6.44', tomM: '. | . | . | ..........x.x... | . | . | . | ..........x.....', tomL: '. | . | . | ..............xx | . | . | . | ............xxxx', crash: 'x | . | . | . | x | . | . | .' },
      paws: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
      heels: [motif('G5', 'minor', 'beat'), '.', '.', '.', motif('G5', 'minor', 'beat'), '.', '.', '.'],
    } },

    // The clock. The fridge. A floorboard. And then that sound.
    C: { bars: 8, play: {
      clock: tock, hum: 'G1:1', sink: { bell: '. | . | ............x... | . | . | . | . | .', ride: '. | ........x....... | . | . | . | ........x..x.... | . | .' },
      felt: ['D5:4 Eb5:8 G5:4 Eb5:8 D5:4', 'Bb4:1', 'Eb5:4 F5:8 Ab5:4 F5:8 Eb5:4', 'C5:1', 'G5:4 Ab5:8 C6:4 Ab5:8 G5 Eb5', 'D5:4. Eb5:8 F5:4 Eb5:4', 'C#5:2 -:2', 'r:1'],
      pad: { notes: 'G3+Bb3:1 | G3+Bb3+Eb4:1 | Ab3+C4:1 | F#3+C4+Eb4:1 | G3+C4+Eb4:1 | G3+Bb3+Eb4:1 | G3+Bb3+C#4+E4:1 | F#3+C4+Eb4+A4:1', vol: [0.9, 1.3] },
      fear: { notes: '. | . | . | . | G4+Ab4:1 | G4+Bb4:1 | Bb4+C#5:1 | A4+C5+F#5:2. r:4', vol: [0, 0, 1.3] },
      kit: { kick: '. | . | . | . | o..o............ | o..o....o..o.... | x..x....x..x.... | x..x..x..x..x...', tomL: '. | . | . | . | . | . | . | ..............xx' },
      bell: '. | . | . | . | . | . | . | D3!:1', cat: '. | . | . | . | . | . | r:2 G4:4. r:8 | .',
      air: '. | . | . | . | . | . | . | D7:2. r:4',
      paws: { hat: 'x...x...x...x...', kick: '. | . | . | . | . | . | x.x.x.x.x.x.x.x. | x.x.x.x.x.x.x.x.' },
    } },

    // !!! !!! !!!  And over the bin, and into the pans.
    Z2: { bars: 8, bpm: 236, play: {
      chase: ['D5:4 E5:8 G5!:4 E5:8 D5:4', 'B4^:4 r:4. D5:8 G5 B5', 'E5:4 F#5:8 A5!:4 F#5:8 E5:4', 'C5^:4 r:4. E5:8 A5 C6', 'G5:4 A5:8 C6!:4 A5:8 G5 Eb5', 'D5:4. E5:8 F5:4 E5:4', 'C#5:8 E5 G5 B5 Bb5!:4 A5:8 F#5', 'G5^:4 r:2.'],
      lead: { notes: ['D5:4 E5:8 G5!:4 E5:8 D5:4', 'B4^:4 r:2.', 'E5:4 F#5:8 A5!:4 F#5:8 E5:4', 'C5^:4 r:2.', 'G5:4 A5:8 C6!:4 A5:8 G5 Eb5', 'D5:4. E5:8 F5:4 E5:4', 'C#5:8 E5 G5 B5 Bb5!:4 A5:8 F#5', 'G5^:4 r:2.'], vol: 0.7 },
      brass: { notes: '. | r:2 B4^:4 D5^ | . | r:2 C5^:4 F#5^ | C5:2 Eb5:2 | B4:2 G#4:2 | G4:2 F#4:2 | G4!^:4 r:2.', vol: 0.8 },
      bass: 'G2 D2 B2 G2 | E2 B2 G#2 E2 | A2 E2 C3 A2 | D2 A2 F#2 D2 | A2 E2 C3 Eb3 | B2 G2 E2 G#2 | A2 E2 D2 F#2 | G2 . . .',
      stabs: '. *G6^ . *G6^ | . *E7^ . *E7^ | . *Am7^ . *Am7^ | . *D9^ . *D9^ | . *Am7^ . *Cm6^ | . *G6^ . *E7b9^ | . *A9^ . *D7#5^ | *G6!^ . . .',
      zoom: { kick: 'x.x...x...x..... | % | % | % | % | % | % | X...............', snare: '....x..x.x..x..x | % | % | % | % | % | ....x..xxx.xxxxx | .', hat: 'x.x.x.x.x.x.x.x. | % | % | % | % | % | % | .', crash: 'x | . | . | . | x | . | . | .' },
      sink: { crash: '. | . | . | . | . | . | . | X...............', tomH: '. | . | . | . | . | . | . | ..x..x..........', tomM: '. | . | . | . | . | . | . | ....x...x.......', bell: '. | . | . | . | . | . | . | ...........x..x.', vol: 1.6 },
      paws: { kick: 'x...x...x...x... | % | % | % | % | % | % | .', tamb: 'xoxoxoxoxoxoxoxo | % | % | % | % | % | % | .' },
      heels: { notes: '*G6 | *E7 | *Am7 | *D9 | *Am7 | *G6 | *A9'.replace(/\*(\S+)/g, '*$1:8 =:8 =:8 =:8 =:8 =:8 =:8 =:8') + ' | .', vol: 0.7 },
    } },

    // And this is how it all fits together, unfortunately.
    A3: { bars: 8, play: {
      lead: riff.map((b) => b.replace('{fall}', '')),
      brass: ['D4:4 F4 G4:2', 'D4:4 F4 Bb4:2', 'Ab4:4 G4 F4:2', 'D4:1', 'G4:4 Bb4 C5:2', 'G4:4 Bb4 Eb5:2', 'A4:4 G4 F#4:2', 'D4:2 r:2'], // the second time from C minor, and only the end finds the way home
      box: { notes: riff, oct: 1, vol: 0.4 },
      choir: long(last), saws: { notes: long(last), vol: 1.15 }, arp: { notes: long(last), vol: 1.1 }, bass: drive('G1 | Eb2 | Ab1 | D2 | C2 | Bb1 Eb2 | A1 D2 | G1'), bell: 'G3:1 | . | . | . | G3:1 | . | . | .',
      clock: tock, sink: drip,
      kit: { kick: 'x...x...x...x... | x...x...x...x..x', snare: '....X.......X... | ....X.......X..o | ....X.......X... | ....X...o.o.X.oo | ....X.......X... | ....X.......X..o | ....X.......X... | ....X..x..x.XxXX', clap: '....x.......x...', hat: 'x.oxx.oxx.oxx.ox', ohat: '..x...x...x...x.', crash: 'X | . | . | . | x | . | . | .' },
      paws: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
      heels: ['.', motif('G5', 'minor', 'beat'), '.', '.', '.', '.', '.', motif('G5', 'minor', 'beat')],
    } },
  },
  intro: 'I',
  form: 'A A2 Z B C Z2 A3',
});
