// Catlantis: a street band on a beach. Steel pans, a surdo you can feel in the sand, and a cuica, the drum that is rubbed from the inside
// until it sounds like a monkey (it is a real model of one, see cuica.ts). Nobody has found the monkey.
//
// The pans have the tune (A) and leave a hole at the end of every second line; the monkey always has something to say about it. The Zoomies
// motif is the chorus, on the rhythm that carnival runs on: three, three, two. In the break (S) everybody stops for the monkey, who first
// shows off, then laughs at them, and then turns out to know the hook. Under water (U) it is the same tune at half the speed: the pans
// from far above, and a choir of mercats who have all the time in the world. The geyser (R) brings the band back up, dripping.
import { motif, song } from '../sequencer.ts';

/** `n` bars of nothing except for these. */
const at = (n: number, bars: Record<number, string>): string => Array.from({ length: n }, (_, i) => bars[i + 1] ?? '.').join(' | ');
/** One or two chords a bar into the strumming hand of a samba guitar. */
const strum = (bars: string): string => bars.split('|').map((b) => { const [x, y = x] = b.trim().split(/\s+/); return `*${x} . . *${x}^ . . *${x} . . *${y}^ . . *${y}^ . *${y}^ .`; }).join(' | ');
/** The tenor pans: off the beat, short. */
const skank = (bars: string): string => bars.split('|').map((b) => { const [x, y = x] = b.trim().split(/\s+/); return `r *${x}^ r *${x}^ r *${y}^ r *${y}^`; }).join(' | ');
/** Root and the note below it, leaning on the second half of the beat like a surdo. */
const walk = (bars: string): string => bars.split('|').map((b) => { const [x, y, p = x, q = y] = b.trim().split(/\s+/); return `${x}:8. ${x}:16 ${y}:4 ${p}:8. ${p}:16 ${q}:4`; }).join(' | ');

const verse = 'Eb | Ab Bb7 | Eb | Ab Bb7 | Cm7 | Ab | Fm7 Bb7 | Eb', chorus = 'Eb | Cm7 | Ab | Bb7 | Eb/G | Cm7 | Fm7 Bb7 | Eb';
const tune = [
  'r:8 Bb4 Eb5 G5!:4 F5:8 Eb5:4', 'C5:4. Eb5:8 D5:4 Bb4', 'r:8 Bb4 Eb5 G5!:4 Ab5:8 Bb5:4', 'C6:4. Bb5:8 Ab5:4 F5',
  'r:8 G5 G5 G5!:4 F5:8 Eb5:4', 'r:8 C5 C5 Eb5!:4 D5:8 C5:4', 'Ab4:8 C5 F5 Ab5!:4 G5:8 F5 D5', 'Eb5!:4 r:2.',
];
const hook = ['Bb4!:8. C5:8. Eb5!:8+2', 'Bb4:8. C5:8. G5!:8+2', 'F5!:8. Eb5:8. C5:8+2', 'Bb4:4. r:8 r:2', 'Bb4!:8. C5:8. Eb5!:8+2', 'Bb4:8. C5:8. G5!:8+2', 'Ab5!:8. F5:8. D5:8 F5:8. D5:8. Bb4:8', 'Eb5!:4 r:2.'];
const bassA = 'Eb3 Bb2 | Ab2 Eb3 Bb2 F2 | Eb3 Bb2 G2 Bb2 | Ab2 Eb3 Bb2 D3 | C3 G2 | Ab2 Eb3 | F2 C3 Bb2 F2 | Eb3 Bb2', bassC = 'Eb3 Bb2 | C3 G2 | Ab2 Eb3 | Bb2 F2 | G2 Eb3 | C3 G2 | F2 C3 Bb2 F2 | Eb3 Bb2';

// the battery: surdo on the two, a snare that never quite stops, tamborim on top
const samba = {
  kick: 'x..xx..xx..xx..x', tomL: '....X.......X...', snare: 'xooxooxoxooxooxo', shaker: 'XooxXooxXooxXoox',
  rim: 'x.x.xx.x.x.xx.x. | x.x.xx.x.x.x.xx.', cow: '. | ..x.x...x..x....',
};
// what the monkey says when nobody asked: grunts with the hand on the skin, and a "hoo" that goes up when it feels like it
const chatter = 'Eb4^ . Eb4^ Bb4 - Eb4^ . Bb4 - . Eb4^ Bb4 - G4 - . | Eb4^ . Eb4^ Bb4 - Eb4^ . Bb4 - . Eb4^ Eb5! - >Bb4 - .';

