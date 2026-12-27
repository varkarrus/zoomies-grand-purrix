// Fifty-Foot Kittens: F minor, and the ground shakes. The low brass has the tune because nobody dares to take it away from them.
//
// Four beats are four paws: the riff (A) puts one down on every beat and wiggles its behind in between. Above it a small choir screams
// politely, always in the gaps and always in tune. The Zoomies motif is the big chorus (B), one bar to a paw; in C, where somebody has
// found the laser pointer, the choir sings it in A flat major, because from up there on the roof it is actually rather sweet.
//
// And then somebody shouts "Cut!", the lights go on, and the same riff is four inches tall (T).
import { motif, song } from '../sequencer.ts';

const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
const riff = [
  'F2!:4 F2:8 Ab2:8 Bb2!:4 Ab2:8 F2:8', 'B2!:4. Bb2:8 Ab2^:4 F2^:4', 'F2!:4 F2:8 Ab2:8 C3!:4 Bb2:8 Ab2:8', 'Db3!:4. C3:8 E3^:4 C3^:4',
  'Bb2!:4 Bb2:8 Db3:8 Eb3!:4 Db3:8 Bb2:8', 'E3!:4. Eb3:8 Db3^:4 Bb2^:4', 'Db3!:4 Db3:8 C3:8 Ab2!:4 Bb2:8 Ab2:8', 'C3!^:4 G2:8 E2:8 C2!:2',
];
const under = 'F1 . F1 F1 F1 . F1 F1 | F1 . F1 F1 Ab1 . F1 F1 | F1 . F1 F1 F1 . F1 F1 | Db2 . Db2 Db2 C2 . C2 C2 | Bb1 . Bb1 Bb1 Bb1 . Bb1 Bb1 | Bb1 . Bb1 Bb1 Db2 . Bb1 Bb1 | Db2 . Db2 Db2 Db2 . Db2 Db2 | C2 . C2 C2 C2 . G1 E1';
/** Traffic: strings that would like to leave. */
const panic = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return [a, a, b, b].map((c) => `. *${c}@76^ *${c}@58^ *${c}@66^`).join(' '); }).join(' | ');
const panicA = 'Fm | Fdim Fm | Fm | Db C7 | Bbm | Bbdim Bbm | Db | C7';
const big = [motif('F4', 'minor', 'bar'), 'F5:4 Ab5:4 C6!:2', 'Bb5:4 F5:4 Db5:2', 'Bb4:4 Db5:4 E5!:2', 'F5!{vib}:2. r:4'];
const bigChords = 'Fm | Ab | Eb | C7 | Db | Bbm | Gm7b5 C7 | Fm';
const paws = { kick: 'X... x... X... x...', hat: '..x. ..x. ..x. ..xx' };

