// First, second or third: the motif on brass, the two chords from next door that every hero comes home through (D flat, E flat, F), and a
// small bell at the end for the washing of the paws.
import { song } from '../sequencer.ts';

export default song({
  id: 'jingle_win', title: 'Of Course I Won',
  bpm: 168, swing: 0.56, key: 'F major', space: 'hall', reverb: 0.8, loop: false,
  tracks: {
    kit: { kit: 'rock', vol: 0.6 }, drum: { kit: 'orchestra', vol: 0.75 },
    bass: { inst: 'fingerBass', vol: 0.75 }, tuba: { inst: 'tuba', vol: 0.6 },
    piano: { inst: 'piano', vol: 0.5, pan: -0.3, range: 'F3 F5' },
    harp: { inst: 'harp', vol: 0.55, pan: 0.3 },
    band: { inst: 'brass', vol: 0.6, pan: 0.15 },
    lead: { inst: 'trumpet', vol: 1.15, stem: 'lead' }, strings: { inst: 'strings', vol: 0.6, stem: 'lead' },
    bell: { inst: 'glockenspiel', vol: 0.5, stem: 'lead', pan: 0.2 },
  },
  sections: {
    J: { bars: 3, play: {
      lead: 'C5:8 D5 F5!:4 C5:8 D5 A5!:4 | Ab5!:4. Ab5:8 Bb5!:4 G5:8 Bb5 | C6!{shake}:2 r:2',
      strings: 'C6:8 D6 F6:4 C6:8 D6 A6:4 | Ab6:4. Ab6:8 Bb6:4 G6:8 Bb6 | C7:2 r:2',
      band: 'A4+C5:8 A4+C5 A4+C5:4 A4+C5:8 A4+C5 C5+F5:4 | F4+Db5:4. F4+Db5:8 G4+Eb5:4 Eb4+Eb5:8 G4+Eb5 | A4+C5+F5{shake}:2 r:2',
      piano: 'r:4 *F:4 r:4 *F:4 | *Db:4. =:8 *Eb:4 =:4 | *F:2 r:2',
      harp: '. | r:2 F3:16 G3 A3 C4 D4 F4 G4 A4 | C5:16 D5 F5 G5 A5 C6 F6:8 r:2',
      bass: 'F2:4 C2 F2 A2 | Db2:4. Db2:8 Eb2:4 Eb2:8 E2 | F2:2 r:2', tuba: 'F2:4 r:4 F2:4 r:4 | Db2:4. Db2:8 Eb2:2 | F1:2 r:2',
      kit: { kick: 'x...x...x...x... | x.....x.x...x... | X...............', snare: '..x.....x.x..... | x.....x.x.xxxxxx | X...............', crash: '. | X | X' },
      drum: { tomL: '. | ........x.x.x.x. | X...............', roll: '. | ........rrrrrrrr | .' },
      bell: '. | . | r:2 r:8 C7^:8 F7^:4',
    } },
  },
  form: 'J',
});
