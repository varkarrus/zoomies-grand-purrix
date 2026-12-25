// Quiet, Please!: a fugue in socks. The subject is a cat: it tiptoes (that is the Zoomies motif, D F G, D F Bb, A G F# D), freezes, and
// bolts up a shelf. A celesta answers it at the fifth, a harpsichord joins in, underneath a drum-and-bass beat tries very hard to whisper,
// something falls off a table, and by the third entry nobody can hold it any longer. Then the Librarian says SHHH, and they start again
// with their ears flat: in the major, the entries one bar apart, then half a bar, then on top of each other.
import { rep, shift, song } from '../sequencer.ts';

const subject = ['D4^ F4^ G4 . D4^ F4^ Bb4 .', 'A4^ G4^ F#4 . D4 . . .', '. D4^ Eb4^ F#4^ G4^ A4^ Bb4^ C5^', 'D5! . Bb4 . G4 . . .'];
const sunny = ['F4^ G4^ Bb4 . F4^ G4^ D5 .', 'C5^ Bb4^ G4 . F4 . . .', '. F4^ G4^ A4^ Bb4^ C5^ D5^ Eb5^', 'F5! . D5 . Bb4 . . .']; // the same animal on a window sill
const counter = ['F4 . . E4 D4 . . Bb3', 'A3 . . . . E4^ F4^ G4^', 'G4 . E4 . D4 . C#4 .']; // moves while the subject holds its breath
/** The outbreak: the motif falls down the shelves in thirds, G minor, E flat, C minor, and rockets back up. */
const riot = [
  'D5^ F5^ G5! - D5^ F5^ Bb5! -', 'A5^ G5^ F5! - C5 - - .', 'Bb4^ D5^ Eb5! - Bb4^ D5^ G5! -', 'F#5^ Eb5^ D5! - A4 - C5 .',
  'G4^ Bb4^ C5! - G4^ Bb4^ Eb5! -', 'D5^ C5^ Bb4! - F4 - Bb4 .', 'C5^ Eb5^ G5! - A5^ C6^ Eb6! -',
];
/** Three notes against four beats: the bows never land where the drums do. */
const saw = (hi: string, mid: string, lo: string): string => `${hi}! ${mid} ${lo} ${hi}! ${mid} ${lo} ${hi}! ${mid}`;
const frantic = (hi: string, mid: string, lo: string): string => saw(hi, mid, lo).split(' ').flatMap((n) => [n, `${n.replace('!', '')}?`]).join(' ');
const grip = (bow: typeof saw): string[] => [bow('G4', 'D4', 'Bb3'), bow('F4', 'C4', 'A3'), bow('G4', 'Eb4', 'Bb3'), bow('F#4', 'C4', 'A3'), bow('Eb4', 'C4', 'G3'), bow('F4', 'D4', 'Bb3'), bow('G4', 'Eb4', 'C4')];
const growl = ['G1 - - - . G1 Bb1 .', 'A1 - - - . A1 C2 .', 'Eb2 - - - . Eb2 D2 .', 'D2 - - . C2 . A1 .', 'C2 - - - . C2 Eb2 .', 'D2 - - - . D2 Bb1 .', 'A1 - - . C2 - Eb2 -'];
const tick = 'x... .... .... ....', tock = '.... .... x... ....';

