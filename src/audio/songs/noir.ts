// Raining Cats: C minor after midnight. A muted trumpet with its collar up, a double bass, brushes, and the weather on hi-hat.
//
// The song is slow and in a hurry at once: the tune thinks in 92, but the ride, the walking bass and the rain go twice as fast, so
// there is a trot of 184 under every long note. The rain starts out as rain (I): drops wherever they like. By the third bar they have
// noticed the bass player, and from then on they keep better time than most drummers.
//
// The Zoomies motif walks: it is the bass line of the quiet place (C), under somebody small who crosses the piano. The brass shouts it
// at double speed on the way out of the bridge (B), and in the last round (D) the saxophone murmurs it behind the tune, like a clue.
import { motif, song } from '../sequencer.ts';

export const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');

export const tune = [
  'r:8 G4:8 Eb5{scoop}:4. D5:8 B4:4', 'C5:4. A4:8 G4{vib}:2', 'r:8 G4:8 Eb5:4. C5:8 Ab4:4', 'B4:4. Ab4:8 F4{vib}:2',
  'r:8 C5:8 Ab5{scoop}:4. G5:8 Eb5:4', 'D5:4. Eb5:8 G4{vib}:2', 'F5:8t Eb5 D5 C5:4 Ab4:4. F4:8', 'Eb5:4 D5:8 B4:8 G4{vib}:4 r:4',
];
export const comp = [ // rootless, short, never where you expect it: the bass knows the rest
  '. . . *Cmmaj9^ . . *Cmmaj9 - . . . . . . *Cmmaj9^ .', '. . . . . . *Cm7^ . . . . *Cm6 - - . .', '. . . *Abmaj7^ . . *Abmaj7 - . . . . . . . .', '. . . . . . *G7b9^ . . . . *G7b9 - - . .',
  '. . . *Fm9^ . . *Fm9 - . . . . . . *Fm9^ .', '. . . . . . *Cm9^ . . . . *Cm9 - - . .', '. . . *Dm7b5^ . . *Dm7b5 - . . . . . . . .', '. . *G7b13^ . . . *G7b9^ . . . . *G7b13 - . . .',
];
const two = 'C2:2 B1:2 | Bb1:2 A1:2 | Ab1:2 C2:4 Eb2:4 | G1:2 D2:4 Gb2:4 | F2:2 Ab1:2 | C2:2 G1:4 Eb2:4 | D2:2 Ab1:2 | G1:2 B1:4 Db2:4';
const walk = 'C2! Eb2 G2 C3 B2 G2 Eb2 B1 | Bb1 D2 G2 Bb2 A2 G2 Eb2 A1 | Ab1! C2 Eb2 G2 Ab2 G2 Eb2 C2 | G1 B1 D2 F2 G2 F2 D2 Gb2 | F2! Ab2 C3 Eb3 D3 C3 Ab2 F2 | C2 D2 Eb2 G2 C3 Bb2 G2 Eb2 | D2! F2 Ab2 C3 Ab2 F2 D2 Ab2 | G2 F2 D2 B1 G1 A1 B1 Db2';
export const bridge = 'Fm9 | Bb13 | Ebmaj9 | Abmaj7 | Am7b5 | D7b9 | Gm7 C7b9 | Dm7b5 G7b9';
export const bridgeWalk = 'F2! G2 Ab2 C3 Eb3 C3 Ab2 F2 | Bb1 D2 F2 Ab2 Bb2 Ab2 F2 E2 | Eb2! G2 Bb2 D3 Eb3 D3 Bb2 G2 | Ab2 G2 Eb2 C2 Ab1 C2 Eb2 Ab2 | A2! G2 Eb2 C2 A1 C2 Eb2 G2 | D2 F#2 A2 C3 D3 C3 A2 F#2 | G2! Bb2 D3 G2 C3 Bb2 G2 Db2 | D2 F2 Ab2 D2 G2 F2 D2 B1';

// Four bars of rain on the window sill, written down as it fell. Louder on the beat than off it, but not so you would notice.
export const drops = '6.35 2.46 5.24 3.52 | 5.26 .354 6.32 4.25 | 6.24 3.55 4.36 2.4[34] | 5.33 .246 6.25 [32]453';
export const spill = { hat: drops, ohat: '.... ...4 .... .... | .... .... ..3. .... | .... .5.. .... ...3 | .... .... .... .4..' };
export const buckets = { tomH: '.... .... .... ..4. | . | .... 5... .... .... | .', tomM: '. | .... ..5. .... .... | . | .... .... ..4. ....', tomL: '.... .... 5... .... | . | . | .... ...4 .... ....' };
export const ride = { ride: 'x.xx x.xx x.xx x.xx', phat: '. x . x . x . x' };

