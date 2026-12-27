// Unravelled: "All Nine Lives, One at a Time". Somebody has found the loose end of the rainbow and is pulling.
//
// Idea: the finale, unpicked. It begins where the front ends, with everybody, and the tune is a cord of seven strands: seven instruments
// from seven tracks in unison. Then, one after the other, they run out of wool. One can hear it: a player who has had his last note runs
// down the scale, whirr, and is a heap on the floor.
//   A    Everybody. The synthesizer goes first, and the drummer looks at his sticks.   A2   Without drums: claps. Accordion, trumpet, bass.
//   B    Without bass. Koto, flute, piano.   C   A violin and a celesta on the harp.   S   One cat. It knows the answer, but not the last note.
//   K    A pair of needles has been ticking all the time. Now they get busy: a new strand and a semitone more in every bar, and then
//   F    the whole rainbow again, a whole tone higher, in one piece. (T: there is a thread hanging out of it. Do not pull at th-)
// On the last lap the constellations hum along, and they have all night.
import { motif, rep, shift, song } from '../sequencer.ts';
import { answer, ask, fall, fall2, farewell, pulse, push } from './yarnbow.ts';

const bars = (s: string): string[] => s.replaceAll('>', '').replaceAll('_', '').split(' | ');
const ASK = bars(ask), ANSWER = bars(answer), FAREWELL = bars(farewell), HELD = 'G4:2. r:4';
/** The end of the wool: down the scale, faster than one would like, and the rest of it in a heap. */
const whirr = 'G5:16 E5 D5 C5 A4:16 G4 E4 D4 C4{fall}:4 r:4', high = 'C6:16 A5 G5 E5 D5:16 C5 A4 G4 E4{fall}:4 r:4';
const last = (tune: string[], end: string): string[] => [...tune.slice(0, -1), end];

const chordsA = ['Cadd9', 'Cadd9', 'Fadd9', 'Gsus4 G', 'Am7', 'G6', 'Dm7 G7sus4', 'C C7'], chordsA2 = ['Fadd9', 'G9sus4', 'Am7', 'Gm7 C9', 'Fadd9', 'Bb69', 'C G9sus4', 'C E7'];
const starsA = [fall('C5'), fall('C5'), fall('F4'), fall2('G4', '4', 'G4', '3'), fall('A4', 'b3', '4'), fall('G4'), fall2('D5', 'b3', 'G4', '4'), fall2('C5', '3', 'C5', 'b7')];
const starsA2 = [fall('F4'), fall('G4'), fall('A4', 'b3', '4'), fall2('G4', 'b3', 'C5', '3'), fall('F4'), fall('Bb4'), fall2('C5', '3', 'G4', '4'), fall2('C5', '3', 'E4', '3')];
const bassA = ['C2 C2 C3 C2 G2 C3 G2 D2', 'E2 E2 C3 E2 G2 C3 G2 E2', 'F2 F2 F3 F2 C3 F3 C3 F#2', 'G2 G2 D3 G2 B2 G2 D3 G#2', 'A2 A2 E3 A2 C3 A2 G2 A2', 'B2 B2 D3 B2 G2 B2 D3 B2', 'D3 D3 A2 D3 G2 G2 A2 B2', 'C3 C3 G2 C3 E2 E2 G2 E2'];
const bassA2 = ['F2 F2 F3 F2 C3 F2 A2 F#2', 'G2 G2 G3 G2 D3 G2 B2 G#2', 'A2 A2 E3 A2 C3 A2 G2 F#2', 'G2 G2 Bb2 G2 C2 C2 D2 E2', 'F2 F2 F3 F2 C3 F2 A2 F2', 'Bb2 Bb2 F3 Bb2 D3 Bb2 F2 F#2', 'G2 G2 G3 G2 G2 G2 A2 B2', 'C3 C3 G2 C3 G#2 G#2 E2 G#2'];
const skyA = ['G5_:2 A5_:2', 'C6:1', 'G5_:2 A5_:2', 'E6:1', 'D6_:2 C6_:2', 'A5:1', 'G5:1', 'G5:1'], skyA2 = ['G5_:2 A5_:2', 'C6:1', 'G5_:2 A5_:2', 'G6{vib}:1', 'F6_:2 E6_:2', 'D6:1', 'C6:1', '-:2 r:2'];
const choirA = '*C:1 | *C:1 | *F6:1 | *Gsus4:2 *G:2 | *Am7:1 | *Gadd9:1 | *Dm7:2 *G7sus4:2 | *C:2 *C7:2', choirA2 = '*Fadd9:1 | *G7sus4:1 | *Am7:1 | *Gm7:2 *C7:2 | *Fadd9:1 | *Bbadd9:1 | *C:2 *G7sus4:2 | *C:2 *E7:2';
/** A second thread, wound round the first: it moves where the tune stands still. */
const threadA = ['r:4. E4:8 G4 A4 G4 E4', 'r:4. G4:8 C5 D5 C5 G4', 'r:4. C4:8 F4 G4 F4 C4', 'D4:8 G4 B4 D5 G5:4 D5:4', 'r:4. C4:8 E4 A4 G4 E4', 'r:4. D4:8 G4 B4 D5 B4', 'F4:4. A4:8 C5:4 D5:4', 'E4:4. G4:8 Bb4:4 G4:4'];
const threadA2 = ['r:2 r:8 C4:8 F4 A4', 'D5:4 r:4 r:8 D4:8 G4 B4', 'C5:4 r:4 r:8 E4:8 D4 C4', 'Bb3:4. C4:8 D4:4 E4:4', 'F4:4 r:4 r:8 C4:8 F4 A4', 'Bb4:4 r:4 r:8 D4:8 F4 Bb4', 'C5:2 A4:2', 'G4:2 G#4:2'];

