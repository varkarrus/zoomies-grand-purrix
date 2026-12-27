// Purrple Rain, for Nine-Volt Alley: neon noir funk. A saxophone with its collar up, a slapped bass with somewhere to be, a wah clavinet that
// laughs at both of them, and an electric piano that has been left out in the wet.
//
// Idea: the tune keeps starting the Zoomies motif (B D ...) and keeps getting distracted: B D F#, B D G, D G B, one fire escape higher every
// time, while the chords walk down a chromatic staircase underneath (D C# C B inside Em9 A13 Cmaj9 B7). The chorus steps through an open
// window from E minor into G minor (D# and Eb are the same windowsill) and finds the ending there: D F G, D F Bb, A G F, D. Its last G falls
// back into the alley, where it is the third of E minor.
import { harmony, motif, rep, song } from '../sequencer.ts';

export const strut = [
  'r:8 B3:16 D4:16 F#4{scoop}:4. E4:8 D4:16 E4:16 r:8', 'C#4{vib}:4. r:8 r:2',
  'r:8 B3:16 D4:16 G4{scoop}:4. F#4:8 E4:16 F#4:16 r:8', 'D#4:8. F#4:16 A4!:8 G4:8 F#4:8. D4:16 B3:4',
  'r:8 B3:16 D4:16 F#4{scoop}:4. E4:8 D4:16 E4:16 r:8', 'C#4:8 E4:8 G4:8 F#4:8. r:16 E4:16 C#4:16 A3:4',
  'r:8 D4:16 G4:16 B4!{scoop}:4. A4:8 G4:16 A4:16 r:8', 'F#4:8. G4:16 F#4:8 D#4:8 D4:8 C4:8 B3:4',
];
export const bright = [
  'D4 - F4 G4! - - - . D4 - F4 Bb4! - - - .', 'A4 - G4 F4! - - - . D4 - - - - - . .',
  'D4 - F4 G4! - - - . D4 - F4 Bb4! - - - .', 'A4 - G4 F#4! - - A4 - D5!{vib} - - - - C5 Bb4 A4',
  'G4 - Bb4 C5! - - - . G4 - Bb4 Eb5!! - - - .', 'D5 - C5 Bb4! - - - . G4 - - - - - . .',
  'Bb4 - C5 D5!{vib} - - - - C5 - Bb4 A4 - F#4 D4 -', 'G4!{fall} - - - - . . . . . . . . . . .',
];
/** Chord on the beat, then the same chord a sixteenth early: the whole band leans into the long notes of the motif. */
const push = (a: string, b: string): string => `*${a}^:8. *${a}:16+4 *${b}^:8. *${b}:16+4`;
/** Bars of sixteenths for the clavinet, mostly fingernails: one that sits on the beat, one that pushes against it, one that rattles. */
const chop = (a: string, b = a): string => `${a}^ . ${a}? . . ${a}? . ${a}!^ . . ${b}? . ${b}!^ . ${b}? .`;
const shove = (a: string, b = a): string => `. . ${a}!^ . . ${a}? ${a}^ . . ${b}? . ${b}!^ . . ${b}^ ${b}?`;
const rattle = (a: string, b = a): string => `${a}!^ . ${a}? ${a}? . ${a}^ . ${a}? ${b}!^ . ${b}? ${b}? ${b}^ ${b}? ${b}!^ .`;
/** Two quick ones in the gap after a long note, the second already on the next chord. */
const answer = (a: string, b: string, c: string): string => `. . . . . . ${a}^ ${b}!^ . . . . . . ${b}^ ${c}!^`;

