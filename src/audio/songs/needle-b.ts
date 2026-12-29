// The B-Side: another song by the same four bands. It is not the front turned round, it only behaves as if it were running backwards.
//
//   A  A riff, and a paw that pushes the record back: every other bar is the one before it, really turned round, down to the room it was played
//      in, and on the other side of the stage. So each answer is sucked into the next question.
//   B  The chorus is the title, one note to a syllable: "there-is-no hid-den MES-SAGE". Songs come home by falling fifths. This one climbs them,
//      A flat, E flat, B flat, F, C, G, D, all the way round the circle on the wrong side of the road, until it has to say what it is about. The
//      fourth time it does not get as far as the word "message": the band is cut off, and on the two notes that are missing somebody says it.
//   C  Everybody breathes in. This is where the Zoomies motif is.
//   D  The denial once more, every time one step higher. Then the same two words. They are about dinner.
// Funk, cats, chip and house leave the same two holes, so no launch pad can hide it. They stand quite close to the microphone, without any room
// around them, and nobody else makes a sound, not even the echo of a cymbal. On the last lap, at 45, they say it twice as often. It was not a request.
//
// People have always said that one has to play such records backwards. By all means: what Catsune Myew mumbles in the chorus, under the long word, is then quite clear.
import { english } from '../english.ts';
import { motif, rep, song, type Score, type SongDef, type TrackSpec } from '../sequencer.ts';

type Bar = [chord: string, root: string, fifth: string, colour: string, high: string]; // what a band needs to know about a bar: the chord and four notes for the bass
const Ab: Bar = ['Abmaj7', 'Ab1', 'Eb2', 'C2', 'Ab2'], Eb: Bar = ['Eb', 'Eb2', 'Bb1', 'G2', 'Eb3'], Bb: Bar = ['Bb', 'Bb1', 'F2', 'D2', 'Bb2'], F: Bar = ['F9', 'F2', 'C2', 'A2', 'F3'], Cm: Bar = ['Cm7', 'C2', 'G1', 'Eb2', 'C3'], Gm: Bar = ['Gm7', 'G1', 'D2', 'Bb1', 'G2'];
/** The chorus of somebody who does the same to every chord: six bars by recipe, the turn, and the cut. */
const circle = (f: (...b: Bar) => string, turn: string, cut: string): string[] => [...[Ab, Eb, Bb, F, Cm, Gm].map((b) => f(...b)), turn, cut];
/** The verse: three bars that are pushed back (what `turn` puts into the gaps is their reflection), a way out, and the cut. */
const push = (one: string, two: string, four: string, out: string, cut: string): string[] => [one, '.', two, '.', four, '.', out, cut];
const cut = (x: string): string => `${x}!!^:8 r:8 r:2.`;

// the tune
const riff = push('C5!:8 G5:16 r:16 F#5:8 G5:8 r:16 Eb5:8. C5:8 r:8', 'C5!:8 G5:16 r:16 F#5:8 G5:8 r:16 Bb5:8. G5:8 r:8', 'F5!:8 C6:16 r:16 B5:8 C6:8 r:16 Ab5:8. F5:8 r:8', 'C5:8 Eb5^:8 Gb5!:8. Eb5:16 D5:8 F5^:8 Bb5!:8. G5:16', cut('C5'));
/** there-is-no hid-den. The fourth, in the chorus, stops on the seventh of the dominant, and the first word of the message is where that wants to go; the fifth is for the way up */
const deny = ['Eb5:4t Eb5 Eb5 F5:4 Eb5:4', 'F5:4t F5 F5 G5:4 F5:4', 'G5:4t G5 G5 Bb5:4 G5:4', 'F5:4t F5 F5 Ab5:4 F5:4', 'F5:4t F5 F5 Ab5:4 B5!:4'], under = ['C5:4t C5 C5 C5:4 C5:4', 'D5:4t D5 D5 D5:4 D5:4', 'Eb5:4t Eb5 Eb5 G5:4 Eb5:4', 'D5:4t D5 D5 F5:4 D5:4', 'D5:4t D5 D5 F5:4 F5:4'];
/** mes-sage: a falling third, the interval of everybody who has ever called for anybody */
const message = ['Bb5:2 G5:2', 'C6:2 A5:2', 'Bb5:2 G5:2'], below = ['G5:2 Eb5:2', 'A5:2 F5:2', 'G5:2 D5:2'];
const chorus = (d: string[], m: string[]): string[] => [d[0], m[0], d[1], m[1], d[2], m[2], d[3], '.'], climb = (d: string[]): string[] => [d[0], d[1], d[4], '.'];
/** Who goes forwards only touches the two long notes. They belong to those who swell. */
const touch = (m: string[]): string[] => m.map((x) => x.replace(/(\S+):2/g, '$1?^:4 r:4')), swell = (m: string[]): string[] => ['.', m[0], '.', m[1], '.', m[2], '.', '.'];
const breath = motif('C4', 'minor', 'bar');

const rests = (n: number): string[] => new Array(n).fill('.'), say = (bars: number, line = 'r:4 r:8 Eb4!:4. C4!:8. r:16') => ({ notes: [...rests(bars - 1), line], words: english('feed us') }), soon = 'r:4 Eb4!:4. C4!:8. r:16 r:8';
/** What she mumbles while the others hold the long word: a whole sentence in one bar, in the order in which one hears it. */
const mumble = (low: string, mid: string, high: string): string => `${low}:8 ${low}:8 ${mid}:8 ${high}:8 ${mid}:4 ${low}:8 ${low}:8`;

