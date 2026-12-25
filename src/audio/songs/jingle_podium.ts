// All rise. The whole motif, one step per beat, for brass, choir and a very serious drum roll. As on Yarnbow Road, its last note goes up
// instead of back: here the question has been answered.
import { song } from '../sequencer.ts';

export default song({
  id: 'jingle_podium', title: 'Please Stand for the Cat',
  bpm: 120, key: 'F major', space: 'cathedral', reverb: 0.55, loop: false,
  tracks: {
    drum: { kit: 'orchestra', vol: 0.62 },
    tuba: { inst: 'tuba', vol: 0.75 }, low: { inst: 'strings', vol: 0.45, pan: 0.15 },
    choir: { inst: 'choir', vol: 0.6 }, horns: { inst: 'horn', vol: 0.6, pan: -0.25 },
    harp: { inst: 'harp', vol: 0.6, pan: 0.3 }, bells: { inst: 'tubularBells', vol: 0.5, pan: 0.25 },
    lead: { inst: 'trumpet', vol: 1.15, stem: 'lead' }, second: { inst: 'trumpet', vol: 0.75, stem: 'lead', pan: 0.25 }, high: { inst: 'strings', vol: 0.7, stem: 'lead' },
    purr: { inst: 'glockenspiel', vol: 0.35, stem: 'lead', pan: 0.2 },
  },
  sections: {
    J: { bars: 4, play: {
      lead: 'C5:4 D5 F5!:2 | C5:4 D5 A5!:2 | G5:4 F5:8 G5 A5:4 Bb5 | C6!{vib}:1',
      second: 'A4:4 A4 C5!:2 | A4:4 A4 F5!:2 | D5:4 D5:8 D5 F5:4 E5 | A5!{vib}:1',
      high: { notes: 'r:2 F5:8 G5 A5 C6 | D6:2 F5:8 A5 D6 F6 | G6:2 F6:4 G6 | A6:1', vol: [0.5, 1.1] },
      horns: 'F4+A4:2 F4+A4:2 | F4+A4:2 A4+D5:2 | Bb4+D5:2 C4+A4:4 C4+Bb4:4 | A4+C5+F5:1',
      choir: { notes: 'C4+F4+A4:2 C4+F4+C5:2 | D4+F4+A4:2 D4+A4+D5:2 | D4+G4+Bb4:2 F4+A4+C5:4 E4+G4+C5:4 | F4+A4+C5+F5:1', vol: [0.5, 1.2] },
      low: 'F3+C4:1 | D3+A3:1 | G3+D4:2 C3+C4:2 | F3+C4:1', tuba: 'F2:2 C2:2 | D2:2 A1:2 | G1:2 C2:2 | F1:1',
      harp: '. | r:2. A3:16 C4 D4 F4 | G4:2 r:4 C5:16 D5 E5 G5 | A5:16 C6 F6 A6 F6 C6 A5 F5 C5 A4 F4 C4 F3:4',
      bells: 'F4:1 | D5:1 | . | F4:1', purr: '. | . | . | r:4 F6:8 G6 A6 C7 F7:4',
      drum: { roll: 'r . r . | r . r . | r r r r | .', snare: 'x...o.oox...o.oo | x...o.oox...o.oo | x.x.xxxxx.xxxxxx | X...............', kick: 'X.......x....... | x.......x....... | x.......x...x... | X...............', tomL: '. | ............x.xx | ........x.x.xxxx | X...............', crash: 'x | . | . | X' },
    } },
  },
  form: 'J',
});
