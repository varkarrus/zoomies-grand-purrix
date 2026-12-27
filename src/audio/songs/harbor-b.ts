// All Paws on Mud: the shanty with the plug pulled out. No surf, so no surf guitar; there is an accordion on a bollard and a crew in gumboots.
//
// They pull and they stamp as ever, only now one stamps in mud: the first boot goes in, the second goes in, and then one of them has to come out
// again (plop). The foghorn has not been told that the sea is away. It blows every three bars, and shanties go in fours, so that it is always
// somewhere else, until everybody gives up and waits for it (F). The crew takes its note, and they get along. On the harbour floor the crabs
// have the evening off and dance sideways, two steps there and one back, with castanets they grew themselves (B).
//   last lap: the tide comes in, in long waves, and with it a fiddle, the bell of a boat that is suddenly afloat, and a very wet drum.
import { afterDark, motif, rep, song } from '../sequencer.ts';
import { at, call1, call2, chorus, verse, wheeze, whistle } from './harbor.ts';

/** Every third bar of the voyage, whatever is being sung: `first` is the bar of this section in which it blows for the first time. */
const horn = (n: number, first: number, notes: string): string => { const l = notes.split(' '); return Array.from({ length: n }, (_, i) => ((i + 1 - first) % 3 === 0 && i + 1 >= first ? `${l[(i + 1 - first) / 3]}:2. r:4` : '.')).join(' | '); };
const long = (bars: string): string => bars.split('|').map((b) => { const c = b.trim().split(/\s+/); return c.length > 1 ? `*${c[0]}:2 *${c[1]}:2` : `*${c[0]}:1`; }).join(' | ');
const stuck = 'X.X.....', plop = '......X.', walk = 'x...x...', mud = '..x...x.', flats = 'G | D | Em | Bm | C | G | A7 | B7', chorus2 = 'Em | G | D | Bm7 | C | G | Am B7 | Em';