export default song({
  id: 'noir', title: 'Nine Lives, One Umbrella',
  bpm: 92, swing: 0.62, swingOn: 16, key: 'C minor', space: 'club', reverb: 1.15, echo: { beats: 0.5, feedback: 0.32, tone: 1900 },
  tracks: {
    kit: { kit: 'brush', vol: 1 },
    rain: { kit: 'rain', vol: 1.25 },
    street: { kit: 'rain', vol: 0.6, stem: 'music', rev: 0.4 }, // it does not stop raining only because the drummer has
    bass: { inst: 'uprightBass', vol: 0.8 },
    keys: { inst: 'piano', vol: 0.42, pan: -0.3, voicing: 'rootless', range: 'D3 D5' },
    vibes: { inst: 'vibraphone', vol: 0.42, pan: 0.32, voicing: 'rootless', range: 'G3 F5' },
    smoke: { inst: 'strings', vol: 0.34, voicing: 'shell', range: 'C4 C5' },
    band: { inst: 'brass', vol: 0.38, pan: 0.15, voicing: 'rootless', range: 'F3 F5' },
    // suspects
    sly: { inst: 'mutedTrumpet', vol: 1.2, stem: 'lead', echo: 0.15, rev: 0.4 },
    sax: { inst: 'sax', vol: 1.1, stem: 'lead', pan: -0.12, echo: 0.1 },
    paws: { inst: 'piano', vol: 0.9, stem: 'lead', pan: -0.2 },
    // last lap: the flood
    chase: { inst: 'pizzicato', vol: 0.62, stem: 'final', pan: 0.3, range: 'C4 C5', arp: { rate: 16, mode: 'updown', octaves: 2 } },
    tail: { inst: 'clarinet', vol: 0.7, oct: -1, stem: 'final', pan: -0.35 },
    flood: { kit: 'hands', vol: 0.62, stem: 'final' },
  },
  sections: {
    // It was raining. It was always raining.
    I: { bars: 3, play: {
      rain: { hat: '4... ..3. .[5.4].. ...3 | 5..3 .4.. 6.2. .5.3 | 6.35 2.46 5.24 3.52', ohat: '.... .5.. .... .... | .... .... .... ..4. | .', cow: '.... .... ...4 .... | . | .', shaker: 'o... .... .... .... | . | o... .... .... ....' },
      street: { ...buckets, crash: 'x... .... .... .... | . | .', tomH: '.... .... .... ..4. | . | .', tomM: '. | .... ..5. .... .... | .', tomL: '.... .... 5... .... | . | .' },
      bass: '. | r:2 r:8 G1:8 Bb1:8 B1:8 | C2! Eb2 G2 C3 B2 G2 D2 B1',
      sly: { notes: '. | . | r:2. r:8 F#4:8', vol: 0.8 }, vibes: { notes: '. | *Cmmaj9:1 | -:1', vol: 0.8 },
      kit: { swish: '. | x . x . | x . x .', phat: '. | . | . x . x . x . x', ride: '. | . | .... .... x.xx x.xx' },
    } },

    // She walked in. She walked out again. She wanted to be let in.
    A: { bars: 8, play: {
      sly: tune, bass: two, keys: comp, vibes: { notes: at(8, { 2: 'r:2 *Cm6:2', 4: 'r:2 *G7b9:2', 6: 'r:2 *Cm9:2', 8: 'r:2 *G7b13:2' }), vol: 0.9 },
      kit: { swish: 'x . x .', phat: '. x . x . x . x', ride: ['x... x... x... x... | % | % | %', 'x.xx x... x.xx x... | % | % | x.xx x.xx x.xx x.xx'], kick: 'o . . . o . . .', snare: at(8, { 4: '.... .... .... .o.o', 8: '.... .... ..o. oo.x' }) },
      rain: spill, street: buckets,
      chase: '*Cm | *Cm6 | *Ab | *G7 | *Fm | *Cm | *Dm7b5 | *G7', flood: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo' },
      tail: ['.', 'r:2 G5:16 A5 C6 D6 Eb6:8 D6', '.', 'r:2 B5:16 C6 D6 F6 Ab6:8 G6', '.', motif('C5', 'minor', 'beat'), '.', 'r:4 F6:16 D6 B5 Ab5 G5:4 r:4'],
    } },

    // The bass starts walking. Somebody follows it.
    A2: { bars: 8, play: {
      sax: tune.map((b) => b.replace('{scoop}', '')).map((b, i) => (i === 7 ? 'Eb5:4 D5:8 B4:8 G4{fall}:4 r:4' : b)).join(' | ').replace(/([A-G][b#]?)(\d)/g, (_, n: string, o: string) => n + (Number(o) - 1)), // an octave down, where the smoke is
      sly: ['.', 'r:2 r:8 D5:16 Eb5 G5:8 Eb5:8', '.', 'r:4 Ab4:16 B4 D5 F5 Ab5{vib}:2', '.', 'r:2 r:8 G5:16 F5 Eb5:8 C5:8', '.', 'r:2 G5:8 F5:16 Eb5 D5:8 B4'],
      bass: walk, keys: comp, vibes: { notes: at(8, { 1: 'r:2 *Cmmaj9:2', 3: 'r:2 *Abmaj7:2', 5: 'r:2 *Fm9:2', 7: 'r:2 *Dm7b5:2' }), vol: 0.9 },
      kit: { ...ride, swish: 'x . x .', kick: 'o . o . o . o .', snare: '.... ..o. .... .o.. | ...o .... ..o. .... | .... .o.. .... ..o. | ...o ..o. .... oo.x', crash: at(8, { 1: 'o... .... .... ....' }) },
      rain: spill, street: buckets,
      chase: '*Cm | *Cm6 | *Ab | *G7 | *Fm | *Cm | *Dm7b5 | *G7', flood: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo' },
      tail: at(8, { 2: 'r:2 G5:16 A5 C6 D6 Eb6:8 D6', 6: motif('C5', 'minor', 'beat') }),
    } },

    // Up the fire escape. Every landing is a step higher, and the band is on all of them.
    B: { bars: 8, play: {
      sax: ['C4:4. Eb4:8 G4:4 Ab4:4', 'G4:8 F4:4. D4{vib}:2', 'Bb3:4. D4:8 F4:4 G4:4', 'Eb4{vib}:2. r:4', 'Eb4:4. G4:8 C5:4 A4:4', 'F#4:4. A4:8 Eb5!{vib}:2', 'D5:4 Bb4:4 G4:4 E4:4', 'F4:8t Ab4 C5 D5:4 B4!{fall}:2'],
      sly: ['.', '.', '.', 'r:4 C5:16 D5 Eb5 G5 Bb5:4. G5:8', '.', '.', 'r:2 E5:16 G5 Bb5 Db6 C6:4', 'r:2 r:8 Ab5:16 F5 D5:8 B4:8'],
      band: { notes: ['. | . . . *Bb13^ . . *Bb13^ . | . | . . . *Abmaj7^ . . *Abmaj7^ .', '*Am7b5:1', '*D7b9:1', '. *Gm7^ . *Gm7^ . *C7b9^ . *C7b9^', 'r:4 r:8 *Dm7b5^:8 *G7b9!:4 r:4'], vol: [0.7, 1.3] },
      keys: bridge.split('|').map((b) => { const [a, c = a] = b.trim().split(' '); return `. . *${a}^ . . *${a}^ . . . . *${c}^ . . *${c}^ . .`; }).join(' | '),
      smoke: { notes: bridge.split('|').map((b) => { const [a, c] = b.trim().split(' '); return c ? `*${a}:2 *${c}:2` : `*${a}:1`; }).join(' | '), vol: [0.5, 1.2] },
      bass: bridgeWalk,
      kit: { ...ride, kick: 'o . o . o . o .', snare: '.... x..o .... x.o. | .... x... ..o. x..o', crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }), tomH: at(8, { 8: '.... .... xx.. ....' }), tomL: at(8, { 8: '.... .... ..xx x...' }) },
      rain: spill, street: { shaker: 'o... .... .... .... | .' },
      chase: '*Fm | *Bb7 | *Eb | *Ab | *Am7b5 | *D7 | *Gm:2 *C7:2 | *Dm7b5:2 *G7:2', flood: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo', tamb: '. x . x' },
      tail: at(8, { 4: 'G5:4 C6:4 Eb6{vib}:2', 6: 'A5:4 C6:4 Eb6{vib}:2', 8: 'F6:4 D6:4 B5:4 r:4' }),
    } },

    // The Blue Mew, long after closing. The bass knows something. Four paws cross the piano, on whatever is in the way.
    C: { bars: 6, play: {
      bass: { notes: [motif('C2', 'minor', 'half'), motif('C2', 'minor', 'half'), 'Ab1:4 C2:4 Eb2:4 F#2:4', 'G2 F2 D2 B1 G1 A1 B1 Db2'], vol: 1.1 },
      paws: { notes: ['r:4 G4+Ab4:16 r D5 r G5+Ab5^:8 r:8 r:4', 'r:2 F5+G5:16 r C5 r B4^:8 r:8', 'r:4 B5+C6:16 r G5 r F#5+G5^:8 Eb5^:8 r:4', 'r:8 D5:16 Eb5+F5 r:8 Bb4+C5^:8 r:2', 'C4:16 D4 Eb4+F4 G4 Ab4 C5 D5+Eb5 F5 G5:8 r:8 F#5+G5^:8 r:8', 'r:4 Ab5+Bb5^:4 r:4 B5+C6^:8 r:8'], vol: 0.85 },
      sly: { notes: ['.', 'r:2 r:8 G4:8 Eb5:4', '-:4 D5:4 C5{vib}:2', '.', 'C5:4. D5:8 Eb5{vib}:2', 'F5:4. Eb5:8 D5:8 B4:8 r:4'], vol: 0.8 },
      vibes: { notes: '*Cm9:1 | *Gm7:1 | *Cm9:1 | *Gm7:1 | *Abmaj7:1 | *G7b9:1', vol: 1.1 },
      smoke: { notes: '. | . | . | . | *Abmaj7:1 | *G7b9:1', vol: [0, 0, 1.2] },
      rain: { hat: drops.split(' | ').slice(0, 2).join(' | '), vol: [0.75, 0.75, 1] },
      street: { tomH: '.... .... .... ..5. | . | .... 5... .... .... | . | . | .', tomM: '. | .... ..5. .... .... | . | .... .... ..5. .... | . | .', tomL: '.... .... 6... .... | . | . | .... ...5 .... .... | . | .', swish: '. | . | x... .... .... .... | . | . | .', crash: '. | . | . | . | x... .... .... .... | .', vol: 1.2 },
      kit: { swish: 'x . x .', phat: '. | . | . x . x . x . x | . x . x . x . x | . x . x . x . x | . x . x . x . x', ride: '. | . | . | . | x... x... x... x... | x.xx x.xx x.xx x.xx', snare: '. | . | . | . | . | .... .... ..oo xxxX' },
      flood: { shaker: 'xoxo xoxo xoxo xoxo', congaL: 'x... .... x... ....' },
    } },

    // Everybody in the room did it.
    D: { bars: 8, like: 'A2', play: {
      sly: { notes: tune, vol: 1.05 },
      sax: { notes: ['.', 'r:2 r:8 C4:16 Eb4 G4:8 A4:8', '.', 'r:2 r:8 B3:16 D4 F4:8 Ab4:8', 'Ab3:2 C4:2', motif('C4', 'minor', 'beat'), 'Ab3:4 C4:4 F4:2', 'G4:4 F4:8 D4:8 B3{fall}:4 r:4'], vol: 0.8 },
      band: { notes: ['. . . *Cmmaj9!^ . . *Cmmaj9^ . . . . . . . . .', '. . . . . . . . . . . *Cm6!^ . . *Cm6^ .', '. . . *Abmaj7!^ . . *Abmaj7^ . . . . . . . . .', '. . . . . . . . . . . *G7b9!^ . . *G7b9^ .', '*Fm9:1', '*Cm9:2 *Cm9^:4 r:4', '. . . *Dm7b5!^ . . *Dm7b5^ . . . . . . . . .', '. . *G7b13!^ . . . *G7b9^ . . . . *G7b13!^ . . . .'], vol: 1 },
      smoke: { notes: '*Cmmaj7:1 | *Cm6:1 | *Abmaj7:1 | *G7:1 | *Fm7:1 | *Cm7:1 | *Dm7b5:1 | *G7:1', vol: 0.9 },
      kit: { ...ride, kick: 'x . o . x . o .', snare: '.... x..o .... x.o. | .... x... ..o. x..o | .... x..o .... x.o. | ...o x.o. .o.. xxxX', crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }) },
      flood: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo', tamb: '. x . x' },
    } },
  },
  intro: 'I',
  form: 'A A2 B C D',
});
