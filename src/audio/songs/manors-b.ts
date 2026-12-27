// Good Mourning: the morning after the haunting. The curtains are open, everything stands a whole tone higher, and the organ has gone to bed.
//
// The harpsichord is up already; it never sleeps, it is only closed. It has the house nearly to itself: a double bass, a brush, a flute that
// airs the ballroom, and outside the birds, who have no manners at all and talk into every rest. At the end of each verse, where the front
// falls back into its minor key, the sun comes round the corner for exactly one bar, and that bar is in the major (`sunbeam`).
// In the crypt somebody yawns (D). It is a big yawn, from the bottom of four hundred years, and the band has to stop for it. And then, of course,
// one after the other, everybody else has to yawn as well.
// On the last lap Lord Nosfuratu, who sang so well last night, would like to go to bed now. He gets the beginnings of the lines right.
import { arrange, only, stretches } from '../arrange.ts';
import { rep, type Score } from '../sequencer.ts';
import day from './manors.ts';

/** The sixteenth bar of these sections stands in the major: every A flat gets up. */
function sunbeam(s: Score, sections: string[]): void {
  for (const x of stretches(s)) if (sections.includes(x.name)) for (const t of s.tracks) for (const n of t.notes) if (n.t >= x.bars[15].t - 0.02 && n.t < x.to - 0.02 && n.midi % 12 === 8) n.midi++;
}

// who is up already
const lark = ['.', 'r:4 r:8 C6 F6:8 C6', '.', 'r:4 r:8 C6 E6 G6', '.', 'r:4 r:8 F6 Bb6 F6', '.', 'r:8 G6^ E6^ G6^ C6^:4', '.', 'r:4 r:8 F6 C6 F6', '.', 'r:4 r:8 G6 E6 C6', '.', 'r:2 F6{trill}:4', '.', 'r:8 C6 F6 A6 C7^:4'];
const cuckoo = ['.', '.', '.', '.', '.', '.', '.', 'G5^:4 E5^:4 r:4', '.', '.', '.', '.', '.', '.', '.', 'C6^:4 A5^:4 r:4'];
const larkB = ['r:2.', 'r:8 Eb6 C6 Eb6 Ab6:4', 'r:2.', 'r:8 C6 F6 Ab6 F6:4', 'r:2.', 'r:8 Eb6 Ab6 Eb6 C6:4', 'r:2.', 'r:8 F6 C6 F6 Ab6:4'];
/** He knows how it begins. */
const verse = ['C4:4 C4:8 B3:8 C4:4', 'Ab4:2 F4:4', 'G4:2.{fall}', 'r:2.', 'F3:4 G3:4 Ab3:4', 'Db4{fall}:2.', 'r:2.', 'C3{scoop}:2 r:4', 'C4:4 C4:8 B3:8 C4:4', 'Ab3{fall}:2.', 'r:2.', 'E3{scoop}:2.', 'F3:2.', 'Db4:2_ Bb3:4', 'C4:2_ C3:4', 'F3{vib}:2 r:4'].map((b) => b.replace(':2.{fall}', '{fall}:2.'));
const dance = ['C4:4 Eb4:4 F4:4', 'Eb4{fall}:2.', '.', '.', 'F4:2 Db4:4', 'C4{fall}:2.', '.', '.', 'F3:2.', 'Eb3{fall}:2.', '.', 'Bb3{scoop}:2.', '>C4:2.', '>Bb3{fall}:2.', 'Ab3:2 F3:4', 'E3{fall}:2.'];

