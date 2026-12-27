// Fourth Floor: Ukuleles. The jug band has fallen down the hole, and now it takes the lift.
//
// The day sinks; the night goes up. The digging tune begins at the bottom, on a tuba in the lava (D), and climbs an octave with every floor:
// the moles hammer it into the rails (C), the ants have it on the marimba (B), the lawn on the ukulele (A), and above the lawn there are only
// stars and a tin whistle (K), where all five floors dig the same hole at the same time. Then the ground gives way (S), and four octaves go by.
//
// Between the floors one stands in the lift (L1 to L3). It goes "ding", and it plays lift music: the Zoomies motif, very politely, on a
// vibraphone, an octave higher each time and never to the end, because the doors open. The ants have taught everybody the rumba: it was swing
// this morning, now there is a clave in it. On the last lap the geyser puffs up the middle of the shaft, on the off-beat.
import { motif, song } from '../sequencer.ts';
import { at, darker, darkest, dug, lava, lawn, long, mine, nest, strum, tune } from './burrow.ts';

/** Three notes to the bar, and the middle one comes early: the walk of somebody carrying a leaf. */
const tumbao = (bars: string): string => bars.split('|').map((b) => { const [x, y, z] = b.trim().split(/\s+/); return `${x}:4. ${y}:4. ${z}:4`; }).join(' | ');
const each = (bars: string, f: (a: string, b: string) => string): string => bars.split('|').map((b) => { const [x, y = x] = b.trim().split(/\s+/); return f(x, y); }).join(' | ');
/** The chords that go with it. */
const stabs = (bars: string): string => each(bars, (x, y) => `. . *${x}^ . . *${y}^ *${y}^ .`);
const CLAVE = 'x..x..x...x.x...', PUFF = { ohat: '..x...x.' };
/** One lift. `oct`: which floor it is on its way to. */
const lift = (oct: number, bell: string): Record<string, unknown> => ({
  muzak: { notes: ['C4:4 D4:4 F4:2', `C4:4 D4:4 ${oct === 2 ? 'F4' : 'A4'}^:4 r:4`], oct }, strings: '*Gm7:2 *C9sus4:2 | *Fmaj7:2 *A7^:4 r:4', gm: '. *Gm7^ . *C9sus4^ | . *Fmaj7^ . .',
  bass: 'G2:4. D2:8 C2:4. G2:8 | F2:4. C2:8 A2:4 r', ding: `${bell} . . . | . . . ${bell}`, motor: 'C5:1 | D5:2. r:4',
  shaft: { rim: 'x..x..x. | x..x....', hat: 'xoxoxoxo | xoxoxo..' }, geyser: PUFF, evac: '*Gm:2 *C:2 | *F:2 *A7:2',
});

