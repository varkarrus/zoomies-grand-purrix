// Gravity Is on the Early Shift: Monday, seven o'clock, forty storeys up, and the only way is down. A work song for hammers, planks and a drill.
//
// The front climbs a major third with every floor. This one has been up there and comes down the same way: B, G, E flat, B. The hook still
// scrambles up its first three rungs, looks over the edge, and then takes the ladder in the other direction. Each floor is a third lower and so is
// whoever has the tune: someone whistling on the top plank, a trumpet, the brass, and on the ground a trombone with its boots in the cement (Q).
// The hammers are tuned, and sink along. In every hole of the tune somebody drills, always the right note, which must be an accident.
// Once a morning the hoist takes everybody up again, one floor per bar, chain and all (H). Tea break; one can see the sea (T). Then, because
// walking down is for people, the big tune goes down the cement chute through all four keys without touching the sides (G).
//   last lap: the sheets come off, and it is a cat tree. Applause, a xylophone on every rung, and a toy mouse.
import { afterDark, rep, shift, song } from '../sequencer.ts';
import { glide, lean, pound, stab } from './scaffold.ts';

/** Up three rungs, down three rungs, and over the edge: the last bar opens on the floor below. */
const tune = [
  'F#4 G#4 B4! - . F#4 G#4 C#5! - . F#4 G#4 D#5! - - -', 'C#5 - . B4 . . G#4 - . F#4 - - . . . .',
  'F#5 D#5 C#5! - . F#5 D#5 B4! - . F#5 D#5 G#4! - - -', 'F#4 - . G#4 . . A#4 - . C#5 - - . . . .',
  'F#4 G#4 B4! - . F#4 G#4 C#5! - . F#4 G#4 D#5! - - -', 'C#5 - . D#5 . . F#5 - . D#5 - - . . C#5 -',
  'G#5! - - F#5 . D#5 - . C#5! - - B4 . G#4 - .', 'F#4! - - - - - A4! - - - F#4 - D4 - . .',
];
const chords = 'Bmaj9 | G#m9 | Emaj9 | F#9sus4 F#13 | Bmaj9 | G#m9 | C#m7 | D13'.split(' | ');
const comp = chords.map((c, i) => { const [a, b = a] = c.split(' '); return [stab, lean, stab, pound, stab, lean, stab, pound][i](a, b); });
const triads = '*B:1 | *G#m:1 | *E:1 | *F#:1 | *B:1 | *G#m:1 | *C#m:1 | *D:1';
/** A bass that carries bricks: root, root, the fifth, and a step towards the next bar. */
const hod = (r: string, f: string, step: string): string => `${r}! - . ${r} . . ${f} . ${r} . . ${f} ${r} . ${step} .`;
const bricks = [hod('B1', 'F#2', 'A#1'), hod('G#1', 'D#2', 'F#1'), hod('E2', 'B1', 'F1'), hod('F#2', 'C#2', 'A#1'), hod('B1', 'F#2', 'A#1'), hod('G#1', 'D#2', 'B1'), hod('C#2', 'G#1', 'C#2'), hod('D2', 'A1', 'A1')];
/** Short, short, long, on a rail. */
const rails = ['. . . . F#4! . . . . . . . F#4! . . .', '. . . . D#4! . . . . . . . D#4 D#4 G#4! .', '. . . . B3! . . . . . . . B3! . . .', '. . . . C#4! . . . . . C#4 . F#4 F#4 C#4! .', '. . . . F#4! . . . . . . . F#4! . . .', '. . . . D#4! . . . . . . . D#4 D#4 G#4! .', '. . . . E4! . . . . . . . E4! . . .', '. . . . D4! . . . D4! . . . D4 D4 A3! .'];
/** Everything on one floor that has a pitch, `k` semitones from the ground floor's B; the rails and the drill hang three floors higher. */
const at = (l: string[], k: number): string[] => l.map((b) => shift(b, k));
const drills = ['.', 'r:2. F#6:4', '.', 'r:2. F#6:4', '.', '.', '.', 'r:2 A6:4. r:8'];
const beat = { kick: 'X... ..x. ..x. .... | X... ..x. .xx. ..x.', snare: '.... X..o .o.. X..o', hat: 'x.xo x.xo x.xo x.xx' };
const planks = { rim: 'x..x ..x. x..x ..x. | x..x ..x. ..xx ..x.', snare: '. | .... .... .... ..xx' };

