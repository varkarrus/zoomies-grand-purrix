// Mind the Cat: big beat for a busker's trumpet, somebody on upturned buckets, and the 8:14 to Purrs Cross.
//
// Idea: the hook says its own name. "MIND ... the CAT!" is E, D, A, as the voice on the platform says it, and like everybody on a platform the
// band minds the gap: there is a real one, a beat of nothing, at the end of every other phrase. The wheels go da-dum, da-dum (the first of
// each pair light, the second heavy, the last one on the backbeat), and the doors have their three notes down, G E C, which some passengers
// will know by heart. They are a machine and do not care what key anybody is in, or what beat: whenever they ring, the Zoomies motif gets on.
import { rep, song } from '../sequencer.ts';

/** Three over two: nobody on the platform is in step with the doors. */
export const CHIME = 'r:2 G5!:4t E5!:4t C5!:4t';

export const hook = [
  'E5!{scoop}:4. D5:8 A4!:4 r:4', 'r:8 A4:16 C5:16 D5:8 C5:16 D5:16 r:8 C5:8 A4:4',
  'E5!{scoop}:4. D5:8 G5!:4 r:8 E5:8', 'r:8 G5:16 F5:16 Eb5:8 C5:8 B4:8. D5:16 r:4',
  'E5!{scoop}:4. D5:8 A4!:4 r:4', 'r:8 A4:16 C5:16 E5:8 D5:16 C5:16 r:8 D5:8 F#5:4',
  'G5!:8. E5:16 r:8 C5:8 A5!{scoop}:4. G5:8', 'r:8 G5:16 E5:16 D5:8 B4:8 G#4!:4 r:4',
];
export const chorus = [
  'A4:8 C5:8 D5!:4 A4:8 C5:8 F5!:4', 'E5:8 D5:8 C5!:4 A4{vib}:4. r:8', 'A4:8 C5:8 D5!:4 A4:8 C5:8 F5!:4', 'E5:8 D5:8 C5!:4 A4:4 C5:4',
  'D5:8 F5:8 G5!:4 D5:8 F5:8 Bb5!!:4', 'A5:8 G5:8 F5!:4 D5{vib}:4. r:8', 'D5:8 F5:8 A5!:4 G#5:8 F5:8 E5!:4', 'A4!:8 r:8 r:2.',
];
const rumble = [
  'A1! - . A1 . . G1 . A1 . C2 . . A1 . E1', 'D2! - . D2 . . C2 . D2 . A1 . . F#1 . G#1',
  'A1! - . A1 . . G1 . A1 . C2 . . D2 . E2', 'F1! - . F1 . . A1 . E1! - . E1 . . G#1 B1',
  'A1! - . A1 . . G1 . A1 . C2 . . A1 . B1', 'C2! - . C2 . . Bb1 . D2! - . D2 . . E2 F#2',
  'A1! - . G1 . . E1 . F1! - . F1 . . A1 C2', 'E1! - . E1 . . G1 . G#1 . B1 . . . . .',
];
const daDum = { tomM: 'x..x .... x..x ....', tomL: '.X.. X... .X.. X...', rim: '.x.. x... .x.. x...' };
/** Three bars of rail and then a set of points. */
const points = { tomM: [rep(3, daDum.tomM), 'x..x ..x. .x.. x.x.'], tomL: [rep(3, daDum.tomL), '.X.. X..X ..X. .X..'], rim: [rep(3, daDum.rim), '.x.. x..x ..x. .x..'] };
const hats = 'xoxo xoxo xoxo xoxo';
/** Sunday service on platform two: the organ holds one bar and pushes the next. */
const hold = (c: string): string => `*${c}:2 *${c}:4. *${c}?^:8`, lift = (c: string): string => `*${c}:4. *${c}:8 -:4. *${c}?^:8`;