export default song({
  id: 'burrow-b', title: 'Fourth Floor: Ukuleles',
  bpm: 138, key: 'D major', space: 'room', reverb: 1.15, echo: { beats: 0.75, feedback: 0.36, tone: 2200 },
  tracks: {
    hands: { kit: 'hands', vol: 0.95 },
    clave: { kit: 'toy', vol: 0.95, pan: 0.3 },
    stomp: { kit: 'taiko', vol: 0.8 },
    trap: { kit: 'funk', vol: 0.75 },
    shaft: { kit: 'brush', vol: 0.9 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    boom: { inst: 'boom', vol: 0.7 },
    heat: { inst: 'tremoloStrings', vol: 0.5, pan: 0.2, range: 'D4 D5', voicing: 'triad' },
    dread: { inst: 'brass', vol: 0.5, pan: -0.25, range: 'D3 F4', voicing: 'triad' },
    chug: { inst: 'mutedGuitar', vol: 0.5, pan: 0.38, range: 'D3 D4', voicing: 'power' },
    moles: { inst: 'choir', vol: 0.5, pan: -0.2, range: 'D3 D4', voicing: 'triad' },
    toes: { inst: 'pizzicato', vol: 0.6, pan: 0.35, range: 'D3 D4' },
    queue: { inst: 'xylophone', vol: 0.28, pan: -0.35, range: 'A4 A5', voicing: 'triad', arp: { rate: 8, mode: 'updown' } },
    chuck: { inst: 'ukulele', vol: 0.45, pan: -0.4, range: 'G3 C5' },
    stars: { inst: 'celesta', vol: 0.5, pan: 0.35, echo: 0.4, voicing: 'triad', range: 'D5 D6', arp: { rate: 8, mode: 'down', octaves: 1 } },
    // the lift
    strings: { inst: 'strings', vol: 0.42, pan: -0.2, range: 'E3 E4', voicing: 'rootless' },
    gm: { inst: 'epiano', vol: 0.5, pan: 0.3, range: 'E3 E4', voicing: 'rootless' },
    ding: { inst: 'ping', vol: 0.7, pan: 0.2, rev: 0.4 },
    motor: { inst: 'riser', vol: 0.3, fx: { lp: 2500 } },
    muzak: { inst: 'vibraphone', vol: 1.05, stem: 'lead', pan: 0.1 },
    // the floors
    tuba: { inst: 'tuba', vol: 1.5, stem: 'lead' },
    slide: { inst: 'trombone', vol: 0.95, stem: 'lead', pan: 0.12 },
    rails: { inst: 'rail', vol: 1.15, stem: 'lead', pan: -0.06 },
    marimba: { inst: 'marimba', vol: 1.5, stem: 'lead', pan: 0.12 },
    uke: { inst: 'ukulele', vol: 1.65, stem: 'lead', pan: -0.08 },
    whistle: { inst: 'tinWhistle', vol: 0.85, stem: 'lead', pan: 0.1, rev: 0.4 },
    fiddle: { inst: 'violin', vol: 1.05, stem: 'lead', pan: 0.2 },
    reed: { inst: 'clarinet', vol: 0.95, stem: 'lead', pan: -0.24 },
    canary: { inst: 'meow', vol: 0.55, stem: 'lead', pan: -0.3, echo: 0.45, rev: 0.5 },
    // last lap
    geyser: { kit: 'clinic', vol: 0.85, stem: 'final', pan: 0.2 },
    timbales: { kit: 'hands', vol: 0.5, stem: 'final', pan: -0.25 },
    evac: { inst: 'xylophone', vol: 0.42, stem: 'final', pan: 0.35, range: 'D5 D6', voicing: 'triad', arp: { rate: 16, mode: 'up', octaves: 1 } },
  },
  sections: {
    // Good evening. Which floor? Oh.
    I: { bars: 4, play: {
      uke: ['A4:8 B4 D5!^:4 r:2', 'A4:8 B4 F#5!^:4 r:2', '.', '.'], chuck: '. . *D^ *D^ | . . *D^ . | . | .', bass: 'D2^ . D2^ D2^ | D2^ . D2^ . | . | .',
      hands: { bongoH: '........x.xxx.xx | ........xxx.xxxx | . | .' }, clave: { shaker: 'oooooooooooooooo | % | . | .' },
      whistle: '. | . | D6:16 C#6 B5 A5 G5 F#5 E5 D5 r:2 | .', marimba: '. | . | r:2 D5:16 C5 Bb4 A4 G4 F4 E4 D4 | .', rails: '. | . | . | D4:16 C4 Bb3 A3 G3 F3 E3 D3 r:2', tuba: '. | . | . | r:2 D3:16 C3 Bb2 A2 G2 F2 E2 C2',
      trap: { snare: '. | . | xxxxxxxxxxxxxxxx | xxxxxxxx........', tomH: '. | . | ........x.x.x.x. | .', tomL: '. | . | . | x.x.x.x.xxxxXXXX', vol: 0.8 },
    } },

    // Basement: lava, tubas, lost property.
    D: { bars: 8, play: {
      tuba: tune('D1', darkest), slide: { notes: tune('D2', darkest), vol: 0.75 }, boom: at(8, { 1: 'D1:1', 5: 'G1:1' }),
      heat: { notes: long(lava), vol: [0.7, 1.1] }, dread: at(8, { 2: 'r:4 *Cm^:4 *Dm!^:4 *Dm^:4', 4: 'r:4 *Eb^:8 *Eb!^:4 *Eb^:4 r:8', 8: '*Dm!^:4. *Eb!^:4. *Dm!^:4' }),
      stomp: { kick: 'X..x..x.', rim: '....x... | ....x.xx', tomM: '..x..x.x', tomL: at(8, { 4: '......xx', 8: 'x.xx.xXX' }) },
      hands: { congaL: '...x..x...x..... | .....x....x..x..', congaH: '......x......... | ..x........x....', shaker: 'x.x.x.x.' }, clave: { claves: CLAVE },
      geyser: PUFF, timbales: { tomH: 'x.xx.xx.x.xx.xxx', cow: 'x.x.xx.x' }, evac: { notes: long(lava), vol: 0.8 },
    } },
    L1: { bars: 2, play: lift(0, 'D5') as never },

    // First floor: hammers, rails, canaries.
    C: { bars: 8, play: {
      rails: tune('D2', darker), chug: each(mine, (a, b) => `*${a}@92^ *${a}@50^ *${a}@50^ *${b}@88^ *${b}@50^ *${b}@50^ *${b}@88^ *${b}@50^`),
      moles: at(8, { 2: 'r:4. D3+A3+D4!^:8 r:8 D3+A3+D4!^:8 r:4', 4: 'r:4. E3+A3+C4!^:8 r:8 E3+A3+C4!^:8 r:4', 7: 'F3+A3+C4:2 E3+G3+C4:2', 8: 'r:4. D3+A3+D4!^:8 r:8 D3+A3+D4!^:8 r:4' }),
      canary: at(8, { 4: 'r:2 r:8 E5:4.' }), reed: { notes: at(8, { 2: 'r:2. A3:8 C4', 3: 'D4:2 F4:2', 5: 'F4:2 D4:2', 6: 'D4:4. F4:8 A4:2', 8: 'r:2 A4:8 F4 D4:4' }), vol: 0.75 },
      bass: tumbao('D2 A2 D2 | A2 D2 F2 | D2 G2 G2 | A2 E2 A2 | G2 D2 G2 | D2 F2 A2 | F2 C2 E2 | D2 A2 C3'),
      stomp: { kick: 'X..x..x.', clap: '....X...', hat: 'xooxxooxxooxxoox', tomL: at(8, { 8: '....xxXX' }) }, clave: { claves: CLAVE },
      geyser: PUFF, timbales: { tomH: 'x.xx.xx.x.xx.xxx', cow: 'x.x.xx.x' }, evac: { notes: long(mine), vol: 0.8 },
    } },
    L2: { bars: 2, play: lift(1, 'A5') as never },

    // Second floor: leaves, larger leaves, dancing. Kindly keep to six feet each.
    B: { bars: 8, play: {
      marimba: tune('D3', darker), queue: { notes: long(nest), vol: [0.8, 1.1] }, toes: stabs(nest),
      reed: at(8, { 2: 'r:4. F4^:8 A4^:8 D5:4 A4^:8', 4: 'r:4. E5^:8 G5^:8 E5:4 C#5^:8', 6: 'r:2 F4:8 A4 C5 F5', 8: 'r:4. A4^:8 F4^:8 D4:4 r:8' }),
      moles: { notes: `. | . | . | . | ${long('Gm6 | Dm F | Bb C')} | *Dm^:4 r:2.`, vol: 0.55, oct: 1 },
      bass: tumbao('D2 A2 D2 | F2 D2 A2 | D2 Bb2 F2 | A2 E2 A2 | G2 D2 E2 | D2 F2 A2 | Bb2 C3 G2 | D2 A2 D2'),
      hands: { congaH: '..x...xx..x...xx', congaL: '........x.......', congaS: '....x.......x...', kick: 'x..x..x.', bongoH: 'x.xxx.xxx.xxx.xx', vol: 0.95 }, clave: { claves: CLAVE, shaker: 'xoxoxoxoxoxoxoxo', guiro: 'x.xx x.xx' },
      geyser: PUFF, timbales: { tomH: 'x.xx.xx.x.xx.xxx', cow: 'x.x.xx.x' }, evac: { notes: long(nest), vol: 0.9 },
    } },
    L3: { bars: 2, play: lift(2, 'D6') as never },

    // Fourth floor (nobody has ever found the third): ukuleles, crickets, evening air.
    A: { bars: 8, play: {
      uke: tune('D4', dug), chuck: strum(lawn), toes: { notes: stabs(lawn), vol: 0.7 },
      reed: { notes: at(8, { 2: 'r:4. D5^:8 B4^:8 A4:4 r:8', 4: 'r:4. A4^:8 C#5^:8 E5:4 C#5^:8', 5: 'B4:1', 6: 'A4:2 F#4:2', 7: 'G4:2 C#4:2', 8: 'F#4:4. A4^:8 D5^:8 F#5:4 r:8' }), vol: 0.8 },
      bass: tumbao('D2 A2 D2 | G2 D2 F#2 | D2 B2 F#2 | A2 E2 C#2 | G2 D2 G2 | D2 B2 F#2 | E2 A2 E2 | D2 A2 C#3'),
      hands: { congaH: '..x...xx..x...xx', congaS: '....x.......x...', congaL: '........x.......', kick: 'x..x..x.', tamb: '..x...x.' }, clave: { claves: CLAVE, shaker: 'xoxoxoxoxoxoxoxo' }, shaft: { swish: 'x . x .', ride: 'x.xxx.xx', vol: 0.7 },
      geyser: PUFF, timbales: { tomH: 'x.xx.xx.x.xx.xxx', cow: 'x.x.xx.x' }, evac: long(lawn),
    } },

    // The roof. It turns out that everybody has been digging the same tune, one above the other.
    K: { bars: 8, transpose: 2, play: {
      whistle: tune('D5', dug), uke: { notes: tune('D4', dug), vol: 0.65 }, marimba: { notes: tune('D3', dug), vol: 0.7 }, rails: { notes: tune('D2', dug), vol: 0.7 }, tuba: { notes: tune('D1', dug), vol: 0.7 },
      fiddle: [motif('D4', 'major', 'bar'), motif('D4', 'major', 'bar')], chuck: strum(lawn), stars: long(lawn), toes: { notes: stabs(lawn), oct: 1, vol: 0.8 }, moles: { notes: long(lawn), oct: 1, vol: 0.9 },
      trap: { kick: 'x..x..x. | x..x..xx', snare: '....x... | ....x... | ....x... | ....x.xx', crash: at(8, { 1: 'X.......', 5: 'x.......' }) },
      hands: { congaH: '..x...xx..x...xx', congaS: '....x.......x...', congaL: '........x.......', tamb: '..x...x.' }, clave: { claves: CLAVE, shaker: 'xoxoxoxoxoxoxoxo' }, shaft: { ride: 'x.xxx.xx', bell: 'x . . .' },
      geyser: { ohat: '..x...x.', crash: at(8, { 1: 'x.......' }) }, timbales: { tomH: 'x.xx.xx.x.xx.xxx', cow: 'x.x.xx.x' }, evac: long(lawn),
    } },

    // Somebody has pressed B.
    S: { bars: 3, play: {
      ding: 'E6 . . . | . | .', motor: '.', canary: 'r:4 A4{scoop}:4 r:2 | . | .', fiddle: 'E5{trill}:1 | . | .', chuck: '*A7^ . . . | . | .', bass: 'A2!:4 r:2. | . | .',
      whistle: '. | D6:16 C#6 B5 A5 G5 F#5 E5 D5 r:2 | .', marimba: '. | r:2 D5:16 C5 Bb4 A4 G4 F4 E4 D4 | .', rails: '. | . | D4:16 C4 Bb3 A3 G3 F3 E3 D3 r:2', tuba: '. | . | r:2 D3:16 C3 Bb2 A2 G2 F2 E2 C2',
      trap: { kick: 'X....... | . | .', snare: '. | xxxxxxxxxxxxxxxx | xxxxxxxx........', tomH: '. | ........x.x.x.x. | .', tomL: '. | . | x.x.x.x.xxxxXXXX', vol: 0.8 },
      geyser: { ohat: 'x...x... | x.x.x.x. | xxxxxxx.' }, timbales: { tomH: 'x...x...x...x... | x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx' },
    } },
  },
  intro: 'I',
  form: 'D L1 C L2 B L3 A K S',
});
