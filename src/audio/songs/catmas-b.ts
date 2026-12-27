// Boxing Day: "Batteries, Regrettably, Included". Everybody would like it to be quiet. Somebody got a keyboard.
//
// Idea: the carol, the morning after. The clarinet still swings, but late; the piano has a blanket on, the trumpet an ice pack in its bell.
// Under them runs the demo rhythm of a brand-new toy keyboard: dead straight, knows three kinds of chords, and nobody finds the button.
//   A    BOSSA. Where the carol stops dead because not a creature was stirring, the keyboard stirs.
//   A2   Wrong button: DISCO. Four accordions, very softly, so as not to encourage it.
//   P    The plug! Two bars of the most beautiful silence of the year. Then it goes beep, because it has batteries, too.
//   B    WALTZ, in three, under a tune in four. They meet every three bars and look away.
//   D    DEMO. It has heard the carol often enough now and would like to show everybody how it goes. In a higher key.
//   E    If you cannot beat it: the whole band, and the motif in bells over the top, slow and enormous, like last night.
//   T    The batteries go flat. So does the keyboard, by exactly a whole tone, which is how we get home to B flat. Found some new ones!
import { arrange } from '../arrange.ts';
import { motif, rep, song } from '../sequencer.ts';
import { answer, answerChords, ask, harmonise, hearth, louder, up, verse, verseChords } from './catmas.ts';

/** The keyboard's left hand: the chord button of each half bar in this rhythm of eight steps. */
const button = (changes: string, rhythm: string): string => changes.split(' | ').map((bar) => { const c = bar.split(' '); return [...rhythm].map((x, i) => (x === '.' ? '.' : `*${c[c.length > 1 && i > 3 ? 1 : 0]}^`)).join(' '); }).join(' | ');
/** Its little finger, in the same way: 1 = root, 5 = fifth below, 8 = octave. */
const finger = (roots: string, rhythm: string): string => roots.split(' | ').map((bar) => { const c = bar.split(' ').map((x) => x.split('/')); return [...rhythm].map((x, i) => { const [r, f] = c[c.length > 1 && i > 3 ? 1 : 0]; return x === '.' ? '.' : `${x === '5' ? f : r}^`; }).join(' '); }).join(' | ');
/** Anything in three, for eight bars of four. */
const three = (steps: string[], bars = 8): string => Array.from({ length: bars }, (_, b) => Array.from({ length: 4 }, (_, i) => steps[(b * 4 + i) % 3]).join(' ')).join(' | ');

const plain = 'Bb G7 | Cm F7 | Bb G7 | Cm Bb7 | Eb | Ebm', ground = 'Bb2/F2 G2/D2 | C3/G2 F2/C3 | Bb2/F2 G2/D2 | C3/G2 Bb2/F2 | Eb2/Bb2 | Eb2/Bb2';
const comp = ['*Bb69:4. *G7b9:8 -:4 r:4', 'r:8 *Cm9:4. *F13:4. r:8', '*Bb69:4. *G7b9:8 -:4 r:4', '*Cm9!^:4 r:2.', 'r:4 *Eb69:4. *Eb69^:8 r:4', 'r:4 *Ebm69:4. *Ebm69^:8 r:4'];
const bossa = { kick: 'x..x x..x', rim: 'x..x ..x. | ..x. .x..', hat: 'xoxo xoxo', vol: 0.9 };
const disco = { kick: 'x x x x', snare: '. x . x', ohat: '.x.x .x.x', clap: '. x . x', tomH: '. | . | . | .... ..xx', tomL: '. | . | . | .... ....' };
const samba = { kick: 'x..x x..x', snare: 'x.xx .x.x | .xx. x.x.', hat: 'xxxx xxxx', cow: 'x.x. xx.x | .x.x x.x.' };
const waltzRoots = ['Gb2', 'Gb2', 'Db3', 'Db3', 'Ab2', 'Ab2', 'Eb3 C3', 'F2'], waltzChords = ['Gb', 'Gb', 'Db', 'Db', 'Ab', 'Ab', 'Eb Cm', 'F7'];
const beatOf = (bars: string[], b: number, i: number): string => { const c = bars[b].split(' '); return c[c.length > 1 && i > 1 ? 1 : 0]; };
const oom = Array.from({ length: 8 }, (_, b) => [0, 1, 2, 3].map((i) => ((b * 4 + i) % 3 ? '.' : `${beatOf(waltzRoots, b, i)}^`)).join(' ')), pahpah = Array.from({ length: 8 }, (_, b) => [0, 1, 2, 3].map((i) => ((b * 4 + i) % 3 ? `*${beatOf(waltzChords, b, i)}^` : '.')).join(' '));
const BEEP = 'F6^ F6^ F6^ Bb6^';

