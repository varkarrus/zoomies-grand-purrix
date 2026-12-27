// Promenade on Six Legs: the calypso as an evening walk. Two of the legs are in step. The other four are in front.
//
// The gentleman whistles the tune from the hot afternoon and walks it on all four beats, as his doctor told him to. The dog is awake now and is a
// trombone. He trots in sixteenths, his leash jingles in eighths, and he has views on where the tune should go: first he only comments (A), then
// he takes it away and the whistler hurries after it a beat late (A2). Then he sees a cat (L): twenty beats a minute faster, a semitone higher
// with every bar, everybody holding on, up to a tree, where he stops. That is what trees are for (T). One hears a lawn sprinkler,
// a foot tapping, and the Zoomies motif as one whistles it while pretending not to be with this dog. When he comes to heel, it is his heel.
//   last lap: he has lain down across the pond and snores, and four cats run over him on their claws.
import { motif, rep, song, afterDark } from '../sequencer.ts';
import { chords, eager, tune } from './garden.ts';

/** Two hands in the pockets and a ukulele under the arm: on two and on four, with a flick before the next bar. */
const amble = (list: string): string => list.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `r:4 *${a}@88^:4 r:4 *${b}@92^:8 *${b}{up}@60^:8`; }).join(' | ');
const trot = { woodH: 'x.oxx.oxx.oxx.ox', woodL: '..x...x...x...x.' }, jingle = 'x.x.x.xx', left = { kick: 'x . x .', snare: '. x . x' };
/** The four of them, in eighths. */
const claws = (...list: string[]): string => list.join(' | ');

