// Once Upon a Tail: B minor on horseback. An old-timer on a porch tells it, and it gets taller every time he tells it.
//
// So does the tune. Whoever is whistling starts the same sentence four times, and each time the top note is a step higher than was
// strictly true: D, E, F sharp, and then a G over a C major chord, which has no business in B minor at all (V). The lonely trumpet
// has the chorus (H). The Zoomies motif is the answer the guitar throws in between; on the porch (Q) the trumpet plays it slowly and in
// D major, when everybody believes him for a moment; in the last chorus (H2) it rides along on top of the trumpet's tune, whistled.
//
// The jaw harp owns one note, B, and stands by it whatever the harmony does. The whip-crack is the cat's tail.
import { motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
const each = (bars: string, f: (a: string, b: string) => string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return f(a, b); }).join(' | ');
/** The gallop, one or two chords a bar: a long one and two short ones, leaning into the second and fourth beat. */
export const gallop = (bars: string): string => each(bars, (a, b) => [a, a, b, b].map((c, i) => `*${c}@${i & 1 ? 100 : 82}^ . *${c}@52^ *${c}@66^`).join(' '));
/** Root and fifth, with a hop into the next beat. */
export const trot = (bars: string): string => bars.split('|').map((bar) => { const [a, b] = bar.trim().split(/\s+/); return `${a}! - . ${a}? ${b} - . ${b}? ${a} - . ${a}? ${b} - ${b} .`; }).join(' | ');

export const tale = [ // and every time he tells it ...
  'r:8 F#5:8 B5 C#6 D6!:4. C#6:8', 'B5:4. A5:8 F#5{vib}:2', 'r:8 G5:8 B5 D6 E6!:4. D6:8', 'D6:4. C#6:8 A5{vib}:2',
  'r:8 B5:8 D6 E6 F#6!:4. E6:8', 'D6:4. C#6:8 B5{vib}:2', 'r:8 G5:8 C6 E6 G6!:4. E6:8', 'F#6{vib}:2. r:4',
];
export const taleChords = 'Bm | Bm | G | A | Em | Bm | C | F#7';
export const taleBass = 'B1 F#2 | B1 F#2 | G1 D2 | A1 E2 | E2 B1 | B1 F#2 | C2 G2 | F#1 C#2';
export const lonely = [ // the trumpet
  'F#4:4 B4:4 F#5!:2', 'E5:4. D5:8 B4{vib}:2', 'D5:4 F#5:4 A5!:2', 'E5:4. D5:8 C#5{vib}:2',
  'E5:4 G5:4 B5!:2', 'A5:4. F#5:8 D5{vib}:2', 'E5:4. D5:8 C5:4 G4:4', 'C#5:4 E5:4 F#5{vib}:2',
];
export const plains = 'Bm | G | D | A | Em | Bm | C | F#7', plainsBass = 'B1 F#2 | G1 D2 | D2 A1 | A1 E2 | E2 B1 | B1 F#2 | C2 G2 | F#1 C#2';
export const pads = (bars: string): string => each(bars, (a, b) => (a === b ? `*${a}:1` : `*${a}:2 *${b}:2`));
const hooves = { woodL: 'x... x... x... x...', woodH: '..ox ..ox ..ox ..ox' };
export const boing = 'B2! . . B2 . . B2 . B2! . B2 . . B2 . .';

