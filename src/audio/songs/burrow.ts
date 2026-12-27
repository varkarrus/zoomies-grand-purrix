// Backyard Burrow: a jug-band number in D that falls down a hole and keeps playing.
//
// There is one tune, and it is dug, not sung: five six one, and a scrabble of paws in every gap. On the lawn a ukulele plays it (A). The ants
// have it an octave lower and in the minor, on a marimba (B); the moles an octave below that, with hammers on the rails of the ore cart (C);
// and at the bottom there is a tuba, a semitone too dark, standing in lava (D). Then the geyser clears its throat (E) and throws the
// Zoomies motif up the shaft, one floor per bar, so hard that everybody comes out a whole tone higher than they went in. In the last
// chorus the floors join in from the top down (F), until all four octaves are digging at once. The tune opens with the first three notes of
// the motif, and the motif, one step a bar, fits on top of all of it.
import { deg, motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
/** Ukulele: down, chuck-up, down, chuck-up. One or two chords a bar. */
export const strum = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `*${a}@76:4 *${a}@104^:8 *${a}{up}@58^:8 *${b}@76:4 *${b}@104^:8 *${b}{up}@58^:8`; }).join(' | ');
/** The dry half of an oom-pah. */
export const pah = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `. *${a}^ . *${b}^`; }).join(' | ');
export const long = (bars: string): string => bars.split('|').map((bar) => { const [a, b] = bar.trim().split(/\s+/); return b ? `*${a}:2 *${b}:2` : `*${a}:1`; }).join(' | ');

