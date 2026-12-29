// Fishbone Harbor: a sea shanty in E minor that washed up next to a surf shop. Two feet on the deck, one foot on the reverb tank.
//
// Verse: the guitar calls, the crew answers and stamps twice (call and response, the way ropes used to get pulled). Chorus: the Zoomies
// motif, one step to a beat, as the big tune for everybody who can whistle. In the calm (C) the verse is sung without the band, and it
// turns out what kind of crew this is. After that the chorus comes back twice as long and climbs one wave higher than it should (D2).
import { motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
/** Concertina on the off-beats, one or two chords a bar. */
export const wheeze = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `r *${a}^ r *${a}^ r *${b}^ r *${b}^`; }).join(' | ');
/** Palm-muted eighths with a push on the two and the four. */
export const chug = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return [a, a, a, a, b, b, b, b].map((c, i) => `*${c}@${[84, 60, 102, 64, 78, 60, 102, 70][i]}^`).join(' '); }).join(' | ');

export const verse = 'Em | D Em | C D | Em | Em | D | G B7 | Em', chorus = 'Em | G | D | Bm7 | C | G | Am7 | B7';
export const call1 = ['E4:4 E4:8 F#4 G4:4 F#4:8 E4', 'D4:4 B3:8 D4 E4!{vib}:2'], call2 = ['E4:4 E4:8 F#4 G4:4 A4:8 G4', 'F#4:4 D4:8 F#4 A4!{vib}:2'];
export const whistle = [motif('E5', 'minor', 'bar'), 'C6:4. D6:8 E6:2', 'D6:4. B5:8 G5:2', 'A5:4 B5:8 C6:4. A5:4', 'B5{vib}:2. r:4'].join(' | ');
const surf = { kick: 'x...xx..', snare: '..xx..x.' };
const wipeout = { tomH: 'xXxx .... .... ....', tomM: '.... xXxx .... ....', tomL: '.... .... xXxx XxXx' };

