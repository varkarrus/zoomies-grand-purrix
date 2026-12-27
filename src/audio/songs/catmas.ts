// The Night Before Catmas: "Tinsel Is Not Food". 11:58 pm, the fire is low, and somebody small is looking up at the Tree.
//
// Idea: "'Twas the night before Catmas, when all through the house" gallops short-short-long, four times a line, and so does the Zoomies
// motif. So the tune is the poem: one line is two bars and once through the motif (F G Bb' | F G D' | C' Bb G | F), eight bars are a verse,
// and at "not a creature was stirring, except ..." the band stops dead and something stirs: a mouse, a trombone, the culprit. The bridge
// warms its paws on one major chord after another (Gb, Db, Ab, Eb), each a step nearer home. Then, on the very last note of the tune, the
// lights go out. In the dark somebody climbs the Tree, to the motif in minor, a minor third higher for every branch, up to the star. The
// lights come back a whole tone higher with everybody playing, and the motif rings out over the top of it all, slow and enormous, in bells.
import { motif, rep, shift, song } from '../sequencer.ts';

export const up = (bars: string[], semitones: number): string[] => bars.map((bar) => shift(bar, semitones));
/** Close harmony: `chords` has the notes to add under every note of the tune, in order. */
export const harmonise = (tune: string[], chords: string): string[] => { const c = chords.split(' '); let i = 0; return tune.map((bar) => bar.replace(/[A-G][b#]?\d/g, (n) => `${c[i++]}+${n}`)); };
/** Four to the bar on the guitar, chunk CHUNK chunk CHUNK, for bars of one or two chords. */
export const chunk = (changes: string): string[] => changes.split(' | ').map((bar) => { const c = bar.split(' '); return [0, 1, 2, 3].map((b) => `*${c[(b * c.length) >> 2]}^@${b % 2 ? 94 : 68}`).join(' '); });

// The verse, line by line.
const opening = ['Bb4:4 F4:8 G4:8 D5:4 C5:8 Bb4:8', 'G4:4 Bb4:8 F4:4. Bb4:8 C5:8', 'D5:4 Bb4:8 C5:8 F5:4 Eb5:8 D5:8', 'C5!^:4 r:2 D5:8 Eb5:8'];
export const verse = [...opening, 'G5:4. F5:8 Eb5:8 D5:4.', 'Gb5:4. F5:8 Eb5:8 C5:4.'], louder = [...opening, 'Bb5:4. G5:8 F5:8 D5:4.', 'Bb5:4. Gb5:8 F5:8 C5:4.'];
export const ask = ['F5:4 D5:8 Bb4:8 Eb5:4. D5:8', '-:2 r:4 F4:8 G4:8'], answer = ['F5:4 D5:8 Bb4:8 C5:4. Bb4:8', '-:2. r:4'], dark = ['F5:4 D5:8 Bb4:8 C5{fall}:2', '-:4 r:2.'];
export const openingChords = 'D4+F4+G4 G3+Bb3+D4 Bb3+D4+F4 F4+Ab4+B4 Eb4+G4+A4 D4+F4+G4 Bb3+C4+Eb4 C4+Eb4+G4 A3+C4+Eb4 D4+F4+G4 Eb4+F#4+A4 '
  + 'F4+G4+Bb4 D4+F4+G4 Eb4+F#4+A4 Ab4+B4+D5 F#4+A4+C5 F4+Ab4+B4 Eb4+G4+Bb4 F4+Ab4+Bb4 F#4+A4+C5 ';
export const verseChords = `${openingChords}Bb4+C5+Eb5 Ab4+B4+D5 G4+Bb4+C5 F4+G4+Bb4 Bb4+C5+Eb5 Ab4+B4+D5 F#4+Bb4+C5 Eb4+Gb4+Bb4 `;
export const louderChords = `${openingChords}C5+Eb5+G5 Bb4+C5+Eb5 Ab4+B4+D5 F4+G4+Bb4 C5+Eb5+Gb5 Bb4+C5+Eb5 Ab4+B4+D5 Eb4+Gb4+Bb4 `;
export const askChords = 'G4+Bb4+D5 F4+G4+Bb4 D4+F4+G4 F4+A4+B4 E4+G4+Bb4', answerChords = 'G4+Bb4+D5 F4+G4+Bb4 D4+F4+G4 Eb4+Gb4+A4 D4+F4+G4';
const inC = [...louder, ask[0], '-:2 r:2'];
const trot = [...chunk('Bb6 G7b9 | Cm7 F9 | Bb6 G7b9'), '*Cm7!^ . . *Bb9^', ...chunk('Eb6 | Ebm6')];
const walk = ['Bb1 C2 D2 B1', 'C2 Eb2 F2 A2', 'D2 F2 G2 B2', 'C3!^ . . Bb2', 'Eb3 D3 C3 Bb2', 'Ab2 Bb2 C3 Gb2'];
const comp = ['*Bb69:4. *G7b9:8 -:4 r:4', 'r:8 *Cm9:4. *F13:4. r:8', '*Bb69:4. *G7b9:8 -:4 r:4', '*Cm9!^:4 r:2 *Bb9^:4', 'r:4 *Eb69:4. *Eb69^:8 r:4', 'r:4 *Ebm69:4. *Ab13^:8 r:4'];
const comp2 = ['*Bb69^:4 r:8 *G7b9:4. *Cm9^:4', 'r:4 *Cm9^:4 r:8 *F13:4.', 'r:8 *Bb69^:8 r:4 *G7b9:4. *Cm9:8', '*Cm9!^:4 r:2 *Bb9^:4', '*Eb69:4. *Eb69:4. *Eb69^:4', 'r:8 *Ebm69:4. *Ab13:4. r:8'];
// The bridge, by the fire. Twice the seventh settles down on the root and sinks back into the cushions, the third time it gets up.
export const hearth = ['Bb4:2. Db5:4', 'F5:4. Gb5:8 Db5:2', 'F4:2. Ab4:4', 'C5:4. Db5:8 Ab4:2', 'C5:2. Eb5:4', 'G5:4. Ab5:8 Bb5:2', 'G5:4 Eb5:4 D5:2', 'C5:2. r:4'];
// The climb: one branch is four bars of tiptoe.
const branch = ['D4:4 F4:4 G4:2', 'D4:4 F4:4 Bb4:2', 'A4:4 G4:4 F4:2', 'D4:2. r:4'], hop = ['D4:8 F4:8 G4:4 D4:8 F4:8 Bb4:4', 'A4:8 G4:8 F4:4 D4:4. r:8'];
const tiptoe = ['. Bb3+D4^ . Bb3+D4^', '. Bb3+D4^ . G3+D4^', '. G3+C#4^ . G3+C#4^', '. F#3+C4^ . C4+Eb4^'];

export default song({
  id: 'catmas', title: 'Tinsel Is Not Food',
  bpm: 180, swing: 0.62, key: 'Bb major', space: 'club', reverb: 1.15,
  tracks: {
    // rhythm section
    kit: { kit: 'brush', vol: 1.1 },
    sticks: { kit: 'funk', vol: 0.85 },
    big: { kit: 'orchestra', vol: 0.8, fx: { hp: 36 } },
    sleigh: { kit: 'brush', vol: 1.4 },
    clock: { kit: 'brush', vol: 0.9, stem: 'music', rev: 0.3 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    gtr: { inst: 'jazzGuitar', vol: 0.42, pan: -0.42, voicing: 'shell', range: 'C3 C4' },
    piano: { inst: 'piano', vol: 0.42, pan: 0.32, voicing: 'rootless', range: 'C3 C5', vel: 82 },
    // colours
    cel: { inst: 'celesta', vol: 0.6, pan: 0.42 },
    mouse: { inst: 'xylophone', vol: 0.75, pan: 0.55 },
    bone: { inst: 'trombone', vol: 0.65, pan: -0.3 },
    hits: { inst: 'brass', vol: 0.55, pan: 0.2 },
    toes: { inst: 'pizzicato', vol: 0.75, pan: -0.25 },
    shiver: { inst: 'tremoloStrings', vol: 0.5, pan: 0.2 },
    fuse: { inst: 'downer', vol: 0.5 },
    cat: { inst: 'meow', vol: 0.8, pan: 0.1 },
    // tunes
    clar: { inst: 'clarinet', vol: 1.1, stem: 'lead', pan: -0.06 },
    frost: { inst: 'celesta', vol: 0.6, stem: 'lead', pan: 0.12 },
    reeds: { inst: 'sax', vol: 0.42, stem: 'lead', pan: -0.18 },
    tp: { inst: 'trumpet', vol: 0.9, stem: 'lead' },
    sly: { inst: 'mutedTrumpet', vol: 1.1, stem: 'lead', pan: 0.1 },
    shout: { inst: 'brass', vol: 0.5, stem: 'lead', pan: 0.14 },
    str: { inst: 'strings', vol: 0.75, stem: 'lead', pan: -0.1 },
    horn: { inst: 'horn', vol: 0.75, stem: 'lead', pan: 0.12 },
    chimes: { inst: 'tubularBells', vol: 0.7, stem: 'lead', pan: 0.2 },
    // last lap: the tree is falling
    jing: { kit: 'orchestra', vol: 1, stem: 'final' },
    ice: { inst: 'glockenspiel', vol: 0.5, stem: 'final', pan: 0.35 },
    pip: { inst: 'tinWhistle', vol: 0.75, stem: 'final', pan: -0.3 },
  },
  sections: {
    // Hark. (The motif as a fanfare, and a semitone slip on the polished floor.)
    I: { bars: 4, play: {
      shout: ['F4+A4+C5:8 F4+Bb4+D5:8 A4+C5+F5:4 F4+A4+C5:8 F4+Bb4+D5:8 C5+F5+A5!:4', 'Bb4+D5+G5:8 A4+C5+F5:8 F4+Bb4+D5:4 Eb4+A4+C5!:4. r:8', 'r:4 Eb4+A4+D5!^:4 r:4 E4+Bb4+Eb5!^:4', 'Eb4+A4+D5!!^:4 r:2.'],
      tp: ['C5:8 D5:8 F5:4 C5:8 D5:8 A5!:4', 'G5:8 F5:8 D5:4 C5!:4. r:8', '. | .'], clar: '. | . | . | r:2. F4:8 G4:8',
      chimes: 'F4:2 F4:2 | r:1 | D5:2 Bb4:2 | r:1', bone: ['F3:4. F3:8 F3:4. F3:8', 'F3:4. F3:8 F3!:4. r:8', 'r:4 F3!^:4 r:4 Gb3!^:4', 'F3!!^:4 r:2.'],
      bass: ['F2:4. F2:8 F2:4. F2:8', 'F2:4. F2:8 F2:4 C2:4', 'F1:4 F2!^:4 F1:4 Gb2!^:4', 'F2!!^:4 r:2.'], piano: ['*F6:4. *F6^:8 r:2', 'r:4 *F6^:4 *F9!:4. r:8', 'r:4 *F13!^:4 r:4 *Gb13!^:4', '*F13!^:4 r:2.'],
      cel: '. | . | . | r:4 F6:8t C6:8t A5:8t Eb6:8t C6:8t A5:8t r:4',
      sleigh: { sleigh: 'XoxxXoxx | XoxxXoxx | XoxxXoxx | X.......' }, big: { kick: 'X . . . | . . x . | . x . x | X . . .', crash: 'X . . . | . | . | x . . .' },
      sticks: { snare: 'xxX.xxX. | xxX.X..o | ..X.x[xx]X. | X..o..xx', kick: '..x...x. | ..x.x... | ..x...x. | x.......', ride: 'x.xx x.xx | x.xx x.xx | x.xx x.xx | . . . .', tomH: '. | . | . | ...x....', tomM: '. | . | . | ....x...', tomL: '. | . | . | .....x..' },
    } },

    // 'Twas the night before Catmas.
    A: { bars: 8, play: {
      clar: [...verse, ...ask], frost: up([...verse, ...ask], 12),
      cel: ['.', 'r:2 A5:8t C6:8t Eb6:8t D6:4', '. | .', 'r:2. Bb5:8 D6:8', 'r:2. Bb5:8 Eb6:8', '.', 'r:4 r:8 D6^:8 Eb6^:4 r:4'], mouse: ['. | . | .', 'r:4 r:8 C6:16 D6:16 Eb6:16 E6:16 F6:16 G6^:16 r:4', rep(4, '.')],
      hits: { notes: [rep(7, '.'), 'r:4 r:8 E4+Bb4+D5^:8 Eb4+A4+D5!^:4 r:4'], vol: 0.8 },
      gtr: [...trot, ...chunk('Bb6 G7#5 | C9 F13')], piano: [...comp, '*Bb69:4. *G7#5:8 -:4 r:4', 'r:4 r:8 *C9^:8 *F13!^:4 r:4'],
      bass: ['Bb1:2 G2:4. B1:8', 'C2:2 F2:4 A1:4', 'D2:2 G2:4. B1:8', 'C2!^:4 r:2 Bb1:4', 'Eb2:2 Bb1:4 D2:4', 'Eb2:2 Ab2:4 Gb2:4', 'F2:2 G2:4. B1:8', 'C2:4 E2:4 F2:4 A1:4'],
      kit: { swish: 'x . x . | x . x . | x . x . | x . . . | x . x . | x . x . | x . x . | x . x .', phat: '. x . x | . x . x | . x . x | . . . x | . x . x | . x . x | . x . x | . x . x', kick: 'o . o . | o . o . | o . o . | x . . . | o . o . | o . o . | o . o . | o . x .', snare: '........ | .....o.o | ........ | x....... | ........ | .....o.. | ....o... | ...ox.oo' },
      sleigh: { sleigh: 'x.xox.xo | x.xox.xx | x.xox.xo | X.....xx | x.xox.xo | x.xox.xx | x.xox.xo | x.xXX.xx' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x | . x . x | . x . x | . . . x' }, ice: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '.', motif('Bb5', 'major', 'beat')],
    } },

    // The second verse, for clarinet and four saxophones in soft slippers.
    A2: { bars: 8, play: {
      clar: [...verse, ...answer], reeds: harmonise(up([...verse, ...answer], -12), verseChords + answerChords),
      hits: ['.', 'r:2 E4+Bb4+Eb5:8 Eb4+A4+D5!^:8 r:4', '.', 'Eb4+G4+Bb4!^:4 r:2.', '.', 'r:2. r:8 Gb4+C5+F5!^:8', '.', 'r:4 r:8 D4+G4+Bb4^:8 r:4 F4+B4+Eb5!:4'],
      bone: ['.', '.', '.', 'r:4 F3:8 >C4{fall}:4. r:4', 'G3:2. r:4', 'Gb3:2. r:4', 'F3:2 Eb3:2', 'D3:2 r:4 Ab3:4'], cel: ['. | . | . | . | .', 'r:2. Bb5:8 Eb6:8', '.', 'r:4 r:8 Bb5:8 D6:8 F6:8 r:4'],
      gtr: [...trot, ...chunk('Bb6 F7b9'), '*Bb6^@68 *Bb6^@94 *Bb6^@68 *Db9^@94'], piano: [...comp2, '*Bb69:4. *F7b9:4. r:4', '*Bb69^:4 r:2 *Db9!:4'],
      bass: [...walk, 'F2 D2 F2 A1', 'Bb1 D2 F2 Ab2'],
      kit: { ride: 'x.xx x.xx | x.xx x.xx | x.xx x.xx | X... .... | x.xx x.xx | x.xx x.xx | x.xx x.xx | x.xx x.xx', phat: '. x . x | . x . x | . x . x | . . . x | . x . x | . x . x | . x . x | . x . x', kick: 'o o o o | o o x o | o o o o | X . . . | o o o o | o o o o | o o o o | o o o x', snare: '....o..o | .....x.o | ..o..o.. | X......o | ....o..o | .o.....X | ..o..o.. | ...x..xX', crash: ['x . . .', rep(7, '.')] },
      sleigh: { sleigh: 'x.xXx.xX | x.xXx.xX | x.xXx.xx | X.....xx' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x | . x . x | . x . x | . . . x' }, ice: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '.', motif('Bb5', 'major', 'beat')],
    } },

    // The bridge: four chords to warm your paws on.
    B: { bars: 8, play: {
      str: hearth, horn: up(hearth, -12), tp: [rep(7, '.'), 'r:2. F4:8 G4:8'],
      cel: ['.', 'r:2 Bb5:8t Db6:8t Eb6:8t F6:4', '.', 'r:2 F5:8t Ab5:8t Bb5:8t C6:4', '.', 'r:2 C6:8t Eb6:8t F6:8t G6:4', '.', 'r:2 A5:8t C6:8t Eb6:8t Gb6:8 F6:8'],
      reeds: { notes: ['r:4 Db4+F4+Ab4:2.', '-:2 r:2', 'r:4 Ab3+C4+Eb4:2.', '-:2 r:2', 'r:4 Eb4+G4+Bb4:2.', '-:2 r:2', 'r:4 D4+G4:2.', 'Eb4+G4:2 Eb4+Gb4:4 r:4'], vol: 0.7 },
      gtr: chunk('Gbmaj7 | Gb6 | Dbmaj7 | Db6 | Abmaj7 | Ab6 | Ebmaj7 Cm7 | F9sus4 F7b9'), piano: ['*Gbmaj9:4. *Gbmaj9^:8 r:2', 'r:4 *Gb69^:4 r:2', '*Dbmaj9:4. *Dbmaj9^:8 r:2', 'r:4 *Db69^:4 r:2', '*Abmaj9:4. *Abmaj9^:8 r:2', 'r:4 *Ab69^:4 r:2', '*Ebmaj9:4. *Ebmaj9:8 -:4 r:4', 'r:8 *F9sus4:4. *F7b9:4. r:8'],
      bass: ['Gb2 F2 Eb2 Db2', 'Gb2 Ab2 Bb2 D2', 'Db2 Eb2 F2 Ab2', 'Bb2 Ab2 F2 A2', 'Ab2 G2 F2 Eb2', 'Ab2 C3 Eb3 E3', 'Eb3 D3 C3 G2', 'F2 C2 Eb2 A1'],
      kit: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'o o o o', snare: '........ | ....o..o | ........ | ..o..o.. | ........ | ....o..o | ..o..... | ..o.x.xX' }, sleigh: { sleigh: 'x...x... | x...x.xo' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, ice: ['.', motif('Gb5', 'major', 'beat'), '.', motif('Db5', 'major', 'beat'), '.', motif('Ab5', 'major', 'beat'), '. | .'],
    } },

    // The third verse, and everybody knows how it ends.
    A3: { bars: 8, play: {
      tp: [...louder, ...dark], shout: harmonise([...louder, ...dark], louderChords + answerChords),
      str: ['D6:2 B5:2', 'C6:2 A5:2', 'Bb5:2 B5:2', 'C6!^:4 r:2.', 'G5:1', 'Gb5:2 Eb5:2', 'D6:2 Eb6{fall}:2', '-:4 r:2.'], clar: ['.', 'r:4 r:8 F5:16 G5:16 A5:16 Bb5:16 B5:16 C6:16 r:4', '. | .', 'r:2 r:8 Bb4:16 D5:16 Eb5:16 F5:16 G5:16 A5:16', 'Bb5:2 r:2', '. | .'],
      cat: '. | . | . | r:4 r:8 C5{scoop}:4. r:4 | . | . | . | .', bone: ['Bb3:2 Ab3:2', 'G3:2 Eb3:2', 'D3:2 F3:2', 'G3!^:4 r:2 Ab3:4', 'G3:2. r:4', 'Gb3:2. r:4', 'F3:2 Eb3{fall}:2', '-:4 r:2.'],
      gtr: [...trot, ...chunk('Bb6 F7b9'), '.'], piano: [...comp2, '*Bb69:4. *F7b9:8 -:2', '-:4 r:2.'], bass: [...walk, 'F2:4 D2:4 F2{fall}:2', '-:4 r:2.'], fuse: [rep(7, '.'), 'C7:1'],
      kit: { ride: 'x.xx x.xx | x.xx x.xx | x.xx x.xx | X... .... | x.xx x.xx | x.xx x.xx | x.xx x... | . . . .', phat: '. x . x | . x . x | . x . x | . . . x | . x . x | . x . x | . x . . | . . . .', kick: 'o o o o | o o x o | o o o o | X . . . | o o o o | o o o o | o o x . | X . . .', snare: '..x...x. | ..x..ox. | ..x...x. | X.....xX | ..x...x. | ..x..ox. | ..x.X... | ........', crash: ['X . . .', rep(7, '.')] },
      sleigh: { sleigh: 'X.xXX.xX | X.xXX.xX | X.xXX.xx | X.....xx | X.xXX.xX | X.xXX.xX | X.xXX... | X.......' },
      jing: { sleigh: 'xxxxxxxx | xxxxxxxx | xxxxxxxx | X....... | xxxxxxxx | xxxxxxxx | xxxxx... | ........', tamb: '. x . x | . x . x | . x . x | . . . x | . x . x | . x . x | . x . . | . . . .' }, ice: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '. | .'],
    } },

    // Who turned off the lights? Something is going up the Tree, and it is not Santa Claws.
    C: { bars: 16, play: {
      clock: { woodH: [rep(8, 'x . . .'), rep(4, 'x . x .'), rep(2, 'x.x.x.x.'), '. | .'], woodL: [rep(8, '. . x .'), rep(4, '. x . x'), rep(2, '.x.x.x.x'), '. | .'], guiro: [rep(15, '.'), 'r . . .'] },
      clar: { notes: [...branch, 'r:2 D4{trill}:2', '-:2 r:2', 'r:2 E4{trill}:2', '-:4 r:2.', ...up(hop, 6), ...up(hop, 9), 'D5:8 F5:8 G5:4 D5:8 F5:8 Bb5:4', '. | .', 'r:2. G4:8 A4:8'], vol: [0.6, 0.5, 0.8, 1, 1] },
      sly: [rep(4, '.'), ...up(branch, 3), ...up(hop, 6), ...up(hop, 9), 'D5:8 F5:8 G5:4 D5:8 F5:8 Bb5:4', '. | . | .'], frost: [rep(4, '.'), ...up(branch, 15), ...up(hop, 18), ...up(hop, 21), ...up(hop.slice(0, 1), 24), 'A5:8 Bb5:8 B5:8 C6:8 C#6:8 D6:8 Eb6:8 E6:8', 'G6:8 F6:8 D6:8 C6:8 A5:8 F5:8 D5:8 C5:8', '.'],
      str: [rep(12, '.'), 'D5:8 F5:8 G5:4 D5:8 F5:8 Bb5:4', 'A5:8 Bb5:8 B5:8 C6:8 C#6:8 D6:8 Eb6:8 E6:8', 'F6{vib}:1', '.'], chimes: [rep(14, '.'), 'G4:1', '.'], tp: [rep(15, '.'), 'r:2. G4:8 A4:8'],
      toes: { notes: [...tiptoe, ...up(tiptoe, 3), '. E4+G#4^ . E4+G#4^ . E4+G#4^ . E4+G#4^', '. F#4+A4^ . F#4+A4^ . F#4+C5^ . F#4+C5^', '. G4+B4^ . G4+B4^ . G4+B4^ . G4+B4^', '. A4+C5^ . A4+C5^ . A4+D#5^ . A4+D#5^', '. Bb4+D5^ . Bb4+D5^ . Bb4+D5^ . Bb4+D5^', '. B4+D5^ . C5+Eb5^ . C#5+E5^ . D5+F5^', '. | .'], vol: [0.5, 0.7, 1, 1.1] },
      shiver: { notes: [rep(8, '.'), 'C#4+E4+G#4:1', 'F#4+A4+C#5:2 F#4+G#4+C5:2', 'E4+G4+B4:1', 'A4+C5+E5:2 A4+B4+D#5:2', 'G4+Bb4+D5:1', 'B4+D5+F5:1', 'G4+C5+D5+F5+A5:1', '.'], vol: [0.3, 0.3, 0.6, 1.5] },
      bass: { notes: ['G2^ . D2^ .', 'Eb2^ . Bb1^ .', 'A1^ . E2^ .', 'D2^ . F#2^ .', 'Bb1^ . F2^ .', 'Gb2^ . Db2^ .', 'C2^ . G2^ .', 'F2^ . A1^ .', 'C#2^ G#2^ C#2^ E2^', 'D#2^ A2^ G#2^ C2^', 'E2^ B2^ E2^ G2^', 'F#2^ C3^ B2^ D#2^', 'G2^ D3^ G2^ Bb2^', 'B2 C3 C#3 D3', 'G1:1', '.'], vol: [0.6, 0.8, 1, 1] },
      cat: [rep(15, '.'), 'r:4 r:8 G5{scoop}:4. r:4'],
      kit: { kick: [rep(8, 'o . . .'), rep(4, 'o . o .'), 'x x x x', 'xxxx xxxx', 'X . . .', '. . . .'], swish: [rep(8, '. . x .'), rep(4, 'x . x .'), '. | . | . | .'], snare: [rep(12, '.'), 'o.o.o.oo', 'xxxxXXXX', '.', '......xX'] }, sleigh: { sleigh: [rep(7, '.'), '. . X .', rep(6, '.'), '. | ......xX'] },
      big: { tomL: [rep(13, '.'), 'oooo xxxx', 'X...', '.'] },
      ice: [rep(8, '.'), ...up(hop, 18), ...up(hop, 21), ...up(hop.slice(0, 1), 24), '. | . | .'],
    } },

    // Lights! The fourth verse, a whole tone up, with every joke at once. And then the motif, slow, in bells.
    D: { bars: 16, play: {
      tp: [...up(inC, 2), 'G4 A4 C5 -', 'G4 A4 E5 -', 'D5 C5 A4 -', 'G4:2. r:4', 'E5 F5 G5 -', 'G5 A5 - -', 'A5 A5 F#5 -', 'E5:2. r:4'],
      shout: [...up(harmonise(inC, louderChords + askChords), 2), 'C4+E4+G4 C4+F4+A4 E4+G4+C5 -', 'C4+E4+G4 C4+E4+A4 G4+Bb4+E5 -', 'F4+A4+D5 F4+A4+C5 C4+F4+A4 -', 'C4+F4+G4:2. r:4', 'G4+C5+E5 A4+C5+F5 G4+C5+G5 -', 'C#5+E5+G5 C#5+E5+A5 C#5+G5+A5 -', 'C5+F#5+A5 C5+E5+A5 A4+C5+F#5 -', 'G4+B4+E5:2. r:4'],
      str: ['C6:2 C#6:2', 'D6:2 B5:2', 'C6:2 C#6:2', 'D6!^:4 r:2.', 'A5:1', 'Ab5:2 F5:2', 'C6:2 C#6:2', 'D6:2 B5:2', 'G4+G5 A4+A5 C5+C6 -', 'G4+G5 A4+A5 E5+E6 -', 'D5+D6 C5+C6 A4+A5 -', 'G4+G5:2. r:4', 'G5 A5 C6 -', 'G5 A5 E6{vib} -', 'D6 C6 A5 -', 'G5:2. r:4'],
      chimes: [rep(8, '.'), 'G4 . C5 .', 'G4 . E5 .', 'D5 . . .', 'G4 . . .', 'G4 . C5 .', 'G4 . E5 .', 'D5 . . .', 'G4 . . .'],
      horn: [rep(8, '.'), 'G3 A3 C4 -', 'G3 A3 E4 -', 'D4 C4 A3 -', 'Ab3:2. r:4', 'G3 A3 C4 -', 'G3 A3 E4 -', 'D4 C4 A3 -', 'G3:2. r:4'],
      clar: [...up(inC, 2), 'r:8 G5:8 E5:8 G5:8 C6:4 G5:8 E5:8', 'r:8 G5:8 C6:8 G5:8 E5:4 D5:8 Bb4:8', 'A4:8 C5:8 D5:8 F5:8 A5:4 F5:8 D5:8', 'F5:4. D5:8 C5:8 Bb4:8 C5:8 D5:8', 'E5:8 G5:8 C6:8 G5:8 E5:4 C5:8 E5:8', 'G5:4. E5:8 C#5:8 E5:8 G5:8 Bb5:8', 'A5:4 F#5:8 D5:8 E5:8 F#5:8 A5:8 C6:8', 'B5:4 A5:8 G5:8 D5:4 r:4'],
      mouse: ['. | . | .', 'r:4 r:8 D6:16 E6:16 F6:16 F#6:16 G6:16 A6^:16 r:4', rep(12, '.')], cat: ['. | . | .', 'r:2 r:8 A5{scoop}:4 r:8', rep(12, '.')],
      bone: ['C4:2 Bb3:2', 'A3:2 F3:2', 'E3:2 G3:2', 'A3!^:4 G3:8 >D4{fall}:4. r:4', 'A3:2. r:4', 'Ab3:2. r:4', 'G3:2 F3:2', 'E3:2 F3:2', rep(8, '.')],
      gtr: [...up(trot, 2), ...chunk('C6 A7#5 | D9 G13 | C6 | C6 C9 | F6 | Fm6 | C6 | A7 | D9 | G13')], piano: [...up(comp2, 2), '*C69:4. *A7#5:4. r:4', '*D9:4. *G13:4. r:4', '*C69:4. *C69^:8 r:2', 'r:2 *C9:4. r:8', '*F69:4. *F69^:8 r:2', 'r:4 *Fm6:4. *Fm6^:8 r:4', '*C69:4. *C69^:8 r:2', 'r:4 *A7:4. *A7^:8 r:4', '*D9:4. *D9^:8 r:2', 'r:4 *G13:4. *G13^:8 r:4'],
      bass: [...up(walk, 2), 'G2 E2 A2 C#2', 'D2 F#2 G2 B1', 'C2 D2 E2 G2', 'E2 G2 Bb2 E2', 'F2 G2 A2 C3', 'F2 Ab2 C3 D3', 'G2 C3 E3 G2', 'A2 C#3 E3 G2', 'D3 C3 A2 F#2', 'G2 F2 D2 B1'],
      sticks: { ride: ['x.xx x.xx | x.xx x.xx | x.xx x.xx | X... ....', rep(12, 'x.xx x.xx')], phat: ['. x . x | . x . x | . x . x | . . . .', rep(12, '. x . x')], kick: ['x.o.x.o. | x.o.x.ox | x.o.x.o. | X....... | x.o.x.o. | x.o.x.ox | x.o.x.o. | x.oxx.o.', 'x.o.x.o. | x.o.x.ox | x.o.x.o. | x.o.x.ox | x.o.x.o. | x.o.x.ox | x.o.x.o. | x.oxx.xx'], snare: ['..X...X. | ..X..oX. | ..X...Xo | X.....xX | ..X...X. | ..X..oX. | ..X...X. | ..Xx.xXx', '..X...X. | ..X..oX. | ..X...Xo | ..Xo.xX. | ..X...X. | ..X..oX. | ..X...Xx | X.xxxxXX'], crash: ['X . . .', rep(7, '.'), 'X . . .', rep(3, '.'), 'X . . .', rep(3, '.')] },
      big: { kick: ['X . . .', rep(7, '.'), 'X . . .', '.', 'x . . .', '.', 'X . . .', '.', 'x . . .', '.'], crash: ['X . . .', rep(7, '.'), 'X . . .', rep(3, '.'), 'X . . .', rep(3, '.')], tomL: [rep(7, '.'), '....xxxX', rep(7, '.'), '....xxxX'] },
      sleigh: { sleigh: ['XoxXXoxX | XoxXXoxX | XoxXXoxx | X.....xx', rep(12, 'XoxXXoxX')] },
      jing: { sleigh: ['xxxxxxxx | xxxxxxxx | xxxxxxxx | X.......', rep(12, 'xxxxxxxx')], tamb: ['. x . x | . x . x | . x . x | . . . x', rep(12, '. x . x')] },
      ice: ['.', motif('C6', 'major', 'beat'), '. | . | .', motif('F5', 'minor', 'beat'), '.', motif('C6', 'major', 'beat'), rep(3, `${motif('C6', 'major', 'beat')} | .`), motif('C6', 'major', 'beat'), '.'],
      pip: [rep(8, '.'), 'r:8 G6:8 E6:8 G6:8 C7:4 G6:8 E6:8', 'r:8 G6:8 C7:8 G6:8 E6:4 D6:8 Bb5:8', 'A5:8 C6:8 D6:8 F6:8 A6:4 F6:8 D6:8', 'F6:4. D6:8 C6:8 Bb5:8 C6:8 D6:8', 'E6:8 G6:8 C7:8 G6:8 E6:4 C6:8 E6:8', 'G6:4. E6:8 C#6:8 E6:8 G6:8 Bb6:8', 'A6:4 F#6:8 D6:8 E6:8 F#6:8 A6:8 C7:8', 'B6:4 A6:8 G6:8 D6:4 r:4'],
    } },

    // And to all a good night. (Again!)
    T: { bars: 4, play: {
      shout: 'E4+G4+A4+C5!!^:4 r:2. | . | . | .', clar: 'r:2 E5:2 | Eb5:1 | D5:1 | C5:2 r:4 F4:8 G4:8', frost: { notes: 'r:2 E6:2 | Eb6:1 | D6:1 | C6:2 r:4 F5:8 G5:8', vol: 0.8 },
      cel: 'r:4 G5:8 C6:8 E6:4 G6:4 | r:4 G5:8 Bb5:8 C6:4 G6:4 | r:4 F5:8 G5:8 C6:4 Eb6:4 | r:2 A5:8t C6:8t Eb6:8t Gb6:8 F6:8',
      reeds: { notes: 'r:2 E4+G4+A4:2 | Eb4+G4+Bb4:1 | Eb4+G4+Bb4:1 | Eb4+Gb4+A4:2 r:2', vol: 0.8 },
      bass: 'C2!^:4 r:4 C2:4 G2:4 | C2:2 Bb1:4 G1:4 | F2:2 C2:2 | F2 Eb2 C2 A1', gtr: ['*C6!^ . *C6^@68 *C6^@94', ...chunk('Cm7 | F9sus4 | F7b9')], piano: '*C69!^:4 r:2. | . | *F9sus4:4. *F9sus4^:8 r:2 | r:8 *F7b9:4. *F7b9^:4 r:4',
      kit: { swish: '. . x . | x . x . | x . x . | x . x .', phat: '. x . x', kick: 'X . o . | o . o . | o . o . | o . o .', snare: 'X....... | .....o.o | ..o..... | ..o.x.xX', crash: 'X . . . | . | . | .' },
      big: { crash: 'X . . . | . | . | .', kick: 'X . . . | . | . | .' }, sleigh: { sleigh: 'X.xox.xo | x.xox.xx' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, ice: ['. | .', motif('Bb5', 'major', 'beat'), '.'],
    } },
  },
  intro: 'I',
  form: 'A A2 B A3 C D T',
});