export default song({
  id: 'west', title: 'The Fastest Purr in the West',
  bpm: 116, key: 'B minor', space: 'spring', reverb: 0.8, echo: { beats: 0.75, feedback: 0.34, tone: 2300 },
  tracks: {
    kit: { kit: 'rock', vol: 0.7 },
    horse: { kit: 'porch', vol: 0.85, pan: 0.05 },
    tail: { kit: 'porch', vol: 1.15, stem: 'music', rev: 0.45, echo: 0.15 }, // part of the tune, so it cracks even when the horse is resting
    bass: { inst: 'fingerBass', vol: 0.72 },
    spanish: { inst: 'nylonGuitar', vol: 0.5, pan: -0.38, voicing: 'triad', range: 'F#3 F#4', strum: 8 },
    chug: { inst: 'mutedGuitar', vol: 0.3, pan: 0.42, voicing: 'power', range: 'F#2 F#3' },
    jaw: { inst: 'jawHarp', vol: 0.7, pan: 0.25 },
    plain: { inst: 'strings', vol: 0.34, range: 'B3 B4', voicing: 'open' },
    crew: { inst: 'choir', vol: 0.36, range: 'B3 B4', voicing: 'triad' },
    dread: { inst: 'tremoloStrings', vol: 0.4 },
    bell: { inst: 'churchBell', vol: 0.5, pan: -0.2 },
    // the tellers
    lips: { inst: 'whistle', vol: 1.15, stem: 'lead', echo: 0.18, pan: 0.05 },
    horn: { inst: 'trumpet', vol: 1.3, stem: 'lead', echo: 0.16, rev: 0.4 },
    twang: { inst: 'surfGuitar', vol: 0.9, stem: 'lead', pan: -0.15, echo: 0.12 },
    yowl: { inst: 'meow', vol: 0.5, stem: 'lead', pan: 0.6, rev: 0.8, echo: 0.4 },
    // last lap: the posse
    roll: { inst: 'banjo', vol: 0.62, stem: 'final', pan: 0.35, range: 'F#3 F#4', arp: { rate: 16, mode: 'updown', octaves: 2 } },
    second: { inst: 'trumpet', vol: 0.6, stem: 'final', pan: -0.4 },
    posse: { kit: 'hands', vol: 0.6, stem: 'final' },
  },
  sections: {
    // "It was a hot day." A boing, a bell, a spur. Then something moves on the horizon, and it is moving fast.
    I: { bars: 4, play: {
      jaw: 'B2!:4 r:8 B2:8 r:4 B2:4 | B2!:4 r:8 B2:8 B2:8 r:8 B2:4 | B2! . . B2 . . B2 . B2 . . . . . . . | B2! . . B2 . . B2 . B2! . B2 . . B2 . .',
      bell: 'B3:1 | . | B3:1 | .', lips: '. | r:2. F#6{scoop}:4 | -:4. E6:8 D6:8 C#6:8 B5:4 | F#5{vib}:2. r:4',
      horse: { ohat: '. | ....x...x...x... | ....x...x...x... | .', woodL: '. | . | o...o...o...o... | x...x...x...x...', woodH: '. | . | ..oo..oo..oo..oo | ..ox..ox..ox..ox', vol: [0.5, 0.6, 1] },
      dread: { notes: 'B4+F#5:1 | -:1 | B4+G5:1 | A#4+F#5:1', vol: [0.2, 1] },
      spanish: `. | . | ${gallop('Bm | F#7')}`, bass: { notes: '. | . | B1:1 | F#1:2 F#1:4 F#1:8 A1', vol: 0.9 },
      tail: { swish: '. | . | . | .... .... ..x. ....', clap: '. | . | . | .... .... .... X...' },
    } },

    // "And he was about so high."
    V: { bars: 8, play: {
      lips: tale, jaw: [boing, boing, boing, boing, boing, boing, '.', '.'],
      spanish: gallop(taleChords), bass: trot(taleBass),
      twang: { notes: ['.', 'r:2 r:8 F#4:16 A4 B4:8 D5', '.', 'r:2 r:8 A4:16 B4 C#5:8 E5', '.', 'r:2 r:8 D4:16 E4 F#4:8 A4', '.', motif('B3', 'minor', 'beat')], vol: 0.8 },
      horse: { ...hooves, kick: 'x... .... x... ....', hat: '.... x... .... x...' },
      kit: { kick: 'x... .... ..x. ....', tomL: at(8, { 8: '.... .... .... xxXX' }) },
      tail: { swish: at(8, { 4: '.... .... ..x. ....', 8: '..x. .... ..x. ....' }), clap: at(8, { 4: '.... .... .... X...', 8: '.... X... .... X...' }) },
      roll: pads(taleChords), posse: { tamb: 'xoXo xoXo xoXo xoXo' },
    } },

    // The trumpet has seen things. Everybody rides.
    H: { bars: 8, play: {
      horn: lonely,
      twang: ['.', `r:2 ${'F#4:16 A4 B4:8 A4:16 B4 D5:8'}`, '.', 'r:2 A4:16 C#5 E5:8 C#5:16 A4 E4:8', '.', 'r:2 F#4:16 A4 B4:8 A4:16 F#4 D4:8', '.', 'r:2 F#4:16 G4 A#4:8 C#5:16 A#4 F#4:8'],
      spanish: gallop(plains), chug: gallop(plains.replaceAll('m', '').replaceAll('7', '')), bass: trot(plainsBass),
      crew: { notes: '. | r:4 *G^:8 *G^:8 r:2 | . | r:4 *A^:8 *A^:8 r:2 | . | r:4 *Bm^:8 *Bm^:8 r:2 | *C:1 | *F#7:1', vol: 1.3 },
      plain: pads(plains), jaw: 'B2! . . . . . . . . . B2 . . B2 . . | .',
      horse: hooves,
      kit: { kick: 'x... ..x. x... ..x.', snare: '.... x..o .... x..o | .... x..o .... x.oo | .... x..o .... x..o | .... x..o .o.. xxXx', ride: 'x.o. x.o. x.o. x.o.', crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }) },
      tail: { swish: at(8, { 2: '.... .... ..x. ....', 6: '.... .... ..x. ....', 8: '.... .... ..x. ....' }), clap: at(8, { 2: '.... .... .... X...', 6: '.... .... .... X...', 8: '.... .... .... X...' }) },
      roll: pads(plains), posse: { tamb: 'xoXo xoXo xoXo xoXo', clap: '.... x... .... x...' },
      second: ['D4:4 F#4:4 B4:2', 'B4:4. B4:8 G4:2', 'F#4:4 A4:4 D5:2', 'C#5:4. B4:8 A4:2', 'B4:4 E5:4 G5:2', 'F#5:4. D5:8 B4:2', 'C5:4. G4:8 G4:4 E4:4', 'A#4:4 C#5:4 C#5:2'],
    } },

    // The same story to somebody else. He was bigger this time, and there were two of him.
    V2: { bars: 8, like: 'V', play: {
      twang: { notes: [...tale.slice(0, 7), 'F#6:8 E6 C#6 A#5 F#5:4 r:4'], oct: -1, vol: 1 },
      lips: { notes: ['F#6:1', 'r:2 B5:16 C#6 D6:8 F#6:4', 'G6:1', 'r:2 A5:16 C#6 E6:8 A6:4', 'B6:2. A6:8 G6', 'F#6:2 B5:16 C#6 D6:8 F#6:4', 'G6:2 E6:4 C6:4', 'A#5:4 C#6 F#6:2'], vol: 0.62 },
      chug: gallop(taleChords.replaceAll('m', '').replaceAll('7', '')), plain: { notes: pads(taleChords), vol: 0.8 },
      kit: { kick: 'x... ..x. x... ..x.', snare: '.... x..o .... x..o', hat: 'x.o. x.o. x.o. x.o.', crash: at(8, { 1: 'x... .... .... ....' }), tomL: at(8, { 8: '.... .... .... xxXX' }) },
      horse: hooves,
    } },

    // The porch. A rocking chair, some crickets, and the part of the story that might even be true.
    Q: { bars: 8, play: {
      horn: { notes: [motif('D4', 'major', 'bar'), '. | . | . | .'], vol: 0.85 },
      lips: { notes: ['. | . | . | r:2 E6{scoop}:4 C#6:4', 'A5:4 B5:4 D6:2', 'A5:4 B5:4 F#6:2', 'G6:4 F#6:4 D6:2', 'C#6{vib}:2. r:4'], vol: 0.85 },
      spanish: { notes: ['D3 A3 D4 F#4 A4 F#4 D4 A3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'E3 B3 D4 G4 B4 G4 D4 B3', 'A2 E3 A3 C#4 E4 C#4 A3 E3', 'D3 A3 D4 F#4 A4 F#4 D4 A3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'G2 D3 G3 B3 D4 B3 G3 D3', 'F#2 C#3 F#3 A#3 E4 C#4 A#3 F#3'], vol: 1.15 },
      bass: { notes: 'D2:1 | B1:1 | E2:1 | A1:1 | D2:1 | B1:1 | G1:1 | F#1:1', vol: 0.85 },
      plain: { notes: '*D:1 | *Bm:1 | *Em7:1 | *A:1 | *D:1 | *Bm:1 | *G:1 | *F#7:1', vol: [0.7, 1.2] },
      jaw: { notes: at(8, { 2: 'r:2 B2:8 r:8 B2:4', 6: 'r:2 B2:8 r:8 B2:4' }), vol: 0.8 },
      yowl: at(8, { 4: 'r:4 E5{scoop}:2.', 5: '-:4 r:2.' }), // a coyote, or somebody pretending to be one
      horse: { kick: 'o... .... .... .... | .... .... o... ....', rim: '.... .... o... .... | o... .... .... ....', ohat: at(8, { 1: '.... .... .... x...', 5: '.... .... .... x...' }), shaker: '..oo .... ..oo ....', woodL: at(8, { 7: 'o... o... o... o...', 8: 'x... x... x... x...' }), woodH: at(8, { 7: '..oo ..oo ..oo ..oo', 8: '..ox ..ox ..ox ..ox' }) },
      posse: { shaker: 'xoXo xoXo xoXo xoXo' },
    } },

    // High noon. The ogre is on one end of the street and nobody blinks, until a tail does.
    S: { bars: 6, play: {
      bell: 'B3:1 | . | B3:1 | . | . | .', jaw: 'B2!:4 r:2. | B2!:4 r:4 B2:4 r:4 | B2! . . . . . B2 . B2 . . . B2 . . . | B2! . . B2 . . B2 . B2! . . B2 . . B2 . | . | .',
      twang: ['B3!:4 r:4 r:8 A3:8 B3:4', 'D4!{vib}:2 r:2', 'B3!:4 r:4 r:8 D4:8 E4:4', 'F4!{vib}:2 r:2', motif('B3', 'minor', 'beat'), 'F#4!:8 F#4 G4 G4 A4 A4 A#4 A#4'],
      horn: ['.', 'r:2 F#4:8t G4 F#4 E4:4', '.', 'r:2 A4:8t B4 A4 G4:4', 'B4:8t C5 B4 D5:4 C5:8t D5 C5 E5:4', 'C#5:8t D5 C#5 E5:4 F#5{vib}:2'],
      dread: { notes: 'B4+D5:1 | B4+D5:1 | B4+E5:1 | B4+F5:1 | C5+G5:1 | A#4+C#5+F#5:1', vol: [0.5, 1.6] },
      bass: { notes: 'B1:1 | . | B1:1 | . | B1 . B1 B1 B1 . B1 B1 C2 . C2 C2 C2 . C2 C2 | F#1 . F#1 F#1 F#1 . F#1 F#1 F#1 . F#1 F#1 F#1 F#1 F#1 F#1' },
      spanish: { notes: `. | . | . | . | ${gallop('Bm C | F#7')}`, vol: [0.7, 0.7, 1.1] },
      horse: { ohat: '.... .... x... .... | .... .... x... .... | .... x... .... x... | .... x... .... x... | . | .', woodL: '. | . | . | .... .... x... x... | x... x... x... x... | x... x... x... x...', woodH: '. | . | . | .... .... ..oo ..oo | ..ox ..ox ..ox ..ox | ..xx ..xx ..xx ..xx' },
      kit: { kick: '. | . | x... .... .... .... | x... .... x... .... | x... x... x... x... | x.x. x.x. x.x. x.x.', snare: '. | . | . | . | oooo oooo oooo oooo | xxxx xxxx xxxx ....' },
      tail: { swish: '.... .... .... ..x. | . | .... .... .... ..x. | . | . | .... .... ..x. ....', clap: '. | X... .... .... .... | . | X... .... .... .... | . | .... .... .... X...' },
      posse: { tamb: '. | . | xoXo xoXo xoXo xoXo | xoXo xoXo xoXo xoXo | xoXo xoXo xoXo xoXo | xxxx xxxx xxxx x...' }, roll: '. | . | . | . | *Bm:2 *C:2 | *F#7:1',
    } },

    // The big picture: the trumpet's tune, and the whistler has the motif on top of it. After that the same again, only taller.
    H2: { bars: 8, like: 'H', play: {
      lips: [motif('B4', 'minor', 'bar'), 'G5:4 B5:4 E6:2', 'D6:4 F#6:4 B6!:2', 'G6:4 E6:4 C6:2', 'A#5:4 C#6:4 F#6:2'],
      crew: { notes: pads(plains), vol: 1.2 }, bell: 'B3:1 | . | . | . | E4:1 | . | . | .',
    } },
    // "... and nobody ever saw him again. More beans?"
    T: { bars: 4, play: {
      horn: ['E5:4 G5:4 B5!:2', 'A5:4. F#5:8 D5:2', 'C#5:4 E5:4 F#5:2', 'B4:2. r:4'], lips: ['G5:4 B5:4 E6:2', 'F#6:4. D6:8 B5:2', 'A#5:4 C#6:4 E6:2', 'D6{vib}:2. r:4'],
      twang: at(4, { 4: `r:4 ${'F#4:16 A4 B4:8 A4:16 F#4 D4:8 B3:4'}` }),
      spanish: gallop('Em | Bm | F#7 | Bm'), chug: gallop('E | B | F# | B'), bass: trot('E2 B1 | B1 F#2 | F#1 C#2 | B1 F#2'),
      crew: { notes: pads('Em | Bm | F#7 | Bm'), vol: 1.2 }, plain: pads('Em | Bm | F#7 | Bm'), jaw: at(4, { 4: boing }), horse: hooves,
      kit: { kick: 'x... ..x. x... ..x.', snare: '.... x..o .... x..o | .... x..o .... x..o | .... x..o .... x.xx | .... x... .... ....', ride: 'x.o. x.o. x.o. x.o. | % | % | .', crash: at(4, { 1: 'x... .... .... ....', 4: 'x... .... .... ....' }) },
      tail: { swish: at(4, { 4: '.... .... ..x. ....' }), clap: at(4, { 4: '.... .... .... X...' }) },
      roll: pads('Em | Bm | F#7 | Bm'), posse: { tamb: 'xoXo xoXo xoXo xoXo', clap: '.... x... .... x...' },
      second: ['B4:4 E5:4 G5:2', 'F#5:4. D5:8 B4:2', 'A#4:4 C#5:4 C#5:2', 'F#4:2. r:4'],
    } },
  },
  intro: 'I',
  form: 'V H V2 Q S H2 T',
});
