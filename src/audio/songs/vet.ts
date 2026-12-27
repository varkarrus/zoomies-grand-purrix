// Silent Pill: "This Won't Hurt a Bit". They said it was just a car ride.
//
// Idea: a lullaby in a building that isn't well. The bass walks down a staircase that isn't on the plan (B A# A G# G ... F#), and above it a
// music box makes the same small jump again and again and lands a step lower every time: up a sixth, and down, and down. The beat is as
// slow as a drip. Under the floor there is a boiler, pipes, a door, something that is being dragged; those are the clinic kit, and it plays in
// the `music` stem, because in the fog the machinery is the last thing you still hear.
// B is the Zoomies motif at a quarter of its speed on a trembling mandolin, over a harmony that forgives it everything. In S the siren goes and
// the wallpaper comes off: a semitone above home, and the box knows its tune only roughly. Then the bell on the counter: next, please! D is the
// same lullaby in the major, as a polka for tuba, rubber gloves, squeaky mouse and dentist's drill, which turns out to have perfect pitch.
// And E takes it all back, but with the strings, and somehow it isn't sad any more. Everybody gets a sticker.
import { motif, rep, song } from '../sequencer.ts';

/** Every note trembles. */
const roll = (p: string): string => p.replace(/[A-G][#b]?\d/g, '$&{roll}');

export const lullaby = [
  'B4:8 G5!:4. F#5:4 D5:4', 'C#5:2. r:4', 'A4:8 F#5!:4. E5:4 C#5:4', 'B4:2. r:4',
  'G4:8 E5!:4. D5:4 B4:4', 'E5:4 G5:4 B5!:4. A5:8', 'G5:4. E5:8 F#5:4 A#4:4', 'B4:2. r:4',
];
const stairs = '*Bm:1 | *F#/A#:1 | *A6:1 | *E/G#:1 | *Gmaj7:1 | *Em7:1 | *C#m7b5:2 *F#7:2 | *Bm:1';
const cellar = ['B1:4. B1:8 r:4 F#2:4', 'A#1:4. A#1:8 r:4 F#2:4', 'A1:4. A1:8 r:4 E2:4', 'G#1:4. G#1:8 r:4 E2:4', 'G1:4. G1:8 r:4 D2:4', 'E2:4. E2:8 r:4 B1:4', 'C#2:2 F#1:4. F#2:8', 'B1:2 r:4 F#1:4'];
// what the mandolin thinks about it, whenever the box has to breathe
const consolation = ['.', 'r:2 F#5:8 G5:16 F#5:16 E5:8 C#5:8', '.', 'r:2 E5:8 F#5:16 E5:16 D5:8 B4:8', '.', '.', '.', 'r:4 F#4:8 B4:8 D5:8 F#5:8 E5:8 D5:8'];

const hymn = ['*Gmaj9:1', '*D/F#:1', '*A:1', '*F#m7:1', '*Bm7:1', '*Gmaj7:1', '*Em6:1', '*F#7sus4:2 *F#7:2'];
const hymnBass = ['G1:4. G1:8 r:4 D2:4', 'F#1:4. F#1:8 r:4 D2:4', 'A1:4. A1:8 r:4 E2:4', 'F#1:4. F#1:8 r:4 C#2:4', 'B1:4. B1:8 r:4 F#2:4', 'G1:4. G1:8 r:4 D2:4', 'E1:4. E1:8 r:4 B1:4', 'F#1:4. F#1:8 r:8 F#2:8 E2:8 C#2:8'];

const beat = {
  kick: 'X... .... ..x. .... | X... .... ..x. ..x.', snare: '.... .... X... .... | .... .... X... ...o', hat: 'x.o. x.o. x.oo x.o.',
};
// the building
const boiler = {
  kick: 'x... .... .... .... | .... .... x... ....', tomM: '. | .... .... ..x. .x.. | . | .', tomL: '. | . | . | .... ..x. .... ....',
  hat: '.... ..x. .... .... | .... .... .... x... | ..x. .... .... .... | .... .... .... ..x.', ohat: '. | . | . | .... .... x... ....', swish: '. | . | x... .... .... .... | .',
};
// the last lap: the slow beat was only half of a fast one
const fast = { kick: 'X.x. ..x. X.x. ..x.', snare: '..X. o.X. ..X. o.Xo', hat: 'xxxx xxxx xxxx xxxx' };

export default song({
  id: 'vet', title: 'This Won\'t Hurt a Bit',
  bpm: 84, swing: 0.55, swingOn: 16, key: 'B minor', space: 'hall', reverb: 0.95, echo: { beats: 0.75, feedback: 0.4, tone: 2000 },
  tracks: {
    beat: { kit: 'breaks', vol: 1.15, rev: 0.12 },
    polka: { kit: 'toy', vol: 1.25 },
    ward: { kit: 'clinic', vol: 0.75, stem: 'music', rev: 0.5 },
    desk: { kit: 'clinic', vol: 0.85, stem: 'music', rev: 0.12 },
    bass: { inst: 'subBass', vol: 0.55 },
    wood: { inst: 'uprightBass', vol: 0.6 },
    dread: { inst: 'reeseBass', vol: 0.6, rev: 0.15 },
    tuba: { inst: 'tuba', vol: 1.25 },
    felt: { inst: 'feltPiano', vol: 0.62, pan: -0.3, echo: 0.15, range: 'F#3 F#4', arp: { rate: 8, mode: 'updown', octaves: 2 } },
    fog: { inst: 'glassPad', vol: 0.36, voicing: 'triad', range: 'F#3 D5' },
    mist: { inst: 'airPad', vol: 0.4, voicing: 'triad', range: 'D3 D4' },
    fear: { inst: 'tremoloStrings', vol: 0.42, pan: 0.25 },
    pizz: { inst: 'pizzicato', vol: 0.85, pan: -0.35, voicing: 'triad', range: 'D#4 D#5' },
    strings: { inst: 'strings', vol: 0.4, voicing: 'open', range: 'F#3 F#5' },
    cello: { inst: 'cello', vol: 0.8, pan: 0.18 },
    siren: { inst: 'theremin', vol: 0.62, pan: -0.2, rev: 0.6, fx: { lp: 2600 } },
    drill: { inst: 'drill', vol: 0.26, pan: 0.55, rev: 0.8, echo: 0.25, fx: { lp: 3400 } }, // somewhere
    // tunes
    box: { inst: 'musicBox', vol: 1.25, stem: 'lead', echo: 0.22, rev: 0.35, fx: { vibrato: [0.7, 16] } },
    mando: { inst: 'mandolin', vol: 0.8, stem: 'lead', pan: 0.22, rev: 0.25 },
    violin: { inst: 'violin', vol: 0.8, stem: 'lead', pan: -0.12 },
    clown: { inst: 'clarinet', vol: 1.6, stem: 'lead', pan: -0.1 },
    bones: { inst: 'toyPiano', vol: 0.95, stem: 'lead', pan: 0.2 },
    dentist: { inst: 'drill', vol: 0.75, stem: 'lead', pan: 0.3, rev: 0.25 }, // here
    // last lap: the siren doesn't stop
    run: { kit: 'breaks', vol: 0.75, stem: 'final' },
    alarm: { inst: 'theremin', vol: 0.4, stem: 'final', pan: -0.5, rev: 0.5 },
    heels: { inst: 'spiccato', vol: 0.62, stem: 'final', pan: 0.35, range: 'B3 B4', arp: { rate: 16, mode: 'updown', octaves: 1 } },
  },
  sections: {
    // The automatic door. The bell. Number four thousand four hundred and forty-four.
    I: { bars: 2, play: {
      desk: { bell: '..X. .... .... .... | .', rim: '. | .... .... ..x. ....' },
      ward: { kick: 'X... .... .... .... | x... .... x... ....', tomL: '.... .... ..x. .... | .', ohat: '. | .... .... x... ....', hat: '.... .... .... x..x | ..x. ..x. .... x...' },
      mist: { notes: '*Bm:1 | *F#:1', vol: [0.3, 1.2] }, drill: 'r:2. F#6:4 | -:4 r:2.',
      box: 'r:1 | r:2 F#4:8 A4:8 B4:4', beat: { hat: '. | x.o. x.o. x.oo x.o.', kick: '. | .... .... .... ..x.', snare: '. | .... .... .... ...o' }, bass: '. | r:2 F#1:2',
    } },

    // Please take a seat. The box is on the counter, next to the leaflets.
    A: { bars: 8, play: {
      box: lullaby, mando: { notes: consolation, vol: 0.85 },
      felt: stairs, mist: stairs, bass: cellar, beat, ward: boiler,
      drill: '. | . | . | r:2 B6:4. r:8 | . | . | r:2 >F#6:8 A#6:8 r:4 | .',
      run: fast, heels: stairs, alarm: rep(4, ['F#4:2 >F#5:2', '>F#4:2 >F#5:2']),
    } },

    // The motif, one step per breath, and somebody holding your paw.
    B: { bars: 8, play: {
      mando: { notes: roll(`${motif('B3', 'minor', 'bar')} | ${motif('B3', 'minor', 'bar')}`), vol: 0.8 },
      box: { notes: ['r:2 D6:8 B5:8 F#5:4', 'r:2 F#5:8 A5:8 D6:4', 'r:2 E6:8 C#6:8 A5:4', 'r:4 C#6:8 A5:8 F#5:4 E5:4', 'r:2 D6:8 B5:8 F#5:4', 'r:2 F#5:8 B5:8 D6:4', 'r:2 G5:8 B5:8 E6:4', 'r:2 C#6:8 A#5:8 F#5:4'], vol: 0.65 },
      cello: ['D4:2. B3:4', 'A3:2. B3:8 C#4:8', 'E4:2 C#4:2', 'C#4:4. B3:8 A3:2', 'D4:2. C#4:4', 'B3:2 D4:4 F#4:4', 'G4:4. F#4:8 E4:2', 'E4:2 C#4:4 A#3:4'],
      violin: ['.', '.', '.', '.', 'F#5:4 A5:4 B5:2', 'F#5:4 A5:4 D6:2', 'C#6:4 B5:4 A5:2', 'F#5:2. r:4'],
      felt: { notes: hymn, vol: 0.8 }, fog: hymn, strings: { notes: ['.', '.', '.', '.', ...hymn.slice(4)], vol: [0, 0, 0.6, 1] }, bass: hymnBass, wood: { notes: hymnBass, vol: 0.7, oct: 1 },
      beat: { ...beat, kick: 'X... ..x. ..x. .... | X... ..x. ..x. ..x.', ride: 'x... x... x... x...' }, ward: { ...boiler, swish: '. | . | . | .' },
      run: fast, heels: hymn, alarm: { notes: rep(4, ['F#4:2 >F#5:2', '>F#4:2 >F#5:2']), vol: 0.7 },
    } },

    // The siren. Other doors are open than before.
    S: { bars: 4, play: {
      siren: { notes: 'F#4:2 >C5:2 | >F#4:2 >C5:2 | >F#4:2 >C5:2 | >G4:4 >F5:4. r:4.', vol: [0.5, 1.1] },
      dread: { notes: 'B1:1 | C2:1 | B1:2 C2:2 | B1:4 C2:8 B1:8 A#1:8 r:4.', cut: [220, 2200] },
      fear: { notes: 'F#4+B4:1 | G4+C5:1 | F#4+B4:2 G4+C5:2 | A#4+E5+G5:2 -:8 r:4.', vol: [0.2, 1.2] },
      box: ['B4:8 G5:4. F5:4 D5:4', 'C5:4. r:8 r:2', 'r:8 Bb4:8 G5:4 F5:8 D5:8 C5:4', 'B4:16 G5 F#5 D5 B4 G5 F5 D5 C#5:8 r:4.'],
      ward: { kick: 'X... X... X... X... | X... X... X... X... | X... X... X... X... | X... X.X. X... ....', snare: '. | .... X... .... .... | .... .... ..X. .... | .', tomH: '..x. .... ..x. .... | ..x. .... ..x. ..x. | ..x. ..x. ..x. ..x. | .x.x .x.x xx.. ....', tomL: '.... ..x. .... ..x.', swish: 'x... .... .... .... | .', ohat: '. | .... .... X... .... | . | .... .... x... ....' },
      desk: { bell: '. | . | . | .... .... .... X...' }, // next, please!
      drill: { notes: '. | r:2 F#6:2 | >G6:2 >F#6:2 | >G6:4 >B6:4 r:2', vol: 1.8 },
      beat: { snare: '. | . | .... .... .... ..oo | xxxx xXXX X... ....', crash: '. | . | . | .... .... x... ....' },
      run: { kick: 'X.x. X.x. X.x. X.x. | % | % | X.x. X.x. X... ....', hat: 'xxxx xxxx xxxx xxxx | % | % | xxxx xxxx x... ....' },
      heels: '*Bm:1 | *C:1 | *Bm:2 *C:2 | *A#dim7:2 r:2',
    } },

    // And who's a brave boy, then?
    D: { bars: 8, bpm: 100, swing: 0.5, play: { // whoever writes a polka in the middle of a horror story should at least mean it
      clown: ['B4:8 G#5!:4. F#5:4^ D#5:4^', 'C#5:4 (D#5 E5)D#5:8 C#5:8^ F#4:4^ r:4', 'A#4:8 F#5!:4. E5:4^ C#5:4^', 'B4:4 (C#5 D5)C#5:8 B4:8^ F#4:4^ r:4', 'G#4:8 E5!:4. D#5:4^ B4:4^', 'E5:8^ F#5:8^ G#5:8^ A#5:8^ B5!:4. G#5:8^', 'F#5:4. E5:8^ C#5:4^ A#4:4^', 'B4:4^ r:2.'],
      bones: ['B4:8 G#5!:4. F#5:4 D#5:4', 'C#5:4 r:2.', 'A#4:8 F#5!:4. E5:4 C#5:4', 'B4:4 r:2.', 'G#4:8 E5!:4. D#5:4 B4:4', 'E5:8 F#5 G#5 A#5 B5!:4. G#5:8', 'F#5:4. E5:8 C#5:4 A#4:4', 'B4:4 r:2.'],
      dentist: ['.', 'r:2 F#5:8 >A#5:8 >C#6:4', '.', 'r:2 F#5:8 >B5:8 >D#6:4', '.', '.', 'r:2 >E6:2', 'r:4 F#5:8 >G#5:8 >B5:4 r:4'], // his last word is the motif
      tuba: 'B1^ . F#2^ . B1^ . F#2^ . | F#1^ . C#2^ . F#1^ . A#1^ . | F#2^ . C#2^ . F#2^ . A#1^ . | B1^ . F#2^ . B1^ C#2^ D#2^ . | E2^ . B1^ . E2^ . B1^ . | C#2^ . G#1^ . C#2^ . E2^ . | F#2^ . C#2^ . F#1^ G#1^ A#1^ . | B1^ . F#1^ . B1!^ . . .',
      pizz: '. *B^ . =^ . =^ . =^ | . *F#^ . =^ . =^ . =^ | . *F#7^ . =^ . =^ . =^ | . *B^ . =^ . =^ . =^ | . *E^ . =^ . =^ . =^ | . *C#m^ . =^ . =^ . =^ | . *F#7^ . =^ . =^ . =^ | . *B^ . =^ *B^ . . .',
      polka: { kick: 'x . x . x . x .', snare: '. x . x . x . x | . x . x . x . x | . x . x . x . x | . x . x . x [xx] x', shaker: 'xoxo xoxo xoxo xoxo', crash: 'x . . . | . | . | . | x . . . | . | . | .' },
      desk: { cow: '. | .... .... .... ..X. | . | .... .... .... ..X. | . | . | . | .... .... .... X...', clap: '. | ..x. .... .... .... | . | ..x. .... .... .... | ..x. ..x. ..x. ..x. | % | ..x. ..x. ..x. ..x. | ..x. .... .... ....', crash: '. | . | . | . | . | . | . | .... .... X... ....' },
      run: { tamb: 'xoxo xoxo xoxo xoxo', kick: 'X... X... X... X...', snare: '..x. ..x. ..x. ..x.' }, heels: { notes: '*B | *F# | *F#7 | *B | *E | *C#m | *F#7 | *B:2 r:2', vol: 0.8 },
      alarm: { notes: rep(4, ['F#4:2 >F#5:2', '>F#4:2 >F#5:2']), vol: 0.6 },
    } },

    // All done. That wasn't so bad, was it.
    E: { bars: 8, like: 'A', play: {
      violin: [...lullaby.slice(0, 7), 'B4:2 r:2'].map((b) => b.replace(/([A-G]#?)(\d)/g, (_, n: string, o: string) => n + (Number(o) + 1))),
      box: { notes: lullaby, vol: 0.8 }, mando: { notes: roll('D5:2. B4:4 | A#4:2. C#5:4 | C#5:2. A4:4 | G#4:2. B4:4 | B4:2. G4:4 | G4:2 E5:2 | E5:4. C#5:8 C#5:4 A#4:4').concat(' | B4{roll}:4 F#4:8 B4:8 D5:8 F#5:8 E5:8 C#5:8'), vol: 0.75 },
      cello: ['F#3:4 A3:4 B3:2', 'A#3:2 F#3:2', 'F#3:4 A3:4 C#4:2', 'B3:2 G#3:2', 'D4:2. B3:4', 'G3:4 B3:4 E4:2', 'G3:2 A#3:2', 'B3:2 A#3:2'],
      strings: [stairs.split(' | ').slice(0, 7).join(' | '), '*Bm:2 *F#7:2'], fog: [stairs.split(' | ').slice(0, 7).join(' | '), '*Bm:2 *F#7:2'], felt: [stairs.split(' | ').slice(0, 7).join(' | '), '*Bm:2 *F#7:2'], mist: null, drill: null,
      wood: { notes: cellar, vol: 0.7, oct: 1 }, desk: { bell: '. | . | . | . | . | . | . | .... .... .... ..x.' },
      beat: { ...beat, kick: 'X... ..x. ..x. .... | X... ..x. ..x. ..x.', ride: 'x... x... x... x...', crash: ['x... .... .... ....', rep(7, '.')] },
      heels: [stairs.split(' | ').slice(0, 7).join(' | '), '*Bm:2 *F#7:2'],
    } },
  },
  intro: 'I',
  form: 'A B S D E',
});
