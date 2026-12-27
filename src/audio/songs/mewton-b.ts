// Dark Side of the Mew: it is night on this side, and there is one light on. Under it sits a theremin.
//
// It plays the tune alone (A): nothing under it but a heartbeat, and nobody else for a quarter of a million miles. Then, on the far side of the
// tune (M), something goes ping. Two bars later something else does. There are four, they come one at a time, and in the scanner hall (S)
// they find out that they are a choir. From then on they are the band: bass, chords and drums of the chorus are machines that go ping, each
// with a handful of notes of its own, never two at the same moment (K, K2). The theremin has company, and one can hear it.
// On the last lap the lights go on and everything weighs what it should: a floor drops under every other bar, and all the dials go round.
import { arrange, only, stretches } from '../arrange.ts';
import day from './mewton.ts';

/** Who may ping when. Read downwards: no step has two crosses. */
const TURNS = ['x...x..x...x..x.', '..x..x...x..x...', '.x.x..x.x.x..x.x'];
/** The three notes that the machines share in every half bar of the chorus. */
const DIALS = ['G5 Bb5 D6', 'G5 C6 Eb6', 'G5 C6 Eb6', 'F5 Bb5 Db6', 'G5 Bb5 D6', 'G5 C6 Eb6', 'Ab5 C6 Eb6/Ab5 D6 G6', 'G5 Bb5 C6/F5 B5 Eb6'];
const machine = (k: number): string => DIALS.map((bar) => { const [a, b = a] = bar.split('/').map((h) => h.split(' ')[k]); return [...TURNS[k]].map((x, i) => (x === 'x' ? `${i < 8 ? a : b}^` : '.')).join(' '); }).join(' | ');
const pong = ['Eb4', 'Ab4', 'F4', 'Gb4', 'Eb4', 'Ab4', 'F4/Bb4', 'Eb4/G4'].map((bar) => { const [a, b = a] = bar.split('/'); return `${a}!^ . . ${a}^ . . ${a}^ . ${b}!^ . . ${b}^ . . ${b}^ .`; }).join(' | ');
const heart = 'C2 F2 C2 F2 Ab1 F2 D2/G1 C2'.split(' ').map((bar) => { const [a, b = a] = bar.split('/'); return `${a}^ . . ${a}?^ . . . . ${b}^ . . ${b}?^ . . . .`; }).join(' | ');
const band = { d1: machine(0), d2: machine(1), d3: machine(2), pong };

export default arrange(day, 'mewton-b', 'Is There Anybody Ping', {
  tempo: 0.87, down: 2, form: 'A M S K H K2', awake: ['hand', 'other', 'm1', 'm2', 'm3', 'm4', 'panic', 'lab'],
  band: { guitar: null, vibes: null, stars: null, sky: null, flute: null, ride: null, bars: { inst: 'ping', vol: 0.7 }, trap: { vol: 0.65 }, lab: { vol: 0.4 }, hand: { vol: 1.35, echo: 0.25 }, bass: { inst: 'subBass', vol: 0.6 } },
  over: {
    tracks: {
      heart: { inst: 'subBass', vol: 0.95, fx: { low: 2 } }, chest: { kit: 'electro', vol: 0.62 }, night: { inst: 'windHowl', vol: 0.45, pan: -0.3 },
      d1: { inst: 'ping', vol: 0.5, pan: -0.6, echo: 0.15 }, d2: { inst: 'ping', vol: 0.5, pan: 0.6, echo: 0.15 }, d3: { inst: 'ping', vol: 0.42, pan: 0.15, echo: 0.15 }, pong: { inst: 'ping', vol: 0.72, pan: -0.1 },
      weight: { inst: 'boom', vol: 0.55, stem: 'final' }, switches: { kit: 'toy', vol: 0.45, stem: 'final', pan: 0.3 },
    },
    sections: {
      A: { heart, chest: { kick: 'X..x....X..x....', hat: '..o...o...o...o.' }, night: 'C4:1 | -:1 | G4:1 | -:1 | C4:1 | -:1 | D4:1 | C4:1', switches: { woodH: 'x... x... x... x..x' } },
      M: { chest: { kick: 'x..o....x..o....' }, switches: { woodH: 'x... x... x... x..x' } },
      S: { chest: { kick: 'x..o....x..o....', hat: '. | . | . | . | ..x...x...x...x. | % | % | %' } },
      K: { ...band, chest: { kick: 'x...x...x...x...' }, weight: 'Eb1:1 | . | F1:1 | . | Eb1:1 | . | F1:1 | .', switches: { woodH: 'x.xx.xx.x.xx.xx.' } },
      H: { chest: { kick: 'x...x...x...x... | x.x.x.x.xxxxxxxx' }, weight: 'G1:1 | .' },
      K2: { ...band, chest: { kick: 'x...x...x...x...' }, weight: 'Eb1:1 | . | F1:1 | . | Eb1:1 | . | F1:1 | .', switches: { woodH: 'x.xx.xx.x.xx.xx.', clap: '....x.......x...' } },
    },
  },
  change: (s) => {
    only(s, 'm1 m2 m3 m4 bass trap bongos', 'I M S K H K2'); only(s, 'ooh', 'K K2');
    const M = stretches(s).filter((x) => x.name === 'M'); // one after the other, two bars apart
    ['m1', 'm2', 'm3', 'm4'].forEach((m, i) => { const t = s.tracks.find((x) => x.name === m)!; t.notes = t.notes.filter((n) => !M.some((x) => n.t >= x.from - 0.02 && n.t < x.bars[2 * i].t - 0.02)); });
  },
});
