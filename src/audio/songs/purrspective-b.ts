// Vanishing Point: "Mind the Ceiling". The same print, hung the wrong way round. The museum has not noticed.
//
// Idea: the canon, upside down. Every voice of it turns around F sharp, the second step of E major, so that up is down to the last semitone
// and it still stays in the key, over the harmony of the front, which has not moved. (The five notes of the motif only change places with
// each other, and those five still never argue.) The mirror images of the front come out the right way up. And the drummer has his feet
// where his hands were: what was the bass drum is a snap of the fingers, and what was clapped is the bass drum. The clarinet sings on over
// all this like the violin in front. It has not noticed a thing, either.
//   Z before S   The Penrose stairs first go down, and later, against all experience, up again.
//   B    Perspective: three notes walk away from us. Each time they are an octave higher, twice as fast and half as big, until they are
//        a point. (Ping.) Then the point turns out to be somebody coming.
// On the last lap somebody turns the drawing, and the front's own tune runs along the ceiling of this one: both are right.
import { arrange, copy, stretches, upsideDown } from '../arrange.ts';
import type { Score } from '../sequencer.ts';
import day from './purrspective.ts';

/** Turns these tracks over in these sections, and leaves them alone on the stairs, which change key with every flight. */
function turn(s: Score, sections: string, tracks: string): void {
  const on = stretches(s).filter((x) => sections.split(' ').includes(x.name)), here = (t: number): boolean => on.some((x) => t >= x.from - 0.02 && t < x.to - 0.02);
  for (const name of tracks.split(' ')) { const t = s.tracks.find((x) => x.name === name)!, away = t.notes.filter((n) => !here(n.t)); t.notes = t.notes.filter((n) => here(n.t)); upsideDown(s, name, 'F#'); t.notes = [...t.notes, ...away].sort((a, b) => a.t - b.t); }
}

export default arrange(day, 'purrspective-b', 'Mind the Ceiling', {
  tempo: 0.94, down: 2, awake: 'all',
  band: {
    box: { inst: 'harpsichord', vol: 1.4 }, box2: { inst: 'harpsichord', vol: 1.4 }, box3: { inst: 'harpsichord', vol: 1.4 }, marimba: { inst: 'pizzicato', vol: 0.85 }, celesta: { inst: 'musicBox', vol: 0.5 }, kalimba: { inst: 'marimba', vol: 0.5 },
    violin: { inst: 'clarinet', vol: 1.35 }, ocarina: { inst: 'recorder', vol: 1.1 }, glass: { inst: 'airPad', vol: 0.3 }, flute: { vol: 0.9 },
    beat: { kit: 'brush', vol: 1.1 },
  },
  form: 'A A2 Z M B S D',
  over: {
    tracks: { far: { inst: 'harpsichord', vol: 1.4, stem: 'lead', rev: 0.3 }, dot: { inst: 'ping', vol: 0.6, stem: 'lead', rev: 0.6 }, floor: { kit: 'electro', vol: 0.5 } },
    sections: {
      A: { floor: { hat: '4.4.4.4 | .4.4.4.' } },
      B: {
        far: { notes: ['B2:4 C#3:4 E3:4.', 'B3:8 C#4:8 E4:8 B3:8 C#4:8 E4:4', 'B4:16 C#5 E5 B4 C#5 E5 B4 C#5 E5 B4 C#5 E5 B4 E5', '.', '.', '.', 'B4:16 C#5 E5 B4 C#5 E5 B4 C#5 E5 B4 C#5 E5 B4 E5', 'B3:8 C#4:8 E4:8 B3:8 C#4:8 E4:4'], vol: [1.2, 0.8, 0.5, 0.2, 0.2, 0.2, 0.4, 0.8, 1.2] },
        dot: { notes: ['.', '.', '.', 'B5:32 C#6 E6 B5 C#6 E6 B5 C#6 E6 B5 C#6 E6 r:8 r:4.', 'B6:4 r:4 r:4.', 'B6:4 r:4 r:4.', '.', '.'], vol: 0.8 },
        floor: { kick: 'x...x.. | .x...x.', hat: '4.4.4.4 | .4.4.4.' },
      },
      S: { floor: { kick: 'x.x.x.x | .x.x.x.', vol: [0.5, 1] } }, Z: { floor: { kick: 'x.x.x.x | .x.x.x.', vol: [0.5, 1] } }, D: { floor: { kick: 'x.x.x.x | .x.x.x.' } }, A2: { floor: { kick: 'x.x.x.x | .x.x.x.' } }, M: { floor: { kick: '.x.x.x. | x.x.x.x' } },
    },
  },
  change: (s) => {
    copy(s, 'dash', 'ceiling', { inst: 'glockenspiel', vol: 0.36, pan: -0.35 }); // the front's tune, the right way up
    turn(s, 'I A A2 M D', 'marimba celesta kalimba dash'); turn(s, 'I A A2 D', 'box'); turn(s, 'D', 'violin flute horn');
    for (const t of s.tracks) if (t.name === 'marimba') t.notes = t.notes.map((n) => ({ ...n, midi: n.midi + 12 })); // out of the way of the chords
    const box = s.tracks.find((t) => t.name === 'box')!, B = stretches(s).find((x) => x.name === 'B')!; box.notes = box.notes.filter((n) => n.t < B.from - 0.02 || n.t >= B.to - 0.02);
    const beat = s.tracks.find((t) => t.name === 'beat')!; beat.hits = beat.hits.map((h) => ({ ...h, piece: h.piece === 'kick' ? 'snap' as const : h.piece === 'snap' || h.piece === 'clap' ? 'kick' as const : h.piece }));
  },
});