const morning = song({
  id: 'catmas-b', title: 'Batteries, Regrettably, Included',
  bpm: 148, swing: 0.61, key: 'Bb major', space: 'club', reverb: 1,
  tracks: {
    // the present
    demo: { kit: 'chip', vol: 0.85, human: 0, swing: 0.5, pan: 0.1 },
    demo2: { kit: 'electro', vol: 0.5, human: 0, swing: 0.5 },
    thumb: { inst: 'chipTri', vol: 0.85, human: 0, swing: 0.5 },
    chords: { inst: 'chipSquare', vol: 0.36, human: 0, swing: 0.5, pan: 0.38, voicing: 'triad', range: 'F4 F5' },
    arp: { inst: 'chipThin', vol: 0.3, human: 0, swing: 0.5, pan: -0.4, range: 'F4 F5', arp: { rate: 16, mode: 'up', octaves: 2 } },
    beep: { inst: 'chipPulse', vol: 0.6, human: 0, swing: 0.5, pan: 0.2 },
    // the family
    brush: { kit: 'brush', vol: 1, human: 2 },
    clock: { kit: 'brush', vol: 0.9, stem: 'music', rev: 0.3 },
    bass: { inst: 'uprightBass', vol: 0.85, late: 20 },
    felt: { inst: 'feltPiano', vol: 0.62, pan: -0.3, voicing: 'rootless', range: 'C3 C5', late: 25, human: 1.6 },
    ooh: { inst: 'choirOoh', vol: 0.42, voicing: 'open', range: 'F3 F5' },
    bone: { inst: 'trombone', vol: 0.6, pan: -0.35, late: 30 },
    cat: { inst: 'meow', vol: 0.7, pan: 0.3, rev: 0.4 },
    // tunes
    clar: { inst: 'clarinet', vol: 1.2, stem: 'lead', pan: -0.06, late: 35, human: 1.6 },
    ice: { inst: 'mutedTrumpet', vol: 1.1, stem: 'lead', pan: 0.1, late: 35, human: 1.6 },
    squeeze: { inst: 'accordion', vol: 0.5, stem: 'lead', pan: -0.2, late: 35 },
    str: { inst: 'strings', vol: 0.75, stem: 'lead', pan: -0.1 },
    toy: { inst: 'chipPulse', vol: 1.15, stem: 'lead', human: 0, swing: 0.5, echo: 0.25 },
    toy2: { inst: 'fmPluck', vol: 0.6, stem: 'lead', human: 0, swing: 0.5, pan: 0.3 },
    chimes: { inst: 'tubularBells', vol: 0.7, stem: 'lead', pan: 0.2 },
    tp: { inst: 'trumpet', vol: 0.8, stem: 'lead' },
    // last lap: the tree goes up again, with everybody on it
    jing: { kit: 'orchestra', vol: 1, stem: 'final' },
    glock: { inst: 'glockenspiel', vol: 0.5, stem: 'final', pan: 0.35 },
    pip: { inst: 'tinWhistle', vol: 0.75, stem: 'final', pan: -0.3 },
  },
  sections: {
    // Noon. The clarinet tries a very small one. Who was that?
    I: { bars: 4, play: {
      clar: ['Bb4:4 F4:8 G4:8 D5:4 C5:8 Bb4:8', 'G4:4 Bb4:8 F4:2 r:8', '.', 'r:2. F4:8 G4:8'], felt: ['*Bb69:2 *G7b9:2', '*Cm9:2 *F13:2', '.', '.'], clock: { woodH: 'x . x . | x . x . | x . . . | .', woodL: '. x . x | . x . x | . | .' }, brush: { swish: 'x . x . | x . x . | . | .' },
      beep: ['.', '.', `. . . . ${BEEP}`, '.'], demo: { kick: '. | . | . | x..x x..x', tomH: '. | . | . | xx.. ....', tomM: '. | . | . | ..xx ....', tomL: '. | . | . | .... xxxx', hat: '. | . | . | xoxo xoxo' }, thumb: '. | . | . | Bb2^ . . F2^ F2^ G2^ A2^ .', chords: '. | . | . | *Bb^ . *Bb^ . . *F7^ . .',
    } },

    // BOSSA 1
    A: { bars: 8, play: {
      clar: [...verse, ...ask], felt: [...comp, '*Bb69:4. *G7b9:8 -:4 r:4', 'r:4 *C9^:4 *F13!^:4 r:4'], brush: { swish: 'x . x . | x . x . | x . x . | x . . . | x . x .  | x . x . | x . x . | x . x .' },
      demo: bossa, chords: button(`${plain} | Bb G7 | C7 F7`, 'x.x..x..'), thumb: finger(`${ground} | Bb2/F2 G2/D2 | C3/G2 F2/C3`, '1..55..1'), beep: ['. | . | .', `. . ${BEEP} . .`, '. | . | .', '. . Bb5^ D6^ F6^ . D6^ .'],
      cat: ['. | . | .', 'r:2 r:8 Bb4{fall}:4 r:8', rep(4, '.')], arp: { notes: [rep(3, '.'), '*Cm:2 *Bb7:2', rep(3, '.'), '*C7:2 *F7:2'], vol: 1.2 },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, glock: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '.', motif('Bb5', 'major', 'beat')],
    } },

    // DISCO 3. It was not that button.
    A2: { bars: 8, play: {
      ice: [...verse, ...answer], squeeze: harmonise(up([...verse, ...answer], -12), verseChords + answerChords), bass: ['Bb1:4 r:4 G2:4 r:4', 'C2:4 r:4 F2:4 r:4', 'Bb1:4 r:4 G2:4 r:4', 'C2!^:4 r:2 Bb1:4', 'Eb2:4 r:4 Bb1:4 r:4', 'Eb2:4 r:4 Bb1:4 r:4', 'F2:4 r:4 F2:4 r:4', 'Bb1:4 r:2.'],
      demo: disco, demo2: { kick: 'x x x x', clap: '. x . x' }, chords: button(`${plain} | Bb F7 | Bb`, '.x.x.x.x'), thumb: finger(`${ground} | F2/C3 F2/C3 | Bb2/F2`, '11111111').replace(/(\S+)\^ (\S+)\^/g, (_, a: string, b: string) => `${a}^ ${b.replace(/\d/, (o) => String(Number(o) + 1))}^`), arp: { notes: ['.', '*Cm:2 *F7:2', '.', '*Cm:2 *Bb7:2', '.', '*Ebm', '.', '*Bb'], vol: 1.1 },
      bone: ['.', '.', '.', 'r:4 F3:8 >C4{fall}:4. r:4', 'G3:2. r:4', 'Gb3:2. r:4', 'F3:2 Eb3:2', 'D3:2 r:2'], brush: { phat: '. x . x', ride: 'x . x .' }, clar: { notes: ['. | . | .', 'r:2 G4:4 F4:4', 'Bb4:2. r:4', 'C5:2. r:4', '. | .'], vol: 0.6 },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, glock: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '.', motif('Bb5', 'major', 'beat')],
    } },

    // Click. Oh, that is nice. Do you hear that? Nothing. Nothing at a-
    P: { bars: 4, play: {
      toy: { notes: 'Bb4+D5+F5{fall}:4 r:2. | . | . | .', vol: 0.5 }, clar: ['.', 'r:4 F5{vib}:4 D5:8 Bb4:8 G4:4', 'C5:4. Bb4:8 F4{vib}:2', '-:4 r:2.'], felt: { notes: ['r:2 *Bb69:2', '*Eb69:1', '*Cm7:2 *F9:2', '*Bb69:4 r:2.'], vol: 1 }, ooh: { notes: ['r:2 *Bb:2', '*Eb:1', '*Cm:2 *F:2', '*Bb:4 r:2.'], vol: 0.6 }, bass: { notes: ['r:2 Bb1:2', 'Eb2:1', 'C2:2 F2:2', 'Bb1:4 r:2.'], vol: 0.9 },
      clock: { woodH: 'x . x .', woodL: '. x . x | . x . x | . x . x | .' }, brush: { swish: 'x . x . | x . x . | x . x . | .', kick: 'o . o . | o . o . | o . o . | .' }, cat: '. | . | r:2. F4{fall}:4 | .',
      beep: { notes: ['.', '.', '.', `. . ${BEEP} F6^ Bb6^`], vol: 1.1 }, demo: { tomH: '. | . | . | .... xx..', tomL: '. | . | . | .... ..xx', kick: '. | . | . | x . x x', snare: '. | . | . | .... oxxX' }, jing: { sleigh: 'o.o.o.o.' },
    } },

    // WALTZ, for the grandparents.
    B: { bars: 8, play: {
      str: hearth, clar: { notes: up(hearth, -12).map((b) => b), vol: 0.7 }, felt: { notes: ['*Gbmaj9:4. *Gbmaj9^:8 r:2', 'r:4 *Gb69^:4 r:2', '*Dbmaj9:4. *Dbmaj9^:8 r:2', 'r:4 *Db69^:4 r:2', '*Abmaj9:4. *Abmaj9^:8 r:2', 'r:4 *Ab69^:4 r:2', '*Eb69:4. *Eb69:8 -:4 r:4', 'r:8 *F9sus4:4. *F7b9:4. r:8'], vol: 0.8 }, bone: ['Bb3:2 r:2', 'Db4:2 r:2', 'F3:2 r:2', 'Ab3:2 r:2', 'C4:2 r:2', 'Eb4:2 r:2', 'Bb3:2 G3:2', 'F3:2. r:4'],
      demo: { kick: three(['x', '.', '.']), hat: three(['.', 'x', 'x']), snare: [three(['.', 'o', 'x'], 6), '. x . x | ..x. xxxx'], tomH: [rep(7, '.'), '.... .xx.'] }, thumb: oom, chords: { notes: pahpah, vol: 1.2 }, brush: { swish: 'x . x .', phat: '. x . x' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, glock: ['.', motif('Gb5', 'major', 'beat'), '.', motif('Db5', 'major', 'beat'), '.', motif('Ab5', 'major', 'beat'), '. | .'],
    } },

    // DEMO.
    D: { bars: 8, transpose: 2, play: {
      toy: [...louder, ...ask].map((b) => b.replace(/\{.*?\}/g, '')), toy2: { notes: ['. F5 Bb5 D6 . D5 G5 B5', '. Eb5 G5 C6 . F5 A5 Eb6', '. F5 Bb5 D6 . D5 G5 B5', 'C6 C6 G5 G5 Ab5 Ab5 . .', '. G5 Bb5 Eb6 . Bb5 G5 Bb5', '. Gb5 Bb5 Eb6 . Bb5 Gb5 Bb5', '. F5 Bb5 D6 . D5 G5 B5', '. E5 G5 C6 F5 A5 C6 Eb6'], vol: 0.8 },
      arp: { notes: '*Bb:2 *G7:2 | *Cm:2 *F7:2 | *Bb:2 *G7:2 | *Cm:2 *Bb7:2 | *Eb | *Ebm | *Bb:2 *G7:2 | *C7:2 *F7:2', vol: 1.3 }, chords: button(`${plain} | Bb G7 | C7 F7`, 'x.xx.xx.'), thumb: finger(`${ground} | Bb2/F2 G2/D2 | C3/G2 F2/C3`, '1.51.151'),
      demo: { ...samba, crash: ['x', rep(7, '.')], tomL: [rep(3, '.'), '.... ..xx', rep(3, '.'), '.... x.xx'], tomH: [rep(3, '.'), '..xx ....', rep(3, '.'), '..xx .x..'] }, demo2: { kick: 'x . x .', clap: '. x . x' },
      bone: ['.', '.', '.', 'r:4 Bb3!^:4 r:2', '.', '.', '.', 'r:4 r:8 Bb3^:8 A3!{fall}:4 r:4'], cat: ['. | . | .', 'r:4 r:8 Eb5{fall}:4. r:4', rep(4, '.')], brush: { phat: '. x . x' }, clock: { cow: '. | . | . | ....x.xx | . | . | . | ..x.x.xx' },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, glock: ['.', motif('Bb5', 'major', 'beat'), '. | . | .', motif('Eb5', 'minor', 'beat'), '.', motif('Bb5', 'major', 'beat')],
    } },

    // All right, all right. One, two ...
    E: { bars: 8, transpose: 2, play: {
      tp: ['F4 G4 Bb4 -', 'F4 G4 D5 -', 'C5 Bb4 G4 -', 'F4:2. r:4', 'D5 Eb5 F5 -', 'F5 G5 - -', 'G5 G5 E5 -', 'D5:2 C5:4 r:4'], str: { notes: ['F5 G5 Bb5 -', 'F5 G5 D6 -', 'C6 Bb5 G5 -', 'F5:2. r:4', 'F5 G5 Bb5 -', 'F5 G5 D6{vib} -', 'C6 Bb5 G5 -', 'F5:2. r:4'], vol: 0.75 }, chimes: ['F4 . Bb4 .', 'F4 . D5 .', 'C5 . . .', 'F4 . . .', 'F4 . Bb4 .', 'F4 . D5 .', 'C5 . . .', 'F4 . . .'],
      clar: { notes: ['r:8 F5:8 D5:8 F5:8 Bb5:4 F5:8 D5:8', 'r:8 F5:8 Bb5:8 F5:8 D5:4 C5:8 Ab4:8', 'G4:8 Bb4:8 C5:8 Eb5:8 G5:4 Eb5:8 C5:8', 'Eb5:4. C5:8 Bb4:8 Ab4:8 Bb4:8 C5:8', 'D5:8 F5:8 Bb5:8 F5:8 D5:4 Bb4:8 D5:8', 'F5:4. D5:8 B4:8 D5:8 F5:8 Ab5:8', 'G5:4 E5:8 C5:8 D5:8 E5:8 G5:8 Bb5:8', 'A5:4 G5:8 F5:8 C5:4 r:4'], vol: 0.8 },
      toy2: { notes: ['Bb5 D6 F6 D6 Bb5 D6 F6 D6', 'Bb5 D6 F6 D6 Ab5 D6 F6 D6', 'Bb5 Eb6 G6 Eb6 Bb5 Eb6 G6 Eb6', 'Bb5 Eb6 Gb6 Eb6 Bb5 Eb6 Gb6 Eb6', 'Bb5 D6 F6 D6 Bb5 D6 F6 D6', 'B5 D6 F6 D6 B5 D6 F6 D6', 'Bb5 E6 G6 E6 Bb5 E6 G6 E6', 'A5 C6 Eb6 C6 A5 C6 F6 .'], vol: 0.7 }, squeeze: { notes: ['*Bb6:2. r:4', '*Bb7:2. r:4', '*Eb6:2. r:4', '*Ebm6:2. r:4', '*Bb6:2. r:4', '*G7:2. r:4', '*C9:2. r:4', '*F7:2. r:4'], vol: 0.8 },
      felt: ['*Bb69:4. *Bb69^:8 r:2', 'r:2 *Bb9:4. r:8', '*Eb69:4. *Eb69^:8 r:2', 'r:4 *Ebm6:4. *Ebm6^:8 r:4', '*Bb69:4. *Bb69^:8 r:2', 'r:4 *G7:4. *G7^:8 r:4', '*C9:4. *C9^:8 r:2', 'r:4 *F9:4. *F9^:8 r:4'], bone: ['F3 G3 Bb3 -', 'F3 F3 D4 -', 'C4 Bb3 G3 -', 'Gb3:2. r:4', 'F3 G3 Bb3 -', 'F3 G3 D4 -', 'C4 Bb3 G3 -', 'F3:2. r:4'],
      bass: ['Bb1 F2 Bb1 F2', 'D2 F2 Ab2 D2', 'Eb2 Bb1 Eb2 G2', 'Eb2 Bb1 C2 Gb2', 'F2 Bb1 D2 F2', 'G2 D2 B1 G2', 'C2 G2 E2 C2', 'F2 Eb2 C2 A1'], chords: { notes: button('Bb | Bb7 | Eb | Ebm | Bb | G7 | C7 | F7', '.x.x.x.x'), vol: 0.9 }, thumb: { notes: finger('Bb2/F2 | Bb2/F2 | Eb2/Bb2 | Eb2/Bb2 | Bb2/F2 | G2/D2 | C3/G2 | F2/C3', '1.1.1.1.'), vol: 0.7 },
      demo: { ...disco, crash: ['X', rep(3, '.'), 'X', rep(3, '.')] }, demo2: { kick: 'x x x x', clap: '. x . x' }, brush: { ride: 'x.xx x.xx', phat: '. x . x', snare: '..o. .o.o | .... o.xx', sleigh: 'x.xo x.xo', crash: ['x . . .', rep(7, '.')] },
      jing: { sleigh: 'xxxxxxxx', tamb: '. x . x' }, glock: [rep(3, `${motif('Bb5', 'major', 'beat')} | .`), motif('Bb5', 'major', 'beat'), '.'], pip: ['r:8 F6:8 D6:8 F6:8 Bb6:4 F6:8 D6:8', 'r:8 F6:8 Bb6:8 F6:8 D6:4 C6:8 Ab5:8', 'G5:8 Bb5:8 C6:8 Eb6:8 G6:4 Eb6:8 C6:8', 'Eb6:4. C6:8 Bb5:8 Ab5:8 Bb5:8 C6:8', 'D6:8 F6:8 Bb6:8 F6:8 D6:4 Bb5:8 D6:8', 'F6:4. D6:8 B5:8 D6:8 F6:8 Ab6:8', 'G6:4 E6:8 C6:8 D6:8 E6:8 G6:8 Bb6:8', 'A6:4 G6:8 F6:8 C6:4 r:4'],
    } },

    // It is getting slower. Is it getting slower? Pssst. Nobody say anything.
    T1: { bars: 2, transpose: 2, bpm: 144, play: {
      toy: 'Bb4:4 F4:8 G4:8 D5:4 C5:8 Bb4:8 | G4:4 Bb4:8 F4:4. Bb4:8 C5:8', chords: button('Bb G7 | Cm F7', 'x.x..x..'), thumb: finger('Bb2/F2 G2/D2 | C3/G2 F2/C3', '1..55..1'), demo: { ...bossa, crash: 'x | .' }, ooh: '*Bb:2 *G:2 | *Cm:2 *F:2', bass: 'Bb1:2 G2:2 | C2:2 F2:2', brush: { swish: 'x . x .' }, jing: { sleigh: 'xxxxxxxx' },
    } },
    T2: { bars: 1, transpose: 1.2, bpm: 130, play: { toy: 'D5:4 Bb4:8 C5:8 F5:4 Eb5:8 D5:8', chords: button('Bb G7', 'x.x..x..'), thumb: finger('Bb2/F2 G2/D2', '1..55..1'), demo: { ...bossa, rim: 'x..x ..x.', vol: 0.8 }, ooh: '*Bb:2 *G:2', bass: 'Bb1:2 G2:2', brush: { swish: 'x . x .' }, jing: { sleigh: 'xxxxxxxx' } } },
    T3: { bars: 1, transpose: 0.5, bpm: 112, play: { toy: { notes: 'C5:4 A4:8 C5:8 F4{fall}:2', vol: 0.9 }, chords: button('F7 F7', 'x.x..x..'), thumb: 'F2^ . . C2^ F2{fall} - - .', demo: { kick: 'x..x x...', rim: 'x..x ..o.', hat: 'xoxo o...', vol: [0.8, 0.4] }, ooh: '*F:2. r:4', bass: 'F2:2. r:4', cat: 'r:2 F4{scoop}:4. r:8', jing: { sleigh: 'x.x.x...' } } },
    // Got some!
    T4: { bars: 1, play: { beep: { notes: 'F6^ Bb6^ F6^ Bb6^ . . . .', vol: 1.5 }, demo: { tomH: '.... xx..', tomM: '.... ..x.', tomL: '.... ...x', kick: 'x . x x', snare: '.... oxxX' }, clar: 'r:2. F4:8 G4:8', bone: 'F3!^:4 r:2.', thumb: '. . . . F2^ G2^ A2^ .', jing: { sleigh: 'xxxxxxxx' } } },
  },
  intro: 'I',
  form: 'A A2 P B D E T1 T2 T3 T4',
});

export default arrange(morning, 'catmas-b', morning.title, { tempo: 1, down: 2, awake: 'all' });