// comping, sixteen steps to a bar
const scratchy = (c: string): string => `. . *${c}^ . . *${c}!^ . *${c}^ . . *${c}^ . . *${c}!^ . *${c}^`, strut = (c: string): string => `*${c}!^ . . *${c}^ . . *${c}!^ . . *${c}^ . *${c}^ *${c}!^ . . .`, off = (c: string): string => `r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8 r:8 *${c}^:8`;
const halves = (f: (c: string) => string, a: string, b: string): string => { const l = f(a).split(' '), r = f(b).split(' '), h = l.length / 2; return [...l.slice(0, h), ...r.slice(h)].join(' '); };
const whole = (c: string): string => `*${c}:1`, turnW = '*Dm7b5:2 *Bdim7:2', beats = (...c: string[]): string => c.map((x) => `*${x}:4`).join(' ');
/** The way up in swells: two to a bar, then one on every beat. */
const pumping = ['*Abmaj7:2 *Abmaj7:2', beats('Bb', 'Bb', 'Bb', 'Bb'), beats('Dm7b5', 'Dm7b5', 'Bdim7', 'Bdim7'), '.'];
const steps = [
  'Ab1! . . Ab2^ . . Eb2 Ab1^ . Ab2!^ . G2 . F2 . E2', 'Eb2! . . Eb3^ . . Bb1 Eb2^ . G2!^ . F2 . D2 C2 B1', 'Bb1! . . Bb2^ . . F2 Bb1^ . Bb2!^ . A2 . G2 . F#2', 'F2! . . F3^ . . C2 F2^ . A2!^ . F2 . E2 D2 Db2',
  'C2! . . C3^ . . G1 C2^ . Eb2!^ . C2 . Bb1 A1 Ab1', 'G1! . . G2^ . . D2 G1^ . Bb1!^ . B1 . C2 . C#2', 'D2! . . D3^ . . Ab2 D2^ G1! . G2^ . A1 . B1 .', cut('C2'),
];
const run = (n: string[]): string => [0, 1, 2, 3, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 2].map((i) => n[i]).join(' ');

const four = 'x...x...x...x...', mirror = (name: string): string => [...name].reverse().join('');
/** Who has a reflection. Its name is the same, turned round, and so is where it stands. */
const band: Record<string, TrackSpec> = {
  // funk
  kit: { kit: 'funk', vol: 0.75, version: 'funk' }, slap: { inst: 'slapBass', vol: 1.03, version: 'funk' }, clav: { inst: 'clav', vol: 0.48, pan: -0.35, version: 'funk', range: 'C4 C5', voicing: 'rootless', fx: { wah: 0.5 } }, keys: { inst: 'wurli', vol: 0.5, pan: 0.2, version: 'funk', range: 'C3 C5', voicing: 'rootless' },
  horn: { inst: 'trumpet', vol: 1, stem: 'lead', version: 'funk', pan: -0.12 }, tenor: { inst: 'sax', vol: 0.8, stem: 'lead', version: 'funk', oct: -1, pan: 0.2 }, sitar: { inst: 'sitar', vol: 0.8, stem: 'lead', version: 'funk', pan: 0.35 },
  // the kitchen, and who lives there
  pots: { kit: 'kitchen', vol: 0.88, version: 'cats' }, tuba: { inst: 'tuba', vol: 1.14, version: 'cats', gate: 0.7 }, wheeze: { inst: 'accordion', vol: 0.5, pan: -0.32, version: 'cats', range: 'C4 C5', voicing: 'triad' }, toes: { inst: 'pizzicato', vol: 0.7, pan: 0.38, version: 'cats', range: 'C4 C5', voicing: 'triad' },
  wall: { inst: 'meowChoir', vol: 1.1, stem: 'lead', version: 'cats', oct: -1 }, diva: { inst: 'meow', vol: 0.7, stem: 'lead', version: 'cats', pan: 0.2 }, plink: { inst: 'toyPiano', vol: 0.7, stem: 'lead', version: 'cats', pan: -0.3 },
  // chip
  noise: { kit: 'chip', vol: 0.84, version: 'chip' }, tri: { inst: 'chipTri', vol: 0.9, version: 'chip', oct: 1 }, arp: { inst: 'chipThin', vol: 0.34, pan: -0.38, version: 'chip', range: 'F3 F4', arp: { rate: 32, mode: 'up' } }, blips: { inst: 'chipSquare', vol: 0.26, pan: 0.38, version: 'chip', range: 'F4 F5', voicing: 'triad' },
  hero: { inst: 'chipPulse', vol: 1, stem: 'lead', version: 'chip' }, shadow: { inst: 'chipSquare', vol: 0.43, stem: 'lead', version: 'chip', oct: -1, pan: 0.3 },
  // house
  beat: { kit: 'electro', vol: 0.95, version: 'house' }, sub: { inst: 'synthBass', vol: 0.73, version: 'house', pump: 0.5 }, piano: { inst: 'piano', vol: 0.42, pan: -0.25, version: 'house', range: 'F3 Eb5', voicing: 'close', fx: { high: 2, low: -3 } },
  neon: { inst: 'superSaw', vol: 1.1, stem: 'lead', version: 'house', pump: 0.35 }, glide: { inst: 'sawLead', vol: 0.8, stem: 'lead', version: 'house', pan: 0.15 },
};
/** Who does not. */
const others: Record<string, TrackSpec> = {
  paw: { inst: 'scratch', vol: 0.34, stem: 'drums', pan: 0.3 }, conga: { kit: 'hands', vol: 0.38, version: 'funk' }, box: { kit: 'toy', vol: 0.48, version: 'cats' }, haze: { inst: 'warmPad', vol: 0.34, pan: 0.2, version: 'house', pump: 0.7, voicing: 'open', range: 'C3 C5' },
  spokescat: { inst: 'catsune', vol: 1.5, stem: 'lead', rev: 0, human: 0 }, left: { inst: 'catsune', vol: 0.4, stem: 'lead', pan: -0.6, human: 0.2, rev: 0 }, right: { inst: 'catsune', vol: 0.4, stem: 'lead', pan: 0.6, human: 0.2, rev: 0 },
  lasers: { inst: 'fmPluck', vol: 0.62, stem: 'final', pan: -0.25, echo: 0.3 }, bells: { kit: 'funk', vol: 0.62, stem: 'final', pan: 0.2 },
  hungry: { inst: 'catsune', vol: 1.1, stem: 'final', rev: 0, human: 0 }, hungrier: { inst: 'catsune', vol: 0.8, stem: 'final', pan: 0.4, human: 0.2, rev: 0 },
};
const forwards = Object.fromEntries(Object.entries({ ...band, ...others }).map(([n, t]) => [n, { ...t, forwards: true }])), reflections = Object.fromEntries(Object.entries(band).map(([n, t]) => [mirror(n), { ...t, ...(t.pan && { pan: -t.pan }), ...(t.pump && { pump: 0 }), ...(t.kit && { vol: t.vol! * 1.35 }) }]));

