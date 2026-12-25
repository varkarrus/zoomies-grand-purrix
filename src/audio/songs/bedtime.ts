// The lullaby at the end, for a music box and a heap of cats. The kitchen is in G minor at three in the morning and in G major at breakfast.
// This is G major. It cannot be long now.
//
//   I   Somebody is purring. The box tries two notes.
//   A   The Zoomies motif, which has not sat still since the title screen, lies down, and Yarnbow Road's answer lies down next to it. The bass
//       goes up to bed meanwhile, or rather down: two flights of four stairs, one octave. The last stair of a flight always comes half a bar
//       early, as it does in the dark. In the last bar somebody dreams of breakfast: the riff from the kitchen, on a celesta.
//   B   The title tune in E minor, slink and all: the cat burglar's evening off, in slippers. In the last bar the dreamer runs after its
//       breakfast, at racing speed.
//   T   The box starts again, nods off, and gets as far as the second note. If a key turns in the door instead of the third (beat 42 of the
//       loop), that is where it should. If not, the bass comes up the stairs on tiptoe to fetch the next one.
//
// The rhythm section is asleep. A cat purrs with some 25 pulses a second, louder breathing out than breathing in. At this tempo 21 of them make
// a beat, and that is 24.5 a second, which is a G: the one below the lowest key of a piano. So the purr is the key note, one bar is one breath,
// and the drummer, who plays some sixty cardboard boxes to the bar, is the cat.
//
// Mastering makes this as loud as any race. People are asleep: whoever plays it should turn it down a little (`music.duck`).
import { song } from '../sequencer.ts';

/** One bar of purr, 63 pulses long: a breath from pulse `from` to pulse `to`, `loud` (1..9) in the middle. */
const purr = (from: number, to: number, loud: number): string => {
  const pulse = (k: number): string => { const x = (k + 0.5 - from) / (to - from); return x < 0 || x > 1 ? '.' : String(Math.max(1, Math.round(loud * Math.sin(Math.PI * x) ** 0.45))); };
  return [0, 21, 42].map((beat) => `[${Array.from({ length: 21 }, (_, i) => pulse(beat + i)).join('')}]`).join(' ');
};
/** Four breaths, no two the same: the pulse where each one turns round, and how deep it is. */
const breaths = [[35, 7], [34, 6], [36, 7], [33, 6]];
const out = (bars = 4) => ({ kick: breaths.slice(0, bars).map(([turn, deep]) => purr(1, turn, deep)), snare: breaths.slice(0, bars).map(([turn, deep]) => purr(1, turn, deep - 2)) });
const back = (bars = 4) => ({ kick: breaths.slice(0, bars).map(([turn, deep]) => purr(turn + 2, 62, deep - 3)), snare: breaths.slice(0, bars).map(([turn, deep]) => purr(turn + 2, 62, deep - 2)) });

/** Strings swell and sink once every two bars. The cats do it twice as fast, but they are smaller. */
const breath = (bars: number): number[] => Array.from({ length: bars + 1 }, (_, i) => (i % 2 ? 1 : 0.45));

const question = 'D5:4 E5:8 G5:4. | D5:4 E5:8 B5:4. | A5:4 G5:8 E5:4. | D5:2.';
const answer = 'D5:4 E5:8 G5:4. | D5:4 E5:8 D6:4. | C6:4 B5:8 A5:4. | G5:2.', bothPaws = answer.replace('A5', 'C5+A5').replace('| G5', '| B4+G5');
const nodding = 'D5:4 E5:8 G5:4. | D5:4. r:16 E5:4+16 | . | .';

