// Scaffold Scramble: disco for anvil and orchestra. Forty storeys up, forty storeys down.
//
// Up: the hook scrambles from rung to rung (F# G# B, F# G# C#, F# G# D#, in fives against the four on the floor), and every eight bars the whole
// building site is a major third higher: B, E flat, G, and at the top B again. Every string run ends higher than the one before (A#, D, F, F#,
// A, A#) on a note that the next floor already owns, so it can simply be held while everything underneath it moves.
// Then nobody plays for a beat, because everybody has jumped.
// Down: the Zoomies motif sails back through the same three keys. Its last note is held while the floor goes: the fifth of the old key
// turns out to be the third of the next dominant (F# over D7, D over B flat 7, B flat over F#7), so each landing is a take-off.
// And because it was such fun, up again in one go: now the last note of every line pushes a semitone higher, into the third of a dominant
// that opens on the floor above (D over B flat 7, F# over D7, A# over F#7), until the tune stands on the tip of the crane.
import { rep, shift, song } from '../sequencer.ts';

const hook = [
  'F#4 G#4 B4! - . F#4 G#4 C#5! - . F#4 G#4 D#5! - - -', 'C#5 - . B4 . . G#4 - . F#4 - - . . . .',
  'F#4 G#4 B4! - . F#4 G#4 D#5! - . F#4 G#4 E5! - - -', 'F#5 - . E5 . . D#5 - . C#5 - - . . . .',
  'F#4 G#4 B4! - . F#4 G#4 C#5! - . F#4 G#4 D#5! - - -', 'C#5 - . B4 . . G#4 - . B4 - - . . C#5 -',
  'D#5 - . F#5 . . G#5!{vib} - - - F#5 - . . D#5 -', 'D5! - - - - - F5! - - - . . . . . .',
];
export const glide = [
  'F#5 G#5 B5! - F#5 G#5 D#6! -', 'C#6 B5 G#5 - F#5! - - .', 'D5 E5 G5! - D5 E5 B5! -', 'A5 G5 E5 - D5! - - .',
  'Bb4 C5 Eb5! - Bb4 C5 G5! -', 'F5 Eb5 C5 - Bb4! - - .', 'F#4 G#4 B4! - F#4 G#4 D#5! -', 'C#5 B4 G#4 - A#4 - C#5 .',
];
/** One floor up: the motif, and a line that will not come down. In B it leads to E flat, in E flat to G, in G to B. */
const rung = ['F#4 G#4 B4! - F#4 G#4 D#5! -', 'C#5 B4 C#5 - D5! - - .'], ladder = [...rung, ...rung.map((b) => shift(b, 4)), ...rung.map((b) => shift(b, 8)), shift(rung[0], 12), 'C#6! B5 C#6 - F#6! . F#6! .'];
const hi = (n: string): string => shift(n, 12);
/** Octaves in eighths, with a step towards the next bar on the last beat; and the same with a skip in the middle. */
const disco = (root: string, step: string): string => `${root}! . ${hi(root)} . ${root} . ${hi(root)} ${root}? ${root} . ${hi(root)} . ${step} . ${hi(step)} .`;
const skip = (root: string, step: string): string => `${root}! . ${hi(root)} . . ${root} ${hi(root)} . ${root} ${hi(root)}? . ${root} ${step} . ${hi(step)} ${step}?`;
/** House piano. Two hands and a grin; then leaning back; then hammering with the others. */
export const stab = (a: string, b = a): string => `*${a}! . . *${a} . . *${a}! . . . *${b} . *${b}! . . .`;
export const lean = (a: string, b = a): string => `. . *${a}! . . *${a} . . *${b}! . . *${b} . . *${b}! .`;
export const pound = (a: string, b = a): string => `*${a}! . *${a}? *${a} . *${a}? *${a}! . *${b} . *${b}? *${b}! . *${b}? *${b}! .`;
const floor = [stab('Bmaj9'), lean('G#m9'), stab('Emaj9'), pound('F#9sus4', 'F#13'), stab('Bmaj9'), lean('G#m9'), stab('D#m7'), pound('A#13')];
/** The anvil has heard the motif too: short, short, long, in the holes of the tune. */
const answer = ['.', '.... .... .... xxX.', '.', '.... .... ..x. xxX.'];
const four = 'X... x... X... x...', off = '..x. ..x. ..x. ..x.', back = '.... x... .... x...';

