// Shadowpaw Keep: "Nightingale Floor". Old castles have floors that chirp when somebody walks on them, against ninjas.
//
// Idea: the Zoomies motif with one note bent into the hirajoshi scale (B C E' | B C G' | F#' E' C | B) is the ninja tune of the A sections,
// syncopated over a shamisen that thinks in threes while the drums think in fours. The B section goes out onto the moonlit roofs. In C the
// motif sneaks through the castle on tiptoe (tip, tip, toe): every room has three ways through, so it comes in from the middle, the left and
// the right, half a bar apart. A board chirps. Everybody freezes. Again, but faster; the board chirps, and then somebody backstage cannot
// help himself (iyooooo... pon!). E is the motif as it really goes, over the chords of the roofs and with the tune of the roofs in the horns
// underneath it; then once more, a step higher.
import { rep, song } from '../sequencer.ts';

/** One bar of shamisen: a line of six notes on every third sixteenth, over an open string that never stops. */
export const pick = (line: string, open = 'E3'): string => { const [a, b, c, d, e, f] = line.split(' '); return `${a}! . ${open}? ${b} . ${open}? ${c}! . ${open}? ${d} . ${open}? ${e}! . ${f} ${open}?`; };
/** The bass walks under it in the same threes. */
const step = (root: string, x: string, y: string): string => `${root}! . . ${root} . . ${root} . . ${root} . . ${x} . ${y} .`;
const TIPTOE = 'B D E . B D A . F E D . B'.split(' ');
/** Three bars of the motif on tiptoe, from the B of this octave upwards, starting so many eighths late. */
const tiptoe = (octave: number, wait: number): string => [0, 1, 2].map((bar) => Array.from({ length: 8 }, (_, i) => { const n = TIPTOE[bar * 8 + i - wait]; return !n || n === '.' ? '.' : `${n}${n === 'B' ? octave : octave + 1}^`; }).join(' ')).join(' | ');
/** A tune in quarters, every note struck again and again, the way they play the shamisen up north. */
export const struck = (...tune: string[]): string => tune.map((n) => `${n}! ${n}? ${n} ${n}?`).join(' ');
/** One bar of guitar in the finale. */
const gallop = (chord: string): string => `${chord}!:4. ${chord}!:4. ${chord}:4`;

export const picking = [
  pick('E4 B3 G3 F#3 G3 F#3'), pick('E4 C4 G3 F#3 G3 B3'), pick('E4 B3 G3 B3 E4 F#4'), pick('F#4 D4 B3 A3 B3 D4', 'F#3'),
  pick('E4 C4 B3 A3 B3 C4'), pick('E4 C4 B3 F#3 A3 B3', 'F#3'), pick('E4 C4 G3 A3 D4 F#4'), 'E4! . E3? B3 . E3? G3! . E3? F#3 . E3? E3! . . .',
];
const walk = [step('E2', 'G2', 'F#2'), step('C2', 'G2', 'B1'), step('E2', 'E3', 'D3'), step('B1', 'F#2', 'B1'), step('A1', 'E2', 'A1'), step('B1', 'C2', 'B1'), 'C2! . . C2 . . C2 . D2! . . D2 . . D2 .', 'E2! . . E2 . . E2 . . E2 . . B1 . D2 .'];

