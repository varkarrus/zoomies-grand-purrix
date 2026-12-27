// Time Flies: one tune, three times.
//
// It has five notes, because that is how many holes there are in a bone flute. In the stone age (stone) nobody has invented chords yet: a drone,
// logs, and somebody hitting one stone with another. Today (park) the same tune is played by a brass band on a Sunday, with all the chords it
// always deserved. The day after tomorrow (future) it runs on electricity. The three run in step, second for second, and the hole in time that
// a cat jumps through moves the faders. 120 beats a minute: every other beat is one second, and you can hear a clock count them.
//   I  ten seconds of museum at night: the clock, a celesta that already knows the end (the Zoomies motif), and a very large fly
//   A  the tune        B  the Zoomies motif, and what it answers        C  only the clock, and somebody thinking        D  a flight of stairs
import { harmony, motif, song } from '../sequencer.ts';

const key = 'Db major';
export const tune = [
  'Db5:4 Db5:8 Eb5:8 F5:4 Ab4:4', 'Bb4:4 Db5:8 Eb5:8 Db5:2', 'Db5:4 Db5:8 Eb5:8 F5:4 Ab5:4', 'Eb5:2. r:4',
  'F5:4 F5:8 Eb5:8 Db5:4 Bb4:4', 'Db5:4 Bb4:8 Ab4:8 Bb4:2', 'Ab4:4 Bb4:8 Db5:8 Eb5:4 F5:8 Eb5:8', 'Db5:2. r:4',
];
const chords = '*Db:1 | *Gb:2 *Db/F:2 | *Db:2 *Bbm7:2 | *Ab7:1 | *Bbm:1 | *Gb:1 | *Ebm7:2 *Ab7:2 | *Db:1';
export const refrain = [motif('Db4', 'major', 'bar'), 'Ab4 Bb4 Db5 -', 'Ab4 Bb4 Ab5 -', 'F5:4 Eb5:4 Db5:8 Bb4:8 Eb5:4', 'Db5:2. r:4'];
const chordsB = '*Gb:1 | *Db/F:1 | *Ebm7:1 | *Ab7:1 | *Gb:1 | *Bbm7:1 | *Ebm7:2 *Ab7:2 | *Db:1';
const thought = ['F5:2 Db5:4 Bb4:4', 'Ab4:2. r:4', 'Bb4:2 Db5:4 F5:4', 'Eb5:2. r:4'], chordsC = '*Bbm7:1 | *Fm7:1 | *Gbmaj7:1 | *Ab7:1';
const stairs = ['Ab4 Bb4 Db5 Eb5', 'Bb4 Db5 Eb5 F5', 'Db5 Eb5 F5 Ab5', 'Bb5!:2 Ab5!^:4 r:4'], chordsD = '*Db:1 | *Gb:1 | *Bbm7:1 | *Ab7:2 *Ab7!^:4 r:4';

/** What a flute player does when he is pleased with himself: a hop from the note above before the long ones. */
const pleased = (bars: string[]): string[] => bars.map((b) => b.replace(/^Db5:4/, '(Eb5)Db5:4').replace(/^F5:4/, '(Ab5)F5:4').replace('Eb5:2.', '(F5)Eb5{vib}:2.').replace('Db5:2.', '(Eb5)Db5{vib}:2.').replace('Ab4:2', 'Ab4{scoop}:2'));
/** Oom and pah, two of each to a bar: `o` = where the tuba goes, two notes for every bar. */
const oom = (o: string): string => o.split('|').map((b) => { const [x, y] = b.trim().split(/\s+/); return `${x}^:4 r:4 ${y}^:4 r:4`; }).join(' | ');
const pahs = (c: string): string => c.replace(/:1/g, '').split('|').map((b) => { const [x, y = x] = b.trim().split(/\s+/).map((z) => z.replace(/:2$/, '')); return `r:4 ${x}^:4 r:4 ${y}^:4`; }).join(' | ');
/** Sixteen steps of electricity on one or two roots. */
const volts = (o: string): string => o.split('|').map((b) => b.trim().split(/\s+/).map((n, _, l) => { const up = n.replace(/\d/, (d) => String(Number(d) + 1)), four = `${n} ${n} ${up} ${n}`; return l.length > 1 ? `${four} ${four}` : `${four} ${four} ${n} ${up} ${n} ${n} ${up} ${n} ${up} ${n}`; }).join(' ')).join(' | ');
const rootsA = 'Db2 | Gb2 F2 | Db2 Bb1 | Ab1 | Bb1 | Gb1 | Eb2 Ab1 | Db2', rootsB = 'Gb1 | F1 | Eb2 | Ab1 | Gb1 | Bb1 | Eb2 Ab1 | Db2';
/** The clock. A second is a tick and a tock. */
const clock = { woodH: 'x...', woodL: '..x.' };