export default song({
  id: 'harbor', title: 'Cat o\' Nine Twangs',
  bpm: 150, key: 'E minor', space: 'spring', reverb: 0.9, echo: { beats: 0.75, feedback: 0.28, tone: 2600 },
  tracks: {
    kit: { kit: 'rock', vol: 0.9 },
    deck: { kit: 'taiko', vol: 0.8 },
    crewHands: { kit: 'hands', vol: 1, stem: 'music' }, // the answer is half feet and hands, so they belong to the tune
    bass: { inst: 'fingerBass', vol: 0.8 },
    chug: { inst: 'mutedGuitar', vol: 0.62, pan: -0.42, voicing: 'power', range: 'E3 E4' },
    wheeze: { inst: 'accordion', vol: 0.4, pan: 0.42, range: 'B3 B4', voicing: 'triad', fx: { hp: 260 } },
    crew: { inst: 'choir', vol: 0.45, pan: -0.2, range: 'E3 E4', voicing: 'open' },
    cats: { inst: 'meowChoir', vol: 0.9, pan: 0.1 },
    bell: { inst: 'churchBell', vol: 0.45, pan: 0.3 },
    twang: { inst: 'surfGuitar', vol: 1.2, stem: 'lead', pan: -0.12 },
    squeeze: { inst: 'accordion', vol: 0.8, stem: 'lead', pan: 0.2, fx: { hp: 260 } },
    lips: { inst: 'whistle', vol: 1.15, stem: 'lead', pan: 0.04 },
    pipe: { inst: 'tinWhistle', vol: 0.6, stem: 'lead', pan: 0.26 },
    jig: { inst: 'tinWhistle', vol: 1.2, stem: 'final', pan: 0.35 },
    rigging: { kit: 'hands', vol: 0.5, stem: 'final', pan: -0.25, fx: { drive: 0.3 } },
  },
  sections: {
    // Cast off: a wave, a bell, and the guitar on its lowest string.
    I: { bars: 4, play: {
      twang: ['E3!:8 E3 B3 E3 G3 E3 A3 B3', 'G3:8 A3 G3 E3 D3 E3 -:8 r', 'E3!:8 E3 B3 E3 G3 E3 B3 D4', 'E4!:4 >E3{vib}:4. r:8 r:8 B3'],
      bass: 'E2 E2 B2 E2 G2 E2 A2 B2 | G2 A2 G2 E2 D2 E2 - r | E2 E2 B2 E2 G2 E2 B2 D3 | E3 - E2 - E2 r r r',
      chug: chug('Em | Em | Em | Em'), bell: ['E4:2 E4:2', '.', 'E4:2 E4:2', '.'],
      lips: ['.', '.', 'B5:8 D6 E6:4 B5:8 D6 G6:4', 'F#6:8 E6 D6:4 B5:4. r:8'],
      kit: { kick: 'x.x.x.x. | x.x.x.x. | x.x.x.x. | x..x....', snare: '..x...x. | ..x...x. | ..x...x. | ..x.....', crash: 'x....... | . | x....... | .', tomH: '. | . | . | .... xXxx .... ....', tomM: '. | . | . | .... .... xXxx ....', tomL: '. | . | . | .... .... .... XxXx' },
    } },

    // The guitar calls, the squeezebox answers, everybody stamps.
    A: { bars: 8, play: {
      twang: [...call1, '.', 'r:2. r:8 B3', ...call2, '.', 'r:2. r:8 B3'],
      squeeze: ['.', '.', 'E5+G5:4 D5+F#5:8 C5+E5 A4+D5:4 F#4+B4:4', 'G4+B4+E5!^:4 G4+B4+E5!^:4 r:2', '.', '.', 'G5+B5:4 F#5+A5:8 E5+G5 D#5+F#5:4 B4+D#5:4', 'G4+B4+E5!^:4 G4+B4+E5!^:4 r:2'],
      crewHands: { kick: at(8, { 4: 'X.X.....', 8: 'X.X.....' }), clap: at(8, { 4: 'X.X...x.', 8: 'X.X.....' }) },
      bass: 'E2 E2 B2 E2 G2 E2 B2 G2 | D3 D3 A2 D3 E2 E2 B2 E2 | C3 C3 G2 C3 D3 D3 A2 D3 | E2^ r E2^ r B2 A2 G2 F#2 | E2 E2 B2 E2 G2 E2 B2 E3 | D3 D3 A2 D3 F#2 F#2 A2 D3 | G2 G2 D3 G2 B2 B2 D#3 B2 | E2^ r E2^ r B2 D3 E3 D3',
      chug: chug(verse), wheeze: [wheeze('Em | D Em'), '. | .', wheeze('Em | D'), '. | .'],
      kit: { ...surf, kick: 'x...xx.. | x...xx.. | x...xx.. | X.X.....', snare: '..xx..x. | ..xx..x. | ..xx..x. | X.X.....', hat: 'xoxoxoxo | xoxoxoxo | xoxoxoxo | . . . . x o x x' },
      jig: ['B5 D6 E6 - B5 D6 G6 - E6 G6 D6 - B5 - - -', 'A5 D6 F#6 - A5 D6 F#6 - E6 D6 B5 - G5 - - -', 'G5 C6 E6 - A5 C6 G6 - F#6 E6 D6 - A5 - - -', 'E6^:4 E6^:4 r:2', 'B5 D6 E6 - B5 D6 G6 - E6 G6 D6 - B5 - - -', 'A5 D6 F#6 - A5 D6 A6 - F#6 E6 D6 - A5 - - -', 'B5 D6 G6 - B5 D6 G6 - F#6 D#6 B5 - F#5 - - -', 'E6^:4 E6^:4 r:2'],
      rigging: { tamb: 'xoXo xoXo xoXo xoXo', tomL: 'x..x..x.' },
    } },

    // First time round the chorus stops halfway up the mast.
    D1: { bars: 8, play: {
      lips: whistle,
      twang: { notes: 'B3{roll}:2 E4{roll}:2 | D4{roll}:2 G4{roll}:2 | A4{roll}:2 F#4{roll}:2 | D4{roll}:2 F#4{roll}:4 r:4 | E4{roll}:2 G4{roll}:2 | G4{roll}:2 D4{roll}:2 | C4{roll}:2 E4{roll}:2 | D#4{roll}:2 r:4 r:8 B4', vol: 0.6 },
      wheeze: wheeze(chorus), chug: chug(chorus),
      crew: { notes: '*Em:1 | *G:1 | *D:1 | *Bm7:1 | *C:1 | *G:1 | *Am7:1 | *B7:1', vol: 0.8 },
      bass: 'E2 E2 E2 E2 G2 G2 B2 B2 | G2 G2 G2 G2 B2 B2 D3 D3 | D3 D3 D3 D3 A2 A2 F#2 F#2 | B2 B2 B2 B2 F#2 F#2 A2 B2 | C3 C3 C3 C3 G2 G2 E2 G2 | B2 B2 B2 B2 G2 G2 D3 B2 | A2 A2 A2 A2 C3 C3 E3 C3 | B2 B2 F#2 F#2 D#2 D#2 F#2 B2',
      kit: { ...surf, ride: 'x.x.x.x.', crash: at(8, { 1: 'x.......', 5: 'x.......' }), tomH: at(8, { 8: wipeout.tomH }), tomM: at(8, { 8: wipeout.tomM }), tomL: at(8, { 8: wipeout.tomL }) },
      crewHands: { clap: '..x...x.' },
      jig: [motif('E5', 'minor', 'beat'), 'B5 D6 G6 - B5 D6 G6 - E6 D6 B5 - G5 - - -', 'A5 D6 F#6 - A5 D6 A6 - F#6 E6 D6 - A5 - - -', 'B5 D6 F#6 - B5 D6 F#6 - E6 D6 B5 - A5 - - -', 'C6 E6 G6 - C6 E6 G6 - E6 C6 G5 - E5 - - -', 'B5 D6 G6 - B5 D6 G6 - D6 B5 G5 - D5 - - -', 'C6 E6 G6 - E6 G6 A6 - G6 E6 C6 - A5 - - -', 'B5 D#6 F#6 - B5 D#6 A6 - F#6 D#6 B5 - A5 - - -'],
      rigging: { tamb: 'xoXo xoXo xoXo xoXo', tomL: 'x..x..x.' },
    } },

    // Second verse: now somebody whistles the calls, and the guitar grumbles underneath.
    A2: { bars: 8, like: 'A', play: {
      lips: ['E6:4 E6:8 F#6 G6:4 F#6:8 E6', 'D6:4 B5:8 D6 E6{vib}:2', '.', 'r:2. r:8 B5', 'E6:4 E6:8 F#6 G6:4 A6:8 G6', 'F#6:4 D6:8 F#6 A6{vib}:2', '.', '.'],
      twang: ['E3:8 r G3 r A3 G3 E3 D3', 'F#3:8 r A3 r G3 A3 B3 r', 'G4:4 F#4:8 E4 D4:4 B3:4', 'E4!^:4 E4!^:4 r:2', 'E3:8 r G3 r A3 G3 E3 G3', 'A3:8 r F#3 r D3 F#3 A3 r', 'B4:4 A4:8 G4 F#4:4 D#4:4', 'E4!^:4 E4!^:4 r:4 r:8 G4'],
      crew: { notes: '. | . | *C:2 *D:2 | *Em^:4 *Em^:4 r:2 | . | . | *G:2 *B7:2 | *Em^:4 *Em^:4 r:2', vol: 1.1 },
      bass: 'E2 E2 B2 E2 G2 E2 D3 B2 | D3 D3 A2 F#2 E2 E2 G2 B2 | C3 C3 E3 C3 D3 D3 F#3 D3 | E2^ r E2^ r B2 A2 G2 F#2 | E2 E2 G2 B2 E3 B2 G2 E2 | D3 D3 A2 D3 F#2 A2 D3 F#3 | G2 G2 B2 D3 B2 B2 A2 F#2 | E2^ r E2^ r E2 F#2 G2 A2',
    } },

    // Open water: G major, a hornpipe for the tin whistle, and a guitar as long as the horizon.
    B: { bars: 8, play: {
      twang: 'B4{roll}:2 D5{roll}:2 | A4{roll}:2. F#4:8 A4 | B4{roll}:2 G4{roll}:2 | F#4{roll}:2. D4:8 F#4 | G4{roll}:2 C5{roll}:2 | D5{roll}:2. C5:8 B4 | C#5{roll}:2 E5{roll}:2 | D#5!{roll}:2 r:2',
      pipe: ['G5 F#5 G5 A5 B5 G5 D5 G5', 'F#5 E5 F#5 G5 A5 F#5 D5 F#5', 'G5 F#5 E5 F#5 G5 B5 E6 B5', 'D6 C#6 D6 B5 F#5 B5 D5 F#5', 'E5 G5 C6 E6 D6 C6 G5 E5', 'D5 G5 B5 D6 C6 B5 A5 G5', 'A5 C#6 E6 G6 F#6 E6 C#6 A5', 'B5 D#6 F#6 A6 G6^ r r r'],
      wheeze: wheeze('G | D | Em | Bm | C | G | A7 | B7'), chug: chug('G | D | Em | Bm | C | G | A | B'),
      crew: { notes: '*G:1 | *D:1 | *Em:1 | *Bm:1 | *C:1 | *G:1 | *A7:1 | *B7:2 r:2', vol: 0.9 },
      bass: 'G2 G2 D3 G2 B2 G2 D3 B2 | F#2 F#2 A2 F#2 D3 A2 F#2 A2 | E2 E2 B2 E2 G2 E2 B2 G2 | D3 D3 B2 D3 F#2 F#2 B2 F#2 | C3 C3 G2 C3 E3 C3 G2 E2 | B2 B2 G2 B2 D3 B2 G2 B2 | A2 A2 C#3 A2 E3 C#3 A2 G2 | F#2 A2 B2 D#3 B2^ r r r',
      kit: { kick: 'x...xx.. | x..xx... | x...xx.. | x..xx.x. | x...xx.. | x..xx... | x...xx.. | x.x.X...', snare: '..x...x. | ..x...xx | ..x...x. | ..x..xx. | ..x...x. | ..x...xx | ..x...x. | ..x.X...', ride: 'xoxoxoxo', crash: at(8, { 1: 'x.......', 5: 'x.......', 8: '....x...' }) },
      deck: { tomM: at(8, { 8: '.... .... .xxx x...' }), tomL: at(8, { 8: '.... .... .... .xXX' }) },
      jig: ['D6 B5 G5 B5 D6 G6 D6 B5', 'A5 D6 F#6 D6 A5 F#5 A5 D6', 'E6 B5 G5 B5 E6 G6 E6 B5', 'F#6 D6 B5 D6 F#6 D6 B5 F#5', 'G5 C6 E6 G6 E6 C6 G5 C6', 'B5 D6 G6 D6 G6 D6 B5 D6', 'E6 C#6 A5 C#6 E6 G6 A6 G6', 'F#6 D#6 B5 D#6 E6^ r r r'],
      rigging: { tamb: 'xoXo xoXo xoXo xoXo', cow: 'x..x..x.' },
    } },

    // No wind. Feet, hands, two bells, one whistler; and the crew, who have been cats all along.
    C: { bars: 8, play: {
      lips: ['E6:4 E6:8 F#6 G6:4 F#6:8 E6', 'D6:4 B5:8 D6 E6{vib}:2', '.', 'r:2. r:8 B5', 'E6:4 E6:8 F#6 G6:4 A6:8 G6', 'F#6:4 D6:8 F#6 A6{vib}:2', '.', '.'],
      cats: ['.', '.', 'G4:4 F#4:8 E4 D4:4 B3:4', 'E4!^:4 E4!^:4 r:2', '.', '.', 'B4:4 A4:8 G4 F#4:4 D#4:4', 'E4!:4 r:2.'],
      crew: { notes: ['.', '.', '*C:2 *D:2', '*Em^:4 *Em^:4 r:2', '.', '.', '*G:2 *B7:2', '*Em:4 r:4 *B7:2'], vol: 1.1 },
      wheeze: { notes: ['E3+B3:1', 'E3+B3:1', '.', '.', 'E3+B3:1', 'D3+A3:1', '.', 'r:2 *B7:2'], vol: 1.2 },
      bell: ['E4:8 E4:4. r:2', '.', '.', 'r:2 E4:8 E4:4.', 'E4:8 E4:4. r:2', '.', '.', '.'],
      crewHands: { kick: 'x...x... | x...x... | x...x... | X.X..... | x...x... | x...x... | x...x... | X.......', clap: '..x...x. | ..x...x. | ..x...x. | X.X...x. | ..x...x. | ..x...xx | ..x...x. | X.......' },
      deck: { kick: 'x...x... | x...x... | x...x... | X.X..... | x...x... | x...x... | x...x... | X...xxxx', tomL: at(8, { 8: '.... .... xxxx XXXX' }), hat: '. . o . . . o .' },
      bass: at(8, { 1: 'E2:1', 2: 'E2:1', 3: 'C3:2 D3:2', 4: 'E2^:4 E2^:4 r:2', 5: 'E2:1', 6: 'D2:1', 7: 'G2:2 B2:2', 8: 'E2:4 r:4 B2:8 B2 B2 B2' }),
      kit: { snare: at(8, { 8: '.... .... oooo xxXX' }) },
      rigging: { shaker: 'xoXo xoXo xoXo xoXo', tamb: '..x...x.' },
    } },

    // The whole harbour.
    D2: { bars: 16, play: {
      lips: [whistle.replace('B5{vib}:2. r:4', 'B5{vib}:1'), motif('E5', 'minor', 'bar'), 'E6:4 G6:4 B6!:2', 'A6:4 F#6:8 G6:4. D6:4', 'E6:4 C6:4 B5:4 D#6:4', 'E6{vib}:2. r:4'],
      pipe: { notes: [at(7, { 4: 'B5 F#6 D6 F#6 B6 F#6 D6 F#6' }), 'r:2 B5:8 C#6 D#6 F#6', 'G6 F#6 E6 F#6 G6 E6 B5 E6', 'D6 G6 F#6 G6 B6 G6 D6 B5', 'A6 F#6 D6 F#6 A6 F#6 D6 A5', 'B5 D6 F#6 D6 B5 D6 F#6 B6', 'G6 E6 C6 E6 G6 B6 G6 E6', 'D6 B5 G5 B5 D6 G6 B6 G6', 'E6 C6 A5 C6 D#6 B5 F#5 B5', 'E6{trill}:2. r:4'], vol: 0.9 },
      squeeze: ['G4+B4+E5:2 G4+B4+E5:2', 'G4+B4+D5:2 B4+D5+G5:2', 'A4+D5+F#5:2 F#4+A4+D5:2', 'F#4+A4+D5:2. r:4', 'G4+C5+E5:2 G4+C5+E5:2', 'G4+B4+D5:2 D4+G4+B4:2', 'E4+A4+C5:2 G4+C5+E5:2', 'F#4+A4+D#5:2 A4+B4+F#5:2', 'G4+B4+E5:2 G4+B4+E5:2', 'G4+B4+D5:2 B4+D5+G5:2', 'A4+D5+F#5:2 F#4+A4+D5:2', 'F#4+A4+D5:2 A4+D5+F#5:2', 'G4+C5+E5:2 B4+E5+G5:2', 'B4+D5+G5:2 G4+B4+D5:2', 'E4+A4+C5:2 F#4+A4+D#5:2', 'G4+B4+E5!^:4 G4+B4+E5!^:4 r:2'],
      twang: ['B3{roll}:4 D4{roll}:4 E4{roll}:2', 'B3{roll}:4 D4{roll}:4 G4{roll}:2', 'F#4{roll}:4 E4{roll}:4 D4{roll}:2', 'B3{roll}:2. A3:8 B3', 'C4{roll}:4. D4:8 E4{roll}:2', 'D4{roll}:4. B3:8 G3{roll}:2', 'A3{roll}:4 G3:8 C4{roll}:4. A3:4', 'B3{roll}:2 D#4{roll}:2', 'B3{roll}:4 D4{roll}:4 E4{roll}:2', 'B3{roll}:4 D4{roll}:4 G4{roll}:2', 'F#4{roll}:4 E4{roll}:4 D4{roll}:2', 'B3{roll}:2. A3:8 B3', 'E4{roll}:4 G4{roll}:4 B4!{roll}:2', 'A4{roll}:4 F#4:8 G4{roll}:4. D4:4', 'E4{roll}:4 C4{roll}:4 B3{roll}:4 D#4{roll}:4', 'E4!:4 E4!:4 r:4 r:8 E4'],
      wheeze: null, chug: chug(`${chorus} | Em | G | D | Bm7 | C | G | Am B7 | Em`),
      crew: { notes: '*Em:1 | *G:1 | *D:1 | *Bm7:1 | *C:1 | *G:1 | *Am7:1 | *B7:1 | *Em:1 | *G:1 | *D:1 | *Bm7:1 | *C:1 | *G:1 | *Am:2 *B7:2 | *Em^:4 *Em^:4 r:2', vol: [1, 1.3] },
      bell: ['E4:1', '.', '.', '.', 'E4:1', '.', '.', '.', 'E4:1', '.', '.', '.', 'E4:1', '.', '.', '.'],
      bass: 'E2 E2 B2 E2 G2 E2 B2 E2 | G2 G2 D3 G2 B2 G2 D3 B2 | D3 D3 A2 D3 F#2 F#2 A2 F#2 | B2 B2 F#2 B2 A2 A2 F#2 D3 | C3 C3 G2 C3 E3 C3 G2 E2 | B2 B2 G2 B2 D3 B2 G2 B2 | A2 A2 E2 A2 C3 A2 E3 C3 | B2 B2 F#2 B2 D#3 B2 A2 F#2 | E2 E2 B2 E2 G2 E2 B2 E2 | G2 G2 D3 G2 B2 G2 D3 B2 | D3 D3 A2 D3 F#2 F#2 A2 F#2 | B2 B2 F#2 B2 A2 A2 F#2 D3 | C3 C3 G2 C3 E3 C3 G2 C3 | B2 B2 D3 B2 G2 G2 D3 G2 | A2 A2 E3 A2 B2 B2 D#3 B2 | E2^ r E2^ r G2 F#2 E2 D2',
      kit: { kick: ['x.x.x.x.', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', 'X.X.....'], snare: ['.x.x.x.x', '%', '%', '.x.x.xxx', '.x.x.x.x', '%', '%', '.x.x.... xxXX....', '.x.x.x.x', '%', '%', '.x.x.xxx', '.x.x.x.x', '%', '.x.x.xxx', 'X.X.....'], ride: ['x.x.x.x.', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '.'], crash: at(16, { 1: 'x.......', 5: 'x.......', 9: 'x.......', 13: 'x...x...' }), tomL: at(16, { 8: '.... .... .... xxXX', 16: '.... .... .... XxXx' }), tomM: at(16, { 16: '.... .... xXxx ....' }) },
      crewHands: { kick: at(16, { 16: 'X.X.....' }), clap: '..x...x. | ..x...x. | ..x...x. | ..x...xx | ..x...x. | ..x...x. | ..x...x. | ..x.x.xx | ..x...x. | ..x...x. | ..x...x. | ..x...xx | ..x...x. | ..x...x. | ..x.x.xx | X.X.....' },
      jig: [motif('E5', 'minor', 'beat'), 'B5 D6 G6 - B5 D6 G6 - E6 D6 B5 - G5 - - -', 'A5 D6 F#6 - A5 D6 A6 - F#6 E6 D6 - A5 - - -', 'B5 D6 F#6 - B5 D6 F#6 - E6 D6 B5 - A5 - - -', 'C6 E6 G6 - C6 E6 G6 - E6 C6 G5 - E5 - - -', 'B5 D6 G6 - B5 D6 G6 - D6 B5 G5 - D5 - - -', 'C6 E6 G6 - E6 G6 A6 - G6 E6 C6 - A5 - - -', 'B5 D#6 F#6 - B5 D#6 A6 - F#6 D#6 B5 - A5 - - -', 'B5 D6 E6 - B5 D6 G6 - B6 G6 E6 - B5 - - -', 'B5 D6 G6 - B5 D6 G6 - E6 D6 B5 - G5 - - -', 'A5 D6 F#6 - A5 D6 A6 - F#6 E6 D6 - A5 - - -', 'B5 D6 F#6 - B5 D6 F#6 - E6 D6 B5 - A5 - - -', 'C6 E6 G6 - C6 E6 B6 - G6 E6 C6 - G5 - - -', 'B5 D6 G6 - B5 D6 G6 - D6 B5 G5 - D5 - - -', 'C6 E6 A6 - E6 C6 A5 - B5 D#6 F#6 - A6 F#6 D#6 -', 'E6^:4 E6^:4 r:2'],
      rigging: { tamb: 'xoXo xoXo xoXo xoXo', cow: 'x..x..x.' },
    } },

    // The tide goes out down the chromatic scale and comes back in with a drum fill.
    T: { bars: 4, play: {
      twang: ['E4:8 E3 D#4 E3 D4 E3 C#4 E3', 'C4:8 E3 B3 E3 A#3 E3 A3 E3', 'G3:8 E3 A3 E3 B3 E3 D4 B3', 'E4!:4 >E3{vib}:4. r:8 r:8 B3'],
      bass: 'E2 E2 E2 E2 D2 D2 C#3 C#3 | C3 C3 B2 B2 A#2 A#2 A2 A2 | G2 E2 A2 E2 B2 E2 D3 B2 | E3 - E2 - E2 r r r',
      chug: chug('Em | C | Em | Em'),
      kit: { ...surf, kick: 'x...xx.. | x...xx.. | x...xx.. | x..x....', snare: '..xx..x. | ..xx..x. | ..xx..xx | ..x.....', hat: 'xoxoxoxo | xoxoxoxo | xoxoxoxo | .', tomH: at(4, { 4: '.... xXxx .... ....' }), tomM: at(4, { 4: '.... .... xXxx ....' }), tomL: at(4, { 4: '.... .... .... XxXx' }) },
      jig: ['.', '.', motif('E5', 'minor', 'beat'), 'E6^:4 r:2.'],
      rigging: { tamb: 'xoXo xoXo xoXo xoXo' },
    } },
  },
  intro: 'I',
  form: 'A D1 A2 B C D2 T',
});
