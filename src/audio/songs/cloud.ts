// Cloud Nine Lives: a brass band in an open cockpit. A flying march in A flat, six eighths to the bar, two beats to the wing.
//
//   I   Contact. The engine is a tuba. It coughs, it coughs again, and then it runs and there is no more brake.
//   A   The flying tune: every bar takes off, and the third one is a little lighter than air (that is the raised fourth, D natural).
//   B   From cloud to cloud in D flat: two cornets, one on each wing, hop and catch each other's hat. Then the clouds are not white any more.
//   W   The beanstalk: a slow waltz, round and round. It begins with the first three notes of the flying tune, upside up, and looks at the
//       Zoomies motif on the way past (bars 13 and 14). The harp is the leaves.
//   U   The updraft. Two bars per storey.
//   D   Out of the top: the flying tune in the woodwinds and the motif in the brass. It has been flying in formation with it all along.
//   T   Eight falls, on the trombone, one for every life that is fine. The ninth lands on its feet, on the first beat of the tune.
//
// `bpm` counts quarters: 186 is 124 wingbeats a minute.
import { harmony, motif, rep, song } from '../sequencer.ts';

export const tune = [
  'C5:4 Eb5:8 Ab5!:4.', 'G5:4 F5:8 Eb5:4.', 'D5:4 F5:8 Bb5!:4.', 'Ab5:4 G5:8 F5:4 Eb5:8',
  'C5:4 Eb5:8 C6!:4.', 'Bb5:4 Ab5:8 F5:4.', 'Eb5:8 F5 Eb5 C5:4 Ab4:8', 'Bb4:4. r:8 Bb4 B4',
  'C5:4 Eb5:8 Ab5!:4.', 'G5:4 F5:8 Eb5:4.', 'D5:4 F5:8 Bb5!:4.', 'Ab5:4 G5:8 F5:4 Eb5:8',
  'C6!:4 Bb5:8 Ab5:4 F5:8', 'Eb5:4 F5:8 Ab5:4 C6:8', 'Bb5:4 Eb5:8 G5:4 F5:8', 'Ab5!:4. r:4.',
];
/** The short way round: five bars of it, and down into the dominant of the waltz. */
const half = [...tune.slice(0, 5), 'Bb5:4 Ab5:8 Gb5:4.', 'F5:4 Eb5:8 Db5:4 Bb4:8', 'Ab4:2.'];
export const wheels = [
  'Ab2 Eb2', 'G2 Eb2', 'F2 Bb1', 'Eb2 Bb1', 'Ab2 Eb2', 'Db2 Ab2', 'Eb2 Ab2', 'Eb2 Bb1', 'Ab2 Eb2', 'G2 Eb2', 'F2 Bb1', 'Eb2 G2', 'Db2 D2', 'Eb2 C2', 'Bb1 Eb2', 'Ab2 Eb2',
];
/** Two bass notes to the bar, a dotted quarter each. */
export const oom = (two: string[]): string => two.map((b) => { const [a, c] = b.split(' '); return `${a}:4 r:8 ${c}:4 r:8`; }).join(' | ');
/** The rest of the wheel: a chord on the third and the sixth eighth. */
export const pah = (chords: string): string => chords.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `. . *${a}^ . . *${b}^`; }).join(' | ');
export const sky = 'Ab | Eb/G | Bb7 | Eb7 | Ab | Db | Ab | Eb7 | Ab | Eb/G | Bb7 | Eb7 | Db Ddim7 | Ab F7 | Bbm7 Eb7 | Ab';
/** The same sky with the motif in it: it wants the relative minor for one bar. */
const high = sky.replace('Ab | Db | Ab |', 'Ab | Fm7 | Ab6 |');
/** The Zoomies motif with a propeller on it: long short long. */
export const hook = (tonic: string): string => motif(tonic, 'major', 'waltz').replace(/(\S+):8 (\S+):8 (\S+):2/g, '$1:4 $2:8 $3!:4.');
export const bars = (n: number, at: Record<number, string>): string => Array.from({ length: n }, (_, i) => at[i + 1] ?? '.').join(' | ');