export default song({
  id: 'bedtime', title: 'Five More Minutes',
  bpm: 70, meter: '3/4', key: 'G major', space: 'hall', reverb: 0.8,
  tracks: {
    // the cat: dry and close, everybody else is a little further away
    exhale: { kit: 'toy', vol: 0.078, rev: 0.02, human: 0.45, fx: { drive: 0.12, lp: 1000 } },
    inhale: { kit: 'toy', vol: 0.084, rev: 0.02, human: 0.5, fx: { drive: 0.12, hp: 130, lp: 2400 } },
    bass: { inst: 'fingerBass', vol: 1, vel: 50, gate: 1, fx: { lp: 500 } },
    felt: { inst: 'feltPiano', vol: 0.75, vel: 50, pan: -0.25 },
    first: { inst: 'strings', vol: 0.3, vel: 42, pan: -0.3 }, second: { inst: 'strings', vol: 0.3, vel: 42, pan: 0.35 }, third: { inst: 'strings', vol: 0.3, vel: 42, pan: 0.1 },
    box: { inst: 'musicBox', vol: 0.95, vel: 70, stem: 'lead', pan: 0.05, rev: 0.4 },
    glow: { inst: 'vibraphone', vol: 0.55, vel: 40, stem: 'lead', pan: 0.05 }, // the box again, for the part of a note that a box does not have
    clarinet: { inst: 'clarinet', vol: 0.85, vel: 38, stem: 'lead', pan: -0.1, rev: 0.3, fx: { lp: 1700 } }, // ask Prokofiev what a cat sounds like
    dream: { inst: 'celesta', vol: 0.45, vel: 42, stem: 'lead', pan: 0.4, rev: 0.5 },
  },
  sections: {
    I: { bars: 2, play: {
      exhale: { ...out(2), vol: [0.2, 1.5, 1.7, 1.7, 1.4] }, inhale: { ...back(2), vol: [0.2, 1.5, 1.7, 1.7, 1.4] },
      first: { notes: 'G4_:2. | A4:2.', vol: [0, 0.1, 0.5, 0.9, 0.45] }, second: { notes: 'D4:2. | -:2.', vol: [0, 0.1, 0.5, 0.9, 0.45] },
      box: '. | D5:4. E5:4.', glow: '. | D5:4. E5:4.',
      bass: '. | D3:2.',
    } },

    A: { bars: 8, play: {
      exhale: out(), inhale: back(),
      box: [question, answer], glow: [question, bothPaws],
      bass: 'G3:2. | F#3:2. | E3:4. D3:4. | D3:2. | C3:2. | B2:2. | A2:4. G2:4. | G2:2.',
      felt: 'r:4. D4+B4:4. | r:4. D4+A4:4. | r:4. D4+B4:4. | r:4. D4+G4:4. | r:4. E4+B4:4. | r:4. D4+G4:4. | r:4. C4+F#4:4. | r:4. B3+D4:4.',
      first: { notes: 'G4_:2. | A4_:2. | G4:2. | -:2. | -:2. | -:2. | -:4. F#4_:4. | G4:2.', vol: breath(8) },
      second: { notes: 'D4:2. | -:2. | -:2. | -:2. | E4_:2. | D4_:2. | E4_:4. D4:4. | -:2.', vol: breath(8) },
      third: { notes: 'B3:2. | . | . | A3_:2. | B3:2. | -:2. | C4_:2. | B3:2.', vol: [0.45, 0.3, 0, 0.3, 0.8, 1, 0.45, 1, 0.45] },
      dream: { notes: '. | . | . | . | . | . | . | D6:8 E6:16 G6:8 E6:16 D6:8 B5:4', vel: 33 },
    } },

    B: { bars: 4, play: {
      exhale: out(), inhale: back(),
      clarinet: { notes: 'B3_:8 D4_ E4_:4 D#4_:8 D4 | B3_:8 D4_ G4:2 | F#4_:8 E4_ D4:2 | B3:2.', vol: [0.7, 1, 0.8, 0.75, 1.1, 0.85, 0.85, 0.95, 0.75, 0.7, 0.8, 0.5, 0.2] },
      bass: 'E3:2. | C3:2. | A2:2. | D3:2.',
      first: { notes: '. | E5:2. | -:2. | -:2.', vol: [0.45, 0.3, 0.8, 1, 0.45] },
      second: { notes: 'B4:2. | -:2. | C5_:2. | B4:2.', vol: breath(4) },
      third: { notes: 'G4:2. | -:2. | A4_:2. | G4:2.', vol: breath(4) },
      dream: '. | . | . | r:4. D6:32 E6 G6:16 D6:32 E6 B6:16 r:8',
    } },

    T: { bars: 4, play: {
      exhale: { ...out(), vol: [1, 1, 1.4, 1.4, 1] }, inhale: { ...back(), vol: [1, 1, 1.4, 1.4, 1] },
      box: nodding, glow: nodding,
      bass: { notes: 'C3:2. | B2:2. | r:4. A2:4. | D3^:4 E3^ F#3^', vol: [1, 1, 0.7, 0.6, 0.8] },
      felt: 'r:4. E4+B4:4. | r:4. D4+G4:4. | . | .',
      first: { notes: 'G4_:2. | -:2. | -:2. | A4:2.', vol: breath(4) },
      second: { notes: 'E4_:2. | D4_:2. | E4:2. | -:2.', vol: breath(4) },
      third: { notes: 'B3:2. | -:2. | C4:2. | -:2.', vol: breath(4) },
    } },
  },
  intro: 'I',
  form: 'A B T',
});