export default song({
  id: 'catlantis', title: 'Nobody Has Found the Monkey',
  bpm: 120, swing: 0.54, swingOn: 16, key: 'Eb major', space: 'room', reverb: 0.95, echo: { beats: 0.75, feedback: 0.35, tone: 2400 },
  tracks: {
    kit: { kit: 'hands', vol: 0.66 },
    battery: { kit: 'funk', vol: 0.52 },
    cuica: { inst: 'cuica', vol: 0.95, stem: 'drums', pan: 0.34 },
    bass: { inst: 'fingerBass', vol: 0.85 },
    deep: { inst: 'subBass', vol: 0.5 },
    guitar: { inst: 'nylonGuitar', vol: 0.5, pan: -0.42, range: 'Eb3 Eb4' },
    tenor: { inst: 'steelDrum', vol: 0.42, pan: 0.4, range: 'G3 G4', voicing: 'triad' },
    horns: { inst: 'brass', vol: 0.5, pan: -0.15, range: 'Bb3 Bb4', voicing: 'triad' },
    ooh: { inst: 'choirOoh', vol: 0.5, voicing: 'open', range: 'Bb3 Bb4' },
    water: { inst: 'airPad', vol: 0.45, range: 'Eb3 Eb4' },
    bubbles: { inst: 'kalimba', vol: 0.5, pan: 0.3, echo: 0.4, rev: 0.4 },
    foam: { inst: 'riser', vol: 0.35 },
    // tunes
    pan: { inst: 'steelDrum', vol: 1.4, stem: 'lead', pan: -0.06 },
    second: { inst: 'steelDrum', vol: 0.78, stem: 'lead', pan: 0.25 },
    trumpet: { inst: 'trumpet', vol: 1.05, stem: 'lead', pan: -0.2 },
    flute: { inst: 'flute', vol: 0.75, stem: 'lead', pan: 0.2 },
    monkey: { inst: 'cuica', vol: 1.45, stem: 'lead', echo: 0.08 },
    mercats: { inst: 'meowChoir', vol: 0.95, stem: 'lead', rev: 0.5 },
    // last lap: carnival has reached the pier
    parade: { kit: 'hands', vol: 0.75, stem: 'final', pan: -0.2 },
    parrot: { inst: 'tinWhistle', vol: 1.05, stem: 'final', pan: 0.32 },
  },
  sections: {
    // First there is only a drum, and something in a palm tree.
    I: { bars: 4, play: {
      kit: { shaker: 'XooxXooxXooxXoox', tomL: '. | ....X.......X... | ....X.......X... | ....X.......X...', kick: '. | . | x..xx..xx..xx..x | x..xx..xx.......', cow: '. | . | . | ..x.x...x..x....' },
      battery: { snare: '. | . | oooooooooooooooo | oooxooxoxxoxxXxX' },
      monkey: ['. . . . . . . . Eb4^ . Eb4^ Bb4 - . . .', '. . . . . . . . Eb4^ . Eb4^ Bb4 - >Eb5! - .', chatter],
      bass: at(4, { 3: 'Eb3:8. Eb3:16 Bb2:4 Eb3:8. Eb3:16 Bb2:4', 4: 'Eb3:8. Eb3:16 Bb2:4 D3:8 C3 Bb2:4' }),
      tenor: at(4, { 3: skank('Eb'), 4: skank('Eb Bb7') }),
      pan: at(4, { 4: 'r:2 Bb4:8 C5 D5:16 Eb5 F5 G5' }),
    } },

    A: { bars: 8, play: {
      pan: tune, kit: samba, cuica: at(8, { 2: '. . . . . . . . . . . . Eb4^ . Eb4^ .', 4: '. . . . . . . . . . Eb4^ . Eb4^ Bb4 - .', 8: '. . . . Eb4^ . Eb4^ Bb4 - >Eb5! - - >Bb4 - - .' }),
      battery: { snare: at(8, { 8: '........o.oxo.xX' }) },
      bass: walk(bassA), guitar: strum(verse), tenor: skank(verse),
      flute: at(8, { 6: 'r:2 r:8 Eb5:8 Ab5:8 C6:8', 7: 'F5:4 r:2.', 8: 'r:4 G5:8 Bb5 r:2' }),
      parade: { tamb: 'xoxXxoxXxoxXxoxX', clap: '..x..x....x..x..' }, parrot: at(8, { 2: 'r:2 F6:8 Ab6 Bb6:4', 4: 'r:2 F6:8 Ab6 Bb6:8 D7', 6: 'r:2 Ab6:8 G6 Eb6:4', 8: motif('Eb5', 'major', 'beat') }),
    } },

    // The hook, on the feet of the crowd.
    C: { bars: 8, play: {
      pan: hook, second: { notes: ['G4!:8. Ab4:8. Bb4!:8+2', 'G4:8. G4:8. Eb5!:8+2', 'C5!:8. C5:8. Ab4:8+2', 'F4:4. r:8 r:2', 'G4!:8. Ab4:8. Bb4!:8+2', 'G4:8. G4:8. Eb5!:8+2', 'C5!:8. Ab4:8. F4:8 D5:8. Bb4:8. F4:8', 'G4!:4 r:2.'] },
      kit: samba, battery: { snare: '....x..o....x..o', crash: at(8, { 1: 'x...............', 5: 'x...............' }) },
      cuica: ['. . . . . . . . Eb4^ . Eb4^ Bb4 - G4 - .', '. . . . . . . . Eb4^ . Eb4^ Eb5! - >Bb4 - .', '. . . . . . . . C4^ . Eb4^ Ab4 - Eb4 - .', '. . . . Bb4 Bb4 . Bb4 - . Eb4^ Bb4! - >F4 - .', '. . . . . . . . Eb4^ . Eb4^ Bb4 - G4 - .', '. . . . . . . . Eb4^ . Eb4^ Eb5! - >Bb4 - .', '.', '. . . . Eb5! D5 C5 Bb4 . Eb4^ Eb4^ . >Bb4! - - .'],
      horns: at(8, { 1: 'r:2 r:8 *Eb^:8 r:8 *Eb^:8', 2: 'r:2 r:8 *Cm^:8 r:8 *Cm^:8', 3: 'r:2 r:8 *Ab^:8 r:8 *Ab^:8', 4: '*Bb7:4. *Bb7^:8 r:4 *Bb7!^:4', 5: 'r:2 r:8 *Eb^:8 r:8 *Eb^:8', 6: 'r:2 r:8 *Cm^:8 r:8 *Cm^:8', 8: '*Eb!^:4 r:2.' }),
      bass: walk(bassC), guitar: strum(chorus), tenor: skank(chorus),
      parade: { tamb: 'xoxXxoxXxoxXxoxX', clap: 'x..x..x.....x...' }, parrot: ['r:2 Eb6:16 G6 Bb6 G6 Eb6:8 r', 'r:2 Eb6:16 G6 C7 G6 Eb6:8 r', 'r:2 Eb6:16 Ab6 C7 Ab6 Eb6:8 r', 'r:2 F6:16 Bb6 D7 Bb6 F6:8 Ab6', 'r:2 Eb6:16 G6 Bb6 G6 Eb6:8 r', 'r:2 Eb6:16 G6 C7 G6 Eb6:8 r', 'F6:8 Ab6 F6 Ab6 F6 Bb6 D7 Bb6', 'Eb7^:4 r:2.'],
    } },

    // The other end of the beach: the shade, two trumpets of the kind that lean on a wall, and the pans running up and down the steps.
    B: { bars: 8, play: {
      trumpet: ['G5!:4. F5:8 Eb5:4 D5', 'Bb4{vib}:2. r:8 Bb4', 'C5:4. Eb5:8 Ab5!:4 G5', 'F5:8 G5 Eb5{vib}:2 r:4', 'Ab5!:4. G5:8 F5:4 Eb5', 'G5!:4. Eb5:8 C5{vib}:2', 'C5:8 Eb5 F5 Ab5!:4 G5:8 F5 Eb5', 'D5:8 F5 Bb5!{vib}:2 r:4'],
      second: { notes: ['r:2 C5:16 Eb5 G5 Eb5 C5 G4 C5 Eb5', 'r:2 Bb4:16 D5 G5 D5 Bb4 G4 Bb4 D5', 'r:2 Ab4:16 C5 Eb5 C5 Ab5 Eb5 C5 Ab4', 'r:2 Bb4:16 Eb5 G5 Bb5 G5 Eb5 Bb4 G4', 'r:2 F4:16 Ab4 C5 F5 Ab5 F5 C5 Ab4', 'r:2 G4:16 C5 Eb5 G5 C6 G5 Eb5 C5', 'r:1', 'r:2 Bb4:16 D5 F5 Ab5 Bb5 Ab5 F5 D5'], vol: 1.1 },
      horns: ['*Cm:1', '*Gm:1', '*Ab:1', '*Eb:1', '*Fm:1', '*Cm:1', '*Ab:4. *Ab^:8 r:8 *Ab^:8 r:4', '*Bb:4. *Bb!^:8 r:2'],
      kit: { ...samba, cow: 'x...x..x..x.x...' }, cuica: { notes: ['Eb4^ . Eb4^ . . . Eb4^ . Eb4^ . Eb4^ G4 - . . .', '. . . . Eb4^ . Eb4^ . D4^ . D4^ G4 - Bb4 - .', 'Eb4^ . Eb4^ . . . Eb4^ . Eb4^ . Eb4^ Ab4 - . . .', '. . . . Eb4^ . Eb4^ . Eb4^ . Eb4^ G4 - Bb4 - .', 'F4^ . F4^ . . . F4^ . F4^ . F4^ Ab4 - . . .', '. . . . Eb4^ . Eb4^ . Eb4^ . Eb4^ G4 - C5 - .', '.', '. . . . F4^ F4^ . F4^ . . . . . . . .'], vol: 1.15 },
      battery: { snare: at(8, { 7: '....x..o..x.x..o', 8: 'x..x..x.oooxoxxX' }), tomH: at(8, { 8: '..........x.....' }) },
      bass: walk('C3 G2 | G2 D3 | Ab2 Eb3 | Eb3 Bb2 | F2 C3 | C3 G2 | Ab2 Eb3 | Bb2 F2'), guitar: strum('Cm7 | Gm7 | Abmaj7 | Eb | Fm7 | Cm7 | Ab | Bb7'),
      parade: { tamb: 'xoxXxoxXxoxXxoxX', rim: 'x.x.xx.x.x.xx.x.' }, parrot: at(8, { 2: 'r:2 G6:8 Bb6 G6 D6', 4: 'r:2 G6:8 Bb6 Eb7:4', 6: 'r:2 G6:8 C7 G6 Eb6', 8: 'r:2 F6:8 Ab6 Bb6 D7' }),
    } },

    // Ladies and gentlemen: the monkey.
    S: { bars: 8, play: {
      monkey: [
        'Eb5! - - Bb4 . Bb4 . Eb4^ Eb5! - - Bb4 . G4 . Eb4^', '. . Eb4^ Eb4^ Bb4 - Eb4^ . Bb4! - >Eb5! - >Bb4 - - .',
        'Eb5 Eb5 D5 C5 Bb4 . Eb4^ . F5 F5 Eb5 C5 Bb4 . Eb4^ .', 'Bb3!! - - . Bb3^ Bb3^ . . >Bb4! - - - >Eb5! - - .',
        'G5! . . G5! . . Eb5! . . Bb4 . Eb4^ . Eb4^ . .', 'Bb4! - - C5 - - Eb5! - - - - - . Eb4^ Eb4^ .', // so it was listening
        'Bb4 - - C5 - - G5! - - - >Eb5 - >Bb4 - Eb4^ .', 'Bb5! - - >G5 - - >Eb5 - - >Bb4 - - >Eb4! - - .',
      ],
      kit: { shaker: samba.shaker, tomL: samba.tomL, rim: samba.rim, kick: 'x...x...x...x...', woodH: '. | . | ........x.x.x... | .', congaH: '......x...x..... | ......x...x....x', congaL: '...x........x.x. | ...x........x...', clap: at(8, { 6: 'x..x..x.........', 7: 'x..x..x.........' }) },
      bass: at(8, { 1: 'Eb3!^:4 r:2.', 2: 'r:1', 3: 'Eb3!^:4 r:2.', 5: 'Eb3!^:4 r:2.', 6: 'Eb3:8. F3 G3:8 r:2', 7: 'Eb3:8. Eb3 C3:8 r:2', 8: 'r:2 Bb2:8 C3 D3:4' }),
      tenor: { notes: at(8, { 1: '*Eb!^:4 r:2.', 3: '*Eb!^:4 r:2.', 5: '*Eb!^:4 r:2.', 6: '*Eb:8. *Eb *Eb:8 r:2', 7: '*Cm:8. *Cm *Cm:8 r:2' }), vol: 1.4 },
      battery: { snare: at(8, { 8: '........oooxoxxX' }) },
      parade: { tamb: 'xoxXxoxXxoxXxoxX', clap: '....x.......x...' },
    } },

    // Jump through the bubble wand. It is blue down here, and the tune has turned over on its back.
    U: { bars: 8, play: {
      mercats: ['r:4 Bb3 Eb4 G4', '-:4 F4 Eb4:2', 'C4:2._ Eb4:4', 'D4:2_ Bb3:2', 'r:4 Bb3 Eb4 G4', '-:4 Ab4 Bb4:2', 'C5:2._ Bb4:4', 'Ab4:2_ F4:2'],
      pan: { notes: ['r:4 Bb4? Eb5? G5?', '-:4 F5? Eb5?:2', 'C5?:2. Eb5?:4', 'D5?:2 Bb4?:2', 'r:4 Bb4? Eb5? G5?', '-:4 Ab5? Bb5?:2', 'C6?:2. Bb5?:4', 'Ab5?:2 F5?:2'], cut: [2600, 1100, 1300, 1000], vol: 0.8 },
      ooh: '*Ebadd9:1 | *Cm7:1 | *Abmaj7:1 | *Bb:1 | *Eb:1 | *Abadd9:1 | *Fm7:1 | *Bb7sus4:1', water: '*Eb:1 | *Cm7:1 | *Ab:1 | *Bb:1 | *Eb:1 | *Ab:1 | *Fm7:1 | *Ab:1',
      deep: 'Eb2:1 | C2:1 | Ab1:1 | Bb1:1 | Eb2:1 | Ab1:1 | F1:1 | Bb1:1',
      bubbles: ['r:2. Bb5:16 Eb6 r:8', '.', 'r:4 Ab5:16 C6 Eb6 r r:2', 'r:2. D6:16 F6 r:8', '.', 'r:2 Ab5:16 Bb5 C6 Eb6 r:4', '.', 'r:4 Bb5:16 D6 r:8 r:4 Eb6:16 F6 r:8'],
      kit: { kick: 'x.......x..x....', cut: [900, 420] },
      battery: { rim: '. | ............x...', vol: 0.5, cut: 1500 },
      monkey: { notes: at(8, { 4: 'r:2 Eb4^:8 Eb4^ Bb4:4', 8: 'r:4 Eb4:8 Eb4 Bb4:4 r:4' }), cut: 800, vol: 0.55 }, // it holds its breath rather well
      parade: { tamb: 'x...x...x...x...', cut: 3000 },
      parrot: { notes: at(8, { 3: 'r:2 Ab6:8 C7 Eb7:4', 7: 'r:2 F6:8 Ab6 C7:4' }), vol: 0.5 },
    } },

    // The geyser.
    R: { bars: 4, play: {
      mercats: { notes: motif('Eb4', 'major', 'bar'), vol: [0.8, 1.1] }, ooh: { notes: '*Cm7:1 | *Abmaj7:1 | *Fm7:1 | *Bb7:1', vol: [0.9, 1.3] },
      water: '*Cm7:1 | *Ab:1 | *Fm7:1 | *Bb7:1', foam: at(4, { 3: 'Bb5:1', 4: 'Bb6:1' }),
      pan: { notes: ['C5 Eb5 G5 Eb5 C5 Eb5 G5 Eb5 C5 Eb5 G5 Eb5 C5 Eb5 G5 Bb5', 'Ab4 C5 Eb5 C5 Ab4 C5 Eb5 C5 Ab4 C5 Eb5 G5 Ab5 G5 Eb5 C5', 'F4 Ab4 C5 Eb5 F5 Eb5 C5 Ab4 F4 Ab4 C5 Eb5 F5 Ab5 G5 F5', 'Bb4 D5 F5 Ab5 Bb5 Ab5 F5 D5 Bb4! . D5! . F5! Ab5 Bb5! .'], cut: [700, 1400, 4000, 14000], vol: [0.5, 0.85] },
      deep: 'C2:1 | Ab1:1 | F1:1 | Bb1:2 r:2', bass: at(4, { 3: 'F2:8 F2 F2 F2 F2 F2 F2 F2', 4: 'Bb2:8 Bb2 Bb2 Bb2 Bb2:4 Bb2:8 D3' }),
      kit: { kick: 'x...x...x...x...', shaker: '. | XooxXooxXooxXoox | XooxXooxXooxXoox | XooxXooxXooxXoox', tomL: '. | . | ....X.......X... | ....X.......X.X.', cut: [500, 1500, 9000, 18000] },
      battery: { snare: '. | ............o.oo | o.o.ooo.o.oooooo | oooooooxoxxxxXXX', cut: [900, 3000, 12000, 16000] },
      monkey: at(4, { 2: 'r:2. Eb4^:8 Eb4^', 3: '. . . . . . . . Eb4^ . Eb4^ Bb4 - . . .', 4: 'Bb3 - >Eb4 - >G4 - >Bb4 - >D5! - >F5! - - - . .' }),
      parade: { tamb: 'x...x...x...x... | x.x.x.x.x.x.x.x. | xoxXxoxXxoxXxoxX | xoxXxoxXxxxxXXXX' },
    } },

    // Everybody, and the sun in the drops.
    C2: { bars: 8, like: 'C', play: {
      trumpet: { notes: ['Bb4!:8. C5:8. Eb5!:8+2', 'Bb4:8. C5:8. G5!:8+2', 'F5!:8. Eb5:8. C5:8+2', 'Bb4:4. Bb4:8 D5:8 F5 Ab5 F5', 'Bb4!:8. C5:8. Eb5!:8+2', 'Bb4:8. C5:8. G5!:8+2', 'Ab5!:8. F5:8. D5:8 F5:8. D5:8. Bb4:8', 'Eb5!^:4 r:2.'], vol: 0.95 },
      flute: ['Bb5:8. C6 Eb6:8+2', 'Bb5:8. C6 G6:8+2', 'F6:8. Eb6 C6:8+2', 'Bb5:4. r:8 Ab6:8 F6 D6 Bb5', 'Bb5:8. C6 Eb6:8+2', 'Bb5:8. C6 G6:8+2', 'Ab6:8. F6 D6:8 F6:8. D6 Bb5:8', 'Eb6^:4 r:2.'],
      ooh: '*Eb:1 | *Cm7:1 | *Ab:1 | *Bb7:1 | *Eb:1 | *Cm7:1 | *Fm7:2 *Bb7:2 | *Eb:4 r:2.',
      battery: { kick: 'x...x...x...x...', snare: '....X..o....X..o | ....X..o....X..o | ....X..o....X..o | ....X..o..x.X.xx | ....X..o....X..o | ....X..o....X..o | ....X..o....X..o | X.......o.oxo.xX', ohat: '..x...x...x...x.', crash: at(8, { 1: 'x...............', 5: 'x...............', 8: 'x...............' }) },
      cuica: null, monkey: { notes: ['. . . . . . . . Eb4^ . Eb4^ Bb4 - G4 - .', '. . . . . . . . Eb4^ . Eb4^ Eb5! - >Bb4 - .', '. . . . . . . . C4^ . Eb4^ Ab4 - Eb4 - .', '. . . . Bb4 Bb4 . Bb4 - . Eb4^ Bb4! - >F4 - .', '. . . . . . . . Eb4^ . Eb4^ Bb4 - G4 - .', '. . . . . . . . Eb4^ . Eb4^ Eb5! - >Bb4 - .', '.', '. . . . Eb5! D5 C5 Bb4 G5! - - >Eb5 - - . .'], vol: 0.7 },
    } },
  },
  intro: 'I',
  form: 'A C B S U R C2',
});
