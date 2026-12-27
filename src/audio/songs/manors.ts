// Bad Manors: "The Lord Will See You Now". A haunted house that was brought up properly.
//
// Idea: a waltz at a speed nobody can waltz to. The harpsichord has the tune, and its nose in the air (long, short short long, and then a leap
// it considers beneath it); the organ in the chapel is the thunderstorm's best friend. In B the doors of the ballroom open and the Zoomies
// motif goes round and round over the major side of the same key: a ghost ball. In C the floor is made of blades, and three becomes four: a
// gallop, with the motif climbing the walls. D is the crypt. Something in the casket knocks, always three times, always politely. The bass
// climbs the cellar stairs a semitone at a time, and E and B2 are the whole house dancing at once.
// On the last lap he comes out and sings: Lord Nosfuratu, baritone. He knows all of it. He has had four hundred years to practise, and he
// has kept the high A flat of the motif for himself.
import { motif, rep, shift, song } from '../sequencer.ts';

// The little step in every first bar goes down, not up: upwards it is a birthday, and he has stopped counting those.
const tune = [
  'C5:4 C5:8 B4:8 C5:4', 'Ab5!:2 F5:4', 'G5:4 G5:8 F#5:8 G5:4', 'Bb5!:2 E5:4', 'F5:4 G5:4 Ab5:4', 'Db6!:2 Bb5:4', 'C6:4 Ab5:4 F5:4', 'G5:2 r:4',
  'C5:4 C5:8 B4:8 C5:4', 'Ab5!:2 F5:4', 'G5:4 G5:8 F#5:8 G5:4', 'Bb5!:2 E5:4', 'F5:4 G5:4 Ab5:4', 'Db6!:4 C6:8 Bb5:8 Ab5:8 G5:8', 'C6:4 E5:4 G5:4', 'F5:2 r:4',
];
// the portraits' version, a polite third or fourth further down
const below = [
  'Ab4:4 Ab4:8 G4:8 Ab4:4', 'F5:2 C5:4', 'E5:4 E5:8 D5:8 E5:4', 'G5:2 C5:4', 'C5:4 E5:4 F5:4', 'Bb5:2 F5:4', 'Ab5:4 F5:4 C5:4', 'E5:2 r:4',
  'Ab4:4 Ab4:8 G4:8 Ab4:4', 'F5:2 C5:4', 'E5:4 E5:8 D5:8 E5:4', 'G5:2 C5:4', 'Db5:4 Eb5:4 F5:4', 'Bb5:4 Ab5:8 G5:8 F5:8 Db5:8', 'E5:4 C5:4 E5:4', 'C5:2 r:4',
];
const manor = 'Fm Fm C7/E C7 Fm Bbm Fm/C C7 Fm Fm C7/E C7 Db Gm7b5 C7 Fm'.split(' ');
const ball = 'Dbmaj7 Ab/C Eb7 Fm Bbm7 Ab/C Cm Fm Dbmaj7 Ab/C Bbm7 Eb7 C7/E C7 Fm C7'.split(' ');
const plain = ball.map((c) => c.replace(/maj7|(?<!C)7/, '')); // for whoever stands close together

/** Oom on the one, pah pah with raised little fingers. */
const pah = (chords: string[]): string[] => chords.map((c) => `. *${c.split('/')[0]}^ =^`);
const held = (chords: string[]): string[] => chords.map((c) => `*${c}:2.`);
const root = (c: string): string => /\/([A-G]b?)/.exec(c)?.[1] ?? /^[A-G]b?/.exec(c)![0];
const LOW: Record<string, string> = { F: 'F2', E: 'E2', Bb: 'Bb1', C: 'C2', Db: 'Db2', G: 'G1', Eb: 'Eb2', Ab: 'Ab1' };
const oom = (chords: string[]): string[] => chords.map((c) => `${LOW[root(c)]}:2 r:4`);

// Zoomies in three-four time, twice, the second time by another door, and then the ball goes on without it
const waltz = motif('F4', 'minor', 'waltz');
const swirl = ['Ab5:2 Bb5:4', 'C6:2 Ab5:4', 'Db6:2 C6:4', 'Bb5:2 G5:4', 'G5:4 Ab5:4 G5:4', 'Bb5:2 G5:4', 'C6:4 Ab5:4 F5:4', 'G5:2 r:4'];
const partners = ['F5:2 F5:4', 'Eb5:2 C5:4', 'F5:2 Ab5:4', 'G5:2 Eb5:4', 'E5:4 F5:4 E5:4', 'E5:2 C5:4', 'Ab5:4 F5:4 C5:4', 'E5:2 r:4'];