export default song({
  id: 'scaffold', title: 'Hard Cat Area',
  bpm: 126, swing: 0.54, swingOn: 16, key: 'B major', space: 'hall', reverb: 0.8, echo: { beats: 0.75, feedback: 0.35, tone: 3200 },
  tracks: {
    kit: { kit: 'electro', vol: 0.9, fx: { high: 3 } },
    site: { kit: 'kitchen', vol: 0.7, pan: -0.2, rev: 0.25 },
    anvil: { kit: 'taiko', vol: 0.6, pan: 0.3, rev: 0.35 },
    bass: { inst: 'fingerBass', vol: 1.3, pump: 0.25 },
    piano: { inst: 'piano', vol: 0.55, pan: -0.25, voicing: 'rootless', range: 'F#3 G#4' },
    runs: { inst: 'strings', vol: 0.6, pan: 0.25, rev: 0.35 },
    pad: { inst: 'warmPad', vol: 0.32, voicing: 'open', range: 'B2 F#4', pump: 0.5 },
    choir: { inst: 'choir', vol: 0.32, voicing: 'close', range: 'D4 D5', rev: 0.4, pump: 0.3 },
    wind: { inst: 'windHowl', vol: 0.4, rev: 0.4 },
    up: { inst: 'riser', vol: 0.5 },
    drop: { inst: 'boom', vol: 1.1 },
    horn: { inst: 'synthBrass', vol: 1.75, stem: 'lead', rev: 0.25, echo: 0.1 },
    solo: { inst: 'piano', vol: 1, stem: 'lead', rev: 0.45, echo: 0.3 },
    sky: { inst: 'strings', vol: 1.4, stem: 'lead', pan: 0.12, rev: 0.3 },
    saw: { inst: 'superSaw', vol: 0.8, stem: 'lead', pan: -0.08, rev: 0.25 },
    trumpet: { inst: 'trumpet', vol: 0.95, stem: 'lead', pan: 0.2, rev: 0.3 },
    sparks: { inst: 'fmPluck', vol: 0.4, stem: 'final', pan: 0.3, echo: 0.3, voicing: 'close', range: 'B4 B6', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    crew: { kit: 'taiko', vol: 0.7, stem: 'final' },
  },
  sections: {
    // Clocking on: one hammer, two hammers, a plank, and the radio warming up.
    I: { bars: 4, play: {
      site: { rim: ['x... .... x.x. ....', 'x..x .... x.x. ....', 'x..x ..x. x..x ..x.', 'x.xx ..x. x.xx x.x.'], snare: ['.', '.... x... .... x...', '.... x... .... x..x', '.... x..x .... x.x.'] },
      anvil: { ohat: ['.... X... .... ....', '.... x... .... X...', '.... x..x .... X...', '.... x..x .... X...'], tomL: ['.', '.', 'x... .... x... ....', 'x... x... x... x...'], clap: ['.', '.', '.', '.... .... .... x.x.'] },
      kit: { kick: ['.', '.', four, 'X... x... x.x. xxxx'], ohat: ['.', '.', off, off] },
      piano: { notes: ['.', '.', stab('Bmaj9'), stab('F#9sus4', 'F#13')], cut: [300, 300, 400, 1200, 9000] },
      bass: ['.', '.', '. . . . . . . . . . . . F#1 . F#2 .', 'F#1 . F#2 . F#1 . F#2 . G#1 . A#1 . C#2 . F#2 .'],
      runs: ['.', '.', '.', 'F#4? G#4? A#4? B4 C#5 D#5 E5 F#5! . . . . . . . .'],
    } },

    // Ground floor, B major.
    A: { bars: 8, play: {
      horn: hook,
      piano: floor,
      bass: [disco('B1', 'A#1'), skip('G#1', 'F#1'), disco('E1', 'F1'), skip('F#1', 'A#1'), disco('B1', 'A#1'), skip('G#1', 'A1'), disco('A#1', 'F1'), 'A#1! . A#2 . F1 . F2 . D2 . D3 . F2 . D2 .'],
      runs: [rep(3, '.'), '. . . . F#4 G#4 A#4 B4 C#5 D#5 E5 F#5 G#5 A#5! - -', '-:1', '-:2 r:2', '.', '. . F4 G4 Ab4 Bb4 C5 D5 Eb5 F5 G5 Ab5 Bb5 C6 D6!_ -'],
      pad: '*Bmaj9:1 | *G#m9:1 | *Emaj9:1 | *F#9sus4:2 *F#13:2 | *Bmaj9:1 | *G#m9:1 | *D#m7:1 | *A#13:1',
      kit: { kick: [rep(7, four), 'X... x... X.x. x.xx'], clap: [rep(7, back), '.... x... .x.. x.xx'], ohat: off, hat: ['x.ox x.ox x.ox x.ox', 'x.ox x.ox x.ox xxox'], crash: ['X...', rep(7, '.')] },
      site: { rim: ['x..x ..x. x..x ..x.', 'x..x ..x. ..xx ..x.'], snare: ['.', '.... .... .... ..xx', '.', '.... .... ..x. x.x.'] },
      anvil: { ohat: answer },
      sparks: '*Bmaj9:1 | *G#m9:1 | *Emaj9:1 | *F#9sus4:2 *F#13:2 | *Bmaj9:1 | *G#m9:1 | *D#m7:1 | *A#13:1',
      crew: { clap: '..xx ..x. ..xx ..x.', tomL: [rep(3, '.'), '.... .... .... x.xx'] },
    } },

    // Fifteenth floor, E flat. A trumpet leans over the rail and has a tune of its own about the view, before it joins in with the others.
    B: { bars: 8, like: 'A', transpose: 4, play: {
      horn: { notes: ['. . . . . . . . . . . . F#3 G#3 B3! -', '. . . . . . . . . . . . F#3 G#3 C#4! -', '. . . . . . . . . . . . F#3 G#3 D#4! -', '. . . . . . . . C#4+E4^ . . C#4+E4 . . E4+F#4!^ .', ...hook.slice(4)], vol: [0.7, 0.7, 0.7, 0.7, 1, 1, 1, 1, 1] },
      trumpet: { vol: [2, 2, 2, 1.8, 0.8, 0.7, 0.7, 0.7, 0.7], notes: [
        'D#5!{scoop} - - - - - C#5 B4 - . F#4 - - - . .', '. . G#4 A#4 B4 - . C#5 - . D#5{vib} - - - - -', 'F#5!{scoop} - - - - - E5 D#5 - . B4 - - - . .', '. . C#5 D#5 E5 - . F#5 - . G#5!{vib} - - - - .',
        'A#4 B4 D#5! - . A#4 B4 F#5! - . A#4 B4 G#5! - - -', 'F#5 - . D#5 . . B4 - . D#5 - - . . F#5 -',
        'A#4 - . C#5 . . D#5! - - - C#5 - . . A#4 -', 'F5! - - - - - Ab5! - - - . . . . . .',
      ] },
      runs: ['A#5:2. r:4', '.', '.', '. . A#4 B4 C#5 D#5 E5 F#5 G#5 A#5 B5 C#6! - - - -', '-:1', '-:2 r:2', '.', '. . F4 G4 Ab4 Bb4 C5 D5 Eb5 F5 G5 Ab5 Bb5 C6 D6!_ -'],
      piano: [pound('Bmaj9'), stab('G#m9'), lean('Emaj9'), pound('F#9sus4', 'F#13'), pound('Bmaj9'), stab('G#m9'), lean('D#m7'), pound('A#13')],
      kit: {
        kick: [four, 'X... x... X... x..x', four, 'X... x... X.x. x...', four, 'X... x... X... x..x', four, 'X... x... X.x. xx.x'],
        clap: [rep(3, back), '.... x... .... x..x', rep(3, back), '.... x... .x.x x.xx'], ohat: off, hat: ['x.ox x.ox x.ox x.ox', 'x.ox x.ox xxox x.ox', 'x.ox x.ox x.ox x.ox', 'x.ox x.ox xxox xxox'], tamb: '..x. ..xx ..x. ..xx', crash: ['X...', rep(7, '.')],
      },
      anvil: { ohat: answer, clap: ['.', '.', '.', '.... .... x.x. x.xx'] },
    } },

    // Thirtieth floor, G. The strings take the hook, the brass has only breath for the ends of the lines, and the choir has seen the view.
    C: { bars: 8, play: {
      sky: [
        'D5 E5 G5! - . D5 E5 A5! - . D5 E5 B5! - - -', 'A5 - . G5 . . E5 - . D5 - - . . . .', 'D5 E5 G5! - . D5 E5 B5! - . D5 E5 C6! - - -', 'D6 - . C6 . . B5 - . A5 - - . . . .',
        'D5 E5 G5! - . D5 E5 A5! - . D5 E5 B5! - - -', 'A5 - . G5 . . E5 - . G5 - - . . A5 -', 'B5 - . D6 . . E6!{vib} - - - D6 - . . B5 -', 'A#5! - - - - - C#6! - - - - - . . . .',
      ],
      horn: { notes: ['.', '. . . . . . . . . . . . D4 E4 G4! -', '.', '. . . . . . . . . . . . A3 C4 F#4! -', '.', '. . . . . . . . . . . . E4 G4 B4! -', 'D4+F#4:2. F#4+A4:4', 'E4+G#4:2. r:4'], vol: 0.75 },
      piano: [stab('Gmaj9'), pound('Em9'), stab('Cmaj9'), lean('D9sus4', 'D13'), stab('Gmaj9'), pound('Em9'), lean('Bm7'), pound('F#13')],
      bass: [disco('G1', 'F#1'), skip('E1', 'G1'), disco('C2', 'C#2'), skip('D2', 'F#1'), disco('G1', 'F#1'), skip('E1', 'F1'), skip('F#1', 'E1'), 'F#1! . F#2 . F#1 . F#2 . G#1 . G#2 . A#1 . C#2 .'],
      runs: ['F#6:2. r:4', '.', '.', '. . F#5 G5 A5 B5 C6 D6 E6 F#6 G6 A6! - - - -', '-:1', '-:2 r:2', '.', 'G#4 A#4 B4 C#5 D#5 E5 F#5 G#5 A#5 B5 C#6 D#6 E6 F#6 G#6 A#6!_'],
      choir: '*Gadd9:1 | *Em7:1 | *Cadd9:1 | *D7sus4:2 *D7:2 | *Gadd9:1 | *Em7:1 | *Bm7:1 | *F#7:1',
      kit: { kick: [rep(7, four), 'x.x. x.x. xxxx xxxx'], clap: [rep(7, back), 'x.x. x.x. xxxx xxxx'], ohat: [rep(7, off), '.'], hat: [rep(7, 'xxox xxox xxox xxox'), '.'], tamb: 'x.xx x.xx x.xx x.xx', crash: ['X...', '.', '.', '.', 'X...', '.', '.', '.'], vol: [1, 1, 1, 1, 1, 1, 1, 0.6] },
      site: { rim: ['x..x ..x. x..x ..x.', 'x..x ..x. ..xx ..x.'], snare: ['.... .... ..x. ....', '.... .... .... ..xx', '.... .... ..x. ....', '.... .... ..x. x.x.'] },
      anvil: { ohat: ['.... x... .... x...', '.... x... .... xxX.'], tomL: [rep(3, '.'), '.... .... x.x. xxxx', rep(3, '.'), 'x.x. x.x. xxxx XXXX'] },
      up: [rep(6, '.'), 'A#6:1', '-:1'],
      sparks: '*Gmaj9:1 | *Em9:1 | *Cmaj9:1 | *D9sus4:2 *D13:2 | *Gmaj9:1 | *Em9:1 | *Bm7:1 | *F#13:1',
      crew: { clap: '..xx ..x. ..xx ..x.', tomL: 'x... ..x. x... x.x.', tomM: '..x. .x.. ..x. .x.x' },
    } },

    // The top: B again. The whole city is orange, somebody far below drops a spanner, and a piano has the motif to itself. Then: breathe in.
    T: { bars: 8, play: {
      solo: ['(A#4)B4+D#5+F#5:4 G#5:4 B5:2', 'F#5:4 G#5:4 D#6:2', 'C#6:4 B5:4 G#5:2', 'F#5:1', 'F#4+F#5:8 G#4+G#5:8 B4+B5:4 F#4+F#5:8 G#4+G#5:8 C#5+C#6:4', 'F#4+F#5:8 G#4+G#5:8 D#5+D#6:4 F#4+F#5:8 G#4+G#5:8 E5+E6!:4', 'G#4+G#5:8 B4+B5:8 F#5+F#6!:4 G#4+G#5:8 B4+B5:8 G#5+G#6!:4', 'A#5+A#6!!:2. r:4'],
      runs: { notes: ['A#6:1_', '-:1', '-:1', 'B6:1', 'E4+G#4+B4:1', 'F#4+A#4+C#5:2 G#4+B4+E5:2', 'G#4+B4+D#5:2 G#4+B4+E#5:2', 'A#4+C#5+F#5:2. r:4'], vol: [0.35, 0.35, 1.1] },
      pad: '*Emaj9:1 | *D#m7:1 | *C#m9:1 | *F#9sus4:1 | *C#m7:1 | *D#m7:2 *Emaj7:2 | *G#m7:2 *C#9:2 | E3+A#3+D#4+G#4:2. r:4',
      // the radio again, from forty floors down, coming closer
      piano: { notes: [rep(4, '.'), stab('C#m7'), stab('D#m7', 'Emaj7'), stab('G#m7', 'C#9'), '*F#13! . . *F#13 . . *F#13! . *F#13! . *F#13! . . . . .'], cut: [200, 200, 200, 300, 500, 1500, 9000] },
      wind: { notes: 'F#4:1 | - | G#4:1 | F#4:1 | G#4:1 | A#4:2 B4:2 | B4:1 | C#5:2. r:4', vol: [1, 0.6, 1] },
      bass: ['E2:1', 'D#2:1', 'C#2:1', 'F#1:1', 'C#2 . . . C#2 . . . C#2 . . . C#2 . . .', 'D#2 . D#2 . D#2 . D#2 . E2 . E2 . E2 . E2 .', 'G#1 G#1? G#1 G#1? G#1 G#1? G#1 G#1? C#2 C#2? C#2 C#2? C#2 C#2? C#2 C#2?', 'F#1 F#1 F#1 F#1 F#1 F#1 F#1 F#1 F#1 F#1 F#1 F#1 . . . .'],
      anvil: { ohat: ['.... .... x... ....', '.', '.... .... .... x..x', '.', '.... .... x... ....', '.... x... .... x...', 'x... x... x... x...', '.'], tomL: [rep(4, '.'), 'x...', 'x... .... x... ....', 'x... x... x... x...', 'x.x. x.x. x.x. ....'] },
      kit: { snare: [rep(4, '.'), '.', 'o... o... o... o...', 'x.x. x.x. x.x. x.x.', 'xxxx xxxx XXXX ....'], kick: [rep(6, '.'), 'x... x... x... x...', 'x.x. x.x. x.x. ....'], hat: [rep(2, '.'), rep(2, '..o. ..o. ..o. ..o.'), rep(2, 'o.oo o.oo o.oo o.oo'), 'xoxo xoxo xoxo xoxo', '.'], vol: [1, 1, 1, 1, 1, 1, 0.8, 0.55] },
      up: [rep(4, '.'), 'F#7:1', '-:1', '-:1', '-:2. r:4'],
      sparks: { notes: [rep(4, '.'), '*C#m7:1', '*D#m7:2 *Emaj7:2', '*G#m7:2 *C#9:2', '*F#13:2. r:4'], vol: [0.3, 1] },
      crew: { tomL: [rep(6, '.'), 'x.x. x.x. x.x. x.x.', 'xxxx xxxx XXXX ....'] },
    } },

    // The jump.
    G: { bars: 8, play: {
      sky: { notes: glide, vol: 1.12 },
      saw: [...glide.slice(0, 4).map((b) => shift(b, -12)), ...glide.slice(4)],
      piano: [stab('Bmaj9'), lean('Bmaj9', 'D9'), stab('Gmaj9'), lean('Gmaj9', 'Bb9'), stab('Ebmaj9'), lean('Ebmaj9', 'F#9'), stab('Bmaj9'), pound('C#m9', 'F#13')],
      bass: [
        disco('B1', 'B1'), 'B1! . B2 . B1 . B2 . D2! . D3 . D2 . C2 A1', disco('G1', 'G1'), 'G1! . G2 . G1 . G2 . Bb1! . Bb2 . Bb1 . Ab1 F1',
        disco('Eb2', 'Eb2'), 'Eb2! . Eb3 . Eb2 . Eb3 . F#1! . F#2 . F#1 . G#1 A#1', disco('B1', 'B1'), 'C#2! . C#3 . C#2 . C#3 . F#1! . F#2 . A#1 . C#2 .',
      ],
      choir: '*Badd9:1 | *Badd9:2 *D7:2 | *Gadd9:1 | *Gadd9:2 *Bb7:2 | *Ebadd9:1 | *Ebadd9:2 *F#7:2 | *Badd9:1 | *C#m7:2 *F#7:2',
      runs: ['.', '. . . . . . . . . . D6 C6 A5 F#5 E5 D5', '.', '. . . . . . . . . . Bb5 Ab5 F5 D5 C5 Bb4', '.', '. . . . . . . . . . F#5 E5 C#5 A#4 G#4 F#4', '.', '. . . . F#4 G#4 A#4 B4 C#5 D#5 E5 F#5 G#5 A#5 B5 C#6'],
      drop: 'B1:1 | . | . | . | . | . | . | .',
      kit: { kick: [rep(7, four), 'X... x... X.x. x.xx'], clap: [rep(7, back), '.... x... .x.. x.xx'], ohat: off, hat: 'xxox xxox xxox xxox', tamb: 'x.xx x.xx x.xx x.xx', crash: ['X...', '.', 'x...', '.', 'x...', '.', 'x...', '.'], vol: 1.15 },
      site: { rim: 'x..x ..x. x..x ..x.', snare: ['.... .... ..x. ....', '.... .... .... ..xx'] },
      anvil: { ohat: ['X... .... .... x...', '.... .... .... x...'], tomL: ['.', '.... .... x... x.xx'] },
      sparks: '*Bmaj9:1 | *Bmaj9:2 *D9:2 | *Gmaj9:1 | *Gmaj9:2 *Bb9:2 | *Ebmaj9:1 | *Ebmaj9:2 *F#9:2 | *Bmaj9:1 | *C#m9:2 *F#13:2',
      crew: { clap: '..xx ..x. ..xx ..x.', tomL: 'x... ..x. x... x.x.', tomM: '..x. .x.. ..x. .x.x' },
    } },

    // And up again, with company: the trumpet sings along, the brass kicks off on every floor, and at the top there is a landing with both feet.
    H: { bars: 8, like: 'G', play: {
      sky: { notes: ladder, vol: [1.15, 1.15, 1.12, 1.12, 1.05, 1, 0.9, 0.8] },
      saw: [...ladder.slice(0, 4), ...ladder.slice(4).map((b) => shift(b, -12))],
      trumpet: [
        'A#4 B4 D#5! - A#4 B4 F#5! -', 'E5 D#5 E5 - F5! - - .', 'D5 Eb5 G5! - D5 Eb5 Bb5! -', 'Ab5 G5 Ab5 - A5! - - .',
        'B4 C5 D5! - B4 C5 G5! -', 'F#5 E5 D5 - E5! - - .', 'D#5 E5 F#5! - D#5 E5 B5! -', 'E5! D#5 E5 - A#5! . A#5! .',
      ],
      piano: [pound('Bmaj9'), stab('Bmaj9', 'Bb9'), pound('Ebmaj9'), stab('Ebmaj9', 'D9'), pound('Gmaj9'), stab('Gmaj9', 'F#9'), pound('Bmaj9'), stab('C#m9', 'F#13')],
      choir: '*Badd9:1 | *Badd9:2 *Bb7:2 | *Ebadd9:1 | *Ebadd9:2 *D7:2 | *Gadd9:1 | *Gadd9:2 *F#7:2 | *Badd9:1 | *C#m7:2 *F#7:2',
      horn: { vol: 0.75, notes: [
        '. . . . . . . . . . . . B3+D#4^ . D#4+F#4!^ .', '. . . . . . . . Ab3+D4! - - - . . . .', '. . . . . . . . . . . . Eb4+G4^ . G4+Bb4!^ .', '. . . . . . . . C4+F#4! - - - . . . .',
        '. . . . . . . . . . . . D4+G4^ . G4+B4!^ .', '. . . . . . . . E4+A#4! - - - . . . .', '. . . . . . . . . . . . D#4+F#4^ . F#4+B4!^ .', 'C#4+E4+G#4! - - - - - - . A#3+E4+F#4! . . . A#3+E4+F#4! . . .',
      ] },
      runs: ['F#5:1', '. . . . . . . . . . Bb4 C5 D5 F5 G5 Ab5', 'Bb5:1', '. . . . . . . . . . D5 E5 F#5 A5 B5 C6', 'D6:1', '. . . . . . . . . . F#5 G#5 A#5 C#6 D#6 E6', 'F#6:1', '.'],
      bass: [
        disco('B1', 'B1'), 'B1! . B2 . B1 . B2 . Bb1! . Bb2 . Bb1 . C2 D2', disco('Eb2', 'Eb2'), 'Eb2! . Eb3 . Eb2 . Eb3 . D2! . D3 . D2 . E2 F#2',
        disco('G2', 'G1'), 'G1! . G2 . G1 . G2 . F#1! . F#2 . F#1 . G#1 A#1', disco('B1', 'B1'), 'C#2! . C#3 . C#2 . C#3 . F#1! . . . F#1! . A#1 .',
      ],
      kit: {
        kick: [four, 'X... x... X... x..x', four, 'X... x... X.x. x...', four, 'X... x... X... x..x', four, 'X... x... X... X...'], clap: [rep(7, back), '.... x..x X.xx X.xx'], snare: [rep(7, '.... ..o. ...o ..o.'), '.'],
        ohat: [rep(7, off), '..x. ..x. .... ....'], hat: [rep(7, 'xxox xxox xxox xxox'), 'xxox xxox X... X...'], tamb: 'x.xx x.xx x.xx x.xx', crash: ['X...', '.', 'x...', '.', 'x...', '.', 'x...', '.... .... X... x...'], vol: 1.15,
      },
      anvil: { ohat: ['X... .... .... x...', '.... .... .... x...', 'X... .... .... x...', '.... .... .... x...', 'X... .... .... x...', '.... .... .... x...', 'X... .... .... x...', '.... .... X... X...'], tomL: ['.', '.... .... x... x.xx'] },
      sparks: '*Bmaj9:1 | *Bmaj9:2 *Bb9:2 | *Ebmaj9:1 | *Ebmaj9:2 *D9:2 | *Gmaj9:1 | *Gmaj9:2 *F#9:2 | *Bmaj9:1 | *C#m9:2 *F#13:2',
      drop: '.',
    } },
  },
  intro: 'I',
  form: 'A B C T G H',
});
