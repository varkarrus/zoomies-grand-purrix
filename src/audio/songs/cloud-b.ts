// Forty Winks per Minute: the flying march as a lullaby, for a giant who is already asleep.
//
// The brass has been sent to bed. What is left is a musical box, a harp that rocks the cradle, a cello, and the cat herself, who keeps time:
// two bars in, two bars out, with a whistle at the end of it (`grr`, `phew`). The band has learned to play between two breaths. So the flying
// tune hums along at five sixths of its speed (A), the beanstalk waltz sinks where it used to climb (W), and the Zoomies motif goes over
// both, on tiptoe, like a parent leaving the room.
//
// Once a night she stops breathing (H). So does the band. The harp hangs on a dominant, one paw in the air, and one starts counting the bars ...
// then she snorts, turns round three times, and the warm air rises (U) under everybody at once (D).
// On the last lap she rolls over: no in and out any more, one great snore that goes all the way up, and a choir on it.
import { harmony, song } from '../sequencer.ts';
import { bars, hook, oom, pah, sky, tune } from './cloud.ts';

/** Written in the A flat of the morning, played in F. */
const LOW = -3;
/** Softly: no accents after eight o'clock. */
const hush = (l: string[]): string[] => l.map((b) => b.replaceAll('!', ''));
const each = (chords: string, f: (a: string, b?: string) => string): string => chords.split('|').map((bar) => { const [a, b] = bar.trim().split(/\s+/); return f(a, b); }).join(' | ');
/** The cradle: the chord broken into six, up and down again. */
const rock = (chords: string): string => each(chords, (a, b) => (b ? `*${a}:4. *${b}:4.` : `*${a}:2.`));
const night = sky.replace('Ab | Db | Ab |', 'Ab | Fm7 | Ab6 |').replaceAll('Eb/G', 'Eb');
const wheels = ['Ab2 Eb2', 'G2 Eb2', 'F2 Bb1', 'Eb2 Bb1', 'Ab2 Eb2', 'F2 C2', 'Ab2 Eb2', 'Eb2 Bb1', 'Ab2 Eb2', 'G2 Eb2', 'F2 Bb1', 'Eb2 G2', 'Db2 D2', 'Eb2 C2', 'Bb1 Eb2', 'Ab2 Eb2'];
const stalk = 'Db | Db | Ab | Fm7 | Eb7 | Eb7 | Gb6 | Ab7 | Db | Bbm7 | Ebm7 | Gb6 | Db | Bb7 | Ebm7 | Db';
/** One breath: in for two bars, out for two. */
const IN = 'Eb2:2. | -:2. | . | .', IN16 = `${IN} | ${IN} | ${IN} | Ab2:2. | Eb2:2. | . | .`, OUT = '. | . | Bb6:2. | -:2.', PHEW = '. | . | r:4 F6:8 >Bb5:4. | .';
const cot = { swish: 'x..x..', shaker: 'xooxoo', phat: '..o..o', tri: 'x..... | . | . | .' };
const melody = 'F4_:2 Ab4:4 | Db5:2. | C5_:2 Bb4:4 | Ab4:2. | G4_:2 Bb4:4 | Eb5:2. | Db5_:2 C5:4 | Bb4:2 Ab4:4 | F4_:2 Ab4:4 | F5{vib}:2. | Eb5_:2 Db5:4 | Bb4:2. | Ab4:4 Bb4 Db5 | Ab4:4 Bb4 F5 | Eb5:4 Db5 Bb4 | Ab4:2.';
const heave = 'Eb | Eb | E | E | F | F | Eb7 | Eb7';

