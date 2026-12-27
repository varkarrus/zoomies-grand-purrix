// Curse You Later: "Nobody Tells a Sphinx She Is Flat". For four thousand years she has been lying on top of this tune. Of course she knows it.
//
// Idea: the band tiptoes. The synthesizer, the trombones and the bass drum have been sent home; what is left is a thumb piano, a reed flute
// and the most careful drummer in Egypt, all very keen not to wake anybody. But she is awake, and she hums along.
//   A    At first only the ends of the lines, an octave below everybody and a little late. Each time somebody in the band drops a spoon.
//   A2   Then every line, and her paws come down on one and three.
//   F    The tune of the film orchestra she takes over altogether. It was about her anyway.
//   H    What happens to everybody who hums: the others stop, and one goes on alone, with ornaments. Then she notices, too. Hm?
//   E    So nobody has to whisper any more. The band has its tune back, and she hums the hymn under it, at half speed, because of her size.
//        Then the room turns by a minor third, as it does in the innermost chamber, and she with it.
// On the last lap the goddess turns her head and hums along in thirds.
import { arrange } from '../arrange.ts';
import { rep, shift, song } from '../sequencer.ts';
import { film, filmBass, filmChords, hook, maqsum, octaves, offbeats, strut } from './tomb.ts';

const ends = ['.', 'r:2 r:8 F#3:8 >Eb3:8 >D3:8', '.', 'r:2 r:8 Eb3:8 >D3:8 >C3:8', '.', 'r:2 r:8 C4:8 >Bb3:8 >A3:8', '.', 'r:2 r:8 Eb3:8 >D3{vib}:4'];
const lines = ['A3:4. Bb3:8 G3:4 A3:4', 'F#3:4 >Eb3:8 >D3{vib}:4. r:4', 'G3:4. A3:8 F#3:4 G3:4', 'Eb3:4 >D3:8 >C3{vib}:4. r:4', 'A3:2 Bb3:4 D4:4', '>Eb4:4 >C4:4 >A3{vib}:2', 'Bb3:4 A3:4 G3:4 F#3:4', 'Eb3:4 >C3:4 >D3{vib}:2'];
const hymn = ['A3:2 >Bb3:2', '>D4{vib}:1', 'A3:2 >Bb3:2', '>F#4{vib}:1', '>Eb4:2 >D4:2', '>Bb3:2 >A3:2', '>D4{vib}:1', '>C4:2 >D4:2'];
/** Only roots and fifths: the thirds belong to whoever has the tune. */
const glow = 'D4+A4:1 | -:1 | Eb4+Bb4:1 | C4+G4:1 | D4+A4:2 G4+D5:2 | C4+G4:2 D4+A4:2 | G4+D5:2 D4+A4:2 | C4+G4:2 D4+A4:2';
const down8 = (bars: string[]): string[] => bars.map((b) => shift(b, -12));
/** The hymn is slower than the tune, so the ground under both of them has to be laid anew. */
const ground = ['*D:2 *Gm:2', '*D:1', '*Dsus4:2 *Ebm:2', '*F#dim7:1', '*Cm6:2 *Gm:2', '*Cm7:2 *D:2', '*Gm:2 *D:2', '*Cm:2 *D:2'];
const tread = (...bars: string[]): string[] => bars.map((x) => { const [a, b = a] = x.split(' '); return `${a}! . . ${a} . . ${shift(a, 12)} . ${b}! . . ${b} . . ${shift(b, 12)} .`; });
const under = tread('D2 G2', 'D2', 'D2 Eb2', 'D2', 'C2 G2', 'C2 D2', 'G2 D2', 'C2 D2');
const beats = (chords: string[]): string[] => chords.map((bar) => { const [a, b = a] = bar.split(' ').map((c) => c.split(':')[0]); return `. ${a}^ . ${a}^ . ${b}^ . ${b}^`; });
const softly = { ...maqsum, vol: 0.85 };

