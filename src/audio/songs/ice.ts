// Purrmafrost: an ice-cream van has got as far north as a van can get, and it is still playing its chime. In A flat, where everything is
// slightly frosted.
//
// Two clocks in one bar: the tunes are skating waltzes, three steps to the bar, and the engine underneath counts the same bar as two, which
// is where the speed comes from. The celesta skates (A), the van drives past with the Zoomies motif on its roof (C), the penguins carry the
// tubas (A2). In the submarine (B) the captain is at the organ, as captains are, and the sonar has the tune; the last ping says "mew". Then
// the ice closes (U): the skaters' tune again at half the speed, from very far away, with one slow heart in it that has been waiting for
// his dinner for 40,000 years. A crack (R), and everybody is back at the counter. At the end the battery of the van gives up, and is
// talked out of it (T).
import { motif, song } from '../sequencer.ts';

const at = (n: number, bars: Record<number, string>): string => Array.from({ length: n }, (_, i) => bars[i + 1] ?? '.').join(' | ');
const each = (bars: string, f: (x: string) => string): string => bars.split('|').map((b) => f(b.trim())).join(' | ');
/** One chord a bar. */
const long = (bars: string): string => each(bars, (x) => `*${x}`);
/** The engine: bass notes in the two holes after every beat. */
const engine = (bars: string): string => each(bars, (x) => { const [r, f = r] = x.split(/\s+/); return `${r}^ ${r} ${r}^ ${r}^ ${f} ${r}^`; });
/** Oom, pah, pah. */
const pah = (bars: string): string => each(bars, (x) => `. *${x}^ *${x}^`);

const skate = 'Ab | Ab | Fm7 | Fm7 | Db | Db | Eb7 | Eb7 | Ab | C7 | Fm | Ab7 | Db | Dbm | Eb7 | Ab';
const skateBass = 'Ab1 Eb2 | Ab1 Eb2 | F1 C2 | F1 C2 | Db2 Ab1 | Db2 Ab1 | Eb2 Bb1 | Eb2 Bb1 | Ab1 Eb2 | C2 G1 | F1 C2 | Gb1 Ab1 | Db2 Ab1 | E2 Db2 | Eb2 Bb1 | Ab1 Eb2';
const tune = [
  'Eb5:4 Ab5 C6', 'Bb5:2 Ab5:4', 'C6:4 Eb6 C6', 'F5:2 r:4', 'F5:4 Ab5 Db6', 'C6:2 Bb5:4', 'G5:4. Ab5:8 Bb5:4', 'Eb5:2 r:4',
  'Eb5:4 Ab5 C6', 'E6!:2 Bb5:4', 'C6:4. Db6:8 C6:4', 'Ab5:2 Gb5:4', 'F5:4. Ab5:8 Db6:4', 'E6!:4 Db6 Ab5', 'G5:4 Bb5 Db6', 'Ab5:2 r:4',
];
const van = 'Ab | Cm7 | Bbm7 | Eb7 | Fm | Ab7 | Db | Dbm | Ab | C7 | Fm | Ab7 | Db | Dbm | Eb7 | Ab';
const vanBass = 'Ab1 Eb2 | C2 G1 | Bb1 F2 | Eb2 Bb1 | F1 C2 | Gb1 Ab1 | Db2 Ab1 | E2 Db2 | Ab1 Eb2 | C2 G1 | F1 C2 | Gb1 Ab1 | Db2 Ab1 | E2 Db2 | Eb2 Bb1 | Ab1 Eb2';
const chime = [
  motif('Ab4', 'major', 'waltz'),
  'Eb5:4 F5 Ab5', 'Eb5:4 F5 C6', 'Db6:4 C6 Ab5', 'E5:2.', 'Eb5:4 F5 Ab5', 'G5:4 Bb5 E6!', 'F6!:4 Eb6 C6', 'Ab5:2.',
  'Db6:4. C6:8 Bb5:4', 'Ab5:4 B5 Db6', 'Eb6!:4 Db6 G5', 'Ab5:2 r:4',
];
const deep = 'Fm | Fm | Dbmaj7 | Dbmaj7 | Bbm | Bbm | C7 | C7', deepBass = 'F1 C2 | F1 C2 | Db2 Ab1 | Db2 Ab1 | Bb1 F2 | Bb1 F2 | C2 G1 | C2 E2';

