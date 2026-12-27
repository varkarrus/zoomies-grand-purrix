// 2:59 AM: "Awake You Are Why". The clock runs backwards tonight, and so does everything that follows from it.
//
// Idea: the echo comes first. Before the music box plays a note, one can hear the note's echo, and before that the echo's echo, softer
// still; by the time the note itself arrives, it is old news. It is one minute earlier than in front, so it is one semitone lower. The bell
// breathes in before it strikes, the synthesizers swell up and stop dead, and the clock says tock, tick.
//   Z2   The cat gets the zoomies. First the crash into the pans, then the run that led to it, from its last step to its first.
//   C    The quiet place is turned round as well: the riff from its end to its beginning. It starts with the bell, the sound in the
//        hallway and the held breath, and then everything has always been quite all right.
// On the last lap the second hand is stuck at 59 (tk, tk, tk), and one note is held for as long as the lap lasts, because the minute does
// not want to be over. It only breathes in where nobody notices.
import { arrange, copy, stretches } from '../arrange.ts';
import type { Score } from '../sequencer.ts';
import type { InstrumentName } from '../synth.ts';
import day from './threeam.ts';

/** These sections from their last note to their first. Whoever was on the beat still is, only on the other side of the bar. */
function rewind(s: Score, sections: string, except: string): void {
  for (const x of stretches(s).filter((p) => sections.split(' ').includes(p.name))) {
    const long = x.to - x.from, inside = (t: number): boolean => t >= x.from - 0.02 && t < x.to - 0.02;
    for (const t of s.tracks) {
      if (except.split(' ').includes(t.name)) continue;
      t.notes = t.notes.map((n) => { if (!inside(n.t)) return n; const { from: _, ...rest } = n, dur = Math.min(n.dur, x.to - n.t); return { ...rest, slur: false, dur, t: Math.max(x.from, x.from + x.to - n.t - dur) }; }).sort((a, b) => a.t - b.t);
      t.hits = t.hits.map((h) => (inside(h.t) ? { ...h, t: x.from + ((x.to - h.t + 1e-4) % long) } : h)).sort((a, b) => a.t - b.t);
    }
  }
}

/** Two echoes before every note, three sixteenths apart, one on either side: played softly, not just turned down. */
function echo(s: Score, track: string, inst?: InstrumentName): void {
  [[-0.75, 0.4, -0.45], [-1.5, 0.24, 0.5]].forEach(([beats, soft, pan], i) => {
    const as = `${track}${i ? 'Twice' : 'Once'}`; copy(s, track, as, { beats, pan, ...(inst && { inst }) });
    const t = s.tracks.find((x) => x.name === as)!; t.notes = t.notes.map((n) => ({ ...n, vel: n.vel * soft, tech: n.tech.filter((x) => x !== 'fall') }));
  });
}

const stuck = 'x.x.x... ....x...'; // 59, 59, 59 ...

export default arrange(day, 'threeam-b', 'Awake You Are Why', {
  tempo: 0.92, down: 1, awake: ['box', 'sink', 'clock', 'felt', 'bell', 'arp', 'kit', 'zoom', 'bass'],
  band: {
    box: { vol: 1.2, echo: 0 }, felt: { vol: 2, echo: 0 }, lead: { inst: 'squareLead', vol: 1.15, echo: 0 }, bell: { inhale: true, vol: 0.9 }, saws: { inhale: true, vol: 0.24 }, pad: { vol: 0.34 }, arp: { inst: 'kalimba', vol: 0.5 },
    ghost: { inst: 'etherphone', vol: 0.5 }, chase: { inst: 'toyPiano', vol: 0.9 },
  },
  form: 'A A2 Z2 B C Z A3',
  over: {
    tracks: { hand: { kit: 'toy', vol: 0.7, stem: 'final', pan: 0.25, human: 0 }, held: { inst: 'violin', vol: 1.2, stem: 'final', rev: 0.5 }, held2: { inst: 'violin', vol: 1.2, stem: 'final', rev: 0.5 }, tick: { kit: 'toy', vol: 0.55, stem: 'music', pan: -0.3, human: 0 }, heart: { kit: 'electro', vol: 0.55 }, sleep: { inst: 'glassPad', vol: 0.5, pan: 0.3 } },
    sections: Object.fromEntries(['A', 'A2', 'Z2', 'B', 'C', 'Z', 'A3'].map((n) => [n, { hand: { claves: stuck, woodH: stuck }, held: 'C6:1', held2: 'C6:1', ...(n[0] !== 'Z' && { tick: { hat: 'x.o.x.o.x.o.x.o.' } }), ...(n === 'C' && { heart: { kick: 'x..o....x..o....' }, sleep: 'G4+Bb4:1 | G4+Eb5:1 | Ab4+C5:1 | A4+C5:1 | C5+Eb5:1 | Eb4+Bb4:1 | G4+E5:1 | A4+Eb5:1' }) }])),
  },
  change: (s) => {
    rewind(s, 'Z2 C', 'air held held2 hand');
    s.tracks = s.tracks.filter((t) => t.name !== 'air');
    for (const t of s.tracks) if (t.name === 'clock') t.hits = t.hits.map((h) => ({ ...h, piece: h.piece === 'woodH' ? 'woodL' as const : h.piece === 'woodL' ? 'woodH' as const : h.piece }));
    // two violinists take turns, and each lets go only when the other one has it
    const loop = stretches(s).filter((x) => !x.intro);
    ['held', 'held2'].forEach((name, k) => { const t = s.tracks.find((x) => x.name === name)!, one = t.notes[0]; t.notes = loop.filter((_, i) => i % 2 === k).map((x) => ({ ...one, t: x.from, dur: x.to - x.from + 0.5 })); });
    // the echoes, in the order in which they arrive
    echo(s, 'box'); echo(s, 'lead', 'softLead'); echo(s, 'felt');
  },
});