// The tune in scale degrees. The second bar and the fourth are holes, and every floor has its own way of digging in them.
export const dug = ["5:8 6 1':4 3':4 2':8 1'", '6:4 1\':8 5:4. r:4', "5:8 6 1':4 3':4 5':8 3'", "2':2 r:2", "4':4 3':8 2':4. 1':4", "3':4 2':8 1':4. 6:4", "5:8 6 1':4 2':8 1' 6:4", "1':2 r:2"];
export const darker = dug.map((b) => b.replace(/(^|\s)6/g, '$1b7').replace(/(^|\s)3'/g, "$1b3'")), darkest = darker.map((b) => b.replace(/(^|\s)2'/g, "$1b2'"));
export const tune = (tonic: string, how = dug): string[] => how.map((b) => deg(tonic, b));

export const lawn = 'D6 | G D | D Bm7 | A7 | G6 | D Bm7 | Em7 A7 | D6 A7', nest = 'Dm | F Dm | Dm Bb | A7 | Gm6 | Dm F | Bb C | Dm', mine = 'Dm7 | Am7 Dm7 | Dm7 G7 | Am7 | G7 | Dm7 F | F C | Dm7', lava = 'Dm | Cm Dm | Dm Bb | Eb | Gm | Bb F | F7 Cm7 | Dm';
const shout = 'D | G A7 | Bm7 | E7 A7 | D D7 | G6 Gm6 | Em7 A7 | D6 A7';
const chorus = [motif('D4', 'major', 'half'), 'F#5:4 G5:8 A5:4. F#5:4', 'E5:2 r:4 r:8 C#5', motif('D4', 'major', 'half'), 'G5:4 F#5:8 E5:4. C#5:4', 'D5:2 r:2'];
const shoutBass = 'D2 A2 F#2 A2 | G2 D2 A2 E2 | B2 F#2 D2 F#2 | E2 B2 A2 C#3 | D3 A2 D2 F#2 | G2 D2 G2 Bb2 | E2 B2 A2 E2';

export default song({
  id: 'burrow', title: 'Dig It All the Way Down',
  bpm: 148, swing: 0.58, key: 'D major', space: 'room', reverb: 1, echo: { beats: 0.75, feedback: 0.34, tone: 2200 },
  tracks: {
    brushes: { kit: 'brush', vol: 0.95 },
    trap: { kit: 'funk', vol: 0.8 },
    hats: { kit: 'brush', vol: 1.3, fx: { hp: 1500 } },
    feet: { kit: 'toy', vol: 0.65 }, // six of them each
    stomp: { kit: 'taiko', vol: 0.85 },
    paws: { kit: 'hands', vol: 1, stem: 'music', pan: -0.15 }, // the digging answers the tune, so it stays with it
    bass: { inst: 'uprightBass', vol: 0.85 },
    boom: { inst: 'boom', vol: 0.7 },
    // chords
    chuck: { inst: 'ukulele', vol: 0.43, pan: -0.4, range: 'G3 C5' },
    pick: { inst: 'banjo', vol: 0.62, pan: 0.42, range: 'D4 D5', voicing: 'triad', arp: { rate: 8, mode: 'updown', octaves: 1 } },
    toes: { inst: 'pizzicato', vol: 0.5, pan: 0.35, range: 'D3 D4' },
    queue: { inst: 'xylophone', vol: 0.3, pan: -0.35, range: 'A4 A5', voicing: 'triad', arp: { rate: 8, mode: 'updown' } },
    moles: { inst: 'choir', vol: 0.5, pan: -0.2, range: 'D3 D4', voicing: 'triad' },
    chug: { inst: 'mutedGuitar', vol: 0.45, pan: 0.38, range: 'D3 D4', voicing: 'power' },
    glow: { inst: 'celesta', vol: 0.6, pan: 0.3, echo: 0.4 },
    heat: { inst: 'tremoloStrings', vol: 0.5, pan: 0.2, range: 'D4 D5', voicing: 'triad' },
    dread: { inst: 'brass', vol: 0.5, pan: -0.25, range: 'D3 F4', voicing: 'triad' },
    far: { inst: 'airPad', vol: 0.34, range: 'D3 D5' },
    steam: { inst: 'riser', vol: 0.5 },
    // the four floors, and visitors
    uke: { inst: 'ukulele', vol: 1.3, stem: 'lead', pan: -0.08 },
    marimba: { inst: 'marimba', vol: 1.15, stem: 'lead', pan: 0.12 },
    rails: { inst: 'rail', vol: 1.1, stem: 'lead', pan: -0.06 },
    tuba: { inst: 'tuba', vol: 1.5, stem: 'lead' },
    slide: { inst: 'trombone', vol: 0.95, stem: 'lead', pan: 0.12 },
    fiddle: { inst: 'violin', vol: 1.2, stem: 'lead', pan: 0.16 },
    reed: { inst: 'clarinet', vol: 1.05, stem: 'lead', pan: -0.22 },
    harp: { inst: 'harmonica', vol: 1, stem: 'lead', pan: 0.26 },
    canary: { inst: 'meow', vol: 0.55, stem: 'lead', pan: -0.3, echo: 0.45, rev: 0.5 },
    // last lap: the ants are leaving, queen first
    evac: { inst: 'xylophone', vol: 0.48, stem: 'final', pan: 0.35, range: 'D5 D6', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    luggage: { kit: 'toy', vol: 0.9, stem: 'final', pan: -0.25 },
  },
  sections: {
    // The dog has found something.
    I: { bars: 4, play: {
      uke: ['A4:8 B4 D5!^:4 r:2', 'A4:8 B4 F#5!^:4 r:2', 'E5:8 D5 B4:4 E5:8 D5 B4:4', 'A4!^:4 r:2.'],
      chuck: '. | . | *Em7@70:4 *Em7^:8 *Em7{up}^:8 *Em7:4 *Em7^:8 *Em7{up}^:8 | *A7!^:4 r:4 *A7{roll}:2',
      paws: { bongoH: '........x.xxx.xx | ........xxx.xxxx | . | ....x.xxxxxxxxxx', guiro: '. | . . . x | . | . . x x', vol: [0.7, 1] },
      bass: 'D2!^ D2^ . . | D2!^ D2^ . . | E2 B2 E2 G2 | A2^ . E2 C#2',
      brushes: { kick: 'x x . . | x x . . | x . x . | x . x x', swish: '. | . | x . x . | . . x .', snare: '. | . | . x . x | .' },
    } },

    // Ground floor: ukulele, sunshine.
    A: { bars: 8, play: {
      uke: tune('D4'), chuck: strum(lawn),
      paws: { bongoH: at(8, { 2: '..........x.xxxx', 4: '......x.xxx.xxxx', 8: '......x.xx.x....' }), guiro: at(8, { 4: '. . . x' }) },
      bass: 'D2:2 A2:2 | G2:2 D2:2 | D2:2 B2:4 F#2 | A2:2 E2:4 C#2 | G2:2 D2:2 | F#2:2 B2:2 | E2:2 A2:2 | D2 A2 C#3 E2',
      reed: { notes: at(8, { 5: 'B4:1', 6: 'A4:2 F#4:2', 7: 'G4:2 C#4:2', 8: 'F#4:4 r:2.' }), vol: 0.7 },
      brushes: { swish: 'x . x .', snare: '.x.x | .x.x | .x.x | .x.. | .x.x | .x.x | .x.x | .x.x', kick: 'o . o .', hat: '..x...x.' },
      evac: long(lawn), luggage: { shaker: 'XoxoXoxoXoxoXoxo', woodH: 'x..x..x.' },
    } },

    // The whole lawn joins in, with the hook. In the last bar the ground gives way.
    K: { bars: 8, play: {
      fiddle: chorus, uke: { notes: chorus, vol: 0.55 },
      chuck: strum(shout), pick: long(shout),
      reed: { notes: 'F#4:1 | G4:2 E4:2 | D4:2 F#4:2 | G#4:2 G4:2 | F#4:2 F#4:2 | E4:2 D4:2 | G4:2 G4:2 | F#4:4 r:2.', vol: 0.8 },
      bass: `${shoutBass} | D2 A2 >G2 >E2`,
      trap: { kick: 'x...x..x | x...x...', snare: '..x...x. | ..x...x. | ..x...x. | ..x..oxx | ..x...x. | ..x...x. | ..x...x. | ..x.xxXX', crash: at(8, { 1: 'x.......', 5: 'x.......' }), tomH: at(8, { 8: '....x...' }), tomL: at(8, { 8: '......xx' }) },
      paws: { tamb: '..x...x.', bongoH: at(8, { 4: '........xxx.xxxx', 8: '....xxxxxxxx....' }), bongoL: at(8, { 8: '............xxxx' }) },
      hats: { ride: 'x.xxx.xx', phat: '. x . x' },
      evac: long(shout), luggage: { shaker: 'XoxoXoxoXoxoXoxo', cow: '2..2..2.' },
    } },

    // First floor down: ants. They walk in time, all of them.
    B: { bars: 8, play: {
      marimba: tune('D3', darker),
      reed: at(8, { 2: 'r:2 r:8 F4^ A4^ D5^', 4: 'r:4 C#5^:8 E5^ G5^ E5^ C#5^ A4^', 6: 'r:1', 8: 'r:4 A4^:8 F4^ D4^:4 r:4' }),
      queue: { notes: long(nest), vol: [0.7, 1] }, toes: pah(nest), hats: { ride: 'x.xx x.xx', vol: 0.6 },
      bass: 'D2:4 r A2 r | F2 r D2 r | D2 r Bb2 r | A2 r E2 r | G2 r D2 r | D2 r F2 r | Bb2 r C3 r | D2:4 A2:8 F2 D2:2',
      moles: { notes: `. | . | . | . | ${long('Gm6 | Dm F | Bb C')} | *Dm^:4 r:2.`, vol: 0.55, oct: 1 },
      feet: { kick: 'x . x .', snare: 'x.oxx.ox', shaker: 'xoxoxoxoxoxoxoxo', rim: '. | ......xx | . | ....xxxx | . | . | . | ....x.x.' },
      evac: { notes: long(nest), vol: 0.9 }, luggage: { rim: 'x.xxx.xxx.xxx.xx', shaker: 'XoxoXoxoXoxoXoxo', vol: 0.4 },
    } },

    // Second floor down: the moles, hammering their shift song into the rails. They have sent a cat ahead.
    C: { bars: 8, play: {
      rails: tune('D2', darker), chug: { notes: mine.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return [a, a, b, b].map((c) => `*${c}@88^ *${c}@62^`).join(' '); }).join(' | ') },
      harp: at(8, { 2: 'r:2 D5{scoop}:8 F5 D5:4', 4: 'r:4 E5{scoop}:4 D5:8 C5 A4:4', 6: '.', 8: 'r:4 F5{scoop}:8 D5 C5 A4 D5:4' }),
      moles: at(8, { 1: 'D3+A3+D4!^:4 r:2.', 2: '.', 3: 'D3+A3+D4!^:4 r:2.', 4: 'E3+A3+C4!^:4 r:2.', 5: 'G3+B3+D4!^:4 r:2.', 7: 'F3+A3+C4:2 E3+G3+C4:2', 8: 'D3+A3+D4!^:4 r:2.' }),
      canary: at(8, { 4: 'r:2 r:8 E5:4.' }),
      glow: at(8, { 1: 'r:2 A5:8 D6 F6:4', 3: 'r:2. B5:8 F6', 5: 'r:2 B5:8 D6 G6:4', 7: 'r:2 G5:8 C6 E6:4' }),
      bass: 'D2^ . D2 A2 | A2^ . D2 F2 | D2^ . G2 B2 | A2^ . A2 G2 | G2^ . D2 B2 | D2^ . F2 A2 | F2^ . C3 E2 | D2^ . D2 F2',
      stomp: { kick: 'X.x.X...', rim: '..x...x.', clap: '..X...X.', hat: 'xooxxooxxooxxoox', tomL: at(8, { 4: '....x.xx', 8: '....xxXX' }) },
      evac: { notes: long(mine), vol: 0.85 }, luggage: { rim: '..x...x.', cow: '2..2..2.', shaker: 'XoxoXoxoXoxoXoxo' },
    } },

    // The bottom. Mind the floor, there isn't one.
    D: { bars: 8, play: {
      tuba: tune('D1', darkest), slide: { notes: tune('D2', darkest), vol: 0.8 }, boom: at(8, { 1: 'D1:1', 5: 'G1:1' }),
      heat: { notes: long(lava), vol: [0.6, 1.2] },
      dread: at(8, { 2: 'r:2 *Dm!^:4 *Dm^:4', 4: 'r:4 *Eb!^:4 *Eb^:4 *Eb!^:4', 6: '.', 8: 'r:4 *Dm!^:4 *Eb!^:4 *Dm!^:4' }),
      moles: { notes: `. | . | . | . | ${long('Gm | Bb F | F Cm')} | *Dm:2 r:2`, vol: 0.9, oct: 1 },
      paws: { congaL: '...x..x...x..... | .....x....x..x..', congaH: '......x......... | ..x........x....', guiro: '. | . . . x' }, // it bubbles
      stomp: { kick: 'X..x..x. | X..x..x. | X..x..x. | X.x.X.xx', tomM: '....x... | ....x.xx', snare: '. | . | . | . | . | . | ....xxxx | X.......', tomH: at(8, { 8: '..x.x.x.' }) },
      trap: { snare: '....X...', hat: 'x.x.x.x.' },
      evac: { notes: long(lava), vol: 0.75 }, luggage: { rim: 'x.xxX.xxx.xxX.xx', shaker: 'XoxoXoxoXoxoXoxo', vol: 0.4 },
    } },

    // Quiet. Very far up there is a round piece of sky with a ukulele in it. Then something underneath says "hrm".
    E: { bars: 8, play: {
      far: { notes: '*D69:1 | *Bm7:1 | *Gmaj7:1 | *A7sus4:1 | *A7sus4:1 | *A7:1 | *B7sus4:1 | *B7:1', vol: [1, 1, 1.3] },
      uke: { notes: ['A4:8 B4 D5:4 F#5:2', 'r:1', 'A4:8 B4 D5:4 E5:2', 'r:1', '.', '.', '.', motif('E4', 'major', 'beat')], vol: [0.45, 0.5, 0.6, 1.15] },
      glow: ['.', 'r:4 A5:8 D6 F#6:2', '.', 'r:4 A5:8 D6 G6:2', '.', '.', '.', '.'],
      tuba: ['D2:2 r:2', 'B1:2 r:2', 'G1:2 r:2', 'A1:2 r:2', motif('D1', 'major', 'beat'), 'A1:2 A1:2', 'B1:2 B1:2', 'B1^:4 B1^:4 B1!^:4 r:4'],
      rails: at(8, { 6: motif('D2', 'major', 'beat') }), marimba: at(8, { 7: motif('E3', 'major', 'beat') }), fiddle: at(8, { 8: motif('E4', 'major', 'beat') }),
      boom: at(8, { 1: 'D1:1', 5: 'A1:1' }), steam: at(8, { 7: 'F#7:1', 8: 'B7:2. r:4' }),
      paws: { congaL: '...x..x......... | ..........x..x.. | .....x.......... | ..x.......x..x.. | x...x...x...x... | x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx | xxxxxxxxxxxx....', congaH: '......x......... | . | .......x.....x.. | .....x.......... | . | . | . | .' },
      trap: { kick: '. | . | . | . | x x x x | x x x x | xxxxxxxx | x x X .', snare: '. | . | . | . | . | oooooooooooooooo | xoxoxoxoxoxoxoxo | xxxxxxxxXXXX....' },
      luggage: { shaker: at(8, { 5: 'x.x.x.x.x.x.x.x.', 6: 'XoxoXoxoXoxoXoxo', 7: 'XoxoXoxoXoxoXoxo', 8: 'XoxoXoxoXoxo....' }) },
    } },

    // Out through the lawn, and higher than the lawn was. Then the floors: garden, ants, moles, tuba, all digging.
    F: { bars: 16, transpose: 2, play: {
      fiddle: [...chorus, motif('D5', 'major', 'bar'), motif('D5', 'major', 'bar')],
      uke: { notes: [...chorus, ...tune('D4')], vol: [0.7, 0.7, 1.1, 1.1] },
      marimba: { notes: [at(8, {}), '.', '.', ...tune('D3').slice(2)] },
      rails: { notes: [at(8, {}), '.', '.', '.', '.', ...tune('D2').slice(4)] },
      tuba: ['D2^ . A1^ . | G1^ . A1^ . | B1^ . F#1^ . | E2^ . A1^ . | D2^ . D2^ . | G1^ . G1^ . | E2^ . A1^ . | D2^ . A1^ .', '. | . | . | . | . | .', ...tune('D1').slice(6)],
      slide: { notes: ['F#3:2 A3:2', 'B3:2 >C#4:2', 'D4:2 B3:2', 'G#3:2 >G3:2', 'A3:2 >C4:2', 'B3:2 >Bb3:2', 'G3:2 >E3:2', 'F#3^:4 r:2.', at(8, { 2: 'r:2. A3:8 >D4', 4: 'r:4 >E4{fall}:4 r:2' })], vol: 0.9 },
      reed: { notes: [at(8, { 4: 'r:2 E4:8 A4 C#5 E5', 8: 'r:4 A4:8 D5 F#5 A5 D5:4' }), at(8, { 2: 'r:2. F#5:8 A5', 4: 'r:2 E5:8 C#5 A4:4' })] },
      chuck: strum(`${shout} | ${lawn.replace('D6 A7', 'D6 G7')}`), pick: long(`${shout} | ${lawn.replace('D6 A7', 'D6 G7')}`),
      bass: `${shoutBass} | D2 A2 F#2 A2 | D2 A2 D3 A2 | G2 B2 D2 F#2 | D2 F#2 B2 F#2 | A2 E2 C#3 A2 | G2 D2 B2 G2 | F#2 A2 B2 F#2 | E2 G2 A2 C#3 | D2 A2 G2 F2`,
      moles: { notes: `${at(8, {})} | ${long('D | G D | D Bm | A | G | D Bm | Em A')} | *D^:4 r:2.`, oct: 1, vol: 1 },
      trap: { kick: 'x..xx..x | x...x.x.', snare: at(16, Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i + 1, { 4: '..x.xoxx', 8: '..x.xxXX', 12: '..x..xxx', 16: '..x.X...' }[i + 1] ?? '..x...x.']))), crash: at(16, { 1: 'X.......', 5: 'x.......', 9: 'X.......', 13: 'x.......' }) },
      stomp: { clap: `${at(12, {})} | ..X...X. | ..X...X. | ..X...X. | .`, kick: `${at(12, {})} | X.x.X... | X.x.X... | X.x.X... | X.......` },
      hats: { ride: 'x.xxx.xx', phat: '. x . x', bell: 'x . . .' },
      paws: { tamb: '..x...x.', bongoH: at(16, { 4: '........xxx.xxxx', 8: '........xxxxxxxx', 10: '..........x.xxxx', 12: '......x.xxx.xxxx', 16: '......x.xx.xx.xx' }) },
      evac: long(`${shout} | ${lawn}`), luggage: { shaker: 'XoxoXoxoXoxoXoxo', cow: '2..2..2.', rim: '..x...x.' },
    } },
  },
  intro: 'I',
  form: 'A K B C D E F',
});
