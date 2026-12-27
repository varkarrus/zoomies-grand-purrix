// Midnight Aquarium: "Please Do Not Tap the Glass". Closed for the night. The fish are not reassured.
//
// Idea: we dive. The bass of the A sections sinks one semitone per bar (F# F E D# D C# B) while one note, A, floats through all eight chords.
// Above it the glass bells take a breath, swim up, hang there and sink back, each time from a little higher; the second time round the tune
// itself goes down the stairs of the bass (D# D C#). B is the whale in the big hall: the Zoomies motif in major, a
// piece at a time (E F# A' | G A E' | F Eb C | Db), carried round the building by minor thirds until it comes home as something else. In C
// somebody taps the glass three times, against all advice. Something very large turns over in its sleep. When the break comes back, the motif
// (C# E F#' | C# E A' | G#' F#' E' | C#) finally swims along under the bells, over the same sinking bass, which was made for it.
import { rep, song } from '../sequencer.ts';

// Everybody who plays chords plays these, over F# F E D# D C# B E. The last one is darkened by a single semitone when F# minor is next.
const dive = ['A3+C#4+E4+F#4', 'A3+C#4+E4+A4', 'A3+C#4+E4+F#4', 'A3+C#4+D#4+F#4', 'A3+C#4+E4+F#4', 'A3+C#4+E4+A4', 'A3+B3+D4+F#4'], home = 'A3+B3+D4+F#4', dark = 'A3+B3+D4+F4';
const hall = ['C#4+E4+G#4+B4', 'C#4+E4+F#4+B4', 'D4+E4+G4+B4', 'D4+E4+G4+B4', 'C4+F4+G4+Bb4', 'C4+F4+G4+Bb4', 'C#4+F4+G#4+Bb4', 'C#4+F4+G#4+Bb4']; // A, C, Eb, F#
const homeward = [...hall.slice(0, 6), 'C#4+E4+F#4+A4', 'B3+C#4+F4+G#4'];
const rise = ['A3+C#4+E4+F#4', 'G#3+B3+C#4+F#4', 'G#3+B3+C#4+E4', 'A3+C#4+E4+F#4', 'A3+B3+D4+F#4', 'A3+C#4+E4+A4', 'A3+C#4+E4+F#4', dark]; // D E C# F# B C# D C#
const held = (chords: string[]): string[] => chords.map((c) => `${c}:1`);
/** The electric piano leans on the same three-three-two as the bells, and takes every other bar easy. */
const lean = (chords: string[]): string[] => chords.map((c, i) => (i % 2 ? `r:8 ${c}:4. ${c}?:4 r:4` : `${c}:4. ${c}:4. ${c}^:4`));
const sinking = [
  'F#2!:4. F#2:4 C#2:8 F#2:8 E2:8', 'F2!:4. F2:4 C2:8 F2:4', 'E2!:4. E2:4 B1:8 E2:8 D2:8', 'D#2!:4. D#2:4 A2:8 D#2:4',
  'D2!:4. D2:4 A1:8 D2:8 E2:8', 'C#2!:4. C#2:4 G#2:8 C#2:4', 'B1!:4. B1:4 F#2:8 A2:8 F#2:8',
];
const surface = 'E2!:4. E2:4 B1:8 D2:8 E2:8', trench = 'C#2!:4. C#2:4 G#2:8 F2:8 C#2:8';

