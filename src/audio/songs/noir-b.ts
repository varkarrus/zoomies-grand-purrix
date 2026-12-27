// The Umbrella Did It: the case is closed, and the weather has no further questions.
//
// At first nothing has changed: C minor, the collar up, the mute in, and rain. Only the drummer has gone home, and the band shuffles along on a
// habanera (A). But count the drops. With every section there are fewer of them, and the gaps are where the light gets in: the bass begins to
// walk (A2), the saxophone climbs the neon sign letter by letter (B), and in the last puddle there is exactly one drip left, which goes on
// keeping time because nobody has told it (P).
//
// Then the trumpeter takes the mute out of his trumpet (M). One hears it: plop, and it rolls away across the floor. And it was C major all along,
// the same tune, the same rooms, with the lights on (D). It swings. There is a canary in it; on the last lap there are two, and a big band.
// At the very end somebody opens an umbrella, just in case (T). He is right.
import { harmony, motif, song } from '../sequencer.ts';
import { at, bridge, bridgeWalk, buckets, comp, drops, ride, spill, tune } from './noir.ts';

/** Written in the C of the front, played in A: his lip has had a long night. */
const LATE = -3;
/** Rain that has begun to forget: only the drops at least this loud are left. */
const fewer = (least: number): string => drops.replace(/[1-9]/g, (d) => (Number(d) >= least ? d : '.')).replaceAll('[..]', '.');
/** Habanera: a long step, a short one, and two to get across the puddle. */
const prowl = (bars: string): string => bars.split('|').map((b) => { const [x, y, z] = b.trim().split(/\s+/); return `${x}:4. ${y}:8 ${z}:4 ${y}:4`; }).join(' | ');
/** The tune with the lights on. */
const bright = tune.map((b) => b.replaceAll('Eb', 'E').replaceAll('Ab', 'A'));
const day = 'Cmaj9 | C6 | Fmaj7 | G13 | Fmaj9 | Am7 | Dm9 | G13';
const dayWalk = 'C2! E2 G2 A2 B2 A2 G2 E2 | C2 D2 E2 G2 A2 G2 E2 C2 | F2! A2 C3 E3 D3 C3 A2 F2 | G2 F2 D2 B1 G1 A1 B1 D2 | F2! A2 C3 E3 D3 C3 A2 F2 | A2 G2 E2 C2 A1 C2 E2 A1 | D2! F2 A2 C3 A2 F2 D2 A2 | G2 F2 D2 B1 G1 A1 B1 D2';
const nightWalk = 'C2! Eb2 G2 C3 B2 G2 Eb2 B1 | Bb1 D2 G2 Bb2 A2 G2 Eb2 A1 | Ab1! C2 Eb2 G2 Ab2 G2 Eb2 C2 | G1 B1 D2 F2 G2 F2 D2 Gb2 | F2! Ab2 C3 Eb3 D3 C3 Ab2 F2 | C2 D2 Eb2 G2 C3 Bb2 G2 Eb2 | D2! F2 Ab2 C3 Ab2 F2 D2 Ab2 | G2 F2 D2 B1 G1 A1 B1 Db2';
const night = 'Cm | Cm6 | Abmaj7 | G7 | Fm | Cm | Dm7b5 | G7';
const stab = (bars: string): string => bars.split('|').map((b, i) => (i % 2 ? `. . *${b.trim()}!^ . . . *${b.trim()}^ . . . . *${b.trim()}!^ . . . .` : `. . . *${b.trim()}!^ . . *${b.trim()}^ . . . . . . . . .`)).join(' | ');
const held = (bars: string): string => bars.split('|').map((b) => { const [x, y] = b.trim().split(' '); return y ? `*${x}:2 *${y}:2` : `*${x}:1`; }).join(' | ');
const below = (bars: string[]): string[] => bars.map((b) => b.replace(/([A-G][b#]?)(\d)/g, (_, n: string, o: string) => n + (Number(o) - 1)));

export default song({
  id: 'noir-b', title: 'The Umbrella Did It',
  bpm: 84, swing: 0.62, swingOn: 16, key: 'A minor', space: 'club', reverb: 1.15, echo: { beats: 0.5, feedback: 0.3, tone: 2100 },
  tracks: {
    kit: { kit: 'brush', vol: 1.05 },
    show: { kit: 'funk', vol: 0.55, rev: 0.2 },
    rain: { kit: 'rain', vol: 1.2 },
    street: { kit: 'rain', vol: 0.65, stem: 'music', rev: 0.4 },
    floor: { kit: 'toy', vol: 1.3, stem: 'music', pan: 0.3, rev: 0.4 }, // where the mute ends up
    bass: { inst: 'uprightBass', transpose: LATE, vol: 0.9 },
    keys: { inst: 'piano', transpose: LATE, vol: 0.45, pan: -0.3, voicing: 'rootless', range: 'F3 F5' },
    vibes: { inst: 'vibraphone', transpose: LATE, vol: 0.42, pan: 0.32, voicing: 'rootless', range: 'Bb3 Ab5' },
    smoke: { inst: 'strings', transpose: LATE, vol: 0.34, voicing: 'shell', range: 'C4 C5' },
    band: { inst: 'brass', transpose: LATE, vol: 0.42, pan: 0.15, voicing: 'rootless', range: 'F3 F5' },
    // witnesses
    sly: { inst: 'mutedTrumpet', transpose: LATE, vol: 1.15, stem: 'lead', echo: 0.15, rev: 0.4 },
    open: { inst: 'trumpet', transpose: LATE, vol: 1.2, stem: 'lead', rev: 0.35 }, // the same trumpet
    sax: { inst: 'sax', transpose: LATE, vol: 1.05, stem: 'lead', pan: -0.14, echo: 0.1 },
    paws: { inst: 'piano', transpose: LATE, vol: 0.85, stem: 'lead', pan: -0.2 },
    canary: { inst: 'whistle', transpose: LATE, vol: 0.6, stem: 'lead', pan: 0.4, rev: 0.4 },
    // last lap: Technicolor
    canary2: { inst: 'tinWhistle', transpose: LATE, vol: 0.6, stem: 'final', pan: -0.4 },
    parade: { inst: 'clarinet', transpose: LATE, vol: 0.8, stem: 'final', pan: 0.35 },
    neon: { inst: 'glockenspiel', transpose: LATE, vol: 0.45, stem: 'final', pan: -0.3, voicing: 'triad', range: 'C5 C6', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    crowd: { kit: 'hands', vol: 0.65, stem: 'final' },
  },
  sections: {
    // It was raining. It had been raining when I got in, and I had brought the towel.
    I: { bars: 2, play: {
      rain: { hat: drops.split(' | ').slice(0, 2).join(' | '), ohat: '.... .5.. .... .... | .... .... .... ..4.', shaker: 'o... .... .... .... | .' }, street: { crash: 'x... .... .... .... | .', tomM: '. | .... ..5. .... ....' },
      bass: `. | ${prowl('G1 D2 F2')}`, sly: { notes: '. | r:2. r:8 F#4:8', vol: 0.8 }, vibes: '*Cm9:1 | *G7b9:1', kit: { rim: '. | x..x x.x.', swish: '. | x . x .' },
    } },

    // The facts, once more, from the top. Everybody is in the room.
    A: { bars: 8, play: {
      sly: tune, bass: prowl('C2 G2 Eb2 | C2 G2 A2 | Ab1 Eb2 C2 | G1 D2 F2 | F2 C2 Ab2 | C2 G2 Eb2 | D2 Ab2 F2 | G1 D2 B1'), keys: comp, vibes: { notes: at(8, { 2: 'r:2 *Cm6:2', 4: 'r:2 *G7b9:2', 6: 'r:2 *Cm9:2', 8: 'r:2 *G7b13:2' }), vol: 0.9 },
      sax: { notes: at(8, { 2: 'r:2 r:8 Eb4:16 G4 A4:4', 4: 'r:2 r:8 D4:16 F4 Ab4:4', 6: 'r:2 r:8 C4:16 Eb4 G4:4', 8: 'r:2. r:8 G3:16 B3' }), vol: 0.7 },
      kit: { kick: 'x..x x.x.', rim: '..x. .x.. ..x. .xx.', swish: 'x . x .', phat: '. x . x . x . x' }, rain: { ...spill, vol: 1.15 }, street: buckets,
      neon: held(night), crowd: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x..x x.x.', shaker: 'xoxo xoxo xoxo xoxo' }, parade: { notes: at(8, { 2: 'r:2 G4:16 A4 C5 D5 Eb5:8 D5', 4: 'r:2 B4:16 C5 D5 F5 Ab5:8 G5', 6: motif('C4', 'minor', 'beat'), 8: 'r:4 F5:16 D5 B4 Ab4 G4:4 r:4' }), vol: 0.9 },
    } },

    // It is letting up. The bass goes out to have a look.
    A2: { bars: 8, bpm: 88, play: {
      sax: below(tune.map((b) => b.replace('{scoop}', ''))), sly: { notes: at(8, { 2: 'r:2 r:8 D5:16 Eb5 G5:8 Eb5:8', 4: 'r:4 Ab4:16 B4 D5 F5 Ab5{vib}:2', 6: 'r:2 r:8 G5:16 F5 Eb5:8 C5:8', 8: 'r:2 G5:8 F5:16 Eb5 D5:8 B4' }), vol: 0.95 },
      bass: nightWalk, keys: comp, vibes: { notes: at(8, { 1: 'r:2 *Cmmaj9:2', 3: 'r:2 *Abmaj7:2', 5: 'r:2 *Fm9:2', 7: 'r:2 *Dm7b5:2' }), vol: 0.9 },
      kit: { ...ride, swish: 'x . x .', kick: 'o . o . o . o .', snare: '.... ..o. .... .o.. | ...o .... ..o. .... | .... .o.. .... ..o. | ...o ..o. .... oo.x' }, rain: { hat: fewer(4), ohat: spill.ohat, vol: 0.9 }, street: { ...buckets, vol: 0.8 },
      neon: held(night), crowd: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo' }, parade: { notes: at(8, { 2: 'r:2 G4:16 A4 C5 D5 Eb5:8 D5', 6: motif('C4', 'minor', 'beat') }), vol: 0.9 },
    } },

    // Up the sign, one letter at a time. The B is loose.
    B: { bars: 8, bpm: 92, play: {
      sax: ['C4:4. Eb4:8 G4:4 Ab4:4', 'G4:8 F4:4. D4{vib}:2', 'Bb3:4. D4:8 F4:4 G4:4', 'Eb4{vib}:2. r:4', 'Eb4:4. G4:8 C5:4 A4:4', 'F#4:4. A4:8 Eb5!{vib}:2', 'D5:4 Bb4:4 G4:4 E4:4', 'F4:8t Ab4 C5 D5:4 B4!:2'],
      sly: { notes: at(8, { 4: 'r:4 C5:16 D5 Eb5 G5 Bb5:4. G5:8', 7: 'r:2 E5:16 G5 Bb5 Db6 C6:4', 8: 'r:2 r:8 Ab5:16 F5 D5:8 B4:8' }), vol: 0.9 },
      band: { notes: '. | . . . *Bb13^ . . *Bb13^ . | . | . . . *Abmaj7^ . . *Abmaj7^ . | *Am7b5:1 | *D7b9:1 | . *Gm7^ . *Gm7^ . *C7b9^ . *C7b9^ | r:4 r:8 *Dm7b5^:8 *G7b9!:4 r:4', vol: [0.7, 1.2] }, smoke: { notes: held(bridge), vol: [0.5, 1.1] }, bass: bridgeWalk,
      keys: bridge.split('|').map((b) => { const [a, c = a] = b.trim().split(' '); return `. . *${a}^ . . *${a}^ . . . . *${c}^ . . *${c}^ . .`; }).join(' | '),
      kit: { ...ride, kick: 'o . o . o . o .', snare: '.... x..o .... x.o. | .... x... ..o. x..o', crash: at(8, { 1: 'x... .... .... ....' }), tomL: at(8, { 8: '.... .... xxxx x...' }) }, rain: { hat: fewer(5), vol: 0.7 },
      neon: held(bridge), crowd: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo', tamb: '. x . x' }, parade: { notes: at(8, { 4: 'G4:4 C5:4 Eb5{vib}:2', 6: 'A4:4 C5:4 Eb5{vib}:2', 8: 'F5:4 D5:4 B4:4 r:4' }), vol: 0.9 },
    } },

    // The last puddle on Gutter Lane. Drip. Somebody small goes round it.
    P: { bars: 4, bpm: 92, play: {
      bass: { notes: motif('C2', 'minor', 'bar'), vol: 1.15 }, street: { tomH: '6... .... 6... ....', vol: 1.8 }, kit: { swish: 'x . x .', phat: '. x . x . x . x', rim: '. | . | .... ...o .... ...o | .... ...o .... ..oo' }, rain: { ohat: '.... 5... .... .... | . | .... .... 4... .... | .', vol: 0.7 },
      paws: ['r:4 G4+Ab4:16 r D5 r G5+Ab5^:8 r:8 r:4', 'r:2 F5+G5:16 r C5 r B4^:8 r:8', 'r:4 B5+C6:16 r G5 r F#5+G5^:8 Eb5^:8 r:4', 'C4:16 D4 F4+G4 A4 B4 D5 E5+F5 G5 A5:8 r B5+C6^:8 r:8'],
      vibes: { notes: '*Cm9:1 | *Gm7:1 | *Cm7:1 | *G7:1', vol: 1.1 }, sly: { notes: at(4, { 2: 'r:2 r:8 G4:8 Eb5:4', 3: '-:4 D5:4 C5{vib}:2' }), vol: 0.8 },
      crowd: { shaker: 'xoxo xoxo xoxo xoxo', congaL: 'x... .... x... ....' }, neon: { notes: '. | *Gm:1 | *Cm:1 | *G:1', vol: 0.6 },
    } },

    // Hold my mute. No, hold it. Oh well.
    M: { bars: 2, bpm: 92, play: {
      sly: 'r:8 G4:8 Eb5{scoop}:4. r:8 r:4 | .', floor: { congaL: '.... .... .... X... | .', woodH: '. | ..x. ..x. .x.x xxxx', woodL: '. | x... x..x ..x. ....', vol: [1, 0.8] }, open: ['.', 'r:4 G4!:8 G4:16 A4 B4:8t C5 D5 >E5:4'],
      street: { tomH: '. | 5... .... .... ....' }, canary: '. | r:2. r:8 E6^:16 G6^', kit: { snare: '. | .... .... .... xxXX' }, keys: 'r:4 r:8 *Cm6:8+2 | r:2. *G13!:4', bass: 'C2^:8 r:8 r:2. | r:2 G2:8 A2 B1 D2',
      crowd: { clap: '. | .... .... .... xxxx', shaker: '. | xoxo xoxo xoxo xoxo' },
    } },

    // So that is what colour the hydrant is.
    D: { bars: 8, bpm: 98, play: {
      open: bright, sax: { notes: [harmony(bright.map((b, i) => (i === 5 ? 'E5:4. E5:8 G4:2' : b.replace('{scoop}', ''))), 'C major', -2)], oct: -1, vol: 0.85 },
      canary: { notes: at(8, { 1: 'r:2. E6^:16 G6^ E6^ C6^', 2: 'r:2 r:8 A5:16 C6 E6{trill}:4', 4: 'r:2 B5:16 D6 F6 A6 G6{trill}:4', 6: 'r:2 r:8 C6:16 E6 G6{trill}:4', 8: 'r:4 F6:16 E6 D6 C6 B5:4 r:8 G6^:16 G6^' }), vol: 1 },
      band: { notes: stab(day), vol: 1 }, smoke: { notes: held('C6 | C6 | F6 | G13 | F6 | Am7 | Dm9 | G13'), vol: 1.1 }, keys: comp.map((b, i) => b.replace(/\*[A-G]\S*?(\^?)(?=\s|$)/g, `*${day.split(' | ')[i]}$1`)), vibes: { notes: at(8, { 2: 'r:2 *C6:2', 4: 'r:2 *G13:2', 6: 'r:2 *Am7:2', 8: 'r:2 *G13:2' }), vol: 0.9 }, bass: dayWalk,
      kit: { ...ride, kick: 'x . o . x . o .', crash: at(8, { 1: 'x... .... .... ....', 5: 'x... .... .... ....' }) }, show: { kick: 'x... .... x... ..x.', snare: '.... x..o .... x.o. | .... x... ..o. x..o | .... x..o .... x.o. | ...o x.o. .o.. xxxX', clap: '. x . x' },
      canary2: at(8, { 1: 'r:2 C6{trill}:2', 3: 'r:2 r:8 A5:16 C6 E6:4', 5: 'r:2 C6{trill}:2', 7: 'r:2 r:8 A5:16 D6 F6:4' }), neon: held('C | C6 | F | G | F | Am | Dm | G'), parade: ['C5:16 E5 G5 E5 C5:4 r:2', '.', 'C5:16 F5 A5 F5 C5:4 r:2', '.', 'A4:16 C5 F5 C5 A4:4 r:2', motif('C4', 'major', 'beat'), 'D5:16 F5 A5 F5 D5:4 r:2', 'r:4 B4:16 D5 G5 D5 B4:4 r:4'],
      crowd: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo', tamb: '. x . x' },
    } },

    // The credits. A drop. Another one. Of course.
    T: { bars: 4, bpm: 88, play: {
      open: { notes: ['E5:4. C5:8 A4:2', 'D5:4. B4:8 G4{vib}:2', '.', '.'], vol: 0.9 }, sax: { notes: ['C5:4. A4:8 E4:2', 'F4:4. D4:8 B3:2', 'r:8 C4:8 Eb4:4 Ab4{vib}:2', 'F4:4 D4:4 B3{vib}:2'], vol: 0.8 }, sly: { notes: '. | . | . | r:2. r:8 F#4:8', vol: 0.8 }, floor: { clap: '. | . | .... .... .... x... | .', vol: 0.7 },
      keys: '. . *Am7^ . . *Am7^ . . . . *Am7^ . . . . . | . . *G13^ . . *G13^ . . . . *G13^ . . . . . | . . *Ab6^ . . *Ab6^ . . . . *Ab6^ . . . . . | . . *G7b9^ . . *G7b9^ . . . . *G7b13 - - . . .', vibes: '. | . | *Ab6:1 | *G7b9:1',
      bass: 'A1 C2 E2 G2 A2 G2 E2 A2 | G2 F2 D2 B1 G1 A1 B1 D2 | Ab1:4. Eb2:8 C2:4 Eb2:4 | G1:4. D2:8 F2:4 D2:4', kit: { ...ride, kick: 'o . o . o . o .', swish: 'x . x .', rim: '. | . | ..x. .x.. ..x. .xx. | ..x. .x.. ..x. .xx.' },
      rain: { hat: ['. | .... .... ..4. ....', '4... ..5. .... 4.3. | 5..3 .46. 5.24 3.52'].join(' | '), vol: [0.8, 1.1] }, street: { tomH: '. | .... .... .... ..5. | .... 5... .... .... | .', tomL: '. | . | .... .... 5... .... | .... ...4 .... ....', crash: '. | . | . | x... .... .... ....' },
      neon: held('Am | G | Abmaj7 | G7'), crowd: { congaH: '..x. ..xo ..x. ..xo', congaL: 'x... x... x... x..o', shaker: 'xoxo xoxo xoxo xoxo' }, canary2: at(4, { 1: 'r:2 E6{trill}:2' }),
    } },
  },
  intro: 'I',
  form: 'A A2 B P M D T',
});
