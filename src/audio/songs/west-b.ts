// Happily Ever Before: the same story, told from the last page to the first.
//
// It begins with the end: the trumpets, the choir, the bell and both tunes at once, in full gallop towards THE END (H). Then the duel, with
// the crack of the tail first and the staring afterwards (S), so that the longer it lasts the less has happened. After that somebody asks
// "really?", and everything gets smaller. The whistler's four top notes, which grew all morning, shrink: G, F sharp, E, and then the D it had
// been in the first place (V). Whoever is not needed for the truth goes home: choir, second trumpet, rhythm guitar, drums. The trumpet puts
// its mute in (N), remembers one good evening on the porch (Q), and leaves too.
//
// What remains is one cat, whistling, on foot (W): the horse was hired. He gets a long way down the road before the book falls open at the end
// again. On the last lap a second pair of boots comes along behind. They do not fit, and they do not miss a puddle.
import { motif, song } from '../sequencer.ts';
import { at, boing, gallop, lonely, pads, plains, tale, trot } from './west.ts';

const power = (bars: string): string => gallop(bars.replaceAll('m', '').replaceAll('7', ''));
const rides = 'B1 F#2 | G1 D2 | D2 A1 | A1 E2 | E2 B1 | B1 F#2 | C2 G2 | F#1 C#2';
/** The four sentences in the wrong order, which is the right one: from the giant down to the tabby. */
const truth = [...tale.slice(6, 8), ...tale.slice(4, 6), ...tale.slice(2, 4), ...tale.slice(0, 2)];
const truthChords = 'C | D | Em | Bm | G | A | Bm | Bm', truthBass = 'C2 G2 | D2 A1 | E2 B1 | B1 F#2 | G1 D2 | A1 E2 | B1 F#2 | B1 F#2';
const four = { woodL: 'x... x... x... x...', woodH: '..ox ..ox ..ox ..ox' };
const second = ['D4:4 F#4:4 B4:2', 'B4:4. B4:8 G4:2', 'F#4:4 A4:4 D5:2', 'C#5:4. B4:8 A4:2', 'B4:4 E5:4 G5:2', 'F#5:4. D5:8 B4:2', 'C5:4. G4:8 G4:4 E4:4', 'A#4:4 C#5:4 C#5:2'];
/** Boots, a size and a half too large. */
const boots = { kick: 'x... ..x. x... ..x.', splash: '.... x... .... x..o' };

