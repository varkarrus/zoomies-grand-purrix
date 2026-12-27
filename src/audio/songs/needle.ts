// Needle Drop: one record, four pressings, and whoever steps on a launch pad decides which of them goes on.
//
// It is one song in F minor that exists as funk, as something played on the contents of a kitchen by cats, as a chip and as house. All four have
// the same 24 bars, the same chords and the same holes, so any drums go with any band and any tune (that makes 64 songs; the author has met them all).
//   A  a riff that asks, stops, and answers itself        B  the chorus: the Zoomies motif leaning on its elbow, one step higher every time
//   C  somebody turns everything down                     D  the motif straight, on the way up; on the last beat the needle is lifted
// House is "the second song", the one behind the crossfader: its tune is not the riff but the motif itself, in letters as big as houses.
// On the last lap the record goes from 33 to 45, and so does this: a third faster, a fourth higher, everybody a chipmunk.
import { motif, rep, song } from '../sequencer.ts';

type Bar = [chord: string, root: string, fifth: string, seventh: string, high: string]; // what every band needs to know about a bar: the chord and four notes for the bass
const Fm: Bar = ['Fm7', 'F2', 'C2', 'Eb2', 'F3'], Bb: Bar = ['Bb9', 'Bb1', 'F2', 'Ab2', 'Bb2'], Db: Bar = ['Dbmaj7', 'Db2', 'Ab2', 'F2', 'Db3'], Eb: Bar = ['Eb6', 'Eb2', 'Bb2', 'G2', 'Eb3'];
const Db9: Bar = ['Db9', 'Db2', 'Ab2', 'B2', 'Db3'], C7: Bar = ['C7#9', 'C2', 'G2', 'Bb2', 'C3'], Ab: Bar = ['Ab6', 'Ab1', 'Eb2', 'C2', 'Ab2'], Bbm: Bar = ['Bbm9', 'Bb1', 'F2', 'Db2', 'Bb2'], Csus: Bar = ['C7sus4', 'C2', 'G2', 'F2', 'C3'];
const A = [Fm, Fm, Bb, Bb, Fm, Fm, Db9, C7], B = [Db, Eb, Fm, Fm, Db, Eb, Ab, C7], C = [Bbm, Fm, Bbm, Csus], D = [Db, Eb, Fm, C7];
const each = (bars: Bar[], f: (...b: [...Bar, number]) => string): string => bars.map((b, i) => f(...b, i)).join(' | ');
/** The last bar of D is a beat short: that beat is the drop. */
const drop = (bars: Bar[], f: (...b: [...Bar, number]) => string, last: string): string => `${each(bars.slice(0, 3), f)} | ${last}`;

// the tune
const riff = [
  'F5:8. Eb5:16 r:8 C5:8 Eb5^:8 F5:8 r:4', 'r:4 r:8 C5:16 Eb5:16 F5:8 Ab5:8 F5^:8 r:8',
  'F5:8. D5:16 r:8 Bb4:8 D5^:8 F5:8 r:4', 'r:4 r:8 C5:16 D5:16 F5:8 G5:8 F5^:8 r:8',
  'F5:8. Eb5:16 r:8 C5:8 Eb5^:8 F5:8 r:4', 'r:4 r:8 C5:16 Eb5:16 F5:8 Ab5:8 Bb5:8 C6!:8',
  'Bb5:8. Ab5:16 r:8 F5:8 Ab5:8 F5:8 Eb5:8 F5:8', 'Eb5:8. E5:16 r:8 G5:8 C5!^:4 r:4',
];
const chorus = [
  'C5:8 Eb5:8 F5!:4. Ab5:8 F5:8 Eb5:8', 'Eb5:8 F5:8 G5!:4. Bb5:8 G5:8 F5:8', 'Ab5:8 G5:8 F5:4. C5:8 Eb5:8 F5:8', 'Ab5:4 G5:8 F5:4. r:4',
  'C5:8 Eb5:8 F5!:4. Ab5:8 F5:8 Eb5:8', 'Eb5:8 F5:8 G5!:4. Bb5:8 C6:8 Bb5:8', 'C6!:4. Bb5:8 Ab5:4 Eb5:4', 'G5:4. F5:8 E5:4 r:4',
];
const hush = ['r:2 r:8 Db5:8 C5:8 Bb4:8', 'C5:2. r:4', 'r:2 r:8 Db5:8 Eb5:8 F5:8', 'G5:2. r:4'];
const climb = [motif('F4', 'minor', 'half'), 'C5 Eb5 F5 - Eb5 F5 Ab5 -', 'G5:8 Bb5:8 C6!:4 C6!^:4 r:4'];
// the tune of the second song
const big = [motif('F4', 'minor', 'bar').replace('Eb5 -', 'D5 -'), motif('F4', 'minor', 'bar').replace('C5 - - -', 'C5:2 E5:4 r:4')];
const bigChorus = ['F5:2 Ab5:4. G5:8', 'G5:2 Bb5:4. Ab5:8', 'Ab5:2 C6:4. Bb5:8', 'Ab5:2. r:4', 'F5:2 Ab5:4. G5:8', 'G5:2 Bb5:4. C6:8', 'C6:2 Bb5:4 Ab5:4', 'G5:2. r:4'];