export const bells = [
  // up for air, and down again
  'r:8 C#5:8 F#5 G#5 C#6!:2', '-:4 B5:8 A5 E5:2', 'r:8 C#5:8 E5 F#5 B5!:2', '-:4 A5:8 F#5 C#5:4 r:4',
  'r:8 A4:8 E5 F#5 A5:4. C#6:8', 'E6!:4. C#6:4. B5:4', 'A5:4. F#5:4. D5:4', 'F#5:8 G#5 B5:4. r:4.',
];
export const bells2 = [
  // the same breath, but this time there is something down there
  'r:8 C#5:8 F#5 G#5 C#6!:4. E6:8', 'C#6:4 B5:8 A5 E5:2', 'r:8 E5:8 F#5 B5 E6!:2', 'D#6:4. C#6:8 A5:4 r:4',
  'D6:4. C#6:4. A5:4', 'C#6:4. B5:4. E5:4', 'r:8 B4:8 D5 F#5 A5 B5 C#6 D6', 'C#6:4 A5:8 G#5 F5:4 r:4',
];
/** While others sing the motif, the bells only fill in where it holds its breath. */
const between = [
  'r:2 r:8 C#6:8 G#5 E5', 'r:2 r:8 E6:8 C#6 B5', 'r:2 r:8 B5:8 F#5 C#5', 'r:4 A5:8 C#6 D#6:4. r:8',
  'r:2 r:8 F#5:8 A5 C#6', 'r:2 r:8 E6:8 C#6 A5', 'r:2 r:8 D6:8 B5 F#5', 'r:4 F#5:8 A5 B5:4. r:8',
];
const above = [
  'r:2 r:8 F#6:8 E6 C#6', 'r:2 r:8 E6:8 C#6 B5', 'r:2 r:8 B5:8 C#6 E6', 'r:4 A5:8 C#6 D#6 F#6:4.',
  'r:2 r:8 A5:8 C#6 E6', 'r:2 r:8 E6:8 F#6 E6', 'r:4 D6:8 C#6 B5 F#5 A5 B5', 'C#6:4 A5:8 G#5 F5:4 r:4',
];
// The motif, deep, and how it climbs.
export const motif = ['C#4:4 E4:4 F#4:2', 'C#4:4 E4:4 A4:2', 'G#4:4 F#4:4 E4:2', 'C#4:1'];
const climb = ['C#4:4 E4:4 F#4:2', 'E4:4 A4:4 C#5:2', 'B4:4 A4:4 F#4:2', 'E4:2. r:4'];
/** Bubbles: the time (in sixteenths, from 0) and the note of each. */
const bubbles = (...at: [number, string][]): string => { const bar = Array<string>(16).fill('.'); for (const [t, n] of at) bar[t] = `${n}{doit}`; return bar.join(' '); };

const amen = { // four bars, the last one restless
  kick: 'x... .... ..x. .... | x... ..x. ..x. .... | x... .... ..x. ...x | x... ..x. .x.. ..x.', snare: '.... X..o .o.. X..o | .... X..o .o.o X... | .... X..o .o.. X.o. | .... X..o .oo. X.xx',
  hat: 'x.xo x.xo x.xo x.xo',
};
const slow = { // the same drummer, half as fast
  kick: 'x... .... ..x. .... | x... .... ..xx .... | x... .... ..x. .... | x... ..x. ..x. ...x', snare: '.... .... X... .... | .... .... X... ...o | .... .... X... .... | .... .... X... ..oo',
};

