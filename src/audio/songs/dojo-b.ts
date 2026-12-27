// Getaway Cat: "It Just Fell Into My Bag". Shadowpaw Keep at daybreak. The loot is out of the castle, and so is the alarm.
//
// Idea: the ninja tune is no longer sneaking, it is running. The thief is a shamisen that strikes every note twice for fear of standing
// still; in A2 the palace guard is after it on large brass feet, and always repeats the last thing it heard, one bar too late.
//   C   The chase, literally: the guard plays the thief's own tune. First he is a whole bar behind, then half a bar, then a beat, then
//       half a beat, then they are on the same note, there is a bump, and somebody says mew. (They only know five notes: those never argue.)
//   H   Behind a curtain. One heart, four paws. And then the cockerel, who has seen everything.
//   E   Sunrise over the roofs: the motif as it really goes, over the chords of the front, and once more a step higher.
// The cockerel is a flute. On the last lap the whole village has cockerels, and the three great drums join in: DON, DON, DOOON.
import { rep, shift, song } from '../sequencer.ts';
import { climb, motif, pick, roofChords, roofs, settle, struck } from './dojo.ts';

/** The ninja tune in eighths. */
const tune = ['B4 C5 E5 - - B4 C5 G5', '- - - F#5 E5 C5 B4 .', 'B4 C5 E5 - - B4 C5 F#5', '- - - E5 F#5 G5 F#5 .', 'E5 F#5 G5 - - F#5 G5 B5', '- - - C6 B5 G5 F#5 .', 'G5 F#5 E5 - - . B4 D5', 'E5 - - - - - . .'];
/** Struck twice, and twice again while it is held: nobody stands still here. */
const flee = (bars: string[]): string[] => { let last = '.'; return bars.map((b) => b.split(' ').map((n) => { if (n === '-') return last === '.' ? '. .' : `${last}? ${last}?`; last = n; return n === '.' ? '. .' : `${n}! ${n}?`; }).join(' ')); };

const thief = ['B4 D5 E5 . B4 D5 G5 .', 'A5 G5 E5 D5 B4 . . .', 'E5 G5 A5 . E5 G5 B5 .', 'D6 B5 A5 G5 E5 . . .', 'B5 . A5 . G5 . E5 .', 'D6 . B5 . A5 . G5 .', 'E5 G5 A5 B5 D6 B5 A5 G5'];
/** The same, so many eighths behind, bar by bar. */
const guard = (behind: number[]): string[] => { const all = thief.join(' ').split(' '); return behind.map((d, bar) => Array.from({ length: 8 }, (_, i) => { const n = all[bar * 8 + i - d]; return !n || n === '.' ? '.' : `${n}^`; }).join(' ')); };

const trot = ['E2^ . B2^ . E2^ . G2^ F#2^', 'C2^ . G2^ . C2^ . B1^ D2^', 'E2^ . B2^ . E2^ . D2^ C2^', 'B1^ . F#2^ . B1^ . F#2^ G2^', 'A2^ . E2^ . A2^ . C3^ A2^', 'B2^ . F#2^ . B2^ . A2^ F#2^', 'C2^ . G2^ . D2^ . A2^ D#2^', 'E2^ . B1^ . E2^ . B1^ D2^'];
const offbeat = ['E4+B4', 'E4+G4', 'E4+B4', 'D4+F#4', 'E4+A4', 'D4+F#4', 'E4+G4', 'E4+B4'].map((c, i) => (i === 6 ? '. E4+G4^ . E4+G4^ . D4+F#4^ . D4+F#4^' : `. ${c}^ . ${c}^ . ${c}^ . ${c}^`));
/** Four paws on a wooden floor. */
const gallop = (...roots: string[]): string[] => roots.map((r) => { const [a, b = a] = r.split(' '); return `${a}! . ${a} ${a} ${a} . ${a} ${a} ${b}! . ${b} ${b} ${b} . ${b} ${b}`; });
const CROW = 'r:4 B5^:16 D6^:16 B5^:8 >G6{scoop}:4 >E6{fall}:4', ANSWER = 'r:8 G5^:16 B5^:16 G5^:8 >D6{scoop}:4 >B5{fall}:4 r:8';
const DON = 'X . X . | X . . .';
const top = (last: string[]): string[] => [...motif, ...last];
const village = { hat: 'x.xx x.x. x.xx x.x.', snare: 'xoxx oxxo xoxx oxxo' };