// basses, sixteen steps to a bar
const slap = (_c: string, r: string, f: string, s: string, h: string, i: number): string => (i % 2 ? `${r}! . . ${r}^ . . ${s} ${r}^ . ${f} . ${h}!^ . ${s} ${f}^ .` : `${r}! . . ${r}^ . . ${h}!^ . . ${r}^ ${s} . ${f} . ${s} .`);
const slapWide = (_c: string, r: string, f: string, s: string, h: string): string => `${r}! - - ${r}^ . ${f} - . ${h}!^ . ${f}^ . ${s} - ${f} .`;
const oompah = (_c: string, r: string, f: string, s: string, _h: string, i: number): string => (i % 4 === 3 ? `${r}^:4 ${f}^:4 ${s}^:8 ${f}^:8 ${r}^:4` : `${r}^:4 r:4 ${f}^:4 r:8 ${s}^:8`);
const pulse = (_c: string, r: string, f: string, s: string, h: string): string => `${r} ${r} ${h} ${r} ${r} ${h} ${r} ${s} ${r} ${r} ${h} ${r} ${f} ${h} ${f} ${s}`;
const offbeat = (_c: string, r: string, _f: string, s: string, _h: string, i: number): string => (i % 2 ? `r:8 ${r}:8 r:8 ${r}:8 r:8 ${r}:8 r:8 ${s}:8` : `r:8 ${r}:8 r:8 ${r}:8 r:8 ${r}:8 r:16 ${r}^:16 ${r}:8`);
const long = (_c: string, r: string): string => `${r}:1`;
// chords
const chicken = (c: string): string => `. . *${c}? *${c}?^ *${c}!^ . *${c}?^ . . *${c}^ *${c}?^ . *${c}!^ . *${c}?^ *${c}^`;
const strut = (c: string, _r: string, _f: string, _s: string, _h: string, i: number): string => (i % 2 ? `*${c}!^ . . *${c}^ . . *${c}^ . . . *${c}^ . . *${c}!^ . .` : `*${c}!^ . . *${c}^ . . *${c}!^ . . *${c}^ . . *${c}^ . . .`);
const pah = (c: string): string => `r:4 *${c}^:4 r:4 *${c}^:8 *${c}?^:8`;
const stab = (c: string, _r: string, _f: string, _s: string, _h: string, i: number): string => (i % 2 ? `*${c}!:8. *${c}:16 r:8 *${c}:8 r:8 *${c}!:8 r:8 *${c}:8` : `*${c}!:8. *${c}:16 r:8 *${c}!:8. r:16 *${c}:8 *${c}:8 r:8`);
const whole = (c: string): string => `*${c}:1`;

const four = 'x...x...x...x...', fill = (n: number, usual: string, last: string): string => `${new Array(n - 1).fill(usual).join(' | ')} | ${last}`;

