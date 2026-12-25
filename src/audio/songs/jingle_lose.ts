// Fourth or worse. The trombone starts the motif full of confidence, reaches for the high note, misses the shelf, slides all the way down
// and stays there. Then the smallest possible chord in major: that was on purpose.
import { song } from '../sequencer.ts';

export default song({
  id: 'jingle_lose', title: 'I Meant to Do That',
  bpm: 160, swing: 0.6, key: 'F minor', space: 'club', loop: false,
  tracks: {
    kit: { kit: 'brush', vol: 0.8 }, bass: { inst: 'uprightBass', vol: 0.8 }, piano: { inst: 'tackPiano', vol: 0.45, pan: -0.3, range: 'C3 C5' },
    slide: { inst: 'trombone', vol: 1.05, stem: 'lead' }, friend: { inst: 'mutedTrumpet', vol: 0.5, stem: 'lead', pan: 0.3 },
    toes: { inst: 'pizzicato', vol: 0.8, stem: 'lead', pan: 0.1 }, bell: { inst: 'glockenspiel', vol: 0.4, stem: 'lead', pan: 0.25 },
  },
  sections: {
    J: { bars: 3, play: {
      slide: 'C4:8 Eb4 F4!:4 C4:8 Eb4 G4!{scoop}:4 | >Gb4{shake}:4 >F4{shake}:4 >E4{shake}:4 >Eb4{shake}:4 | >C4{shake,fall}:2 r:2',
      friend: { notes: '. | Eb5{fall}:4 D5{fall}:4 Db5{fall}:4 C5{fall}:4 | Bb4{fall}:2 r:2', vel: 76 },
      piano: '*Fm^:4 r:4 *Fm^:4 *C7^:4 | *Cdim7:4 *Bdim7:4 *Bbdim7:4 *Adim7:4 | *C7:4 r:2.',
      bass: 'F2^:4 C2^:4 F2^:4 E2^:4 | Eb2:4 D2:4 Db2:4 C2:4 | C2:4 r:4 F2^:4 r:4',
      kit: { ride: 'x...x.x.x...x.x. | . | .', snare: '. | . | . . . .', crash: '. | . | .', kick: 'x...x...x...x... | . | x...............', tomL: '. | . | x...............' },
      toes: '. | . | r:2 F4+A4:8 r:8 F5+A5^:4', bell: '. | . | r:2. F6^:4',
    } },
  },
  form: 'J',
});