const drive = { kick: 'x..x..', clap: '...x..', hat: 'oxxoxx', ohat: '..x..x' };

export default song({
  id: 'ice', title: 'Best Served Cold',
  bpm: 198, meter: '3/4', key: 'Ab major', space: 'hall', reverb: 0.8, echo: { beats: 1.5, feedback: 0.42, tone: 3000 },
  tracks: {
    kit: { kit: 'electro', vol: 1.05 },
    skates: { kit: 'brush', vol: 0.9 },
    ice: { kit: 'orchestra', vol: 0.7, rev: 0.4 },
    bass: { inst: 'synthBass', vol: 1.15, pump: 0.2 },
    floor: { inst: 'subBass', vol: 0.55 },
    frost: { inst: 'synthPluck', vol: 0.4, pan: -0.4, echo: 0.3, range: 'Eb4 Eb5', arp: { rate: 8, mode: 'updown', octaves: 1 } },
    pizz: { inst: 'pizzicato', vol: 0.5, pan: 0.38, range: 'Eb4 Eb5', voicing: 'triad' },
    pad: { inst: 'warmPad', vol: 0.4, range: 'Eb3 Eb4', voicing: 'open' },
    glass: { inst: 'glassPad', vol: 0.5, range: 'Ab3 Ab4', voicing: 'open' },
    tuba: { inst: 'tuba', vol: 0.75, pan: -0.15 },
    organ: { inst: 'pipeOrgan', vol: 0.55, pan: -0.1, range: 'F3 F4', voicing: 'triad' },
    howl: { inst: 'windHowl', vol: 0.3, pan: -0.3 },
    air: { inst: 'riser', vol: 0.35 },
    // tunes
    celesta: { inst: 'celesta', vol: 1.35, stem: 'lead', echo: 0.12, pan: -0.05 },
    bells: { inst: 'glockenspiel', vol: 0.35, stem: 'lead', pan: 0.25 },
    van: { inst: 'musicBox', vol: 0.92, stem: 'lead', pan: 0.08, echo: 0.1, fx: { hp: 420, lp: 5200, drive: 0.3, vibrato: [0.8, 18] } }, // through the tin horn on its roof
    far: { inst: 'musicBox', vol: 0.62, stem: 'lead', pan: -0.12, rev: 1, echo: 0.6, fx: { hp: 300, lp: 2400, vibrato: [0.5, 26] } }, // the same van, a hundred metres of ice away
    strings: { inst: 'strings', vol: 0.62, stem: 'lead', pan: 0.12 },
    penguin: { inst: 'clarinet', vol: 1.4, stem: 'lead', pan: -0.18 },
    sonar: { inst: 'ping', vol: 1, stem: 'lead', pan: 0.3, echo: 0.55, rev: 0.6 },
    crew: { inst: 'meow', vol: 0.7, stem: 'lead', pan: 0.3, echo: 0.5, rev: 0.6 },
    // last lap: he is awake, and he runs like somebody with a club
    club: { kit: 'taiko', vol: 0.75, stem: 'final' },
    fur: { inst: 'trombone', vol: 0.75, stem: 'final', pan: -0.3 },
    sparks: { inst: 'glockenspiel', vol: 0.6, stem: 'final', pan: 0.35 },
  },
  sections: {
    // Nothing for miles. And then, from behind the horizon, that chime.
    I: { bars: 8, play: {
      sonar: at(8, { 1: 'Eb6', 5: 'Eb6' }), van: { notes: [motif('Ab4', 'major', 'waltz'), motif('Ab4', 'major', 'waltz')], vol: [0.25, 1], cut: [700, 9000] },
      glass: { notes: 'Ab3+Eb4 | -:2. | -:2. | -:2. | *Ab | *Cm7 | *Bbm7 | *Eb7', vol: 0.8 }, floor: 'Ab1 | -:2. | -:2. | -:2. | Ab1 | C2 | Bb1 | Eb2',
      frost: { notes: '. | . | . | . | *Ab | *Cm7 | *Bbm7 | *Eb7', vol: [0, 0.4, 1] },
      kit: { kick: '. | . | . | . | x..... | x..... | x..x.. | x..x..', hat: '. | . | . | . | .xx.xx | .xx.xx | .xx.xx | .xx.xx', snare: '. | . | . | . | . | . | ...... | xx.xxx' },
      air: at(8, { 7: 'Eb6', 8: 'Eb7' }),
    } },

    // Skaters.
    A: { bars: 16, play: {
      celesta: tune, bells: { notes: tune, oct: 1, vol: 0.7 }, sonar: at(16, { 4: 'r:4 Ab5:2', 8: 'r:4 Bb5:2', 16: 'r:4 Eb6:2' }),
      bass: engine(skateBass), frost: long(skate), pad: long(skate), pizz: pah(skate),
      kit: { kick: drive.kick, hat: '.xx.xx', clap: '. | . | . | . | . | . | . | . | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x.x' },
      skates: { swish: 'x..o..' },
      club: { kick: 'x..x..', tomM: '..xx.x', rim: at(16, { 8: 'x.xx.x', 16: 'x.xxxx' }) }, fur: at(16, { 4: 'r:4 Ab2!^:4 Ab2^', 8: 'r:4 Eb3!^:4 Eb3^', 12: 'r:4 Ab2!^:4 C3^', 16: 'r:4 Eb3!^:4 Ab2^' }),
      sparks: at(16, { 4: 'Eb6 F6 Ab6 Bb6 C7 Eb7', 8: 'Eb6 G6 Bb6 Db7 Bb6 G6', 12: 'Eb6 Gb6 Ab6 C7 Ab6 Gb6', 16: 'Ab6 C7 Eb7 C7 Ab6 r' }),
    } },

    // Here it comes. Nobody has ever seen the driver.
    C: { bars: 16, play: {
      van: chime, celesta: { notes: chime, vol: 0.7 },
      strings: { notes: 'C5 | Eb5 | Db5 | G4:2 Bb4:4 | C5 | Eb4:2 Ab4:4 | F4 | Ab4:2 Db5:4 | C5 | Bb4:2 C5:4 | Ab4 | C5:2 Eb5:4 | F5 | E5 | Db5:2 Bb4:4 | C5', vel: 80 },
      bass: engine(vanBass), frost: long(van), pad: long(van), pizz: pah(van),
      kit: { ...drive, crash: at(16, { 1: 'x.....', 9: 'x.....' }), snare: at(16, { 8: '...xxx', 16: '..xxxx' }) }, skates: { ride: 'x.x.x.' },
      club: { kick: 'x..x..', tomM: '..xx.x', tomL: at(16, { 8: 'x.xx.x', 16: 'x.xx.x' }), clap: '...x..' },
      fur: at(16, { 4: 'r:4 Eb3!^:4 Eb3^', 8: 'r:4 Ab2!^:4 Ab2^', 12: 'r:4 Ab2!^:4 C3^', 16: 'r:4 Eb3!^:4 Ab2^' }),
      sparks: each(van, (x) => ({ Ab: 'Eb6 Ab6 C7 Ab6 Eb6 Ab6', Cm7: 'Eb6 G6 C7 G6 Eb6 G6', Bbm7: 'F6 Ab6 Db7 Ab6 F6 Ab6', Eb7: 'Eb6 G6 Bb6 G6 Db7 Bb6', Fm: 'F6 Ab6 C7 Ab6 F6 Ab6', Ab7: 'Eb6 Gb6 C7 Gb6 Eb6 Gb6', Db: 'F6 Ab6 Db7 Ab6 F6 Ab6', Dbm: 'E6 Ab6 Db7 Ab6 E6 Ab6', C7: 'E6 G6 Bb6 G6 E6 G6' })[x]!),
    } },

    // Penguins, on their bellies, without looking.
    A2: { bars: 16, like: 'A', play: {
      celesta: { notes: tune, vol: 0.85 }, bells: null,
      penguin: at(16, { 1: 'Ab3:8^ C4 Eb4 C4 Ab4^ r', 2: 'Bb3:8^ Eb4 G4 Eb4 Bb4^ r', 3: 'Ab4:8 G4 F4 Eb4 C4^ r', 4: 'Bb4:8 A4 Bb4 C5 Eb5^ r', 5: 'Db4:8^ F4 Ab4 F4 Db5^ r', 6: 'C5:8 Bb4 Ab4 F4 Db4^ r', 7: 'Bb3:8 Eb4 G4 Bb4 Db5^ r', 8: 'r:8 D5 Eb5 D5 Db5 Bb4', 9: 'Ab4:8 G4 Ab4 C5 Eb5^ r', 10: 'E4:8 G4 Bb4 C5 G4^ r', 11: 'F4:8 Ab4 C5 Ab4 F4^ r', 12: 'Gb4:8 F4 Gb4 Ab4 C5^ r', 13: 'Db5:8 C5 Db5 Ab4 F4^ r', 14: 'E4:8 Ab4 B4 Db5 E5^ r', 15: 'Eb5:8 Db5 Bb4 G4 Eb4 G4', 16: 'Ab4^:4 Eb4^ Ab3^' }),
      tuba: 'Ab2^ Eb2^ . | Ab2^ Eb2^ . | F2^ C3^ . | F2^ C3^ . | Db3^ Ab2^ . | Db3^ Ab2^ . | Eb2^ Bb2^ . | Eb2^ Bb2^ . | Ab2^ Eb2^ . | C3^ G2^ . | F2^ C3^ . | Gb2^ Ab2^ . | Db3^ Ab2^ . | E2^ Ab2^ . | Eb2^ Bb2^ . | Ab2^ Eb2^ Ab2^',
      frost: null, kit: { ...drive, crash: at(16, { 1: 'x.....' }), snare: at(16, { 8: '..x.xx', 16: 'x..xxx' }) },
      skates: { swish: 'x..o..', woodH: at(16, { 4: 'x.x.x.', 8: 'x.xxx.', 12: 'x.x.x.', 16: 'x.x...' }), woodL: at(16, { 4: '.x.x.x', 8: '.x...x', 12: '.x.x.x' }) },
    } },

    // In through the nose. The crew has been asleep since the last ice age but one.
    B: { bars: 16, play: {
      organ: { notes: [long(deep), long('Fm | Fm | Dbmaj7 | Dbmaj7 | Bbm | Bbm | C7 | C7')], vol: [0.8, 1.15] },
      sonar: ['C6:2 F5:4', 'Ab5:2.', 'r:2.', 'C6:4 Ab5 F5', 'Db6:2 Bb5:4', 'F5:2.', 'r:2.', 'E5:4 G5 Bb5', 'C6:2 F5:4', 'Ab5:2.', 'F6:2 Eb6:4', 'C6:4 Ab5 F5', 'Db6:2 Bb5:4', 'F5:2.', 'E5:4 G5 Bb5', 'r:2.'],
      crew: { notes: at(16, { 16: 'C5:4+8{scoop} r:4.' }), vol: 1.2 },
      strings: { notes: '. | . | . | . | . | . | . | . | F4:2._ | Ab4:2._ | C5:2._ | Ab4:2 F4:4 | Bb4:2._ | Db5:2 F5:4 | E5:2._ | G5:2 Bb5:4', vol: [0, 0, 1, 1.3] },
      bass: engine(`${deepBass} | ${deepBass}`), floor: 'F1 | F1 | Db2 | Db2 | Bb1 | Bb1 | C2 | C2',
      frost: { notes: long(`${deep} | ${deep}`), cut: [900, 1500, 5000] },
      kit: { kick: 'x..x..', rim: 'x.x..x', hat: '.xx.xx', tomL: at(16, { 8: '...xxx', 16: '..xxxx' }), clap: '. | . | . | . | . | . | . | . | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x.. | ...x..' },
      ice: { crash: at(16, { 1: 'o.....' }) },
      club: { kick: 'x..x..', tomM: '..xx.x', rim: 'x.xx.x' }, fur: at(16, { 4: 'r:4 F3!^:4 F3^', 8: 'r:4 C3!^:4 E3^', 12: 'r:4 F3!^:4 F3^', 16: 'r:4 C3!^:4 E3^' }),
      sparks: at(16, { 7: 'E6 G6 Bb6 G6 E6 G6', 8: 'C7 Bb6 G6 E6 G6 Bb6', 15: 'E6 G6 Bb6 G6 E6 G6', 16: 'C7 Bb6 G6 E6 G6 Bb6' }),
    } },

    // Under the ice. Somewhere up there it is still summer, relatively speaking.
    U: { bars: 16, play: {
      far: { notes: ['Eb5:2 Ab5:4', '-:4 C6:2', 'Bb5:2.', '-:4 Ab5:2', 'C6:2 Eb6:4', '-:4 C6:2', 'F5:2.', '.', 'F5:2 Ab5:4', '-:4 Db6:2', 'C6:2.', '-:4 Bb5:2', 'G5:2.', 'Ab5:4 Bb5:2', 'Eb5:2.', '.'], vol: 1, cut: [1300, 900] },
      celesta: { notes: at(16, { 8: 'r:4 Eb6:4 Ab6', 12: 'r:4 Ab6? F6?', 16: 'r:4 G6? Eb6?' }), vol: 0.6 },
      glass: 'Ab3+Eb4+Ab4 | -:2. | C4+Eb4+Ab4 | -:2. | Ab3+C4+F4 | -:2. | Ab3+C4+F4 | -:2. | Ab3+Db4+F4 | -:2. | F3+Ab3+Db4 | -:2. | G3+Bb3+Eb4 | -:2. | G3+Db4+Eb4 | -:2.',
      pad: { notes: 'Ab2+Eb3 | -:2. | Ab2+Eb3 | -:2. | F2+C3 | -:2. | F2+C3 | -:2. | Db3+Ab3 | -:2. | Db3+Ab3 | -:2. | Eb3+Bb3 | -:2. | Eb3+Bb3 | -:2.', vol: 1.1 },
      floor: 'Ab1 | -:2. | Ab1 | -:2. | F1 | -:2. | F1 | -:2. | Db2 | -:2. | Db2 | -:2. | Eb2 | -:2. | Eb2 | -:2.',
      sonar: { notes: at(16, { 4: 'r:4 Eb6:2', 8: 'r:4 Ab5:2', 12: 'r:4 Db6:2', 16: 'r:4 Bb5:2' }), vol: 0.45 },
      howl: { notes: at(16, { 1: 'Eb4', 2: '-:2.', 3: '-:2.', 9: 'Ab4', 10: '-:2.', 11: '-:2.' }), vol: 0.8 },
      ice: { kick: 'x.o... | .', tomL: at(16, { 15: '...o.o', 16: '..o.xx' }), vol: 0.8 }, // a heart, and then two eyelids
      club: { tomL: 'x..... | ...o..', vol: 0.7 }, fur: { notes: at(16, { 8: 'r:4 Ab2^:4 C3^', 16: 'r:4 Bb2^:4 G2^' }), vol: 0.6 },
    } },

    // Crack.
    R: { bars: 8, play: {
      van: { notes: [motif('Ab4', 'major', 'waltz').split('|').slice(0, 2).join('|'), 'Eb5:4 F5 Eb6', 'Eb5:4 F5 C6', 'Bb5:4 Db6 Eb6', 'Bb5:4 Db6 F6', 'G6:4 F6 Eb6', 'Db6:4 Bb5 G5'], cut: [900, 2500, 12000], vol: [0.6, 1] },
      strings: { notes: 'Eb4 | F4 | G4 | Ab4 | Bb4 | Db5 | Eb5 | G5:2 Bb5:4', vol: [0.6, 1.5] }, frost: { notes: '*Fm7 | *Fm7 | *Db | *Db | *Eb7 | *Eb7 | *Eb7 | *Eb7', cut: [500, 2000, 9000] },
      pad: '*Fm7 | *Fm7 | *Db | *Db | *Eb7 | *Eb7 | *Eb7 | *Eb7', floor: 'F1 | F1 | Db2 | Db2 | Eb2 | Eb2 | Eb2 | Eb2:2 r:4',
      bass: { notes: at(8, { 5: 'Eb2 Eb2 Eb2 Eb2 Eb2 Eb2', 6: 'Eb2 Eb2 Eb2 Eb2 Eb2 Eb2', 7: 'Eb2 Eb2 Eb2 Eb2 Eb2 Eb2', 8: 'Eb2 Eb2 Eb2 Eb2 G2 Bb2' }), cut: [300, 600, 3000] },
      ice: { kick: 'X.....', snare: '. | . | . | . | o..o.. | o.oo.o | oooooo | xxxxXX', crash: at(8, { 1: 'x.....' }), tomL: '...x.. | ...x.. | ...x.. | ...x.x | x..x.. | x..x.. | x.xx.x | xxxxxx' },
      kit: { kick: '. | . | . | . | x..x.. | x..x.. | x..x.. | x.....', hat: '. | . | .xx.xx | .xx.xx | .xx.xx | .xx.xx | xxxxxx | xxx...' }, air: at(8, { 5: 'Eb6', 7: 'Eb6', 8: 'Eb7' }),
      club: { kick: 'x..x..', tomM: '. | . | . | . | ..xx.x | ..xx.x | xxxxxx | XXXXXX' }, fur: at(8, { 6: 'r:4 Eb3!^:4 Eb3^', 8: 'Eb3:4 >G3 >Bb3!' }),
    } },

    // Two scoops of everything.
    C2: { bars: 16, like: 'C', play: {
      celesta: { notes: chime, oct: 1, vol: 0.6 }, bells: { notes: chime, oct: 1, vol: 0.9 }, sonar: at(16, { 4: 'r:4 Eb6:2', 8: 'r:4 Ab5:2', 12: 'r:4 Ab5:2' }),
      strings: { notes: 'Ab5 | G5:2 Eb5:4 | F5:2 Db5:4 | Bb4:4 Db5 G5 | Ab5 | Eb5:2 Gb5:4 | F5:2 Ab5:4 | B5:2 Ab5:4 | Ab5 | G5:2 Bb5:4 | Ab5:2 C6:4 | Eb6:4 C6 Gb5 | F5:2 Ab5:4 | Ab5:2 E5:4 | Db5:4 G5 Bb5 | C6', vol: 1.35 },
      tuba: 'Ab2^ . . | C3^ . . | Bb2^ . . | Eb2^ . Bb2^ | F2^ . . | Gb2^ . . | Db3^ . . | E2^ . Db3^ | Ab2^ . . | C3^ . . | F2^ . . | Gb2^ . Ab2^ | Db3^ . . | E2^ . . | Eb2^ . Bb2^ | Ab2^ Eb2^ Ab2^',
      penguin: { notes: at(16, { 4: 'r:8 G4 Bb4 Db5 Eb5^ r', 8: 'r:8 E4 Ab4 B4 Db5^ r', 12: 'r:8 Gb4 Ab4 C5 Eb5^ r', 16: 'r:8 G4 Ab4 C5 Eb5^ r' }), vol: 0.9 },
    } },

    // The battery. The customers look at it. It thinks again.
    T: { bars: 4, play: {
      van: ['Eb5:4 F5 Ab5', 'Eb5:4{fall} r:2', 'r:2.', 'Eb5:4 G5 Bb5'], sonar: at(4, { 3: 'Eb6:2.' }),
      kit: { kick: 'x..x.. | x..... | . | ...x..', hat: '.xx.xx | . | . | .xx.xx', snare: '. | . | . | ..xxxX' }, bass: at(4, { 1: 'Ab1^ Ab1 Ab1^ Ab1^ Eb2 Ab1^', 2: 'Ab1:4{fall} r:2', 4: 'Eb2:4 F2 G2' }),
      frost: at(4, { 1: '*Ab', 4: '*Eb7' }), pad: '*Ab | *Db | *Dbm | *Eb7', club: { tomM: at(4, { 1: '..xx.x', 3: '....oo', 4: 'xxxxXX' }) }, fur: at(4, { 3: 'r:4 Ab2^:4 r', 4: 'r:4 Eb3!^:4 G2^' }),
    } },
  },
  intro: 'I',
  form: 'A C A2 B U R C2 T',
});
