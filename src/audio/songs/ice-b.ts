// Twenty Thousand Licks Under the Ice: the van's chime by night, and the clock is a submarine.
//
// The sonar goes "ping" every two bars, on one note, and does not care what the harmony is doing. Everybody else has set his watch by it: the
// skaters' waltz has four steps to the bar now and takes its time (A), and the drums walk at half the speed at which the bass runs. At 200
// quarters a minute two bars are 2.4 seconds, which is also how often the torpedo tube opens (PING in track/defs/ice_back_plan.ts).
//
// The chime comes past with the Zoomies motif (C), and the choir of the northern lights leans on it. Then: silent running (B). A second ping
// answers the first, seven beats later. The next time six. Five. Something is coming closer, and at zero it says "mew". Under the ice there is
// only the chime from far above, at half speed (U). Then the ice lets go (R), and the whole boat comes up through the roof with its organ, its
// penguins and its captain, a tone at a time (K).
import { motif, song } from '../sequencer.ts';

const at = (n: number, hits: Record<number, string>): string => Array.from({ length: n }, (_, i) => hits[i + 1] ?? '.').join(' | ');
const each = (bars: string, f: (x: string) => string): string => bars.split('|').map((b) => f(b.trim())).join(' | ');
const long = (bars: string): string => each(bars, (x) => `*${x}`);
/** The engine room: eighth notes, with a hop onto the fifth. */
const engine = (bars: string): string => each(bars, (x) => { const [r, f = r] = x.split(/\s+/); return `${r}! ${r}^ ${r}^ ${r} ${r}^ ${r}^ ${f} ${r}^`; });
const offbeat = (bars: string): string => each(bars, (x) => `. *${x}^ . *${x}^`);

/** Written in A flat, played in F, where the water is. */
const DEEP = -3;
const PING = 'Eb6:1 | .';

const skate = 'Ab | Ab | Fm7 | Fm7 | Db | Db | Eb7 | Eb7 | Ab | Cm7 | Fm | Ab7 | Db | Bbm7 | Eb7 | Ab';
const skateBass = 'Ab1 Eb2 | Ab1 Eb2 | F2 C2 | F2 C2 | Db2 Ab1 | Db2 Ab1 | Eb2 Bb1 | Eb2 Bb1 | Ab1 Eb2 | C2 G1 | F2 C2 | Gb2 Eb2 | Db2 Ab1 | Bb1 F2 | Eb2 Bb1 | Ab1 Eb2';
/** The skaters' tune with a fourth step in it. */
const tune = [
  'Eb5:4 Ab5:4 C6:2', 'Bb5:2. Ab5:4', 'C6:4 Eb6:4 C6:2', 'F5:2. r:4', 'F5:4 Ab5:4 Db6:2', 'C6:2. Bb5:4', 'G5:4. Ab5:8 Bb5:2', 'Eb5:2. r:4',
  'Eb5:4 Ab5:4 C6:2', 'Eb6:2. Bb5:4', 'C6:4. Db6:8 C6:2', 'Ab5:2. Gb5:4', 'F5:4. Ab5:8 Db6:2', 'F6:2 Db6:4 Bb5:4', 'G5:4 Bb5:4 Db6:2', 'Ab5:2. r:4',
];
const van = 'Ab | Fm7 | Bbm7 | Eb7 | Ab | Fm7 | Db | Eb7 | Ab | Ab7 | Db | Bbm7 | Fm | Db | Eb7 | Ab';
const vanBass = 'Ab1 Eb2 | F2 C2 | Bb1 F2 | Eb2 Bb1 | Ab1 Eb2 | F2 C2 | Db2 Ab1 | Eb2 Bb1 | Ab1 Eb2 | Gb2 Eb2 | Db2 Ab1 | Bb1 F2 | F2 C2 | Db2 Ab1 | Eb2 Bb1 | Ab1 Eb2';
const chime = [
  motif('Ab4', 'major', 'bar'), 'Eb5 F5 Ab5 -', 'Eb5 F5 C6 -', 'Db6 C6 Ab5 -', 'G5 - Bb5 -',
  'Eb5 F5 Ab5 -', 'Eb5 Gb5 C6 -', 'F6 - Eb6 Db6', 'Db6 - C6 Bb5', 'C6 - Ab5 F5', 'Ab5 Db6 F6 -', 'Eb6 Db6 G5 -', 'Ab5 - - .',
].join(' | ');
const lights = 'C5 | Eb5 | Db5 | G4:2 Bb4 | C5 | Ab4 | F4:2 Ab4 | Bb4 | C5 | Eb5:2 C5 | Db5 | F5 | C5 | F5 | Db5:2 Bb4 | C5';
const deep = 'Fm | Fm | Dbmaj7 | Dbmaj7 | Bbm7 | Bbm7 | Cm7 | Cm7', deepBass = 'F2 C2 | F2 C2 | Db2 Ab1 | Db2 Ab1 | Bb1 F2 | Bb1 F2 | C2 G1 | C2 G1';
/** A hundred to the minute for the feet, four hundred for the hands. */
const walk = { kick: 'x..x.... | ..x.....', clap: '....x...', hat: 'xoxoxoxo' };