// The ninja tune.
export const sneak = [
  'B4:8 C5:8 E5:4. B4:8 C5:8 G5:8', '-:4. F#5:8 E5:8 C5:8 B4:8 r:8',
  'B4:8 C5:8 E5:4. B4:8 C5:8 F#5:8', '-:4. E5:8 F#5:8 G5:8 F#5:8 r:8',
  'E5:8 F#5:8 G5:4. F#5:8 G5:8 B5:8', '-:4. C6:8 B5:8 G5:8 F#5:8 r:8',
  'G5:8 F#5:8 E5:4. r:8 B4:8 D5:8', 'E5{vib}:2. r:4',
];
// The tune of the roofs. It is built to fit under the motif, which it meets in E.
export const roofs = ['G5{vib}:2 F#5:8 E5:8 D5:8 B4:8', 'F#5{vib}:2 D5:8 E5:8 F#5:8 G5:8', 'A5{vib}:2 G5:8 F#5:8 D5:8 B4:8', '(D5)E5:4. G5:8 B5{vib}:2', 'B5:4 C6:8 B5:8 G5:8 A5:8 B5:4', 'A5:4. G5:8 F#5:4 A5:4', '(E5)F#5:4 G5:4 A5:4 C6:4', 'B5{vib}:2. r:4'];
export const roofChords = ['*Cmaj9:1', '*D6:1', '*Bm7:1', '*Em9:1', '*Cmaj9:1', '*D6:1', '*D#dim7:1', '*Em:1'];
// The motif, how it climbs, and how it lets go again.
export const motif = ['B4:4 D5:4 E5{vib}:2', 'B4:4 D5:4 G5{vib}:2', 'F#5:4 E5:4 D5{vib}:2', 'B4{vib}:1'];
export const climb = ['B4:4 D5:4 E5{vib}:2', 'D5:4 E5:4 A5{vib}:2', 'A5:4 G5:4 F#5{vib}:2', 'E5{vib}:2. r:4'];
export const settle = ['B4:4 D5:4 E5{vib}:2', 'D5:4 G5:4 B5{vib}:2', 'F#5:4 E5:4 D5{vib}:2', 'B4{vib}:2. r:4'];
const run = {
  C: 'C2! . C2 C2 . C2 C2 . C2! . C2 C2 . C2 G2 B1', D: 'D2! . D2 D2 . D2 D2 . D2! . D2 D2 . D2 A2 C2', B: 'B1! . B1 B1 . B1 B1 . B1! . B1 B1 . B1 F#2 D2',
  E: 'E2! . E2 E2 . E2 E2 . E2! . E2 E2 . D2 B1 D2', Ds: 'D#2! . D#2 D#2 . D#2 D#2 . D#2! . F#2 F#2 . F#2 A2 D#2',
};