export default arrange(day, 'manors-b', 'Early to Dead, Early to Rise', {
  tempo: 0.86, down: -2, awake: 'all', form: 'A B D A2 C E B2',
  band: {
    organ: { inst: 'flute', vol: 0.85 }, chapel: null, pedal: null, storm: null, choir: null, shiver: null, lord: null, wives: null, blade: { inst: 'pizzicato', vol: 0.62 },
    fiddles: { vol: 0.6 }, pit: { vol: 0.5 }, gallop: { vol: 0.4 }, harpsi: { vol: 1.4 }, drum: { vol: 0.42 }, casket: { vol: 0.7 }, toll: { vol: 0.35 }, strings: { vol: 0.3 },
  },
  over: {
    tracks: {
      lark: { inst: 'tinWhistle', vol: 0.5, stem: 'lead', pan: 0.55, rev: 0.25 }, cuckoo: { inst: 'ocarina', vol: 0.6, stem: 'lead', pan: -0.6, rev: 0.35 },
      sun: { inst: 'harp', vol: 0.75, stem: 'music', pan: 0.2 },
      yawn: { inst: 'baritone', vol: 1.5, stem: 'lead' }, yawn2: { inst: 'meowChoir', vol: 0.6, stem: 'lead', pan: -0.4 }, yawn3: { inst: 'cello', vol: 0.8, stem: 'lead', pan: 0.4 }, yawn4: { inst: 'meow', vol: 0.5, stem: 'lead', pan: 0.6 },
      milord: { inst: 'baritone', vol: 2, stem: 'final', echo: 0.12 }, slippers: { kit: 'toy', vol: 0.65, stem: 'final', pan: -0.2 },
    },
    sections: {
      I: { lark: ['.', '.', '.', '.', '.', 'r:8 C6 E6 G6 E6:4', '.', 'r:8 G6 C6 E6 G6:4'], cuckoo: ['.', '.', '.', '.', 'G5^:4 E5^:4 r:4', '.', '.', '.'] },
      A: { lark, cuckoo, sun: [rep(15, '.'), 'F3:8 A3 C4 F4 A4 C5'], milord: verse, slippers: { shaker: '. x o' } },
      A2: { lark, cuckoo, sun: [rep(15, '.'), 'F3:8 A3 C4 F4 A4 C5'], milord: verse, slippers: { shaker: '. x o' } },
      E: { lark, cuckoo, sun: [rep(15, '.'), 'F3:8 A3 C4 F4 A4 C5'], milord: verse, slippers: { shaker: '. x o', snare: '. x x' } },
      B: { lark: [...larkB, rep(8, '.')], milord: dance, slippers: { shaker: '. x o' } },
      B2: { lark: [...larkB, rep(7, '.'), 'r:8 C6 E6 G6 Bb6:4'], milord: dance, slippers: { shaker: '. x o', snare: '. x x' } },
      C: { lark: ['r:2 r:8 C6 F6 C6', '.', 'r:2 r:8 Db6 F6 Db6', '.', '.', 'r:2 r:8 Db6 Gb6 Db6', '.', '.'], milord: 'F2{vib}:2 r:2 | Ab2{vib}:2 r:2 | Bb2{vib}:2 r:2 | Ab2{vib}:2 r:2 | Ab2{vib}:2 r:2 | Gb2{vib}:2 r:2 | G2{vib}:2 r:2 | C3{scoop,fall}:2 r:2', slippers: { shaker: '..x ..x ..x ..x' } }, // asleep on his feet, and it is audible
      D: {
        lark: ['.', '.', '.', 'r:4 r:8 G6 E6 C6', '.', '.', '.', 'r:4 r:8 C6 E6 G6', rep(8, '.')],
        yawn: [rep(12, '.'), 'C3{scoop}:2.', '>F3:2.', '>C4:2.', '>G3:4 >C3{fall}:2'], yawn2: [rep(14, '.'), 'r:4 E4{scoop}:2', '-:4 >C4{fall}:2'], yawn3: [rep(14, '.'), 'r:2 Bb3{scoop}:4', '>G3{fall}:2.'], yawn4: [rep(15, '.'), 'r:4 >C5{fall}:2'],
        milord: [rep(8, '.'), 'Ab3:2.', 'A3:2.', 'Bb3:2.', 'B3{fall}:2.', rep(4, '.')], slippers: { shaker: '. x o' },
      },
    },
  },
  change: (s) => {
    only(s, 'gallop', 'C'); { const f = s.tracks.find((t) => t.name === 'fiddles')!; f.notes = f.notes.filter((n) => n.midi <= 94); } // no violin goes higher before breakfast
    sunbeam(s, ['A', 'A2', 'E']);
    const D = stretches(s).find((x) => x.name === 'D')!, hush = D.bars[14].t; // nobody plays while he yawns, except whoever counts
    for (const t of s.tracks) if (!/^(yawn\d?|bass|slippers|kit)$/.test(t.name)) { const gone = (x: { t: number }): boolean => x.t >= hush - 0.02 && x.t < D.to - 0.02; t.notes = t.notes.filter((n) => !gone(n)); t.hits = t.hits.filter((h) => !gone(h)); }
  },
});