const ballroom = { kick: 'x . . | x . .', phat: '. x x', ride: 'x . . | x . x' };
const footmen = { kick: 'X . . | x . . | X . . | x . x', snare: '. o o | . o o | . o o | . o [xx]', tamb: '. x x' };

export default song({
  id: 'manors', title: 'The Lord Will See You Now',
  bpm: 212, meter: '3/4', key: 'F harmonicMinor', space: 'cathedral', reverb: 0.5, echo: { beats: 1, feedback: 0.25, tone: 2400 },
  tracks: {
    kit: { kit: 'brush', vol: 0.85 },
    pit: { kit: 'orchestra', vol: 0.8 },
    gallop: { kit: 'rock', vol: 0.62 },
    casket: { kit: 'taiko', vol: 1, stem: 'music', rev: 0.45 },
    bass: { inst: 'uprightBass', vol: 0.95 },
    pedal: { inst: 'pipeOrgan', vol: 0.5, rev: 0.3 },
    blade: { inst: 'spiccato', vol: 0.72, pan: 0.25, voicing: 'triad', range: 'C3 C4' },
    pizz: { inst: 'pizzicato', vol: 0.52, pan: 0.35, voicing: 'triad', range: 'Ab3 Ab4' },
    left: { inst: 'harpsichord', vol: 0.34, pan: -0.35, voicing: 'triad', range: 'F3 F4' },
    lace: { inst: 'harpsichord', vol: 0.34, pan: -0.4, range: 'C4 C5', arp: { rate: 8, mode: 'updown', octaves: 2 } },
    chapel: { inst: 'pipeOrgan', vol: 0.36, voicing: 'close', range: 'F3 F4' },
    strings: { inst: 'strings', vol: 0.36, pan: 0.15, voicing: 'open', range: 'F3 F5' },
    shiver: { inst: 'tremoloStrings', vol: 0.5, pan: 0.2 },
    ladies: { inst: 'choirOoh', vol: 0.38, voicing: 'triad', range: 'F3 F4' },
    choir: { inst: 'choir', vol: 0.45, voicing: 'open', range: 'F3 F5' },
    storm: { inst: 'thunder', vol: 0.75, pan: 0.2 },
    draught: { inst: 'windHowl', vol: 0.3, pan: -0.5 },
    toll: { inst: 'churchBell', vol: 0.5, pan: 0.3 },
    // tunes
    harpsi: { inst: 'harpsichord', vol: 1.25, stem: 'lead', pan: -0.1 },
    organ: { inst: 'pipeOrgan', vol: 0.85, stem: 'lead' },
    fiddles: { inst: 'strings', vol: 0.95, stem: 'lead', pan: 0.1 },
    cello: { inst: 'cello', vol: 1.05, stem: 'lead', pan: 0.12 },
    // last lap: the casket is empty
    lord: { inst: 'baritone', vol: 1.8, stem: 'final', echo: 0.12 },
    wives: { inst: 'meowChoir', vol: 0.4, stem: 'final', pan: -0.35, rev: 0.45 },
    drum: { kit: 'orchestra', vol: 0.7, stem: 'final' },
  },
  sections: {
    // You pull the rope. Somewhere an organ clears its throat.
    I: { bars: 8, play: {
      storm: 'C4!:2. | -:2. | . | . | . | . | G2:2. | -:2.',
      organ: { notes: ['F5!:4. E5:8 F5:4', '-:2.', 'r:8 Eb5:8 Db5 C5 Bb4 Ab4', 'G4:4. F4:8 E4:4', '-:4 r:2', '.', '.', '.'], vol: 0.95 },
      pedal: ['.', '.', '.', 'C2+C3!:2.', '-:2.', '.', '.', '.'], chapel: ['F4:4. E4:8 F4:4', '-:2.', '.', 'Bb3+C4+E4:2.', '-:2.', '.', '.', '.'],
      draught: '. | . | . | . | C5:2. | -:2. | -:2. | -:2.',
      casket: { rim: '. | . | . | . | . | x x x | . | .' },
      left: ['.', '.', '.', '.', '.', '.', '. *C7^ =^', '. *C7^ =^'], bass: ['.', '.', '.', '.', '.', '.', 'C2:2 r:4', 'C2:4 D2:4 E2:4'],
      kit: { phat: '. | . | . | . | . | . | . x x | . x x' }, pit: { roll: '. | . | . | . | . | . | . | . . x', crash: 'x . . | . | . | . | . | . | . | .' },
    } },

    // Good evening. Shoes, please.
    A: { bars: 16, play: {
      harpsi: tune, left: pah(manor), pizz: { notes: oom(manor), oct: 1, vol: 1.2 }, bass: oom(manor), kit: { phat: '. x x', kick: 'x . .', swish: 'x . . | . x .', ride: '. . . | x . x' },
      ladies: { notes: held(manor), vol: [0, 0.4, 1] }, casket: { rim: ['. | . | . | . | . | . | .', 'x x x', rep(8, '.')] },
      lord: ['F3:2.', '-:2 Ab3:4', 'G3:2.', '-:4 C3:4 E3:4', 'F3:2.', 'Db4:2 Bb3:4', 'C4:2.', 'r:4 C4:4^ C4:4^', 'F3:2.', '-:2 Ab3:4', 'G3:2.', '-:4 C4:4 Bb3:4', 'Ab3:2 F3:4', 'Db4:2 Bb3:4', 'C4:2 C3:4', 'F3:2 r:4'],
      drum: { kick: 'x . .', tamb: '. x x', crash: ['X . .', rep(15, '.')] },
    } },

    // The portraits have begun to hum along.
    A2: { bars: 16, play: {
      harpsi: { notes: tune, vol: 0.85 }, fiddles: { notes: tune, vol: 0.8 }, lace: held(manor), pizz: pah(manor), bass: oom(manor), chapel: { notes: held(manor), vol: 0.8 },
      kit: { ...ballroom, ride: '. | .' }, pit: footmen,
      lord: ['r:2.', 'C4:4 C4:8 B3:8 C4:4', 'r:2.', 'E4:4 E4:8 D4:8 E4:4', 'r:4 C4:4 F4:4', 'F4!:2.', '-:4 Eb4:4_ C4:4', 'C4:2 r:4', 'r:2.', 'C4:4 C4:8 B3:8 C4:4', 'r:2.', 'E4:4 E4:8 D4:8 E4:4', 'r:4 Db4:4 F4:4', 'F4!:2 Db4:4', 'E4:2_ C4:4', 'F4:2 r:4'],
      drum: { kick: 'x . .', tamb: '. x x' }, wives: ['.', '.', '.', '.', '.', '.', '.', 'r:4 G5:4^ G5:4^', '.', '.', '.', '.', '.', '.', '.', 'r:4 F5:4^ F5:4^'],
    } },

    // The ghost ball. Couples waltz in circles; running through one makes you shiver.
    B: { bars: 16, play: {
      organ: { notes: [waltz, waltz, ...rep(8, '.').split(' | ')], vol: 1.5 }, fiddles: { notes: [rep(8, '.'), ...swirl], vol: 1.4 }, harpsi: { notes: [rep(8, '.'), ...partners], vol: 0.9 },
      lace: held(ball), strings: held(ball), ladies: held(plain), pizz: pah(ball), bass: oom(ball), chapel: { notes: held(plain), vol: 0.6 },
      kit: ballroom, pit: { ...footmen, crash: ['x . .', rep(7, '.'), 'x . .', rep(7, '.')] },
      lord: [shift(waltz, -12), shift(waltz, -12), 'F4:2.', 'Eb4:2 C4:4', 'F4:2.', 'G4:2 Eb4:4', 'E4:2.', '-:2 C4:4', 'F4:4 C4:4 Ab3:4', 'C4:2 r:4'],
      drum: { kick: 'X . .', tamb: '. x x', tomL: 'x . . | . . x' }, wives: { notes: [rep(8, '.'), ...partners], vol: 0.7 },
    } },

    // The hall of blades. Four beats to the bar, and one of them is behind you.
    C: { bars: 8, meter: '4/4', bpm: 168, play: {
      organ: [motif('F4', 'minor', 'half'), shift(motif('F4', 'minor', 'half'), 5), 'F5:8 G5 Ab5 Bb5 C6 Bb5 Ab5:4', 'Bb5:4. Ab5:8 Gb5:4 Db5:4', 'E5:8 F5 G5 Ab5 Bb5 Ab5 G5 F5', 'E5:8 G5 C6 G5 C6!:4 r:4'],
      harpsi: { notes: ['*Fm:1', '*Ab:1', '*Bbm:1', '*Db:1', '*Db:1', '*Gb:1', '*C7:1', '*C7:2 r:2'].map((b) => { const c = b.split(':')[0], A: Record<string, string> = { '*Fm': 'F4 Ab4 C5 Ab4', '*Ab': 'Eb4 Ab4 C5 Ab4', '*Bbm': 'F4 Bb4 Db5 Bb4', '*Db': 'F4 Ab4 Db5 Ab4', '*Gb': 'Gb4 Bb4 Db5 Bb4', '*C7': 'E4 Bb4 C5 Bb4' }; return b.includes('r') ? `${A[c]} ${A[c]} C5 . . . . . . .` : rep(1, `${A[c]} ${A[c]} ${A[c]} ${A[c]}`); }), vol: 0.62 },
      blade: ['Fm', 'Ab', 'Bbm', 'Db', 'Db', 'Gb', 'C7'].map((c) => `*${c}! . =? *${c} . =? *${c}! . =? *${c} . =?`).concat('*C7! . =? *C7 . =? *C7! . . . . .'),
      bass: ['F2', 'Ab2', 'Bb1', 'Db2', 'Db2', 'Gb2', 'C2'].map((n) => `${n}! . ${n}? ${n} . ${n}? ${n}! . ${n}? ${n} . ${n}?`).concat('C2! . C2? D2 . D2? E2! . . . . .'),
      strings: ['*Fm:1', '*Ab:1', '*Bbm:1', '*Db:1', '*Db:1', '*Gb:1', '*C7:1', '*C7:2. r:4'],
      gallop: { kick: 'X.oX.oX.oX.o | % | % | % | % | % | % | X.oX.oX.....', snare: '...X.....X.. | % | % | ...X.....Xxx | ...X.....X.. | % | ...X.....X.. | x.xx.xX.....', crash: 'x........... | . | . | . | x........... | . | . | .' },
      casket: { clap: 'x . . . | . . x .' }, storm: '. | . | . | . | . | . | . | r:2 C4!:2',
      lord: ['r:2 F4!:2', '-:1', 'r:2 F4!:2', '-:2 Ab4:2', 'F4!:4 Db4 Ab3 F3', 'Gb4!:2. Db4:4', 'r:2 G4:8^ F4:8^ E4:8^ F4:8^', 'E4:8^ G4:8^ E4:8^ C4:8^ C4!:4 r:4'], // and he laughs, in tune
      drum: { tomL: 'x..x..x..x..', tamb: '...x.....x..', roll: '. | . | . | . | . | . | . . x x | .' },
    } },

    // The crypt. Nobody home. Knock, knock, knock.
    D: { bars: 16, play: {
      cello: ['F3:2 C4:4', 'Ab3:2.', 'G3:4 Ab3:4 F3:4', 'C3:2.', 'Db3:2 Ab3:4', 'F3:2.', 'G3:4 F3:4 E3:4', 'C3:2.', 'C4:2 Eb4:4', 'Eb4:2 Gb4:4', 'Db4:2 F4:4', 'F4:2 Ab4:4', 'C4:2 F4:4', 'F4:2 Ab4:4', '.', '.'],
      ladies: held('Fm Fm C7 C7 Db Db C7 C7 Ab Adim7 Bbm Bdim7 Fm/C Db7 C7 C7'.split(' ')),
      shiver: { notes: ['F4+Ab4:2.', '-:2.', 'E4+Bb4:2.', '-:2.', 'F4+Ab4:2.', '-:2.', 'E4+Bb4:2.', '-:2.', 'Eb4+C5:2.', 'Eb4+Gb4+C5:2.', 'F4+Db5:2.', 'F4+Ab4+D5:2.', 'F4+C5+F5:2.', 'Ab4+Cb5+F5:2.', 'G4+Bb4+E5:2.', 'Bb4+E5+G5:2.'], vol: [0.4, 0.5, 1.2] },
      bass: ['F2:2.', '.', 'C2:2.', '.', 'Db2:2.', '.', 'C2:2.', '.', 'Ab1:4 r:4 Ab1:4', 'A1:4 r:4 A1:4', 'Bb1:4 r:4 Bb1:4', 'B1:4 r:4 B1:4', 'C2:4 C2 C2', 'Db2:4 Db2 Db2', 'C2:4 C2 C2', 'C2:8 C2 C2 C2 C2 C2'],
      harpsi: { notes: ['.', 'r:4 C6:8 Ab5:8 F5:4', '.', 'r:4 Bb5:8 G5:8 E5:4', '.', 'r:4 Ab5:8 F5:8 Db5:4', '.', 'r:4 G5:8 E5:8 C5:4', rep(6, '.'), 'C5:8 E5 G5 Bb5 G5 E5', 'C5:8 E5 G5 Bb5 C6 E6'], vol: 0.6 },
      casket: { rim: ['. | . | . | x x x', '. | . | . | X X X', rep(8, '.')] }, toll: ['F3:2.', '-:2.', rep(14, '.')], storm: ['.', '.', 'E1:2.', '-:2.', rep(12, '.')], draught: ['C5:2.', rep(3, '-:2.'), 'Db5:2.', '-:2.', 'C5:2.', '-:2.', rep(8, '.')],
      pit: { kick: [rep(8, '.'), rep(4, 'x . .'), 'x . x', 'x . x', 'x x x', 'x x x'], roll: [rep(14, '.'), '. . x', 'x x x'] },
      lord: { notes: ['.', '.', '.', '.', '.', '.', '.', '.', 'Ab3:2.', 'A3:2.', 'Bb3:2.', 'B3:2.', 'C4:2.', 'Db4:2 F4:4', 'E4!:2.', '-:2 r:4'], vol: [0.8, 0.8, 1] }, drum: { tomL: [rep(8, '.'), rep(4, '. . x'), rep(3, 'x x x'), 'X . .'] },
    } },

    // The casket is open. So is the wine.
    E: { bars: 16, like: 'A2', play: {
      organ: { notes: tune, vol: 0.7 }, fiddles: { notes: tune.map((b) => b.replace(/([A-G][b#]?)(\d)/g, (_, n: string, o: string) => `${n}${o}+${n}${Number(o) + 1}`)), vol: 0.75 }, harpsi: { notes: below, vol: 0.8 }, choir: held(manor), strings: { notes: held(manor), vol: 0.8 },
      gallop: { kick: 'X . . | x . x', snare: '. x x | . x [xx]', crash: ['X . .', rep(7, '.'), 'x . .', rep(7, '.')] }, storm: ['C4!:2.', '-:2.', rep(14, '.')], toll: ['F3:2.', rep(7, '.'), 'F3:2.', rep(7, '.')],
      lord: ['C4:4 C4:8 B3:8 C4:4', 'Ab4!:2 F4:4', 'G4:4 G4:8 F#4:8 G4:4', 'G4:2 E4:4', 'F4:4 G4:4 Ab4:4', 'F4!:2 Db4:4', 'C4:4_ Ab3:4_ F3:4', 'C4:2 r:4', 'C4:4 C4:8 B3:8 C4:4', 'Ab4!:2 F4:4', 'G4:4 G4:8 F#4:8 G4:4', 'G4:2 E4:4', 'F4:4 G4:4 Ab4:4', 'G4!:4 F4:8_ Db4:8_ C4:8_ Bb3:8', 'C4:4 E4:4 G4:4', 'F4:2 r:4'],
    } },

    // Everybody. Yes, the portraits as well.
    B2: { bars: 16, like: 'B', play: {
      fiddles: { notes: [`${waltz} | ${waltz}`.replace(/([A-G]b?)(\d)/g, (_, n: string, o: string) => `${n}${o}+${n}${Number(o) + 1}`), ...swirl], vol: 0.9 }, choir: held(plain), gallop: { kick: 'X . . | x . x', snare: '. x x | . x [xx]', crash: ['X . .', rep(7, '.'), 'X . .', rep(7, '.')] },
      organ: { notes: [waltz, waltz, ...partners], vol: 0.9 }, harpsi: { notes: [rep(8, '.'), ...swirl], vol: 0.8 }, toll: ['Db4:2.', rep(7, '.'), 'Ab3:2.', rep(7, '.')], ladies: null,
      storm: [rep(15, '.'), 'G2:2.'],
      lord: [shift(waltz, -12), shift(waltz, -12), 'Ab4!:2.', '-:2 Eb4:4', 'F4:2_ Ab4:4', 'G4!:2.', 'E4:4 F4:4 E4:4', 'G4:2 E4:4', 'Ab4!:4 F4:4 C4:4', 'C4:2 r:4'],
    } },
  },
  intro: 'I',
  form: 'A A2 B C D E B2',
});