export default song({
  id: 'cloud', title: 'Contact!',
  bpm: 186, meter: '6/8', key: 'Ab major', space: 'hall', reverb: 0.75,
  tracks: {
    drum: { kit: 'orchestra', vol: 0.62 },
    snare: { kit: 'brush', vol: 0.8, pan: 0.15 },
    tuba: { inst: 'tuba', vol: 1.15 },
    horns: { inst: 'horn', vol: 0.85, pan: -0.3, voicing: 'triad', range: 'Ab3 Ab4' },
    band: { inst: 'brass', vol: 0.42, pan: 0.3, voicing: 'close', range: 'C4 C5' },
    leaves: { inst: 'harp', vol: 0.62, pan: 0.3, arp: { rate: 8, mode: 'up', octaves: 2 }, range: 'Db3 Db4' },
    sky: { inst: 'strings', vol: 0.36, pan: -0.1, voicing: 'open', range: 'Ab3 F5' },
    wind: { inst: 'windHowl', vol: 0.3, pan: -0.3 },
    engine: { inst: 'tuba', vol: 0.8, pan: 0.1 },
    // tunes
    cornet: { inst: 'trumpet', vol: 1, stem: 'lead', pan: -0.08 },
    wing: { inst: 'trumpet', vol: 0.85, stem: 'lead', pan: 0.45 }, // the cornet on the other wing
    flugel: { inst: 'horn', vol: 1.15, stem: 'lead', pan: 0 },
    bone: { inst: 'trombone', vol: 0.95, stem: 'lead', pan: 0.18 },
    picc: { inst: 'flute', vol: 0.7, stem: 'lead', pan: 0.25 },
    reed: { inst: 'clarinet', vol: 0.75, stem: 'lead', pan: -0.25 },
    glint: { inst: 'glockenspiel', vol: 0.42, stem: 'lead', pan: 0.3 },
    // last lap: the other eight planes
    loops: { inst: 'xylophone', vol: 0.62, stem: 'final', pan: 0.3 },
    high: { inst: 'tinWhistle', vol: 0.55, stem: 'final', pan: -0.25 },
    guns: { kit: 'orchestra', vol: 0.7, stem: 'final', pan: -0.15 },
  },
  sections: {
    I: { bars: 8, play: {
      engine: 'Eb2!:8 Eb2:8 Eb2^:8 r:4. | Bb1{fall}:4. r:4. | Eb2!:8 Eb2 Eb2 Eb2 Eb2 r | Bb1{fall}:4. r:4. | Eb2:8 Eb2 Eb2 Eb2 Eb2 Eb2 | Eb2{roll}:2. | . | .',
      wind: { notes: 'C4:2. | -:2. | Eb4:2. | -:2. | G4:2. | -:2. | Ab4:2. | Bb4:2.', vol: [0.4, 1] },
      cornet: '. | . | . | . | Bb4^:8 Bb4^ Bb4^ Eb5!:4. | Bb4^:8 Bb4^ Bb4^ G5!:4. | F5:8 G5 F5 Eb5:4 C5:8 | Bb4!:4. r:8 Bb4 B4',
      wing: '. | . | . | . | G4^:8 G4^ G4^ Bb4!:4. | G4^:8 G4^ G4^ Eb5!:4. | C5:8 C5 C5 C5:4 Ab4:8 | G4!:4. r:4.',
      bone: '. | . | . | . | Eb3:2. | Eb3:2. | F3:4. Ab3:4. | Bb3:8 Ab3 G3 F3 Eb3 D3',
      tuba: '. | . | . | . | . | . | F2:4. Ab2:4. | Eb2:4. Eb2:4 Bb1:8', horns: bars(8, { 7: '*Fm7:4. *Ab:4.', 8: '*Eb7:2.' }),
      drum: { snare: bars(8, { 2: '.....o', 4: '.....o', 5: 'x..xoo', 6: 'x..xoo', 7: 'xooxoo', 8: 'xxxxxx' }), kick: bars(8, { 5: 'x..x..', 6: 'x..x..', 7: 'x..x..', 8: 'x..x..' }), crash: bars(8, { 5: 'X.....' }), roll: bars(8, { 6: 'r', 8: 'r' }) },
      glint: bars(8, { 8: 'r:4. Eb6:8 F6 G6' }),
    } },

    A: { bars: 16, play: {
      cornet: { notes: tune, vol: 1.3 }, reed: { notes: tune, vol: 0.8 },
      picc: '. | r:4. Eb6:8 D6 Eb6 | . | r:4. Eb6:8 F6 G6 | . | r:4. F6:8 Eb6 Db6 | . | r:4 G6:8 F6 Eb6 D6 | Eb6{trill}:2. | . | F6{trill}:2. | . | Ab6:4 F6:8 Ab6:4 F6:8 | Eb6:4 Ab6:8 C6:4 Eb6:8 | Db6:4 Bb5:8 Db6:4 Eb6:8 | C6:8 Eb6 Ab6 C7:4.',
      bone: 'Ab3:2. | Bb3:2. | D4:2. | Db4:4. C4:8 Bb3 G3 | C4:2. | F3:4. Ab3:4. | C4:4. Ab3:4. | G3:8 Ab3 A3 Bb3:4. | Ab3:2. | Bb3:2. | D4:2. | Db4:4. G3:4. | Ab3:4. B3:4. | C4:4. A3:4. | F3:4. Db4:4. | C4:8 Bb3 Ab3 Eb3:4.',
      tuba: oom(wheels), horns: pah(sky), band: pah(sky),
      drum: { kick: 'x..x..', snare: '..x..x | ..x..x | ..x..x | ..x.xx', crash: bars(16, { 1: 'X', 9: 'x' }) }, snare: { ride: 'x.xx.x', phat: '..x..x' },
      wind: { notes: 'Eb4:2. | -:2. | F4:2. | Eb4:2.', vol: 0.6 },
      glint: bars(16, { 3: 'r:4. Bb6:4.', 11: 'r:4. Bb6:4.', 16: 'r:4. Ab6:8 Eb6 C6' }),
      loops: 'Ab5 C6 Eb6 Ab6 Eb6 C6 | G5 Bb5 Eb6 G6 Eb6 Bb5 | F5 Bb5 D6 F6 D6 Bb5 | Eb5 G5 Bb5 Db6 Bb5 G5 | Ab5 C6 Eb6 Ab6 Eb6 C6 | F5 Ab5 Db6 F6 Db6 Ab5 | Eb5 Ab5 C6 Eb6 C6 Ab5 | G5 Bb5 Db6 Eb6 G6 Bb6 | Ab5 C6 Eb6 Ab6 Eb6 C6 | G5 Bb5 Eb6 G6 Eb6 Bb5 | F5 Bb5 D6 F6 D6 Bb5 | Eb5 G5 Bb5 Db6 Bb5 G5 | Ab5 Db6 F6 Ab6 F6 D6 | C6 Eb6 Ab6 C7 A6 F6 | Bb5 Db6 F6 G6 Eb6 Db6 | C6 Eb6 Ab6 C7 . .',
      guns: { snare: 'xooxoo', tamb: 'x..x..' },
    } },

    // Hop. Hop. Do not look down. (The third cloud has a policeman's hat on. Nobody knows why.)
    B: { bars: 16, play: {
      cornet: ['F4^:8 Ab4^ Db5!^ r:4.', 'F4^:8 A4^ Db5!^ r:4.', 'Gb4^:8 Bb4^ Eb5!^ r:4.', 'Gb4^:8 A4^ Eb5!^ r:4.', 'Ab5:4 F5:8 Db5:4.', 'D5:4 F5:8 Ab5:4.', 'G5:4 F5:8 Db5:4 Bb4:8', 'C5:4 Eb5:8 Gb5:4.', 'F4^:8 Ab4^ Db5!^ r:4.', 'F4^:8 A4^ Db5!^ r:4.', 'Gb4^:8 Bb4^ Eb5!^ r:4.', 'Gb4^:8 A4^ Eb5!^ r:4.', 'F5:4 Db5:8 Bb4:4.', 'D5:4 F5:8 Ab5:4.', 'Ab5:4 G5:8 F5:4 Eb5:8', 'G5!:4. Bb5!:4.'],
      wing: ['r:4. Ab4^:8 Db5^ F5!^', 'r:4. A4^:8 Db5^ F5!^', 'r:4. Bb4^:8 Eb5^ Gb5!^', 'r:4. A4^:8 Eb5^ Gb5!^', 'F5:4 Db5:8 Ab4:4.', 'Ab4:4 D5:8 F5:4.', 'Db5:4 Db5:8 Bb4:4 G4:8', 'Gb4:4 C5:8 Eb5:4.', 'r:4. Ab4^:8 Db5^ F5!^', 'r:4. A4^:8 Db5^ F5!^', 'r:4. Bb4^:8 Eb5^ Gb5!^', 'r:4. A4^:8 Eb5^ Gb5!^', 'Db5:4 Bb4:8 F4:4.', 'Ab4:4 D5:8 F5:4.', 'F5:4 Eb5:8 Db5:4 Bb4:8', 'Db5!:4. G5!:4.'],
      picc: bars(16, { 5: 'F6:8 Ab6 F6 Db6:4.', 6: 'F6:8 Ab6 F6 D6:4.', 9: 'Db6{trill}:2.', 10: 'Db6{trill}:2.', 11: 'Eb6{trill}:2.', 12: 'Eb6{trill}:2.', 15: 'Db6:8 Eb6 F6 G6 F6 Eb6', 16: 'Eb6:8 F6 G6 Ab6 Bb6 G6' }),
      bone: '. | . | . | . | Ab3:4. F3:4. | Bb3:4. D4:4. | Db4:4. G3:4. | Ab3:8 Bb3 B3 C4:4. | Db3!:4. r:4. | A3!:4. r:4. | Gb3!:4. r:4. | A3!:4. r:4. | Db4:4. Bb3:4. | Ab3:4. F3:4. | F3:4. Bb3:4. | Eb3:8 F3 G3 Bb3 Db4 G3',
      glint: '. | . | r:4. Bb5:8 Eb6 Gb6 | . | . | . | . | Ab6:8 Gb6 Eb6 C6:4. | . | . | . | . | . | . | . | .',
      tuba: oom(['Db2 Ab2', 'Db2 A2', 'Eb2 Bb2', 'Eb2 A2', 'Ab2 Ab2', 'Bb2 F2', 'Eb2 Bb1', 'Ab1 C2', 'Db2 Ab2', 'Db2 A2', 'Eb2 Bb2', 'Eb2 A2', 'Bb1 F2', 'Bb1 D2', 'Bb1 Bb2', 'Eb2 Eb2']),
      horns: pah('Db | Dbaug | Gb6 | Gbm6 | Db | Bb7 | Eb7 | Ab7 | Db | Dbaug | Gb6 | Gbm6 | Bbm | Bb7 | Bbm7 | Eb7'),
      band: [bars(4, {}), pah('Db | Bb7 | Eb7 | Ab7 | Db | Dbaug | Gb6 | Gbm6 | Bbm | Bb7 | Bbm7 | Eb7')],
      sky: { notes: '*Db:2. | *Dbaug:2. | *Gb6:2. | *Gbm6:2. | *Db:2. | *Bb7:2. | *Eb7:2. | *Ab7:2. | *Db{roll}:2. | *Dbaug{roll}:2. | *Gb6{roll}:2. | *Gbm6{roll}:2. | *Bbm:2. | *Bb7:2. | *Bbm7:2. | *Eb7:2.', vol: [0.7, 0.8, 1.1, 1, 0.8] },
      drum: { kick: 'x..... | x..... | x..... | x..... | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x.. | x..x..', snare: [bars(4, {}), '..x..x | ..x..x | ..x..x | ..x.xx | . | . | . | . | ..x..x | ..x..x | ..x..x | xxxxxx'], tomL: bars(16, { 9: 'X..xoo', 10: 'x..xoo', 11: 'X..xoo', 12: 'x..xxx' }), crash: bars(16, { 9: 'X', 16: '...x..' }) },
      snare: { rim: '..o..o', bell: bars(16, { 3: '.....x' }), ride: [bars(8, {}), 'x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x'] },
      loops: 'Ab5 . . F6 . . | A5 . . F6 . . | Bb5 . . Gb6 . . | A5 . . Gb6 . . | Ab5 Db6 F6 Ab6 F6 Db6 | F5 Ab5 D6 F6 D6 Ab5 | G5 Bb5 Db6 Eb6 Db6 Bb5 | Gb5 C6 Eb6 Gb6 Eb6 C6 | Db6 Ab5 F5 Ab5 Db6 F6 | Db6 A5 F5 A5 Db6 F6 | Eb6 Bb5 Gb5 Bb5 Eb6 Gb6 | Eb6 A5 Gb5 A5 Eb6 Gb6 | Db6 Bb5 F5 Bb5 Db6 F6 | D6 Ab5 F5 Ab5 D6 F6 | Db6 Ab5 F5 Bb5 Db6 F6 | G5 Bb5 Db6 Eb6 G6 Bb6',
      guns: { snare: 'xooxoo', tamb: 'x..x..' },
    } },

    // Half a tune, because the beanstalk is in the way.
    A2: { bars: 8, like: 'A', play: {
      cornet: half, wing: [harmony(half.slice(0, 5), 'Ab major', -2), 'Gb5:4 Eb5:8 C5:4.', 'Db5:4 C5:8 Bb4:4 G4:8', 'Gb4:2.'], reed: { notes: half, vol: 0.6 },
      picc: 'Eb6{trill}:2. | Eb6{trill}:2. | F6{trill}:2. | . | Ab6{trill}:2. | . | . | .',
      bone: 'Ab3:2. | Bb3:2. | D4:2. | Db4:4. G3:4. | C4:2. | Eb4:4. C4:4. | Db4:4. G3:4. | Gb3:2.',
      tuba: oom(['Ab2 Eb2', 'G2 Eb2', 'F2 Bb1', 'Eb2 G2', 'Ab2 Eb2', 'Ab2 Gb2', 'Bb1 Eb2', 'Ab1 Ab1']), horns: [pah('Ab | Eb/G | Bb7 | Eb7 | Ab | Ab7 | Bbm7 Eb7'), '*Ab7:2.'], band: [pah('Ab | Eb/G | Bb7 | Eb7 | Ab | Ab7 | Bbm7 Eb7'), '.'],
      drum: { kick: [rep(7, 'x..x..'), 'x.....'], snare: '..x..x | ..x..x | ..x..x | ..x.xx | ..x..x | ..x..x | ..x..x | x.....', crash: bars(8, { 1: 'X', 8: 'x' }) }, snare: { ride: 'x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.xx.x | x.....' },
      wind: { notes: 'Eb4:2. | -:2. | F4:2. | Eb4:2. | Eb4:2. | -:2. | F4:2. | Ab4:2.', vol: [0.6, 0.6, 1.2] },
      glint: bars(8, { 3: 'r:4. Bb6:4.', 8: 'r:4 Ab5:8 C6 Eb6 Gb6' }),
      loops: 'Ab5 C6 Eb6 Ab6 Eb6 C6 | G5 Bb5 Eb6 G6 Eb6 Bb5 | F5 Bb5 D6 F6 D6 Bb5 | Eb5 G5 Bb5 Db6 Bb5 G5 | Ab5 C6 Eb6 Ab6 Eb6 C6 | Gb5 Ab5 C6 Eb6 C6 Ab5 | F5 Bb5 Db6 Eb6 Db6 Bb5 | Ab5 . . . . .', guns: { snare: [rep(7, 'xooxoo'), 'X.....'] },
    } },

    // Up the stalk, leaf by leaf. There is no hurry; it grows as fast as you climb.
    W: { bars: 16, bpm: 112, meter: '3/4', play: {
      flugel: { notes: 'F4_:2 Ab4:4 | Db5:2. | C5_:2 Bb4:4 | Ab4:2. | G4_:2 Bb4:4 | Eb5:2. | Db5_:2 C5:4 | Bb4:2 Ab4:4 | F4_:2 Ab4:4 | F5{vib}:2. | Eb5_:2 Db5:4 | Bb4:2. | Ab4:4 Bb4 Db5 | Ab4:4 Bb4 F5 | Eb5:4 Db5 Bb4 | Ab4:2.', vol: 1.4 },
      picc: { notes: '. | r:4 Ab5:8 Db6 F6:4 | . | r:4 C6:8 Eb6 Ab6:4 | . | r:4 G5:8 Bb5 Db6 F6 | . | . | Ab5:2 Db6:4 | -:4 C6 Bb5 | Gb5:2 Bb5:4 | -:4 Ab5 Gb5 | F5:2. | F5:2 Ab5:4 | Gb5:2 F5:4 | F5:2.', vol: 0.75, vel: 70 },
      reed: { notes: 'Db4:2. | F4:2. | Eb4:2. | C4:2. | Db4:2. | Db4:4 F4 G4 | Gb4:2. | Eb4:2 C4:4 | Db4:2. | Db5:4 C5 Bb4 | Gb4:2. | Gb4:4 F4 Eb4 | F4:2. | D4:2. | Gb4:2. | F4:2.', vel: 66 },
      leaves: { notes: '*Db:2. | *Db:2. | *Ab/C:2. | *Fm7:2. | *Eb9:2. | *Eb9:2. | *Gbmaj7:2. | *Ab7:2. | *Db:2. | *Bbm7:2. | *Ebm7:2. | *Gb6:2. | *Db/Ab:2. | *Bb7:2. | *Ebm7:2 *Ab7:4 | *Db:2.', vel: 72 },
      sky: { notes: '. | . | . | . | . | . | . | . | *Db:2. | *Bbm7:2. | *Ebm7:2. | *Gb6:2. | *Db/Ab:2. | *Bb7:2. | *Ebm7:2 *Ab7:4 | *Db:2.', vol: [0, 0.5, 0.9, 1.2, 0.9], vel: 70 },
      tuba: { notes: 'Db2:4 r:2 | Ab2:4 r:2 | C2:4 r:2 | F2:4 r:2 | Eb2:4 r:2 | Bb1:4 r:2 | Gb2:4 r:2 | Ab1:4 r:2 | Db2:4 r:2 | Bb1:4 r:2 | Eb2:4 r:2 | Gb2:4 r:2 | Ab2:4 r:2 | Bb1:4 r:2 | Eb2:2 Ab1:4 | Db2:4 r:2', vel: 76 },
      horns: { notes: '. *Db^ *Db^ | . *Db^ *Db^ | . *Ab^ *Ab^ | . *Fm^ *Fm^ | . *Eb7^ *Eb7^ | . *Eb7^ *Eb7^ | . *Gb^ *Gb^ | . *Ab7^ *Ab7^ | . *Db^ *Db^ | . *Bbm^ *Bbm^ | . *Ebm^ *Ebm^ | . *Gb^ *Gb^ | . *Db^ *Db^ | . *Bb7^ *Bb7^ | . *Ebm^ *Ab7^ | . *Db^ .', vel: 62 },
      drum: { tri: 'x . . | . | . | .', kick: 'o . .', vol: 0.7 }, snare: { swish: 'x . x', phat: '. o o' },
      glint: { notes: bars(16, { 4: 'r:4 Eb6 Ab6', 8: 'r:4 C6 Eb6', 12: 'r:4 Eb6 Bb6', 16: 'r:4 Ab6 Db7' }), vel: 60 },
      high: { notes: 'F5:2 Ab5:4 | Db6:2. | C6:2 Bb5:4 | Ab5:2. | G5:2 Bb5:4 | Eb6:2. | Db6:2 C6:4 | Bb5:2 Ab5:4 | F5:2 Ab5:4 | F6:2. | Eb6:2 Db6:4 | Bb5:2. | Ab5:4 Bb5 Db6 | Ab5:4 Bb5 F6 | Eb6:4 Db6 Bb5 | Ab5:2.', vel: 74 },
      guns: { snare: 'x..oo.', vol: 0.35 },
    } },

    // Warm air from below. It smells of thunder and a little of cat.
    U: { bars: 8, play: {
      cornet: 'Bb4:4 C5:8 Eb5!:4. | Bb4:4 C5:8 Eb5!:4. | B4:4 C#5:8 E5!:4. | B4:4 C#5:8 G#5!:4. | C5:4 D5:8 F5!:4. | C5:4 D5:8 A5!:4. | Bb5:8 Ab5 G5 F5 G5 Ab5 | Bb5:4. r:8 G5 Bb5',
      wing: 'r:4. G4:4 Bb4:8 | r:4. G4:4 Bb4:8 | r:4. G#4:4 B4:8 | r:4. G#4:4 B4:8 | r:4. A4:4 C5:8 | r:4. A4:4 C5:8 | G5:8 F5 Db5 Bb4 Db5 F5 | G5:4. r:8 Eb5 G5',
      bone: 'Eb3:2. | G3:2. | E3:2. | G#3:2. | F3:2. | A3:2. | Bb3{shake}:2. | Db4!:4. r:4.',
      tuba: 'Eb2{roll}:2. | Eb2{roll}:2. | E2{roll}:2. | E2{roll}:2. | F2{roll}:2. | F2{roll}:2. | Eb2{roll}:2. | Eb2:4. Bb1:8 C2 D2',
      horns: pah('Eb | Eb | E | E | F | F | Eb7 | Eb7'), sky: { notes: '*Eb{roll}:2. | *Eb{roll}:2. | *E{roll}:2. | *E{roll}:2. | *F{roll}:2. | *F{roll}:2. | *Eb7{roll}:2. | *Eb7{roll}:2.', vol: [0.5, 1.6] },
      picc: '. | r:4. Bb5:8 Eb6 G6 | . | r:4. B5:8 E6 G#6 | . | r:4. C6:8 F6 A6 | Bb6{trill}:2. | Bb5:8 C6 D6 Eb6 F6 G6',
      reed: 'G4:2. | Bb4:2. | G#4:2. | B4:2. | A4:2. | C5:2. | Db5{trill}:2. | Bb4:8 C5 D5 Eb5 F5 G5',
      wind: { notes: 'Eb4:2. | -:2. | E4:2. | -:2. | F4:2. | -:2. | G4:2. | Bb4:2.', vol: [0.5, 1.8] },
      drum: { snare: 'r', kick: 'x..... | x..... | x..... | x..... | x..x.. | x..x.. | x..x.. | xxxxxx', tomL: bars(8, { 2: '...xoo', 4: '...xoo', 6: 'x..xoo', 7: 'x..x..' }), vol: [0.4, 1.15] },
      loops: 'Eb5 G5 Bb5 Eb6 Bb5 G5 | Eb5 G5 Bb5 Eb6 G6 Bb6 | E5 G#5 B5 E6 B5 G#5 | E5 G#5 B5 E6 G#6 B6 | F5 A5 C6 F6 C6 A5 | F5 A5 C6 F6 A6 C7 | Eb6 Db6 Bb5 G5 Bb5 Db6 | Eb6 Bb5 Db6 G6 Db6 G6', guns: { snare: 'xooxoo', vol: [0.4, 1] },
    } },

    // Above the clouds. The planes, the cat, and the tune that was under the other one.
    D: { bars: 16, like: 'A', play: {
      cornet: { notes: [hook('Ab4'), hook('Ab4'), hook('Ab4'), 'F5:4 Ab5:8 B5!:4 Ab5:8', 'Eb5:4 F5:8 C6!:4.', 'Bb5:4 Ab5:8 G5:4 F5:8', 'Eb5:4 F5:8 Ab5!:4.'], vel: 100 },
      wing: { notes: [
        'C5:4 C5:8 Eb5!:4.', 'Bb4:4 Bb4:8 G5!:4.', 'F5:4 F5:8 D5:4.', 'Db5:2.', 'C5:4 C5:8 Eb5!:4.', 'C5:4 C5:8 Ab5!:4.', 'F5:4 Eb5:8 C5:4.', 'Db5:2.', 'C5:4 C5:8 Eb5!:4.', 'Bb4:4 Bb4:8 G5!:4.', 'F5:4 F5:8 D5:4.', 'Db5:2.',
        'Db5:4 F5:8 Ab5!:4 F5:8', 'C5:4 C5:8 Eb5!:4.', 'Db5:4 F5:8 Eb5:4 Db5:8', 'C5:4 Db5:8 Eb5!:4.',
      ], vel: 100 },
      tuba: oom([...wheels.slice(0, 5), 'F2 C2', 'Ab2 Eb2', ...wheels.slice(7)]), horns: pah(high), band: pah(high), wind: null,
      flugel: { notes: [hook('Ab3'), hook('Ab3'), hook('Ab3'), 'F4:4 Ab4:8 B4!:4 Ab4:8', 'Eb4:4 F4:8 C5!:4.', 'Bb4:4 Ab4:8 G4:4 F4:8', 'Eb4:4 F4:8 Ab4!:4.'], vol: 0.9 },
      picc: { notes: tune, oct: 1, vol: 1.1 }, reed: { notes: tune, vol: 1.05 }, glint: { notes: tune, oct: 1, vol: 0.7 },
      bone: 'Ab3:8 C4 Eb4 C4:4. | Bb3:8 Eb4 G4 Eb4:4. | D4:8 F4 Bb3 D4:4. | Db4:8 Bb3 G3 Bb3:4. | Ab3:8 C4 Eb4 C4:4. | F3:8 Ab3 C4 Ab3:4. | C4:8 Ab3 Eb3 Ab3:4. | G3:8 Ab3 A3 Bb3:4. | Ab3:8 C4 Eb4 C4:4. | Bb3:8 Eb4 G4 Eb4:4. | D4:8 F4 Bb3 D4:4. | Db4:8 Bb3 G3 Bb3:4. | Ab3:4. B3:4. | C4:4. A3:4. | F3:4. Db4:4. | C4:8 Bb3 Ab3 Eb3:4.',
      sky: { notes: high.split('|').map((b) => { const [a, c] = b.trim().split(' '); return c ? `*${a}:4. *${c}:4.` : `*${a}:2.`; }).join(' | '), vol: 1.2 },
      drum: { kick: 'x..x..', snare: '..x..x | ..x.xx | ..x..x | ..xxxx', crash: bars(16, { 1: 'X', 5: 'x', 9: 'X', 13: 'x', 16: '...x..' }) },
    } },

    // One. Two. Three. Four. Five. Six. Seven. Eight. It's fine.
    T: { bars: 4, play: {
      bone: { notes: 'Ab4{fall}:4. G4{fall}:4. | F4{fall}:4. Eb4{fall}:4. | Db4{fall}:4. C4{fall}:4. | Bb3{fall}:4. G3{fall}:4.', vol: 1.7 },
      glint: 'r:4 Ab6:8 r:4 G6:8 | r:4 F6:8 r:4 Eb6:8 | r:4 Db6:8 r:4 C6:8 | r:4 Bb5:8 r:4 G5:8',
      picc: 'Ab6{fall}:4. G6{fall}:4. | F6{fall}:4. Eb6{fall}:4. | Db6{fall}:4. C6{fall}:4. | r:4. Eb6:8 F6 G6',
      cornet: '. | . | . | r:4. Bb4:8 Bb4 B4', reed: '. | . | . | r:4. Bb4:8 Bb4 B4',
      tuba: oom(['Ab2 G2', 'F2 Eb2', 'Db2 C2', 'Bb1 Eb2']), horns: pah('Ab Eb7 | Fm Ab | Db Ab | Bb7 Eb7'), band: pah('Ab Eb7 | Fm Ab | Db Ab | Bb7 Eb7'),
      drum: { kick: 'x..x..', snare: '..x..x | ..x..x | ..x..x | ..xxxx', crash: '. | . | . | ...x..' }, snare: { ride: 'x.xx.x', phat: '..x..x' },
      loops: 'Ab6 Eb6 C6 G6 Eb6 Bb5 | F6 C6 Ab5 Eb6 C6 Ab5 | Db6 Ab5 F5 C6 Ab5 Eb5 | Bb5 D6 F6 G6 Eb6 Db6', guns: { snare: 'xooxoo' },
    } },
  },
  intro: 'I',
  form: 'A B A2 W U D T',
});