const record = song({
  id: 'needle-b', title: 'There Is No Hidden Message (Feed Us)',
  bpm: 95.7, // the 110 of the front, a little slower: everything on this side of the record moves to it (SLOW in needle_back_plan.ts), so do not touch
  swing: 0.54, swingOn: 16, key: 'C minor', space: 'club', reverb: 0.8, echo: { beats: 0.75, feedback: 0.36, tone: 2600 },
  versions: ['funk', 'cats', 'chip', 'house'], rush: 2 ** (5 / 12), backwards: true,
  tracks: { ...forwards, ...reflections, tacsekops: { inst: 'catsune', vol: 0.52, stem: 'lead', human: 0.3, rev: 0.25, pan: -0.15 } } as Record<string, TrackSpec>,
  // For those who go backwards, what stands here is what one hears: a note ends with its bang, and an x is where the swell of a drum arrives.
  sections: {
    // Somebody lets go of the record. The swells of the last two bars are heard here by themselves.
    I: { bars: 2, play: {
      paw: 'r:2 Eb4^:16 Eb4^:16 r:8 C4^:16 C4^:16 r:8 | r:4 r:8 Eb4:4. C4:8 Eb4^:16 G4^:16',
      kit: { kick: '. | X...', snare: '. | X...' }, slap: ['.', cut('C2')], clav: ['.', cut('*Cm7')], pots: { kick: '. | X...', snare: '. | X...' }, tuba: ['.', cut('C2')], toes: ['.', cut('*Cm')], noise: { kick: '. | X...', snare: '. | X...' }, tri: ['.', cut('C2')], blips: ['.', cut('*Cm')], beat: { kick: '. | X...', clap: '. | X...' }, sub: ['.', cut('C2')], piano: ['.', cut('*Cm7')],
    } },
    // Forth, and back.
    A: { bars: 8, play: {
      paw: ['.', 'Eb4^:16 C4^:16 r:8 r:2.', '.', 'Eb4^:16 C4^:16 r:8 r:2.', '.', 'Eb4^:16 C4^:16 r:8 r:2.', 'r:2. G4^:16 Eb4^:16 C4:8', 'r:4 r:8 Eb4:4. C4:8. r:16'],
      kit: { kick: [rep(3, 'x... ..x. .x.. x... | x... ..x. ..x. ...x'), 'x... ..x. x... ..x.', 'X... .... .... ....'], snare: ['.... x..o .o.. o...', rep(5, '.... o..o .o.. o.o.'), '.... x..o .... x..o', '.... .... .... ..xX'], hat: [rep(7, 'x.xo x.xo x.xo x.xo'), '.'] },
      tik: { snare: ['.... .... .... X...', rep(6, '.... X... .... X...'), '.'], crash: '. | . | X... | . | X... | . | X... | .', ohat: ['.', rep(6, 'x... .... x... ....'), '.'] },
      conga: { congaH: [rep(7, '..x. ...x ..x. .x..'), '.'], congaL: [rep(7, '.... x... .... ..x.'), '.'] },
      slap: push('C2! . . C3^ . . Bb1 C2^ . Eb2 . F2 F#2 G2^ . .', 'C2! . . C3^ . . Bb1 C2^ . G1 . Bb1 B1 C2^ . .', 'F2! . . F3^ . . Eb2 F2^ . Ab2 . Bb2 B2 C3^ . .', 'Ab1! . . Ab2^ . . Gb2 Ab1^ G1! . . G2^ . . F2 B1^', cut('C2')),
      clav: push(scratchy('Cm7'), scratchy('Cm7'), scratchy('Fm7'), halves(scratchy, 'Ab7', 'G7#9'), cut('*Cm7')), keys: push('*Cm7:1', '*Cm7:1', '*Fm7:1', '*Ab7:2 *G7#9:2', cut('*Cm7')), horn: riff, tenor: riff, sitar: riff,
      pots: { kick: [rep(7, 'x... ..x. x... .x..'), 'X... .... .... ....'], snare: ['.... x... .... o...', rep(5, '.... o... .... o..o'), '.... x... .... x..o', '.... .... .... ..xX'], hat: [rep(7, 'x.xx x.xx x.xx x.xx'), '.'], rim: [rep(7, '..x. .... ..x. .x..'), '.'], tomH: '. | ........ ......x. | . | ........ ....x... | . | ........ ......x. | . | .' },
      stop: { snare: ['.... .... .... X...', rep(6, '.... X... .... X...'), '.'], crash: '. | . | X... | . | X... | . | X... | .', ohat: ['.', rep(6, 'x... .... x... ....'), '.'] }, box: { shaker: [rep(7, 'x.xo x.xo x.xo x.xo'), '.'] },
      tuba: push('C2!^:4 G2^:8 r:8 Eb2^:8 F2^:8 F#2^:8 G2^:8', 'C2!^:4 G2^:8 r:8 C2^:8 Bb1^:8 B1^:8 C2^:8', 'F2!^:4 C3^:8 r:8 Ab2^:8 Bb2^:8 B2^:8 C3^:8', 'Ab1^:4 Eb2^:8 Gb2^:8 G1^:4 D2^:8 F2^:8', cut('C2')),
      wheeze: push(...(['Cm', 'Cm', 'Fm'].map((c) => `r:4 *${c}^:4 r:4 *${c}^:8 *${c}?^:8`) as [string, string, string]), 'r:4 *Ab7^:4 r:4 *G7^:8 *G7?^:8', cut('*Cm')), toes: push(off('Cm'), off('Cm'), off('Fm'), 'r:8 *Ab7^:8 r:8 *Ab7^:8 r:8 *G7^:8 r:8 *G7^:8', cut('*Cm')), wall: riff, diva: riff, plink: riff,
      noise: { kick: [rep(7, 'x... ..x. .x.. x...'), 'X... .... .... ....'], snare: ['.... x... .... o...', rep(5, '.... o... .... o..o'), '.... x... .... x..o', '.... .... .... ..xX'], hat: [rep(7, 'x.x. x.xx x.x. x.x.'), '.'] },
      esion: { snare: ['.... .... .... X...', rep(6, '.... X... .... X...'), '.'], crash: '. | . | X... | . | X... | . | X... | .', ohat: ['.', rep(6, 'x... .... x... ....'), '.'] },
      tri: push('C2 C2 . C3 . C2 Bb1 C2 . Eb2 . F2 F#2 G2 . .', 'C2 C2 . C3 . C2 Bb1 C2 . G1 . Bb1 B1 C2 . .', 'F2 F2 . F3 . F2 Eb2 F2 . Ab2 . Bb2 B2 C3 . .', 'Ab1 Ab1 . Ab2 . Ab1 Gb2 Ab1 G1 G1 . G2 . G1 F2 B1', cut('C2')),
      arp: push('*Cm7:1', '*Cm7:1', '*Fm7:1', '*Ab7:2 *G7#9:2', cut('*Cm7')), blips: push(scratchy('Cm'), scratchy('Cm'), scratchy('Fm'), halves(scratchy, 'Ab', 'G'), cut('*Cm')), hero: riff, shadow: riff,
      beat: { kick: [rep(7, four), 'X...............'], clap: ['....x.......o...', rep(5, '....o.......o...'), '....x.......x...', '.'], ohat: [rep(7, '..x. ..x. ..x. ..x.'), '.'], hat: [rep(7, 'xo.o xo.o xo.o xo.o'), '.'], rim: [rep(7, '...x ..x. .... .x..'), '.'], snare: [rep(7, '.'), '.... .... .... ..xX'] },
      taeb: { clap: ['............X...', rep(6, '....X.......X...'), '.'], crash: '. | . | X... | . | X... | . | X... | .' },
      sub: push('r:8 C2:8 r:8 C2:8 r:8 C2:8 r:16 Bb1^:16 C2:8', 'r:8 C2:8 r:8 C2:8 r:8 C2:8 r:16 G1^:16 Bb1:8', 'r:8 F2:8 r:8 F2:8 r:8 F2:8 r:16 Eb2^:16 F2:8', 'r:8 Ab1:8 r:8 Ab1:8 r:8 G1:8 r:8 B1:8', cut('C2')),
      piano: push(strut('Cm7'), strut('Cm7'), strut('Fm7'), halves(strut, 'Ab7', 'G7#9'), cut('*Cm7')), haze: ['*Cm7:1', '-:1', '*Cm7:1', '-:1', '*Fm7:1', '-:1', '*Ab7:2 *G7#9:2', cut('*Cm7')], neon: riff, glide: riff,
      lasers: [rep(2, 'C4 G4 C5 Eb5 G4 C5 Eb5 G5 Eb5 C5 G4 C5 Bb4 G4 Eb4 G4 | F#4 C5 Eb5 - F#4 C5 Eb5 - G4 C5 Eb5 - G4 - - -'), 'F4 C5 F5 Ab5 C5 F5 Ab5 C6 Ab5 F5 C5 F5 Eb5 C5 Ab4 C5', 'B4 F5 Ab5 - B4 F5 Ab5 - C5 F5 Ab5 - C5 - - -', 'Ab4 C5 Eb5 Gb5 C5 Eb5 Gb5 Ab5 G4 B4 D5 F5 B4 D5 F5 Bb5', cut('C5')], bells: { tamb: [rep(7, 'xoXo xoXo xoXo xoXo'), '.'], cow: [rep(7, 'x..x ..x. ..x. x...'), '.'] },
      hungry: say(8, soon), hungrier: { ...say(8, soon), oct: 1 },
    } },
    // There is no hidden message.
    B: { bars: 8, play: {
      paw: ['.', 'r:2 r:8 Eb4^:16 Eb4^:16 r:4', '.', 'r:2 r:8 G4^:16 G4^:16 Eb4:8 r:8', '.', 'r:2 r:8 Eb4^:16 Eb4^:16 C4^:16 Eb4^:16 r:8', '.', '.'],
      kit: { kick: [rep(3, 'x..x ..x. x... .x.. | x..x ..x. x.x. ..x.'), 'x.x. x.x. x.x. xxxx', 'X...'], snare: [rep(6, '.... x..o .... x..o'), '.... x..o .x.x xXxX', 'X...'], hat: [rep(7, 'x.x. x.x. x.x. x.x.'), '.'], ohat: [rep(6, '.... .... .... ..x.'), '.', '.'], crash: 'X... | . | . | . | . | . | . | .' },
      tik: { snare: [rep(7, '.... X... .... X...'), '.'], crash: 'X... | . | X... | . | X... | . | X... | X...', ohat: [rep(6, 'x... .... x... ....'), 'x... x... x... x...', 'X...'] }, conga: { congaH: [rep(7, '..x. ..x. ..x. ..xx'), '.'], congaL: [rep(7, '.... ...x .... x...'), '.'], tamb: [rep(7, '.... x... .... x...'), '.'] },
      slap: steps, clav: circle(strut, halves(strut, 'Dm7b5', 'Bdim7'), cut('*Cm7')), keys: circle((c) => `*${c}:4. *${c}^:8 r:2`, '*Dm7b5:4 r:4 *Bdim7:4 r:4', cut('*Cm7')), syek: { notes: circle(whole, turnW, '.'), vol: 1.75 }, horn: chorus(deny, touch(message)), nroh: { notes: swell(message), vol: 1.2 }, tenor: chorus(under, touch(below)), ronet: swell(below), sitar: chorus(deny, touch(message)), ratis: { notes: swell(message), vol: 1.2 },
      pots: { kick: [rep(7, 'x... x... x... x...'), 'X...'], snare: [rep(6, '.... x... .... x..o'), '.... x... x.x. xXxX', 'X...'], hat: [rep(7, 'x.xx x.xx x.xx x.xx'), '.'], bell: 'x... | . | x... | . | x... | . | x... | .', tomL: '. | ........ .....x.x | . | ........ .....x.x | . | ........ .....x.x | . | .' }, stop: { snare: [rep(7, '.... X... .... X...'), '.'], crash: 'X... | . | X... | . | X... | . | X... | X...', ohat: [rep(6, 'x... .... x... ....'), 'x... x... x... x...', 'X...'] }, box: { shaker: [rep(7, 'x.xo x.xo x.xo x.xo'), '.'], snare: [rep(7, '.... x..o .... x.oo'), '.'] },
      tuba: ['Ab1^:4 Eb2^:4 Ab1^:4 F2^:8 E2^:8', 'Eb2^:4 Bb1^:4 Eb2^:4 C2^:8 B1^:8', 'Bb1^:4 F2^:4 Bb1^:4 G2^:8 F#2^:8', 'F2^:4 C2^:4 F2^:4 D2^:8 Db2^:8', 'C2^:4 G1^:4 C2^:4 A1^:8 Ab1^:8', 'G1^:4 D2^:4 G1^:4 C2^:8 C#2^:8', 'D2^:4 Ab2^:4 G1^:8 A1^:8 Bb1^:8 B1^:8', cut('C2')],
      wheeze: circle((c) => off(c.replace(/maj7|m7|9/, (x) => (x === 'm7' ? 'm' : ''))), 'r:8 *Dm7b5^:8 r:8 *Dm7b5^:8 r:8 *Bdim7^:8 r:8 *Bdim7^:8', cut('*Cm')), ezeehw: { notes: circle(whole, turnW, '.'), vol: 1.4 }, toes: circle((c) => `*${c}:4 r:4 *${c}:4 r:4`, '*Dm7b5:4 r:4 *Bdim7:4 r:4', cut('*Cm')), wall: chorus(deny, touch(message)), llaw: { notes: swell(message), vol: 1.2 }, diva: chorus(under, touch(below)), avid: swell(below), plink: chorus(deny, touch(message)), knilp: { notes: swell(message), vol: 1.2 },
      noise: { kick: [rep(7, 'x... x... x... x...'), 'X...'], snare: [rep(6, '.... x... .... x.xx'), '.... x... x.x. xXxX', 'X...'], hat: [rep(7, 'xxxx xxxx xxxx xxxx'), '.'], crash: 'x... | . | . | . | . | . | . | .' }, esion: { snare: [rep(7, '.... X... .... X...'), '.'], crash: 'X... | . | X... | . | X... | . | X... | X...', ohat: [rep(6, 'x... .... x... ....'), 'x... x... x... x...', 'X...'] },
      tri: circle((_c, r, _f, _s, h) => `${r} . ${h} ${r} . ${h} ${r} . ${h} ${r} . ${h} ${r} . ${h} .`, 'D2 . D3 D2 . D3 D2 . G2 G1 . G2 A2 . B2 .', cut('C2')), arp: circle(whole, turnW, cut('*Cm7')), blips: circle((c) => off(c), 'r:8 *Dm7b5^:8 r:8 *Dm7b5^:8 r:8 *Bdim7^:8 r:8 *Bdim7^:8', cut('*Cm')), spilb: { notes: circle(whole, turnW, '.'), vol: 1.7 }, hero: chorus(deny, touch(message)), oreh: { notes: swell(message), vol: 1.2 }, shadow: chorus(under, touch(below)), wodahs: swell(below),
      beat: { kick: [rep(7, four), 'X...............'], clap: [rep(6, '....x.......x...'), '....x...x.x.xxxx', 'X...............'], ohat: [rep(7, '..x. ..x. ..x. ..x.'), '.'], hat: [rep(7, 'xoxo xoxo xoxo xoxo'), '.'], crash: 'x... | . | . | . | . | . | . | .' }, taeb: { clap: [rep(7, '....X.......X...'), '.'], crash: 'X... | . | X... | . | X... | . | X... | X...', ohat: [rep(6, 'x... .... x... ....'), 'x... x... x... x...', 'X...'] },
      sub: circle((_c, r, f) => `r:8 ${r}:8 r:8 ${r}:8 r:8 ${r}:8 r:16 ${f}^:16 ${r}:8`, 'r:8 D2:8 r:8 D2:8 r:8 G1:8 r:8 B1:8', cut('C2')), piano: circle(strut, halves(strut, 'Dm7b5', 'Bdim7'), cut('*Cm7')), onaip: { notes: circle((c) => whole(c.replace('Abmaj7', 'Cm7')), turnW, '.'), vol: 1.6 }, haze: { notes: circle((c) => whole(c.replace('Abmaj7', 'Cm')), turnW, cut('*Cm7')), vol: 1.15 }, neon: chorus(deny, touch(message)), noen: { notes: swell(message), vol: 1.2 }, glide: chorus(under, touch(below)), edilg: swell(below),
      lasers: [run(['Ab4', 'C5', 'Eb5', 'G5', 'Ab5']), run(['Bb4', 'Eb5', 'G5', 'Bb5', 'C6']), run(['Bb4', 'D5', 'F5', 'Bb5', 'C6']), run(['A4', 'C5', 'Eb5', 'G5', 'A5']), run(['C5', 'Eb5', 'G5', 'Bb5', 'C6']), run(['Bb4', 'D5', 'G5', 'Bb5', 'D6']), 'D5 F5 Ab5 C6 F5 Ab5 C6 D6 B4 D5 F5 Ab5 D5 F5 Ab5 B5', '.'], bells: { tamb: [rep(7, 'xoXo xoXo xoXo xoXo'), '.'], cow: [rep(7, 'x... x... x... x...'), '.'] },
      tacsekops: { notes: ['.', mumble('Bb3', 'C4', 'Eb4'), '.', mumble('C4', 'Eb4', 'F4'), '.', mumble('Bb3', 'C4', 'D4'), '.', '.'], words: english(new Array(3).fill('sage mes den hid no is there').join(' ')) }, spokescat: say(8), left: say(8), right: say(8),
    } },
    // Everybody breathes in.
    C: { bars: 4, play: {
      paw: '. | r:4 Eb4:8 C4:8 r:2 | . | r:2 C4^:16 Eb4^:16 G4^:16 Eb4^:16 C5:8 G4:8',
      kit: { kick: 'x....... ..x..... | x....... ..x..... | x....... ..x..... | x...x... x.x.x.xx', rim: '. | .... x... .... x... | .... x... .... x... | .... x... .... ....', snare: '. | . | . | ........ ..o.o.xx' }, tik: { crash: '. | . | X... | .', snare: '. | .... .... .... X... | .... .... .... X... | .', ohat: '. | x... x... x... x... | x... x... x... x... | x... x... x... x...' }, conga: { congaH: '..x. .... ..x. ..x.', congaL: '.... .... .... x...' },
      slap: 'Ab1:4. Eb2^:8 r:2 | C2:4. G2^:8 r:2 | Bb1:4. F2^:8 r:2 | G1:4. D2^:8 G1^:8 A1^:8 Bb1^:8 B1^:8', keys: '*Cm7?:1 | . | . | .', syek: { notes: '. | *Cm7:1 | *Bb69:1 | *G7sus4:2 *G7:2', vol: 1.75 }, nroh: { notes: breath, vol: 0.8 }, ratis: breath, ronet: { notes: breath, vol: 0.8 },
      pots: { kick: 'x....... ..x..... | x....... ..x..... | x....... ..x..... | x...x... x.x.x.xx', rim: '. | ..x. x..x ..x. x... | ..x. x..x ..x. x... | ..x. x..x .... ....', tomH: '. | . | . | ........ xx......', tomL: '. | . | . | ........ ....xxxx' }, stop: { crash: '. | . | X... | .', snare: '. | .... .... .... X... | .... .... .... X... | .', ohat: '. | x... x... x... x... | x... x... x... x... | x... x... x... x...' }, box: { shaker: 'x.o. x.o. x.o. x.o.' },
      tuba: 'Ab1:2 r:2 | C2:2 r:2 | Bb1:2 r:2 | G1^:4 D2^:4 G1^:8 A1^:8 Bb1^:8 B1^:8', toes: '*Ab?^:4 r:2. | r:4 *Cm?^:4 r:2 | r:4 *Bb?^:4 r:2 | r:4 *G?^:4 r:2', ezeehw: { notes: '. | *Cm7:1 | *Bb:1 | *G7sus4:2 *G7:2', vol: 1.4 }, llaw: { notes: breath, oct: 1 }, avid: { notes: breath, vol: 0.8 }, knilp: breath,
      noise: { kick: 'x....... x....... | x....... x....... | x....... x....... | x...x... x.x.x.xx', snare: '. | . | . | ....x... xxxxxxxx', hat: 'x.x. x.x. x.x. x.x.' }, esion: { crash: '. | . | X... | .', snare: '. | .... X... .... X... | .... X... .... X... | .', ohat: '. | x... x... x... x... | x... x... x... x... | x... x... x... x...' },
      tri: 'Ab1 - . Ab2 . . Ab1 . Eb2 - . Ab2 . . Eb2 . | C2 - . C3 . . C2 . G1 - . C3 . . G1 . | Bb1 - . Bb2 . . Bb1 . F2 - . Bb2 . . F2 . | G1 - . G2 . . G1 . G1 . A1 . Bb1 . B1 .', arp: { notes: '*Abmaj7:1 | *Cm7:1 | *Bb:1 | *G7sus4:2 *G7:2', vol: 1.1 }, spilb: { notes: '. | *Cm:1 | *Bb:1 | *G7sus4:2 *G7:2', vol: 1.7 }, oreh: breath, wodahs: { notes: breath, oct: 0 },
      beat: { hat: '..x. ..x. ..x. ..x.', kick: 'x............... | . | . | x...x...x.x.xxxx', shaker: '. | xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo | xoxo xoxo xoxo xoxo' }, taeb: { clap: '. | ....X.......X... | ....X.......X... | ....X...X...X...', crash: '. | . | X... | .' },
      sub: { notes: 'Ab1:1 | C2:1 | Bb1:1 | G1:2. B1:4', vol: 0.9 }, piano: '*Cm7?:1 | . | . | .', onaip: { notes: '. | *Cm7:1 | *Bb69:1 | *G7sus4:2 *G7:2', vol: 1.6 }, haze: { notes: '*Cm:1 | *Cm7:1 | *Bb:1 | *G7sus4:2 *G7:2', vol: 1.4 }, noen: breath, edilg: breath,
      lasers: { notes: rep(4, 'G5^ . . G5^ . . G5^ . . . G5^ . G5^ . . .'), vol: [0.4, 1] }, bells: { tamb: 'x.o. x.o. x.o. x.o.' }, hungry: say(4, soon), hungrier: { ...say(4, soon), oct: 1 },
    } },
    // No. No. No. No.
    D: { bars: 4, play: {
      paw: '. | r:2. C4:8 Eb4:8 | G4^:16 G4^:16 Eb4:8 G4^:16 G4^:16 Eb4:8 r:2 | .',
      kit: { kick: 'x... x... x... x... | x... x... x... x... | x.x. x.x. x.x. x.x. | X...', snare: '.... x... .... x... | .... x... .... x.x. | ..x. ..x. xxxx xXxX | X...', hat: 'x.x. x.x. x.x. x.x. | % | x.x. x.x. .... .... | .' }, tik: { crash: 'X... | . | X... | X...', snare: '.... X... .... X... | .... X... .... X... | . | .', ohat: 'x... .... x... .... | x... x... x... x... | x... x... x... x... | X...' }, conga: { tamb: 'x.x. x.x. x.x. x.x. | % | xxxx xxxx xxxx xxxx | .' },
      slap: ['Ab1^ . Ab1^ . Ab2!^ . Ab1^ . Ab1^ . Ab1^ . Ab2!^ . Ab1^ .', 'Bb1^ . Bb1^ . Bb2!^ . Bb1^ . Bb1^ . Bb1^ . Bb2!^ . Bb1^ .', 'D2^ . D2^ . D3!^ . D2^ . G1^ . G1^ . B1!^ . B1^ .', cut('C2')], clav: [scratchy('Abmaj7'), scratchy('Bb'), halves(scratchy, 'Dm7b5', 'Bdim7'), cut('*Cm7')], syek: { notes: pumping, vol: 1.49 }, horn: climb(deny), tenor: climb(under), sitar: climb(deny),
      pots: { kick: 'x... x... x... x... | % | x.x. x.x. x.x. x.x. | X...', snare: '..x. ..x. ..x. ..x. | % | ..x. ..x. xxxx xXxX | X...', ohat: '.... x... .... x... | % | . | .', tomH: '. | . | x...x... ........ | .', tomL: '. | . | ..x...x. ........ | .' }, stop: { crash: 'X... | . | X... | X...', snare: '.... X... .... X... | .... X... .... X... | . | .', ohat: 'x... .... x... .... | x... x... x... x... | x... x... x... x... | X...' }, box: { shaker: 'xoxo xoxo xoxo xoxo | % | xxxx xxxx xxxx xxxx | .' },
      tuba: ['Ab1^:4 Eb2^:4 Ab1^:4 Eb2^:4', 'Bb1^:4 F2^:4 Bb1^:4 F2^:4', 'D2^:8 D2^:8 Ab2^:8 D2^:8 G1^:8 G1^:8 B1^:8 B1^:8', cut('C2')], wheeze: [off('Ab'), off('Bb'), 'r:8 *Dm7b5^:8 r:8 *Dm7b5^:8 r:8 *Bdim7^:8 r:8 *Bdim7^:8', cut('*Cm')], ezeehw: { notes: pumping, vol: 1.19 }, toes: [off('Ab'), off('Bb'), 'D4 F4 Ab4 C5 F4 Ab4 C5 D5 G4 B4 D5 F5 B4 D5 F5 G5', cut('*Cm')], wall: climb(deny), diva: climb(under), plink: climb(deny),
      noise: { kick: 'x... x... x... x... | % | x.x. x.x. x.x. x.x. | X...', snare: '.... x... .... x... | % | ..x. ..x. xxxx xXxX | X...', hat: 'xxxx xxxx xxxx xxxx | % | xxxx xxxx .... .... | .' }, esion: { crash: 'X... | . | X... | X...', snare: '.... X... .... X... | .... X... .... X... | . | .', ohat: 'x... .... x... .... | x... x... x... x... | x... x... x... x... | X...' },
      tri: ['Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2', 'Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2', 'D2 D3 D2 D3 D2 D3 D2 D3 G1 G2 G1 G2 B1 B2 B1 B2', cut('C2')], arp: ['*Abmaj7:1', '*Bb:1', turnW, cut('*Cm7')], blips: [off('Ab'), off('Bb'), 'r:8 *Dm7b5^:8 r:8 *Dm7b5^:8 r:8 *Bdim7^:8 r:8 *Bdim7^:8', cut('*Cm')], spilb: { notes: pumping, vol: 1.44 }, hero: climb(deny), shadow: climb(under),
      beat: { kick: `${four} | ${four} | x.x.x.x.x.x.x.x. | X...............`, clap: '....x.......x... | ....x.......x.x. | ..x...x.xxxxxxxx | X...............', ohat: '..x. ..x. ..x. ..x. | % | ..x. ..x. .... .... | .' }, taeb: { crash: 'X... | . | X... | X...', clap: '....X.......X... | ....X.......X... | . | .', ohat: 'x... .... x... .... | x... x... x... x... | x... x... x... x... | X...' },
      sub: ['r:8 Ab1:8 r:8 Ab1:8 r:8 Ab1:8 r:8 Ab1:8', 'r:8 Bb1:8 r:8 Bb1:8 r:8 Bb1:8 r:8 Bb1:8', 'D2^ . D2^ . D2^ . D2^ . G1^ . G1^ . B1^ . B1^ .', cut('C2')], piano: [strut('Abmaj7'), strut('Bb'), halves(strut, 'Dm7b5', 'Bdim7'), cut('*Cm7')], onaip: { notes: pumping.map((x) => x.replaceAll('Abmaj7', 'Cm7')), vol: 1.36 }, haze: { notes: ['*Cm:1', '*Bb:1', turnW, cut('*Cm7')], cut: [900, 1600, 3000, 9000], vol: 1.2 }, neon: climb(deny), glide: climb(under),
      lasers: [run(['Ab4', 'C5', 'Eb5', 'G5', 'Ab5']), run(['Bb4', 'D5', 'F5', 'Bb5', 'C6']), 'D5 F5 Ab5 C6 F5 Ab5 C6 D6 B4 D5 F5 Ab5 D5 F5 Ab5 B5', '.'], bells: { tamb: 'xoXo xoXo xoXo xoXo | % | XXXX XXXX XXXX XXXX | .', cow: 'x.x. x.x. x.x. x.x. | % | % | .' },
      spokescat: say(4), left: say(4), right: say(4),
    } },
  },
  intro: 'I',
  form: 'A B C D',
});