export default song({
  id: 'kaiju', title: 'Stomp Softly',
  bpm: 128, key: 'F minor', space: 'hall', reverb: 0.75, echo: { beats: 0.75, feedback: 0.3, tone: 2600 },
  tracks: {
    paws: { kit: 'colossus', vol: 0.76 },
    army: { kit: 'orchestra', vol: 0.62, pan: 0.12 },
    kit: { kit: 'rock', vol: 0.68 },
    under: { inst: 'synthBass', vol: 0.5, fx: { hp: 42 } },
    traffic: { inst: 'spiccato', vol: 0.66, pan: -0.3, voicing: 'triad', range: 'C4 C5' },
    hall: { inst: 'horn', vol: 0.5, pan: 0.3, voicing: 'triad', range: 'C3 C5' },
    toes: { inst: 'pizzicato', vol: 0.62, pan: 0.2 },
    ooh: { inst: 'choirOoh', vol: 0.4, voicing: 'triad', range: 'C4 C5' },
    sirens: { inst: 'tremoloStrings', vol: 0.4 },
    floor: { inst: 'boom', vol: 0.6 },
    // the cast
    beast: { inst: 'bigBrass', vol: 1.15, stem: 'lead', fx: { mid: 3, high: 5 } },
    brave: { inst: 'trumpet', vol: 1.15, stem: 'lead', pan: 0.1 },
    second: { inst: 'brass', vol: 0.55, stem: 'lead', pan: -0.15 },
    eek: { inst: 'screamers', vol: 0.75, stem: 'lead', pan: 0.05 },
    dot: { inst: 'fmPluck', vol: 0.7, stem: 'lead', echo: 0.25 },
    model: { inst: 'toyPiano', vol: 1.1, stem: 'lead' },
    uke: { inst: 'ukulele', vol: 0.55, pan: -0.25, range: 'C4 C5' },
    box: { kit: 'toy', vol: 0.8, stem: 'music' },
    mew: { inst: 'meow', vol: 0.7, stem: 'lead' },
    // last lap: the rest of the litter
    litter: { kit: 'taiko', vol: 0.62, stem: 'final' },
    run: { inst: 'xylophone', vol: 0.62, stem: 'final', pan: 0.35 },
    alarm: { inst: 'brass', vol: 0.5, stem: 'final', pan: -0.35 },
  },
  sections: {
    // Something is wading out of the bay. The coffee has rings in it.
    I: { bars: 4, play: {
      paws: { kick: 'X... .... .... .... | X... .... .... .... | X... .... X... .... | X... x... X... x...', hat: '..oo .... .... .... | ..xo o... .... .... | ..xo o... ..xo o... | ..xx ..xx ..xx ..xx' },
      floor: 'F1:1 | F1:1 | . | .', sirens: { notes: 'F4+C5:1 | F4+Db5:1 | F4+B4:1 | E4+Bb4+Db5:1', vol: [0.2, 1.3] },
      beast: '. | . | F2!:2 F2!:2 | F2!:4 Ab2!:4 B2!:4 C3!:4',
      eek: '. | . | r:4 C5+F5+Ab5:4 r:2 | r:2 Db5+E5+Bb5:2',
      army: { snare: '. | . | oooo oooo oooo oooo | xoxo xoxo xxxx xxxX' },
    } },

    // Left paw, left paw, right paw, right paw.
    A: { bars: 8, play: {
      beast: riff, under, traffic: panic(panicA), paws,
      eek: ['.', 'r:2 r:8 C5+F5+Ab5!^:8 C5+F5+Ab5:4', '.', 'r:2. E5+G5+Bb5!:4', '.', 'r:2 r:8 Db5+F5+Bb5!^:8 Db5+F5+Bb5:4', '.', 'r:2 E5+G5+C6!{vib}:2'],
      kit: { kick: 'x... x... x... x...', snare: '.... x... .... x...', hat: 'x.o. x.o. x.o. x.o.', tomL: at(8, { 8: '.... .... .... xxXX' }) },
      litter: { snare: 'xoox ooxo oxoo xoxo', kick: 'x... x... x... x...' }, run: ['.', motif('F5', 'minor', 'beat'), '.', '.', '.', '.', '.', motif('F5', 'minor', 'beat')],
    } },

    // Trumpets: the brave part of the population. It is a small part.
    A2: { bars: 8, like: 'A', play: {
      brave: ['F4:4 C5:2 Bb4:8 Ab4:8', 'Ab4:4. Bb4:8 Ab4:4 F4:4', 'F4:4 C5:2 Db5:8 C5:8', 'F5:4. Eb5:8 E5{vib}:2', 'Bb4:4 F5:2 Eb5:8 Db5:8', 'Db5:4. Eb5:8 Db5:4 Bb4:4', 'Ab4:4 F5:4 Ab5!:4 F5:4', 'G5:4. F5:8 E5{vib}:2'],
      hall: { notes: '*Fm:1 | *Fdim:2 *Fm:2 | *Fm:1 | *Db:2 *C7:2 | *Bbm:1 | *Bbdim:2 *Bbm:2 | *Db:1 | *C7:1', vol: 0.9 },
      army: { snare: 'x.xx x.x. x.xx x.xx | x.xx x.x. x.xx xxxx', crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }) },
      alarm: { notes: ['.', '.', '.', 'F5:4 F5:4 G5:2', '.', '.', 'F5:4 Ab5:4 Db5:2', 'E5:4 G5:4 Bb5:2'] },
    } },

    // The whole skyline.
    B: { bars: 8, play: {
      brave: big, second: { notes: big, oct: -1 },
      beast: { notes: ['F2!^:4 C3^:4 F2!^:4 C3:8 Eb3', 'Ab2!^:4 Eb3^:4 Ab2!^:4 C3:8 Ab2', 'G2!^:4 Eb3^:4 G2!^:4 Bb2:8 G2', 'C3!:4 Bb2:8 G2 E2!:4 C2:4', 'Db3!^:4 Ab2^:4 Db3!^:4 Ab2:8 C3', 'Bb2!^:4 F2^:4 Bb2!^:4 Db3:8 Bb2', 'G2!^:4 Db3^:4 C3!^:4 G2:8 E2', 'F2!:4 F2:8 Ab2:8 B2:4 C3:4'], vol: 0.8 },
      under: 'F1 . F1 F1 F1 . F1 F1 | Ab1 . Ab1 Ab1 Ab1 . Ab1 Ab1 | G1 . G1 G1 G1 . G1 G1 | C2 . C2 C2 C2 . G1 E1 | Db2 . Db2 Db2 Db2 . Db2 Db2 | Bb1 . Bb1 Bb1 Bb1 . Bb1 Bb1 | G1 . G1 G1 C2 . C2 C2 | F1 . F1 F1 F1 . F1 F1',
      traffic: panic(bigChords), hall: { notes: '*Fm:1 | *Ab:1 | *Eb:1 | *C7:1 | *Db:1 | *Bbm:1 | *Gm7b5:2 *C7:2 | *Fm:1', vol: 1.1 },
      eek: at(8, { 4: 'r:2 E5+G5+Bb5!^:4 E5+G5+C6:4', 8: 'r:2 r:8 C5+F5+Ab5!^:8 C5+F5+Ab5:4' }),
      paws: { ...paws, crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }), tomL: at(8, { 4: '.... .... .... x...' }), tomH: at(8, { 4: '.... .... x... ....', 8: '.... .... x... ....' }), tomM: at(8, { 4: '.... .... ..x. ....', 8: '.... .... ..x. x...' }) },
      kit: { kick: 'x... x... x... x...', snare: '.... X... .... X... | .... X... .... X..x', ride: 'x.x. x.x. x.x. x.x.' }, army: { crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }), snare: at(8, { 4: '.... .... oxxx xxxX', 8: '.... .... oxxx xxxX' }) },
      litter: { snare: 'xoox ooxo oxoo xoxo', kick: 'x... x... x... x...', tomM: '..x. ..x. ..x. ..xx' },
      run: ['C6 Ab5 F5 Ab5 C6 F6 C6 Ab5', 'C6 Ab5 Eb5 Ab5 C6 Eb6 C6 Ab5', 'Bb5 G5 Eb5 G5 Bb5 Eb6 Bb5 G5', 'C6 G5 E5 G5 Bb5 E6 Bb5 G5', 'Db6 Ab5 F5 Ab5 Db6 F6 Db6 Ab5', 'Db6 Bb5 F5 Bb5 Db6 F6 Db6 Bb5', 'Db6 Bb5 G5 Bb5 C6 E6 C6 Bb5', motif('F5', 'minor', 'beat')].map((b, i) => (i === 7 ? b : b.split(' ').map((n) => `${n}:16 ${n}:16`).join(' '))),
    } },

    // A small red dot on the side of the town hall. It is quick. The kittens are quick too, one beat later.
    C: { bars: 8, play: {
      dot: ['Eb6:16 C6 Ab5 C6 Eb6:4 r:2', 'r:4 F5:16 Ab5 C6 F6 Ab6:4 r:4', 'Db6:16 F6 Bb5 Db6 Ab5:4 r:2', 'r:4 G5:16 Db6 Bb5 Eb6 G6:4 r:4', 'Ab6:16 Eb6 C6 Ab5 Eb5:4 r:2', 'r:4 Db6:16 C6 Ab5 F5 Db5:4 r:4', 'B5:16 C6 B5 Ab5 G5 Ab5 F5 G5 D5:4 r:4', 'E5:16 G5 Bb5 C6 E6 G6 Bb6 G6 C7:4 r:4'],
      eek: { notes: [motif('Ab4', 'major', 'bar'), 'Eb5:4 F5 Ab5:2', 'F5:4 Ab5 C6:2', 'B5:4 Ab5 G5:2', 'E5:2 G5:4 r:4'], vol: 0.75 },
      ooh: '*Ab:1 | *Fm:1 | *Bbm7:1 | *Eb7:1 | *Ab:1 | *Db:1 | *G7b9:1 | *C7:1',
      toes: ['Ab2 . Eb3 . Ab3 . Eb3 .', 'F2 . C3 . F3 . C3 .', 'Bb2 . F3 . Ab3 . F3 .', 'Eb2 . Bb2 . Eb3 . Bb2 .', 'Ab2 . Eb3 . Ab3 . Eb3 .', 'Db3 . Ab2 . F3 . Ab2 .', 'G2 . D3 . F3 . B2 .', 'C3 . G2 . E3 . Bb2 .'],
      beast: { notes: ['r:2 Ab2!^:4 r:4', 'r:2. F2!^:4', 'r:2 Bb2!^:4 r:4', 'r:2. Eb2!^:4', 'r:2 Ab2!^:4 r:4', 'r:2. Db3!^:4', 'r:2. G2!^:8 G2^:8', 'r:2. C3!^:8 C3^:8'], vol: 0.8 },
      paws: { kick: '.... .... X... .... | .... .... .... X...', hat: '.... .... ..xo o... | .... .... .... ..xx' },
      kit: { hat: 'o.o. o.o. o.o. o.o.', rim: '.... x... .... x...', kick: 'o... .... o... ....' },
      litter: { rim: 'xoox ooxo oxoo xoxo' },
    } },

    // The army has brought a tank. It has brought a second one. It is now holding them, and they are asleep.
    S: { bars: 4, play: {
      beast: ['C2!:4 r:4 C2!:4 r:4', 'E2!:4 r:4 G2!:4 r:4', 'F2!:4 G2:4 Ab2!:4 Bb2:4', 'C3!^:8 C3^:8 Db3!^:8 Db3^:8 E3!:4 r:4'],
      under: 'C2 C2 C2 C2 C2 C2 C2 C2 | C2 C2 C2 C2 C2 C2 C2 C2 | C2 C2 C2 C2 C2 C2 C2 C2 | C2 C2 C2 C2 C2 C2 . .',
      sirens: { notes: 'G4+Db5:1 | G4+E5:1 | Bb4+F5:2 Bb4+E5:2 | Bb4+E5+G5:2. r:4', vol: [0.6, 1.7] }, traffic: { notes: panic('C7 | C7b9 | C7 | C7b9').replace(/\. \*\S+ \*\S+ \*\S+$/, '. . . .'), vol: [0.7, 1.3] },
      brave: ['.', '.', motif('F4', 'minor', 'beat'), 'G5:8t Ab5 G5 Bb5:4 C6!{fall}:4 r:4'],
      eek: ['r:4 Db5:4 r:4 Db5:4', 'r:4 E5+Bb5:4 r:4 E5+Bb5:4', 'Db5+F5+Bb5:2 E5+G5+Bb5:2', 'G5+Bb5+C6!:2. r:4'],
      paws: { kick: 'X... .... X... .... | X... .... X... .... | X... x... X... x... | X.x. X.x. X... ....', hat: '..xo o... ..xo o... | ..xo o... ..xo o... | ..xx ..xx ..xx ..xx | xxxx xxxx xx.. ....', crash: '. | . | . | .... .... x... ....' },
      army: { snare: 'oooo oooo oooo oooo | oxoo oxoo oxoo oxoo | xoxo xoxo xoxo xoxo | xxxx xxxx X... ....' },
      litter: { snare: 'xoox ooxo oxoo xoxo | % | xxxx xxxx xxxx xxxx | xxxx xxxx X... ....' },
    } },

    // Up the radio tower, with the whole litter, and off the top.
    B2: { bars: 8, like: 'B', play: {
      eek: ['.', 'r:2 C5+Eb5+Ab5:2', 'r:2 Bb4+Eb5+G5:2', 'r:4 E5+G5+Bb5!^:4 E5+G5+C6:2', 'r:2 Ab5+C6:2', 'r:2 F5+Bb5:2', 'r:2 G5+Bb5:2', 'C5+F5+Ab5!:2. r:4'],
      ooh: { notes: '*Fm:1 | *Ab:1 | *Eb:1 | *C7:1 | *Db:1 | *Bbm:1 | *Gm7b5:2 *C7:2 | *Fm:1', vol: 1.2 }, floor: at(8, { 1: 'F1:1', 5: 'Db1:1' }),
      alarm: { notes: ['.', 'r:2 Ab5:4 Eb5:4', '.', 'r:2 E5:8 E5:8 G5:4', '.', 'r:2 F5:4 Bb5:4', '.', 'r:2 C5:8 C5:8 F5:4'] },
      beast: { notes: ['F2!^:4 C3^:4 F2!^:4 C3:8 Eb3', 'Ab2!^:4 Eb3^:4 Ab2!^:4 C3:8 Ab2', 'G2!^:4 Eb3^:4 G2!^:4 Bb2:8 G2', 'C3!:4 Bb2:8 G2 E2!:4 C2:4', 'Db3!^:4 Ab2^:4 Db3!^:4 Ab2:8 C3', 'Bb2!^:4 F2^:4 Bb2!^:4 Db3:8 Bb2', 'G2!^:4 Db3^:4 C3!^:4 G2:8 E2', 'F2!^:4 C2^:4 F2!^:4 r:4'], vol: 0.85 },
      brave: [...big.slice(0, 4), 'F5!:2 F5^:4 r:4'], second: { notes: [...big.slice(0, 4), 'F5!:2 F5^:4 r:4'], oct: -1 },
    } },

    // "Cut!" The city is made of cardboard, the sky has a door in it, and there is catering.
    T: { bars: 4, play: {
      model: { notes: [...riff.slice(0, 3), '.'], oct: 2 }, mew: '. | . | . | r:4 C5:4 r:2',
      toes: { notes: ['F3 . C3 . F3 . C3 .', 'F3 . B2 . C3 . F3 .', 'F3 . C3 . F3 . C3 .', '.'], vol: 0.9 },
      uke: '. *Fm^ . *Fm^ . *Fm^ . *Fm^ | . *Fdim^ . *Fdim^ . *Fm^ . *Fm^ | . *Fm^ . *Fm^ . *Fm^ . *Fm^ | .',
      box: { kick: 'x... x... x... x... | % | % | .', snare: '.... x... .... x... | % | % | .', hat: 'x.o. x.o. x.o. x.o. | % | % | .', bell: '. | . | . | x... .... .... ....' },
      // ... which would be all, if one of them had not been standing right behind the wall the whole time
      beast: '. | . | . | r:2 C2!:4 E2!:4', paws: { kick: '. | . | . | .... .... X... X...', hat: '. | . | . | .... .... ..xx ..xx' }, army: { snare: '. | . | . | .... .... oxxx xxxX' }, eek: '. | . | . | r:2 r:8 E5+G5+Bb5!:4.',
      litter: { rim: 'xoox ooxo oxoo xoxo' }, run: { notes: [motif('F5', 'minor', 'beat'), '.', motif('F5', 'minor', 'beat'), '.'], vol: 0.8 },
    } },
  },
  intro: 'I',
  form: 'A A2 B C S B2 T',
});