const evening = song({
  id: 'tomb-b', title: 'Nobody Tells a Sphinx She Is Flat',
  bpm: 114, key: 'D phrygianDominant', space: 'cathedral', reverb: 0.55, echo: { beats: 0.75, feedback: 0.34, tone: 2600 },
  tracks: {
    hands: { kit: 'hands', vol: 0.85, fx: { low: -1, high: 5 } },
    paw: { kit: 'colossus', vol: 0.6, fx: { lp: 1800 } }, // hers
    spoon: { kit: 'kitchen', vol: 0.6, stem: 'music', pan: 0.55, rev: 0.5 },
    bass: { inst: 'uprightBass', vol: 1 },
    pizz: { inst: 'pizzicato', vol: 0.5, pan: -0.4, voicing: 'triad', range: 'G3 G4' },
    harp: { inst: 'harp', vol: 0.4, pan: 0.38, range: 'D4 D5', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    light: { inst: 'glassPad', vol: 0.32, range: 'D4 D5', voicing: 'triad' },
    low: { inst: 'strings', vol: 0.34, range: 'G3 G4', voicing: 'triad' },
    draught: { inst: 'windHowl', vol: 0.3, pan: -0.5 },
    // tunes
    thumb: { inst: 'kalimba', vol: 1.05, stem: 'lead', pan: 0.12, echo: 0.12 },
    reed: { inst: 'ney', vol: 0.8, stem: 'lead', pan: -0.18, echo: 0.15 },
    oud: { inst: 'oud', vol: 1, stem: 'lead', pan: 0.1, fx: { high: 2 } },
    film: { inst: 'strings', vol: 0.75, stem: 'lead', pan: -0.1 },
    // the sphinx: a chest like a cello and a mouth that stays shut
    hum: { inst: 'cello', vol: 1.05, stem: 'lead', late: 45, human: 1.6, fx: { lp: 1500, vibrato: [4.2, 22] } },
    mmm: { inst: 'choirOoh', vol: 0.75, stem: 'lead', late: 45, pan: 0.05 },
    // last lap
    goddess: { inst: 'choir', vol: 0.9, stem: 'final', pan: -0.2, rev: 0.5 },
    crowd: { kit: 'hands', vol: 0.55, stem: 'final', pan: 0.2 },
  },
  sections: {
    // Shh.
    I: { bars: 4, play: {
      hum: 'A3{scoop}:2 >Bb3:4 >A3:4 | >D3{vib}:1 | . | .', mmm: 'A3:2 >Bb3:4 >A3:4 | >D3:1 | . | .', draught: 'A4:1 | -:1 | . | .',
      thumb: ['.', '.', 'r:2 r:8 D4:16 Eb4:16 F#4:16 G4:16 A4:16 Bb4:16', 'C5:16 D5 Eb5:8 D5:16 C5 Bb4:8 C5:16 Bb4 A4:8 G4:16 F#4 Eb4 F#4'],
      hands: { kick: '. | . | X... .... X... .... | X... ..x. X... ....', snare: '. | . | ..X. ..X. .... X... | ..X. ..X. ..xx xxXX', rim: '. | . | ...o oo.o .o.o .oo. | ...o oo.o .... ....', hat: '. | . | x.oo x.oo x.oo x.oo | x.oo x.oo x.oo x.oo' }, paw: { kick: 'x . . . | . . . . | . | .' }, spoon: { bell: '. | . . x . | . | .' },
      bass: ['.', '.', strut[0], strut[1]], pizz: ['.', '.', offbeats[0], offbeats[1]],
    } },

    // On tiptoe past her toes.
    A: { bars: 8, play: {
      thumb: hook, hum: ends, mmm: { notes: ends, vol: 0.9 }, hands: softly, bass: strut, pizz: offbeats, light: { notes: glow, vol: 0.8 },
      spoon: { bell: '. | .... .... ...x .... | . | .... .... ...x .... | . | .... .... ...x .... | . | .', ride: '. | .... .... .... x... | . | . | . | .... .... .... x.x. | . | .... .... ...x xxx.' },
      goddess: { notes: ['.', 'r:2 r:8 A4:8 G4:8 F#4:8', '.', 'r:2 r:8 G4:8 G4:8 Eb4:8', '.', 'r:2 r:8 F#4:8 G4:8 F#4:8', '.', 'r:2 r:8 G4:8 F#4:4'], vol: 1.1 }, crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // She has got the hang of it.
    A2: { bars: 8, play: {
      hum: lines, mmm: lines, thumb: { notes: hook, vol: 0.85 }, reed: ['.', 'r:2 A5:8 Bb5:16 A5:16 G5:8 F#5:8', 'G5:4 r:2.', 'r:2 G5:8 A5:16 G5:16 F#5:8 Eb5:8', 'D5:4 r:2.', 'r:2 r:8 D5:16 Eb5 F#5 A5 Bb5 C6', 'D6{fall}:4 r:2.', 'r:2 r:8 D5:8 A4:16 Bb4 C5 C#5'],
      hands: maqsum, paw: { kick: 'x . x .' }, bass: strut, pizz: offbeats, light: glow,
      goddess: ['F#4:2 D4:4 F#4:4', 'A4:2 F#4:4 r:4', 'Bb4:2.  r:4', 'G4:2. r:4', 'F#4:2 G4:4 Bb4:4', 'G4:4 Eb4:4 F#4:2', 'G4:2 F#4:2', 'G4:4 Eb4:4 F#4:2'], crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // Her big number. The others carry the train of the dress.
    F: { bars: 8, play: {
      hum: { notes: down8(film), vol: 1.15 }, mmm: { notes: down8(film), vol: 1.1 }, harp: filmChords, low: filmChords, bass: { notes: filmBass, vol: 0.9 },
      thumb: { notes: ['r:2. D5:16 F5 G5 Bb5', 'r:2. C5:16 Eb5 G5 Bb5', 'r:2. A5:16 C6 Eb6 C6', 'r:4 F5:16 D5 Bb4 D5 F5 Bb5 F5 D5 C5 D5 Eb5 F5', 'r:2. G5:16 Bb5 C6 D6', 'r:2. Eb5:16 G5 C6 G5', '.', 'r:2. D5:16 C5 Bb4 A4'], vol: 0.8 }, reed: ['r:4 Bb5{scoop}:4. r:4.', '.', 'r:4 A5{scoop}:4. r:4.', '.', 'r:4 G5{scoop}:4. r:4.', '.', 'r:2 A5:4 C6:4', 'Bb5:4 A5:8 G5 F#5:4 r:4'],
      hands: { kick: 'X... .... X... ....', snare: '...X ..X. ...X ..X. | ...X ..X. ...X ..X. | ...X ..X. ...X ..X. | ...X ..X. ...X XxXx', rim: '.oo. oo.o .oo. oo.o', hat: 'x.oo x.oo x.oo x.oo' }, paw: { kick: 'x . . . | . . x .' },
      goddess: { notes: ['D5:2+8 r:4.', 'Eb5:2+8 r:4.', 'C5:2+8 r:4.', 'D5:2. r:4', 'G5:2+8 r:4.', 'Eb5:2+8 r:4.', 'F#5:1', 'G5:4 F#5:2 r:4'], vol: 1.1 }, crowd: { clap: '.... x... .... x.x.', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // Stop. No, everybody but her.
    H: { bars: 8, play: {
      hum: { notes: [lines[0], lines[1], lines[2], 'Eb3:8 D3:8 C3:4 r:8 C4:16 Bb3 A3:16 G3 F#3 Eb3', '>D3{vib}:4. D3:16 F#3 A3:16 Bb3 A3 Bb3 >D4{trill}:4', '-:8 C4:8 >A3{vib}:2 r:4', 'r:4 >Eb3^:8 >A3{doit}:4 r:4.', '.'], vol: [1, 1.3, 1.3, 1.2] },
      mmm: { notes: [lines[0], lines[1], lines[2], 'Eb3:8 D3:8 C3:4 r:8 C4:16 Bb3 A3:16 G3 F#3 Eb3', '>D3:4. D3:16 F#3 A3:16 Bb3 A3 Bb3 >D4:4', '-:8 C4:8 >A3:2 r:4', 'r:4 >Eb3^:8 >A3{doit}:4 r:4.', '.'], vol: [1, 1.3, 1.3, 1.2] },
      thumb: { notes: [hook[0], hook[1], 'r:8 G4!^:8 r:2.', rep(4, '.'), 'r:2 D4:16 Eb4 F#4 G4 A4 Bb4 C5 C#5'], vol: 0.85 }, bass: [strut[0], strut[1], 'Eb2!^ . . .', rep(4, '.'), 'D2! . . D2 . . Eb2 . D2 D2 D2 D2 . . . .'], pizz: [offbeats[0], offbeats[1], rep(6, '.')], draught: { notes: '. | . | A4:1 | -:1 | Bb4:1 | A4:1 | . | .', vol: 0.8 },
      hands: { kick: 'X... .... X... .... | X... ..x. X... .... | X... .... .... .... | . | . | . | . | X... ..X. X.X. ....', snare: '..X. ..X. .... X... | ..X. .... .... X..x | ..X. .... .... .... | . | . | . | . | ...x ..X. .... xxXX', hat: 'x.oo x.oo x.oo x.oo | x.oo x.oo x.oo x.oo | . | . | . | . | . | x.oo x.oo x.oo x.oo' },
      paw: { kick: 'x . x . | x . x . | x . x . | x . x . | x . x . | x . x . | x . . . | x . x .' }, spoon: { bell: '. | . | . | . | . | . | .... .... .... ..x. | .', ride: '. | . | . | . | . | . | . | x... .... .... ....' },
      crowd: { tamb: 'xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | . | . | . | . | . | xoxo xoxo xoxo xxxx', rim: '. | . | ..o. ..o. ..o. ..o. | % | % | % | . | .' }, goddess: { notes: ['.', '.', ...[2, 3, 4, 5].map((i) => (i === 2 ? 'D4:2 D4:2' : i === 3 ? 'G4:2 r:2' : i === 4 ? 'F#4:2 r:2' : 'r:4 F#4:2 r:4')), 'r:4 r:8 >F#4{doit}:4 r:4.', '.'] },
    } },

    // Oh, well. Then all together.
    E: { bars: 8, play: {
      hum: { notes: hymn, vol: 1.15 }, mmm: { notes: hymn, vol: 1.2 }, oud: hook, film: { notes: octaves(hook), oct: 1, vol: 0.9 }, thumb: { notes: hook, oct: 1, vol: 0.5 },
      bass: under, pizz: beats(ground), low: ground, harp: ground, hands: { ...maqsum, hat: 'x.xx x.xx x.xx x.xx' }, paw: { kick: 'X . x .', crash: ['x . . .', rep(7, '.')] },
      goddess: ['F#4:2 Bb4:2', 'A4:1', 'G4:2 Bb4:2', 'A4:1', 'G4:2 Bb4:2', 'G4:2 F#4:2', 'Bb4:2 F#4:2', 'G4:2 F#4:2'], crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },
    E2: { bars: 8, like: 'E', transpose: 3, play: {
      reed: ['D5:1', 'A5{vib}:1', 'D5:2 >Eb5:2', '>C6{vib}:1', 'Eb5:2 >D5:2', '>G5:2 >F#5:2', 'r:4 G5:8 A5:8 Bb5:4 A5:4', 'G5:4 Eb5:4 >F#5{fall}:2'], paw: { kick: 'X . x .', snare: '. x . x', crash: ['x . . .', rep(3, '.'), 'x . . .', rep(3, '.')] },
    } },

    // She goes on until she has forgotten how it went. The band withdraws, on tiptoe.
    T: { bars: 4, play: {
      hum: { notes: '>F3{vib}:2 >Eb3:2 | >D3{vib}:1 | r:2 A3:4 >Bb3:4 | >A3{fall}:2 r:2', vol: [1.1, 0.7] }, mmm: { notes: '>F3:2 >Eb3:2 | >D3:1 | r:2 A3:4 >Bb3:4 | >A3{fall}:2 r:2', vol: [1.1, 0.7] },
      thumb: ['A4:8 C5 F5 C5 A4 C5 F5 C5', 'A4:8 D5 F#5 D5 A4 D5 F#5 A5', 'F#5:8 D5 A4 F#4 D4 r:8 r:4', 'r:2 D4:16 Eb4 F#4 G4 A4 Bb4 C5 C#5'],
      bass: ['F2! . . F2 . . A2 . Eb2! . . Eb2 . . G2 .', strut[0], strut[1], strut[7]], pizz: [beats(['*F:2 *Eb:2'])[0], offbeats[0], offbeats[1], offbeats[7]], light: '*F:2 *Eb:2 | *D:1 | -:1 | *Cm:2 *D:2',
      hands: { kick: maqsum.kick, snare: maqsum.snare.split(' | ').slice(4).join(' | '), rim: maqsum.rim, hat: maqsum.hat }, paw: { kick: 'x . x . | x . . . | x . . . | .' }, spoon: { bell: '. | . | . | .... .... x... ....' },
      goddess: 'A4:2 G4:2 | F#4:1 | . | .', crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },
  },
  intro: 'I',
  form: 'A A2 F H E E2 T',
});

export default arrange(evening, 'tomb-b', evening.title, { tempo: 1, down: 2, awake: 'all' });