export default song({
  id: 'ice-b', title: 'Twenty Thousand Licks Under the Ice',
  bpm: 200, key: 'F major', space: 'cosmos', reverb: 0.75, echo: { beats: 3, feedback: 0.42, tone: 2800 },
  tracks: {
    kit: { kit: 'electro', vol: 1.05 },
    ice: { kit: 'orchestra', vol: 0.75, rev: 0.4 },
    skates: { kit: 'brush', vol: 0.9 },
    sonar: { inst: 'ping', transpose: DEEP, vol: 1, pan: 0.05, echo: 0.4, rev: 0.6 }, // the clock: in the music, so that it never stops
    bass: { inst: 'synthBass', transpose: DEEP, vol: 1.1, pump: 0.2 },
    floor: { inst: 'subBass', transpose: DEEP, vol: 0.55 },
    frost: { inst: 'synthPluck', transpose: DEEP, vol: 0.42, pan: -0.4, echo: 0.2, range: 'Eb4 Eb5', arp: { rate: 8, mode: 'updown', octaves: 1 } },
    pizz: { inst: 'pizzicato', transpose: DEEP, vol: 0.5, pan: 0.38, range: 'Eb4 Eb5', voicing: 'triad' },
    pad: { inst: 'warmPad', transpose: DEEP, vol: 0.42, range: 'Eb3 Eb4', voicing: 'open' },
    organ: { inst: 'pipeOrgan', transpose: DEEP, vol: 0.5, pan: -0.1, range: 'F3 F4', voicing: 'triad' },
    aurora: { inst: 'choirOoh', transpose: DEEP, vol: 0.62, pan: 0.15, rev: 0.6 },
    howl: { inst: 'windHowl', transpose: DEEP, vol: 0.3, pan: -0.3 },
    air: { inst: 'riser', transpose: DEEP, vol: 0.35 },
    // tunes
    vibes: { inst: 'vibraphone', transpose: DEEP, vol: 1.5, stem: 'lead', pan: -0.06, rev: 0.4 },
    snow: { inst: 'celesta', transpose: DEEP, vol: 0.6, stem: 'lead', pan: 0.25, echo: 0.15 },
    van: { inst: 'musicBox', transpose: DEEP, vol: 1.15, stem: 'lead', pan: 0.08, echo: 0.12, fx: { hp: 420, lp: 5200, drive: 0.3, vibrato: [0.8, 18] } },
    far: { inst: 'musicBox', transpose: DEEP, vol: 0.8, stem: 'lead', pan: -0.12, rev: 1, echo: 0.4, fx: { hp: 300, lp: 2400, vibrato: [0.5, 26] } },
    contact: { inst: 'ping', transpose: DEEP, vol: 0.95, stem: 'lead', echo: 0.1, rev: 0.5 },
    captain: { inst: 'strings', transpose: DEEP, vol: 0.6, stem: 'lead', pan: 0.12 },
    penguin: { inst: 'clarinet', transpose: DEEP, vol: 0.95, stem: 'lead', pan: -0.2 },
    crew: { inst: 'meow', transpose: DEEP, vol: 0.9, stem: 'lead', pan: 0.1, echo: 0.3, rev: 0.6 },
    // last lap: all hands
    alarm: { inst: 'synthBrass', transpose: DEEP, vol: 0.62, stem: 'final', pan: -0.3 },
    hull: { kit: 'taiko', vol: 0.8, stem: 'final' },
    spray: { inst: 'glockenspiel', transpose: DEEP, vol: 0.5, stem: 'final', pan: 0.35, range: 'Eb5 Eb6', voicing: 'triad', arp: { rate: 8, mode: 'up', octaves: 2 } },
  },
  sections: {
    // Ping.
    I: { bars: 8, play: {
      sonar: PING, howl: { notes: 'Ab3 | -:1 | -:1 | -:1 | Eb4 | -:1 | -:1 | -:1', vol: [0.5, 1] }, floor: 'Ab1 | -:1 | -:1 | -:1 | Bb1 | -:1 | Eb2 | -:1', pad: '. | . | . | . | *Bbm7 | -:1 | *Eb7 | -:1',
      far: `. | . | . | . | ${motif('Ab4', 'major', 'bar')}`, frost: { notes: '. | . | . | . | *Bbm7 | *Bbm7 | *Eb7 | *Eb7', vol: [0, 0.4, 1] },
      kit: { kick: '. | . | . | . | x....... | ........ | x....... | ..x.x...', hat: '. | . | . | . | ..x...x. | ..x...x. | .xoxoxox | xoxoxoxo', clap: at(8, { 8: '....x.xx' }) }, air: at(8, { 7: 'Eb6', 8: 'Eb7' }),
    } },

    // Skating by moonlight. The moon has been down since October.
    A: { bars: 16, play: {
      vibes: tune, snow: { notes: at(16, { 4: 'r:4 C6:4 F6:2', 8: 'r:4 G5:4 Db6:2', 12: 'r:4 Eb6:4 C6:2', 16: 'r:4 C6:4 Eb6:2' }), vol: 0.9 }, sonar: PING,
      bass: engine(skateBass), frost: long(skate), pad: long(skate), pizz: { notes: offbeat(skate), vol: [0, 0.8, 1] },
      kit: walk, skates: { swish: 'x . o .', shaker: 'xoxoxoxo' }, ice: { tri: 'o . . . | .' },
      alarm: at(16, { 4: 'r:2 F4^:8 C5^ F5^:4', 8: 'r:2 Eb4^:8 Bb4^ Eb5^:4', 12: 'r:2 Gb4^:8 C5^ Eb5^:4', 16: 'r:2 Eb4^:8 Ab4^ C5^:4' }), hull: { kick: 'x..x.... | ..x.x...', tomM: '..x...x.', rim: '....x..x' }, spray: long(skate),
    } },

    // There goes the van. Its lights are off. It knows the way.
    C: { bars: 16, play: {
      van: chime, snow: { notes: chime, vol: 0.7 }, aurora: { notes: lights, vol: [0.7, 1.1] }, sonar: PING,
      bass: engine(vanBass), frost: long(van), pad: long(van), pizz: offbeat(van),
      kit: { ...walk, kick: 'x..x..x. | ..x.....', ohat: '. | ......x.', snare: at(16, { 8: '......xx', 16: '....xxxx' }), crash: at(16, { 1: 'x.......' }) }, skates: { shaker: 'xoxoxoxo', ride: 'x . x .' },
      alarm: at(16, { 4: 'r:2 Eb4^:8 G4^ Bb4^:4', 8: 'r:2 Eb4^:8 G4^ Bb4^:4', 12: 'r:2 F4^:8 Bb4^ Db5^:4', 16: 'r:2 Eb4^:8 Ab4^ C5^:4' }), hull: { kick: 'x..x..x. | ..x.x...', tomM: '..x...x.', rim: '....x..x' }, spray: long(van),
    } },

    // Silent running. Captain, there is something out there. It has whiskers.
    B: { bars: 16, play: {
      sonar: PING,
      contact: { notes: ['.', 'r:2. Ab5:4', '.', 'r:2 Ab5:2', '.', 'r:4 Ab5:2.', '.', 'Bb5:1', 'r:2. Ab5:4', '.', 'r:2 Ab5:2', '.', 'r:4 Ab5:2.', '.', '.', '.'], pan: [-0.9, 0.1], vol: [0.45, 1.2] },
      crew: at(16, { 15: 'Bb4{scoop}:2. r:4' }),
      organ: { notes: long(`${deep} | ${deep}`), vol: [0.8, 1.1] }, bass: { notes: engine(`${deepBass} | ${deepBass}`), cut: [500, 900, 4000] }, floor: 'F2 | F2 | Db2 | Db2 | Bb1 | Bb1 | C2 | C2', frost: { notes: long(`${deep} | ${deep}`), cut: [700, 1500, 5000] },
      captain: { notes: at(16, { 9: 'F4', 10: 'Ab4', 11: 'C5', 12: 'Ab4:2 F4', 13: 'Bb4', 14: 'Db5:2 F4' }), vol: [0.8, 1.2] },
      kit: { kick: 'x....... | .', rim: '....x... | ....x..x', hat: ['oxoxoxox', '%', '%', '%', '%', '%', '%', '%', 'xoxoxoxo', '%', '%', '%', '%', '%', '....x...', '....xxxx'] }, ice: { tomL: at(16, { 16: '....xxxx' }) },
      alarm: { notes: at(16, { 1: 'F4:1', 3: 'F4:1', 5: 'F4:1', 7: 'G4:1', 9: 'F4:1', 11: 'F4:1', 13: 'F4:1' }), vol: 0.8 }, hull: { kick: 'x..x.... | ..x.x...', tomM: '..x...x.' }, spray: { notes: long(`${deep} | ${deep}`), vol: 0.8 },
    } },

    // Under the ice. One can hear the van up there, waiting for customers.
    U: { bars: 8, play: {
      sonar: { notes: PING, vol: 1.1 }, far: { notes: ['Eb5:2 F5:2', 'Ab5:1', 'Eb5:2 F5:2', 'C6:1', 'Bb5:2 Ab5:2', 'F5:1', 'Eb5:1', '-:2 r:2'], vol: 1.3 }, pad: { notes: 'Ab2+Eb3 | -:1 | F3+C4 | -:1 | Db3+Ab3 | -:1 | Eb3+Bb3 | -:1', vol: 1.2 }, aurora: { notes: 'Eb4 | -:1 | Ab4 | -:1 | F4 | -:1 | G4 | -:1', vol: [0.5, 1] },
      floor: 'Ab1 | -:1 | F2 | -:1 | Db2 | -:1 | Eb2 | -:1', howl: { notes: 'Eb4 | -:1 | -:1 | -:1 | Ab3 | -:1 | Bb3 | -:1', vol: 0.8 },
      ice: { kick: 'x..o.... | ........', tomL: at(8, { 8: '......oo' }) }, kit: { hat: 'o . o .', vol: 0.8 }, hull: { kick: 'x..x.... | .', vol: 0.8 }, alarm: { notes: at(8, { 7: 'Eb4:1', 8: 'Eb4:1' }), vol: 0.8 }, spray: { notes: '*Ab | *Ab | *Fm | *Fm | *Db | *Db | *Eb | *Eb', vol: 0.7 },
    } },

    // The ice says "crack". All hands to the ceiling.
    R: { bars: 8, play: {
      sonar: PING, van: { notes: ['Eb5 F5 Ab5 -', 'Eb5 F5 C6 -', 'F5 Ab5 Db6 -', 'F5 Ab5 Eb6 -', 'G5 Bb5 Db6 -', 'G5 Bb5 Eb6 -', 'Bb5 Db6 F6 -', 'G6 F6 Eb6 Db6'], cut: [1200, 12000], vol: [0.6, 1] },
      captain: { notes: 'Eb4 | F4 | Ab4 | Bb4 | Bb4 | Db5 | Eb5 | G5:2 Bb5', vol: [0.6, 1.6] }, frost: { notes: '*Fm7 | *Fm7 | *Db | *Db | *Eb7 | *Eb7 | *Eb7 | *Eb7', cut: [600, 9000] }, pad: '*Fm7 | *Fm7 | *Db | *Db | *Eb7 | *Eb7 | *Eb7 | *Eb7', organ: { notes: '*Fm7 | *Fm7 | *Db | *Db | *Eb7 | *Eb7 | *Eb7 | *Eb7:2. r:4', vol: [0.5, 1.3] },
      bass: { notes: engine('F2 | F2 | Db2 | Db2 | Eb2 | Eb2 | Eb2 | Eb2'), cut: [400, 5000] }, air: at(8, { 5: 'Eb6', 7: 'Eb6', 8: 'Eb7' }),
      ice: { kick: 'X....... | .', crash: at(8, { 1: 'x.......' }), snare: '. | . | . | . | o...o... | o.o.o.o. | oooooooo | xxxxxxXX', tomL: 'x....... | x....... | x...x... | x...x... | x.x.x.x. | x.x.x.x. | xxxxxxxx | xxxxxxxx', vol: [0.7, 1] }, kit: { kick: 'x....... | x....... | x...x... | x...x... | x...x... | x...x... | x.x.x.x. | x.......', hat: 'xoxoxoxo' },
      hull: { kick: 'x..x..x.', tomM: '..x...x. | % | % | % | x.x.x.x. | % | xxxxxxxx | XXXXXXXX' }, alarm: at(8, { 2: 'F4:2 r:2', 4: 'F4:2 r:2', 5: 'G4:2 r:2', 6: 'G4:2 r:2', 7: 'Bb4:2 Bb4:2', 8: 'Bb4 Bb4 Bb4 Bb4' }), spray: { notes: '*Fm | *Fm | *Db | *Db | *Eb | *Eb | *Eb | *Eb', vol: [0.5, 1.2] },
    } },

    // Through the roof. One surfaces. One surfaces some more.
    K: { bars: 16, transpose: 2, play: {
      van: { notes: chime, vol: 0.85 }, vibes: { notes: chime, vol: 0.5 }, snow: { notes: chime, oct: 1, vol: 0.7 }, sonar: PING,
      penguin: { notes: at(16, { 1: 'r:2 Ab3^:8 C4^ Eb4^ Ab4^', 2: 'C5^:4 Ab4^ r:2', 3: 'r:2 F4^:8 Ab4^ Db5^ F4^', 4: 'G4^:4 Bb4^ r:2', 7: 'r:2 F4^:8 Ab4^ Db5^ Ab4^', 8: 'Bb4^:4 G4^ r:2', 9: 'r:2 Ab3^:8 C4^ Eb4^ Ab4^', 10: 'C5^:4 Gb4^ r:2', 12: 'r:2 F4^:8 Bb4^ Db5^ F4^', 13: 'C5^:4 Ab4^ r:2', 15: 'r:2 G4^:8 Bb4^ Db5^ G4^', 16: 'Ab4^:4 Eb4^ Ab3^ r' }), vol: 1 },
      captain: { notes: lights, oct: 1, vol: 0.9 }, aurora: { notes: lights, vol: 1.1 }, organ: { notes: long(van), vol: 0.9 },
      bass: engine(vanBass), frost: long(van), pad: long(van), pizz: offbeat(van),
      kit: { ...walk, kick: 'x..x..x. | x.x...x.', ohat: '..x...x.', hat: 'x.oxx.ox', snare: at(16, { 4: '......xx', 8: '....xxxx', 12: '......xx', 16: '....xxxx' }) }, ice: { crash: at(16, { 1: 'X.......', 9: 'x.......' }) }, skates: { shaker: 'xoxoxoxo', ride: 'x . x .' },
      alarm: at(16, { 2: 'r:2 F4^:8 Ab4^ C5^:4', 4: 'r:2 Eb4^:8 G4^ Bb4^:4', 6: 'r:2 F4^:8 Ab4^ C5^:4', 8: 'r:2 Eb4^:8 G4^ Bb4^:4', 10: 'r:2 Gb4^:8 Ab4^ C5^:4', 12: 'r:2 F4^:8 Bb4^ Db5^:4', 14: 'r:2 F4^:8 Ab4^ Db5^:4', 16: 'r:2 Eb4^:8 Ab4^ C5^:4' }), hull: { kick: 'x..x..x. | x.x.x...', tomM: '..x...x.', rim: '....x..x', clap: '....x...' }, spray: long(van),
    } },

    // And gently down again. Next customer, please. Ping.
    T: { bars: 4, play: {
      sonar: PING, far: ['Eb5 F5 Ab5 -', 'Eb5 F5 C6 -', 'Bb5 Ab5 F5 -', 'Eb5:1'], pad: '*Ab | *Fm7 | *Bbm7 | *Eb7', frost: '*Ab | *Fm7 | *Bbm7 | *Eb7', bass: { notes: engine('Ab1 Eb2 | F2 C2 | Bb1 F2 | Eb2 Bb1'), cut: [2500, 900] },
      kit: { kick: 'x..x.... | ..x..... | x..x.... | ..x.x.xx', hat: 'xoxoxoxo', clap: '. | . | . | ....x...' }, hull: { tomM: '..x...x. | % | % | x.x.xxXX' }, alarm: at(4, { 4: 'r:2 Eb4^:8 G4^ Bb4^:4' }), spray: '*Ab | *Fm | *Bbm | *Eb',
    } },
  },
  intro: 'I',
  form: 'A C B U R K T',
});
