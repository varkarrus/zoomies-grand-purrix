// Second Opinion: night shift. Somebody has wound the music box the wrong way, and now it plays its lullaby from the last note to the first.
//
// Nothing else in the building has noticed: bass, boiler and polka go forwards as they always did, and it fits, because the chords come home by
// the same stairs they went down (a few notes had to be asked to move; they were very nice about it). Behind every note of the box its own echo comes too
// early (`draught`). In D and E the tune is there twice, once forwards and once backwards, and the two meet in the middle and are very polite.
// Down in the cellar somebody large has lost his cone. Two notes, going down. He does not say more.
// Before the last verse the box runs down, and one hears a paw wind it up again. The wrong way.
// On the last lap he has got his cone back, and it turns out that one can sing through it. He sings the lullaby, and he sings it forwards.
import { arrange, copy, only, stretches } from '../arrange.ts';
import { motif, type Score } from '../sequencer.ts';
import day, { lullaby } from './vet.ts';

/** Turns a track round inside every section: what ended last now begins first. */
function wound(s: Score, name: string): void {
  const t = s.tracks.find((x) => x.name === name)!;
  t.notes = stretches(s).flatMap((x) => t.notes.filter((n) => n.t >= x.from - 0.02 && n.t < x.to - 0.02).map((n) => ({ ...n, t: Math.max(x.from, x.from + x.to - n.t - n.dur) }))).sort((a, b) => a.t - b.t);
}

export default arrange(day, 'vet-b', 'Lick Twice Daily', {
  tempo: 0.92, down: 2, form: 'A B D S E', awake: ['box', 'violin', 'clown', 'drill', 'dentist', 'polka', 'run'],
  band: { bones: null, alarm: null, box: { vol: 1.45, echo: 0.12 }, mando: { vol: 0.55 }, clown: { vol: 1.2 }, violin: { vol: 0.6 } },
  over: {
    tracks: {
      box8: { inst: 'musicBox', vol: 1.15, stem: 'lead', rev: 0.35, pan: 0.15, fx: { vibrato: [0.7, 16] } },
      lost: { inst: 'trombone', vol: 0.62, stem: 'music', pan: -0.4, rev: 0.6, fx: { lp: 1500 } }, bump: { kit: 'clinic', vol: 0.7, stem: 'music', pan: -0.4, rev: 0.5 },
      key: { kit: 'toy', vol: 1.1, stem: 'music', pan: 0.15, rev: 0.1 }, torch: { kit: 'brush', vol: 0.55 },
      cone: { inst: 'trumpet', vol: 1.1, stem: 'final', pan: -0.1, fx: { hp: 480, lp: 3000, mid: 5, drive: 0.25 } },
    },
    sections: {
      A: { lost: '. | r:4 D3{scoop}:4 >C#3:2 | . | r:4 B2{scoop}:4 >G#2:2 | . | . | . | r:4 D3{scoop}:4 >B2:2', bump: { snare: '. | . | . | .... .... .... ..x. | . | . | . | .', swish: '. | x... .... .... .... | . | . | . | x... .... .... .... | . | .' }, torch: { hat: 'x.xo x.xo x.xo x.xx', kick: 'o... o... o... o...' }, cone: lullaby },
      B: { torch: { hat: 'x.xo x.xo x.xo x.xx', kick: 'o... o... o... o...' }, cone: `${motif('B3', 'minor', 'bar')} | ${motif('B3', 'minor', 'bar')}` },
      // the polka's tune, for the box: written forwards here, like everything it plays
      D: { box8: ['B4:8 G#5:4. F#5:4 D#5:4', 'C#5:4 D#5:8 C#5:8 F#4:4 r:4', 'A#4:8 F#5:4. E5:4 C#5:4', 'B4:4 C#5:8 B4:8 F#4:4 r:4', 'G#4:8 E5:4. D#5:4 B4:4', 'E5:8 F#5 G#5 A#5 B5:4. G#5:8', 'F#5:4. E5:8 C#5:4 A#4:4', 'B4:4 r:2.'], cone: ['.', 'r:2 F#4^:8 A#4^ C#5^:4', '.', 'r:2 F#4^:8 B4^ D#5^:4', '.', '.', 'r:2 E5:2', 'r:4 F#4:8 G#4 B4:4 r:4'] },
      S: { lost: { notes: '. | . | . | r:2. F#3{scoop,fall}:4', vol: 1.3 }, key: { guiro: '. | . | . | .... .... x.x. x.x.', woodH: '. | . | . | .... .... .x.x .x.x' } },
      E: { lost: '. | r:4 D3{scoop}:4 >C#3:2 | . | r:4 B2{scoop}:4 >G#2:2 | . | . | . | .', torch: { hat: 'x.xo x.xo x.xo x.xx', kick: 'o... o... o... o...' }, cone: lullaby },
    },
  },
  change: (s) => {
    wound(s, 'box'); wound(s, 'box8');
    for (const x of stretches(s)) if (x.name === 'B') for (const k of [2, 6]) for (const n of s.tracks.find((t) => t.name === 'box')!.notes) if (n.midi === 86 && n.t > x.bars[k].t - 0.02 && n.t < (x.bars[k + 1]?.t ?? x.to) - 0.02) n.midi = 85; // these two would have stood on the mandolin's paws
    for (const x of stretches(s)) if (x.name === 'A' || x.name === 'E') { const bar = x.bars[3].t; for (const n of s.tracks.find((t) => t.name === 'box')!.notes) if (n.midi === 67 && n.t > bar - 0.02 && n.t < x.bars[4].t - 0.02) n.midi = 68; } // the one that was asked
    copy(s, 'box', 'draught', { beats: -0.5, vol: 0.4, pan: -0.45, inhale: true, echo: 0 }); only(s, 'draught', 'A B E');
  },
});
