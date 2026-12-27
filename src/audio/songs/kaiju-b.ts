// Behind the Scenes: the film runs backwards, and so does the breath of the brass.
//
// Every note of the low brass and of the trumpets begins as nothing, grows, and is loudest where it stops. So that the paws still come down
// together with the tune, everybody starts early and arrives on the beat (`breatheIn`). The sections run from the end of the front's reel to
// its beginning: first the model on the table, four inches tall, last the monster that nobody has seen yet. The projector rattles through all of it.
//
// By then the brass has breathed in for a minute and a half without a break. When the clapperboard falls (T) they may, once, let it out.
// On the last lap the crew carries the city off: hammers on the off-beat, and a foreman who whistles the big tune because it is nearly five.
import { arrange } from '../arrange.ts';
import type { Score } from '../sequencer.ts';
import { motif } from '../sequencer.ts';
import day from './kaiju.ts';

/** A note that breathes in is loudest where it ends. So it moves to the space before its beat, from the note before it or from one beat earlier. */
function breatheIn(s: Score, names: string[]): void {
  const beat = 60 / s.bpm, end = s.introSec + s.loopSec;
  for (const t of s.tracks) {
    if (!names.includes(t.name)) continue;
    const starts = [...new Set(t.notes.map((n) => n.t))].sort((a, b) => a - b), before = new Map(starts.map((x, i) => [x, i ? x - starts[i - 1] : beat]));
    t.notes = t.notes.flatMap((n) => {
      const dur = Math.max(0.12, Math.min(beat, before.get(n.t)!)), from = n.t - dur, first = Math.abs(n.t - s.introSec) < 0.02;
      return from < 0 ? [] : [{ ...n, t: first ? end - dur : from, dur, slur: false }];
    }).sort((a, b) => a.t - b.t);
  }
}

/** A trombone turned round is still nearly as loud at its beginning as at its end. This is the lung behind it: from almost nothing to everything, note by note. */
function swell(s: Score, names: string[]): void {
  for (const t of s.tracks) if (names.includes(t.name)) {
    const seen = new Set<number>(), section = t.autos;
    t.autos = [...t.notes.filter((n) => !seen.has(n.t) && seen.add(n.t)).map((n) => ({ t0: n.t, t1: n.t + n.dur, vol: [0.06, 0.16, 0.42, 1].map((v) => v * (section.find((a) => n.t >= a.t0 - 0.02 && n.t < a.t1 - 0.02)?.vol?.[0] ?? 1)) })), ...section];
  }
}

export default arrange(day, 'kaiju-b', 'Take Two, They\'re Small', {
  tempo: 0.88, down: 0, awake: 'all', form: 'T B2 S C B A2 A',
  band: { beast: { inhale: true, vol: 2 }, brave: { inhale: true, vol: 1.9 }, second: { inhale: true, vol: 1 }, alarm: { inhale: true, vol: 0.7 }, hall: { inhale: true, vol: 0.75 }, litter: { vol: 0.42 }, run: { vol: 0.7 }, kit: { vol: 0.5 }, eek: { vol: 0.55 } },
  over: {
    tracks: {
      projector: { kit: 'toy', vol: 0.5, stem: 'music', pan: 0.45, rev: 0.02, human: 0.4 }, reel: { kit: 'brush', vol: 0.5, stem: 'music', pan: 0.5, rev: 0.02 },
      board: { kit: 'taiko', vol: 1.3, stem: 'drums', rev: 0.3 },
      phew: { inst: 'tuba', vol: 1, stem: 'lead' }, phew2: { inst: 'brass', vol: 0.8, stem: 'lead', pan: -0.2 }, air: { inst: 'downer', vol: 0.55 }, lungs: { inst: 'riser', vol: 0.45 },
      hammers: { kit: 'porch', vol: 0.36, stem: 'final', pan: -0.3 }, foreman: { inst: 'whistle', vol: 0.85, stem: 'final', pan: 0.25 },
    },
    sections: (() => {
      const rattle = { woodH: '4.2.3.2.4.2.3.2.', guiro: '....2.......2...' }, turn = { rim: 'o.o.o.o.o.o.o.o.' }, on = { projector: rattle, reel: turn }, work = { cow: '..x. ..x. ..x. ..xo' };
      return {
        T: { ...on, board: { clap: 'X............... | . | . | .' }, phew: 'F2{fall}:1 | . | . | .', phew2: 'F3+Ab3+C4{fall}:1 | . | . | .', air: 'F7:1 | . | . | .', foreman: `. | ${motif('F5', 'minor', 'beat')} | . | .`, hammers: work },
        A: { ...on, lungs: '. | . | . | . | . | . | . | C7:1', hammers: work },
        A2: { ...on, hammers: work }, C: { ...on, hammers: { cow: '..x. .... ..x. ...o' }, foreman: `${motif('Ab4', 'major', 'bar')} | r:1 | r:1 | r:1 | r:1` }, S: { ...on, hammers: { cow: 'x.x. x.x. x.x. x.x. | % | xoxo xoxo xoxo xoxo | xxxx xxxx X... ....' } },
        B: { ...on, hammers: work, foreman: { notes: motif('F4', 'minor', 'bar') + ' | r:1 | r:1 | r:1 | r:1', oct: 1 } }, B2: { ...on, hammers: work, foreman: { notes: motif('F4', 'minor', 'bar') + ' | r:1 | r:1 | r:1 | r:1', oct: 1 } },
      };
    })(),
  },
  change: (s) => {
    { // the hall is out of breath one beat before the next chord: that beat belongs to the brass, who are already on their way there
      const hall = s.tracks.find((t) => t.name === 'hall')!, beat = 60 / s.bpm, starts = [...new Set(hall.notes.map((n) => n.t))].sort((a, b) => a - b);
      for (const n of hall.notes) { const next = starts.find((t) => t > n.t + 0.02) ?? s.introSec + s.loopSec; n.dur = Math.max(beat * 0.9, Math.min(n.dur, next - n.t - beat)); }
    }
    breatheIn(s, ['beast', 'brave', 'second', 'alarm']); swell(s, ['beast', 'brave', 'second', 'alarm', 'hall']);
  },
});