const needles = 'x.xx x.xx x.xx x.xx';
const drive = { kick: 'x..x..x...x.x...', snare: '....X..o....X..o | ....X..o....X... | ....X..o....X..o | ....X..o....X.xx', ohat: '..x...x...x...x.', crash: 'X | . | . | . | x | . | . | .' };
const hooves = { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' };
const catsA = 'G4:2 A4:2 | C5:1 | G4:2 A4:2 | E5:1 | D5:2 C5:2 | A4:1 | G4:1 | G4:1', catsA2 = 'G4:2 A4:2 | C5:1 | G4:2 A4:2 | G5:1 | F5:2 E5:2 | D5:1 | C5:1 | -:2 r:2';
const sparks = [motif('C6', 'major', 'beat'), 'G6 . A6 . C7 . . . A6 . G6 . E6 . . .', motif('C6', 'major', 'beat'), '.'];
/** All seven strands in the same tune. */
const cord = (tune: string[]): Record<'chip' | 'squeeze' | 'muted' | 'koto' | 'reed' | 'cel' | 'fiddle', string[]> => ({ chip: tune, squeeze: tune, muted: tune, koto: tune, reed: tune, cel: tune, fiddle: tune });

export default song({
  id: 'yarnbow-b', title: 'All Nine Lives, One at a Time',
  bpm: 150, key: 'C major', space: 'dream', reverb: 0.55, echo: { beats: 0.75, feedback: 0.4, tone: 3400 },
  tracks: {
    kit: { kit: 'rock', vol: 0.75 },
    hands: { kit: 'hands', vol: 0.8 },
    needles: { kit: 'toy', vol: 0.85, stem: 'music', pan: 0.3, human: 0.4 },
    bass: { inst: 'fingerBass', vol: 0.88 },
    keys: { inst: 'piano', vol: 0.45, pan: -0.3, range: 'E3 E5', vel: 84 },
    stars: { inst: 'harp', vol: 0.42, pan: 0.38, vel: 76 },
    choir: { inst: 'choir', vol: 0.4, voicing: 'open', range: 'F3 F5' },
    thread: { inst: 'clarinet', vol: 0.6, pan: -0.45 },
    night: { inst: 'airPad', vol: 0.4 },
    pull: { inst: 'downer', vol: 0.45 }, air: { inst: 'riser', vol: 0.4 },
    // the cord
    chip: { inst: 'chipPulse', vol: 0.42, stem: 'lead', pan: 0.25, echo: 0.15 },
    squeeze: { inst: 'accordion', vol: 0.5, stem: 'lead', pan: 0.5 },
    muted: { inst: 'mutedTrumpet', vol: 0.68, stem: 'lead', pan: -0.5 },
    koto: { inst: 'koto', vol: 0.75, stem: 'lead', pan: -0.3 },
    reed: { inst: 'ney', vol: 0.62, stem: 'lead', pan: 0.35 },
    cel: { inst: 'celesta', vol: 0.6, stem: 'lead', pan: -0.15, oct: 1 },
    fiddle: { inst: 'violin', vol: 0.78, stem: 'lead', pan: 0.1 },
    lead: { inst: 'sawLead', vol: 0.95, stem: 'lead', echo: 0.15 },
    sky: { inst: 'strings', vol: 0.75, stem: 'lead', pan: 0.1 },
    cat: { inst: 'meow', vol: 1, stem: 'lead', rev: 0.4, echo: 0.2 },
    // last lap: the constellations
    cats: { inst: 'meowChoir', vol: 0.45, stem: 'final' },
    rush: { inst: 'glockenspiel', vol: 0.38, stem: 'final', pan: -0.4 },
    hooves: { kit: 'breaks', vol: 0.5, stem: 'final' },
  },
  sections: {
    // Three, two, one, and here is the end already.
    I: { bars: 4, play: {
      needles: { claves: `o . o . | x . x . | ${needles} | ${needles}` }, sky: { notes: 'F5:8 G5:8 Bb5:2. | G5:8 A5:8 C6:2. | A5:8 C6:8 D6:2. | B5:8 C6:8 D6:4. r:8 r:4', vol: 0.9 }, choir: { notes: '*Bb:1 | *C:1 | *Dm7:1 | *G9sus4:1', vol: [0.7, 1.3] }, keys: push('Bbadd9', 'C6', 'Dm7', 'G9sus4'),
      bass: `${pulse('Bb1', 'C2', 'D2')} | G2 G2 D3 G2 G2 G2 A2 B2`, stars: [fall('Bb4'), fall('C5'), fall('D5', 'b3', '4'), fall('G4', '4')], air: '. | . | . | C7:1', kit: { kick: 'x...x...x...x...', tomL: 'x..x............', tomM: '......x..x......', tomH: '............x.x.', snare: '. | . | . | ....X..xx.xxXxxx', crash: 'X | x | x | X' },
    } },

    // Everybody.
    A: { bars: 8, play: {
      ...cord([...ASK, ...ANSWER]), chip: last([...ASK, ...ANSWER], high), lead: { notes: [ask, answer], vol: 1 }, sky: { notes: skyA, vol: 0.8 }, thread: threadA, keys: push(...chordsA), stars: starsA, choir: choirA, bass: bassA,
      kit: { ...drive, snare: ['....X..o....X..o | ....X..o....X... | ....X..o....X..o | ....X..o....X.xx', '....X..o....X..o | ....X..o....X... | ....X..o....X..o | X..X..X...x...o.'] }, hands: { clap: '. x . x', tamb: 'o.x. o.x. o.x. o.x.' }, needles: { claves: needles }, pull: [rep(7, '.'), 'C7:2. r:4'],
      cats: catsA, rush: sparks, hooves,
    } },

    // Never mind the drummer, we have hands.
    A2: { bars: 8, play: {
      ...cord([...ASK, ...FAREWELL]), chip: '.', squeeze: [...ASK.slice(0, 3), whirr, rep(4, '.')], muted: last([...ASK, ...FAREWELL], 'C5:4 G4:16 E4 D4 C4 B3{fall}:4 r:4'), sky: { notes: skyA2, vol: 0.8 }, thread: threadA2, keys: push(...chordsA2), stars: starsA2, choir: { notes: choirA2, vol: 0.9 },
      bass: [...bassA2.slice(0, 7), 'C3:4 G2:16 E2 D2 C2 A1{fall}:4 r:4'], hands: { kick: 'x..x..x.x.......', clap: '. x . x', tamb: 'o.x. o.x. o.x. o.x.', congaH: '..x...x....x.x..', congaL: '..........x...x.' }, needles: { claves: needles }, pull: ['. | . | .', 'C7:2. r:4', '. | . | .', 'A6:2. r:4'],
      cats: catsA2, rush: sparks, hooves,
    } },

    // The floor has gone. The piano is looking for its other hand.
    B: { bars: 8, play: {
      koto: [...ASK.slice(0, 3), whirr, rep(4, '.')], reed: last([...ASK, ...ANSWER], 'G4:16 E4 D4 C4 r:2.'), cel: { notes: [...ASK, ...ANSWER], vol: 0.9 }, fiddle: { notes: [...ASK, ...ANSWER], vol: 1.2 }, sky: { notes: [...skyA.slice(0, 7), 'G5:16 E5 D5 C5 A4{fall}:4 r:2'], vol: 0.65 },
      keys: { notes: 'C3+G3 . C4+E4 . G3 . C4+E4 . | E3 . C4+E4 . G3 . C4+E4 . | F3 . A3+C4 . C4 . A3+C4 . | G3 . C4+D4 . G3 . B3+D4 . | A3 . C4+E4 . G3 . C4+E4 . | B3 . D4+G4 . G3 . B3+D4 . | D3+A3 . C4+F4 . G3 . C4+F4 . | C4:4 G3:16 E3 D3 C3 A2:4 r:4', vol: 1.25 }, stars: { notes: starsA, vol: 0.8 },
      hands: { kick: 'x..x..x.x.......', snap: '. X . X', shaker: 'X.x.X.x.X.x.X.x.', congaH: '..x...x....x.x..', vol: 1.2 }, needles: { claves: needles }, pull: ['. | . | .', 'C7:2. r:4', '. | . | .', 'A6:2. r:4'],
      cats: { notes: catsA, vol: 0.8 }, hooves: { ...hooves, vol: 0.7 },
    } },

    // Two, and a harp with four strings.
    C: { bars: 4, play: {
      fiddle: { notes: last(ASK, 'G5:16 E5 D5 C5 A4:16 G4 E4 D4 C4{fall}:4 r:4'), vol: 1.3 }, cel: { notes: [ASK[0], ASK[1], 'D5:4 C5:8 A4{fall}:4 r:4.', '.'], vol: 1.1 }, stars: { notes: 'C4 E4 G4 C5 G4 E4 G4 E4 | C4 E4 G4 C5 G4 E4 G4 E4 | F3 A3 C4 G4 C4 A3 C4 A3 | G3 C4 D4 G4 . . . .', vol: 1.3 }, thread: { notes: ['.', 'r:4. G4:8 C5 D5 C5 G4', 'r:4. C4:8 A3{fall}:4 r:4', '.'], vol: 0.9 },
      hands: { kick: 'x.......x.x.....', snap: '. X . X', shaker: 'x.x.x.x.x.x.x.x.', vol: 1.2 }, needles: { claves: needles }, pull: '. | . | . | C7:2. r:4', cats: { notes: 'E4:1 | G4:1 | F4:1 | D4:2. r:4', vol: 0.8 }, hooves: { hat: 'x.x.x.x.x.x.x.x.', kick: 'x.......x.......', vol: 0.6 },
    } },

    // One. It thinks nobody is listening.
    S: { bars: 4, play: {
      cat: { notes: ['G4:4 A4:8 C5:2+8', 'G4:4 A4:8 G5{vib}:2+8', 'F5:4 E5:8 D5:4. r:4', '.'], vol: 1.25 }, night: { notes: 'C4+E4+G4:1 | -:1 | F4+A4+D5:1 | F4+G4+B4:1', vol: [0.8, 1.1] }, needles: { claves: `${needles} | ${needles} | ${needles} | x.xx x.xx xxxx xxxx`, vol: [1, 1, 1.4] },
      hands: { kick: 'x.......x....... | x.......x....... | x.......x....... | .', snap: '. X . X | . X . X | . X . X | .', vol: 1.2 }, cats: { notes: '. | E4:1 | F4:1 | B4:2. r:4', vol: 0.8 }, hooves: { hat: 'x.x.x.x.x.x.x.x.', kick: '. | . | . | x.x.x.x.xxxx....', vol: 0.6 },
    } },

    // Knit one, purl two. In again, round, through, and off comes a new one.
    K: { bars: 8, play: {
      needles: { claves: 'x.xx x.xx x.xx x.xx', woodH: ['. | . | . | .', '..x...x...x...x.', '%', 'x.x.x.x.x.x.x.x.', 'xxxxxxxx........'] },
      fiddle: ['C5:8 D5:8 F5:2.', 'D5:8 E5:8 F#5:2.', 'D5:8 E5:8 G5:2.', 'E5:8 F#5:8 G#5:2.', 'E5:8 G5:8 A5:2.', 'F5:8 G5:8 Bb5:2.', 'G5:8 A5:8 C6:2.', 'A5:8 B5:8 C#6:4. r:8 r:4'], cel: ['.', 'D5:8 E5:8 F#5:2.', 'D5:8 E5:8 G5:2.', 'E5:8 F#5:8 G#5:2.', 'E5:8 G5:8 A5:2.', 'F5:8 G5:8 Bb5:2.', 'G5:8 A5:8 C6:2.', 'A5:8 B5:8 C#6:4. r:8 r:4'],
      reed: ['. | .', 'r:2 G4:8 A4:8 B4:4', 'r:2 G#4:8 B4:8 D5:4', 'r:2 A4:8 C5:8 E5:4', 'r:2 Bb4:8 D5:8 F5:4', 'r:2 C5:8 E5:8 G5:4', 'E5:8 G5:8 A5:4. r:8 r:4'], koto: ['. | . | .', 'E4:16 G#4 B4 D5 E5 D5 B4 G#4 E4:16 G#4 B4 D5 E5 D5 B4 G#4', 'A4:16 C5 E5 A5 E5 C5 A4 C5 A4:16 C5 E5 A5 E5 C5 A4 C5', 'Bb4:16 D5 F5 Bb5 F5 D5 Bb4 D5 Bb4:16 D5 F5 Bb5 F5 D5 Bb4 D5', 'C5:16 E5 G5 C6 G5 E5 C5 E5 C5:16 E5 G5 C6 G5 E5 C5 E5', 'C#5:16 E5 G5 A5 C#6!:4 r:2'],
      squeeze: ['. | . | . | .', 'A4+C5+E5:1', 'Bb4+D5+F5:1', 'C5+E5+G5:1', 'C#5+E5+A5:2 r:2'], muted: ['. | . | . | . | .', 'r:2 D5:8 F5:8 Bb5:4', 'r:2 E5:8 G5:8 C6:4', 'A5:8 B5:8 C#6:4. r:8 r:4'], chip: { notes: ['. | . | . | . | . | .', 'E5:16 G5 C6 G5 E5 G5 C6 G5 E5:16 G5 C6 G5 E5 G5 C6 G5', 'E5:16 G5 A5 C#6 E6!:4 r:2'], vol: 0.8 },
      stars: [fall('F4'), fall('D5'), fall('G4'), fall('E5'), fall('A4', 'b3', '4'), fall('Bb4'), fall('C5'), '. . . . . . . .'], keys: ['. | .', push('G', 'E7', 'Am', 'Bbadd9', 'C'), '*A7:4. =:8 r:2'], bass: ['.', 'F#2:4 F#2:4 F#2:4 F#2:4', pulse('G2', 'G#2'), 'A2 A2 E3 A2 A2 E3 A2 E3 | Bb2 Bb2 F3 Bb2 Bb2 F3 Bb2 F3 | C3 C3 G3 C3 C3 G3 C3 G3 | C#3 C#3 C#3 C#3 . . . .'], choir: { notes: ['. | . | . | . | .', '*Bb:1', '*C:1', '*A7:2 r:2'], vol: 1.2 }, air: [rep(6, '.'), 'A7:1', '-:2 r:2'],
      hands: { snap: '. x . x | . x . x | . x . x | . x . x | . | . | . | .', clap: '. | . | . x . x | . x . x | . x . x | . x . x | x x x x | x x . .' }, kit: { kick: ['. | . | . | .', rep(3, 'x...x...x...x...'), 'x...x...........'], snare: ['. | . | . | .', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'xxxxxxxxX.......'], crash: [rep(7, '.'), '........X.......'] },
      cats: '. | . | D4+G4+B4:1 | E4+G#4+B4:1 | E4+A4+C5:1 | F4+Bb4+D5:1 | G4+C5+E5:1 | A4+C#5+E5:2 r:2', hooves,
    } },

    // In one piece. It does not even show.
    F: { bars: 8, like: 'A', transpose: 2, play: { chip: [...ASK, ...ANSWER], lead: { notes: [ask, answer], vol: 1.15 }, kit: { ...drive, ride: 'x.o.x.o.x.o.x.o.' }, pull: null } },
    F2: { bars: 8, like: 'A2', transpose: 2, play: {
      ...cord([...ASK, ...FAREWELL]), lead: { notes: [ask, farewell], vol: 1.15 }, bass: [...bassA2.slice(0, 7), 'C3 C3 G2 C3 E2 E2 G2 B2'], keys: push(...chordsA2.slice(0, 7), 'C'), stars: [...starsA2.slice(0, 7), fall('C5')], choir: `${choirA2.split(' | ').slice(0, 7).join(' | ')} | *C:1`, thread: [...threadA2.slice(0, 7), 'E4:2 r:2'],
      kit: { ...drive, snare: '....X..o....X..o | ....X..o....X.oo | ....X..o....X..o | ....X..x..x.XxXx | ....X..o....X..o | ....X..o....X.oo | ....X..x....X..x | X.xxX.xxX.xxXXXX', ride: 'x.o.x.o.x.o.x.o.' }, hands: { clap: '. x . x', tamb: 'o.x. o.x. o.x. o.x.' }, pull: null,
    } },

    // There is something hanging out of it, though.
    T: { bars: 4, play: {
      lead: 'D5:1 | -:2. r:4 | . | .', koto: [motif('D4', 'major', 'half'), '.', '.'], muted: ['. | .', motif('D4', 'major', 'half').split(' | ')[0], 'E5:4 D5:4 A4:2'], fiddle: ['D6:1', '-:1', 'r:4 D5:8 E5:8 F#5:4 A5:4', 'G5{vib}:2. r:4'], cel: ['. | .', '. | r:2 G5:16 F5 D5 C5 A4:16 G4 F4 D4'],
      keys: push('Dadd9', 'G6', 'Dadd9', 'G9sus4'), choir: '*D:1 | *G:1 | *D:1 | *G9sus4:1', stars: [fall('D5'), fall('G4'), fall('D5'), fall('G4', '4')], bass: 'D3 D3 A2 D3 D3 A2 D3 A2 | D3 D3 B2 D3 D3 B2 D3 B2 | D3 D3 A2 D3 F#3 D3 A2 F#2 | G2 G2 D3 G2 G2 G2 A2 B2',
      kit: { kick: 'x..x..x...x.x...', snare: '....X..o....X..o | ....X..o....X.oo | ....X..o....X..o | ....X..xx.xxXxXX', ohat: '..x...x...x...x.', crash: 'X | . | x | .' }, hands: { clap: '. x . x', tamb: 'o.x. o.x. o.x. o.x.' }, needles: { claves: needles }, pull: '. | . | . | r:2 A6:2',
      cats: 'F#4+A4+D5:1 | G4+B4+D5:1 | F#4+A4+D5:1 | G4+C5+D5:2. r:4', hooves,
    } },
  },
  intro: 'I',
  form: 'A A2 B C S K F F2 T',
});
