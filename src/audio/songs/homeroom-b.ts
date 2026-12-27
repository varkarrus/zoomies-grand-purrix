// Golden Meowr: Eight Twenty-Nyan some hours later. The same score, bar for bar, sung by Catsune Myew in English, on the way home.
//
// What evening does to it: 156 beats instead of 174, and a whole tone lower, in B. The last chorus climbs a whole tone as it did in the morning, and so
// it ends in D flat, exactly where the day began. The machines have gone home first: no drum computer, no console, no synthesiser running off with the
// tune. Instead an electric piano, a steel-string guitar, an organ, and the school's brass band, which has practice until five and is in the way.
// The bass strolls where it used to gallop.
//
// The hook is "Race you home!", because the Zoomies motif says it by itself: short short long. What the last one is changes every time. The warm spot
// starts as a patch of sun and ends as an inch, and only then there is room for two. In the middle she could walk, for once. She does think about it.
// She walks before she runs. The verses, the crossing, the quiet place and the last word lie an octave below the choruses, where people talk: there one
// understands every word, and the choruses have somewhere to lift off from. "Clock says one" is the hook already, at walking pace. The band stays above
// and below her while she talks: the guitar has its capo on, the organ waits, and the drums hold back a little.
//   last lap: the band has caught up. Field drums, bell lyra, a trumpet with the motif at double speed, and the first rockets over the river.
// The words live in ../karaoke-b.ts, how she pronounces them in ../english.ts.
import { rep, motif, shift, song } from '../sequencer.ts';
import { BPM, FORM, wordsOf } from '../karaoke-b.ts';
import { english } from '../english.ts';
import { chorusChords, chorusChords2, held, strings1, strings2, twinkle } from './homeroom.ts';

/** Written in D like the morning song, so that one can lay the two side by side; sung in B. */
const HOME = -3;

/** One bar per item, "G A" = half a bar each. A dotted quarter, then the next beat comes early and stays: the push of the morning with its hands in its pockets. 'G ~A': where the voice holds a note over the push, the A waits for its beat. */
const lean = (...chords: string[]): string => chords.map((c) => { const [a, b = a] = c.split(' '), then = b.replace('~', ''); return `*${a}:4. *${b === then ? b : a}:8 *${then}:4. *${then}^:8`; }).join(' | ');
/** Down, down-up, up-down-up: the guitar of everybody who has ever owned one. */
const strum = (...chords: string[]): string => chords.map((c) => { const [a, b = a] = c.split(' '); return `*${a} - *${a}? *${a}{up} . *${b}{up} *${b} *${b}?{up}`; }).join(' | ');
/** The organ holds the plain chords: the sevenths belong to the electric piano, and two people playing sevenths is one too many. */
const plain = held('G', 'A', 'D/F#', 'Bm', 'G', 'A', 'Bm F#m', 'Em A'), plain2 = held('G', 'A', 'D/F#', 'Bm', 'Em', 'A', 'G A', 'Asus4 D');
/** Root, a step before the beat, and up over the fifth. 'F#1/3': over the note three semitones up instead, where the chord stands on its third. */
const stroll = (...roots: string[]): string => roots.map((c) => { const [[a, x = 7], [b, y = 7] = ['']] = c.split(' ').map((r) => { const [n, up = 7] = r.split('/'); return [n, +up] as [string, number]; }); return b ? `${a}:4. ${shift(a, x)}:8 ${b}:4 ${shift(b, 12)}^:8 ${shift(b, y)}` : `${a}:4. ${a}:8 ${shift(a, 12)}:4 ${shift(a, x)}:8 ${a}`; }).join(' | ');