export default song({
  id: 'subway', title: 'Cat on the Line',
  bpm: 138, swing: 0.54, swingOn: 16, key: 'A minor', space: 'club', reverb: 0.9, echo: { beats: 0.75, feedback: 0.4, tone: 2400 },
  tracks: {
    wheels: { kit: 'hands', vol: 0.62, rev: 0.25, fx: { low: -9, mid: 6 } },
    brk: { kit: 'breaks', vol: 0.85, fx: { low: -2, high: 3 } },
    buckets: { kit: 'toy', vol: 0.58, pan: 0.15, fx: { low: -3, high: 2 } },
    rumble: { inst: 'reeseBass', vol: 1.15, fx: { low: -3, drive: 0.25 } },
    organ: { inst: 'organ', vol: 0.95, pan: -0.34, voicing: 'rootless', range: 'F3 F4' },
    choir: { inst: 'gospelOrgan', vol: 0.65, pan: -0.2, voicing: 'close', range: 'F3 A4' },
    horns: { inst: 'brass', vol: 0.95, pan: 0.3 },
    doors: { inst: 'vibraphone', vol: 0.8, rev: 0.45, pan: 0.2 },
    train: { inst: 'tremoloStrings', vol: 0.45, rev: 0.4 },
    air: { inst: 'downer', vol: 0.5, rev: 0.3 },
    wind: { inst: 'riser', vol: 0.45 },
    busker: { inst: 'trumpet', vol: 1.6, stem: 'lead', pan: -0.05, rev: 0.28, echo: 0.1 },
    bone: { inst: 'trombone', vol: 1.25, stem: 'lead', pan: 0.25, rev: 0.25 },
    // rush hour
    whistle: { inst: 'tinWhistle', vol: 0.85, stem: 'final', pan: 0.3 },
    crowd: { kit: 'hands', vol: 0.8, stem: 'final' },
  },
  sections: {
    // Mind the doors. The wheels start to turn: each bar is faster than the one before.
    I: { bars: 1, bpm: 84, play: { doors: 'G5:4t E5:4t C5:4t+2', wheels: { tomM: '.... .... x... ....', tomL: '.... .... .x.. ....' }, air: 'r:2. C7?:4', rumble: 'A1?:1' } },
    J: { bars: 1, bpm: 100, play: { wheels: { tomM: 'x... .... x... ....', tomL: '.X.. .... .X.. ....' }, rumble: 'A1:1', train: { notes: 'A2+E3:1', vol: [0.3, 0.6] } } },
    K: { bars: 1, bpm: 118, play: { wheels: { tomM: 'x..x .... x..x ....', tomL: '.X.. X... .X.. X...', hat: '..o. ..o. ..o. ..o.' }, rumble: 'A1:2 G1:4 A1:4', train: { notes: 'A2+E3+C4:1', vol: [0.6, 1] } } },
    L: { bars: 1, play: { wheels: { ...daDum, hat: 'o.o. o.o. o.o. oooo' }, brk: { snare: '.... x..o .oxx xXXX', kick: 'x... ..x. x... ....' }, rumble: 'A1 - . A1 . . G1 . G#1 - . G#1 . . G1 G#1', train: { notes: 'A2+E3+F#4:2 G#2+D4+E4:2', vol: [1, 1.4] }, wind: 'E7:1' } },

    A: { bars: 8, play: {
      busker: hook,
      rumble,
      organ: [
        '. . . . G3+C4+E4! . . G3+C4+E4 . . A3+D4+F#4! . . . . .', '. . . . F#3+C4+E4! . . F#3+C4+E4 . . A3+C4+F#4! . . . . .',
        '. . . . G3+C4+E4! . . A3+D4+F#4 . . G3+C4+E4! . . . G3+C4+E4? .', '. . A3+Eb4+G4! . . A3+Eb4+G4 . . G#3+D4+G4! . . G#3+D4+G4 . . . .',
        '. . . . G3+C4+E4! . . G3+C4+E4 . . A3+D4+F#4! . . . . .', '. . G3+Bb3+E4! . . G3+Bb3+E4 . . F#3+C4+E4! . . F#3+C4+E4 . . . .',
        '. . G3+C4+E4! . . G3+C4+E4 . . A3+Eb4+G4! . . A3+Eb4+G4 . . . .', '. . G#3+D4+G4! . . G#3+D4+G4 . G#3+D4+G4! . . . . . . . .',
      ],
      wheels: { tomM: [points.tomM, rep(3, daDum.tomM), 'x..x .... x... ....'].flat(), tomL: [points.tomL, rep(3, daDum.tomL), '.X.. X... .X.. ....'].flat(), rim: [points.rim, rep(3, daDum.rim), '.x.. x... .x.. ....'].flat() },
      brk: {
        kick: ['X... ..x. .xx. ....', 'x..x ..x. ..x. ....', 'X... ..x. .xx. ....', 'x..x ..x. X..x ....', 'X... ..x. .xx. ....', 'x..x ..x. ..x. ....', 'X... ..x. X.x. ..x.', 'X..x ..x. X... ....'],
        snare: ['.... X..o .o.. X..o', '.... X..o .o.. X.o.', '.... X..o .o.. X..o', '.... X..o .o.. X.xx', '.... X..o .o.. X..o', '.... X..o .o.. X.o.', '.... X..o .o.. X..o', '.... X..o ..X. ....'],
        hat: [rep(7, hats), 'xoxo xoxo x... ....'], crash: ['X...', rep(7, '.')],
      },
      whistle: [rep(7, '.'), '. . . . . . . . . . . . E6!{trill} - - -'],
      crowd: { hat: [rep(7, 'xoxx xoxx xoxx xoxx'), 'xoxx xoxx x... ....'], congaH: [rep(7, '..x. .x.. ..x. .xx.'), '..x. .x.. .... ....'], congaL: '.... ..x. .... ....' }, // the gap belongs to the whistle
    } },

    // The second verse: a trombone on the opposite platform answers every line, and the buckets come out.
    A2: { bars: 8, like: 'A', play: {
      busker: [...hook.slice(0, 7), 'r:8 G5:16 E5:16 D5:8 B4:8 A4!:8 r:8 r:4'],
      bone: [
        'r:2. A3:8 C4:8', 'D4{scoop}:4. r:8 r:2', 'r:2. A3:8 C4:8', 'Eb4{scoop}:4 C4:8 A3:8 G#3{fall}:4 r:4',
        'r:2 r:8 A3:16 C4:16 D4:8 E4:8', 'G4{scoop}:4. r:8 F#4:4 D4:4', 'E4:4 C4:4 A3:8 >C4:8 Eb4:4', 'D4:8 >E4:4 r:8 E3!{fall}:4 r:4',
      ],
      buckets: {
        tomH: ['x..o ..x. o.x. ..o.', '..x. o..x ..o. x.xo'], tomM: ['..x. .o.. x..o .x..', 'x..o .x.. o.x. .o..'], tomL: ['X... x... ..x. x...', '.x.. ..x. x... ..x.'], cow: [rep(3, '.'), '.... ..x. .... ....'],
        snare: [rep(7, '.... x... .... x...'), '.... x... x... ....'],
      },
      // the doors: stand clear
      doors: [rep(7, '.'), CHIME],
      train: { notes: [rep(6, '.'), 'A3+C4+E4:2 A3+C4+Eb4:2', 'G#3+D4+E4:2 r:2'], vol: [1, 1, 0.2, 1.6] },
    } },

    // Everybody on. The motif, and it has found a seat.
    B: { bars: 8, play: {
      busker: chorus,
      choir: [hold('Dm9'), lift('C6'), hold('Fmaj7'), lift('Bbmaj7'), hold('Gm9'), lift('Dm7'), '*Bm7b5:2 *E7b9:4. *E7b9?^:8', '*Am7!^:8 r:8 r:2.'],
      horns: [
        '. . . . . . C4+F4^ C4+F4!^ . . . . . . C4+E4^ C4+E4!^', '. . . . . . . . . . . . E4+G4^ . G4+C5!^ .', '. . . . . . C4+E4^ C4+E4!^ . . . . . . D4+F4^ D4+F4!^', '. . . . . . . . . . . . . . . .',
        '. . . . . . D4+F4^ D4+F4!^ . . . . . . F4+A4^ F4+A4!^', '. . . . . . . . . . . . F4+A4^ . A4+C5!^ .', '. . . . . . A4+D5^ G#4+D5!^ . . . . . . . .', 'A4+C5+E5!^ . . . . . . . . . . . . . . .',
      ],
      rumble: [
        'D2! - . D2 . . A1 . D2 . C2 . . D2 . Eb2', 'E2! - - . E2 . G2 . . E2 C2 . G1 . C2 E2', 'F2! - . F2 . . C2 . F2 . E2 . . C2 . A1', 'Bb1! - - . Bb1 . D2 . . F2 D2 . Bb1 . A1 Ab1',
        'G1! - . G1 . . D2 . G1 . F2 . . G1 . G#1', 'A1! - - . A1 . D2 . . F2 D2 . A1 . A1 Bb1', 'B1! - . B1 . . D2 . E1! - . E1 . . G#1 B1', 'A1! - . . A2 . G2 . E2 . D2 . C2 . B1 .',
      ],
      wheels: { ...points, hat: '..x. ..x. ..x. ..x.' },
      brk: {
        kick: ['X..x ..x. .xx. ..x.', 'x..x ..x. ..x. ..x.', 'X..x ..x. .xx. ..x.', 'x..x ..x. X..x ....', 'X..x ..x. .xx. ..x.', 'x..x ..x. ..x. ..x.', 'X... X..x X... X..x', 'X... .... ..x. x...'],
        snare: ['.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X..o', '.... X..o .oX. xoXx', '.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X.xx', '.... ..xo xoxo XxXX'],
        ride: [rep(7, 'x.x. x.x. x.x. x.x.'), '.'], crash: ['X...', '.', '.', '.', 'X...', '.', '.', 'X...'],
      },
      buckets: { cow: [rep(7, 'x... x... x... x...'), '.'], tomH: ['..x. .x.. ..x. .x.x', '..x. .x.. .xx. x.x.'], tomM: ['.x.. ..x. .x.. ..x.', '.x.. ..x. x..x .x..'] },
      whistle: ['A5 C6 D6 - A5 C6 F6 - E6 D6 C6 - A5 - - -', '.', '. . . . . . . . . . . . E6{trill} - - -', '.', 'D6 F6 G6 - D6 F6 Bb6 - A6 G6 F6 - D6 - - -', '.', '. . . . . . . . . . . . E6{trill} - - -', '.'],
      crowd: { hat: 'xoxx xoxx xoxx xoxx', tamb: '.... x... .... x...', congaH: '..x. .x.. ..x. .xx.' },
    } },

    // Into the tunnel. Every lamp that goes by is a minor third higher than the last, and somewhere ahead the trumpet is still playing.
    C: { bars: 8, play: {
      busker: { notes: ['E4:4 G4:4 A4{vib}:2', 'r:1', 'G4:4 Bb4:4 C5{vib}:2', 'r:1', 'Bb4:4 Db5:4 Eb5{vib}:2', 'r:1', 'C5:8 E5:8 F#5:4 C5:8 E5:8 A5!:4', 'G#5:8 F5:8 E5:8 D5:8 B4:8 G#4:8 r:4'], vol: [0.55, 0.7, 1] },
      train: { notes: ['E3+B3+C4:1_', '-:1', 'G3+D4+Eb4:1_', '-:1', 'Bb3+F4+Gb4:1_', '-:1', 'C4+E4+A4:1', 'D4+F4+G#4:2. r:4'], vol: [0.5, 1.3], pan: [-0.8, 0.8] },
      rumble: ['A1! - - - - - A1? A1 . . . . A1? . G1 .', 'A1! - - - - - A1? A1 . . . . B1? . Bb1 .', 'C2! - - - - - C2? C2 . . . . C2? . Bb1 .', 'C2! - - - - - C2? C2 . . . . D2? . Db2 .', 'Eb2! - - - - - Eb2? Eb2 . . . . Eb2? . Db2 .', 'Eb2! - - - - - Eb2? Eb2 . . . . F2? . E2 .', 'F#1! - . F#1 . . F#1 . F#1 . A1 . . C2 . D2', 'E1! . E1 . E1 . E1 . E1 E1 E1 E1 . . . .'],
      wheels: { tomM: [points.tomM, rep(3, daDum.tomM), 'x..x x..x xxxx ....'].flat(), tomL: [points.tomL, rep(3, daDum.tomL), '.X.. X.X. X.X. ....'].flat(), rim: [points.rim, rep(3, daDum.rim), '.x.. x.x. x.x. ....'].flat(), hat: [rep(4, '..o. ..o. ..o. ..o.'), rep(3, 'o.oo o.oo o.oo o.oo'), '.'] },
      brk: {
        kick: ['X... .... ..x. ....', 'x... .... ..x. ..x.', 'X... .... ..x. ....', 'x... ..x. ..x. ..x.', 'X... ..x. ..x. ....', 'x..x ..x. ..x. ..x.', 'X... x... x... x...', 'x.x. x.x. xxxx ....'],
        snare: [rep(4, '.'), '.... x..o .... x...', '.... x..o .o.. x..o', 'x.x. x.x. x.x. x.x.', 'xxxx xxxx XXXX ....'], hat: [rep(2, 'o.o. o.o. o.o. o.o.'), rep(4, 'xoxo xoxo xoxo xoxo'), rep(2, '.')],
        cut: [350, 500, 700, 1100, 9000],
      },
      air: { notes: ['.', 'C7:1', '.', 'C7:1', '.', 'C7:1', '.', '.'], pan: [-0.8, 0.8] },
      wind: [rep(6, '.'), 'A7:1', '-:2. r:4'],
      whistle: [rep(6, '.'), 'E6{trill}:1', 'B6!:2. r:4'],
      crowd: { hat: [rep(4, '..o. ..o. ..o. ..o.'), rep(3, 'xoxx xoxx xoxx xoxx'), 'xoxx xoxx xoxx ....'], vol: [0.3, 1] },
    } },

    // Out into the light: an argument between two platforms, refereed by a bucket.
    D: { bars: 8, play: {
      busker: ['E5!{scoop}:4. D5:8 A4!:4 r:4', '.', '.', '.', 'E5!:8. D5:16 A4:8 r:8 r:2', 'G5!:8. E5:16 C5:8 r:8 r:2', 'E5:8 G5:8 A5!:4 C#5:8 E5:8 G5!:4', '.'],
      bone: ['.', '.', 'E4!{scoop}:4. D4:8 A3!:4 r:4', '.', 'r:2 E4!:8. D4:16 A3:8 r:8', 'r:2 G4!:8. E4:16 C4:8 r:8', 'E3:8 G3:8 A3!:4 C#4:8 E4:8 G4!:4', '.'],
      organ: ['*Am7!^:4 r:2.', '.', '*Am7!^:4 r:2.', '.', '. . *Am7!^ . . *Am7^ . . . . *D9!^ . . *D9^ . .', '. . *C9!^ . . *C9^ . . . . *F9!^ . . *F9^ . .', '*A7^:8 *A7?^:8 *A7^:8 *A7?^:8 *A7^:8 *A7?^:8 *A7!^:8 *A7#5!^:8', '.'],
      rumble: [
        'A1! - . A1 . . G1 . A1 . C2 . . A1 . E1', 'A1! . . . . . . . . . . . . . . .', 'A1! - . A1 . . G1 . A1 . C2 . . A1 . E1', 'A1! . . . . . . . . . . . . . G1 G#1',
        'A1! - . A1 . . G1 . D2! - . D2 . . C2 D2', 'C2! - . C2 . . Bb1 . F1! - . F1 . . G1 G#1', 'A1 A1? A1 A1? A1 A1? A1 A1? A1 A1? A1 A1? A1 A1? A1 A1?', '.',
      ],
      buckets: {
        tomH: ['..x. .x.. ..x. .x..', 'x.x. ..x. x.x. .x..', '..x. .x.. ..x. .x..', 'xx.x x... x.xx .x..', '..x. .x.. ..x. .x..', '..x. .x.. ..x. .x..', 'x.x. x.x. x.x. x.x.', '.'],
        tomM: ['.x.. ..x. .x.. ..x.', '.x.x x... .x.x x.x.', '.x.. ..x. .x.. ..x.', '..x. .xx. .x.. x.x.', '.x.. ..x. .x.. ..x.', '.x.. ..x. .x.. ..x.', '.x.x .x.x .x.x .x.x', '.'],
        tomL: ['X... x... .... x...', '.... .x.x .... ...X', 'X... x... .... x...', '.... ...X .... x..X', 'X... x... .... x...', 'X... x... .... x...', 'X... X... X... X...', '.'],
        cow: ['x... x... x... x...', '.... .... .... x.x.', 'x... x... x... x...', '.x.. ..x. .... ....', 'x... x... x... x...', 'x... x... x... x...', '.', '.'], snare: ['.... X... .... X...', '.... X... .... X...', '.... X... .... X...', '.... X... .... X.x.', '.... X... .... X...', '.... X... .... X...', 'x.x. x.x. xxxx XXXX', '.'],
      },
      wheels: { hat: [rep(7, '..x. ..x. ..x. ..x.'), '.'], clap: [rep(6, '.... x... .... x...'), rep(2, '.')], tomM: [rep(4, '.'), daDum.tomM, daDum.tomM, daDum.tomM, '.'], tomL: [rep(4, '.'), daDum.tomL, daDum.tomL, daDum.tomL, '.'], rim: [rep(4, '.'), daDum.rim, daDum.rim, daDum.rim, '.'] },
      brk: { kick: ['X... ..x. .xx. ....', 'X...', 'X... ..x. .xx. ....', 'X...', 'X... ..x. .xx. ....', 'x..x ..x. ..x. ....', 'x... x... x... x...', '.'], snare: [rep(4, '.'), '.... X..o .o.. X..o', '.... X..o .o.. X.oo', 'x.x. x.x. xxxx XXXX', '.'], hat: [rep(4, '.'), hats, hats, hats, '.'] },
      wind: [rep(6, '.'), 'A7:1', '.'],
      doors: [rep(7, '.'), 'G5!:4 E5!:4 C5!:2'], air: [rep(7, '.'), 'r:2 C7:2'],
      whistle: ['.', '. . . . . . . . . . . . E6!{trill} - - -', '.', '. . . . . . . . . . . . E6!{trill} - - -', '.', '.', 'A5 C#6 E6 G6 A5 C#6 E6 G6 A5 C#6 E6 G6 A6 - - -', '.'],
      crowd: { hat: [rep(7, 'xoxx xoxx xoxx xoxx'), '.'], congaH: [rep(7, '..x. .x.. ..x. .xx.'), '.'] },
    } },

    // Rush hour: the motif on top, and underneath it the trombone, minding the cat.
    B2: { bars: 8, like: 'B', play: {
      bone: ['.', 'r:2 E4!{scoop}:4 D4:8 A3:8', '.', 'r:2 F4!{scoop}:4 D4:8 A3:8', '.', 'r:2 A4!{scoop}:4 G4:8 D4:8', 'F4:4 D4:4 B3:4 G#3:4', 'A3!{fall}:4 r:2.'],
      choir: [lift('Dm7'), hold('C6'), lift('Fmaj7'), hold('Bbmaj7'), lift('Gm7'), hold('Dm7'), '*Bm7b5:4. *Bm7b5:8 *E7b9:4. *E7b9?^:8', '*Am7!^:8 r:8 r:2.'],
      train: { notes: ['F4+A4+C5:1', 'E4+G4+C5:1', 'A4+C5:1', 'D4+A4+D5:1', 'F4+Bb4+D5:1', 'F4+A4+D5:1', 'F4+A4+D5:2 G#4+B4+D5:2', 'C4+E4+A4:4 r:2.'], vol: [0.7, 1.2] },
      busker: [...chorus.slice(0, 7), 'A5!{fall}:4 r:2.'],
      doors: [rep(7, '.'), CHIME],
    } },
  },
  intro: 'I J K L',
  form: 'A A2 B C D B2',
});