export default song({
  id: 'west-b', title: 'Happily Ever Before',
  bpm: 104, key: 'B minor', space: 'spring', reverb: 1, echo: { beats: 0.75, feedback: 0.36, tone: 2300 },
  tracks: {
    kit: { kit: 'rock', vol: 0.72 },
    drum: { kit: 'orchestra', vol: 0.6 },
    horse: { kit: 'porch', vol: 0.95, pan: 0.05 },
    tail: { kit: 'porch', vol: 1.15, stem: 'music', rev: 0.45, echo: 0.15 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    spanish: { inst: 'nylonGuitar', vol: 0.55, pan: -0.38, voicing: 'triad', range: 'F#3 F#4', strum: 10 },
    chug: { inst: 'mutedGuitar', vol: 0.3, pan: 0.42, voicing: 'power', range: 'F#2 F#3' },
    jaw: { inst: 'jawHarp', vol: 0.7, pan: 0.25 },
    plain: { inst: 'strings', vol: 0.4, range: 'B3 B4', voicing: 'open' },
    crew: { inst: 'choir', vol: 0.46, range: 'B3 B4', voicing: 'triad' },
    dread: { inst: 'tremoloStrings', vol: 0.4 },
    bell: { inst: 'churchBell', vol: 0.55, pan: -0.2 },
    // the tellers, in the order in which they leave
    horn: { inst: 'trumpet', vol: 1.3, stem: 'lead', echo: 0.14, rev: 0.4 },
    pal: { inst: 'trumpet', vol: 0.75, stem: 'lead', pan: -0.3, rev: 0.4 },
    mute: { inst: 'mutedTrumpet', vol: 1.05, stem: 'lead', pan: 0.12, echo: 0.2, rev: 0.45 },
    twang: { inst: 'surfGuitar', vol: 0.95, stem: 'lead', pan: -0.15, echo: 0.12 },
    lips: { inst: 'whistle', vol: 1.15, stem: 'lead', echo: 0.2, pan: 0.05 },
    // last lap: a small cat, and what it has on its feet
    boots: { kit: 'rain', vol: 1.35, stem: 'final', pan: 0.2 },
    squeak: { inst: 'clarinet', vol: 0.75, stem: 'final', pan: 0.35 },
    roll: { inst: 'banjo', vol: 0.6, stem: 'final', pan: -0.35, range: 'F#3 F#4', arp: { rate: 16, mode: 'updown', octaves: 2 } },
  },
  sections: {
    // "... and they lived happily ever after." Shuts the book. Opens it again, because somebody is still awake.
    I: { bars: 3, play: {
      horn: 'E5:4 G5:4 B5!:2 | A#5:4. G5:8 F#5:2 | B5{vib}:2. r:4', pal: 'B4:4 E5:4 G5!:2 | F#5:4. C#5:8 A#4:2 | D5:2. r:4', crew: '*Em:1 | *F#7:1 | *Bm:2. r:4', plain: '*Em:1 | *F#7:1 | *Bm:2. r:4',
      bass: 'E2:1 | F#2:2 F#1:2 | B1:2. r:4', bell: '. | . | B3:1', spanish: '*Em{roll}:1 | *F#7{roll}:1 | *Bm:2. r:4', drum: { roll: 'r | r | .', crash: 'x... | . | X...', kick: 'x... | . | X...' }, tail: { swish: '. | . | .... .... ..x. ....', clap: '. | . | .... .... .... X...' },
    } },

    // The last page. Sunset, title, everybody.
    H: { bars: 8, play: {
      horn: lonely, pal: second, lips: { notes: [motif('B4', 'minor', 'bar'), 'G5:4 B5:4 E6:2', 'D6:4 F#6:4 B6:2', 'G6:4 E6:4 C6:2', 'A#5:4 C#6:4 F#6:2'], vol: 0.85 },
      twang: { notes: at(8, { 2: 'r:2 F#4:16 A4 B4:8 A4:16 B4 D5:8', 4: 'r:2 A4:16 C#5 E5:8 C#5:16 A4 E4:8', 6: 'r:2 F#4:16 A4 B4:8 A4:16 F#4 D4:8', 8: 'r:2 F#4:16 G4 A#4:8 C#5:16 A#4 F#4:8' }), vol: 0.9 },
      spanish: gallop(plains), chug: power(plains), bass: trot(rides), crew: { notes: pads(plains), vol: 1.2 }, plain: { notes: pads(plains), vol: 1.2 }, bell: 'B3:1 | . | . | . | E4:1 | . | . | .', jaw: 'B2! . . . . . . . . . B2 . . B2 . . | .',
      horse: four, kit: { kick: 'x... ..x. x... ..x.', snare: '.... x..o .... x..o | .... x..o .... x.oo | .... x..o .... x..o | .... x..o .o.. xxXx', ride: 'x.o. x.o. x.o. x.o.' }, drum: { crash: at(8, { 1: 'X...', 5: 'x...' }), tomL: at(8, { 4: '.... .... .... xxXX', 8: '.... .... .... xxXX' }) },
      tail: { swish: at(8, { 2: '.... .... ..x. ....', 6: '.... .... ..x. ....' }), clap: at(8, { 2: '.... .... .... X...', 6: '.... .... .... X...' }) },
      roll: pads(plains), boots, squeak: { notes: ['F#4 A4 B4 - F#4 A4 D5 -', 'G4:8 B4 D5 B4 G4 B4 D5:4', '.', '.', 'E5:8 G5 B5 G5 E5 G5 B5:4', 'D5:8 F#5 B5 F#5 D5 F#5 B5:4', 'C5:8 E5 G5 E5 C5 E5 G5:4', 'A#4:8 C#5 E5 C#5 F#5:2'] },
    } },

    // High noon, from twelve down to half past eleven. First he wins, then he draws, then he blinks; then they have not met.
    S: { bars: 6, play: {
      tail: { clap: 'X... .... .... .... | . | . | .... .... .... X... | . | .', swish: '. | .... .... .... ..x. | . | .... .... ..x. .... | . | .' },
      horn: { notes: ['F#5:8t E5 F#5 E5:4 C#5:8t D5 C#5 A#4:4', 'E5:8t D5 E5 C5:4 D5:8t C5 D5 B4:4', 'r:2 A4:8t B4 A4 G4:4', '.', '.', '.'], vol: 0.95 },
      mute: { notes: ['.', '.', '.', 'r:2 F#4:8t G4 F#4 E4:4', '.', 'r:2. r:8 F#4?:8'], vol: 0.9 },
      twang: ['A#4!:8 A#4 A4 A4 G4 G4 F#4 F#4', motif('B3', 'minor', 'beat'), 'F4!{vib}:2 r:2', 'B3!:4 r:4 r:8 D4:8 E4:4', 'D4!{vib}:2 r:2', 'B3:4 r:4 r:8 A3:8 B3:4'],
      dread: { notes: 'A#4+C#5+F#5:1 | B4+F#5:2 C5+G5:2 | B4+F5:1 | B4+E5:1 | B4+D5:1 | B4+D5:1', vol: [1.5, 0.4] },
      bass: { notes: 'F#1 . F#1 F#1 F#1 . F#1 F#1 F#1 . F#1 F#1 F#1 F#1 F#1 F#1 | B1 . B1 B1 B1 . B1 B1 C2 . C2 C2 C2 . C2 C2 | B1! - . B1 . . B1 . B1! - . B1 . . B1 . | B1:2 r:4 B1:4 | B1! - . . . . B1 . B1! - . . . . . . | B1:1', vol: [1, 0.9] },
      spanish: { notes: `${gallop('F#7 | Bm C')} | . | . | . | .`, vol: [1.1, 0.8, 0.8] }, jaw: '. | . | B2! . . B2 . . B2 . B2! . . B2 . . B2 . | B2! . . . . . B2 . B2 . . . B2 . . . | B2!:4 r:4 B2:4 r:4 | B2!:4 r:2.', bell: '. | . | B3:1 | . | B3:1 | .',
      horse: { woodL: 'x... x... x... x...  | x... x... x... x... | x... x... x... x... | x... x... x... x... | o... o... o... o... | o... o... o... o...', woodH: '..xx ..xx ..xx ..xx | ..ox ..ox ..ox ..ox | ..ox ..ox ..ox ..ox | ..oo ..oo ..oo ..oo | ..oo ..oo ..oo ..oo | ..oo ..oo ..oo ..oo', ohat: '. | . | .... x... .... x... | .... x... .... x... | .... .... x... .... | .... .... x... ....' },
      kit: { kick: 'X.x. x.x. x.x. x.x. | x... x... x... x... | x... .... x... .... | x... .... .... .... | . | .', snare: 'xxxx xxxx oooo oooo | oooo oooo .... .... | . | . | . | .' },
      boots, roll: '*F#7:1 | *Bm:2 *C:2 | . | . | . | .', squeak: at(6, { 4: 'r:2 F#5^:8t G5^ F#5^ E5^:4' }),
    } },

    // "Well. He may have been about so high." The hand comes down.
    V: { bars: 8, play: {
      lips: truth, spanish: gallop(truthChords), bass: trot(truthBass), jaw: [...Array<string>(6).fill('.'), boing, boing], plain: { notes: pads(truthChords), vol: [1, 0.3] },
      twang: { notes: at(8, { 2: 'r:2 r:8 F#4:16 A4 D5:8 F#5', 4: 'r:2 r:8 D4:16 E4 F#4:8 B4', 6: 'r:2 r:8 C#4:16 E4 A4:8 C#5', 8: motif('B3', 'minor', 'beat') }), vol: 0.9 },
      horse: { ...four, kick: 'x... .... x... ....', hat: '.... x... .... x...' }, kit: { kick: ['x... ..x. x... ..x.', '%', '%', '%', 'x... .... ..x. ....', '%', '%', '%'], snare: ['.... x..o .... x..o', '%', '%', '.... x..o .... x...', '.... o... .... o...', '%', '.', '.'] },
      tail: { swish: at(8, { 4: '.... .... ..x. ....' }), clap: at(8, { 4: '.... .... .... X...' }) },
      roll: pads(truthChords), boots, squeak: at(8, { 2: 'r:4 F#5^:8 D5^ A4^:4 r', 4: 'r:4 D5^:8 B4^ F#4^:4 r', 6: 'r:4 C#5^:8 A4^ E4^:4 r', 8: motif('B3', 'minor', 'beat') }),
    } },

    // The trumpet's tune once more, with a hat over it. It was a river. It was more of a puddle.
    N: { bars: 8, play: {
      mute: lonely, spanish: { notes: ['B2 F#3 B3 D4 F#4 D4 B3 F#3', 'G2 D3 G3 B3 D4 B3 G3 D3', 'D3 A3 D4 F#4 A4 F#4 D4 A3', 'A2 E3 A3 C#4 E4 C#4 A3 E3', 'E3 B3 E4 G4 B4 G4 E4 B3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'C3 G3 C4 E4 G4 E4 C4 G3', 'F#2 C#3 F#3 A#3 E4 C#4 A#3 F#3'], vol: 1.2 },
      bass: 'B1:4. B1:8 F#2:2 | G1:4. G1:8 D2:2 | D2:4. D2:8 A1:2 | A1:4. A1:8 E2:2 | E2:4. E2:8 B1:2 | B1:4. B1:8 F#2:2 | C2:4. C2:8 G2:2 | F#1:4. F#1:8 C#2:2', plain: { notes: pads(plains), vol: [0.7, 0.5] },
      twang: { notes: at(8, { 2: 'r:2 F#4:16 A4 B4:8 A4:16 B4 D5:8', 6: 'r:2 F#4:16 A4 B4:8 A4:16 F#4 D4:8' }), vol: 0.75 },
      horse: { ...four, kick: 'o... .... o... ....', ohat: '.... x... .... x...' }, jaw: at(8, { 8: 'r:2 B2:8 r:8 B2:4' }), roll: { notes: pads(plains), vol: 0.8 }, boots,
      squeak: { notes: second, vol: 0.9 },
    } },

    // The porch, for a moment, in D major. This is the part that was true.
    Q: { bars: 4, play: {
      mute: { notes: motif('D4', 'major', 'bar'), vol: 0.9 }, spanish: { notes: ['D3 A3 D4 F#4 A4 F#4 D4 A3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'E3 B3 D4 G4 B4 G4 D4 B3', 'A2 E3 A3 C#4 E4 C#4 A3 E3'], vol: 1.15 }, bass: 'D2:2 A1:2 | B1:2 F#2:2 | E2:2 B1:2 | A1:2 E2:2',
      plain: { notes: '*D:1 | *Bm:1 | *Em7:1 | *A:1', vol: 0.6 }, horse: { woodL: 'o... o... o... o...', woodH: '..oo ..oo ..oo ..oo', rim: '.... .... o... ....', shaker: '..oo .... ..oo ....', ohat: at(4, { 1: '.... .... .... x...' }) }, boots, roll: { notes: '*D:1 | *Bm:1 | *Em:1 | *A:1', vol: 0.6 },
    } },

    // And this is how he left. Two feet; the horse had to be back by six.
    W: { bars: 8, play: {
      lips: { notes: ['A5:4 B5:4 D6{vib}:2', 'A5:4 B5:4 F#6{vib}:2', 'E6:4 D6:4 B5{vib}:2', 'A5{vib}:2. r:4', 'r:8 F#5:8 B5 C#6 D6:4. C#6:8', 'B5:4. A5:8 F#5{vib}:2', 'r:8 F#5:8 B5 A5 F#5:4. E5:8', 'F#5{vib}:2. r:4'], vol: [1.1, 0.95, 0.6] },
      spanish: { notes: ['D3 A3 D4 F#4 A4 F#4 D4 A3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'G2 D3 G3 B3 D4 B3 G3 D3', 'A2 E3 A3 C#4 E4 C#4 A3 E3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'B2 F#3 B3 D4 F#4 D4 B3 F#3', 'E3 B3 E4 G4 B4 G4 E4 B3', 'F#2:8 C#3 F#3 A#3 *F#7:2'], vol: [1.4, 1.2, 0.9] },
      jaw: { notes: at(8, { 2: 'r:2 B2:8 r:8 B2:4', 6: 'r:2 B2:8 r:8 B2:4' }), vol: 0.7 },
      horse: { kick: 'x... .... x... .... ', snare: '.... o... .... o...', ohat: '..o. .... ..o. ....', shaker: '..oo ..oo ..oo ..oo' }, tail: { swish: at(8, { 8: '.... .... ..x. ....' }), clap: at(8, { 8: '.... .... .... X...' }) },
      boots: { ...boots, vol: 0.9 }, squeak: { notes: ['.', 'r:2 r:8 B4^:8 D5^:4', '.', 'r:4 E5^:8 C#5^ A4^:4 r', '.', 'r:2 r:8 B4^:8 D5^:4', '.', 'A#4^:4 C#5^ F#5^:2'], vol: 0.8 },
    } },
  },
  intro: 'I',
  form: 'H S V N Q W',
});