export default song({
  id: 'alley', title: 'Purrple Rain',
  bpm: 112, swing: 0.56, swingOn: 16, key: 'E minor', space: 'plate', reverb: 0.8, echo: { beats: 0.75, feedback: 0.42, tone: 2600 },
  tracks: {
    kit: { kit: 'funk', vol: 0.86 },
    brk: { kit: 'breaks', vol: 0.92 },
    bass: { inst: 'slapBass', vol: 1.05 },
    clav: { inst: 'clav', vol: 0.6, pan: 0.45, fx: { wah: 0.7 } },
    keys: { inst: 'epiano', vol: 0.48, pan: -0.32, voicing: 'rootless', range: 'C3 D4', rev: 0.35, echo: 0.12, vel: 76 },
    rain: { inst: 'fmPluck', vol: 0.36, pan: 0.35, rev: 0.5, echo: 0.55, range: 'B4 B6', vel: 70, arp: { rate: 16, mode: 'random' } },
    glow: { inst: 'strings', vol: 0.36, pan: -0.15, rev: 0.4 },
    sax: { inst: 'sax', vol: 1.45, stem: 'lead', pan: -0.05, rev: 0.26, echo: 0.1 },
    tpt: { inst: 'mutedTrumpet', vol: 0.9, stem: 'lead', pan: 0.22, rev: 0.34, echo: 0.16 },
    hits: { inst: 'brass', vol: 0.55, stem: 'lead', pan: 0.12 },
    siren: { inst: 'squareLead', vol: 0.8, stem: 'final', pan: -0.3, echo: 0.2 },
    dash: { kit: 'breaks', vol: 0.9, stem: 'final' },
  },
  sections: {
    // A flickering tube, rain on the electric piano, and somebody tuning a bass behind a door.
    I: { bars: 4, play: {
      keys: '*Em9:1 | *A13:2. *A13?:4 | *Cmaj9:1 | *B7#9:2 *B7b9:2',
      rain: 'E6? . . B5? . . E6? . . . . D6? . . B5? . | . F#6? . . . B5? . . . . E6? . . . . . | G6? . . E6? . . B5? . . . . D6? . . B5? . | . F#6? . . . D6? . . . . B5? . . . . .',
      bass: '. | r:2. A1:8 C#2:8 | C2:4. C3!:16 r:16 r:2 | B1:8. B2!:16 r:8 A2?:16 B1:16 D#2:8 F#2:8 A2!:8 D#2:8',
      kit: { rim: '. | .... .... .... x... | .... x... .... x... | .... x... .... ....', hat: '. | . | o.o. o.o. o.o. o.oo | o.ox o.ox oxox xxxx', snare: '. | . | . | .... .... ...o xoxX', kick: '. | . | x... .... ..x. .... | x... .... ..x. ....' },
    } },

    // The hook. In the second bar the clavinet already knows how the tune should have ended, and says so.
    A: { bars: 8, play: {
      sax: strut,
      bass: [
        'E1 - . E2! . D2? E1 . G1 . A1 . B1 . . Bb1', 'A1 - . A2! . G2? A1 . C#2 . E2 . G2! . E2 C#2',
        'C2 - . C3! . B2? C2 . E2 . G2 . A2! . G2 C2', 'B1 - . B2! . A2? B1 . D#2 . F#2 . A2! . F#2 D#2',
        'E1 - . E2! . B1? D2 . E1 . G1 A1 . Bb1! B1 D2', 'A1 - . A2! . E2? G2 . A1 . G2! F#2 . E2 D2 C#2',
        'C2 - . C3! . G2? C2 . F1 - . F2! . C2? F1 F#1', 'B1 - . B2! . A2? B1 . D#2 . . F#2! . D#2 C2 B1',
      ],
      clav: [
        'D4+G4!^ . . . . . . . . . . . . . D4+G4^ D4+G4?', 'C#4+G4!^ . . . . . . . E4^ F#4^ A4!^ . E4^ F#4^ C#5!^ .',
        'B3+E4!^ . . . . . . . . . . . . . B3+E4^ B3+E4?', 'A3+D#4!^ . . . . . . . . . . . . . . .',
        'D4+G4!^ . . . . . . . . . . . . . D4+G4^ D4+G4?', 'C#4+G4!^ . . . . . . . . . . . . . C#4+G4^ C#4+G4?',
        'B3+E4!^ . . . . . . . A3+Eb4^ . . . . . A3+Eb4^ A3+Eb4?', 'A3+D#4!^ . . . . . . . . . . . A3+D#4^ . A3+D#4!^ .',
      ],
      keys: [
        '*Em9:4. *Em9?:8 -:2', '*A13:4. *A13?:8 -:4. r:8', '*Cmaj9! - - . . . *Cmaj9? - - - . . *Cmaj9? - - .', '*B7! - - . . *B7^ . . *B7#9? - - - . . . .',
        '*Em9:4. *Em9?:8 -:2', '*A13! - - - . . *A13? - . . *A13 - - . . .', '*Cmaj9! - - - - - . . *F13 - - - - - . .', '*B7#9! - - - . . *B7^ . *B7b9 - - - . . *B7b9^ .',
      ],
      rain: '. | . | . | . . . . . . . . . . . . F#6? . . D6? | . | . . . . . . . . . . E6? . . B5? . . | . | .',
      kit: {
        kick: 'X... ..x. ..x. .... | x... ..x. .xx. ...o', snare: '.... X..o .o.. X... | .... X..o .o.. X..o | .... X..o .o.. X... | .... X..o .... X.oo | .... X..o .o.. X... | .... X..o .o.. X..o | .... X..o .o.. X... | .... X..o .o.x .xXX',
        hat: 'xoxo xoxo xoxo xo.. | xoxo xoxo xoxo xoxo', ohat: '.... .... .... ..x. | .', crash: ['X...', rep(7, '.')],
      },
      siren: { notes: [motif('E5', 'minor', 'beat'), '.', motif('E5', 'minor', 'beat'), '.'], vel: 80 },
      dash: { hat: 'xxxx xxxx xxxx xxxx', snare: '..o. ..o. ..o. ..oo' },
    } },

    // The hook again with a muted trumpet a third above, looking the other way. At the end the strings switch the signs on.
    A2: { bars: 8, like: 'A', play: {
      tpt: [
        harmony(strut[0], 'E dorian', 2), 'E4{vib}:4. r:8 r:8 B4:16 C#5:16 E5:8. C#5:16', 'r:8 D4:16 G4:16 C5{scoop}:4. A4:8 G4:16 A4:16 r:8', 'F#4:8. A4:16 C5!:8 B4:8 A4:8. F#4:16 D#4:4',
        harmony(strut[4], 'E dorian', 2), 'E4:8 G4:8 B4:8 A4:8. r:16 G4:16 E4:16 C#4:4', 'r:8 F#4:16 B4:16 D5!{scoop}:4. C5:8 Bb4:16 C5:16 r:8', 'A4:8. B4:16 A4:8 F#4:8 F4:4 Eb4:4',
      ],
      clav: { notes: [chop('D4+G4'), shove('C#4+G4'), chop('E4+G4'), rattle('D#4+A4'), chop('D4+G4'), shove('C#4+G4'), chop('E4+G4', 'Eb4+A4'), rattle('D4+A4', 'C4+A4')], oct: 1, vel: 74 },
      keys: [
        '*Em9! - - . . . *Em9? - - - . . *Em9? - - .', '*A13:4. *A13?:8 -:4. r:8', '*C69! - - - . . *C69? - . . *C69 - - . . .', '*B7! - - . . *B7^ . . *B7#9? - - - . . . .',
        '*Em9:4. *Em9?:8 -:2', '*A13! - - . . . *A13? - - - . . *A13? - - .', '*Cmaj9! - - - - - . . *F13 - - - - - . .', '*B7#9! - - - . . *B7^ . *B7b9 - - - . . *B7b9^ .',
      ],
      glow: { notes: 'D5:1 | C#5:1 | C5:2. B4:4 | A4:1 | D5:1 | C#5:1 | B4:2 A4:2 | A4:2 B4:8 D#5:8 F#5:8 A5:8', vol: [0.6, 1.1] },
      kit: {
        kick: 'X... ..x. ..x. ..x. | x... ..x. .xx. ...o', snare: '.... X..o .o.. X..o | .... X..o .o.. X.oo | .... X..o .o.. X..o | .... X..o ..ox X.oo | .... X..o .o.. X..o | .... X..o .o.. X.oo | .... X..o .o.. X..o | .... X..o xoxx XxXX',
        hat: 'xoxo xoxo xoxo xo.. | xoxo xoxo xoxo xoxo', ohat: '.... .... .... ..x. | .', crash: ['X...', rep(7, '.')], tamb: '..x. ..x. ..x. ..x.', tomM: [rep(7, '.'), '.... .... .... .x..'],
      },
    } },

    // There it is: the whole motif, leaned into. The street lights blur and the drums go twice as fast.
    B: { bars: 8, play: {
      sax: bright,
      glow: { notes: 'G5:2 F5:2 | Eb5:2 D5:2 | G5:2 Bb5:2 | C6:2 Bb5:2 | C6:2 Bb5:2 | Ab5:2 G5:2 | Bb5:2 C6:2 | B5:2 r:2', vol: [0.9, 1.2] },
      keys: [push('Ebmaj9', 'Bb/D'), push('F9', 'Bbmaj9'), push('Ebmaj9', 'F9sus4'), push('F#dim7', 'Gm9'), push('Abmaj9', 'Eb/G'), push('Bb9', 'Ebmaj9'), push('Cm9', 'D7#9'), '*Em9!^:4 r:4 r:8 *B7#9^:8 r:8 *B7#9!^:8'],
      clav: [
        answer('Bb4+Eb5', 'Bb4+D5', 'A4+Eb5'), answer('A4+Eb5', 'A4+D5', 'Bb4+Eb5'), answer('Bb4+Eb5', 'Bb4+Eb5', 'A4+Eb5'), '. . . . . . A4+Eb5^ Bb4+D5!^ . . . . . . . .',
        answer('C5+Eb5', 'Bb4+Eb5', 'Ab4+D5'), answer('Ab4+D5', 'G4+D5', 'G4+D5'), '. . . . . . Bb4+Eb5^ A4+F5!^ . . . . . . . .', 'D4+G4!^ . . . . . . . . . A3+D#4^ . . . A3+D#4!^ .',
      ],
      bass: [
        'Eb2 - . Eb3! . D3? Bb2 . D2 - . D3! . C3? Bb2 .', 'C2 - . C3! . A2? F2 . Bb1 - . Bb2! . A2? F2 D2',
        'Eb2 - . Eb3! . D3? Bb2 E2 F2 - . F3! . Eb3? C3 F2', 'F#2 - . C3! . A2? F#2 . G2 - . G3! . F3? D3 G2',
        'Ab1 - . Ab2! . G2? Eb2 . G1 - . G2! . Eb2? Bb1 .', 'F1 - . F2! . D2? Bb1 . Eb2 - . Eb3! . D3? Bb2 D2',
        'C2 - . C3! . Bb2? G2 . D2 - . D3! . C3? A2 F#2', 'E1! - - . E2! . G2! A2 Bb2! A2 G2 E2! . D2 B1! .',
      ],
      kit: { hat: 'x.x. x.x. x.x. x.x.', ohat: '..x. ..x. ..x. ..x.', crash: 'X... | . | x... | . | X... | . | x... | X...', kick: [rep(7, '.'), 'X... .... .... ....'] },
      brk: {
        kick: ['x... .x.. x... .x..', '%', '%', 'x... .x.. x..x .x..', 'x... .x.. x... .x..', '%', '%', 'X... .... .... ....'],
        snare: ['..X. ..Xo ..X. ..Xo', '..X. ..Xo ..X. o.Xo', '..X. ..Xo ..X. ..Xo', '..X. ..Xo ..Xo ooXX', '..X. ..Xo ..X. ..Xo', '..X. ..Xo ..X. o.Xo', '..X. ..Xo ..Xo xxXX', '.... .... ..oo X.XX'],
        ride: [rep(7, 'xoxo xoxo xoxo xoxo'), '.'],
      },
      siren: { notes: ['.', motif('G5', 'minor', 'beat'), '.', '. . . . . . . . D6 F6 G6 - D6 F6 Bb6 -', '.', 'F6 Ab6 Bb6 - F6 Ab6 Bb6 - G6 Bb6 C7 - Bb6 G6 F6 -', '.', '.'], vel: 84 },
      dash: { hat: 'xxxx xxxx xxxx xxxx', tamb: 'x.x. x.x. x.x. x.x.' },
    } },

    // Off the main street. The motif at a walk, on a trumpet, to nobody in particular; the saxophone answers from a window.
    C: { bars: 8, play: {
      tpt: { notes: ['(A#4)B4:4 D5:4 E5{vib}:2', 'B4:4 D5:4 G5{scoop,vib}:2', 'F#5:4 E5:4 D5{vib}:2', 'B4{vib}:2. r:4', rep(4, '.')], vol: 1.2 },
      sax: { notes: [rep(3, '.'), 'r:2 r:8 F#3:8 A3:8 B3:8', 'G3:4 B3:8 D4:8 F#4{scoop,vib}:2', 'E4:4. r:8 r:8 G4:8 E4:8 C#4:8', 'B3:4 D4:4 F#4{vib}:4. E4:8', 'D#4:8 F#4:8 A4:8 C5:8 D#5!{vib}:4 r:4'], vel: 80 },
      keys: '*Cmaj9:1 | *Gmaj7/B:1 | *Am69:1 | *B7sus4:2 *B7b9:2 | *Em9:1 | *C#m7b5:1 | *Cmaj7#11:1 | *B7b9:1',
      rain: { notes: '*Cmaj9:1 | *Gmaj7:1 | *Am69:1 | *B7sus4:2 *B7b9:2 | *Em9:1 | *C#m7b5:1 | *Cmaj7#11:1 | *B7b9:1', vol: [0.8, 1.2] },
      bass: { notes: 'C2:2. G2:8 C2:8 | B1:2. D2:8 B1:8 | A1:2. E2:8 A1:8 | B1:2 F#2:4 B1:4 | E2:2. B1:8 D2:8 | C#2:2. G2:8 C#2:8 | C2:2. G2:8 F#2:8 | B1:4 B1:8 D#2:8 F#2:8 A2:8 B2!:8 D#2:8', vel: 80 },
      glow: { notes: [rep(4, '.'), 'B4:1 | B4:1 | B4:1 | A4:1'], vol: [0.4, 1] },
      kit: {
        kick: 'x... .... ..o. .... | x... .... .... ..o. | x... .... ..o. .... | x... .... .... .... | x... .... ..o. .... | x... .... .... ..o. | x... .... ..x. .... | x... x... x... x...',
        rim: [rep(7, '.... .... x... ....'), '.'], hat: ['..o. ..o. ..o. ..o.', '..o. ..o. ..o. .ooo', '..o. ..o. ..o. ..o.', '..o. ..o. ..o. ooo.', rep(2, 'o.oo o.oo o.oo o.oo'), 'oooo oooo oooo oooo', 'xoxo xoxo xxxx xxxx'],
        snare: [rep(7, '.'), 'o.o. o.o. oxox xXXX'],
      },
      siren: { notes: [rep(7, '.'), 'B5 D#6 F#6 - B5 D#6 A6 - F#6 D#6 C6 - B5 - - -'], vel: 70 },
      dash: { hat: [rep(4, '.'), rep(4, 'xxxx xxxx xxxx xxxx')], vol: [0.2, 0.2, 1] },
    } },

    // Nine volts: four bars of argument between the bass and everybody else.
    S: { bars: 4, play: {
      bass: ['E1 . E2! . E1? G1 . A1 Bb1! . B1 . D2! . E2! .', 'E1 . . . . . . E1 . . G1 . . Bb1 B1 D2', 'E1 . E2! . E1? G1 . A1 Bb1! . B1 . D2! E2! G2! .', 'A2! . G2 . Bb2! . A2 . B2! . . B1! . D#2 F#2 A2!'],
      sax: ['.', 'E4!:8. G4:16 Bb4!{scoop}:8 A4:8 G4:16 E4:16 D4:16 E4:16 r:4', '.', 'A4 . G4 . Bb4! . A4 . B4! - - - - . . .'],
      hits: ['.', '. . . . . . . . . . . . *E7#9!^ . *E7#9^ .', '.', '. . . . . . . . *B7#9! - - *B7#9!^ . . . .'],
      clav: ['. . . . . . . . . . . . . . G4? A4?', 'G4+D5!^ . . G4+D5^ . . G4+D5? . . . . . G4+D5!^ . G4+D5^ .', '. . . . . . . . . . . . . . G4? A4?', 'A4^ . G4^ . Bb4!^ . A4^ . B4!^ . . B4!^ . . . .'],
      keys: '*E7#9!^:4 r:2. | . | *E7#9!^:4 r:2. | r:2 *B7#9:4. r:8',
      brk: { kick: ['X... ..x. .xx. ..x.', 'X..x ..x. .... ....', 'X... ..x. .xx. ..x.', 'x.x. x.x. X..X ....'], snare: ['.... X..o .o.x X..o', '.... X..o xoxo X.X.', '.... X..o .o.x X..o', '.x.x .x.x X..X xXXX'], hat: ['x.xx x.xx x.xx x.xx', '%', '%', '.'], crash: 'X... | . | . | .... .... X...' },
      siren: { notes: [motif('E5', 'minor', 'beat'), '.', motif('E5', 'minor', 'beat'), '.'], vel: 80 },
      dash: { hat: 'xxxx xxxx xxxx xxxx' },
    } },

    // Everybody. The trumpet starts out next to the saxophone and halfway through climbs onto the roof; the brass has every gap.
    B2: { bars: 8, like: 'B', play: {
      tpt: { notes: [
        'F4 - A4 Bb4! - - - . F4 - Bb4 D5! - - - .', 'C5 - Bb4 A4! - - - . F4 - - - - - . .', 'F4 - A4 Bb4! - - - . F4 - Bb4 D5! - - - .', 'C5 - Bb4 A4! - - C5 - F5!{vib} - - - - Eb5 D5 F5',
        'G5 - Bb5 C6! - - - . G5 - Bb5 C6! - - - .', 'D6!! - C6 Bb5! - - - . G5 - - - - - . .', 'G5 - A5 Bb5!{vib} - - - - A5 - G5 F#5 - D5 A4 -', 'B4!{fall} - - - - . . . . . . . . . . .',
      ], vol: 1.1 },
      hits: [
        answer('D4+G4+Bb4', 'D4+F4+Bb4', 'Eb4+G4+A4'), answer('Eb4+A4+C5', 'D4+F4+A4', 'D4+G4+Bb4'), answer('D4+G4+Bb4', 'Eb4+G4+Bb4', 'Eb4+F#4+A4'), '. . . . . . Eb4+F#4+A4^ D4+F4+Bb4!^ . . . . . . . .',
        answer('Eb4+G4+C5', 'Eb4+G4+Bb4', 'D4+F4+Ab4'), answer('D4+F4+Ab4', 'D4+G4+Bb4', 'D4+G4+Bb4'), '. . . . . . Eb4+G4+Bb4^ F4+F#4+C5!^ . . . . . . . .', 'D4+G4+B4!^ . . . . . . . . . A3+D#4+F#4^ . . . A3+D#4+F#4!^ .',
      ],
      glow: { notes: 'D6:1 | D6:1 | D6:1 | C6:2 D6:2 | C6:2 Bb5:2 | Ab5:2 Bb5:2 | Bb5:2 C6:2 | B5:2 r:2', vol: [0.7, 1] },
    } },
  },
  intro: 'I',
  form: 'A A2 B C S B2',
});