const hook = ['A4 B4 D5 -', 'A4 B4 F#5 -'], hookLow = ['D4 G4 B4 -', 'E4 A4 C#5 -'], nya = 'A4 B4 D5 - A4 B4 F#5 -';
const chorus = [...hook, 'E5:4 D5:4 B4:4. A4:8', 'A4:2. r:4', '. B4 D5 E5 - E5 D5 .', '. C#5 E5 E5 - F#5 E5 -', nya, 'E5 D5 B4 - A4 - . .'];
const chorus2 = [...hook, 'E5 D5 B4 -', 'A4 B4 A4 - - - - .', 'B4 D5 E5 - E5 D5 B4 -', '. E5 E5 G5 - E5 C#5 -', nya, 'E5 D5 B4 - D5{vib} - - -'];
/** In the last two choruses the patch of sun has shrunk, and the tune about it has shrunk with it. */
const lastly = (notes: string[], bars: Record<number, string>): string[] => notes.map((bar, i) => bars[i + 1] ?? bar);
const under = [...hookLow, 'B4:4 A4:4 F#4:4. F#4:8', 'F#4:2. r:4', '. G4 B4 B4 - B4 B4 .', '. A4 C#5 C#5 - C#5 C#5 -', 'F#4 F#4 B4 - F#4 F#4 C#5 -', 'B4 B4 G4 - E4 - . .'];
const under2 = [...hookLow, 'B4 A4 F#4 -', 'F#4 F#4 F#4 - - - - .', 'G4 B4 B4 - B4 B4 G4 -', '. C#5 C#5 E5 - C#5 A4 -', 'D4 G4 B4 - E4 A4 C#5 -', 'B4 B4 G4 - A4 - - -'];
/** The second verse. Low lies low, grow grows, ten feet are tall, and from head to tail it is a long way down. */
const verse2 = ['A3 B3 D4 - D4 B3 A3 -', '. A3 B3 C#4 - B3 A3 -', 'A3 B3 D4 - A3 B3 D4 -', '. C#4 C#4 E4 - C#4 C#4 .', 'D4 B3 G3 - A3 B3 D4 -', '. A3 B3 D4 - E4 F#4 .', 'B3 D4 E4 - D4 C#4 B3 -', '. A3 B3 C#4 - C#4 E4 .'];
interface Sung { notes: string | string[]; words: string; vol?: number; oct?: number }
/**
 * What she sings up high, she also murmurs an octave below, 8 dB softer. That is for the words: up there her harmonics are 500 Hz apart and
 * jump over the resonances that make a vowel, and those of the murmur fall into the gaps.
 */
const murmured = (notes: string | string[], words: string, vol = 1): Record<'myew' | 'murmur', Sung> => ({ myew: { notes, words, vol }, murmur: { notes, words, vol, oct: -1 } });
/** Lead and murmur, two doubles and the part below, all with the same words. `vol`: a chorus full of cymbals needs more of the lead, or her consonants drown. */
const sung = (notes: string[], low: string[], section: string, vol: number): Record<'myew' | 'murmur' | 'left' | 'right' | 'low', Sung> => {
  const words = wordsOf(section);
  return { ...murmured(notes, words, vol), left: { notes, words }, right: { notes, words }, low: { notes: low, words } };
};

/** Every other bar, for the doubles: a friend on either side joins in where the joke is. */
const punchlines = (notes: string[], section: string): Sung => ({ notes: notes.map((bar, i) => (i % 2 ? bar : '.')), words: wordsOf(section).split(' | ').map((bar, i) => (i % 2 ? bar : '.')).join(' | ') });

const beat = { kick: 'x.....x.x....... | x.....x.x.....x.', snare: '....X.......X..o', hat: '6.4.6.4.6.4.6.4.', crash: 'x | . | . | . | . | . | . | .' };
const chorusBeat = { kick: 'x.....x.x.....x.', snare: rep(3, '....X.......X...') + ' | ....X..o....X.xx', ride: 'x.o.x.o.x.o.x.o.', ohat: '..............x.', crash: 'X | . | . | . | x | . | . | .' };
/** The chords of the morning, without the major seventh next to her root, and with patience where she is still holding a note. */
const calmly = (chord: string): string => chord.replace('Gmaj7', 'G6').replace(' ', ' ~');
/** What the brass band throws in while she holds "home". */
const answers = 'r:2 r:8 G4+B4+D5^:8 G4+B4+D5^ r | r:2 r:8 A4+C#5+E5^:8 A4+C#5+E5^ r | D5:2 A4:2 | B4+D5:4. B4+D5^:8 r:8 A4^:8 B4 C#5 | D5:2. B4:4 | C#5:2. E5:4';
/** The last lap of every section: field drums, and a bell lyra that has the motif by heart. The weight is in the big drum: snares rattle where her words are. */
const parade = { kick: 'X.....x.X.......', snare: 'x.oo5.o5x.oo5.55 | x.oo5.o5x.55x5x5' }, lyra = motif('D5', 'major', 'beat');

