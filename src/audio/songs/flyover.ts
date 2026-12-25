// Before a race: the camera takes a stroll around the track, and somebody is casing the joint.
//
// The Zoomies motif at a quarter of its speed, one step of it for every shot of the camera (two bars are just under four seconds), and each
// time somebody else answers from a corner: plucked strings, a vibraphone, a clarinet. More of the band has gathered with every step. It
// may be cut off anywhere, which is why it says the most important thing first and only runs up the stairs at the very end.
import { song } from '../sequencer.ts';

export default song({
  id: 'flyover', title: 'Casing the Joint',
  bpm: 126, swing: 0.64, key: 'D minor', space: 'club',
  tracks: {
    kit: { kit: 'brush', vol: 1.05 },
    snaps: { kit: 'hands', vol: 0.62, stem: 'music', rev: 0.3 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    comp: { inst: 'piano', vol: 0.36, pan: -0.35, voicing: 'rootless', range: 'C3 C5', vel: 78 },
    shiver: { inst: 'tremoloStrings', vol: 0.4, pan: 0.1 },
    toes: { inst: 'pizzicato', vol: 0.75, pan: 0.3 },
    cool: { inst: 'vibraphone', vol: 0.75, pan: -0.25 },
    clar: { inst: 'clarinet', vol: 1.15, pan: 0.2, stem: 'lead' },
    sly: { inst: 'mutedTrumpet', vol: 1.25, pan: -0.05, stem: 'lead' },
  },
  sections: {
    A: { bars: 8, play: {
      sly: ['(G#4)A4^:4 C5^:4 D5{vib}:2', '-:4. r:8 r:2', 'A4^:4 C5^:4 F5{scoop,vib}:2', '-:4. r:8 r:2', 'E5^:4 D5^:4 C5{vib}:2', '-:4. r:8 r:2', 'A4{vib}:2. r:4', '.'],
      snaps: { snap: '. x . x' },
      bass: ['D2:4. D3^:8 r:4 A2^:4', 'D2:4. D3^:8 r:4 C2:4', 'Bb1:4. Bb2^:8 r:4 F2^:4', 'Bb1:4. Bb2^:8 r:4 F#2:4', 'G2:4 D2 C2 E2', 'F2:4 C2 F2 F#2', 'E2:4 Bb2 A2 C#3', 'A2:4 G2 E2 C#2'],
      toes: ['.', '. . . F4^ A4^ D5^ F5^ .', '.', '. . . . . . . F4^', 'r:4 Bb4+D5^:4 r:4 Bb4+E5^:4', 'r:4 A4+C5^:4 r:4 A4+C5^:4', 'r:4 G4+D5^:4 r:4 G4+C#5^:4', 'A3 C#4 E4 G4 Bb4 C#5 E5!^ .'],
      cool: ['.', '.', '.', '. . . D5 F5 A5 C6 -', '-:2 r:2', '.', '.', 'A4? C#5? E5 G5 Bb5 C#6 E6! -'],
      clar: ['.', '.', '.', '.', '.', '. . . E5 G5 E5 C5 A4', 'G4{vib}:2 r:2', 'A3? C#4? E4 G4 Bb4 C#5 E5! .'],
      comp: ['.', 'r:4. *Dm9^:8 r:2', '.', 'r:4. *Bbmaj9^:8 r:4 *Bbmaj9?^:4', 'r:4. *Gm9^:8 r:4 *C13^:4', 'r:4. *Fmaj9^:8 r:2', 'r:4. *Em7b5^:8 r:4 *A7b13^:4', 'r:4 *A7b9:4. *A7b9!^:8 r:4'],
      shiver: { notes: ['.', '.', '.', '.', 'D5+Bb5:2 E5+Bb5:2', 'E5+A5:1', 'D5+G5:2 C#5+G5:2', 'C#5+G5+Bb5:2. r:4'], vol: [0, 0, 0, 0, 0.25, 0.4, 0.6, 0.9, 1.3] },
      kit: { phat: '. x . x', swish: '. | . | x . x . | x . x . | x . x . | x . x . | x . x . | x . . .', ride: ['.', '.', '.', '.', 'x.xx x.xx', 'x.xx x.xx', 'x.xx x.xx', 'x.xx xxX.'], kick: '. | . | o . . . | o . . . | o . o . | o . o . | o . o . | o o o X', snare: ['.', '.', '.', '....... o', '.', '....o..o', '..o..o..', '..ooxxX.'] },
    } },
  },
  form: 'A',
});