export default afterDark(song({
  id: 'garden-b', title: '',
  bpm: 110, swing: 0.6, key: 'F major', space: 'room', reverb: 1,
  tracks: {
    shoes: { kit: 'porch', vol: 0.6 },
    paws: { kit: 'porch', vol: 0.62, pan: 0.3 },
    leash: { kit: 'brush', vol: 0.85, pan: 0.2 },
    sticks: { kit: 'brush', vol: 0.95 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    uke: { inst: 'ukulele', vol: 0.72, pan: -0.35, range: 'Bb3 D5' },
    keys: { inst: 'vibraphone', vol: 0.4, pan: 0.35, range: 'F3 D5', voicing: 'rootless' },
    lawn: { kit: 'rain', vol: 0.9, stem: 'music', pan: -0.5 },
    toes: { inst: 'pizzicato', vol: 0.6, pan: -0.3 },
    lips: { inst: 'whistle', vol: 1.15, stem: 'lead', pan: -0.06 },
    dog: { inst: 'trombone', vol: 1.15, stem: 'lead', pan: 0.12 },
    reed: { inst: 'clarinet', vol: 0.85, stem: 'lead', pan: -0.25 },
    claws: { inst: 'xylophone', vol: 1.35, stem: 'final', pan: 0.35 },
    snore: { inst: 'tuba', vol: 0.8, stem: 'final', pan: -0.1 },
    nose: { inst: 'whistle', vol: 0.5, stem: 'final', pan: -0.1 },
    patter: { kit: 'funk', vol: 0.75, stem: 'final', pan: 0.2 },
  },
  sections: {
    // Shoes. Keys. Leash. The dog has been ready since lunch.
    I: { bars: 4, play: {
      lips: ['C5:8 D5 F5:4 r:2', '.', 'C5:8 D5 A5:4 r:2', 'r:2. C5:4'],
      dog: ['r:2. F3!^:8 F3!^', 'r:2 C3:8 D3 F3!{scoop}:4', 'r:2. F3!^:8 F3!^', 'C3:8 D3 G3!{scoop}:4 E3^:8 D3^ C3^:4'],
      leash: { sleigh: '......xx | ...xx.xx | ......xx | x.x.xxxx' }, paws: { woodH: '. | .... .... x.xx x.xx | . | x.oxx.oxx.oxx.ox' }, shoes: { kick: '. | . | . | x . x .', snare: '. | . | . | . x . x' },
      bass: 'F2^ . . . | . | F2^ . . . | C3 Bb2 G2 E2', uke: ['*F6^:4 r:2.', '.', '*F6^:4 r:2.', amble('C9')],
    } },

    // One, two, three, four. One, two, three, four. Woof.
    A: { bars: 8, play: {
      lips: [...tune, 'C5:4. D5:8 F5^:4 r:4'],
      dog: ['.', '.', '.', 'r:2 E3:8 F3 D3 E3', '.', '.', '.', 'r:2. A3!^:8 A3!^'],
      uke: amble(`${chords} | F6 C9`),
      bass: 'F2 A2 C3 A2 | D2 F2 A2 F2 | G2 Bb2 D3 Bb2 | C3 G2 E2 G2 | F2 A2 C3 F2 | A2 Eb3 D3 A2 | G2 D3 Bb2 Db3 | F2 A2 G2 E2',
      shoes: left, paws: trot, leash: { sleigh: jingle, swish: 'x . x .' },
      snore: ['r:4 F2{shake}:2.', '.', 'r:4 G2{shake}:2.', '.', 'r:4 F2{shake}:2.', '.', 'r:4 G2{shake}:2.', '.'], nose: ['.', 'r:4 A6{fall}:2 r:4', '.', 'r:4 G6{fall}:2 r:4', '.', 'r:4 A6{fall}:2 r:4', '.', 'r:4 C7{fall}:2 r:4'],
      claws: claws('C6 D6 F6 A6 F6 D6 C6 A5', 'D6 F6 A6 F6 D6 C6 A5 F5', 'D6 F6 G6 Bb6 G6 F6 D6 Bb5', 'E6 G6 Bb6 G6 E6 D6 C6 G5', 'C6 D6 F6 A6 F6 D6 C6 A5', 'C6 Eb6 G6 Eb6 C6 A5 F#5 A5', 'Bb5 D6 F6 D6 Db6 F6 G6 Db6', 'C6 F6 A6 F6 E6 G6 Bb6 .'),
      patter: { snare: 'xoox ooxo oxoo xoxo' },
    } },

    // The dog has the tune. Somebody at the other end of the leash is still whistling the last bar.
    A2: { bars: 8, like: 'A', play: {
      dog: { notes: [...eager, 'C5:4. D5:8 F5!^:4 A4!^:8 A4!^'], oct: -2 },
      lips: ['r:2 C6:8 A5 F5:4', 'r:2 A5:8 F5 D5:4', 'r:2 Bb5:8 G5 F5:4', 'G5:8 A5 F5 E5 C5:4 r:4', 'r:2 C6:8 A5 F5:4', 'r:2 C6:8 A5 F#5:4', 'r:2 Db6:8 Bb5 G5:4', 'A5:4 r:2.'],
      reed: ['A4{vib}:2. G4:4', 'F4{vib}:2. A4:4', 'Bb4{vib}:2. G4:4', 'G4:4. Bb4:8 E4:2', 'A4{vib}:2. C5:4', 'C5:4 A4:4 F#4:4 A4:4', 'Bb4:2 G4:4 Db4:4', 'C4:4 F4:8 A4 G4:4 E4:4'],
      keys: '. *F6^ . *F6^ | . *Dm7^ . *Dm7^ | . *Gm7^ . *Gm7^ | . *C9^ . *C9^ | . *F6^ . *F6^ | . *Am7b5^ . *D7^ | . *Gm7^ . *Bbm6^ | . *F6^ . *C9^',
      bass: 'F2 C3 A2 F2 | D2 A2 F2 D2 | G2 Bb2 D3 F3 | E3 C3 G2 E2 | F2 C3 A2 F2 | A2 Eb3 F#2 D2 | G2 D3 Db3 Bb2 | A2 F2 C3 E2',
      sticks: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o..o | ..o...o.' },
    } },

    // A cat!
    L: { bars: 4, bpm: 128, play: {
      dog: ['C3:8 D3 F3!:4 C3:8 D3 A3!:4', 'C#3:8 D#3 F#3!:4 C#3:8 D#3 A#3!:4', 'D3:8 E3 G3!:4 D3:8 E3 B3!:4', 'E3:8 F#3 >G3 >A#3 >C4!:4 E4!^:4'],
      lips: ['r:2. A5!{scoop}:4', 'r:2. A#5!{scoop}:4', 'r:2. B5!{scoop}:4', 'C6{trill}:2 E6!:4 r:4'],
      toes: ['F4^ A4^ C5^ D5^ F5^ D5^ C5^ A4^', 'F#4^ A#4^ C#5^ D#5^ F#5^ D#5^ C#5^ A#4^', 'G4^ B4^ D5^ E5^ G5^ E5^ D5^ B4^', 'G4^ Bb4^ C5^ E5^ G5^ Bb5^ C6^ .'],
      uke: '. *F6^ *F6^ *F6^ | . *F#6^ *F#6^ *F#6^ | . *G6^ *G6^ *G6^ | . *C9^ *C9^ *C9!^',
      bass: 'F2 F2 C3 C3 F2 F2 C3 C3 | F#2 F#2 C#3 C#3 F#2 F#2 C#3 C#3 | G2 G2 D3 D3 G2 G2 D3 D3 | C3 C3 Bb2 Bb2 G2 G2 E2^ .',
      shoes: { kick: 'x.x.x.x. | x.x.x.x. | x.x.x.x. | x x x X', snare: '.x.x.x.x | .x.x.x.x | .x.x.x.x | .' }, paws: { woodH: 'xoxxxoxxxoxxxoxx | % | % | xxxxxxxxXXXX....', woodL: '..x...x...x...x. | % | % | .' }, leash: { sleigh: 'xxxxxxxx | xxxxxxxx | xxxxxxxx | XXXXXXX.' },
      sticks: { snare: '..x...x. | ..x...x. | ..x..xx. | .... xxxx XXXX X...' },
      claws: claws('C6 D6 F6 D6 C6 D6 A6 F6', 'C#6 D#6 F#6 D#6 C#6 D#6 A#6 F#6', 'D6 E6 G6 E6 D6 E6 B6 G6', 'E6 G6 Bb6 G6 C7 . . .'), patter: { snare: 'xoox ooxo oxoo xoxo | % | % | xxxx xxxx XXXX ....' },
    } },

    // A tree. (Sniff.) There is no hurrying this. (Sniff, sniff.) Lovely evening.
    T: { bars: 4, bpm: 110, play: {
      lawn: { shaker: 'XxxxXxxx | XxxxXxxx | XxxxXxxx | Xxxxx...', hat: '...x.... | .x...x.. | ...x.... | .....x..' },
      sticks: { swish: '. x . . | . . x x | . x . . | . . . .', snare: '. | . | . | . . . x' },
      shoes: { rim: '. x . x', kick: '. | . | . | . . . x' },
      lips: { notes: [motif('F5', 'major', 'half'), 'r:4 C6:8 D6 F6:4 r:4', '.'], vol: 0.8 },
      bass: 'F2 . C3 . | D2 . A2 . | G2 . D3 . | C3 . . E2',
      uke: { notes: '. *F6^ . *F6^ | . *Dm7^ . *Dm7^ | . *Gm7^ . *Gm7^ | *C9^ . . .', vol: 0.7 },
      dog: '. | . | . | r:4 F3!^:8 F3!^ r:4 C3:4',
      leash: { sleigh: '. | . . . x | . | ..x...xx' },
      claws: { notes: claws('C6 . F6 . A6 . F6 .', 'D6 . F6 . A6 . F6 .', 'D6 . G6 . Bb6 . G6 .', 'E6 G6 Bb6 G6 E6 C6 G5 .'), vol: 0.7 }, snore: 'r:4 F2{shake}:2. | . | r:4 G2{shake}:2. | .', nose: '. | r:4 A6{fall}:2 r:4 | . | .',
    } },

    // Round the pond. They have known each other for a long time.
    B: { bars: 8, play: {
      reed: ['D5:8 D5 D5 F5:4 A5:4.', 'G5:8 G5 G5 E5:4 C5:4.', 'C5:8 C5 C5 E5:4 G5:4.', 'F5:8 F5 F5 D5:4 A4:4.', 'Bb4:8 Bb4 Bb4 D5:4 F5:4.', 'Db5:8 Db5 Db5 F5:4 G5:4.', 'A5:8 A5 A5 F5:4 C5:4.', 'E5:4. G5:8 E5^:4 r:4'],
      dog: ['r:2 F3:8 D3 Bb2:4', 'r:2 E3:8 G3 Bb3:4', 'r:2 E3:8 C3 A2:4', 'r:2 A3:8 F3 D3:4', 'r:2 D3:8 F3 G3:4', 'r:2 Db3:8 F3 Bb3:4', 'r:2 C3:8 F3 A3:4', 'G3:4. E3:8 C3^:4 A3!^:8 A3!^'],
      keys: '*Bb6:1 | *C9:1 | *Am7:1 | *Dm7:1 | *Gm7:1 | *Bbm6:1 | *F6:1 | *C9:2. r:4',
      uke: amble('Bb6 | C9 | Am7 | Dm7 | Gm7 | Bbm6 | F6 | C7'),
      bass: 'Bb2 D3 F2 D2 | C3 E3 G2 Bb2 | A2 C3 E2 G2 | D3 A2 F2 A2 | G2 Bb2 D3 F3 | Db3 Bb2 G2 Bb2 | C3 A2 F2 A2 | C3 G2 E2^ .',
      shoes: left, paws: trot, leash: { sleigh: jingle }, sticks: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o..o' },
      lips: ['.', 'r:4 E6:8 D6 C6:2', '.', 'r:4 D6:8 C6 A5:2', '.', 'r:4 Db6:8 C6 Bb5:2', '.', 'r:4 Bb5:8 A5 G5:4 r:4'],
      claws: claws('D6 F6 Bb6 F6 D6 F6 Bb6 F6', 'E6 G6 C7 G6 E6 C6 E6 G6', 'C6 E6 A6 E6 C6 E6 G6 E6', 'D6 F6 A6 F6 D6 A5 D6 F6', 'D6 G6 Bb6 G6 D6 Bb5 D6 G6', 'Db6 F6 Bb6 F6 Db6 Bb5 Db6 G6', 'C6 F6 A6 F6 C6 A5 C6 F6', 'E6 G6 Bb6 G6 E6 . . .'), patter: { snare: 'xoox ooxo oxoo xoxo' }, snore: 'r:4 Bb2{shake}:2. | . | r:4 A2{shake}:2. | . | r:4 G2{shake}:2. | . | r:4 F2{shake}:2. | .',
    } },

    // Home by the long way: the motif, both at once, one of them in tune.
    D: { bars: 8, play: {
      dog: ['D3:4 E3:8 G3!:4. r:4', 'D3:4 E3:8 B3!:4. r:4', 'A3:4 G3:8 E3!:4. r:4', 'D3:2 F3:4 A3:4', 'F3:4 G3:8 Bb3!:4. r:4', 'F3:4 G3:8 D4!:4. r:4', 'C4:4 Bb3:8 G3!:4. r:4', 'F3:2 E3:4 C3:4'],
      lips: ['D5:4 E5:8 G5:4. r:4', 'D5:4 E5:8 B5:4. r:4', 'A5:4 G5:8 E5:4. r:4', 'D5:2 r:2', 'F5:4 G5:8 Bb5:4. r:4', 'F5:4 G5:8 D6:4. r:4', 'C6:4 Bb5:8 G5:4. r:4', 'F5:2 E5:4 r:4'],
      reed: ['r:2 r:8 B4 D5 E5', 'r:2 r:8 B4 E5 G5', 'r:2 r:8 C5 E5 G5', 'r:4 F#5:8 E5 Eb5:4 D5:4', 'r:2 r:8 D5 F5 G5', 'r:2 r:8 D5 G5 Bb5', 'r:2 r:8 Eb5 G5 Bb5', 'G5:4. F5:8 E5:4 r:4'],
      uke: amble('G6 | Em7 | Am7 | D9 F9 | Bb6 | Gm7 | Cm7 | C9sus4 C9'),
      keys: '. *G6^ . *G6^ | . *Em7^ . *Em7^ | . *Am7^ . *Am7^ | . *D9^ . *F9^ | . *Bb6^ . *Bb6^ | . *Gm7^ . *Gm7^ | . *Cm7^ . *Cm7^ | . *C9sus4^ . *C9^',
      bass: 'G2 B2 D3 G2 | E2 G2 B2 E3 | A2 C3 E3 A2 | D3 A2 F2 A2 | Bb2 D3 F2 Bb2 | G2 Bb2 D3 F3 | C3 Eb3 G2 Bb2 | C3 G2 E2 G2',
      shoes: left, paws: trot, leash: { sleigh: 'xxxxxxxx' }, sticks: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....x..o | ..o...x. | ....x..o | ..o.x.xx', kick: 'x . o .', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      claws: claws('D6 E6 G6 B6 G6 E6 D6 B5', 'E6 G6 B6 G6 E6 D6 B5 G5', 'C6 E6 A6 E6 C6 E6 G6 E6', 'C6 F#6 A6 F#6 C6 Eb6 A6 Eb6', 'D6 F6 G6 Bb6 G6 F6 D6 Bb5', 'D6 G6 Bb6 G6 D6 Bb5 D6 G6', 'Eb6 G6 Bb6 G6 Eb6 C6 Eb6 G6', 'D6 F6 Bb6 F6 E6 G6 Bb6 G6'), patter: { snare: 'xoox ooxo oxoo xoxo', tamb: '..x...x.' },
    } },

    // To heel. Whose?
    A3: { bars: 8, like: 'A2', play: {
      lips: [...tune, 'C5:4. D5:8 F5^:4 r:4'],
      dog: ['r:4 C3^:4 r:4 C3^:4', 'r:4 D3^:4 r:4 F3^:8 D3', 'r:4 D3^:4 r:4 D3^:4', 'r:2 E3:8 F3 D3 E3', 'r:4 C3^:4 r:4 C3^:4', 'r:4 Eb3^:4 r:4 D3^:8 C3', 'r:4 D3^:4 r:4 Db3^:4', 'C3:8 D3 F3!{scoop}:4 r:4 A3!^:8 A3!^'],
      reed: ['F5{vib}:2. C5:4', 'D5{vib}:2. C5:4', 'Bb4{vib}:2. D5:4', 'E5:4. G5:8 Bb5:2', 'A5{vib}:2. F5:4', 'Eb5:4 G5:4 F#5:4 D5:4', 'D5:2 Db5:2', 'C5:4. A4:8 F4^:4 r:4'],
      sticks: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'x . o .', snare: '....x..o | ..o...x. | ....x..o | ..o.x.xx' }, patter: { snare: 'xoox ooxo oxoo xoxo', tamb: '..x...x.' },
    } },

    // The garden gate, and round again, because he has not finished.
    H: { bars: 4, play: {
      lips: ['r:4 A5:8 C6 D6:4. C6:8', '-:4 A5:8 G5 F5:4. D5:8', '-:4 F5:8 G5 Bb5:4. A5:8', 'G5:2 r:2'],
      dog: ['r:2. F3^:4', 'r:2. D3^:4', 'r:2. G3^:4', 'C3:8 D3 G3!{scoop}:4 E3^:8 D3^ C3^:4'],
      uke: amble('F6 | Dm7 | Gm7 | C9'), bass: 'F2 A2 C3 A2 | D2 F2 A2 F2 | G2 Bb2 D3 Bb2 | C3 Bb2 G2 E2',
      shoes: left, paws: trot, leash: { sleigh: 'x.x.x.xx | x.x.x.xx | x.x.x.xx | xxxxxxxx', swish: 'x . x .' },
      claws: claws('C6 D6 F6 A6 F6 D6 C6 A5', 'D6 F6 A6 F6 D6 C6 A5 F5', 'D6 F6 G6 Bb6 G6 F6 D6 Bb5', 'E6 G6 Bb6 G6 E6 D6 C6 G5'), patter: { snare: [rep(3, 'xoox ooxo oxoo xoxo'), 'xoox ooxo xxxx XXXX'] }, snore: 'r:4 F2{shake}:2. | . | r:4 G2{shake}:2. | .', nose: '. | r:4 A6{fall}:2 r:4 | . | .',
    } },
  },
  intro: 'I',
  form: 'A A2 L T B D A3 H',
}), 'garden-b', { title: 'Promenade on Six Legs', tempo: 1, down: 3, awake: 'all' });