export default song({
  id: 'dojo', title: 'Nightingale Floor',
  bpm: 144, key: 'E minor', space: 'hall', reverb: 0.7, echo: { beats: 0.75, feedback: 0.3, tone: 2600 },
  tracks: {
    kit: { kit: 'rock', vol: 0.7, fx: { low: -3, high: 3 } },
    taiko: { kit: 'taiko', vol: 0.7, fx: { low: -4, high: 2 } },
    wood: { kit: 'taiko', vol: 0.8, stem: 'music' }, // clappers and footsteps belong to the story, so they stay when the drums go
    bass: { inst: 'synthBass', vol: 1, fx: { hp: 48, mid: 2 } },
    pick: { inst: 'shamisen', vol: 0.42, pan: -0.38, rev: 0.12, fx: { high: 2 } },
    koto: { inst: 'koto', vol: 0.4, pan: 0.4, range: 'E3 E5', voicing: 'open', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    run: { inst: 'koto', vol: 0.6, pan: 0.4 },
    toes: { inst: 'pizzicato', vol: 0.75 },
    bows: { inst: 'spiccato', vol: 0.36, pan: 0.3, range: 'G3 G4' },
    sky: { inst: 'strings', vol: 0.26, range: 'G3 B4', voicing: 'open' },
    chug: { inst: 'distGuitar', vol: 0.55, pan: 0.32, voicing: 'power', range: 'B2 B3' },
    horn: { inst: 'horn', vol: 0.8, pan: -0.25 },
    rush: { inst: 'riser', vol: 0.4 },
    board: { inst: 'whistle', vol: 1.3, pan: 0.5, rev: 0.4 },
    kiai: { inst: 'meow', vol: 0.9, rev: 0.4 },
    // tunes
    edge: { inst: 'koto', vol: 1.15, stem: 'lead', pan: 0.12, fx: { high: 3 } },
    snap: { inst: 'shamisen', vol: 0.65, stem: 'lead', pan: -0.12 },
    wind: { inst: 'shakuhachi', vol: 1.1, stem: 'lead', fx: { mid: 2 } },
    high: { inst: 'strings', vol: 0.5, stem: 'lead', pan: 0.1 },
    // last lap: the summer festival has found the castle
    fue: { inst: 'tinWhistle', vol: 0.7, stem: 'final', pan: 0.25 },
    matsuri: { kit: 'taiko', vol: 0.5, stem: 'final', pan: -0.2 },
  },
  sections: {
    // A gong, drums that cannot wait, one arrow of a flute, and off.
    I: { bars: 4, play: {
      taiko: { crash: 'X . . . | . | . | .', kick: 'X... x..x .x.x xxxX | X . . . | X . . x | X . . .', tomM: '. | ........ ....x.xx | . | ....x.x. x.xxxxxX' },
      wood: { clap: 'X . . . | . | . | .' },
      kit: { hat: '. | . | x.o. x.o. x.o. x.o. | x.o. x.o. x.o. ....', kick: '. | . | X..x ..x. .x.. ..x. | X..x ..x. .... ....', snare: '. | . | .... x..o .o.. x..o | .... x... ..oo xxXX' },
      pick: ['E4! - - - E4 - - E4 - E4 - E4 E4 E4 E4 E4!', 'E4!:4 r:2.', picking[0], picking[1]],
      bass: ['E2:1', 'E2:2. r:8 D2:8', walk[0], walk[1]],
      wind: ['.', '(B4)E5{scoop}:4. G5:8 >F#5{vib}:2', '.', '.'],
      run: ['. | . | .', 'r:2 C4:16 E4 F#4 G4 B4 C5 E5 F#5'],
    } },

    // The tune, on strings that bite.
    A: { bars: 8, play: {
      edge: sneak, snap: sneak,
      pick: picking, bass: walk,
      run: '. | . | . | . | . | . | . | r:2 B5:16 G5 F#5 E5 C5 B4 G4 F#4',
      kit: {
        kick: 'X..x ..x. .x.. ..x. | X..x ..x. .x.. .... | X..x ..x. .x.. ..x. | X..x ..x. .xx. ....', snare: '.... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o .o.. X.xx',
        hat: 'x.o. x.o. x.o. x.o.', crash: ['X . . .', rep(7, '.')],
      },
      taiko: { kick: 'x . . . | . | x . . . | . | x . . . | . | x . x . | .', tomL: '. | ........ ......x. | . | ........ ..x.x.x. | . | ........ ......x. | . | ........ x.x.xxxX' },
      fue: ['B5 C6 E6 - B5 C6 G6 - F#6 E6 C6 - B5 - - -', '. . . . . . . . B5 C6 E6 F#6 G6 - - -', 'B5 C6 E6 - B5 C6 G6 - F#6 E6 C6 - B5 - - -', 'F#6{trill}:2. r:4', 'E6 F#6 G6 - E6 F#6 B6 - G6 F#6 E6 - B5 - - -', 'F#6{trill}:2. r:4', 'E6 G6 E6 - C6 E6 C6 - D6 F#6 D6 - B5 D6 F#6 -', '(D6)E6:2. r:4'],
      matsuri: { hat: 'x.xx x.x. x.xx x.x.', snare: 'xoxx oxxo xoxx oxxo' },
    } },

    // The flute takes it over, the koto comments from the rafters, and somebody has plugged in a guitar.
    A2: { bars: 8, like: 'A', play: {
      wind: [...sneak.slice(0, 6), 'G5:8 F#5:8 E5:4. B4:8 D5:8 E5:8', '-:4 r:4 F#5:4 A5:4'],
      edge: null, snap: null,
      run: ['r:2. r:8 B5:8 | r:2 B4:16 C5 E5 F#5 G5 B5 C6 B5', '. | r:2 r:8 D6:16 B5 A5 F#5 D5 B4', '. | r:2. C5:16 B4 A4 F#4', '. | E4:16 G4 B4 E5 G5 B5 r:8 r:2'],
      bows: ['*Em:8 r:8 =^ =^ r:8 =^ r:8 =^', '*C^ . =^ =^ . =^ . =^', '*Em^ . =^ =^ . =^ . =^', '*Bm^ . =^ =^ . =^ . =^', '*Am^ . =^ =^ . =^ . =^', '*Bsus4^ . =^ =^ . =^ . =^', '*C^ . =^ =^ *D^ . =^ =^', '*Em^ . =^ =^ . . . .'],
      chug: ['*E5!:4. *E5^:8 r:2', '*C5!:4. *C5^:8 r:2', '*E5!:4. *E5^:8 r:2', '*B5!:4. *B5^:8 r:2', '*A5!:4. *A5^:8 r:2', '*B5!:4. *B5^:8 r:2', '*C5!:2 *D5!:2', '*E5!:2 r:2'],
      rush: '. | . | . | . | . | . | . | r:2 A6:2',
      kit: {
        kick: 'X..x ..x. .x.. ..x. | X..x ..x. .x.x ..x. | X..x ..x. .x.. ..x. | X..x ..x. .xx. ..x. | X..x ..x. .x.. ..x. | X..x ..x. .x.x ..x. | X..x ..x. X..x ..x. | X..x ..x. .... ....',
        snare: '.... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o .o.. X.xx | .... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o xxoo xxXX',
        hat: 'xoxo xoxo xoxo xoxo | xoxo xoxo xoxo x..o | xoxo xoxo xoxo xoxo | xoxo xoxo xoxo ....', ohat: '. | .... .... .... ..x. | . | .', crash: ['X . . .', '. | . | .', 'x . . .', '. | . | .'],
      },
      taiko: { kick: 'x . . . | . | x . . . | . | x . . . | . | x . x . | x . . .', rim: '..x. ..x. ..x. ..x.', tomL: '. | ........ ......x. | . | ........ ..x.x.x. | . | ........ ......x. | . | ........ x.x.xxxX' },
    } },

    // Up through the hatch: moonlight, tiles, a long way down.
    B: { bars: 8, play: {
      wind: roofs, sky: { notes: roofChords, vol: 1.25 }, koto: roofChords,
      bass: 'C2:2 G2:4. B2:8 | D2:2 A2:4 F#2:4 | B1:2 F#2:4. A2:8 | E2:2 B2:4 D3:4 | C2:2 G2:4. B2:8 | D2:2 A2:4 D3:4 | D#2:2 F#2:4 A2:4 | E2:2 B2:8 r:8 r:4',
      horn: '. | . | . | r:2 r:4 B3:8 D4:8 | E4:2. r:4 | r:2 r:4 A3:8 D4:8 | >F#4:2 D#4:2 | E4:2. r:4',
      kit: {
        kick: 'X... .... ...x ..x. | x... .... ...x .... | x... .... ...x ..x. | x... .... .x.x ....', snare: '.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X... ..oo',
        hat: 'x.o.x.o.x.o.x.o.', crash: ['X . . .', '. | . | .', 'x . . .', '. | . | .'],
      },
      taiko: { kick: 'X . . . | . | x . . . | . | X . . . | . | x . . . | x . . .', tomM: '. | ........ ....x.xx | . | ........ ..x.x.xx | . | ........ ....x.xx | . | ........ X.x.xxxx' },
      fue: ['. | . | . | r:2 r:8 B5:16 D6 E6 G6 F#6 E6', '. | . | . | r:2 E6{trill}:2'],
      matsuri: { hat: 'x.xx x.x. x.xx x.x.', snare: 'x... x.xx x... x.xx' },
    } },

    // Every room has three ways through. Quiet now.
    C: { bars: 8, play: {
      toes: { notes: [tiptoe(2, 0), '.', tiptoe(2, 0), 'r:2. E3!^:4'], vol: 1.4 },
      pick: { notes: [tiptoe(3, 4), '.', tiptoe(3, 2), 'r:2. E4!:4'], vol: 2 },
      run: { notes: [tiptoe(4, 8), '.', tiptoe(4, 4), 'r:2. E5!:4'], vol: 1.45 },
      bass: 'E2^ . . . E2^? . . . | E2^ . . . F2^ . . . | E2^ . . . . . . . | . | E2^ . . . E2^? . . . | F2^ . . . E2^ . . . | E2^ . . . . . . . | r:2. E2!^:4',
      wood: { rim: '........ ....o... | ........ ....o... | . | . | ....o... ....o... | ....o... ....o... | . | .', clap: '. | . | . | . | . | . | . | . . . X' },
      board: '. | . | . | r:4 B6!{doit}:8 A6{doit}:8 r:2 | . | . | r:4 A6!{doit}:8 B6!{doit}:8 B6{doit}:8 r:4. | .',
      kiai: '. | . | . | . | . | . | . | B4{scoop,doit}:2. r:4',
      kit: { hat: '..o. ..o. ..o. ..o. | ..o. ..o. ..o. .oo. | ..o. ..o. .... .... | . | o.oo o.oo o.oo o.oo | o.oo o.oo o.oo oooo | . | .' },
      taiko: { kick: 'o.o. .... .... .... | o.o. .... .... .... | o.o. .... .... .... | . | o.o. .... o.o. .... | o.o. .... o.o. .... | o... .... .... .... | .... .... .... x...', tomH: '. | . | . | . | . | . | . | . . . X' },
    } },

    // They have been noticed.
    D: { bars: 4, play: {
      bass: 'E2! . . E2 . . F2! . . . . . . . . . | E2! . . E2 . . G2! . . F2 . . E2 . . . | E2! . . E2 . . F2! . . . . . . . . . | E2 F#2 G2 B2 C3 B2 C3 E3 F#3 G3 B3 C4 B2! . . .',
      chug: { notes: '*E5!^ . . *E5^ . . *F5! - - . . . . . . . | *E5!^ . . *E5^ . . *G5! - . *F5!^ . . *E5! - . . | *E5!^ . . *E5^ . . *F5! - - . . . . . . . | r:2. *B5!^:4', vol: 1.2 },
      pick: { notes: 'E4+B4!^ . . E4+B4^ . . F4+C5! - - . . . . . . . | E4+B4!^ . . E4+B4^ . . G4+D5! - . F4+C5!^ . . E4+B4! - . . | E4+B4!^ . . E4+B4^ . . F4+C5! - - . . . . . . . | E3 F#3 G3 B3 C4 B3 C4 E4 F#4 G4 B4 C5 D#5! . . .', vol: 1.6 },
      sky: { notes: '. | . | E4+B4+F5:1 | -:2 r:4 *B7!^:4', vol: [1, 1, 0.4, 2.2] },
      rush: '. | . | . | B6:2. r:4',
      kiai: '. | . | . | r:2. r:8 B4!^:8',
      taiko: {
        kick: 'X... ..x. .... .... | X... ..x. ..x. .... | X... ..x. .... .... | X... x... x... X...', tomL: '.... .... x.x. xx.x | .... .... .... x.xx | .... .... x.xx x.xx | .', tomH: '.... .... .x.x ..x. | .... .... .... .x.. | .... .... .x.. .x.. | .',
        snare: '.... .... oooo oooo | .... .... .... oooo | oooo oooo xxxx xxxx | xxxx xxxx XXXX X...', rim: '...x ...x .... .... | ...x ...x ...x .... | ...x ...x .... .... | .',
      },
      kit: { kick: 'X..x ..X. .... .... | X..x ..X. .X.. X... | X..x ..X. .... .... | x...x...x...X...', crash: 'X . . . | . | x . . . | .', snare: '. | . | . | .... .... xxxx X...' },
      matsuri: { hat: 'x.xx x.x. x.xx x.x. | x.xx x.x. x.xx x.x. | x.xx x.x. x.xx x.x. | xxxx xxxx xxxx x...' },
      fue: '. | . | . | E5 F#5 G5 B5 C6 B5 C6 E6 F#6 G6 B6 C7 B6 . . .',
    } },

    // The motif as it really goes, over the chords of the roofs; the horns remember the tune that belongs to them.
    E: { bars: 8, play: {
      wind: [...motif, ...climb], high: { notes: [...motif, ...climb], oct: 1 }, edge: { notes: [...motif, ...climb], vol: 0.6 },
      horn: { notes: ['G5:2 F#5:8 E5:8 D5:8 B4:8', 'F#5:2 D5:8 E5:8 D5:8 A5:8', 'A5:2 G5:8 F#5:8 D5:8 B4:8', 'E5:4. G5:8 B5:2', ...roofs.slice(4, 6), 'F#5:4 G5:4 A5:4 C6:4', 'B5:2 C#6:2'], oct: -1, vol: 1.2 },
      sky: ['*Cmaj9:1', '*D6:2 *D9sus4:2', '*Bm7:1', '*Em9:1', '*Cmaj9:1', '*D6:1', '*D#dim7:1', '*Em7:2 *A7:2'],
      chug: [...['*C5', '*D5', '*B5', '*E5', '*C5', '*D5', 'D#3+A3'].map(gallop), '*E5!:2 *A5!:2'],
      pick: [pick('E4 C4 G3 B3 C4 G3'), pick('F#4 D4 A3 B3 D4 A3'), pick('F#4 D4 B3 A3 B3 D4', 'F#3'), pick('G4 E4 B3 G3 B3 D4'), pick('E4 C4 G3 B3 C4 G3'), pick('F#4 D4 A3 B3 D4 A3'), pick('F#4 D#4 C4 A3 C4 D#4', 'F#3'), pick('G4 E4 B3 C#4 E4 G4')],
      bass: [run.C, run.D, run.B, run.E, run.C, run.D, run.Ds, 'E2! . E2 E2 . E2 E2 . A1! . A1 A1 . A1 B1 C#2'],
      kit: {
        kick: 'X.x. ..x. .x.. ..x. | X.x. ..x. .x.x ..x.', snare: '.... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o xxoo xXXX', hat: 'xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | xoxo xoxo .... ....',
        crash: ['X . . .', '. | . | .', 'X . . .', '. | . | .'],
      },
      taiko: { kick: 'X... ..x. .... .... | x... ..x. .... ..x.', snare: 'x.xx x.xx x.xx x.xx | x.xx x.xx x.xx xxxx' },
      run: ['. | . | . | r:2 E5:16 G5 B5 G5 E5 B4 G4 E4', '. | . | . | .'],
      fue: ['r:2 B5:16 D6 E6 - B5 D6 G6 -', 'F#6 E6 D6 - B5 - - - . . . . . . . .', 'r:2 F#6:16 E6 D6 - B5 D6 F#6 -', 'E6{trill}:2 r:2', 'r:2 B5:16 D6 E6 - B5 D6 G6 -', 'F#6 E6 D6 - A5 - - - . . . . . . . .', 'r:2 C6:16 D#6 F#6 - A6 F#6 D#6 -', 'E6{trill}:2 C#6{trill}:2'],
      matsuri: { hat: 'x.xx x.x. x.xx x.x.', snare: 'xoxx oxxo xoxx oxxo' },
    } },

    // Once more from the top of the tower. The last two bars find a trapdoor back to where it all began.
    E2: { bars: 8, like: 'E', transpose: 2, play: {
      wind: [...motif, ...settle], high: { notes: [...motif, ...settle], oct: 1 }, edge: null,
      snap: [struck('B4', 'D5', 'E5', 'E5'), struck('B4', 'D5', 'G5', 'G5'), struck('F#5', 'E5', 'D5', 'D5'), struck('B4', 'B4', 'B4', 'D5'), struck('B4', 'D5', 'E5', 'E5'), struck('D5', 'G5', 'B5', 'B5'), struck('F#5', 'E5', 'D5', 'D5'), 'B4:4 r:2.'],
      horn: { notes: ['G5:2 F#5:8 E5:8 D5:8 B4:8', 'F#5:2 D5:8 E5:8 D5:8 A5:8', 'A5:2 G5:8 F#5:8 D5:8 B4:8', 'E5:4. G5:8 B5:2', 'B5:4 C6:8 B5:8 G5:8 A5:8 B5:4', 'A5:4. G5:8 D5:4 G5:4', 'G4:2 Bb4:2', 'C#5:2. r:4'], oct: -1, vol: 1.2 },
      sky: ['*Cmaj9:1', '*D6:2 *D9sus4:2', '*Bm7:1', '*Em9:1', '*Cmaj9:1', '*D6:2 *G/D:2', '*Em7b5:1', '*A9:1'],
      chug: [...['*C5', '*D5', '*B5', '*E5', '*C5'].map(gallop), '*D5!:4. *D5^:8 *G5!:2', '*E5!:4. E3+Bb3!:4. E3+Bb3:4', '*A5!:2 r:2'],
      pick: [pick('E4 C4 G3 B3 C4 G3'), pick('F#4 D4 A3 B3 D4 A3'), pick('F#4 D4 B3 A3 B3 D4', 'F#3'), pick('G4 E4 B3 G3 B3 D4'), pick('E4 C4 G3 B3 C4 G3'), pick('F#4 D4 A3 B3 D4 G4'), pick('E4 D4 Bb3 G3 Bb3 D4'), 'C#4! . A3? E3 . A3? G3! . A3? E3 . A3? A3! . . .'],
      bass: [run.C, run.D, run.B, run.E, run.C, run.D, 'E2! . E2 E2 . E2 E2 . E2! . E2 E2 . E2 Bb1 E2', 'A1! . . A1 . . A1 . . A1 . . A1 . . .'],
      run: ['. | . | . | r:2 E5:16 G5 B5 G5 E5 B4 G4 E4', '. | . | . | r:2 E4:16 G4 A4 C#5 E5 G5 A5 C#6'],
      kit: {
        kick: 'X.x. ..x. .x.. ..x. | X.x. ..x. .x.x ..x. | X.x. ..x. .x.. ..x. | X.x. ..x. .x.x ..x. | X.x. ..x. .x.. ..x. | X.x. ..x. .x.x ..x. | X.x. ..x. .x.. ..x. | X..x ..x. .... ....',
        snare: '.... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o xxoo xXXX | .... X..o .o.. X..o | .... X..o .o.. X.o. | .... X..o .o.. X..o | .... X..o xxxx XXXX',
        hat: 'xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | xoxo xoxo .... ....', crash: ['X . . .', '. | . | .', 'X . . .', '. | . | .'],
      },
      fue: ['r:2 B5:16 D6 E6 - B5 D6 G6 -', 'F#6 E6 D6 - B5 - - - . . . . . . . .', 'r:2 F#6:16 E6 D6 - B5 D6 F#6 -', 'E6{trill}:2 r:2', 'r:2 B5:16 D6 E6 - B5 D6 G6 -', 'F#6 E6 D6 - B5 - - - . . . . . . . .', 'r:2 G5:16 Bb5 D6 - E6 D6 Bb5 -', 'C#6{trill}:2. r:4'],
    } },
  },
  intro: 'I',
  form: 'A A2 B C D E E2',
});