export default song({
  id: 'library', title: 'The Well-Tempered Caterwaul',
  bpm: 172, key: 'G minor', space: 'hall', reverb: 0.85, echo: { beats: 1.5, feedback: 0.3, tone: 3000 },
  tracks: {
    // on tiptoe
    clock: { kit: 'brush', vol: 1.5, stem: 'music', rev: 0.3 },
    kit: { kit: 'brush', vol: 1.15 },
    books: { kit: 'toy', vol: 0.75, rev: 0.3 },
    hush: { inst: 'downer', vol: 1.05, stem: 'music', rev: 0.35 },
    toes: { inst: 'pizzicato', vol: 0.85, pan: -0.22 },
    bass: { inst: 'uprightBass', vol: 0.8 },
    cont: { inst: 'harpsichord', vol: 0.26, pan: 0.4, voicing: 'close', range: 'G3 A4', rev: 0.25 },
    // carried away
    brk: { kit: 'breaks', vol: 1.05 },
    growl: { inst: 'reeseBass', vol: 1.25 },
    saws: { inst: 'spiccato', vol: 0.62, pan: 0.35 },
    choir: { inst: 'choir', vol: 0.3, voicing: 'close', range: 'C4 D5', rev: 0.4 },
    up: { inst: 'riser', vol: 0.4 },
    // voices
    cel: { inst: 'celesta', vol: 0.95, stem: 'lead', pan: 0.26, rev: 0.32, echo: 0.1 },
    harps: { inst: 'harpsichord', vol: 1.1, stem: 'lead', pan: -0.25, rev: 0.2 },
    tutti: { inst: 'strings', vol: 1.4, stem: 'lead', pan: 0.1, rev: 0.2 },
    // last lap: the clock strikes, and somebody runs along the top shelf
    bell: { inst: 'tubularBells', vol: 0.6, stem: 'final', pan: -0.3 },
    mice: { inst: 'xylophone', vol: 0.7, stem: 'final', pan: 0.35 },
    dash: { kit: 'breaks', vol: 0.5, stem: 'final' },
  },
  sections: {
    // Tick. Tock. Tiptoe, tiptoe ... oh no.
    I: { bars: 4, play: {
      clock: { woodH: [tick, tick, '.', tick], woodL: [tock, tock, '.', tock] },
      toes: { notes: 'D3^@44:4 Eb3^@50:4 E3^@56:4 F3^@62:4 | F#3^@82:4 G3^@88:4 G#3^@95:4 A3^@104:8 r:8 | . | .', vol: 1.45 }, // on tiptoe, and a little less so every step
      books: { kick: ['.', '.', 'X... .... .... .o..', '.'], tomL: ['.', '.', 'X... ..o. .... ....', '.'] },
      hush: '. | . | r:2 C8:2_ | C8?:1',
    } },

    // First entry: plucked strings. Second entry: celesta, a fifth higher, while the strings walk around it.
    E: { bars: 8, play: {
      toes: { notes: [...subject, ...counter, 'D4 . . A3 F#3 . D3 .'], vol: [1.3, 1.3, 1.3, 1.3, 1.1] },
      cel: [rep(4, '.'), shift(subject, 19)],
      bass: 'G2 . . . . . D2 . | D2 . . . . . F#2 . | A2 . . . D2 . . . | G2 . . D2 G1 . . . | D2 . . . . . A1 . | A1 . . . . . C#2 . | E2 . . . A1 . . . | D2 . . A1 D2 . F#2 .',
      cont: [rep(4, '.'), '. . *Dm^? . . . *Dm^? . | . . *A7^? . . . *A7^? . | . . *Em7b5^? . . . *A7^? . | . . *Dm^? . . . *D7^? .'],
      clock: { woodH: tick, woodL: [rep(3, tock), '.'] },
      kit: {
        hat: 'x.o. x.o. x.o. x.o.', kick: 'o... .... ..o. ....', rim: ['.... .... o... ....', '.... .... o... ..o.', '.... .... o... ....', '.', '.... .... o... ....', '.... .... o... ..o.', '.... .... o... ....', '.... .... o..o ..o.'],
        swish: [rep(4, '.'), rep(4, 'x... .... x... ....')], snare: [rep(6, '.'), '..o. .o.. .... .o..', '..o. .o.. ..o. .oo.'],
      },
      books: { kick: ['.', '.', '.', '.... .... .... X...', rep(4, '.')], tomL: ['.', '.', '.', '.... .... .... X...', rep(4, '.')] },
      hush: [rep(4, '.'), 'C8?:2 r:2', rep(3, '.')],
      bell: 'G4:1 | . | . | . | D5:1 | . | . | .',
      dash: { hat: '..x. ..x. ..x. ..xx', snare: '.... .... .... ..o.' },
    } },

    // Third entry: harpsichord. Then two cats pass each other on a spiral staircase, one going up, one going down, and the beat forgets itself.
    F: { bars: 8, play: {
      harps: [shift(subject, 12), 'G5^ Eb5^ C5 . A5^ F5^ Eb5 .', 'F5^ D5^ Bb4 . G5^ Eb5^ D5 .', 'Eb5^ C5^ A4 . F#5^ D5^ C5 .', 'Bb4^ C5^ D5^ Eb5^ F#5^ G5^ A5^ C6^'],
      toes: [shift(counter, 5), 'G4 . . D4 Bb3 . G3 .', 'C4^ Eb4^ G4 . A3^ C4^ F4 .', 'Bb3^ D4^ F4 . G3^ Bb3^ Eb4 .', 'A3^ C4^ Eb4 . F#3^ A3^ D4 .', 'G3^ Bb3^ D4^ G4^ A3^ C4^ D4^ F#4^'],
      cel: ['. . . G6? . . . D6?', '. . . A6? . F#6^ G6^ A6^', 'Eb6 . . . D6 . . .', '. . . . . Bb5^ C6^ D6^', '. . . Eb6 . . . Eb6', '. . . D6 . . . D6', '. . . C6 . . . C6', 'D6{trill}:1'],
      bass: 'G2 Bb2 D3 Bb2 | F#2 A2 D3 C3 | A2 C3 D3 F#2 | G2 D3 G2 Bb2 | C3 G2 F2 A2 | Bb2 F2 Eb2 G2 | A2 Eb2 D2 F#2 | G2:8 r:8 Bb2:4 D3:8 r:8 D2:4',
      cont: '. *Gm^? . *Gm^? | . *D7^? . *D7^? | . *Am7b5^? . *D7^? | . *Gm^? . *Gm^? | . *Cm7^ . *F7^ | . *Bbmaj7^ . *Ebmaj7^ | . *Am7b5^ . *D7^ | *Gm^ *Gm^ *D7^ *D7^',
      clock: { woodH: [rep(4, tick), rep(4, '.')], woodL: [rep(3, tock), rep(5, '.')] },
      kit: {
        hat: ['x.ox x.o. x.ox x.o.', 'x.ox x.ox x.ox x.oo'], kick: ['x... .... ..x. ....', 'x... ..o. ..x. ....'], rim: ['.... .... x... ....', '.... .... x... ..o.', '.... .... x... ....', '.', '.... x... .... x...', '.... x..o .... x...', '.... x... .... x..o', '.'],
        snare: ['..o. .o.. .... .o..', '..o. .oo. .... .o..', '..o. .o.. .... .o..', '.', '.... .o.. .o.. ..o.', '.... .o.. .o.. ..o.', '.... .o.. .o.o ..oo', 'oooo oxoo xoxo xxxx'],
      },
      books: { kick: ['.', '.', '.', '.... .... .... X.X.', rep(4, '.')], tomL: ['.', '.', '.', '.... .... .... X...', rep(4, '.')], tomM: ['.', '.', '.', '.... .... .... ..X.', rep(4, '.')] },
      hush: [rep(4, '.'), 'C8?:2 r:2', rep(3, '.')],
      up: [rep(6, '.'), 'D7:1', '-:1'],
      bell: 'G4:1 | . | . | . | . | Bb4:1 | . | D5:1',
      mice: ['. . . D6 . . . D6', '. . . D6 . . . D6', '. . . C6 . . . C6', 'D6 Bb5 G5 Bb5 D6 Bb5 G5 Bb5', 'C6 Eb6 G5 C6 F5 A5 C6 Eb6', 'D6 F5 Bb5 D6 G5 Bb5 Eb6 G5', 'C6 Eb6 A5 C6 D6 F#5 A5 C6', '.'],
      dash: { hat: '..x. ..x. ..x. ..xx', snare: ['.... .... .... ..o.', '.... ..o. .... ..o.'] },
    } },

    // They cannot hold it any longer.
    X: { bars: 8, play: {
      tutti: [...riot, 'D6! C6 A5 F#5 D5! . . .'],
      harps: [...riot, 'D6! C6 A5 F#5 D5! . . .'],
      saws: [...grip(saw), 'F#4! C4 A3 F#4 D4! . . .'],
      growl: [...growl, 'D2 - C2 A1 D2! . . .'],
      brk: {
        kick: ['X... .... ..x. ....', 'x... ..x. ..x. ....', 'X... .... ..x. ....', 'x... ..x. .x.. ..x.', 'X... .... ..x. ....', 'x... ..x. ..x. ....', 'X... .... ..x. ..x.', 'X... .... X... ....'],
        snare: ['.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X..o', '.... X.xo o.X. xoXx', '.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X.xx', '.xxx X.X. X... ....'],
        ride: [rep(7, 'x.x. x.x. x.x. x.x.'), '.'], hat: [rep(7, '..o. ..o. ..o. ..o.'), '.'], crash: ['X...', '.', '.', '.', 'x...', '.', '.', '.... .... X... ....'],
      },
      bell: 'G4:1 | . | G4:1 | . | G4:1 | . | . | .',
      mice: ['. . . D6 . . . D6', '. . . . C6 D6 Eb6 F6', '. . . Bb5 . . . Bb5', '. . . . F#5 G5 A5 C6', '. . . G5 . . . G5', '. . . . F5 G5 A5 Bb5', 'C6 G5 Eb6 C6 G6 Eb6 C6 A5', 'F#6! D6 C6 A5 D6! . . .'],
      dash: { hat: [rep(7, 'xoxo xoxo xoxo xoxo'), '.'], tamb: [rep(7, '.... x... .... x...'), '.'] },
    } },

    // The Librarian.
    Q: { bars: 2, play: {
      hush: ['C8:1', '-:2 r:2'], clock: { woodH: ['.', tick], woodL: tock }, toes: { notes: '. | r:2 r:4 F3^:8 r:8', vol: 1.4 },
    } },

    // Ears flat, in B flat: the entries come one bar apart, then in C minor only half a bar.
    G: { bars: 8, play: {
      cel: [shift(sunny, 12), '. . . . G5^ Bb5^ C6 .', 'G5^ Bb5^ Eb6 . D6^ C6^ B5 .', 'G5 . . . . G5^ Ab5^ B5^', 'C6^ D6^ Eb6^ F6^ G6! . Eb6 .'],
      toes: ['.', ...sunny.slice(0, 3), 'F5! . D5 . Bb4 . . .', '. . D4 . . . D4 .', '. . Ab3 . . . F3 .', 'Eb3 . G3 . C4 . G3 .'],
      harps: [rep(4, '.'), 'G4^ Bb4^ C5 . G4^ Bb4^ Eb5 .', 'D5^ C5^ B4 . G4 . . .', '. G4^ Ab4^ B4^ C5^ D5^ Eb5^ F5^', 'G5! . Eb5 . C5 . . .'],
      bass: 'Bb1 . . . . . F2 . | G2 . . . . . D2 . | Eb2 . . . F2 . . . | Bb1 . . F2 Bb2 . G2 . | C3 . . . . . G2 . | G2 . . . . . B2 . | D2 . . . G2 . . . | C2 . . G2 C3 . Bb2 .',
      cont: '. *Bb^? . *Bb^? | . *Gm7^? . *Gm7^? | . *Ebmaj7^? . *F7^? | . *Bb^? . *Bb^? | . *Cm7^? . *Cm7^? | . *G7^? . *G7^? | . *Dm7b5^? . *G7^? | . *Cm^? . *Cm^?',
      clock: { woodH: tick, woodL: tock },
      kit: {
        hat: 'x.o. x.o. x.o. x.oo', kick: 'o... .... ..o. ....', rim: ['.... .... o... ....', '.... .... o... ..o.'], swish: 'x... .... x... ....',
        snare: [rep(4, '.'), '..o. .o.. .... .o..', '..o. .o.. .... .oo.', '..o. .o.. .... .o..', '..o. .o.. ..o. .oo.'],
      },
      bell: 'Bb4:1 | . | . | . | C5:1 | . | . | .',
      mice: [rep(4, '.'), '. . . G5 . . . G5', '. . . D6 . . . D6', 'D6 F6 B5 D6 . . . .', '. . . . Eb6 C6 G5 Eb5'],
      dash: { hat: '..x. ..x. ..x. ..xx', snare: '.... .... .... ..o.' },
    } },

    // An argument in whispers. Every answer is a little higher, and every two bars somebody else puts down their book.
    H: { bars: 8, play: {
      cel: ['G5^ Bb5^ C6 . . . . .', 'A5^ C6^ Eb6 . . . . .', 'A5^ C6^ D6 . . . . .', 'B5^ D6^ F6 . . . . .', 'G5^ Bb5^ D6 . G5^ Bb5^ Eb6 .', 'G5^ Bb5^ C#6 . G5^ Bb5^ E6 .', '. . D6 . . . D6 .', '. . D6 . . . D6 .'],
      harps: ['. . . . G4^ Bb4^ C5 .', '. . . . A4^ C5^ Eb5 .', '. . . . A4^ C5^ F5 .', '. . . . B4^ D5^ G5 .', '. . G4^ Bb4^ D5 . G5 .', '. . G4^ Bb4^ C#5 . G5 .', 'A5 . D5^ D5^ A5 . D5^ D5^', 'A5^ D5^ A5^ D5^ F#5^ G5^ A5^ C6^'],
      tutti: { notes: [rep(4, '.'), 'G4:1', 'G4:1', 'G4{trill}:1', 'F#4{trill}:1'], vol: [0.3, 0.3, 1] },
      toes: ['C4^ . Eb4^ G3^ . . Eb4^ G3^', 'C4^ . Eb4^ A3^ . . Eb4^ A3^', 'D4^ A3^ F4^ A3^ . A3^ F4^ A3^', 'D4^ B3^ F4^ B3^ . B3^ F4^ B3^', 'D4^ Bb3^ G4^ Bb3^ D4^ Bb3^ G4^ Bb3^', 'E4^ Bb3^ G4^ Bb3^ E4^ Bb3^ G4^ Bb3^', 'D4^ A3^ G4^ A3^ D4^ A3^ G4^ A3^', 'D4^ A3^ F#4^ A3^ D4^ C4^ F#4^ A4^'],
      bass: 'C2 G2 C3 G2 | F2 C3 F2 A2 | D2 A2 D3 A2 | G2 D3 G2 B2 | Eb2 Bb2 Eb3 Bb2 | E2 Bb2 C#3 E3 | D3 D2 D3 D2 | D2:8 D3 D2 D3 D2 D3 D2 D3',
      cont: '. *Cm7^? . *Cm7^? | . *F7^? . *F7^? | . *Dm7^ . *Dm7^ | . *G7^ . *G7^ | . *Ebmaj7^ . *Ebmaj7^ | . *C#dim7^ . *C#dim7^ | *D7sus4^ *D7sus4^ *D7sus4^ *D7sus4^ | *D7^ *D7^ *D7^ *D7^',
      kit: {
        hat: [rep(2, 'x.o. x.o. x.o. x.oo'), rep(2, 'x.ox x.ox x.ox x.oo'), rep(4, 'xoxo xoxo xoxo xoxo')], kick: ['x... .... ..x. ....', 'x... ..o. ..x. ....', 'x... .... ..x. ....', 'x... ..o. ..x. ....', 'x... .... ..x. ....', 'x... ..o. ..x. ....', 'x... x... x... x...', 'x.x. x.x. x.x. x.x.'],
        rim: ['.... .... x... ....', '.... .... x... ..o.', '.... .... x... ....', '.... .... x... ..oo', '.... x... .... x...', '.... x..o .... x..o', '.', '.'],
      },
      brk: { snare: [rep(4, '.'), '.... x... .... x..o', '.... x..o .o.. x.oo', 'x.x. x.x. x.x. x.x.', 'xxxx xxxx XXXX XXXX'], vol: [0.4, 0.4, 0.5, 1] },
      up: [rep(6, '.'), 'D7:1', '-:1'],
      bell: 'C5:1 | . | D5:1 | . | Eb5:1 | . | D5:1 | D5:1',
      mice: ['. . . . . . . .', 'F6 C6 A5 C6 . . . .', '. . . . . . . .', 'G6 D6 B5 D6 . . . .', 'Bb5 D6 G6 D6 Bb5 D6 G6 D6', 'Bb5 C#6 G6 C#6 Bb5 E6 G6 E6', 'D6 . D6 . D6 . D6 .', 'D6 Eb6 F#6 G6 A6 Bb6 C7 .'],
      dash: { hat: '..x. ..x. ..x. ..xx', snare: ['.... .... .... ..o.', '.... ..o. .... ..o.'] },
    } },

    // The riot again, this time as a canon: the harpsichord is half a bar behind the strings and gaining, and the building itself sings along.
    Y: { bars: 8, like: 'X', play: {
      tutti: [...riot, 'D6! C6 A5 C6 D6 Eb6 F#6 A6'],
      harps: [
        '. . . . D5^ F5^ G5! .', 'D5^ F5^ Bb5! . A5^ G5^ F5! .', 'C5 . . . Bb4^ D5^ Eb5! .', 'Bb4^ D5^ F#5! . F#5^ Eb5^ D5! .', 'G4 . C5 . G4^ Bb4^ C5! .',
        'G4^ Bb4^ D5! . D5^ C5^ Bb4! .', 'G4 . C5 . C5^ Eb5^ G5! .', 'F#5^ A5^ C6! . D5^ Eb5^ F#5^ A5^',
      ],
      cel: [rep(6, '.'), '. . . . . . . C7', 'D7! C7 A6 C7 D7! . . .'],
      saws: [...grip((hi, mid, lo) => saw(lo, mid, hi)), 'A3! C4 F#4 A4 F#4! A4 C5 D5'],
      growl: ['G1 - - - G2 . Bb1 .', 'A1 - - . A1 - C2 D2', 'Eb2 - - - . Eb2 D2 Eb2', 'D2 - - . F#2 . A2 .', 'C2 - - - C3 . Eb2 .', 'D2 - - . D2 - Bb1 A1', 'A1 - - . C2 - Eb2 -', 'D2 - D2 . F#1 - A1 -'],
      choir: '*Gm:1 | *F:1 | *Eb:1 | *D7:1 | *Cm7:1 | *Bb:1 | *Am7b5:1 | *D7:1',
      brk: {
        kick: ['X... .... ..x. ....', 'x... ..x. ..x. ....', 'X... .... ..x. ....', 'x... ..x. .x.. ..x.', 'X... .... ..x. ....', 'x... ..x. ..x. ....', 'X... .... ..x. ..x.', 'x... ..x. x.x. x...'],
        snare: ['.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X..o', '.... X.xo o.X. xoXx', '.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X.xx', '.... X.xo xoxx XXXX'],
        ride: 'x.x. x.x. x.x. x.x.', hat: '..o. ..o. ..o. ..o.', crash: ['X...', '.', '.', '.', 'x...', '.', '.', '.'],
      },
    } },

    // And now the motif climbs instead: B flat, C minor, D, and at the top of the ladder G. One long slide back down, straight into a frown.
    Z: { bars: 8, play: {
      tutti: ['F5^ G5^ Bb5! - F5^ G5^ D6! -', 'C6^ Bb5^ G5! - F5 - - .', 'G5^ Bb5^ C6! - G5^ Bb5^ Eb6! -', 'D6^ C6^ A5! - F5 - A5 .', 'A5^ C6^ D6! - A5^ C6^ F#6! -', 'G6!! - F6 D6 Bb5 - G5 -', 'Eb6! D6 C6 Bb5 A5! G5 F#5 Eb5', 'D5! . D5! . D5! . . .'],
      harps: ['F5^ G5^ Bb5! . F5^ G5^ D6! .', 'C6^ Bb5^ G5! . F5 . . .', 'G5^ Bb5^ C6! . G5^ Bb5^ Eb6! .', 'D6^ C6^ A5! . F5 . A5 .', 'A5^ C6^ D6! . A5^ C6^ D6! .', 'D6! . F6 D6 Bb5 . G5 .', 'Eb6! D6 C6 Bb5 A5! G5 F#5 Eb5', 'D5! . D5! . D5! . . .'],
      cel: ['. . . F6 . . . F6', '. . . . . A5 Bb5 C6', '. . . G6 . . . G6', '. . . . . Eb6 D6 C6', '. . . A6 . . . A6', 'Bb6! . . . . . . .', '.', '.'],
      saws: [frantic('F4', 'D4', 'Bb3'), frantic('G4', 'Eb4', 'Bb3'), frantic('G4', 'Eb4', 'C4'), frantic('F4', 'C4', 'A3'), frantic('F#4', 'D4', 'A3'), frantic('G4', 'D4', 'Bb3'), 'Eb4! C4 A3 Eb4 F#4! D4 C4 A3', 'D4! . D4! . D4! . . .'],
      growl: ['Bb1 - - - . Bb1 D2 .', 'G1 - - - . G1 Bb1 .', 'C2 - - - . C2 Eb2 .', 'F1 - - . A1 . C2 .', 'F#1 - - - . F#1 A1 .', 'G1 - - - Bb1 - D2 -', 'C2 - A1 - D2 - F#1 -', 'D2! . D2! . D2! . . .'],
      choir: '*Bb:1 | *Eb/G:1 | *Cm7:1 | *F7:1 | *D7/F#:1 | *Gm:1 | *Am7b5:2 *D7:2 | *D7^:4 *D7^:4 *D7!^:4 r:4',
      brk: {
        kick: ['X... .... ..x. ....', 'x... ..x. ..x. ....', 'X... .... ..x. ....', 'x... ..x. .x.. ..x.', 'X... .... ..x. ....', 'X... ..x. ..x. ....', 'x... x... x... x...', 'X... X... X... ....'],
        snare: ['.... X..o .o.. X..o', '.... X..o .o.. X.oo', '.... X..o .o.. X..o', '.... X.xo o.X. xoXx', '.... X..o .o.. X..o', '.... X..o .o.. X.oo', 'x.xo x.xo x.xo xxXX', 'X... X... X... ....'],
        ride: [rep(7, 'x.x. x.x. x.x. x.x.'), '.'], hat: [rep(7, '..o. ..o. ..o. ..o.'), '.'], crash: ['X...', '.', '.', '.', 'x...', 'X...', '.', '.... .... X... ....'],
      },
      bell: 'Bb4:1 | . | C5:1 | . | D5:1 | G4:1 | . | .',
      mice: ['Bb5 D6 F6 D6 Bb5 D6 F6 D6', 'Bb5 Eb6 G6 Eb6 Bb5 Eb6 G6 Eb6', 'C6 Eb6 G6 Eb6 C6 Eb6 G6 Eb6', 'C6 F6 A6 F6 C6 F6 A6 F6', 'C6 F#6 A6 F#6 C6 F#6 A6 F#6', 'Bb6 G6 D6 Bb5 D6 G6 Bb6 .', '.', 'D6! . D6! . D6! . . .'],
      dash: { hat: [rep(7, 'xoxo xoxo xoxo xoxo'), '.'], tamb: [rep(7, '.... x... .... x...'), '.'] },
    } },

    // SHHH. Tick. Tock. ... Is she gone?
    W: { bars: 4, play: {
      hush: ['C8:1', '-:1', '.', '.'], clock: { woodH: ['.', tick, tick, tick], woodL: tock },
      toes: { notes: '. | . | . . . . D4^? F4^? G4? . | . . . . B3^@50 C4^@60 C#4^@70 .', vol: 1.5 },
      cel: { notes: '. | . | . | G5? . . . . . . .', vol: 1.4 }, bass: { notes: '. | . | . | . . . . D2 . . .', vol: 1.3 }, kit: { hat: ['.', '.', '..o. ..o. ..o. ..o.', '..o. ..o. ..o. o.oo'] },
      bell: 'D5:1 | . | D5:1 | .',
    } },
  },
  intro: 'I',
  form: 'E F X Q G H Y Z W',
});