const flight = {
  kick: 'X..x ..x. X... ..x. | X..x ..x. X... .xx.', snare: '..o. x.oo ..o. x.o. | ..o. x.oo ..o. x.oo | ..o. x.oo ..o. x.o. | ..o. x.oo x.xo xxxx', hat: '..x. ..x. ..x. ..x.',
};

export default song({
  id: 'dojo-b', title: 'It Just Fell Into My Bag',
  bpm: 156, key: 'E minor', space: 'hall', reverb: 0.6, echo: { beats: 0.75, feedback: 0.28, tone: 3400 },
  tracks: {
    taiko: { kit: 'taiko', vol: 0.92, fx: { low: -4, high: 5 } },
    snap: { kit: 'breaks', vol: 0.5, fx: { hp: 120, high: 5 } },
    paws: { kit: 'taiko', vol: 0.62, stem: 'music', pan: 0.25 }, // running, on wood
    bass: { inst: 'uprightBass', vol: 1.05 },
    floor: { inst: 'fingerBass', vol: 0.9 },
    chop: { inst: 'koto', vol: 0.55, pan: 0.42, fx: { high: 3 } },
    string: { inst: 'shamisen', vol: 0.36, pan: -0.42, rev: 0.12 },
    sky: { inst: 'strings', vol: 0.3, range: 'G3 B4', voicing: 'open' },
    arp: { inst: 'koto', vol: 0.36, pan: 0.42, range: 'E3 E5', voicing: 'open', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    toes: { inst: 'pizzicato', vol: 0.85, pan: -0.1 },
    mew: { inst: 'meow', vol: 0.85, rev: 0.4 },
    swing: { inst: 'riser', vol: 0.4 },
    // tunes
    thief: { inst: 'shamisen', vol: 1.2, stem: 'lead', pan: 0.1, fx: { mid: 1.5, high: 3 } },
    guard: { inst: 'bigBrass', vol: 0.85, stem: 'lead', pan: -0.25 },
    wind: { inst: 'shakuhachi', vol: 1.1, stem: 'lead', fx: { mid: 2 } },
    horn: { inst: 'horn', vol: 0.8, stem: 'lead', pan: -0.25 },
    high: { inst: 'strings', vol: 0.42, stem: 'lead', pan: 0.12 },
    cock: { inst: 'flute', vol: 0.95, stem: 'lead', pan: 0.35, rev: 0.4, echo: 0.2 },
    // last lap: the whole village is up
    hens: { inst: 'tinWhistle', vol: 0.8, stem: 'final', pan: -0.4, rev: 0.35 },
    drums: { kit: 'taiko', vol: 0.62, stem: 'final' },
  },
  sections: {
    // Five in the morning. A cockerel. A very quiet gate. A cockerel, with emphasis.
    I: { bars: 4, play: {
      cock: [CROW, '.', CROW, '.'], taiko: { crash: 'X . . . | . | . | .', kick: '. | o.o. .... .... .... | . | X... x... x.x. xxxX', tomM: '. | . | . | ..x. ..x. .x.x x.xx' },
      sky: { notes: 'E4+B4:1 | -:1 | E4+G4+B4:1 | F#4+B4:1', vol: [0.5, 1.4] }, toes: { notes: 'r:1 | B2^ D3^ E3^ . B2^ D3^ A3^ . | . | .', vol: 1.1 },
      thief: '. | . | . | r:2 B3:16 D4 E4 G4 A4 B4 D5 E5', paws: { rim: '. | . | .... .... x.xx x.xx | x.xx x.xx x.xx x.xx', vol: [0.4, 1] }, swing: '. | . | . | F#6:1',
    } },

    // Run.
    A: { bars: 8, play: {
      thief: flee(tune), bass: trot, chop: offbeat, paws: { rim: 'x.xx x.xx x.xx x.xx' },
      taiko: { ...flight, crash: ['X . . .', rep(7, '.')] }, cock: [rep(7, '.'), CROW],
      hens: [rep(3, '.'), ANSWER, rep(3, '.'), 'r:2 D6^:16 E6^:16 D6^:8 >B6{fall}:4'], drums: { ...village, tomL: [rep(6, '.'), DON] },
    } },

    // Halt! What have you got there? What have you got there! ... got there!
    A2: { bars: 8, play: {
      thief: flee(tune), guard: ['.', 'B2:8 C3:8 E3!:4 r:2', '.', 'B2:8 C3:8 F#3!:4 r:2', '.', 'F#3:8 G3:8 B3!:4 r:2', '.', 'G3:8 F#3:8 E3!:4. r:8 B2:8 D3:8'],
      wind: ['.', 'r:4 B5{scoop}:4. r:4.', '.', 'r:4 D5{scoop}:4. r:4.', '.', '.', 'r:2. G5:8 A5:8', 'B5{vib}:2. r:4'],
      bass: trot, chop: offbeat, sky: { notes: '*Em:1 | *C:1 | *Em:1 | *Bm:1 | *Am:1 | *Bm:1 | *C:2 *D:2 | *Em:1', vol: 0.9 }, paws: { rim: 'x.xx x.xx x.xx x.xx', tomL: '. | x.x. x... .... ....' },
      taiko: { ...flight, crash: ['x . . .', rep(7, '.')] }, snap: { snare: '.... X..o .o.. X..o', hat: 'x.x. x.x. x.x. x.x.', kick: 'x.x. .... ..x. ....' },
      hens: [rep(5, '.'), CROW, '. | .'], drums: { ...village, tomL: [rep(6, '.'), DON] },
    } },

    // Up a bamboo, let go, and the roofs go by underneath. It is getting light over there.
    B: { bars: 8, play: {
      wind: roofs, sky: { notes: roofChords, vol: 1.3 }, arp: roofChords, cock: [rep(3, '.'), 'r:2 B5^:16 D6^:16 B5^:8 >G6{fall}:4', rep(4, '.')],
      floor: gallop('C2', 'D2', 'B1', 'E2', 'C2', 'D2', 'D#2', 'E2 D2').map((b) => b.replaceAll('!', '')),
      taiko: { kick: 'X . . . | x . . . | x . . . | x . . x', snare: '..o. ..o. ..o. ..oo', tomM: '. | . | . | .... .... ....  x.xx' }, snap: { snare: '.... .... X... .... | .... .... X... ..oo', hat: 'x.o. x.o. x.o. x.o.' }, paws: { rim: 'o.oo o.oo o.oo o.oo' },
      hens: ['. | .', ANSWER, rep(3, '.'), ANSWER, '.'], drums: { hat: 'x.xx x.x.', tomL: [rep(6, '.'), DON] },
    } },

    // A bar behind. Half a bar. A beat. Half a beat. Bump.
    C: { bars: 8, play: {
      thief: { notes: [...thief, 'E6!^:8 r:2..'], vol: 1.3 }, guard: { notes: [...guard([8, 8, 4, 4, 2, 2, 1]), 'E5!^:8 r:2..'], oct: -2, vol: 1.45 },
      string: { notes: [rep(6, 'E3! E3? E3 E3? E3! E3? E3 E3? E3! E3? E3 E3? E3! E3? E3 E3?'), 'E3! E3? E3 E3? E3! E3? E3 E3? E3! E3 E3! E3 E3! E3 E3! E3', '.'], vol: [1, 1.6] },
      bass: ['E2^ . . . E2^ . . .', '%', 'E2^ . . . E2^ . D2^ .', '%', 'E2^ . D2^ . B1^ . D2^ .', '%', 'E2^ E2^ G2^ G2^ A2^ A2^ B2^ B2^', 'E2!^ . . . . . . .'],
      paws: { rim: ['x.xx x.xx x.xx x.xx', '%', '%', '%', '%', '%', 'xxxx xxxx xxxx xxxx', '.'] },
      taiko: { kick: 'X... .... x... .... | X... .... x... .... | X... ..x. x... ..x. | X... ..x. x... ..x. | X... x... x... x... | X... x... x... x... | X.x. x.x. x.x. x.x. | X... .... .... ....', snare: '. | . | .... x... .... x... | .... x... .... x..x | ..o. x.oo ..o. x.oo | ..o. x.oo ..o. x.xx | xxxx xxxx xxxx XXXX | .', crash: [rep(7, '.'), 'X . . .'] },
      snap: { hat: ['. | .', rep(5, 'x.x. x.x. x.x. x.x.'), '.'] }, mew: [rep(7, '.'), 'r:2 E5{scoop}:4 r:4'],
      drums: { hat: [rep(7, 'x.xx x.x. x.xx x.x.'), '.'], snare: [rep(7, 'xoxx oxxo xoxx oxxo'), '.'] },
    } },

    // Nobody here but us curtains.
    H: { bars: 4, play: {
      toes: { notes: 'B2^ D3^ E3^ . B2^ D3^ A3^ . | F#3^ E3^ D3^ . B2^ . . . | B3^ D4^ E4^ . B3^ D4^ G4^ . | .', vol: 1.5 }, string: { notes: 'E3^? . . . . . . . | E3^? . . . . . . . | E3^? . . . E3^? . . . | .', vol: 1.7 }, bass: 'E2^? . . . E2^? . . . | E2^? . . . E2^? . . . | E2^ . . . F2^ . . . | E2^ . . . . . . .',
      taiko: { kick: 'o.o. .... o.o. .... | o.o. .... o.o. .... | o.o. .... o.o. .... | . . . .', snare: '. | . | . | .... .... xxxx XXXX' }, paws: { rim: '.... ..o. .... ..o. | .... ..o. .... .... | ..o. ..o. ..o. ..o. | .', clap: '. | . | . | X . . .' },
      cock: ['.', '.', '.', 'B5^:16 D6^:16 B5^:8 >G6!{scoop}:4 >E6!{fall}:4. r:8'], swing: '. | . | . | B6:1',
      hens: ['.', '.', '.', 'r:8 G5^:16 B5^:16 G5^:8 >D6{fall}:4 r:4.'], drums: { hat: 'o.oo o.o. | . | o.oo o.o. | .' },
    } },

    // Sunrise. From up here one can see the whole guard running in the other direction.
    E: { bars: 8, play: {
      wind: { notes: top(climb), vol: 0.9 }, high: { notes: top(climb), oct: 1 }, thief: { notes: [struck('B4', 'D5', 'E5', 'E5'), struck('B4', 'D5', 'G5', 'G5'), struck('F#5', 'E5', 'D5', 'D5'), struck('B4', 'B4', 'B4', 'B4'), struck('B4', 'D5', 'E5', 'E5'), struck('D5', 'E5', 'A5', 'A5'), struck('A5', 'G5', 'F#5', 'F#5'), 'E5! E5? E5 E5? E5 E5? E5 E5? . . . . . . . .'], vol: 0.6 },
      horn: { notes: ['G5:2 F#5:8 E5:8 D5:8 B4:8', 'F#5:2 D5:8 E5:8 D5:8 A5:8', 'A5:2 G5:8 F#5:8 D5:8 B4:8', 'E5:4. G5:8 B5:2', ...roofs.slice(4, 6), 'F#5:4 G5:4 A5:4 C6:4', 'B5:2 C#6:2'], oct: -1 },
      sky: { notes: ['*Cmaj9:1', '*D6:2 *D9sus4:2', '*Bm7:1', '*Em9:1', '*Cmaj9:1', '*D6:1', '*D#dim7:1', '*Em7:2 *A7:2'], vol: 1.1 }, chop: { notes: ['C4+G4', 'D4+A4', 'D4+F#4', 'E4+B4', 'C4+G4', 'D4+A4', 'D#4+A4', 'E4+B4'].map((c) => `. ${c}^ . ${c}^ . ${c}^ . ${c}^`), vol: 0.9 },
      floor: gallop('C2', 'D2', 'B1', 'E2', 'C2', 'D2', 'D#2', 'E2 A1'), paws: { rim: 'x.xx x.xx x.xx x.xx' },
      taiko: { kick: 'X..x ..x. X..x ..x.', snare: 'o.xo x.oo o.xo x.oo | o.xo x.oo o.xo x.oo | o.xo x.oo o.xo x.oo | o.xo x.oo oxxx xxXX', vol: 0.85, crash: ['X . . .', rep(3, '.'), 'x . . .', rep(3, '.')] }, snap: { snare: '.... X..o .o.. X..o', hat: 'x.x. x.x. x.x. x.x.', kick: 'x.x. ..x. .x.. ..x.' },
      cock: [rep(3, '.'), 'r:4 E6^:16 G6^:16 E6^:8 >B6{fall}:4 r:4', rep(4, '.')], hens: ['.', '.', '.', ANSWER, '.', '.', '.', 'r:4 G5^:16 A5^:16 G5^:8 >E6{fall}:4 r:4'], drums: { ...village, tomL: [DON, '. | .', DON, '. | .'] },
    } },
    E2: { bars: 8, like: 'E', transpose: 2, play: {
      wind: { notes: top(settle), vol: 0.9 }, high: { notes: top(settle), oct: 1 }, thief: { notes: [struck('B4', 'D5', 'E5', 'E5'), struck('B4', 'D5', 'G5', 'G5'), struck('F#5', 'E5', 'D5', 'D5'), struck('B4', 'B4', 'B4', 'D5'), struck('B4', 'D5', 'E5', 'E5'), struck('D5', 'G5', 'B5', 'B5'), struck('F#5', 'E5', 'D5', 'D5'), 'B4! B4? B4 B4? B4 B4? B4 B4? . . . . . . . .'], vol: 0.65 },
      horn: { notes: ['G5:2 F#5:8 E5:8 D5:8 B4:8', 'F#5:2 D5:8 E5:8 D5:8 A5:8', 'A5:2 G5:8 F#5:8 D5:8 B4:8', 'E5:4. G5:8 B5:2', 'B5:4 C6:8 B5:8 G5:8 A5:8 B5:4', 'A5:4. G5:8 D5:4 G5:4', 'G4:2 Bb4:2', 'C#5:2. r:4'], oct: -1 },
      sky: { notes: ['*Cmaj9:1', '*D6:2 *D9sus4:2', '*Bm7:1', '*Em9:1', '*Cmaj9:1', '*D6:2 *G/D:2', '*Em7b5:1', '*A9:1'], vol: 1.1 }, chop: { notes: ['C4+G4', 'D4+A4', 'D4+F#4', 'E4+B4', 'C4+G4', 'D4+B4', 'E4+Bb4', 'E4+A4'].map((c) => `. ${c}^ . ${c}^ . ${c}^ . ${c}^`), vol: 0.9 },
      floor: gallop('C2', 'D2', 'B1', 'E2', 'C2', 'D2', 'E2 Bb1', 'A1'), cock: null, hens: ['.', '.', '.', shift(CROW, -2), '.', '.', '.', '.'],
    } },

    // Out through the gate and round the corner. The bag purrs.
    T: { bars: 4, play: {
      thief: [pick('E4 B3 G3 F#3 G3 B3', 'E4').replaceAll('G3', 'G4').replaceAll('B3', 'B4').replaceAll('F#3', 'F#4').replaceAll('E4!', 'E5!'), 'B4! . E4? D5 . E4? E5! . E4? B4 . E4? D5! . G5 E4?', 'E5! . E4? B4 . E4? G4! . E4? F#4 . E4? G4! . B4 E4?', 'E5! E5? D5 D5? B4! B4? A4 A4? G4! G4? A4 A4? B4! B4? D5 D5?'],
      guard: { notes: ['B2:8 C3:8 E3!:4 r:2', 'B2:8 C3:8 G3!:4 r:2', 'r:4 B2:8 C3:8 E3:4 r:4', '.'], vol: [0.9, 0.3] }, bass: ['E2^ . B2^ . E2^ . B1^ D2^', '%', '%', 'E2^ . B1^ . B1^ . C#2^ D#2^'], chop: '. E4+B4^ . E4+B4^ . E4+B4^ . E4+B4^', paws: { rim: 'x.xx x.xx x.xx x.xx' },
      taiko: { ...flight, crash: 'X . . . | . | . | .' }, cock: ['.', '.', CROW, '.'], hens: ['.', ANSWER, '.', ANSWER], drums: { ...village, tomL: ['. | .', DON] }, swing: '. | . | . | r:2 B6:2',
    } },
  },
  intro: 'I',
  form: 'A A2 B C H E E2 T',
});
