// Planet Mewton: space-age lounge in E flat, for theremin, vibraphone and a choir of machines that go ping.
//
// What goes up must come down, so the tune leaps an octave and falls back slowly, twice (A). The machines, meanwhile, go ping: four of
// them, in turn, always the same four. The chorus (K) is the Zoomies motif in plain sight, one step a bar, over chords from the brochure.
// Then the road goes down the middle of the planet, and on the far side down is up: the same tune, note for note, is upside down (M), so it
// leaps down and floats away, and lands on a ninth that is not a landing at all. In the scanner hall (S) the machines have a turn on their
// own and sing the motif as a hymn; one of the four turns out not to be a machine. In the last chorus (K2) the motif is sung upwards by one
// theremin and downwards by another, which is what physics had in mind.
import { motif, song } from '../sequencer.ts';

const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
/** Vibraphone or guitar, bossa style, over two bars at a time: one or two chords a bar. */
const comp = (bars: string): string => bars.split('|').map((bar, i) => {
  const [a, b = a] = bar.trim().split(/\s+/);
  return i % 2 ? `r:8 *${a}@90^:8 r:4 *${b}@80^:8 r:8 *${b}@92:4` : `*${a}@84:4 r:8 *${a}@94^:8 r:4 *${b}@84^:8 r:8`;
}).join(' | ');
const long = (bars: string): string => bars.split('|').map((bar) => { const [a, b] = bar.trim().split(/\s+/); return b ? `*${a}:2 *${b}:2` : `*${a}:1`; }).join(' | ');

const orbit = 'Cm9 | F13 | Cm9 | F13 | Abmaj7 | Fm9 | Dm7b5 G7#5 | Cm69', brochure = 'Ebmaj9 | Abmaj9 | Fm9 | Gbmaj9 | Ebmaj9 | Abmaj9 | Fm9 Bb13 | Eb69 G7#5';
const up = ['G4:4 >G5{vib}:2.', 'F5:4 >Eb5:8 >D5:4. >C5:4', 'Bb4:4 >Bb5{vib}:2.', 'A5:4 >G5:8 >F5:4. >D5:4', 'Eb5:4. F5:8 >G5:4 >C5:4', 'F5:4 >Ab5:4. >G5:8 >F5:4', 'D5:4. >Eb5:8 >F5:4 >B4:4', 'C5{vib}:2. r:4'];
/** The same, mirrored between the two Gs: every step up is a step down. */
const down = ['G5:4 >G4{vib}:2.', 'A4:4 >Bb4:8 >C5:4. >D5:4', 'Eb5:4 >Eb4{vib}:2.', 'F4:4 >G4:8 >A4:4. >C5:4', 'Bb4:4. Ab4:8 >G4:4 >D5:4', 'Ab4:4 >F4:4. >G4:8 >Ab4:4', 'C5:4. >Bb4:8 >Ab4:4 >Eb5:4', 'D5{vib}:1'];
const hymn = ['Bb4:4 >C5:4 >Eb5{vib}:2', 'Bb4:4 >C5:4 >G5{vib}:2', 'F5:4 >Eb5:4 >C5{vib}:2', 'Bb4{vib}:1', 'Bb4:4 >C5:4 >Eb5:2', 'Eb5:4 >F5:4 >Bb5{vib}:2', 'Ab5:4 >G5:8 >F5:4. >D5:4', 'Eb5{vib}:2. r:4'];
const under = ['G4:4 >F4:4 >D4:2', 'G4:4 >Eb4:4 >C4:2', 'Ab3:4 >C4:4 >Eb4:2', 'F4{vib}:1', 'G4:4 >F4:4 >D4:2', 'C4:4 >Bb3:4 >G3:2', 'C4:4 >Eb4:8 >G4:4. >Ab4:4', 'G4{vib}:2. r:4'];
// four machines, one note each per bar
const one = 'G5 . . . . . G5 .', two = '. . . D6 . . . .', three = '. . . . C6 . . .', four = '. Bb5 . . . . . Bb5';
const lounge = { kick: 'x..x..x...xx..x.', rim: 'x..x..x...x..x..', shaker: 'xoXoxoXoxoXoxoXo' };
const orbitBass = 'C2:4. G2:8 -:8 Bb2 C3:4 | F2:4. C3:8 -:8 Eb3 D3:4 | C3:4. G2:8 -:8 Eb2 G2:4 | F2:4. C3:8 -:8 A2 F2:4 | Ab2:4. Eb3:8 -:8 C3 Ab2:4 | F2:4. C3:8 -:8 Ab2 F2:4 | D3:4. Ab2:8 G2:4 B2:4 | C3:4. G2:8 -:8 Eb2 D2:4';
const brochureBass = 'Eb2:4. Bb2:8 -:8 D3 Bb2:4 | Ab2:4. Eb3:8 -:8 C3 Ab2:4 | F2:4. C3:8 -:8 Eb3 C3:4 | Gb2:4. Db3:8 -:8 Bb2 F2:4 | Eb2:4. Bb2:8 -:8 G2 Bb2:4 | Ab2:4. Eb3:8 -:8 G2 Ab2:4 | F2:4. C3:8 Bb2:4 D3:4 | Eb3:4. Bb2:8 G2:4 B2:4';