export default afterDark(song({
  id: 'harbor-b', title: '',
  bpm: 126, swing: 0.64, key: 'E minor', space: 'hall', reverb: 0.95,
  tracks: {
    boots: { kit: 'taiko', vol: 0.8 },
    planks: { kit: 'porch', vol: 0.6 },
    mud: { kit: 'rain', vol: 1.15, pan: 0.15 },
    crewHands: { kit: 'hands', vol: 0.95, stem: 'music' },
    plop: { inst: 'cuica', vol: 0.8, stem: 'music', pan: 0.3 },
    foghorn: { inst: 'tuba', vol: 1.15, pan: -0.35, rev: 0.6 },
    far: { inst: 'horn', vol: 0.4, pan: -0.5, rev: 0.8 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    wheeze: { inst: 'accordion', vol: 0.38, pan: 0.4, range: 'B3 B4', voicing: 'triad', fx: { hp: 260 } },
    oars: { inst: 'steelGuitar', vol: 0.45, pan: -0.4, range: 'E3 B4', voicing: 'triad' },
    crew: { inst: 'choirOoh', vol: 0.55, pan: -0.15, range: 'E3 E4', voicing: 'open' },
    cats: { inst: 'meowChoir', vol: 0.75, pan: 0.1 },
    squeeze: { inst: 'accordion', vol: 1.05, stem: 'lead', pan: 0.08 },
    harp: { inst: 'harmonica', vol: 0.9, stem: 'lead', pan: -0.2, rev: 0.4 },
    crab: { inst: 'marimba', vol: 1.05, stem: 'lead', pan: 0.25 },
    waves: { kit: 'rain', vol: 1.3, stem: 'final' },
    fiddle: { inst: 'violin', vol: 0.7, stem: 'final', pan: 0.35, voicing: 'triad', range: 'B4 E6', arp: { rate: '8t', mode: 'updown', octaves: 1 } },
    bell: { inst: 'churchBell', vol: 0.6, stem: 'final', pan: -0.3 },
    deck: { kit: 'orchestra', vol: 0.6, stem: 'final' },
  },
  sections: {
    // Where is the water?
    I: { bars: 4, play: {
      foghorn: '. | . | E2:1 | .', far: '. | . | . | B3:2. r:4',
      squeeze: ['E4:4 E4:8 F#4 G4:4 F#4:8 E4', 'B3:4. A3:8 B3:2', '.', 'r:2. r:8 B3'],
      mud: { ohat: '. . . x . . . . | . x . . . . x . | . . . . . . x . | . . x . . . x .', tomM: '. | . . . . x . . . | . | .' },
      boots: { kick: '. | . | . | x . x .' }, planks: { snare: '. | . | . | . x . x' }, bass: '. | . | . | E2 . B2 .', wheeze: { notes: '. | . | E3+B3:1 | -:1', vol: 1.3 },
    } },

    // Heave. (Stamp, stamp ... plop.)
    A: { bars: 8, play: {
      squeeze: [...call1, 'E4+G4:4 D4+F#4:8 C4+E4 A3+D4:4 F#3+B3:4', 'G3+B3+E4!^:4 G3+B3+E4!^:4 r:4 r:8 B3', ...call2, 'G4+B4:4 F#4+A4:8 E4+G4 D#4+F#4:4 B3+D#4:4', 'G3+B3+E4!^:4 G3+B3+E4!^:4 r:4 r:8 B4'],
      boots: { kick: at(8, { 1: walk, 2: walk, 3: walk, 4: stuck, 5: walk, 6: walk, 7: walk, 8: stuck }) }, mud: { hat: 'x.xx.xx.', ohat: at(8, { 1: mud, 2: mud, 3: mud, 4: '...x.x..', 5: mud, 6: mud, 7: mud, 8: '...x.x..' }) },
      planks: { snare: at(8, { 1: '..x...x.', 2: '..x...x.', 3: '..x...xx', 5: '..x...x.', 6: '..x...x.', 7: '..x...xx' }) },
      plop: at(8, { 4: 'r:2 r:8 E4!^:8 r:4', 8: 'r:2 r:8 G4!^:8 r:4' }), crewHands: { clap: at(8, { 4: '......X.', 8: '......X.' }) },
      bass: 'E2 . B2 G2 | D3 A2 E2 B2 | C3 G2 D3 A2 | E2^ E2^ . B2 | E2 . B2 G2 | D3 A2 F#2 A2 | G2 D3 B2 F#2 | E2^ E2^ . D3',
      wheeze: { notes: [wheeze('Em | D Em | C D'), '.', wheeze('Em | D | G B7'), '.'], vol: 0.8 }, oars: { notes: long(verse), vol: 0.9 },
      crew: { notes: '. | . | *C:2 *D:2 | *Em^:4 *Em^:4 r:2 | . | . | *G:2 *B7:2 | *Em^:4 *Em^:4 r:2', vol: 1.2 },
      foghorn: horn(8, 2, 'B1 E2 E2'),
      fiddle: long(verse), waves: { shaker: 'X..xx..x', swish: 'x....... | .' }, bell: 'E4:1 | . | . | . | E4:1 | . | . | .', deck: { kick: walk, snare: '.xxx.xxx' },
    } },

    // The big tune, sitting down.
    D1: { bars: 8, play: {
      harp: whistle,
      squeeze: { notes: ['G4+B4:2 G4+B4+E5:2', 'G4+B4:2 B4+D5:2', 'A4+D5:2 F#4+A4:2', 'F#4+A4:2. r:4', 'G4+C5:2 G4+C5+E5:2', 'G4+B4:2 D4+G4:2', 'E4+A4:2 G4+C5:2', 'F#4+A4:2 D#4+F#4:4 r:8 B3'], vol: 0.6 },
      crew: long(chorus), wheeze: { notes: wheeze(chorus), vol: 0.9 }, oars: { notes: long(chorus), vol: 0.9 },
      bass: 'E2 B2 G2 E2 | G2 D3 B2 G2 | D3 A2 F#2 D2 | B2 F#2 A2 B2 | C3 G2 E2 C3 | B2 D3 G2 B2 | A2 E2 C3 A2 | B2 F#2 D#2 F#2',
      boots: { kick: 'x...x..x | x...x...' }, mud: { hat: 'x.xx.xx.', ohat: mud }, planks: { snare: '..x...x. | ..x...xx' }, foghorn: horn(8, 3, 'D2 B1'), crewHands: { clap: '..x...x.' },
      fiddle: long(chorus), waves: { shaker: 'X..xx..x', swish: 'x....... | .' }, bell: 'E4:1 | . | . | . | E4:1 | . | . | .', deck: { kick: walk, snare: '.xxx.xxx' },
    } },

    // Second verse. The mouth organ sings, and the squeezebox pulls in the other direction.
    A2: { bars: 8, like: 'A', play: {
      harp: ['E5:4 E5:8 F#5 G5:4 F#5:8 E5', 'D5:4 B4:8 D5 E5{vib}:2', '.', 'r:2. r:8 B4', 'E5:4 E5:8 F#5 G5:4 A5:8 G5', 'F#5:4 D5:8 F#5 A5{vib}:2', '.', '.'],
      squeeze: ['G4:4. F#4:8 E4:4 B3:4', 'A3:4 F#3:8 A3 G3:4 B3:4', 'E4+G4:4 D4+F#4:8 C4+E4 A3+D4:4 F#3+B3:4', 'G3+B3+E4!^:4 G3+B3+E4!^:4 r:2', 'G4:4. F#4:8 E4:4 C4:4', 'A3:4 D4:8 A3 F#4:4 D4:4', 'G4+B4:4 F#4+A4:8 E4+G4 D#4+F#4:4 B3+D#4:4', 'G3+B3+E4!^:4 G3+B3+E4!^:4 r:2'],
      cats: ['.', '.', 'G4:4 F#4:8 E4 D4:4 B3:4', 'E4!^:4 E4!^:4 r:2', '.', '.', 'B4:4 A4:8 G4 F#4:4 D#4:4', 'E4!^:4 E4!^:4 r:2'],
      bass: 'E2 G2 B2 G2 | D3 A2 E2 G2 | C3 E3 D3 A2 | E2^ E2^ . B2 | E2 G2 B2 C3 | D3 A2 F#2 A2 | G2 D3 B2 F#2 | E2^ E2^ . .',
      foghorn: horn(8, 1, 'E2 E2 B1'),
    } },

    // Everybody waits. One can hear the harbour floor drying. Here it comes.
    F: { bars: 4, play: {
      mud: { ohat: '. . . x . . . . | . x . . . . . . | . | . . . x . x . x', tomM: '. | . . . . . . x . | . | .' }, planks: { rim: '. x . x | . x . x | . | . x . x' }, boots: { kick: '. | . | X . . . | . . x x' },
      foghorn: '. | . | E2!:1 | -:4 r:2.', bass: '. | . | E2:1 | . . . B2', far: 'r:2 B3:2 | . | . | r:4 E3:2 r:4',
      squeeze: ['. . . . . . E4^ .', '. . . . . . . B3^', '.', 'r:4 B3+E4:2 r:4'],
      crew: { notes: '. | . | . | E3+B3:2. r:4', vol: 1.6 }, cats: '. | . | . | r:4 E4:2 r:4', plop: '. | r:2 r:8 G4?^:8 r:4 | . | .',
      waves: { shaker: 'x...x... | x...x... | X..xx..x | X..xx..x', swish: 'x | . | x | .' }, fiddle: '. | . | *Em:1 | *Em:1', deck: { tomL: '. | . | x....... | r...r...' }, bell: '. | . | E4:1 | .',
    } },

    // Crabs. Two to the left, one to the right.
    B: { bars: 8, play: {
      crab: ['G4^ A4^ B4 A4^ G4^ B4^ D5 .', 'F#4^ G4^ A4 G4^ F#4^ A4^ D5 .', 'E4^ F#4^ G4 F#4^ E4^ G4^ B4 .', 'D4^ E4^ F#4 E4^ D4^ F#4^ B4 .', 'E4^ F#4^ G4 F#4^ E4^ G4^ C5 .', 'G4^ A4^ B4 A4^ G4^ B4^ D5 .', 'C#5^ B4^ A4 B4^ C#5^ E5^ G5 .', 'F#5 D#5^ B4^ A4 F#4^ D#4^ B3 .'],
      squeeze: { notes: ['r:2. B4:4', 'A4{vib}:2. F#4:4', 'G4{vib}:2. B4:4', 'F#4{vib}:2. D4:4', 'E4{vib}:2. G4:4', 'B4{vib}:2. D5:4', 'C#5:2 E5:4 C#5:4', 'D#5{vib}:2. r:4'], vol: 0.85 },
      planks: { rim: 'x.xxx.x. | x.xxx.xx', snare: '..x...x.' }, crewHands: { rim: '..x..xx. | ..x.xxxx' }, boots: { kick: 'x..x....' }, mud: { hat: 'x.xx.xx.', ohat: mud },
      wheeze: wheeze(flats), oars: { notes: long(flats), vol: 0.9 }, crew: { notes: long(flats), vol: 0.75 },
      bass: 'G2 D3 G2 D3 | F#2 D3 F#2 A2 | E2 B2 E2 G2 | D3 B2 F#2 B2 | C3 G2 C3 E2 | B2 D3 G2 B2 | A2 C#3 E3 G2 | B2 F#2 D#2 F#2', foghorn: horn(8, 3, 'E2 B1'),
      fiddle: long(flats), waves: { shaker: 'X..xx..x', swish: 'x....... | .' }, bell: '. | . | E4:1 | . | . | . | E4:1 | .', deck: { kick: walk, snare: '.xxx.xxx' },
    } },

    // Up. All of them, and it is still in tune with them.
    D2: { bars: 16, play: {
      harp: [whistle.replace('B5{vib}:2. r:4', 'B5{vib}:1'), motif('E5', 'minor', 'bar'), 'E6:4 G6:4 B6!:2', 'A6:4 F#6:8 G6:4. D6:4', 'E6:4 C6:4 B5:4 D#6:4', 'E6{vib}:2. r:4'],
      squeeze: ['G4+B4+E5:2 G4+B4+E5:2', 'G4+B4+D5:2 B4+D5+G5:2', 'A4+D5+F#5:2 F#4+A4+D5:2', 'F#4+A4+D5:2. r:4', 'G4+C5+E5:2 G4+C5+E5:2', 'G4+B4+D5:2 D4+G4+B4:2', 'E4+A4+C5:2 G4+C5+E5:2', 'F#4+A4+D#5:2 A4+B4+F#5:2', 'G4+B4+E5:2 G4+B4+E5:2', 'G4+B4+D5:2 B4+D5+G5:2', 'A4+D5+F#5:2 F#4+A4+D5:2', 'F#4+A4+D5:2 A4+D5+F#5:2', 'G4+C5+E5:2 B4+E5+G5:2', 'B4+D5+G5:2 G4+B4+D5:2', 'E4+A4+C5:2 F#4+A4+D#5:2', 'G4+B4+E5!^:4 G4+B4+E5!^:4 r:2'],
      crab: { notes: ['.', '.', '.', 'r:2 B4^:8 D5^ F#5:4', '.', '.', '.', 'r:2 B4^:8 D#5^ F#5:4', '.', '.', '.', 'r:2 B4^:8 D5^ F#5:4', '.', 'r:2 D5^:8 B4^ G4:4', '.', '.'], vol: 0.8 },
      cats: { notes: [rep(8, '.'), 'B3:4 D4:4 E4:2', 'B3:4 D4:4 G4:2', 'F#4:4 E4:4 D4:2', 'B3:2. r:4', 'E4:4 G4:4 B4:2', 'A4:4 F#4:8 G4:4. D4:4', 'E4:4 C4:4 B3:4 D#4:4', 'E4!^:4 E4!^:4 r:2'], vol: 0.8 },
      crew: { notes: [long(chorus), long('Em | G | D | Bm7 | C | G | Am B7'), '*Em^:4 *Em^:4 r:2'], vol: [1, 1.3] }, wheeze: { notes: [wheeze(chorus), wheeze('Em | G | D | Bm7 | C | G | Am B7'), '.'], vol: 0.8 }, oars: { notes: long(`${chorus} | ${chorus2}`), vol: 1 },
      bass: 'E2 B2 G2 E2 | G2 D3 B2 G2 | D3 A2 F#2 D2 | B2 F#2 A2 B2 | C3 G2 E2 C3 | B2 D3 G2 B2 | A2 E2 C3 A2 | B2 F#2 D#2 F#2 | E2 B2 G2 E2 | G2 D3 B2 G2 | D3 A2 F#2 D2 | B2 F#2 A2 B2 | C3 G2 E2 C3 | B2 D3 G2 D3 | A2 E2 B2 D#3 | E2^ E2^ . D2',
      boots: { kick: [rep(15, 'x...x..x'), stuck], tomL: at(16, { 4: '......xx', 8: '....xxxx', 12: '......xx', 15: '....xxxx' }) }, mud: { hat: 'x.xx.xx.', ohat: at(16, { ...Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i + 1, mud])), 16: '...x.x..' }) },
      planks: { snare: [rep(15, '..x...x.'), '.'] }, crewHands: { clap: [rep(15, '..x...x.'), '......X.'], tamb: [rep(15, '..x..xx.'), '.'] }, plop: at(16, { 16: 'r:2 r:8 E4!^:8 r:4' }), foghorn: horn(16, 1, 'E2 B1 E2 E2 E2 E2'),
      fiddle: long(`${chorus} | ${chorus2}`), waves: { shaker: 'X..xx..x', swish: 'x....... | .' }, bell: 'E4:1 | . | . | .', deck: { kick: walk, snare: '.xxx.xxx | .xxx.xxx | .xxx.xxx | xxxxxxxx' },
    } },

    // Down the chromatic ladder to have another look.
    T: { bars: 4, play: {
      squeeze: ['E4:4 E4:8 D#4 D4:4 C#4:4', 'C4:4 B3:4 A#3:4 A3:4', 'G3:4 A3:8 B3:4. D4:4', 'E4!^:4 E4!^:4 r:4 r:8 B3'],
      bass: 'E2 . D3 C#3 | C3 B2 A#2 A2 | G2 A2 B2 D3 | E2^ E2^ . B2', oars: '*Em:2 *Em:2 | C3+G3+C4:4 r:2. | *Em:1 | *Em^:4 *Em^:4 r:2',
      boots: { kick: `${walk} | ${walk} | ${walk} | ${stuck}` }, mud: { hat: 'x.xx.xx.', ohat: `${mud} | ${mud} | ${mud} | ...x.x..` }, planks: { snare: '..x...x. | ..x...x. | ..x...xx | .' }, plop: '. | . | . | r:2 r:8 G4!^:8 r:4', foghorn: '. | . | E2:2. r:4 | .',
      waves: { shaker: 'X..xx..x', swish: 'x....... | .' }, fiddle: '*Em:1 | *Am:1 | *Em:1 | *Em:2 r:2', deck: { kick: walk, snare: '.xxx.xxx' },
    } },
  },
  intro: 'I',
  form: 'A D1 A2 F B D2 T',
}), 'harbor-b', { title: 'All Paws on Mud', tempo: 1, down: 3, awake: 'all' });