export default song({
  id: 'aquarium', title: 'Please Do Not Tap the Glass',
  bpm: 170, swing: 0.55, swingOn: 16, key: 'F# minor', space: 'dream', reverb: 0.55, echo: { beats: 0.75, feedback: 0.4, tone: 3800 },
  tracks: {
    brk: { kit: 'breaks', vol: 1, fx: { high: 4 } },
    tick: { kit: 'electro', vol: 1.3, pan: 0.15 },
    sub: { inst: 'subBass', vol: 0.8 },
    reese: { inst: 'reeseBass', vol: 1.35, fx: { hp: 110 } }, // the part of the bass that small speakers can play
    keys: { inst: 'epiano', vol: 0.52, pan: -0.32, echo: 0.1, fx: { high: 3 } },
    pad: { inst: 'warmPad', vol: 0.26, pan: -0.6 },
    glass: { inst: 'glassPad', vol: 0.24, pan: 0.7 }, // the same chords from the other side of the tank: that makes it wide
    ooh: { inst: 'choirOoh', vol: 0.3 },
    arp: { inst: 'fmPluck', vol: 0.3, pan: 0.42, echo: 0.3 },
    fish: { inst: 'softLead', vol: 0.5, pan: 0.45, echo: 0.35 },
    bub: { inst: 'softLead', vol: 0.6, pan: -0.55, echo: 0.4 },
    tap: { kit: 'kitchen', vol: 0.9, stem: 'music', pan: 0.3 },
    deep: { inst: 'boom', vol: 0.8 },
    moan: { inst: 'cello', vol: 0.9, fx: { lp: 1400 } },
    up: { inst: 'riser', vol: 0.4 },
    // tunes
    bells: { inst: 'fmPluck', vol: 1.25, stem: 'lead', echo: 0.22, rev: 0.3 },
    whale: { inst: 'cello', vol: 1.05, stem: 'lead', rev: 0.4 },
    swell: { inst: 'strings', vol: 0.75, stem: 'lead', rev: 0.35 },
    neon: { inst: 'superSaw', vol: 1.05, stem: 'lead' },
    // last lap: Otto is awake
    chop: { kit: 'breaks', vol: 0.7, stem: 'final', pan: -0.15, fx: { hp: 160, high: 3 } },
    spark: { inst: 'fmPluck', vol: 0.5, stem: 'final', pan: 0.35, echo: 0.2 },
    otto: { inst: 'reeseBass', vol: 1.4, stem: 'final', fx: { hp: 80, wah: 0.4, high: 6 } },
  },
  sections: {
    // A splash. Then everything is under water, and the bubbles go up.
    I: { bars: 4, play: {
      brk: { ...amen, crash: ['X . . .', rep(3, '.')], snare: '.... X..o .o.. X..o | .... X..o .o.o X... | .... X..o .o.. X.o. | .... X..o .oo. xxXX', cut: [18000, 2600, 420, 520, 2400, 18000] },
      sub: [...sinking.slice(0, 3), trench], pad: { notes: held([...dive.slice(0, 3), dark]), vol: 1.2 }, glass: held([...dive.slice(0, 3), dark]), deep: 'F#1:1 | r:1 | r:1 | r:1',
      bub: ['.', bubbles([4, 'C#5'], [8, 'F#5'], [11, 'A5']), bubbles([2, 'E5'], [3, 'G#5'], [7, 'B5'], [12, 'C#6']), bubbles([4, 'F#5'], [5, 'A5'], [8, 'C#6'], [9, 'E6'])],
      up: '. | . | . | r:4 B6:2.',
    } },

    // Down the glass tunnel.
    A: { bars: 16, play: {
      brk: { ...amen, crash: ['X . . .', rep(7, '.'), 'x . . .', rep(7, '.')] }, tick: { hat: 'oxox oxox oxox oxox', ohat: [rep(8, '.'), rep(8, '..x. ..x. ..x. ..x.')] },
      sub: [...sinking, surface, ...sinking, trench], keys: lean([...dive, home, ...dive, dark]), pad: held([...dive, home, ...dive, dark]), glass: held([...dive, home, ...dive, dark]),
      reese: { notes: [...sinking, surface, ...sinking, trench], vol: [0.35, 0.35, 0.7] },
      ooh: [rep(8, '.'), 'C#4+E4:1', '-:1', '-:1', 'C#4+D#4:1', 'C#4+E4:1', '-:1', 'D4+F#4:1', 'D4+F4:1'],
      bells: [...bells, ...bells2],
      // small fry answers wherever the bells hold on to a note
      fish: ['. | r:2 r:8 A4:8 C#5 E5 | . | .', '. | . | . | r:2 E5:8 A5 G#5 E5', '. | r:2 r:8 E5:8 C#5 A4 | . | r:2. F#5:8 D#5', '. | r:2. G#5:8 E5 | . | .'],
      bub: ['. | . | .', bubbles([12, 'F#5'], [13, 'A5'], [15, 'C#6']), '. | . | . | .', '. | . | .', bubbles([12, 'C#5'], [14, 'F#5']), '. | . | .', bubbles([12, 'G#5'], [13, 'B5'], [15, 'C#6'])],
      chop: { kick: 'x..x ..x. x..x .x..', snare: '..x. x.x. .x.x x.xx', hat: 'xxxx xxxx xxxx xxxx' },
      spark: ['. | . | . | C#6 E6 F#6 - C#6 E6 A6 - G#6 F#6 E6 - C#6 - - -', '. | . | . | E6 A6 B6 - E6 A6 B6 - A6 F#6 E6 - D6 - - -'],
    } },

    // The big hall. The whale has been dead for a hundred years and still knows the tune.
    B: { bars: 16, play: {
      whale: ['E4{scoop}:2 >F#4:2', '>A4{vib}:1', 'G4:2 >A4:2', '>E5{vib}:1', 'F5:2 >Eb5:2', '>C5{vib}:1', 'C#5{vib}:1', '-:2. r:4', 'C#4:1', 'E4:2 >A3:2', 'E4:1', 'G4:2 >B3:2', 'G4:1', 'Bb4:2 >G4:2', 'F#4:1', 'G#4:2 F4:2'],
      swell: [rep(8, '.'), 'E5:2 F#5:2', 'A5:1', 'G5:2 A5:2', 'E6:1', 'F6:2 Eb6:2', 'C6:1', 'A5:1', 'G#5:2 F5:2'],
      pad: { notes: held([...hall, ...homeward]), vol: 1.3 }, glass: { notes: held([...hall, ...homeward]), vol: 1.3 }, keys: ['r:4 C#4+E4+G#4+B4:2.?', '.', 'r:4 D4+E4+G4+B4:2.?', '.', 'r:4 C4+F4+G4+Bb4:2.?', '.', 'r:4 C#4+F4+G#4+Bb4:2.?', '.', ...lean(homeward)],
      ooh: [rep(8, '.'), 'B3+E4:1', '-:1', 'B3+E4:1', '-:1', 'Bb3+F4:1', '-:1', 'A3+F#4:1', 'B3+F4:1'],
      arp: { notes: [
        ...['C#5 E5 G#5 B5 G#5 E5', 'C#5 E5 F#5 B5 F#5 E5', 'D5 E5 G5 B5 G5 E5', 'D5 E5 G5 B5 G5 E5', 'C5 F5 G5 Bb5 G5 F5', 'C5 F5 G5 Bb5 G5 F5', 'C#5 F5 G#5 Bb5 G#5 F5', 'C#5 F5 G#5 Bb5 G#5 F5'], // six notes over sixteen steps never sit still
        ...['C#5 E5 G#5 B5 G#5 E5', 'C#5 E5 F#5 B5 F#5 E5', 'D5 E5 G5 B5 G5 E5', 'D5 E5 G5 B5 G5 E5', 'C5 F5 G5 Bb5 G5 F5', 'C5 F5 G5 Bb5 G5 F5', 'C#5 E5 F#5 A5 F#5 E5', 'C#5 F5 G#5 B5 G#5 F5'],
      ].map((six) => { const n = six.split(' '); return Array.from({ length: 16 }, (_, i) => n[i % 6]).join(' '); }), cut: [900, 1600, 3000, 9000], vol: [0.5, 1] },
      sub: ['A1!:2. E2:4', 'A1:2 r:8 E2:8 A1:4', 'C2!:2. G2:4', 'C2:2 r:8 G2:8 C2:4', 'Eb2!:2. Bb1:4', 'Eb2:2 r:8 Bb1:8 Eb2:4', 'F#2!:2. C#2:4', 'F#2:2 r:8 C#2:8 G#2:4', 'A1!:2. E2:4', 'A1:2 r:8 E2:8 A1:4', 'C2!:2. G2:4', 'C2:2 r:8 G2:8 C2:4', 'Eb2!:2. Bb1:4', 'Eb2:2 r:8 Bb1:8 Eb2:4', 'D2!:2. A1:4', 'C#2:2 r:8 G#2:8 C#2:4'],
      brk: {
        kick: [slow.kick, slow.kick, slow.kick, 'x... .... ..x. .... | x... ..x. ..x. .... | x... .... ..x. ...x | x... .... .... ....'],
        snare: [slow.snare, slow.snare, '.... o..o X... .o.. | .... o..o X..o .o.. | .... o..o X... .o.. | .... o..o X..o .oxx', '.... o..o X... .o.. | .... o..o X..o .o.. | .... o..o X... .o.. | .... .... xxxx XXXX'],
        ride: 'x..o ..x. x..o ..x.', crash: ['X . . .', rep(7, '.'), 'X . . .', rep(7, '.')],
      },
      tick: { hat: [rep(8, '..x. ..x. ..x. ..x.'), rep(8, 'oxox oxox oxox oxox')] },
      chop: { hat: 'xoxx xoxx xoxx xoxx', snare: '..o. .o.. ..o. .o.o' },
      otto: ['r:2 A1:4 >E2:4', '>A2:2. >G2:4', '>E2:2 >C2:2', '>G2:4 >E2:4 >C2:2', 'r:2 Eb2:4 >Bb2:4', '>G2:2. >F2:4', '>C#2:2 >F#2:2', '>G#2:4 >F#2:4 >C#2:2', 'r:2 A1:4 >E2:4', '>A2:2. >G2:4', '>E2:2 >C2:2', '>G2:4 >E2:4 >C2:2', 'r:2 Eb2:4 >Bb2:4', '>G2:2. >F2:4', '>D2:2 >F#2:2', '>G#2:4 >F2:4 >C#2:2'],
    } },

    // Please do not tap the glass.
    C: { bars: 8, play: {
      keys: [`${dive[0]}:1`, '-:1', `${dive[1]}:1`, '-:1', rep(4, '.')], pad: { notes: [...held([dive[0]]), '-:1', ...held([dive[1]]), '-:1', 'r:1', 'r:1', 'B3+C#4+F#4+G#4:1', `${dark}:1`], vol: [1.2, 1.2, 1.2, 0.6, 2.4] },
      tap: { bell: ['. | . x x x | . | . X X X', rep(4, '.')], rim: ['. | . x x x | . | . X X X', rep(4, '.')] },
      bub: [bubbles([2, 'F#5'], [6, 'C#6'], [9, 'A5']), '.', bubbles([2, 'E5'], [6, 'A5'], [9, 'C#6']), '. | . | .', bubbles([0, 'C#5'], [2, 'E5'], [4, 'F#5'], [6, 'G#5'], [8, 'A5'], [10, 'B5'], [12, 'C#6'], [14, 'E6']), '.'],
      deep: '. | . | . | . | C#1!:1 | . | . | .', moan: [rep(4, '.'), 'r:4 C#3:8 >D3:8 >D#3:8 >E3:8 >F3:8 >E3:8', '>D#3:8 >D3:8 >C#3:8 >C3:8 >B2:2', '. | .'],
      up: [rep(6, '.'), 'G#5:1', 'C#7:2. r:4'], sub: ['F#2:2. r:4', '.', 'F2:2. r:4', rep(5, '.')],
      brk: { snare: [rep(6, '.'), 'o.o.o.o.x.x.x.x. | xxxx xxxx XXXX ....'], kick: [rep(6, '.'), 'x . x . | x . x .'] }, tick: { hat: ['..o. ..o. ..o. ..o. | ..o. .... .... .... | ..o. ..o. ..o. ..o. | ..o. .... .... ....', rep(4, '.')] },
      chop: { hat: [rep(6, '.'), 'xxxx xxxx xxxx xxxx | xxxx xxxx xxxx ....'] },
      otto: [rep(4, '.'), 'r:4 C#2:8 >D2:8 >D#2:8 >E2:8 >F2:8 >E2:8', '>D#2:8 >D2:8 >C#2:8 >C2:8 >B1:2', '. | .'],
    } },

    // And there it is: the motif, over the sinking bass, under the bells. Then the whole tank lights up.
    A2: { bars: 16, like: 'A', play: {
      bells: { notes: [...between, ...above], vol: [0.9, 0.8, 0.6, 0.6] }, fish: null, bub: null,
      swell: [...motif, ...climb, rep(8, '.')], whale: [...motif, ...climb, ...motif, ...climb.slice(0, 3), 'F4:2. r:4'],
      neon: [rep(7, '.'), 'r:2. C#5:8 E5:8', 'C#5:4 E5:4 F#5:2', 'C#5:4 E5:4 A5:2', 'G#5:4 F#5:4 E5:2', 'C#5:2. r:4', 'C#5:4 E5:4 F#5:2', 'E5:4 A5:4 C#6{vib}:2', 'B5:4 A5:4 F#5:2', 'E5:2 F5:4 r:4'],
      reese: [...sinking, surface, ...sinking, trench], pad: { notes: held([...dive, home, ...dive, dark]), vol: [0.5, 0.6, 1.1, 1.1] }, glass: [rep(8, '.'), ...held([...dive, dark])], ooh: ['C#4+E4:1', '-:1', '-:1', 'C#4+D#4:1', 'C#4+E4:1', '-:1', 'D4+F#4:1', '-:1', 'C#4+E4:1', '-:1', '-:1', 'C#4+D#4:1', 'C#4+E4:1', '-:1', 'D4+F#4:1', 'D4+F4:1'],
      tick: { hat: 'oxox oxox oxox oxox', ohat: '..x. ..x. ..x. ..x.' },
      spark: ['C#6 E6 F#6 - C#6 E6 A6 - G#6 F#6 E6 - C#6 - - - | . | . | .', '. | . | . | E6 A6 B6 - E6 A6 B6 - A6 F#6 E6 - D6 - - -'],
    } },

    // Up again, one breath at a time.
    T: { bars: 8, play: {
      bells: ['F#5:8 A5:8 C#6:4. r:4.', '.', 'E5:8 G#5:8 B5:4. r:4.', '.', 'D5:8 F#5:8 A5:4. r:4.', '.', 'F#5:8 A5:8 C#6:8 F#6:8 r:2', 'E6:8 C#6:8 A5:8 G#5:8 F5:4 r:4'],
      fish: { notes: ['.', 'G#5:8 B5:8 C#6:4. r:4.', '.', 'A5:8 C#6:8 E6:4. r:4.', '.', 'E5:8 A5:8 C#6:4. r:4.', '.', '.'], vol: 1.5 },
      pad: held(rise), glass: held(rise), keys: lean(rise), ooh: ['C#4+E4:1', 'B3+E4:1', 'B3+E4:1', 'C#4+E4:1', 'D4+F#4:1', 'C#4+E4:1', 'C#4+F#4:1', 'D4+F4:1'],
      sub: ['D2!:4. D2:4 A2:8 D2:4', 'E2!:4. E2:4 B1:8 E2:4', 'C#2!:4. C#2:4 G#2:8 C#2:4', 'F#2!:4. F#2:4 C#2:8 F#2:8 E2:8', 'B1!:4. B1:4 F#2:8 B1:4', 'C#2!:4. C#2:4 G#2:8 C#2:4', 'D2!:4. D2:4 A2:8 D2:4', trench],
      brk: { kick: 'x... .... ..x. .... | x... ..x. ..x. .... | x... .... ..x. ...x | x... ..x. .x.. ..x. | x... .... ..x. .... | x... ..x. ..x. .... | x... .... ..x. ...x | x... ..x. .... ....', snare: '.... o... .... X..o | .... o..o .o.. X... | .... o... .... X.o. | .... o..o .oo. X.oo | .... X..o .o.. X..o | .... X..o .o.o X... | .... X..o .o.. X.o. | .... X..o xxoo xxXX', hat: 'x.xo x.xo x.xo x.xo' },
      tick: { hat: 'oxox oxox oxox oxox' },
      chop: { kick: 'x..x ..x. x..x .x..', snare: '..x. x.x. .x.x x.xx', hat: 'xxxx xxxx xxxx xxxx' },
    } },
  },
  intro: 'I',
  form: 'A B C A2 T',
});