export default afterDark(song({
  id: 'scaffold-b', title: '',
  bpm: 107, swing: 0.6, swingOn: 16, key: 'B major', space: 'room', reverb: 1.15, echo: { beats: 0.75, feedback: 0.3, tone: 3000 },
  tracks: {
    kit: { kit: 'funk', vol: 0.95 },
    site: { kit: 'kitchen', vol: 0.7, pan: -0.2, rev: 0.2 },
    chain: { kit: 'taiko', vol: 0.6, pan: 0.3, rev: 0.3 },
    rails: { inst: 'rail', vol: 0.75, pan: 0.3, rev: 0.3 },
    drill: { inst: 'drill', vol: 0.42, pan: -0.45 },
    bass: { inst: 'fingerBass', vol: 1.15 },
    keys: { inst: 'tackPiano', vol: 0.55, pan: -0.28, voicing: 'rootless', range: 'F#3 G#4' },
    crew: { inst: 'choir', vol: 0.32, voicing: 'triad', range: 'B3 B4', rev: 0.35 },
    wind: { inst: 'windHowl', vol: 0.45, rev: 0.4 },
    chute: { inst: 'downer', vol: 0.45 }, floor: { inst: 'boom', vol: 0.7 },
    lips: { inst: 'whistle', vol: 1.65, stem: 'lead', pan: 0.05 },
    trumpet: { inst: 'trumpet', vol: 1.5, stem: 'lead', pan: -0.08 },
    brass: { inst: 'brass', vol: 1.2, stem: 'lead', pan: 0.12 },
    bone: { inst: 'trombone', vol: 1.55, stem: 'lead', pan: -0.05 },
    rungs: { inst: 'xylophone', vol: 1, stem: 'final', pan: 0.35, voicing: 'triad', range: 'F#5 G6', arp: { rate: 16, mode: 'down', octaves: 1 } },
    applause: { kit: 'hands', vol: 1, stem: 'final', pan: -0.2 },
    mouse: { kit: 'clinic', vol: 1.3, stem: 'final', pan: 0.45 },
  },
  sections: {
    // Clocking on. One hammer. Two hammers. A drill, for no reason.
    I: { bars: 4, play: {
      rails: ['. . . . F#4! . . . . . . . . . . .', '. . . . F#4! . . . . . . . F#4! . . .', '. . . . F#4! . . . . . . . F#4 F#4 B4! .', '. . . . F#4! . . . . . C#4 . F#4 F#4 C#4! .'],
      site: { rim: '. | x..x .... x.x. .... | x..x ..x. x..x ..x. | x.xx ..x. x.xx x.x.', snare: '. | . | .... x... .... x..x | .... x..x .... x.x.' }, drill: '. | r:2. F#6:4 | . | r:2 F#6:2',
      lips: ['.', 'F#5 G#5 B5! - . . . . . . . . . . . .', '. . . . . . . . F#5 G#5 B5! - . . . .', '.'],
      kit: { kick: '. | . | X... ..x. ..x. .... | X... x... X.x. x.xx', snare: '. | . | . | .... .... ..oo XxXX' }, bass: ['.', '.', bricks[0], bricks[3]].map((b) => shift(b, 12)), wind: { notes: 'F#4:1 | -:1 | F#4:1 | -:1', vol: [1, 0.3] }, keys: ['.', '.', comp[0], comp[3]],
    } },

    // Fortieth floor, B. Do not look down. (Looks down.)
    A: { bars: 8, play: {
      lips: at(tune, 12), keys: comp, bass: at(bricks, 12), rails, drill: drills, kit: { ...beat, crash: 'x | . | . | . | . | . | . | .' }, site: planks, chute: '. | . | . | . | . | . | . | r:2 C7:2',
      wind: { notes: 'F#4:1 | D#4:1 | E4:1 | F#4:1 | F#4:1 | D#4:1 | E4:1 | F#4:1', vol: 0.55 },
      rungs: triads, applause: { clap: '.... x..x .... x.x.', tamb: 'x.xx x.xx x.xx x.xx' }, mouse: { cow: '. | .... .... ..x. x...' },
    } },

    // Twenty-fifth, G. Mind the bucket.
    B: { bars: 8, play: {
      trumpet: at(tune, 8), keys: at(comp, 8), bass: at(bricks, 8), rails: at(rails, -4), drill: at(drills, -4), kit: { ...beat, tamb: '..x. ..x. ..x. ..x.', crash: 'x | . | . | . | . | . | . | .' }, site: planks, chute: '. | . | . | . | . | . | . | r:2 A6:2', floor: 'G1:1 | . | . | . | . | . | . | .',
      crew: { notes: shift(triads, 8), vol: 0.8 },
      bone: { notes: at(['.', '. . . . . . . . . . . . F#3 G#3 B3! -', '.', '. . . . . . . . . . . . A#3 C#4 F#4! -', '.', '. . . . . . . . . . . . G#3 B3 D#4! -', '.', '.'], -4), vol: 0.7 },
      rungs: shift(triads, 8), applause: { clap: '.... x..x .... x.x.', tamb: 'x.xx x.xx x.xx x.xx' }, mouse: { cow: '. | .... .... ..x. x...' },
    } },

    // Tenth, E flat. Everybody carries something, and nobody the same thing.
    C: { bars: 8, play: {
      brass: at(tune, 4), keys: at([lean('Bmaj9'), pound('G#m9'), lean('Emaj9'), pound('F#9sus4', 'F#13'), lean('Bmaj9'), pound('G#m9'), lean('C#m7'), pound('D13')], 4), bass: at(bricks, 4), rails: at(rails, -8), drill: at(drills, -8),
      kit: { ...beat, snare: '.... X..o .o.. X..o | .... X..o .o.x X.oo', tamb: '..x. ..xx ..x. ..xx', crash: 'x | . | . | . | . | . | . | .' }, site: planks, chute: '. | . | . | . | . | . | . | r:2 F#6:2', floor: 'Eb1:1 | . | . | . | . | . | . | .', chain: { ohat: '.... x... .... x...' },
      crew: shift(triads, 4),
      trumpet: { notes: at(['D#5{vib}:2. C#5:4', 'B4{vib}:2. D#5:4', 'E5{vib}:2. D#5:4', 'C#5{vib}:2. r:4', 'D#5{vib}:2. F#5:4', 'B4{vib}:2. D#5:4', 'C#5:2 E5:2', 'A4:2 C5:4 r:4'], 4), vol: 0.75 },
      rungs: shift(triads, 4), applause: { clap: '.... x..x .... x.x.', tamb: 'x.xx x.xx x.xx x.xx' }, mouse: { cow: '. | .... .... ..x. x...' },
    } },

    // The ground, B. It is wet.
    Q: { bars: 8, play: {
      bone: { notes: at([...tune.slice(0, 7), 'F#4! - - - - - A#4! - - - C#5! - - - . .'], -12), vol: 1.15 }, brass: { notes: ['.', 'r:2. B3+D#4+G#4^:8 B3+D#4+G#4^:8', '.', 'r:2. A#3+E4+F#4^:8 A#3+E4+F#4^:8', '.', 'r:2. B3+D#4+G#4^:8 B3+D#4+G#4^:8', '.', 'A#3+E4+F#4:2. r:4'], vol: 0.7 },
      keys: [...comp.slice(0, 7), pound('F#13')], bass: [...bricks.slice(0, 7), 'F#2! . F#2 . F#2! . F#2 . F#2! . F#2 . F#2! . F#2 .'], rails: at([...rails.slice(0, 7), '. . . . C#4! . . . C#4! . . . C#4 C#4 F#4! .'], -12), drill: at([...drills.slice(0, 7), 'r:2 C#6:2'], -12).map((b, i) => (i === 7 ? 'r:2 C#6:2' : b)),
      kit: { kick: 'X... ..x. ..x. .... | X..x ..x. .xx. ..x.', snare: '.... X..o .o.. X..o | .... X..o .o.x X.oo', hat: 'xxxo xxxo xxxo xxxx', crash: 'x | . | . | . | . | . | . | .', tomL: '.... .... .... ..xx | .' }, site: planks, floor: 'B1:1 | . | . | . | . | . | . | .', chain: { ohat: '.... X... .... X...', tomL: 'x... .... x... ....' },
      crew: { notes: triads.replace(/\*D:1$/, '*F#:1'), vol: 1 },
      rungs: triads.replace(/\*D:1$/, '*F#:1'), applause: { clap: '.... x..x .... x.x.', tamb: 'x.xx x.xx x.xx x.xx' }, mouse: { cow: '. | .... .... ..x. x...' },
    } },

    // All aboard the pallet. Ten, twenty, thirty, forty.
    H: { bars: 4, play: {
      bone: { notes: ['F#3 G#3 B3! - F#3 G#3 D#4! -', 'A#3 C4 Eb4! - A#3 C4 G4! -', '.', '.'], vol: 0.8 }, trumpet: ['.', '.', 'D4 E4 G4! - D4 E4 B4! -', 'F#4 G#4 B4! - F#4 G#4 D#5! -'], lips: '. | . | . | . . . . F#5 G#5 D#6! -',
      keys: ['*B! *B? *B *B? *B! *B? *B *B?', '*Eb! *Eb? *Eb *Eb? *Eb! *Eb? *Eb *Eb?', '*G! *G? *G *G? *G! *G? *G *G?', '*B! *B? *B *B? *F#7! *F#7? *F#7 *F#7?'], bass: 'B1 B1 B1 B1 B1 B1 B1 B1 | Eb2 Eb2 Eb2 Eb2 Eb2 Eb2 Eb2 Eb2 | G2 G2 G2 G2 G2 G2 G2 G2 | B2 B2 B2 B2 F#2 F#2 F#2 F#2',
      drill: { notes: 'D#5:1 | G5:1 | B5:1 | D#6:2 F#6:2', vol: 1.1 }, crew: { notes: '*B:1 | *Eb:1 | *G:1 | *B:2 *F#:2', vol: [0.7, 1.4] }, rails: '. F#3 . F#3 . F#3 . F#3 | . Bb3 . Bb3 . Bb3 . Bb3 | . D4 . D4 . D4 . D4 | . F#4 . F#4 F#4 F#4 F#4 F#4',
      kit: { kick: 'x... x... x... x...', snare: '. | .... .... .... x... | .... x... .... x... | x.x. x.x. xxxx XXXX', guiro: 'x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. | xxxx xxxx xxxx xxxx | xxxx xxxx xxxx xxxx' }, chain: { rim: 'x.x. x.x. x.x. x.x.' },
      rungs: '*B:1 | *Eb:1 | *G:1 | *B:2 *F#:2', applause: { clap: '.... x... .... x... | % | % | x.x. x.x. xxxx xxxx' },
    } },

    // Tea. The wind turns a page of the newspaper.
    T: { bars: 4, play: {
      lips: { notes: ['F#5:4 G#5:4 B5{vib}:2', 'F#5:4 G#5:4 D#6{vib}:2', 'C#6:4 B5:4 G#5{vib}:2', 'F#5:2 r:2'], vol: 0.85 }, wind: { notes: 'B4:1 | F#4:1 | G#4:1 | F#4:1', vol: [1.2, 1.4] },
      keys: '*Emaj9:1 | *D#m7:1 | *C#m9:1 | *F#13:2. r:4', bass: 'E2:2. B1:4 | D#2:2. A#1:4 | C#2:2. G#1:4 | F#2:4 F#2:4 F#2:4 r:4',
      rails: '. . . . B4? . . . | . . . . A#4? . . . | . . . . G#4? . . . | .', site: { ride: '..x. .... .... .... | . | .... .... x... .... | .', rim: '.... x... .... x...' }, kit: { hat: '..o. ..o. ..o. ..o. | ..o. ..o. ..o. ..o. | o.oo o.oo o.oo o.oo | x.xx x.xx xxxx ....', kick: 'x... .... ..x. .... | % | % | x... x... x.x. ....', snare: '. | . | . | .... x... x.xx ....' }, chute: '. | . | . | r:2 r:4 D7:4',
      rungs: '*E:1 | *D#m:1 | *C#m:1 | *F#:2. r:4', applause: { tamb: 'x.xx x.xx x.xx x.xx' }, mouse: { cow: '.... x... .... x...' },
    } },

    // Wheeee. (B.) Eeee. (G.) Eeee. (E flat.) Splash.
    G: { bars: 8, play: {
      brass: glide, trumpet: { notes: [...glide.slice(0, 4), '.', '.', '.', '.'], vol: 0.8 }, bone: { notes: ['.', '.', '.', '.', ...glide.slice(4).map((b) => shift(b, -12))], vol: 0.8 },
      lips: { notes: ['.', '. . . . . D6 C6 A5', '.', '. . . . . Bb5 Ab5 F5', '.', '. . . . . F#5 E5 C#5', '.', '.'], vol: 0.9 },
      keys: [stab('Bmaj9'), lean('Bmaj9', 'D9'), stab('Gmaj9'), lean('Gmaj9', 'Bb9'), stab('Ebmaj9'), lean('Ebmaj9', 'F#9'), stab('Bmaj9'), pound('C#m9', 'F#13')],
      bass: [hod('B2', 'F#2', 'B2'), 'B2! - . B2 . . F#2 . D2! - . D2 . . A1 F#2', hod('G2', 'D2', 'G2'), 'G2! - . G2 . . D2 . Bb1! - . Bb1 . . F1 D2', hod('Eb2', 'Bb1', 'Eb2'), 'Eb2! - . Eb2 . . Bb1 . F#2! - . F#2 . . A#1 C#2', hod('B1', 'F#2', 'B1'), 'C#2! - . C#2 . . G#1 . F#2! - . F#2 . . G#1 A#1'],
      crew: { notes: '*B:1 | *B:2 *D7:2 | *G:1 | *G:2 *Bb7:2 | *Eb:1 | *Eb:2 *F#7:2 | *B:1 | *C#m7:2 *F#7:2', vol: 1.1 },
      chute: { notes: 'B7:1 | r:2 C7:2 | . | r:2 A6:2 | . | r:2 F6:2 | . | .', vol: 1.2 }, floor: 'B1:1 | . | G1:1 | . | Eb1:1 | . | B1:1 | .',
      rails: ['. . . . F#4! . . . . . . . F#4! . . .', '. . . . F#4! . . . . . . . D4 D4 A4! .', '. . . . D4! . . . . . . . D4! . . .', '. . . . D4! . . . . . . . Bb3 Bb3 F4! .', '. . . . Bb3! . . . . . . . Bb3! . . .', '. . . . Bb3! . . . . . . . C#4 C#4 F#4! .', '. . . . F#3! . . . . . . . F#3! . . .', '. . . . G#3! . . . . . . . C#4 C#4 F#4! .'],
      drill: ['.', 'r:2 A6:4. r:8', '.', 'r:2 F6:4. r:8', '.', 'r:2 C#6:4. r:8', '.', 'r:2 F#6:4. r:8'],
      kit: { kick: 'X... ..x. ..x. ..x. | X..x ..x. .xx. ..x.', snare: ['.... X..o .o.. X..o | .... X..o .o.x X.oo', '.... X..o .o.. X..o | .... X..o .o.x X.oo', '.... X..o .o.. X..o | .... X..o .o.x X.oo', '.... X..o .o.. X..o | .... X..x .xxx XxXX'].join(' | '), hat: 'xxxo xxxo xxxo xxxx', tamb: '..x. ..xx ..x. ..xx', crash: 'x | . | x | . | x | . | x | .' }, site: planks, chain: { ohat: '.... X... .... X...' },
      rungs: '*B:1 | *B:2 *D7:2 | *G:1 | *G:2 *Bb7:2 | *Eb:1 | *Eb:2 *F#7:2 | *B:1 | *C#m7:2 *F#7:2', applause: { clap: '.... x..x .... x.xx', tamb: 'xxxx xxxx xxxx xxxx' }, mouse: { cow: rep(4, '. | .... .... ..x. x...') },
    } },
  },
  intro: 'I',
  form: 'A B C Q H T G',
}), 'scaffold-b', { title: 'Gravity Is on the Early Shift', tempo: 1, down: 3, awake: 'all' });