/** Those who have breath, or a plug, do not fade while they hold a note. Turned round they would just stand there, so they get louder by hand. */
const STEADY = new Set(['trumpet', 'sax', 'accordion', 'meow', 'meowChoir', 'chipPulse', 'chipSquare', 'superSaw', 'sawLead']);

/** Puts the reflections into the verse, and turns everybody who goes backwards round: the engine wants to know what was played before somebody turned the record. */
function turn(s: Score): Score {
  const I = s.introSec, L = s.loopSec, bar = 240 / s.bpm, was = (heard: number): number => I + ((((L - (heard - I)) % L) + L) % L);
  for (const t of s.tracks) {
    if (t.spec.forwards) continue;
    const model = t.spec.kit ? undefined : s.tracks.find((x) => x.name === mirror(t.name));
    for (const k of model ? [1, 3, 5] : []) { const edge = I + k * bar; for (const n of model!.notes) if (n.t > edge - bar - 0.03 && n.t < edge - 0.03) t.notes.push({ ...n, t: 2 * edge - n.t - n.dur, slur: false }); }
    t.autos = t.autos.map((a) => ({ ...a, t0: 2 * I + L - a.t1, t1: 2 * I + L - a.t0, ...(a.vol && { vol: [...a.vol].reverse() }) }));
    t.notes = t.notes.map((n) => ({ ...n, t: was(n.t + n.dur) })).sort((a, b) => a.t - b.t); t.hits = t.hits.map((h) => ({ ...h, t: was(h.t) })).sort((a, b) => a.t - b.t);
    if (t.spec.inst && STEADY.has(t.spec.inst)) { const at = (time: number): number => { const a = t.autos.find((x) => x.vol && time >= x.t0 && time < x.t1); return a ? a.vol![0] : 1; }, held = new Map(t.notes.filter((n) => n.dur > 0.2).map((n) => [n.t.toFixed(2), n])); t.autos.unshift(...[...held.values()].map((n) => ({ t0: n.t, t1: n.t + n.dur, vol: [1.25 * at(n.t), 0.55 * at(n.t), 0.2 * at(n.t)] }))); }
  }
  s.warnings = s.warnings.filter((w) => !/never plays/.test(w));
  return s;
}

export default { id: record.id, title: record.title, build: () => turn(record.build()) } satisfies SongDef;