export default song({
  id: 'cloud-b', title: 'Forty Winks per Minute',
  bpm: 158, meter: '6/8', key: 'F major', space: 'hall', reverb: 1.15,
  tracks: {
    cot: { kit: 'brush', vol: 1.6 },
    drum: { kit: 'orchestra', vol: 0.95 },
    cradle: { inst: 'harp', transpose: LOW, vol: 0.7, pan: 0.3, arp: { rate: 8, mode: 'updown', octaves: 2 }, range: 'Eb3 Eb4', voicing: 'triad' },
    bass: { inst: 'uprightBass', transpose: LOW, vol: 0.9 },
    keys: { inst: 'feltPiano', transpose: LOW, vol: 0.5, pan: -0.3, voicing: 'triad', range: 'Ab3 Ab4' },
    sheets: { inst: 'strings', transpose: LOW, vol: 0.34, pan: -0.1, voicing: 'open', range: 'Ab3 F5' },
    ooh: { inst: 'choirOoh', transpose: LOW, vol: 0.4, pan: 0.15, voicing: 'triad', range: 'C4 C5' },
    // the cat
    grr: { inst: 'bowedBass', transpose: LOW, vol: 1.5, pan: -0.15, inhale: true, fx: { tremolo: [17, 0.75], lp: 900 } },
    air: { inst: 'downer', transpose: LOW, vol: 0.5, pan: 0.1, fx: { lp: 3000 } },
    phew: { inst: 'whistle', transpose: LOW, vol: 0.62, pan: 0.2, rev: 0.6 },
    // tunes
    box: { inst: 'musicBox', transpose: LOW, vol: 1.25, stem: 'lead', pan: -0.06 },
    cello: { inst: 'cello', transpose: LOW, vol: 1.05, stem: 'lead', pan: 0.12 },
    reed: { inst: 'clarinet', transpose: LOW, vol: 0.8, stem: 'lead', pan: -0.25 },
    flugel: { inst: 'horn', transpose: LOW, vol: 1, stem: 'lead', pan: 0.05 },
    stars: { inst: 'celesta', transpose: LOW, vol: 0.55, stem: 'lead', pan: 0.35, echo: 0.2 },
    snort: { inst: 'trombone', transpose: LOW, vol: 1.1, stem: 'lead' },
    // last lap: she rolls over
    roll: { inst: 'tremoloStrings', transpose: LOW, vol: 0.62, stem: 'final', pan: -0.3, range: 'Ab4 Ab5', voicing: 'triad' },
    big: { inst: 'choir', transpose: LOW, vol: 0.55, stem: 'final', pan: 0.25 },
    guns: { kit: 'orchestra', vol: 0.75, stem: 'final', pan: -0.1 },
    lamps: { inst: 'glockenspiel', transpose: LOW, vol: 0.5, stem: 'final', pan: 0.35, arp: { rate: 8, mode: 'up', octaves: 1 }, range: 'Ab5 Ab6', voicing: 'triad' },
  },
  sections: {
    // In. Out. Somebody winds up the musical box.
    I: { bars: 4, play: {
      grr: IN, air: OUT, phew: PHEW, cot: { guiro: 'x..x.. | x..x.. | . | .', swish: '. | . | x..x.. | x..x..' },
      cradle: { notes: '. | . | *Eb7:2. | *Eb7:2.', vol: 0.9 }, box: '. | . | . | r:4. r:8 Bb4 B4',
    } },

    // The flying tune, in its pyjamas.
    A: { bars: 16, play: {
      box: hush(tune), reed: { notes: [bars(8, {}), ...hush(tune.slice(8))], oct: -1, vol: 0.75 },
      cello: ['Ab3:2.', 'Bb3:2.', 'D4:2.', 'Db4:4. Bb3:4.', 'C4:2.', 'Ab3:2.', 'C4:4. Ab3:4.', 'G3:4. Bb3:4.', 'Ab3:2.', 'Bb3:2.', 'D4:2.', 'Db4:4. G3:4.', 'Ab3:4. B3:4.', 'C4:4. A3:4.', 'F3:4. Db4:4.', 'C4:2.'],
      cradle: rock(night), bass: oom(wheels), keys: { notes: pah(night), vol: [0.7, 1] }, sheets: { notes: [bars(8, {}), rock(night.split('|').slice(8).join('|'))], vol: [0, 1] },
      grr: IN16, air: OUT, phew: PHEW, cot, drum: { kick: 'x..o..' },
      stars: bars(16, { 4: 'r:4. Eb6:8 F6 G6', 8: 'r:4 G6:8 F6 Eb6 D6', 12: 'r:4. Eb6:8 F6 G6', 16: 'r:4. Ab6:8 Eb6 C6' }),
      roll: { notes: rock(night), vol: [0.5, 1] }, guns: { tomL: 'xooxoo', kick: 'x..x..' }, lamps: rock(night), big: { notes: rock(night), vol: 0.7 },
    } },

    // Down the beanstalk, leaf by leaf. It grew all day and it is tired too.
    W: { bars: 16, meter: '3/4', play: {
      cello: { notes: melody, vol: 1.15 }, stars: { notes: bars(16, { 2: 'r:4 Ab5:8 Db6 F6:4', 4: 'r:4 C6:8 Eb6 Ab6:4', 6: 'r:4 G5:8 Bb5 Db6 G6', 8: 'r:4 C6 Eb6', 10: 'r:4 F5:8 Bb5 Db6:4', 12: 'r:4 Eb6 Bb6', 14: 'r:4 D6:8 F6 Ab6:4', 16: 'r:4 Ab6 Db7' }), vol: 1 },
      box: { notes: [bars(8, {}), harmony(melody.replace('{vib}', '').split('|').slice(8, 12), 'Db major', 2), bars(4, {})], vol: 0.8 },
      reed: { notes: 'Db4:2. | F4:2. | Eb4:2. | C4:2. | Db4:2. | Db4:4 F4 G4 | Gb4:2. | Eb4:2 C4:4 | Db4:2. | Db5:4 C5 Bb4 | Gb4:2. | Gb4:4 F4 Eb4 | F4:2. | D4:2. | Gb4:2. | F4:2.', vol: 0.7 },
      cradle: rock(stalk), keys: each(stalk, (a) => `. *${a}^ *${a}^`), sheets: { notes: rock(stalk), vol: [0.6, 1.1] },
      bass: 'Db2:2 Ab2:4 | Db2:2 Ab2:4 | C3:2 Ab2:4 | F2:2 C3:4 | Eb2:2 Bb2:4 | Eb2:2 Bb1:4 | Gb2:2 Bb2:4 | Ab2:2 Eb2:4 | Db2:2 Ab2:4 | Bb1:2 F2:4 | Eb2:2 Bb2:4 | Gb2:2 Db2:4 | Ab2:2 Db2:4 | Bb1:2 D2:4 | Eb2:2 Bb2:4 | Db2:2 Ab2:4',
      grr: { notes: 'Ab1:2. | -:2. | . | .', oct: 1 }, air: OUT, phew: '. | . | r:4 Ab6:8 >Eb6:4. | . | . | . | r:4 Bb6:8 >Db6:4. | . | . | . | r:4 Bb6:8 >Eb6:4. | . | . | . | r:4 Bb6:8 >Eb6:4. | .',
      cot: { swish: 'x x x', shaker: 'xoxoxo', phat: '. o o', tri: 'x . . | . | . | .' }, drum: { kick: 'o . .' },
      roll: { notes: rock(stalk), vol: 0.8 }, guns: { tomL: 'x.oxoo', kick: 'x . .' }, lamps: rock(stalk),
    } },

    // In ... and? Is she ...? Do something. You do something. Shh.
    H: { bars: 6, play: {
      grr: { notes: 'Eb2:2. | . | . | . | . | Eb2:2.', vol: [1, 1, 1, 1, 1, 1.3] }, cradle: { notes: '*Eb7:2. | *Eb7:2. | . | . | . | *Eb7:2.', vol: [1, 0.6, 1] }, cot: { tri: 'x..... | . | . | .....x | . | .', guiro: '. | . | . | . | . | x..x..', phat: '. | x..x.. | x..x.. | x..... | . | .' },
      bass: 'Eb2:2. | Eb2^:4 r:2 | . | . | r:4. Bb1:8 C2 D2 | Eb2:4. Bb1:4.', sheets: { notes: '. | *Eb7sus4:2. | -:2. | -:2. | . | *Eb7:2.', vol: 0.8 }, keys: '. | . | . | . | . | . . *Eb7^ . . *Eb7^',
      box: 'Bb4:4. r:4. | . | . | r:4. Bb4?^:4. | . | r:4. Bb4:8 Bb4 B4', snort: '. | . | . | . | Eb3!{shake}:4. >Bb2:4. | .', phew: '. | . | . | . | . | F6:4. >Bb5:4.',
      guns: { tomL: '. | . | . | ....oo | XxxXxx | xxxxxx' }, roll: { notes: '. | *Eb7:2. | -:2. | -:2. | *Eb7:2. | *Eb7:2.', vol: [0.4, 1.4] },
    } },

    // She has turned over. The draught comes from the other side now, and it goes up.
    U: { bars: 8, play: {
      flugel: 'Bb3:4 C4:8 Eb4:4. | Bb3:4 C4:8 Eb4:4. | B3:4 C#4:8 E4:4. | B3:4 C#4:8 G#4:4. | C4:4 D4:8 F4:4. | C4:4 D4:8 A4:4. | Bb4:8 Ab4 G4 F4 G4 Ab4 | Bb4:4. r:4.',
      box: '. | r:4. Bb4:8 Eb5 G5 | . | r:4. B4:8 E5 G#5 | . | r:4. C5:8 F5 A5 | . | Bb5:4. r:8 Bb4 B4', reed: 'G4:2. | Bb4:2. | G#4:2. | B4:2. | A4:2. | C5:2. | Db5{trill}:2. | Bb4:8 C5 D5 Eb5 F5 G5',
      cradle: { notes: rock(heave), vol: [0.8, 1.3] }, sheets: { notes: rock(heave), vol: [0.6, 1.6] }, ooh: { notes: rock(heave), vol: [0.3, 1.2] }, keys: pah(heave), bass: oom(['Eb2 Bb1', 'Eb2 G2', 'E2 B1', 'E2 G#2', 'F2 C2', 'F2 A2', 'Eb2 Bb1', 'Eb2 Bb1']),
      grr: 'Eb2:2. | -:2. | E2:2. | -:2. | F2:2. | -:2. | Eb2:2. | -:2.', cot: { swish: 'x..x..', shaker: 'xooxoo', ride: '..o..o' }, drum: { kick: 'x..x..', tomL: bars(8, { 2: '...ooo', 4: '...ooo', 6: 'x..xoo', 8: 'x.xxxx' }), vol: [0.6, 1.1] },
      roll: { notes: rock(heave), vol: [0.6, 1.5] }, guns: { tomL: 'xxoxxo', kick: 'x..x..' }, lamps: rock(heave), big: { notes: rock(heave), vol: [0.5, 1.4] },
    } },

    // Over the clouds, by lamplight. Both tunes at once; they have been sharing a bed all along.
    D: { bars: 16, play: {
      box: { notes: hush(tune), vol: 1.05 }, stars: { notes: hush(tune), oct: 1, vol: 0.9 },
      flugel: { notes: [hook('Ab3'), hook('Ab3'), hook('Ab3'), 'F4:4 Ab4:8 B4:4 Ab4:8', 'Eb4:4 F4:8 C5:4.', 'Bb4:4 Ab4:8 G4:4 F4:8', 'Eb4:4 F4:8 Ab4:4.'].join(' | ').replaceAll('!', ''), vol: 1.1 },
      cello: ['C4:2.', 'Bb3:2.', 'D4:2.', 'Db4:2.', 'C4:2.', 'Ab3:2.', 'C4:4. Ab3:4.', 'G3:4. Bb3:4.', 'C4:2.', 'Bb3:2.', 'D4:2.', 'Db4:4. G3:4.', 'Ab3:4. B3:4.', 'C4:4. A3:4.', 'F3:4. Db4:4.', 'C4:2.'],
      cradle: rock(night), bass: oom(wheels), keys: pah(night), sheets: { notes: rock(night), vol: 1.2 }, ooh: rock(night),
      grr: { notes: IN16, vol: 0.9 }, air: OUT, phew: { notes: PHEW, vol: 0.8 }, cot: { swish: 'x..x..', shaker: 'xooxoo', ride: 'x.xx.x', phat: '..x..x' }, drum: { kick: 'x..x..', tri: 'x.....', crash: bars(16, { 1: 'o', 9: 'o' }) },
      roll: rock(night), guns: { tomL: 'xooxoo', kick: 'x..x..', snare: '..o..o' }, lamps: rock(night), big: rock(night),
    } },

    // Everybody out, on the side of the paw. Mind the third step.
    T: { bars: 4, play: {
      box: 'Ab5:4. G5:4. | F5:4. Eb5:4. | Db5:4. C5:4. | Bb4:4. r:8 Bb4 B4', cello: 'C4:4. Bb3:4. | Ab3:4. C4:4. | F3:4. Ab3:4. | G3:2.',
      cradle: rock('Ab Eb | Fm Ab | Db Ab | Eb7'), keys: pah('Ab Eb | Fm Ab | Db Ab | Eb7 Eb7'), bass: oom(['Ab2 G2', 'F2 Eb2', 'Db2 C2', 'Bb1 Eb2']), sheets: { notes: rock('Ab Eb | Fm Ab | Db Ab | Eb7'), vol: [1, 0.6] },
      grr: IN, air: OUT, phew: PHEW, cot, drum: { kick: 'x..x.. | o..o..' }, roll: { notes: rock('Ab Eb | Fm Ab | Db Ab | Eb7'), vol: 0.8 }, guns: { tomL: 'xooxoo', kick: 'x..x..' }, lamps: rock('Ab Eb | Fm Ab | Db Ab | Eb7'),
    } },
  },
  intro: 'I',
  form: 'A W H U D T',
});