export default song({
  id: 'needle', title: 'Thirty-Three and a Third Lives',
  bpm: 110, swing: 0.55, swingOn: 16, key: 'F minor', space: 'club', reverb: 0.8, echo: { beats: 0.75, feedback: 0.38, tone: 2800 },
  versions: ['funk', 'cats', 'chip', 'house'], rush: 2 ** (5 / 12),
  tracks: {
    // DJ Scratchpost himself is on every pressing
    paw: { inst: 'scratch', vol: 0.34, stem: 'drums', pan: 0.3 },
    // funk
    kit: { kit: 'funk', vol: 0.75, version: 'funk' }, conga: { kit: 'hands', vol: 0.38, version: 'funk' },
    slap: { inst: 'slapBass', vol: 1.03, version: 'funk' }, clav: { inst: 'clav', vol: 0.48, pan: -0.35, version: 'funk', range: 'C4 C5', voicing: 'rootless', fx: { wah: 0.5 } },
    scratchy: { inst: 'funkGuitar', vol: 0.41, pan: 0.45, version: 'funk', range: 'Eb4 Eb5', voicing: 'rootless' }, keys: { inst: 'wurli', vol: 0.43, pan: 0.15, version: 'funk', range: 'C3 C5', voicing: 'rootless' },
    horn: { inst: 'trumpet', vol: 1.12, stem: 'lead', version: 'funk', pan: -0.08 }, tenor: { inst: 'sax', vol: 0.9, stem: 'lead', version: 'funk', oct: -1, pan: 0.16 },
    // the kitchen, and who lives there
    pots: { kit: 'kitchen', vol: 0.88, version: 'cats' }, box: { kit: 'toy', vol: 0.48, version: 'cats' },
    tuba: { inst: 'tuba', vol: 1.14, version: 'cats', gate: 0.7 }, wheeze: { inst: 'accordion', vol: 0.54, pan: -0.32, version: 'cats', range: 'C4 C5', voicing: 'triad' }, toes: { inst: 'pizzicato', vol: 0.7, pan: 0.38, version: 'cats', range: 'F3 F5', voicing: 'close' },
    wall: { inst: 'meowChoir', vol: 1.16, stem: 'lead', version: 'cats', oct: -1 }, diva: { inst: 'meow', vol: 0.84, stem: 'lead', version: 'cats', pan: 0.18 },
    // chip
    noise: { kit: 'chip', vol: 0.84, version: 'chip' },
    tri: { inst: 'chipTri', vol: 0.9, version: 'chip', oct: 1 }, arp: { inst: 'chipThin', vol: 0.34, pan: -0.38, version: 'chip', range: 'F3 F4', arp: { rate: 32, mode: 'up' } }, blips: { inst: 'chipSquare', vol: 0.26, pan: 0.38, version: 'chip', range: 'F4 F5', voicing: 'triad' },
    hero: { inst: 'chipPulse', vol: 1.03, stem: 'lead', version: 'chip', echo: 0.22 }, shadow: { inst: 'chipSquare', vol: 0.43, stem: 'lead', version: 'chip', oct: -1, pan: 0.3, late: 30 },
    // house
    box909: { kit: 'electro', vol: 0.95, version: 'house' },
    sub: { inst: 'synthBass', vol: 0.73, version: 'house', pump: 0.5, oct: 0 }, piano: { inst: 'piano', vol: 0.38, pan: -0.2, version: 'house', range: 'F3 Eb5', voicing: 'close', fx: { high: 2, low: -3 } }, haze: { inst: 'warmPad', vol: 0.34, pan: 0.2, version: 'house', pump: 0.7, voicing: 'open', range: 'C3 C5' },
    neon: { inst: 'superSaw', vol: 1.13, stem: 'lead', version: 'house', pump: 0.35, echo: 0.2 }, glide: { inst: 'sawLead', vol: 0.8, stem: 'lead', version: 'house' },
    // 45 rpm
    lasers: { inst: 'fmPluck', vol: 0.62, stem: 'final', pan: -0.25, echo: 0.3 }, bells: { kit: 'funk', vol: 0.62, stem: 'final', pan: 0.2 },
  },
  sections: {
    // The needle comes down. Somebody is trying out the record.
    I: { bars: 2, play: {
      paw: 'r:4 Eb4:8 Eb4:8 r:8 C4^:16 C4^:16 G4:8 r:8 | Eb4^:16 Eb4^:16 r:8 Eb4^:16 Eb4^:16 C4:8 r:2',
      kit: { kick: 'X....... ........ | X.....x. ........', snare: '. | ........ ..x.xxXX', hat: '. | x.x.x.x. x.......' },
      slap: 'F2!:4 r:2. | F2!:4 r:4 r:8 C2^:16 Eb2^:16 E2:8 F2^:8', clav: '*Fm7!^:4 r:2. | *Fm7!^:4 r:2 *C7#9!^:4', keys: '*Fm7!^:4 r:2. | *Fm7!^:4 r:2.',
    } },
    // The riff.
    A: { bars: 8, play: {
      paw: '. | . | . | r:2. C4:8 Eb4^:16 Eb4^:16 | . | . | . | r:2 r:8 G4^:16 G4^:16 Eb4:8 C4:8',
      kit: { kick: 'x..x ..x. .xx. ..x. | x..x ..x. ..x. .x..', snare: '.... X..o .o.. X..o | .... X..o .o.. X.oo', hat: 'x.xx x.xo x.xx x.x. | x.xx x.x. x.xx x...', ohat: '.... .... .... .... | .... .... .... ..x.' },
      conga: { congaH: '..x. ..x. ..x. ..xx', congaL: '.... ...x .... x...', shaker: 'xoxo xoxo xoxo xoxo' },
      slap: each(A, slap), clav: each(A, strut), scratchy: each(A, chicken), horn: riff, tenor: riff,
      pots: { kick: 'x... ..x. x... .... ', snare: '.... x... .... x..o', hat: 'x.xx x.xx x.xx x.xx', tomH: '. | ........ ......x. | . | ........ ....x...', tomM: '. | ........ .......x | . | ........ ......x.', rim: '..x. .... ..x. .x..', cow: '. | . | . | ........ ....x...' },
      box: { snare: '.... o..o .... o.oo', shaker: 'x.xo x.xo x.xo x.xo' },
      tuba: each(A, oompah), wheeze: each(A, pah), toes: each(A, (c, _r, _f, _s, _h, i) => (i % 2 ? `r:8 *${c}^:8 r:8 *${c}^:8 r:4 *${c}^:8 *${c}^:8` : `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`)), wall: riff, diva: ['.', '.', '.', '.', '.', '.', 'r:2. F5:4', 'r:2 G5{scoop}:4. r:8'],
      noise: { kick: 'x... ..x. x..x ....', snare: '.... x... .... x..o', hat: 'x.x. x.xx x.x. x.x.', ohat: '.... .... .... ..x.' },
      tri: each(A, pulse), arp: each(A, whole), blips: each(A, strut), hero: riff, shadow: riff,
      box909: { kick: four, clap: '....x.......x...', ohat: '..x. ..x. ..x. ..x.', hat: 'xo.o xo.o xo.o xo.o', rim: '...x ..x. ..x. ....' },
      sub: each(A, offbeat), piano: each(A, stab), haze: each(A, whole), neon: big, glide: { notes: big, vol: 0.8 },
      lasers: each(A, (_c, _r, _f, _s, _h, i) => ['F4 C5 F5 Ab5 C5 F5 Ab5 C6 Ab5 F5 C5 F5 Eb5 C5 Ab4 C5', 'C5 Eb5 F5 - C5 Eb5 Ab5 - G5 F5 Eb5 - C5 - - -', 'F4 D5 F5 Ab5 D5 F5 Ab5 C6 Ab5 F5 D5 F5 D5 C5 Ab4 D5', 'D5 F5 Ab5 - D5 F5 Ab5 - G5 F5 D5 - Bb4 - - -'][i % 4]).split(' | ').map((x, i) => (i === 6 ? 'F4 B4 Db5 F5 B4 Db5 F5 Ab5 F5 Db5 B4 F5 Eb5 Db5 B4 Ab4' : i === 7 ? 'G4 Bb4 E5 G5 Bb4 E5 G5 Bb5 G5 E5 Bb4 G4 C5 - - -' : x)),
      bells: { tamb: 'xoXo xoXo xoXo xoXo', cow: 'x..x ..x. ..x. x...' },
    } },
    // The chorus.
    B: { bars: 8, play: {
      paw: '. | . | . | r:2 r:8 Eb4:8 G4^:16 G4^:16 C4:8 | . | . | . | r:2. G4^:16 G4^:16 Eb4^:16 C4^:16',
      kit: { kick: 'x..x ..x. x.x. .... | x..x ..x. ..xx ..x.', snare: '.... X..o .... X..o', ohat: '..x. ..x. ..x. ..x.', hat: 'x..o x..o x..o x..o', crash: fill(4, '.', '.').replace('.', 'x...............') },
      conga: { congaH: '..x. ..x. ..x. ..xx', congaL: '.... ...x .... x...', tamb: '.... x... .... x...' },
      slap: each(B, slapWide), clav: each(B, strut), scratchy: each(B, chicken), keys: each(B, whole), horn: chorus, tenor: chorus,
      pots: { kick: 'x... x... x... x...', snare: '..x. ..x. ..x. ..x.', hat: 'x.xx x.xx x.xx x.xx', bell: 'x............... | .', tomH: '. | ........ ....x.x.', tomL: '. | ........ .....x.x', ohat: '.... x... .... x...' },
      box: { snare: '.... x..o .... x.oo', shaker: 'x.xo x.xo x.xo x.xo' },
      tuba: each(B, (_c, r, f, s, _h, i) => (i % 2 ? `${r}^:4 ${f}^:4 ${r}^:4 ${s}^:8 ${f}^:8` : `${r}^:4 ${f}^:4 ${r}^:4 ${f}^:4`)), wheeze: each(B, (c) => `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`), toes: { notes: each(B, (c) => `*${c}:4 r:4 *${c}:4 r:4`), vol: 0.9 },
      wall: chorus, diva: { notes: [chorus[0], chorus[1], '.', 'r:2. C6{fall}:4', chorus[4], chorus[5], '.', 'r:2. C6{fall}:4'], vol: 0.8 },
      noise: { kick: 'x... x... x... x...', snare: '.... x... .... x.xx', hat: 'xxxx xxxx xxxx xxxx', crash: 'x............... | . | . | .', tomH: '. | . | . | ........ ....xx..', tomL: '. | . | . | ........ ......xx' },
      tri: each(B, pulse), arp: each(B, whole), blips: { notes: each(B, (c) => `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`), vol: 1.1 }, hero: chorus, shadow: chorus,
      box909: { kick: four, clap: '....x.......x...', ohat: '..x. ..x. ..x. ..x.', hat: 'xoxo xoxo xoxo xoxo', crash: 'x............... | . | . | .', snare: '. | . | . | ............x.xx' },
      sub: each(B, offbeat), piano: { notes: each(B, stab), vol: 1.1 }, haze: { notes: each(B, whole), vol: 1.15 }, neon: bigChorus, glide: { notes: bigChorus, vol: 0.8 },
      lasers: ['F4 Ab4 C5 F5 Ab4 C5 F5 Ab5 C5 F5 Ab5 C6 Ab5 F5 C5 Ab4', 'G4 Bb4 Eb5 G5 Bb4 Eb5 G5 Bb5 Eb5 G5 Bb5 C6 Bb5 G5 Eb5 Bb4', 'C5 Eb5 F5 - C5 Eb5 Ab5 - G5 F5 Eb5 - C5 - - -', 'Ab4 C5 Eb5 F5 C5 Eb5 F5 Ab5 Eb5 F5 Ab5 C6 Ab5 F5 Eb5 C5', 'F4 Ab4 C5 F5 Ab4 C5 F5 Ab5 C5 F5 Ab5 C6 Ab5 F5 C5 Ab4', 'G4 Bb4 Eb5 G5 Bb4 Eb5 G5 Bb5 Eb5 G5 Bb5 C6 Bb5 G5 Eb5 Bb4', 'Ab4 C5 Eb5 G5 C5 Eb5 G5 Ab5 Eb5 G5 Ab5 C6 Ab5 G5 Eb5 C5', 'G4 Bb4 C5 E5 Bb4 C5 E5 G5 C5 E5 G5 Bb5 C6 - - -'],
      bells: { tamb: 'xoXo xoXo xoXo xoXo', cow: 'x... x... x... x...' },
    } },
    // A paw on the volume.
    C: { bars: 4, play: {
      paw: 'r:4 Eb4:8 C4:8 r:2 | . | r:4 Eb4:8 C4:8 r:2 | r:2 C4^:16 Eb4^:16 G4^:16 Eb4^:16 C5:8 G4:8',
      kit: { kick: 'x....... ..x..... | x....... ..x..... | x....... ..x..... | x...x... x.x.x.xx', rim: '.... x..o .... x...', hat: 'x.o. x.o. x.o. x.o.', snare: '. | . | . | ........ ..x.xxxX' }, conga: { congaH: '..x. ..xx .... ..xx', congaL: '.... .... ..x. x...' },
      slap: { notes: each(C, (_c, r, f, _s, h) => `${r}:4. ${h}^:8 r:8 ${f}:8 ${h}^:8 r:8`), vol: 0.9 }, keys: { notes: each(C, whole), vol: 1.3 }, scratchy: { notes: each(C, chicken), vol: 0.7 }, horn: { notes: hush, vol: 0.8 }, tenor: hush,
      pots: { kick: 'x....... x.......', rim: '..x. x..x ..x. x...', bell: '........ ....x...', tomH: '. | . | . | xx...... xx......', tomM: '. | . | . | ..xx.... ..xx....', tomL: '. | . | . | ....xx.. ....xxxx' }, box: { shaker: 'x.o. x.o. x.o. x.o.', snare: '.... o... .... o...' },
      tuba: each(C, (_c, r, f) => `${r}:4. ${f}^:8 ${r}:4 r:4`), wheeze: { notes: each(C, whole), vol: 0.7 }, toes: { notes: each(C, (c) => `r:8 *${c}^:8 r:4 r:8 *${c}^:8 r:4`), vol: 0.9 }, wall: hush, diva: { notes: ['.', 'r:2 C5{scoop}:4 r:4', '.', '.'], vol: 1 },
      noise: { kick: 'x....... x....... | x....... x....... | x....... x....... | x...x... x.x.x.xx', snare: '.... x... .... x... | % | % | ....x... xxxxxxxx', hat: 'x.x. x.x. x.x. x.x.' },
      tri: each(C, (_c, r, f, _s, h) => `${r} - . ${h} . . ${r} . ${f} - . ${h} . . ${f} .`), arp: { notes: each(C, whole), vol: 1.25 }, hero: { notes: hush, vol: 0.9 }, shadow: hush,
      box909: { clap: '....x.......x...', hat: '..x. ..x. ..x. ..x.', kick: '. | . | . | x...x...x.x.xxxx', shaker: 'xoxo xoxo xoxo xoxo' },
      sub: { notes: each(C, long), vol: 0.9 }, piano: { notes: each(C, stab), vol: 0.75, cut: [900, 1600, 3000, 9000] }, haze: { notes: each(C, whole), vol: 1.5 }, neon: { notes: hush, vol: 0.75, cut: [1500, 2500, 5000, 12000] }, glide: hush,
      lasers: { notes: rep(4, 'C5^ . . C5^ . . C5^ . . . C5^ . C5^ . . .'), vol: [0.4, 1] }, bells: { tamb: 'x.o. x.o. x.o. x.o.' },
    } },
    // Up, up, up, and off with the needle.
    D: { bars: 4, play: {
      paw: '. | . | r:2. C4:8 Eb4:8 | G4^:16 G4^:16 Eb4:8 G4^:16 G4^:16 Eb4:8 C5:4 r:4',
      kit: { kick: 'x...x... x...x... | x...x... x...x... | x.x.x.x. x.x.x.x. | x.x.x.x. X.......', snare: '....X... ....X... | ....X... ....X..o | ..x...x. ..x...x. | xxxxxxxx X.......', ohat: '..x. ..x. ..x. ..x. | % | % | ..x. ..x. .... ....', hat: 'x... x... x... x... | % | % | x... x... .... ....' }, conga: { tamb: 'x.x. x.x. x.x. x.x. | % | % | xxxx xxxx x... ....' },
      slap: drop(D, slapWide, 'C2! . C2^ C2^ E2! . E2^ E2^ G2! . C3!^ . . . . .'), clav: drop(D, strut, '*C7#9^:8 *C7#9^:8 *C7#9^:8 *C7#9^:8 *C7#9!!^:4 r:4'), scratchy: drop(D, chicken, '*C7^:8 *C7^:8 *C7^:8 *C7^:8 *C7!!^:4 r:4'), keys: drop(D, whole, '*C7#9:2 *C7#9!^:4 r:4'), horn: climb, tenor: climb,
      pots: { kick: 'x...x... x...x... | % | x.x.x.x. x.x.x.x. | x.x.x.x. X.......', snare: '..x...x. ..x...x. | % | % | xxxxxxxx X.......', ohat: '....x... ....x... | % | % | .', tomH: '. | . | . | x...x... ........', tomL: '. | . | . | ..x...x. X.......', crash: '. | . | . | ........ X.......' }, box: { shaker: 'xoxo xoxo xoxo xoxo | % | % | xxxx xxxx .... ....' },
      tuba: drop(D, (_c, r, f) => `${r}^:4 ${f}^:4 ${r}^:4 ${f}^:4`, 'C2^:8 C2^:8 E2^:8 E2^:8 G2!^:4 r:4'), wheeze: drop(D, (c) => `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`, '*C7:2 *C7!^:4 r:4'), toes: drop(D, whole, 'C4 E4 G4 Bb4 C5 E5 G5 Bb5 C6!^ . . . . . . .'), wall: climb, diva: ['.', '.', climb[1], climb[2]],
      noise: { kick: 'x...x... x...x... | % | x.x.x.x. x.x.x.x. | x.x.x.x. X.......', snare: '....x... ....x... | % | ..x...x. ..x...x. | xxxxxxxx X.......', hat: 'xxxx xxxx xxxx xxxx | % | % | xxxx xxxx .... ....' },
      tri: drop(D, pulse, 'C2 C3 C2 C3 E2 E3 E2 E3 G2 G3 C3! - . . . .'), arp: drop(D, whole, '*C7:2 *C7:4 r:4'), blips: drop(D, (c) => `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`, '*C7^:8 *C7^:8 *C7^:8 *C7^:8 *C7!^:4 r:4'), hero: climb, shadow: climb,
      box909: { kick: `${four} | ${four} | x.x.x.x.x.x.x.x. | xxxxxxxxX.......`, snare: '. | ........x...x... | ..x...x...x.x.x. | xxxxxxxxX.......', ohat: '..x. ..x. ..x. ..x. | % | % | .', clap: '....x.......x... | % | % | ....x...X.......' },
      sub: drop(D, offbeat, 'C2^ C2^ C2^ C2^ E2^ E2^ G2^ G2^ C3! . . . . . . .'), piano: drop(D, stab, '*C7^:8 *C7^:8 *C7^:8 *C7^:8 *C7!!^:4 r:4'), haze: { notes: drop(D, whole, '*C7:2. r:4'), cut: [700, 1400, 3000, 9000], vol: 1.2 }, neon: climb, glide: climb,
      lasers: ['C4 F4 Ab4 C5 Eb5 F5 Ab5 C6', 'Eb4 G4 Bb4 Eb5 G4 Bb4 Eb5 G5', 'F4 Ab4 C5 F5 Ab4 C5 F5 Ab5 C5 F5 Ab5 C6 F5 Ab5 C6 Eb6', 'C6 G5 E5 C5 C6 G5 E5 C5 C6!^ . . . . . . .'], bells: { tamb: 'xoXo xoXo xoXo xoXo | % | % | XXXX XXXX X... ....', cow: 'x.x. x.x. x.x. x.x. | % | % | x.x. x.x. x... ....' },
    } },
  },
  intro: 'I',
  form: 'A B C D',
});