export default song({
  id: 'homeroom-b', title: 'Golden Meowr',
  bpm: BPM, swing: 0.53, key: 'B major', space: 'hall', reverb: 0.75, echo: { beats: 0.75, feedback: 0.28, tone: 2600 },
  tracks: {
    kit: { kit: 'rock', vol: 0.66 },
    shake: { kit: 'hands', vol: 0.5 },
    bass: { inst: 'fingerBass', vol: 0.86 },
    keys: { inst: 'epiano', vol: 0.5, pan: -0.3, voicing: 'rootless', range: 'A3 F#5', vel: 84 },
    strum: { inst: 'steelGuitar', vol: 0.42, pan: 0.42, voicing: 'triad', range: 'E3 E4' },
    crunch: { inst: 'distGuitar', vol: 0.24, pan: -0.55, voicing: 'power', range: 'A2 A3' },
    organ: { inst: 'gospelOrgan', vol: 0.3, pan: 0.5, voicing: 'triad', range: 'A2 E4' },
    pluck: { inst: 'nylonGuitar', vol: 0.3, pan: 0.3, echo: 0.2, vel: 72 },
    sky: { inst: 'strings', vol: 0.4, pan: 0.12 },
    bed: { inst: 'warmPad', vol: 0.36, voicing: 'open', range: 'D3 D5' },
    band: { inst: 'brass', vol: 0.46, pan: -0.25 },
    crossing: { inst: 'glockenspiel', vol: 0.36, pan: 0.4 },
    bell: { inst: 'tubularBells', vol: 0.52, pan: -0.2 },
    // the singer, and the singer, and the singer
    myew: { inst: 'catsune', vol: 1.6, stem: 'lead', human: 0.3, echo: 0.08 },
    murmur: { inst: 'catsune', vol: 0.6, stem: 'lead', human: 0.6 },
    left: { inst: 'catsune', vol: 0.42, stem: 'lead', pan: -0.7, human: 1.6, vel: 84 },
    right: { inst: 'catsune', vol: 0.42, stem: 'lead', pan: 0.7, human: 1.6, late: 6, vel: 84 },
    low: { inst: 'catsune', vol: 0.5, stem: 'lead', pan: 0.25, human: 1, vel: 80 },
    horn: { inst: 'trumpet', vol: 0.66, stem: 'lead', pan: -0.12, echo: 0.2 },
    // last lap
    gang: { inst: 'catsune', vol: 0.9, stem: 'final', pan: -0.35, human: 1.5, echo: 0.15 },
    lyra: { inst: 'glockenspiel', vol: 0.38, stem: 'final', pan: 0.35, echo: 0.15 },
    parade: { kit: 'orchestra', vol: 0.74, stem: 'final' },
    rockets: { inst: 'whistle', vol: 0.3, stem: 'final', pan: 0.55, echo: 0.3 },
  },
  sections: {
    // One look at the clock, and this time it is on her side.
    I: { bars: 4, transpose: HOME, play: {
      ...murmured([nya, 'E5 D5 B4 - D5 - - -', 'B4 A4 G4 . C#5 B4 A4 .', 'D5 - F#5{vib} - - - . .'], wordsOf('I'), 1.2),
      left: { notes: ['. | .', 'G4 E4 D4 . A4 G4 E4 .', 'B4 - D5 - - - . .'], words: english('. | . | last bell rings last bell rings | lets go') },
      right: { notes: ['. | .', 'B4 A4 G4 . C#5 B4 A4 .', 'D5 - F#5 - - - . .'], words: english('. | . | last bell rings last bell rings | lets go') },
      keys: lean('G6 ~A6', 'A9sus4 ~D', 'G ~A', 'Bm7'), strum: ['. | .', strum('G A', 'Bm')], bed: held('G A', 'Asus4 D', 'G A', 'Bm'),
      sky: '. | . | B4:2 C#5:2 | D5:2 B4:4 A4', bell: { notes: 'D5:2 E5:2 | D5:2 A4:2 | D5:2 E5:2 | F#5:1', vel: 70 },
      band: '. | . | D4+G4:2 E4+A4:2 | F#4+B4:2. r:4', bass: `. | r:2 r:8 D3:8 A2 F#2 | ${stroll('G1 A1', 'B1')}`,
      kit: { crash: 'x | . | X | .', kick: '. | . | x.....x.x.....x. | x.....x.x.......', snare: '. | ............xoxx | ....X.......X... | ....X...X.oxXxXX', hat: '. | x...x...x...x... | x.x.x.x.x.x.x.x. | %' },
      shake: { tamb: '. | . | x.x.x.x.x.x.x.x. | %' },
      lyra: [lyra, '.', lyra, '.'], parade,
    } },

    // "One minute more." It said that before. Low and dry, one voice alone.
    V: { bars: 8, transpose: HOME, play: {
      myew: { notes: ['A3 B3 D4 - D4 B3 A3 -', '. A3 C#4 - C#4 B3 A3 -', 'B3 - A3 B3 C#4 B3 D4 .', 'C#4 - C#4 B3 A3 - - .', 'B3 B3 D4 - D4 B3 G3 -', '. A3 B3 D4 - B3 A3 .', 'B3 B3 E4 - E4 D4 B3 -', '. A3 B3 C#4 - D4 E4 .'], words: wordsOf('V'), vel: 86, vol: 1.12 },
      strum: { notes: strum('D', 'A/C#', 'Bm', 'F#m', 'G', 'D/F#', 'Em', 'A'), oct: 1, vol: 0.6 },
      keys: { notes: 'r:2 r:8 F#5:8 E5 A4 | . | r:2 r:8 D5:8 F#5 A5 | r:2 r:4 C#5:8 E5 | r:2 r:8 B4:8 D5 F#5 | . | r:2 r:8 D5:8 E5 G5 | r:2 E5:8 D5 C#5 B4', vel: 72 },
      pluck: '. | . | . | r:2 r:8 A4:8 C#5 E5 | . | . | . | r:2 r:8 A4:8 C#5 E5',
      bass: 'D2:4. A2:8 D3:4 A2:8 E2 | C#2:4. A2:8 C#3:4 A2:8 E2 | B2:4. F#2:8 B2:4 D3:8 B2 | F#2:4. C#3:8 F#2:4 A2:8 F#2 | G2:4. D3:8 G2:4 D3:8 G2 | F#2:4. A2:8 D3:4 A2:8 F#2 | E2:4. B2:8 E3:4 D3:8 B2 | A2:4. E3:8 A2:4 B2:8 C#3',
      kit: { ...beat, vol: 0.88 }, shake: { shaker: 'x.o.x.o.x.o.x.o.', vol: 0.8 },
      lyra: { notes: [lyra, '.', lyra, '.', lyra, '.', '.', '.'], vol: 0.75 }, parade: { ...parade, vol: 0.8 },
    } },

    // The dog who eats homework, and a shadow with an appetite.
    V2: { bars: 8, like: 'V', transpose: HOME, play: {
      myew: { notes: verse2, words: wordsOf('V2'), vel: 90, vol: 1.12 }, left: punchlines(verse2, 'V2'), right: punchlines(verse2, 'V2'),
      sky: { notes: 'F#5:2. E5:4 | E5:2 C#5:2 | D5:2. C#5:4 | C#5:2 A4:2 | B4:2. D5:4 | D5:2 A4:2 | B4:2 E5:2 | C#5:4 E5 A5 C#6', vol: 0.62 },
      band: { notes: '. | r:2. r:8 F#4+A4^:8 | . | r:2. r:8 E4+A4^:8 | . | r:2. r:8 F#4+A4^:8 | G4+B4:2. r:4 | A4+C#5:2 r:4 r:8 A4+E5^:8', vel: 78 },
      keys: { notes: 'r:2. F#5:8 A5 | . | F#5:8 D5 r:2. | r:2. E5:8 A5 | r:2. D5:8 F#5 | . | r:2. r:8 G5:8 | .', vel: 74 },
      shake: { shaker: 'x.o.x.o.x.o.x.o.', clap: '. x . x', vol: 0.8 },
      kit: { ...beat, snare: rep(7, '....X.......X..o') + ' | ....X..oX.o.XxXX', vol: 0.92 },
    } },

    // Two red lights, two notes, and she sings them too. The whole street stands still and holds its breath.
    P: { bars: 8, transpose: HOME, play: {
      myew: { notes: ['D4 B3 D4 - B3 D4 B3 -', 'C#4 - B3 - A3 - - .', 'D4 - B3 - D4 - B3 -', '.', 'G3 - A3 B3 D4 - - .', 'A#3 - B3 C#4 E4 - - .', 'D4 D4 B3 - D4 E4 G4 -', 'E4 - D4 - E5{vib} - - -'], words: wordsOf('P'), vol: 1.15 },
      left: { notes: ['. | . | .', 'D5 - B4 - D5 - B4 -', '. | . | .', 'A3 - B3 - C#5 - - -'], words: english('. | . | . | ding dong ding dong | . | . | . | read y go') },
      right: { notes: ['. | . | .', 'F#5 - D5 - F#5 - D5 -', '. | . | .', 'E4 - D4 - E5 - - -'], words: english('. | . | . | ding dong ding dong | . | . | . | read y go') },
      crossing: { notes: '. | . | D6 B5 D6 B5 D6 B5 D6 B5 | D6 B5 D6 B5 D6 B5 D6 B5 | . | . | . | .', vel: 76 },
      keys: { notes: held('Bm', 'F#m7', 'G', 'G', 'Em7', 'F#7', 'G', 'A7sus4 A7'), vol: 0.75 }, bed: { notes: held('Bm', 'F#m', 'G', 'G', 'Em', 'F#', 'G', 'Asus4 A'), vol: 0.7 },
      organ: { notes: '. | . | . | . | *Em:1 | *F#:1 | *G:1 | *Asus4:2 *A:2', oct: 1, vol: [0.2, 0.9] },
      strum: ['. | . | . | . | . | .', strum('G', 'Asus4 A')],
      sky: { notes: 'D5:1 | C#5:1 | B4:1 | -:2 A4:4 G4 | G4:2 B4:2 | A#4:2 C#5:2 | D5:2 F#5:2 | G5:2 E5:4 C#5', vol: [0.7, 1.1] },
      bass: { notes: 'B2:1 | F#2:1 | G2:1 | -:2. D2:4 | E2:2 r:4 B2:8 E2 | F#2:2 r:4 C#3:8 F#2 | G2:4 G2 G2 G2 | A2 A2 A2 A2 A1 A1 A1 A1' },
      kit: { kick: 'x...x...x...x... | % | x...x...x...x... | % | x............... | x............... | x...x...x...x... | X...x...x.x.....', snare: '. | . | . | ............x.xx | . | ............o.oo | x...x...x...x.x. | x.x.x.x.xxXXXXXX', crash: 'x | . | . | . | . | . | . | .', rim: '. | . | . | . | ....x.......x... | ....x.......x... | . | .', hat: 'x.4.x.4.x.4.x.4. | % | % | % | . | . | x.x.x.x.x.x.x.x. | %' },
      lyra: { notes: ['. | .', '. . . . B5 C#6 D6 F#6 . . . . B5 C#6 D6 F#6', '%', '. | .', lyra, '.'] }, parade: { ...parade, snare: `${rep(2, parade.snare)} | . | . | X.oox.oxX.oox.xx | X.x.x.x.xxxxXXXX` },
    } },

    // Race you home.
    C: { bars: 8, transpose: HOME, play: {
      ...sung(chorus, under, 'C', 1.08),
      keys: lean(...chorusChords.map(calmly)), crunch: lean('G', 'A', 'D', 'B', 'G', 'A', 'B ~F#', 'E A').replaceAll('^', ''), organ: plain, strum: strum('G', 'A', 'D', 'Bm', 'G', 'A', 'Bm F#m', 'Em A'),
      sky: strings1, band: `${answers} | B4:2 A4:2 | G4+B4:2 A4+C#5:4 r:4`,
      bass: stroll('G1', 'A1', 'F#1/3', 'B1', 'G1', 'A1', 'B1 F#1', 'E2 A1'),
      kit: chorusBeat, shake: { clap: '. x . x', tamb: 'x.x.x.x.x.x.x.x.' },
      gang: { notes: '. | r:2 r:8 A5^ A5^ r | . | r:4 A5^:8 A5^ F#5:4. r:8 | . | . | . | r:2 r:8 A5^ A5^ r', words: english('. | go go | . | nya nya nya | . | . | . | go go') },
      lyra: [lyra, '.', lyra, '.', lyra, '.', lyra, '.'], parade,
    } },
    // The same hook, and at the end it finds its answer. The only trophy she wants is the box it came in.
    C2: { bars: 8, like: 'C', transpose: HOME, play: {
      ...sung(chorus2, under2, 'C2', 1.12),
      keys: lean(...chorusChords2.map(calmly)), crunch: lean('G', 'A', 'D', 'B', 'E', 'A', 'G ~A', 'A ~D').replaceAll('^', ''), organ: plain2, strum: strum('G', 'A', 'D', 'Bm', 'Em', 'A', 'G A', 'Asus4 D'),
      sky: strings2, band: 'r:2 r:8 G4+B4+D5^:8 G4+B4+D5^ r | r:2 r:8 A4+C#5+E5^:8 A4+C#5+E5^ r | D5:2 A4:2 | B4+D5:4. B4+D5^:8 r:8 B4^:8 A4 F#4 | G4:2. B4:4 | A4:2. C#5:4 | B4+D5:2 C#5+E5:2 | D5+E5:2 D5+F#5:4 r:4', crossing: { notes: `${rep(3, '. | .')} | ${motif('D6', 'major', 'half')}`, vel: 82 },
      bass: stroll('G1', 'A1', 'F#1/3', 'B1', 'E2', 'A1', 'G1 A1', 'A1 D2'),
      kit: { ...chorusBeat, snare: rep(7, '....X.......X...') + ' | ....X..x..X.XXXX' },
    } },

    // The trumpet has been waiting for this all afternoon.
    N: { bars: 4, transpose: HOME, play: {
      horn: 'B4:16 D5 F#5 A5 B5:4 r:2 | E5:4{scoop} A5:8 B5 A5:8. F#5:16 E5:8 C#5 | C#5:16 E5 F#5 A5 C#6:4 r:2 | F#5:4{scoop} B5:8 C#6 B5:8. A5:16 F#5:4{fall}',
      myew: { notes: 'r:2 F#4:8 F#4 F#4:4 | E5:2. r:4 | r:2 E4:8 E4 E4:4 | D5:4. F#5:4. r:4', words: wordsOf('N'), vol: 1.45 },
      left: { notes: 'r:2 F#4:8 F#4 F#4:4 | . | r:2 E4:8 E4 E4:4 | .', words: english('cant catch me | . | cant catch me | .') }, right: { notes: 'r:2 D4:8 D4 D4:4 | . | r:2 C#4:8 C#4 C#4:4 | .', words: english('cant catch me | . | cant catch me | .') },
      keys: lean('Gmaj7', 'A7', 'F#m7', 'Bm7'), organ: held('G', 'A', 'F#m', 'Bm'), strum: strum('G', 'A', 'F#m', 'Bm'), crunch: '*G:1 | *A:1 | *F#:1 | *B:1',
      band: { notes: 'r:4 B4+D5^:8 B4+D5^ r:2 | r:4 C#5+E5^:8 C#5+E5^ r:2 | r:4 A4+C#5^:8 A4+C#5^ r:2 | r:4 B4+D5^:8 B4+D5^ r:2', vel: 80 },
      bass: stroll('G1', 'A1', 'F#1', 'B1'), sky: 'D5:1 | E5:1 | A4:1 | B4:2 D5:2',
      kit: { ...chorusBeat, snare: '....X.......X... | ....X.......X... | ....X.......X... | ....X..xX.x.XXXX', crash: 'X | . | x | .' }, shake: { clap: '. x . x', tamb: 'x.x.x.x.x.x.x.x.' },
      lyra: [lyra, '.', lyra, '.'], parade,
    } },

    // She could walk. An electric piano, a guitar, the bell a long way behind her, and the whole river gold.
    D: { bars: 8, transpose: HOME, play: {
      myew: { notes: 'r:4 D4:4. B3:8 r:4 | r:4 A3:8 B3 C#4:4 A3 | A3:4 B3 D4 A3 | . | B3 D4 E4 E4 D4 B3 D4 - | C#4:4 A3:8 C#4 E4:4. r:8 | D4 B3 D4 - A3 B3 D4 - | D4:4. E4:8 F#4{vib}:2', words: wordsOf('D'), vel: 70, vol: 1.3 },
      bell: 'r:1 | r:1 | A4:4 B4 D5 A4 | A4:4 B4 F#5 r:4 | r:1 | r:1 | r:1 | r:1',
      keys: { notes: held('Gmaj7', 'A/G', 'D/F#', 'Bm7', 'Em7', 'F#m7', 'Gmaj7', 'A9sus4 A'), vel: 62, vol: 1.15 },
      pluck: { notes: twinkle('G3', 'A3', 'D3', 'B3 b3', 'E3 b3', 'F#3 b3', 'G3', 'A3 4').split(' | ').map((bar) => bar.split(' ').filter((_, i) => i % 2 === 0).join(' ')), vol: 1.1 },
      bed: { notes: held('G', 'A', 'D', 'Bm', 'Em', 'F#m', 'G', 'Asus4 A'), vol: 0.75 },
      bass: { notes: 'G2:1 | G2:1 | F#2:1 | B2:1 | E2:2. B2:4 | F#2:2. C#3:4 | G2:2 D3:2 | A2:2 A2:4 B2', vel: 70 },
      sky: { notes: '. | . | . | . | B4:1 | C#5:1 | D5:1 | E5:1', vol: [0, 0.8] },
      horn: { notes: '. | . | . | r:2 F#4:4 A4 | B4:2. r:4 | C#5:2. r:4 | . | .', vel: 60, vol: 0.6 },
      shake: { shaker: '. | . | . | . | x...x...x...x... | % | x.x.x.x.x.x.x.x. | %' },
      kit: { kick: '. | . | . | . | x............... | . | x............... | ........x...x...', snare: '. | . | . | . | . | . | . | ........o.o.oxxx' },
      lyra: { notes: ['. | . | . | .', '. . . . . . . . A5 B5 D6 . . . . .', '.', '. . . . . . . . A5 B5 F#6 . . . . .', '.'], vel: 74 },
    } },

    // Or, you know... three, two, one.
    R: { bars: 4, transpose: HOME, play: {
      ...murmured('D5:4. r:8 r:2 | E5:4. r:8 r:2 | F#5:4. r:8 r:2 | B4 B4 C#5 C#5 D#5 D#5 F#5 -', wordsOf('R'), 1.25),
      left: { notes: 'B4:4. r:8 r:2 | C#5:4. r:8 r:2 | C#5:4. r:8 r:2 | F#4 F#4 A4 A4 B4 B4 D#5 -', words: wordsOf('R') }, right: { notes: 'D5:4. r:8 r:2 | E5:4. r:8 r:2 | F#5:4. r:8 r:2 | B4 B4 C#5 C#5 D#5 D#5 F#5 -', words: wordsOf('R') },
      keys: lean('G', 'A', 'Bsus4', 'B7'), organ: { notes: held('G', 'A', 'Bsus4', 'B'), vol: [0.7, 1.1] }, crunch: '*G:1 | *A:1 | *B:1 | *B:1', bass: stroll('G1', 'A1', 'B1', 'B1'),
      band: 'r:2 G4+B4:8 A4+C#5 B4+D5 D5+G5 | r:2 A4+C#5:8 B4+D5 C#5+E5 E5+A5 | r:2 B4+E5:8 C#5+E5 E5+F#5 F#5+B5 | F#5+A5:2 D#5+B5:2', sky: '. | . | . | A5:2 B5:2',
      kit: { kick: 'x...x...x...x...', snare: '....x.......x... | ....x.......x... | x...x...x...x... | xxxxxxxxXXXXXXXX', crash: 'X | x | x | .' }, shake: { clap: '. x . x | . x . x | x x x x | xxxx xxxx', tamb: 'x.x.x.x.x.x.x.x.' },
      lyra: ['. . . . . . . . G5 A5 B5 D6 B5 D6 G6 .', '. . . . . . . . A5 B5 C#6 E6 C#6 E6 A6 .', '. . . . . . . . B5 C#6 E6 F#6 E6 F#6 B6 .', 'B5 C#6 D#6 F#6 B5 C#6 D#6 F#6 A5 C#6 D#6 F#6 A6 F#6 D#6 C#6'], parade: { ...parade, tomL: 'x | x | x x | x x x x' },
    } },

    // A whole tone higher, everybody, everyone. An inch of sun. Up here her harmonics fall between her resonances, so she sings out and the kit makes room.
    F: { bars: 8, like: 'C', transpose: HOME + 2, play: {
      ...sung(lastly(chorus, { 5: '. A4 B4 D5 - D5 B4 .', 6: '. A4 B4 C#5 - E5 E5 -' }), lastly(under, { 5: '. D4 G4 B4 - B4 G4 .', 6: '. E4 E4 A4 - C#5 C#5 -' }), 'F', 1.34),
      crossing: { notes: 'A6 F#6 A6 F#6 A6 F#6 A6 F#6 | A6 E6 A6 E6 A6 E6 A6 E6', vel: 44 },
      kit: { ...chorusBeat, bell: 'o...o...o...o...', vol: 0.86 },
      rockets: 'r:4 D6{scoop}:2. | . | . | r:4 F#6{scoop}:2. | . | r:4 E6{scoop}:2. | . | .', parade: { ...parade, crash: '. | x | . | . | x | . | x | .' },
    } },
    F2: { bars: 8, like: 'C2', transpose: HOME + 2, play: {
      ...sung(lastly(chorus2, { 6: '. C#5 C#5 E5 - E5 C#5 -' }), lastly(under2, { 6: '. A4 A4 C#5 - C#5 A4 -' }), 'F2', 1.3),
      horn: { notes: 'D5:2 B4:4 D5 | C#5:2. A4:4 | F#5:2 A5 | D5:2 F#5 | B5:1 | A5:2 E5 | D5:2 C#5 | B4:2 A4', vol: 0.5 },
      gang: { notes: 'r:2 r:8 A5^ A5^ r | . | r:2 r:8 A5^ A5^ r | . | . | . | . | r:2 A5:2', words: english('go go | . | go go | . | . | . | . | nya') },
      kit: { ...chorusBeat, snare: rep(7, '....X.......X..o') + ' | ....X...X.......', bell: 'o...o...o...o...', crash: 'X | . | . | . | x | . | . | ........X.......', vol: 0.86 },
      rockets: 'r:4 D6{scoop}:2. | . | r:4 F#6{scoop}:2. | . | r:4 E6{scoop}:2. | . | . | .', parade: { ...parade, crash: '. | x | . | x | . | x | . | .' },
    } },

    // First! ... Wait.
    T: { bars: 4, transpose: HOME, play: {
      myew: { notes: 'C#5:4 B4:8 C#5:4. r:4 | . | D4:4 r:4 A3:4. B3:8 | A3:4 B3:8 C#4 E4{doit}:4. r:8', words: wordsOf('T') }, murmur: { notes: 'C#5:4 B4:8 C#5:4. r:4 | . | . | .', words: english('num ber one | . | . | .'), oct: -1 },
      left: { notes: 'A4:4 F#4:8 A4:4. r:4 | . | . | .', words: english('num ber one | . | . | .') }, right: { notes: 'E5:4 D#5:8 E5:4. r:4 | . | . | .', words: english('num ber one | . | . | .') },
      bell: '. | B4:4 C#5 F#5 B4 | . | .',
      keys: { notes: '*A6:4. *A6^:8 *A6:4. *A6^:8 | *B6:4. *B6^:8 *B6:4. *B6^:8 | *Gmaj7:1 | *A7^:4 r:2.' }, organ: '*A:1 | *B:2. r:4 | . | .', strum: `${strum('A', 'B')} | . | .`,
      bass: `${stroll('A1')} | B1:4. B1:8 B2:4 r:4 | G2:4 r:2. | A2^:4 r:2 r:8 C#2:8`,
      sky: 'C#5:2 E5:2 | D#5:2 F#5:4 r:4 | . | r:2 r:8 A5:8 E5 C#5', band: { notes: 'E4+A4:4. E4+A4^:8 r:2 | F#4+B4:4. F#4+B4^:8 r:2 | . | r:2 r:8 A4+C#5^:8 A4+C#5^ A4+C#5^', vel: 80 },
      kit: { kick: 'x.....x.x....... | x.....x......... | x............... | x...........x.x.', snare: '....X.......X... | ....X...X....... | . | ..........xxXXXX', crash: 'X | . | . | .', rim: '. | . | ....x...x...x... | .' },
      shake: { clap: '. x . x | . x . . | . | .' },
      lyra: [shift(lyra, 2), '.', '.', '. . . . . . . . . . . . A5 C#6 E6 A6'], parade: { kick: 'x.......x....... | x....... | . | .', snare: 'X.oox.oxX.oox.xx | X.x.X... | . | ............xxxx' },
    } },
  },
  intro: 'I',
  form: FORM.map(([s]) => s).join(' '),
});
