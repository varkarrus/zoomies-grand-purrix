// The results: a vamp with its paws on the table. Two chords, a bass line that struts, somebody whistling the motif while the points are
// being counted, and a clarinet that finds all of it hilarious. In F, where the three jingles end, so either can follow the other.
import { motif, song } from '../sequencer.ts';

const strut = ['F2:4 r:8 A2 C3:4 D3:8 C3', 'Bb2:4 r:8 D3 F2:4 A2:8 G2'];
const stabs = '. . *F69^ . . . . *F69^ | . . *Bb13^ . . *Bb13^ . .';
const snap = { snap: '. x . x' };

export default song({
  id: 'results', title: 'Incident Report',
  bpm: 126, swing: 0.64, key: 'F major', space: 'club', reverb: 0.85,
  tracks: {
    kit: { kit: 'brush', vol: 0.8 },
    fingers: { kit: 'funk', vol: 0.5, stem: 'music', pan: 0.2 },
    bass: { inst: 'uprightBass', vol: 0.85 },
    piano: { inst: 'piano', vol: 0.5, pan: -0.35, voicing: 'rootless', range: 'D3 D5' },
    toes: { inst: 'pizzicato', vol: 0.34, pan: 0.35, voicing: 'close', range: 'C4 D5' },
    band: { inst: 'brass', vol: 0.42, pan: 0.15, voicing: 'close', range: 'C4 D5' },
    lips: { inst: 'whistle', vol: 0.8, stem: 'lead', pan: 0.05 },
    reed: { inst: 'clarinet', vol: 0.85, stem: 'lead', pan: -0.15 },
    vibes: { inst: 'vibraphone', vol: 0.5, stem: 'lead', pan: 0.25 },
  },
  sections: {
    V: { bars: 4, play: {
      bass: strut, fingers: snap, piano: stabs,
      kit: { hat: '. | . | x.xx x.xx | x.xx x.xx', kick: '. | . | x . . . | x . . .', snare: '. | . | . | ...... [xxx] x' },
      vibes: '. | r:2 r:8 D5 F5 G5 | A5^:4 r:2. | r:4 r:8 C5 D5 F5 G5 G#5',
    } },

    // He asks, she answers.
    A: { bars: 8, play: {
      lips: [motif('F5', 'major', 'half'), '.', '.', motif('F5', 'major', 'half').replace(/\|.*/, "| C7:4. A6:8 G6:4 F6:4"), 'r:8 F6 G6 A6 Bb6:4 G6:4', 'E6:4. G6:8 D6:4 r:4'],
      reed: ['r:1', 'r:2. r:8 B4', 'C5:8 D5 F5 (G5)G#5 A5:4 F5:8 D5', 'C5:4 Ab4^:4 F4^:4 r:4', 'r:1', 'r:4 r:8 A4 C5:4 Eb5:4', 'D5:4. F5:8 D5:4 Bb4:4', 'Bb4:4. D5:8 C5:4 r:4'],
      bass: [...strut, ...strut, 'F2:4 r:8 A2 C3:4 A2:4', 'F#2:4 r:8 A2 D3:4 C3:4', 'G2:4 Bb2 D3 F2', 'C3:4 G2 E2 C2'],
      piano: [stabs, stabs, '. . *F69^ . . . . *F69^', '. . *D7b9^ . . *D7b9^ . .', '. . *Gm9^ . . . . *Gm9^', '. . *C13^ . . *C13b9^ . .'],
      fingers: snap, kit: { ride: 'x.xx x.xx', phat: '. x . x', kick: 'x . o .', snare: '....o..o | ....o... | ....o..o | ..o.o.x. | ....o..o | ....o... | ....o..o | ..x.x.[xxx]X' },
    } },

    // The points go up. Everybody pretends not to look.
    B: { bars: 8, play: {
      reed: [
        'D5:4. D5:8 F5:4 D5:4', 'D5:4. D5:8 F5:4 G#5:4', 'A5:4. A5:8 F5:4 C5:4', 'F#5:4. A5:8 C6{fall}:2',
        'Bb5:4. A5:8 G5:4 D5:4', 'E5:8 G5 Bb5 D6 C6:4 Bb5:4', 'A5:8 C6 A5 F5 D5 F5 C5:4', 'F4^:4 r:2.',
      ],
      vibes: { notes: 'r:2. Bb4+D5:4 | r:2. B4+F5:4 | r:2. C5+F5:4 | r:2. C5+F#5:4 | r:2. Bb4+F5:4 | r:2. Bb4+E5:4 | . | r:4 C5:8 D5 F5:4 A5:4', vol: 0.8 },
      band: '. . . *Bb6^ . . *Bb6^ . | . . . *Bdim7^ . . *Bdim7^ . | . . . *F6^ . . *F6^ . | . . . *D9^ . . *D9^ . | . . . *Gm7^ . . *Gm7^ . | . . . *C9^ . . *C9^ . | *F6^ . . *F6^ . . *C9^ . | *F6!^ . . . . . . .',
      toes: '*Bb6^ . . . *Bb6^ . . . | *Bdim7^ . . . *Bdim7^ . . . | *F6^ . . . *F6^ . . . | *D9^ . . . *D9^ . . . | *Gm7^ . . . *Gm7^ . . . | *C9^ . . . *C9^ . . . | . | .',
      bass: 'Bb2 F2 D2 F2 | B2 G#2 F2 D2 | C3 A2 F2 A2 | D3 C3 A2 F#2 | G2 Bb2 D3 F2 | C3 Bb2 G2 E2 | F2 A2 D3 C3 | F2^ . . .',
      fingers: snap, kit: { ride: 'x.xx x.xx | % | % | % | % | % | % | x . . .', phat: '. x . x | % | % | % | % | % | % | .', kick: 'x . x . | % | % | % | % | % | % | x . . .', snare: '....o..o | ..o.o... | ....o..o | ..o.o.x. | ....o..o | ..o.o... | ....o..o | x . . [xxx]' },
    } },

    // Both of them at once, because by now everybody knows it.
    A2: { bars: 8, like: 'A', play: {
      lips: [motif('F5', 'major', 'half'), 'r:8 A5 C6 D6 F6:4 D6', 'C6:4 Ab5 F5:2', motif('F5', 'major', 'half').replace(/\|.*/, "| C7:4. A6:8 G6:4 F6:4"), 'r:8 F6 G6 A6 Bb6:4 G6:4', 'F6^:4 r:2.'],
      reed: ['F4:8 F4 A4:4 F4:8 F4 C5:4', 'Bb4:8 A4 F4:4 F4:4. B4:8', 'C5:8 D5 F5 (G5)G#5 A5:4 F5:8 D5', 'C5:4 Ab4^:4 F4^:4 r:4', 'F4:8 F4 A4:4 A4:8 A4 C5:4', 'Eb5:4. C5:8 A4:4 F#4:4', 'D5:4. F5:8 D5:4 Bb4:4', 'A4^:4 r:4 C4:8t D4 F4 A4^:4'],
      band: { notes: '. | . . . . . *Bb9^ . . | . | . . . . . *Bb9^ . . | . | . . *D7b9^ . . *D7b9^ . . | . . . *Gm7^ . . *C9^ . | *F6^ . . . . . . .', vol: 0.8 },
      bass: [...strut, ...strut, 'F2:4 r:8 A2 C3:4 A2:4', 'F#2:4 r:8 A2 D3:4 C3:4', 'G2:4 D3 C3 E2', 'F2^:4 r:4 C2:8 D2 E2:4'],
      piano: [stabs, stabs, '. . *F69^ . . . . *F69^', '. . *D7b9^ . . *D7b9^ . .', '. . *Gm9^ . . . *C13^ .', '*F69^ . . . . . . .'],
      kit: { ride: 'x.xx x.xx | % | % | % | % | % | % | x . . .', phat: '. x . x', kick: 'x . o . | % | % | % | % | % | % | x . . .', snare: '....o..o | ..o.o... | ....o..o | ..o.o.x. | ....o..o | ....o... | ..o.o.[xxx]x | x . . .', tamb: '. x . x | % | % | % | % | % | % | .' },
    } },
  },
  form: 'V A B A2',
});
