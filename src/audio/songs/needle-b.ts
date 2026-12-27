// The B-Side: the same record, turned the other way. This is not a trick with the notes: the finished music runs backwards, cymbals, room, vinyl,
// everything. The loop therefore begins where the front's ends, with the needle in the air, and the first thing one hears is nothing.
//
// People have always said that there are messages on records if one plays them backwards. There is one on this. It goes forwards, it is quite
// clear, and it is about dinner. The band makes room for it twice: in the hole at the very beginning, and after the quiet place, where
// everything draws breath, stops for three beats, and somebody has to say it. Funk, cats, chip and house leave the same two holes, so no
// launch pad can hide it.
// In the quiet place the Zoomies motif is written down from its last note to its first; that is how it comes out the right way round.
// They stand quite close to the microphone, without any room around them: with it, a speech recogniser heard "see the sue".
// On the last lap, at 45, they say it twice as often. It was not a request.
import { arrange, stretches } from '../arrange.ts';
import { english } from '../english.ts';
import day from './needle.ts';

/**
 * Neither word is in her dictionary (english.ts), so she says it with two that are: "feet a", where the t is as soft as a d, and the s that ends it is the
 * first tenth of a second of a "so", sung by somebody else (`hiss`). A falling third, the interval of everybody who has ever called for anybody.
 */
const words = (times: number): string => english(new Array(times).fill('feet a').join(' ')), first = 'r:8 Eb4!:4 C4!:8. r:16 r:4.', then = 'r:4 r:8 Eb4!:4. C4!:8. r:16', s1 = 'r:2 r:16 r:32 C4@10:32 r:4.', s2 = 'r:2. r:8 r:16 r:32 C4@10:32', rests = (n: number): string[] => new Array(n).fill('.');
const holes = { notes: [first, ...rests(6), then], words: words(2) }, insist = (bars: number, oct = 0) => ({ notes: [...rests(bars - 1), then], words: words(1), oct });

export default arrange(day, 'needle-b', 'There Is No Hidden Message (Feed Us)', {
  tempo: 0.87, down: 2, awake: 'all', backwards: true,
  over: {
    tracks: {
      spokescat: { inst: 'catsune', vol: 1.5, stem: 'lead', forwards: true, rev: 0, human: 0.4 }, hiss: { inst: 'catsune', vol: 1.5, stem: 'lead', forwards: true, rev: 0, human: 0, gate: 0.3 },
      left: { inst: 'catsune', vol: 0.4, stem: 'lead', forwards: true, pan: -0.6, human: 0.6, rev: 0 }, right: { inst: 'catsune', vol: 0.4, stem: 'lead', forwards: true, pan: 0.6, human: 0.6, rev: 0 },
      motif: { inst: 'softLead', vol: 0.62, stem: 'lead', echo: 0.2 },
      hungry: { inst: 'catsune', vol: 1.1, stem: 'final', forwards: true, rev: 0 }, hungrier: { inst: 'catsune', vol: 0.8, stem: 'final', forwards: true, pan: 0.4, human: 0.6, rev: 0 }, hiss2: { inst: 'catsune', vol: 1.3, stem: 'final', forwards: true, rev: 0, human: 0, gate: 0.3 },
    },
    // what goes forwards counts its bars from the front: section A is the first eight bars one hears. What goes backwards does not
    sections: {
      A: { spokescat: holes, left: holes, right: holes, hiss: { notes: [s1, ...rests(6), s2], words: english('so so') } },
      B: { hungry: insist(8), hungrier: insist(8, 1), hiss2: { notes: [...rests(7), s2], words: english('so') } },
      C: { motif: ['r:2. C5:4', 'Eb5:2 F5:4 G5:4', 'Ab5:2 Eb5:4 C5:4', 'F5:2 Eb5:4 C5:4'] },
      D: { hungry: insist(4), hungrier: insist(4, 1), hiss2: { notes: [...rests(3), s2], words: english('so') } },
    },
  },
  change: (s) => {
    const beat = 60 / s.bpm, part = (n: string) => stretches(s).find((x) => x.name === n)!, C = part('C').from, D = part('D').to;
    for (const t of s.tracks) {
      if (t.spec.forwards) continue;
      const hole = (x: { t: number }): boolean => (x.t > C - 0.03 && x.t < C + 3 * beat - 0.03) || (t.stem !== 'drums' && x.t > D - 2 * beat - 0.03 && x.t < D - 0.03);
      t.notes = t.notes.filter((n) => !hole(n)); t.hits = t.hits.filter((h) => !hole(h));
      // a bang and a scratch are left in there, and backwards their tails swell up right through "us": he only taps, and the paw stays off the record
      const bang = (x: { t: number }): boolean => Math.abs(x.t - (D - 2 * beat)) < 0.03;
      if (t.name === 'paw') t.notes = t.notes.filter((n) => !bang(n));
      for (const h of t.hits) if (h.t > D - 2.6 * beat && h.t < D) h.vel *= h.t > D - 2.4 * beat ? 0.35 : 0.6;
    }
  },
});