export default song({
  id: 'mewton', title: 'What Goes Up Must Go Ping',
  bpm: 108, swing: 0.57, swingOn: 16, key: 'Eb major', space: 'cosmos', reverb: 0.6, echo: { beats: 0.75, feedback: 0.42, tone: 3400 },
  tracks: {
    trap: { kit: 'funk', vol: 0.75 },
    bongos: { kit: 'hands', vol: 0.8 },
    ride: { kit: 'brush', vol: 1.3, fx: { hp: 1500 } },
    bass: { inst: 'fingerBass', vol: 0.95 },
    vibes: { inst: 'vibraphone', vol: 0.5, pan: 0.35, range: 'G3 G4', voicing: 'rootless' },
    guitar: { inst: 'jazzGuitar', vol: 0.45, pan: -0.38, range: 'G3 G4', voicing: 'rootless' },
    // the machines. They stand in a row and never move
    m1: { inst: 'ping', vol: 0.85, pan: -0.75, echo: 0.3 },
    m2: { inst: 'ping', vol: 0.8, pan: 0.75, echo: 0.3 },
    m3: { inst: 'ping', vol: 0.8, pan: -0.3, echo: 0.3 },
    m4: { inst: 'ping', vol: 0.8, pan: 0.3, echo: 0.3 },
    cat: { inst: 'meow', vol: 0.75, pan: 0.3, echo: 0.35 },
    ooh: { inst: 'choirOoh', vol: 0.4, range: 'G3 G4', voicing: 'rootless' },
    sky: { inst: 'strings', vol: 0.42, pan: 0.15, range: 'A4 B5', voicing: 'rootless' },
    stars: { inst: 'harp', vol: 0.5, pan: -0.3, echo: 0.2 },
    void: { inst: 'airPad', vol: 0.4, range: 'G3 G4', voicing: 'rootless' },
    drop: { inst: 'boom', vol: 0.7 },
    vent: { inst: 'downer', vol: 0.4 },
    lift: { inst: 'riser', vol: 0.4 },
    // tunes
    hand: { inst: 'etherphone', vol: 1.35, stem: 'lead', echo: 0.12 },
    other: { inst: 'etherphone', vol: 0.75, stem: 'lead', pan: 0.35, echo: 0.12 },
    bars: { inst: 'vibraphone', vol: 0.75, stem: 'lead', pan: -0.15 },
    flute: { inst: 'flute', vol: 0.7, stem: 'lead', pan: 0.28 },
    // last lap: half the gravity, twice the pings
    panic: { inst: 'ping', vol: 0.5, stem: 'final', pan: 0.2, range: 'G5 G6', voicing: 'rootless', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    lab: { kit: 'electro', vol: 0.7, stem: 'final' },
  },
  sections: {
    // The machines are switched on, one after the other. Something is brought in.
    I: { bars: 4, play: {
      m1: one, m2: ['.', two, two, two], m3: ['.', '.', three, three], m4: ['.', '.', '.', four],
      void: { notes: '*Cm9:1 | *F13:1 | *Cm9:1 | *G7#5:1', vol: [0.3, 1] },
      hand: ['.', '.', 'r:2 G3:2', '>G4:4 >G5:4 >G4:4 >G3:4'],
      bass: 'C2:1 | F2:1 | C2:4. G2:8 -:8 Bb2 C3:4 | G2:4. D3:8 G2:4 B2:4',
      bongos: { shaker: '. | xoXoxoXoxoXoxoXo | % | %', congaH: at(4, { 4: '........x.xxx.xx' }), congaL: at(4, { 4: '......x..x......' }) },
      trap: { kick: '. | . | x..x..x...xx..x. | x..x..x.........', rim: '. | . | x..x..x...x..x.. | x..x..x.........' },
    } },

    // Up. And, slowly, down.
    A: { bars: 8, play: {
      hand: up, m1: [one, one, one, one, 'G5 . . . . . G5 .', 'G5 . . . . . Ab5 .', 'F5 . . . . . F5 .', one], m2: two, m3: [three, three, three, three, three, three, '. . . . B5 . . .', three], m4: [four, '. A5 . . . . . A5', four, '. A5 . . . . . A5', '. Eb6 . . . . . Eb6', four, '. Ab5 . . . . . B5', four],
      vibes: comp(orbit), guitar: { notes: comp(orbit), vol: 0.8 }, bass: orbitBass,
      trap: { kick: lounge.kick, rim: lounge.rim }, bongos: { shaker: lounge.shaker, congaH: '..........x.x...', congaL: '...........x..xx | ..............x.', tri: 'x...............' },
      ooh: { notes: `. | . | . | . | ${long('Abmaj7 | Fm9 | Dm7b5 G7#5 | Cm69')}`, vol: 0.9 },
      panic: long(orbit), lab: { hat: 'x.xxx.xxx.xxx.xx', clap: '....x.......x...', tomH: at(8, { 4: '..........x.x...', 8: '........x.x.....' }), tomL: at(8, { 4: '..............x.', 8: '............x.x.' }) },
    } },

    // The brochure: come to Mewton, planet of a thousand conveniences.
    K: { bars: 8, play: {
      hand: hymn, bars: { notes: [motif('Eb4', 'major', 'bar'), 'Bb4:4 C5:4 Eb5:2', 'Eb5:4 F5:4 Bb5:2', 'Ab5:4 G5:8 F5:4. D5:4', 'Eb5:2. r:4'], vol: 0.8 },
      flute: ['r:2 r:8 G5 F5 D5', 'r:2 r:8 C6 Bb5 G5', 'r:2 r:8 G5 Ab5 C6', 'Db6:4. Bb5:8 F5:2', 'r:2 r:8 G5 F5 D5', 'r:1', 'r:1', 'r:4 G5:8 Bb5 Eb6:4 r:4'],
      ooh: long(brochure), sky: { notes: long(brochure), vol: [0.7, 1.1] }, guitar: comp(brochure), bass: brochureBass,
      stars: [at(7, { 4: 'r:2. Bb5{gliss}:4' }), 'r:2 B5{gliss}:4 r:4'],
      m1: at(8, { 1: 'G6^ . . . . . . .', 3: 'Ab6^ . . . . . . .', 5: 'G6^ . . . . . . .', 7: 'Ab6^ . . . . . . .' }), m2: at(8, { 2: 'G6^ . . . . . . .', 4: 'F6^ . . . . . . .', 6: 'G6^ . . . . . . .', 8: 'G6^ . . . . . . .' }),
      trap: { kick: 'x..x..x...xx..x.', snare: '....x..o.o..x... | ....x..o.o..x..o | % | ....x..o.o..x.xx', hat: 'x.x.x.x.x.x.x.x.', crash: at(8, { 1: 'x', 5: 'x' }) }, ride: { ride: 'x.x.x.xxx.x.x.xx' },
      bongos: { shaker: lounge.shaker, congaH: '..........x.x...', congaL: '...........x..xx' },
      panic: long(brochure), lab: { cow: '4..4..4...4.4...', clap: '....x.......x...' },
    } },

    // Mind the hole. Straight down, through the middle, and (this is the part they warn you about) straight up.
    H: { bars: 2, play: {
      hand: { notes: 'G5:4 >F5:4 >Eb5:4 >Db5:4 | >B4:4 >A4:4 >G4:4 >G3:4', vol: [1, 0.6] }, other: { notes: 'G3:4 >A3:4 >B3:4 >Db4:4 | >Eb4:4 >F4:4 >G4:4 >G5:4', vol: [0.6, 1.2] }, // whole tones, one falling, one rising; they pass each other in the middle
      drop: 'G1:1 | .', vent: 'G7:1 | .', lift: '. | G7:1', void: 'G3+B3+Eb4:1 | G3+Db4+F4:1',
      bars: 'G5 F5 Eb5 Db5 B4 A4 G4 F4 | G4 A4 B4 Db5 Eb5 F5 G5 A5',
      bongos: { congaH: 'x...x...x...x... | x.x.x.x.x.xxxxxx' },
      lab: { hat: 'x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx' },
    } },

    // The far side. Everything is as it was, except which way it falls.
    M: { bars: 8, play: {
      hand: down, m1: '. G5 . . . . . G5', m2: '. . . . D6 . . .', m3: '. . . C6 . . . .', m4: ['Bb5 . . . . . Bb5 .', 'A5 . . . . . A5 .', 'Bb5 . . . . . Bb5 .', 'A5 . . . . . A5 .', 'Eb6 . . . . . Eb6 .', 'Bb5 . . . . . Bb5 .', 'Ab5 . . . . . B5 .', 'Bb5 . . . . . Bb5 .'],
      void: { notes: long(orbit), vol: 0.8 }, vibes: { notes: long(orbit), vol: 0.9 },
      stars: at(8, { 2: 'r:2 A5:8 C6 D6 G6', 4: 'r:2 A5:8 C6 D6 F6', 6: 'r:2 G5:8 C6 Eb6 Ab6', 8: 'r:2 G5:8 Bb5 D6 G6' }),
      bass: 'C3:2. G2:4 | F2:2. C3:4 | C3:2. G2:4 | F2:2. Eb2:4 | Ab2:2. Eb3:4 | F2:2. C3:4 | D3:2 G2:2 | C3:4. G2:8 -:4 D2:4',
      trap: { kick: 'x.........x.....', rim: '....x.......x...' }, bongos: { shaker: 'xoXoxoXoxoXoxoXo', congaL: '..............x. | ...........x..xx' },
      panic: long(orbit), lab: { hat: 'x.xxx.xxx.xxx.xx', clap: '....x.......x...' },
    } },

    // The scanner hall. Hold still, please. The machines sing in four parts; the fourth one is a cat.
    S: { bars: 8, play: {
      m1: ['Bb5:4 C6 Eb6:2', 'Bb5:4 C6 G6:2', 'F6:4 Eb6 C6:2', 'Bb5:2 r:2', 'Bb5:4 C6 Eb6:2', 'Bb5:4 C6 G6:2', 'F6:4 Eb6 C6:2', 'B5:2 r:2'],
      m2: ['G5:4 G5 Bb5:2', 'G5:4 Ab5 C6:2', 'Ab5:4 G5 Ab5:2', 'F5:2 r:2', 'G5:4 G5 Bb5:2', 'G5:4 Ab5 C6:2', 'Ab5:4 G5 F5:2', 'F5:2 r:2'],
      m3: ['Eb5:4 Eb5 G5:2', 'Eb5:4 Eb5 Eb5:2', 'C5:4 C5 Eb5:2', 'Db5:2 r:2', 'D5:4 Eb5 G5:2', 'Eb5:4 Eb5 Eb5:2', 'C5:4 C5 D5:2', 'D5:2 r:2'],
      m4: ['r:2. Bb4:4', 'r:2. Ab4:4', 'r:2. Ab4:4', 'r:1', 'r:2. Bb4:4', 'r:2. Ab4:4', 'r:2. Ab4:4', 'r:1'],
      cat: at(8, { 4: 'r:2 Bb4:4 r:4', 8: 'r:2 B4:4 r:4' }),
      void: { notes: '*Ebmaj7:1 | *Abmaj7:1 | *Fm9:1 | *Gbmaj7:1 | *Ebmaj7:1 | *Abmaj7:1 | *Fm7:2 *D7b5:2 | *G7:1', vol: [0.5, 1.1] },
      bass: { notes: at(8, { 5: 'Eb2:4. Eb2:8 -:2', 6: 'Ab2:4. Ab2:8 -:2', 7: 'F2:4. F2:8 Ab2:4. Ab2:8', 8: 'G2:4. G2:8 G2:8 G2 A2 B2' }), vol: 0.8 },
      trap: { kick: 'x..x............ | % | % | % | x..x....x..x.... | % | % | x..x....x.x.x.x.', snare: at(8, { 8: '........o.oxxxXX' }) }, // the patient's heart. It is excited
      bongos: { shaker: '. | . | . | . | ..x...x...x...x. | % | xoxoxoxoxoxoxoxo | xoXoxoXoxoXoxoXo' },
      lift: at(8, { 8: 'G7:1' }),
      panic: { notes: long('Ebmaj9 | Abmaj9 | Fm9 | Gbmaj9 | Ebmaj9 | Abmaj9 | Fm9 | G7#5'), vol: 0.7 }, lab: { hat: '. | . | . | . | x...x...x...x... | % | x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx' },
    } },

    // Both theremins: what one hand lifts, the other lets go.
    K2: { bars: 8, like: 'K', play: {
      other: under, flute: null,
      bars: { notes: [motif('Eb5', 'major', 'half'), motif('Eb5', 'major', 'half'), motif('Eb5', 'major', 'half'), 'r:8 Ab5 C6 Eb6 D6 Bb5 Ab5 F5', 'r:8 G5 Bb5 Eb6 r:4 B5:4'] },
      vibes: comp(brochure),
      trap: { kick: 'x..x..x...xx..x.', snare: '....X..o.o..X..o | ....X..o.o..X.xx', hat: 'x.x.x.x.x.x.x.x.', crash: at(8, { 1: 'X', 5: 'x' }), tomH: at(8, { 8: '........xx......' }), tomL: at(8, { 8: '..........xx....' }) },
      bongos: { shaker: lounge.shaker, congaH: '..x...x...x.x.x.', congaL: '...........x..xx', tamb: '....x.......x...' },
      m4: at(8, { 4: 'r:2 Bb5^:8 Bb5^ Bb5^ Bb5^', 8: 'r:2 B5^:8 B5^ B5^ B5^' }),
    } },
  },
  intro: 'I',
  form: 'A K H M S K2',
});