export default song({
  id: 'time', title: 'Second Hand Tune',
  bpm: 120, key, space: 'hall', reverb: 0.75, echo: { beats: 0.75, feedback: 0.4, tone: 3400 },
  versions: ['stone', 'park', 'future'],
  tracks: {
    // the museum, and its clock, which goes on through all the ages
    clock: { kit: 'brush', vol: 1.1, stem: 'music', rev: 0.3 }, night: { inst: 'celesta', vol: 0.96, stem: 'lead', rev: 0.4 }, fly: { inst: 'violin', vol: 0.32, stem: 'music', pan: -0.7 }, hole: { inst: 'riser', vol: 0.55 }, dark: { inst: 'bowedBass', vol: 0.45 },
    // forty thousand years ago
    logs: { kit: 'logs', vol: 1.1, version: 'stone', fx: { high: 4 } }, slit: { kit: 'logs', vol: 0.94, stem: 'music', version: 'stone', pan: -0.12 },
    trunk: { inst: 'marimba', vol: 0.55, version: 'stone', pan: 0.2 }, hum: { inst: 'choirOoh', vol: 0.37, version: 'stone' }, boing: { inst: 'jawHarp', vol: 0.3, version: 'stone', pan: 0.35 },
    bone: { inst: 'boneFlute', vol: 1.68, stem: 'lead', version: 'stone' }, bone2: { inst: 'boneFlute', vol: 0.84, stem: 'lead', version: 'stone', pan: 0.45 },
    // Sunday
    march: { kit: 'orchestra', vol: 0.77, version: 'park' },
    tuba: { inst: 'tuba', vol: 0.87, version: 'park' }, horns: { inst: 'horn', vol: 0.5, version: 'park', pan: -0.35, range: 'Ab3 Ab4', voicing: 'triad' }, bone3: { inst: 'trombone', vol: 0.55, version: 'park', pan: 0.3 }, reeds: { inst: 'clarinet', vol: 0.42, version: 'park', pan: 0.45 }, bells: { inst: 'glockenspiel', vol: 0.34, version: 'park', pan: -0.4 },
    euphonium: { inst: 'trombone', vol: 1, stem: 'lead', version: 'park', oct: -1, pan: 0.1 },
    cornet: { inst: 'trumpet', vol: 1.02, stem: 'lead', version: 'park', pan: -0.06 }, cornet2: { inst: 'trumpet', vol: 0.55, stem: 'lead', version: 'park', pan: 0.22 },
    // the day after tomorrow
    machine: { kit: 'electro', vol: 0.87, version: 'future' },
    volt: { inst: 'synthBass', vol: 0.82, version: 'future', pump: 0.35 }, glitter: { inst: 'fmPluck', vol: 0.42, version: 'future', pan: -0.35, echo: 0.3, range: 'Ab3 Ab4', arp: { rate: 16, mode: 'updown', octaves: 2 } }, sky: { inst: 'superSaw', vol: 0.34, version: 'future', pan: 0.1, pump: 0.6, voicing: 'open', range: 'Db3 Db5' },
    robot: { inst: 'squareLead', vol: 1.19, stem: 'lead', version: 'future', echo: 0.22 }, choir: { inst: 'synthBrass', vol: 0.66, stem: 'lead', version: 'future', pan: 0.15 },
    // the last lap is in the future, unless somebody goes home the other way
    rush: { inst: 'chipPulse', vol: 1.23, stem: 'final', version: 'future', pan: 0.35, echo: 0.2 }, sparks: { kit: 'electro', vol: 0.91, stem: 'final', version: 'future', pan: -0.2 },
    teeth: { kit: 'logs', vol: 1.36, stem: 'final', version: 'stone', pan: -0.25 }, bird: { inst: 'ocarina', vol: 1.6, stem: 'final', version: 'stone', pan: 0.35 },
  },
  sections: {
    // Closed on Mondays, and at night.
    I: { bars: 5, play: {
      clock: clock, dark: 'Db2:1 | -:1 | -:1 | Gb1:1 | Ab1:1',
      night: ['.', motif('Db5', 'major', 'bar').split(' | ').slice(0, 3).join(' | '), 'Ab5:4 r:2.'], fly: { notes: 'r:2 Ab4{trill1}:2 | r:1 | Bb4{trill1}:4 Ab4{trill1}:2. | r:2 C5{trill1}:2 | Db5{trill1}:4 Eb5{trill1} F5{trill1} Ab5{trill1}', pan: [-1, 1, -0.6, 0.8, 0] },
      hole: '. | . | . | . | Db7:1', logs: { ohat: '. | . | . | ....x... | x.x.x.x.', tomL: '. | . | . | . | ..x...xx', tomH: '. | . | . | . | .....x.x' },
    } },

    A: { bars: 8, play: {
      logs: { kick: 'x..x..x. | x..x..x. | x..x..x. | x..x.x.x', snare: '..x...x. | ..x...x. | ..x...x. | ..x..xx.', ohat: 'xoxo xoxo', clap: '. | . | . | ....x.x.' },
      slit: { tomL: 'x..x..x. | x..x..x. | x..x..x. | x..x....', tomM: '.x..x..x', tomH: '..x..x.. | ..x..x.. | ..x..x.. | ..x..x.x', woodH: '. | . | . | ......x.' },
      trunk: 'Db3^:4. Ab2^:4. Db3^:4 | Gb2^:4. Ab2^:4. Db3^:4 | Db3^:4. Ab2^:4. Db3^:4 | Ab2^:4. Ab2^:4. Bb2^:4 | Bb2^:4. Ab2^:4. Bb2^:4 | Gb2^:4. Ab2^:4. Gb2^:4 | Ab2^:4. Bb2^:4. Ab2^:4 | Db3^:4. Ab2^:4. Db3^:4',
      hum: 'Db3+Ab3:1 | -:1 | -:1 | Ab3+Eb4:2. r:4 | Db3+Bb3:1 | -:1 | Ab3+Eb4:1 | Db3+Ab3:2. r:4', boing: 'Db3!:4. Db3:4. Db3:4', bone: pleased(tune),
      bone2: ['.', '.', '.', 'r:2 r:8 Bb5^:8 Ab5^:8 F5^:8', '.', '.', '.', 'r:2 r:8 Ab5^:8 Bb5^:8 Ab5^:8'],
      march: { kick: 'x.x.', snare: '..o. x.oo ..o. x.oo | ..o. x.oo ..o. x.oo | ..o. x.oo ..o. x.oo | ..o. x.oo x.xx xxxx', crash: 'x... | . | . | .' },
      tuba: oom('Db2 Ab1 | Gb2 F2 | Db2 Bb1 | Ab1 Eb2 | Bb1 F2 | Gb2 Db2 | Eb2 Ab1 | Db2 Ab1'), horns: pahs(chords),
      bone3: 'r:1 | r:1 | r:1 | r:4 Ab3:8 Bb3:8 C4:4 Ab3:4 | Db4:2 F3:2 | Gb3:2 Bb3:2 | Bb3:2 Ab3:4 Gb3:4 | F3:4 r:8 Ab3:8 Ab3^:4 r:4', reeds: ['.', '.', '.', 'r:4 Eb5:8 F5:8 Gb5:8 Ab5:8 Bb5:8 C6:8', '.', '.', '.', 'r:4 Db6:8 C6:8 Bb5:8 Ab5:8 Gb5:8 Eb5:8'],
      cornet: tune, cornet2: ['.', '.', '.', '.', ...tune.slice(4).map((b) => harmony(b, key, -2))],
      machine: { kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'x.xo x.xo x.xo x.xo', ohat: '..x. ..x. ..x. ..x.', tomH: '. | . | . | ........ ..x.x...', tomL: '. | . | . | ........ ......xx' },
      volt: volts(rootsA), glitter: chords, sky: { notes: chords, vol: 0.85 }, robot: tune, choir: { notes: ['.', '.', '.', 'r:4 Ab4^:8 Ab4^:8 C5^:4 Eb5^:4', '.', '.', '.', 'r:4 Ab4^:8 Ab4^:8 F5!^:4 r:4'], vol: 1.1 },
      rush: ['Ab5 Bb5 Db6 - Ab5 Bb5 F6 - Eb6 Db6 Bb5 - Ab5 - - -', 'Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 Bb5 F5 Ab5 Db6 Ab5 F5 Ab5 Db6 Ab5', 'Ab5 Bb5 Db6 - Ab5 Bb5 F6 - Eb6 Db6 Bb5 - Ab5 - - -', 'Eb5 Ab5 C6 Eb6 C6 Ab5 Eb5 Ab5 C6 Eb6 C6 Ab5 Gb5 Eb5 C5 Eb5', 'F5 Bb5 Db6 F6 Db6 Bb5 F5 Bb5 Db6 F6 Db6 Bb5 F5 Bb5 Db6 Bb5', 'Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 F6 Db6 Bb5 Gb5 Bb5', 'Eb5 Gb5 Bb5 Db6 Bb5 Gb5 Eb5 Gb5 Ab5 C6 Eb6 C6 Gb5 Ab5 C6 Eb6', 'Ab5 Bb5 Db6 - Ab5 Bb5 F6 - Db6 - - - Db5 Eb5 F5 Ab5'],
      sparks: { tamb: 'xoXo xoXo xoXo xoXo', snare: '.... .... .... .... | .... .... .... ..xx' },
      teeth: { shaker: 'xoXo xoXo xoXo xoXo', clap: '....3.......3...' }, bird: ['r:2 Ab5^:8 Bb5^:8 Db6^:4', 'r:2 Db6^:8 Bb5^:8 Ab5^:4', 'r:2 Ab5^:8 Bb5^:8 Db6^:4', 'Ab5:8 Bb5 Db6 Eb6 Db6 Bb5 Ab5:4', 'r:2 Bb5^:8 Db6^:8 Bb5^:4', 'r:2 Ab5^:8 Bb5^:8 Db6^:4', 'r:2 Eb6^:8 Db6^:8 Bb5^:4', 'Db6:8 Bb5 Ab5 Bb5 Db6^:4 r:4'],
    } },

    // The motif. The stone age claps along, the band brings the big bass drum.
    B: { bars: 8, play: {
      logs: { kick: 'x.x. x.x.', snare: '..x. ..x. | ..x. ..x. | ..x. ..x. | ..x. .xxx', ohat: 'xoxo xoxo', clap: '..x. ..x.' }, slit: { tomL: 'x..x..x.', tomM: '.x..x..x', tomH: '..x..x..', woodL: '....x... | ......x.', woodH: '......x. | ....x...' },
      trunk: 'Gb2^ Db3^ Gb2^ Db3^ | Db3^ Ab2^ Db3^ Ab2^ | Eb3^ Bb2^ Eb3^ Bb2^ | Ab2^ Eb3^ Ab2^ Eb3^ | Gb2^ Db3^ Gb2^ Db3^ | Bb2^ F3^ Bb2^ F3^ | Eb3^ Bb2^ Ab2^ Eb3^ | Db3^ Ab2^ Db3^ r',
      hum: { notes: 'Db3+Bb3:1 | Db3+Ab3:1 | Eb3+Bb3:1 | Eb3+Ab3:1 | Db3+Bb3:1 | Db3+Bb3:1 | Eb3+Ab3:1 | Db3+Ab3:2. r:4', vol: 1.2 }, boing: 'Db3!:4. Db3:4. Db3:4', bone: pleased(refrain), bone2: { notes: ['r:2 r:8 Ab5^ Bb5^ Ab5^', 'r:2 r:8 Ab5^ Bb5^ Db6^', 'r:2 r:8 Bb5^ Ab5^ F5^', 'r:4 Ab5:8 Bb5 Ab5 F5 Eb5:4', 'r:2 r:8 Ab5^ Bb5^ Ab5^', 'r:2 r:8 Bb5^ Db6^ Bb5^', '.', 'r:4 Ab5:8 Bb5 Db6^:4 r:4'], vol: 0.9 },
      march: { kick: 'x.x.', snare: '..o. x.oo ..o. x.oo | ..o. x.oo ..o. x.xx', crash: 'x... | . | . | .', ohat: '. x . x' },
      tuba: oom('Gb2 Db2 | F2 Ab1 | Eb2 Bb1 | Ab1 Eb2 | Gb2 Db2 | Bb1 F2 | Eb2 Ab1 | Db2 Db2'), horns: { notes: pahs(chordsB), vol: 1.1 }, bells: { notes: refrain, oct: 1 },
      bone3: 'Bb3:2 Gb3:2 | Ab3:2 F3:4 Ab3:4 | Gb3:2 Bb3:2 | C4:4 Bb3:8 Ab3:8 Gb3:4 Eb3:4 | Gb3:2 Bb3:2 | Db4:2 Bb3:4 Ab3:4 | Gb3:2 Gb3:4 C4:4 | Ab3:4 Ab3:8 Ab3:8 F3^:4 r:4',
      reeds: ['r:4 r:8 Db6:8 Bb5:8 Db6:8 Gb5:8 Bb5:8', 'r:4 r:8 Db6:8 Ab5:8 Db6:8 F5:8 Ab5:8', 'r:4 r:8 Db6:8 Bb5:8 Gb5:8 Eb5:8 Gb5:8', 'Ab5:8 Bb5:8 C6:8 Db6:8 Eb6{trill}:4 r:4', 'r:4 r:8 Db6:8 Bb5:8 Db6:8 Gb5:8 Bb5:8', 'r:4 r:8 Db6:8 Bb5:8 F5:8 Bb5:8 Db6:8', 'Bb5:8 Gb5:8 Eb5:8 Gb5:8 Ab5:8 C6:8 Eb6:8 C6:8', 'Db6{trill}:2 Db6^:4 r:4'],
      cornet: refrain, cornet2: harmony(refrain, key, -2),
      machine: { kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'xoxo xoxo xoxo xoxo', ohat: '..x. ..x. ..x. ..x.', crash: 'x............... | . | . | .', snare: '. | . | . | ........ ..x.x.xx' }, volt: volts(rootsB), glitter: chordsB, sky: { notes: chordsB, vol: 1.1 }, robot: refrain, choir: { notes: refrain, vol: 1 },
      rush: ['Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 F6 Db6 Bb5 Gb5 Bb5', 'F5 Ab5 Db6 Ab5 F5 Ab5 Db6 Ab5 F5 Ab5 Db6 F6 Db6 Ab5 F5 Ab5', 'Eb5 Gb5 Bb5 Db6 Bb5 Gb5 Eb5 Gb5 Bb5 Db6 Eb6 Db6 Bb5 Gb5 Eb5 Gb5', 'Ab5 C6 Eb6 C6 Ab5 C6 Eb6 C6 Gb5 Ab5 C6 Eb6 Gb6 Eb6 C6 Ab5', 'Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 Bb5 Gb5 Bb5 Db6 F6 Db6 Bb5 Gb5 Bb5', 'F5 Bb5 Db6 F6 Db6 Bb5 F5 Bb5 Db6 F6 Ab6 F6 Db6 Bb5 F5 Bb5', 'Eb5 Gb5 Bb5 Db6 Eb6 Db6 Bb5 Gb5 Ab5 C6 Eb6 Gb6 Eb6 C6 Ab5 C6', 'Ab5 Bb5 Db6 - Ab5 Bb5 F6 - Db6 - - - r r r r'],
      sparks: { tamb: 'xoXo xoXo xoXo xoXo', cow: '..x. ..x. ..x. ..x.' }, teeth: { shaker: 'xoXo xoXo xoXo xoXo', clap: '....3.......3...' }, bird: ['Db6:8 Bb5 Ab5 Bb5 Db6:4 r:4', 'Db6:8 Ab5 F5 Ab5 Db6:4 r:4', 'Eb6:8 Db6 Bb5 Db6 Eb6:4 r:4', 'Eb6:8 Db6 Bb5 Ab5 Bb5 Db6 Eb6:4', 'Db6:8 Bb5 Ab5 Bb5 Db6:4 r:4', 'F6:8 Db6 Bb5 Db6 F6:4 r:4', 'Eb6:8 Db6 Bb5 Ab5 Eb6 Db6 Bb5 Ab5', 'Db6:8 Ab5 Bb5 Db6 F6^:4 r:4'],
    } },

    // One second. Two seconds. Three.
    C: { bars: 4, play: {
      clock: clock, logs: { ohat: 'o... o...', kick: 'x....... | . | x....... | ....x.xx' }, slit: { tomL: 'x....... | x..x....', tomH: '...x.... | ......x.', woodH: '......x. | ....x...' }, hum: { notes: 'Bb3+F4:1 | Ab3+Eb4:1 | Gb3+Db4:1 | Ab3+Eb4:1', vol: 1.2 }, boing: { notes: 'Db3:2 r:2', vol: 0.8 }, bone: { notes: pleased(thought), vol: 0.9 }, bone2: ['.', 'r:2 Ab5{scoop}:4. r:8', '.', 'r:2 Bb5{scoop}:8 Ab5:4 r:8'],
      march: { kick: 'o... o... | . | o... o... | ....x.x.', snare: '. | . | . | ........ ..x.xxxX' }, tuba: { notes: 'Bb1:2. r:4 | F2:2. r:4 | Gb2:2. r:4 | Ab1:2 Eb2:4 r:4', vol: 0.8 }, horns: { notes: chordsC, vol: 0.7 }, bells: { notes: 'r:2 F6:4 r:4 | r:2 C6:4 r:4 | r:2 Bb5:4 r:4 | r:2 Eb6:4 r:4' }, euphonium: thought, reeds: { notes: '. | r:4 F5:8 Ab5:8 C6:4 r:4 | . | r:4 C6:8 Bb5:8 Ab5:8 Gb5:8 Eb5:4', vol: 0.9 },
      machine: { rim: 'x...x...x...x...', kick: '. | . | . | x...x...x.x.xxxx' }, volt: { notes: 'Bb1:1 | F1:1 | Gb1:1 | Ab1:1', vol: 0.8 }, glitter: { notes: chordsC, vol: 1.2 }, sky: { notes: chordsC, vol: 1.3 }, robot: { notes: thought, vol: 0.85 },
      rush: { notes: 'Bb5^ . . . F5^ . . . Db6^ . . . F5^ . . . | Ab5^ . . . F5^ . . . C6^ . . . F5^ . . . | Bb5^ . . . Gb5^ . . . Db6^ . . . F6^ . . . | Ab5 C6 Eb6 C6 Ab5 C6 Eb6 C6 Gb5 Ab5 C6 Eb6 Gb6 Eb6 C6 Ab5', vol: 0.8 }, sparks: { tamb: 'x.o. x.o. x.o. x.o.' }, teeth: { shaker: 'x.o. x.o. x.o. x.o.' }, bird: '. | r:2 Db6^:8 Bb5^:8 Ab5^:4 | . | r:2 Ab5^:8 Bb5^:8 Db6^:4',
    } },

    // Up the stairs. On the last beat there is no floor.
    D: { bars: 4, play: {
      logs: { kick: 'x.x.x.x. | x.x.x.x. | xxxxxxxx | xxxxX...', snare: '..x...x. | ..x...x. | .x.x.x.x | xxxxX...', ohat: 'xoxo xoxo | % | % | xoxo x...', crash: '. | . | . | ....X...' }, slit: { tomL: 'x..x..x. | % | x.x.x.x. | x.x.x...', tomM: '.x..x..x | % | .x.x.x.x | .x.x....', tomH: '..x..x.. | % | . | ....x...' },
      trunk: 'Db3^ Ab2^ Db3^ Ab2^ | Gb2^ Db3^ Gb2^ Db3^ | Bb2^ F3^ Bb2^ F3^ | Ab2 Eb3 Ab3^ r', hum: { notes: 'Db3+Ab3:1 | Db3+Bb3:1 | Db3+Bb3:1 | Eb3+Ab3:2 Eb3+Ab3^:4 r:4', vol: 1.3 }, boing: 'Db3:4 Db3 Db3 Db3 | % | % | Db3:4 Db3 Db3!^ r', bone: stairs, bone2: ['r:8 Db5^:8 r:8 Eb5^:8 r:8 F5^:8 r:8 Ab5^:8', 'r:8 Db5^:8 r:8 F5^:8 r:8 Ab5^:8 r:8 Bb5^:8', 'r:8 F5^:8 r:8 Ab5^:8 r:8 Bb5^:8 r:8 Db6^:8', 'Db6{trill}:2 Eb6!^:4 r:4'],
      march: { kick: 'x.x. | x.x. | xxxx | x.x.', snare: '..o. x.oo ..o. x.oo | % | xoxo xoxo xoxo xoxo | xxxx xxxx X... ....', crash: 'x... | . | . | ..X.' }, tuba: 'Db2^ Ab1^ Db2^ Ab1^ | Gb2^ Db2^ Gb2^ Db2^ | Bb1^ Db2^ F2^ Bb1^ | Ab1:4 Eb2:4 Ab2!^:4 r:4', horns: { notes: `${pahs(chordsD.split(' | ').slice(0, 3).join(' | '))} | *Ab7:2 *Ab7!^:4 r:4`, vol: 1.1 }, bone3: 'F3:4 Ab3 F3 Ab3 | Gb3:4 Bb3 Gb3 Bb3 | F3:4 Bb3 Db4 Bb3 | C4:4 Bb3:8 Ab3:8 C4!^:4 r:4', reeds: ['Db5:8 Eb5 F5 Gb5 Ab5 Bb5 C6 Db6', 'Gb5:8 Ab5 Bb5 C6 Db6 Eb6 Db6 Bb5', 'F5:8 Ab5 Bb5 C6 Db6 C6 Bb5 Db6', 'Eb6{trill}:2 Eb6!^:4 r:4'], bells: { notes: stairs, oct: 1 }, cornet: stairs, cornet2: harmony(stairs, key, -2),
      machine: { kick: 'x...x...x...x... | % | x.x.x.x.x.x.x.x. | x.x.x.x.X.......', snare: '. | ........x...x... | ..x...x...x...x. | xxxxxxxxX.......', ohat: '..x. ..x. ..x. ..x. | % | % | ..x. ..x. .... ....', hat: 'xoxo xoxo xoxo xoxo | % | % | xoxo xoxo .... ....' }, volt: `${volts('Db2 | Gb1 | Bb1')} | Ab1 Ab1 Ab2 Ab1 Ab1 Ab1 Ab2 Ab1 Ab2! - . . . . . .`, glitter: chordsD, sky: { notes: chordsD, vol: 1.3 }, robot: stairs, choir: { notes: stairs, vol: 1.1 },
      rush: 'Ab5 Db6 F6 Db6 Ab5 Db6 F6 Db6 Ab5 Db6 F6 Db6 Ab5 Db6 F6 Db6 | Bb5 Db6 Gb6 Db6 Bb5 Db6 Gb6 Db6 Bb5 Db6 Gb6 Db6 Bb5 Db6 Gb6 Db6 | Db6 F6 Ab6 F6 Db6 F6 Ab6 F6 Db6 F6 Ab6 F6 Db6 F6 Ab6 F6 | Eb6 Gb6 Ab6 Gb6 Eb6 C6 Ab5 Gb5 Ab6!^ . . . . . . .', sparks: { tamb: 'xoXo xoXo xoXo xoXo | % | % | XXXX XXXX X... ....' }, teeth: { shaker: 'xoXo xoXo xoXo xoXo | % | % | XXXX XXXX X... ....' }, bird: 'Db6 Ab5 Db6 Ab5 | Db6 Bb5 Db6 Bb5 | Db6:8 Bb5 Db6 Eb6 F6 Eb6 Db6 Bb5 | Eb6{trill}:2 Eb6!^:4 r:4',
    } },
  },
  intro: 'I',
  form: 'A B C D',
});
