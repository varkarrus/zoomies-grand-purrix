// Nine Lives to Five: the rush-hour tune on its way home, played by one saxophone with its tie undone.
//
// It still says "MIND ... the CAT!", an octave lower, and leans on the MIND because it is something to lean on. The wheels go da-dum as in the
// morning, but there is a brush on them now. On the opposite seat somebody yawns. Nothing travels faster on the underground: first a
// trombone, then a muted trumpet, then the whole carriage, and in the end the saxophone gets it in the middle of a line (A2). In the tunnel its
// head sinks onto its chest, a tone deeper with every lamp (N). Three notes down: that was his stop! He is on his feet and halfway through the
// chorus before he notices that it is the wrong key, the wrong platform and the wrong hat (W). Sorry. From the top.
//   last lap: the last train. It does not stop anywhere, the lamps fly past in sixteenths, and two gentlemen by the door snore in harmony.
import { afterDark, rep, song } from '../sequencer.ts';
import { CHIME, chorus, hook } from './subway.ts';

const wheels = { tomM: 'x..x .... x..x ....', tomL: '.x.. x... .x.. x...' }, points = { tomM: [rep(3, wheels.tomM), 'x..x ..x. .x.. x.x.'].join(' | '), tomL: [rep(3, wheels.tomL), '.x.. x..x ..x. .x..'].join(' | ') };
/** Two chords a bar at most, on an electric piano that would rather sit down: on the beat, and once more when it remembers. */
const slump = (bars: string): string => bars.split('|').map((bar) => { const [a, b = a] = bar.trim().split(/\s+/); return `. . . . *${a}! - - *${a}^ . . . . *${b} - - .`; }).join(' | ');
const two = (bars: string): string => bars.split('|').map((bar) => { const [a, b] = bar.trim().split(/\s+/); return b ? `*${a}:2 *${b}:2` : `*${a}:1`; }).join(' | ');
const home = 'Am7 | D9 | Am7 | F9 E7 | Am7 | C9 D9 | Am7 F9 | E7', far = 'Dm7 | C6 | F6 | Bb6 | Gm7 | Dm7 | Bm7b5 E7 | Am7', thin = far.replace('Bb6', 'Dm7'); // the pad leaves the B flat to the bass: he leans on the A
const steps = [
  'A1 - - A2 . . G2 . E2 - . C2 . D2 E2 .', 'D2 - - D3 . . C3 . A2 - . F#2 . G#2 A2 .', 'A1 - - A2 . . G2 . E2 - . C2 . D2 E2 .', 'F2 - - F2 . . C2 . E2 - - E2 . . G#1 B1',
  'A1 - - A2 . . G2 . E2 - . C2 . A1 B1 .', 'C2 - - C3 . . G2 . D2 - - D3 . . E2 F#2', 'A1 - - A2 . . E2 . F2 - - F2 . . A1 C2', 'E2 - - E2 . . B1 . G#1 . B1 . . . . .',
];

export default afterDark(song({
  id: 'subway-b', title: '',
  bpm: 114, swing: 0.6, swingOn: 16, key: 'A minor', space: 'plate', reverb: 1, echo: { beats: 0.75, feedback: 0.35, tone: 1800 },
  tracks: {
    wheels: { kit: 'hands', vol: 0.75, rev: 0.25, fx: { low: -6, mid: 4 } },
    kit: { kit: 'brush', vol: 1.05, fx: { high: 3 } },
    straps: { kit: 'toy', vol: 0.5, pan: 0.35 }, // the handles that swing to and fro
    bass: { inst: 'fingerBass', vol: 0.95 },
    keys: { inst: 'wurli', vol: 0.62, pan: -0.32, voicing: 'rootless', range: 'F3 G4', rev: 0.3 },
    doors: { inst: 'vibraphone', vol: 0.8, rev: 0.45, pan: 0.25 },
    hum: { inst: 'airPad', vol: 0.55, voicing: 'open', range: 'C3 C5' },
    man: { inst: 'trombone', vol: 0.6, pan: 0.55, rev: 0.35 },
    lady: { inst: 'mutedTrumpet', vol: 0.55, pan: -0.55, rev: 0.35 },
    everyone: { inst: 'choirOoh', vol: 0.6, rev: 0.4 },
    air: { inst: 'downer', vol: 0.45, rev: 0.3 },
    sax: { inst: 'sax', vol: 1.45, stem: 'lead', pan: -0.04, rev: 0.28, echo: 0.1, oct: -1 },
    lamps: { inst: 'vibraphone', vol: 0.75, stem: 'final', pan: 0.3, voicing: 'triad', range: 'C4 D5', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    snore: { inst: 'tuba', vol: 0.75, stem: 'final', pan: -0.4 }, snore2: { inst: 'trombone', vol: 0.55, stem: 'final', pan: 0.45 },
    express: { kit: 'hands', vol: 0.85, stem: 'final' },
  },
  sections: {
    // Please stand clear. Please sit down, if you must.
    I: { bars: 4, play: {
      doors: 'G5:4 E5:4 C5:2 | . | . | .', air: 'r:2 C7?:2 | . | . | .',
      sax: ['.', 'r:2 E5{scoop}:4. D5:8', 'A4{vib}:2. r:4', 'r:2 r:8 G5:8 E5:8 D5:8'],
      wheels: { tomM: '. | x... .... x... .... | x..x .... x..x .... | x..x .... x..x ....', tomL: '. | .x.. .... .x.. .... | .x.. x... .x.. x... | .x.. x... .x.. x...' },
      kit: { swish: '. | . | x... x... x... x... | x... x... x... x...', snare: '. | . | .... x... .... x... | .... x..o .o.. x.xx' },
      bass: 'A1:1 | A1:1 | A1:2 G1:4 A1:4 | E2:2 E2:4 G#1:4', hum: '*Am7:1 | *D9:1 | *Am7:1 | *E7:1', keys: `. | . | ${slump('Am7 | E7')}`,
    } },

    // Mind the, you know. The cat.
    A: { bars: 8, play: {
      sax: hook, bass: steps, keys: slump(home), hum: { notes: two(home), vol: 0.7 }, wheels: points,
      kit: { swish: 'x... x... x... x...', snare: '.... x..o .o.. x..o | .... x..o .o.. x.o.', kick: 'x... ..o. ..x. .... | x... ..o. ..x. ...o', hat: '..x. ..x. ..x. ..x.' }, straps: { tomH: '.... .... ..o. ....', cow: '. | .... .... .... ..o.' },
      lamps: two(home), express: { hat: 'xoxx xoxx xoxx xoxx', tomL: 'x..x x..x x..x x..x' }, snore: 'r:4 A1{shake}:2. | . | r:4 A1{shake}:2. | . | r:4 A1{shake}:2. | . | r:4 A1{shake}:2. | .', snore2: 'r:4 E3{shake}:2. | . | r:4 E3{shake}:2. | . | r:4 E3{shake}:2. | . | r:4 C3{shake}:2. | .',
    } },

    // It starts by the door.
    A2: { bars: 8, like: 'A', play: {
      sax: [...hook.slice(0, 4), hook[4], 'r:8 A4:16 C5:16 E5:8 D5:16 C5:16 r:2', 'E5{scoop}:4 >G5{vib}:2 >F5{fall}:4', 'r:8 G5:16 E5:16 D5:8 B4:8 G#4{vib}:4 r:4'],
      man: ['.', 'r:2 F#3{scoop}:4 >A3{fall}:4', '.', '.', 'r:2 C4{scoop}:4 >E4{fall}:4', '.', '.', '.'],
      lady: ['.', '.', '.', 'r:2 G#4{scoop}:4 >B4{fall}:4', '.', 'r:2 F#4{scoop}:4 >A4{fall}:4', '.', '.'],
      everyone: { notes: ['.', '.', '.', '.', '.', 'r:2 F#3+A3+D4{scoop}:4 A3+D4+F#4{fall}:4', '.', 'r:2 G#3+B3+E4{scoop}:4 B3+E4+G#4{fall}:4'], vol: 1.3 },
      doors: ['r:4 C5:8 E5 G5:4 r:4', '.', 'r:4 E5:8 G5 C6:4 r:4', '.', 'r:4 C5:8 E5 G5:4 r:4', '.', '.', 'r:2. E5!:4'],
      kit: { ride: 'x.x. x.xx x.x. x.xx', snare: '.... x..o .o.. x..o | .... x..o .o.. x.oo', kick: 'x... ..o. ..x. .... | x..x ..o. ..x. ...o', phat: '.... x... .... x...' },
    } },

    // The way home. The doors open in the key of the station.
    B: { bars: 8, play: {
      sax: chorus, keys: slump(far), hum: { notes: two(thin), vol: 0.9 },
      bass: [
        'D2 - - D3 . . A2 . D2 - . C2 . D2 Eb2 .', 'E2 - - E2 . . G2 . C2 - . E2 . G2 E2 .', 'F2 - - F2 . . C2 . F2 - . E2 . C2 A1 .', 'Bb1 - - Bb2 . . F2 . D2 - . Bb1 . A1 Ab1 .',
        'G1 - - G2 . . D2 . G2 - . F2 . D2 C#2 .', 'D2 - - D3 . . A2 . F2 - . D2 . C2 A1 .', 'B1 - - B2 . . F2 . E2 - - E2 . . G#1 B1', 'A1 - - . A2 . G2 . E2 . D2 . C2 . B1 .',
      ],
      doors: ['.', 'r:2 G5:8 E5 C5:4', '.', 'r:2 F5:8 D5 Bb4:4', '.', 'r:2 A5:8 F5 D5:4', '.', CHIME],
      kit: { ride: 'x.x. x.xx x.x. x.xx', snare: '.... x..o .o.. x..o | .... x..o .o.. x.oo', kick: 'x... ..x. ..x. .... | x..x ..o. ..x. ...o', phat: '.... x... .... x...', crash: 'x | . | . | . | x | . | . | .' }, wheels: points, straps: { cow: '. | .... .... .... ..o.', tomH: '.... ..o. .... ..o.' },
      lamps: two(far), express: { hat: 'xoxx xoxx xoxx xoxx', tamb: '.... x... .... x...', tomL: 'x..x x..x x..x x..x' }, snore: 'r:4 D2{shake}:2. | . | r:4 F2{shake}:2. | . | r:4 G1{shake}:2. | . | r:4 B1{shake}:4 E2{shake}:2 | .', snore2: 'r:4 A2{shake}:2. | . | r:4 C3{shake}:2. | . | r:4 D3{shake}:2. | . | . | .',
    } },

    // Only for a moment. Only the eyes.
    N: { bars: 8, play: {
      sax: { notes: ['E5:4 G5:4 A5{vib}:2', 'r:1', 'D5:4 F5:4 G5{vib}:2', 'r:1', 'C5:4 D5:4 F5{vib}:2', 'r:2 C5:4 A4:4', 'B4{vib}:2 >G#4{fall}:2', '.'], vol: [1, 0.9, 0.75, 0.55], cut: [9000, 5000, 1400, 700, 700] },
      hum: '*Am7:1 | *Am7:1 | *G7:1 | *G6:1 | *F:1 | *F:1 | *E7:1 | *E7:1',
      bass: ['A1 - - - - - . A1 . . E2 . . . G1 .', 'A1 - - - - - . A1 . . E2 . . . A1 .', 'G1 - - - - - . G1 . . D2 . . . F#1 .', 'G1 - - - - - . G1 . . D2 . . . G1 .', 'F2 - - - - - . F2 . . C2 . . . E2 .', 'F2 - - - - - . F2 . . C2 . . . F2 .', 'E2 - - - - - . E2 . . B1 . . . E2 .', 'E2 - - - - - . E2 . . . . . . . .'],
      keys: { notes: slump('Am7 | Am7 | G7 | G6 | F6 | F6 | E7 | E7'), cut: [6000, 700], vol: 0.8 }, doors: { notes: 'C6? . . . . . . . . . . . . . . . | A5? . . . . . . . . . . . . . . . | B5? . . . . . . . . . . . . . . . | G5? . . . . . . . . . . . . . . . | A5? . . . . . . . . . . . . . . . | F5? . . . . . . . . . . . . . . . | . | .', pan: [-0.8, 0.8] },
      man: ['.', '.', '.', 'r:2 D3{shake}:2', '.', 'r:2 C3{shake}:2', 'r:2 B2{shake}:2', 'r:2 E3{shake}:4 r:4'],
      wheels: { ...points, hat: '..o. ..o. ..o. ..o.' }, kit: { swish: 'x... x... x... x...', snare: '.... o... .... o...', kick: 'o... .... ..o. ....' }, straps: { tomH: '.... .... ..o. ....' }, air: { notes: '. | C7:1 | . | C7:1 | . | C7:1 | . | r:2. E7:4', pan: [-0.8, 0.8], vol: 0.7 },
      lamps: { notes: two('Am | Am | G | G | F | F | E7 | E7'), cut: [5000, 900, 900, 6000] }, express: { hat: 'xoxx xoxx xoxx xoxx', tomL: 'x..x x..x x..x x..x' }, snore: 'r:4 A1{shake}:2. | . | r:4 G1{shake}:2. | . | r:4 F1{shake}:2. | . | r:4 E2{shake}:2. | .', snore2: 'r:4 E3{shake}:2. | . | r:4 D3{shake}:2. | . | r:4 C3{shake}:2. | . | r:4 B2{shake}:2. | .',
    } },

    // Stand clear of the doors, please. Wrong key. Wrong hat. Excuse me. Thank you.
    W: { bars: 4, play: {
      doors: 'G5!:4t E5!:4t C5!:4t r:2 | . | r:2. G5?:4 | .', air: 'r:2 C7:2 | . | . | .',
      sax: ['r:2 r:8 E5!^:8 E5!^:8 r:8', 'A#4:8 C#5:8 D#5!:4 A#4:8 C#5:8 F#5!{fall}:4', 'r:4 F#4^:8 r:8 F4^:8 r:8 r:4', 'r:8 A4:8 C5:8 E5:8 G#5!{scoop}:4 E5:4'],
      keys: '. | *Dm7^:4 r:4 *Dm7^:4 r:4 | . | *E7!^:8 r:8 *E7^:8 r:8 *E7!:4. r:8', everyone: { notes: '. | . | r:2. E4+A4+C5{fall}:4 | .', vol: 1.2 },
      bass: 'A1:4 r:2. | D2^:4 r:4 D2^:4 r:4 | A1? . A1? . A1? . A1? . | E2 . E2 . G#2 . B2 .', wheels, kit: { snare: '.... .... .... ..xx | .... x... .... X... | .... o... .... o... | x.x. x.x. x.xx XxXX', kick: '. | x... .... x... .... | o... .... o... .... | x... x... x... x...', hat: '. | ..x. ..x. ..x. .... | ..o. ..o. ..o. ..o. | .' }, straps: { cow: '. | . | .... .... X... .... | .' },
      hum: '. | . | *Am7:1 | *E7:1', lamps: '. | . | *Am:1 | *E7:1', express: { hat: '. | xoxx xoxx xoxx xoxx | % | %', tomL: '. | x..x x..x x..x x..x | % | %', clap: '. | . | . | x.x. x.x. x.xx xxxx' },
    } },

    // Now then. With feeling, and with his shoes on.
    B2: { bars: 8, like: 'B', play: {
      sax: { notes: [...chorus.slice(0, 7), 'A4{vib}:2. r:4'], vol: 1.1 },
      man: { notes: ['F3:2 A3:2', 'G3:2 E3:2', 'A3:2 C4:2', 'F3:2 D4:2', 'Bb3:2 D4:2', 'A3:2 F3:2', 'F3:2 G#3:2', 'A3{vib}:2. r:4'], vol: 1.1 }, lady: { notes: ['.', '. . . . . . . . . . . . E4^ . G4^ .', '.', '. . . . . . . . . . . . F4^ . D4^ .', '.', '. . . . . . . . . . . . A4^ . F4^ .', '.', '.'], vol: 1.2 },
      everyone: { notes: two('Dm | C | F | Dm7 | Gm | Dm | Bm7b5 E7 | Am'), vol: 0.9 },
      kit: { ride: 'x.x. x.xx x.x. x.xx', snare: '.... X..o .o.. X..o | .... X..o .o.. X.oo', kick: 'x..x ..x. ..x. .... | x..x ..x. ..x. ..xo', phat: '.... x... .... x...', crash: 'x | . | . | . | x | . | . | .' },
    } },

    // His stop. Somebody holds the door.
    T: { bars: 4, play: {
      sax: ['E5{scoop}:4. D5:8 A4:4 r:4', '.', 'E5{scoop}:4. D5:8 A4{vib}:2', 'r:2 r:8 G4:8 G#4:8 B4:8'], doors: ['.', 'r:2 A5:4t F#5:4t D5:4t', '.', '.'], air: '. | r:2 C7?:2 | . | .',
      keys: slump('Am7 | D9 | Am7 | E7'), hum: { notes: two('Am7 | D9 | Am7 | E7'), vol: 0.8 }, bass: ['A1 - - A2 . . G2 . E2 - . C2 . D2 E2 .', 'D2 - - D3 . . C3 . A2 - . F#2 . G#2 A2 .', 'A1 - - A2 . . G2 . E2 - . C2 . D2 E2 .', 'E2 - - E2 . . B1 . G#1 . B1 . E2 . G#1 .'],
      wheels, kit: { swish: 'x... x... x... x...', snare: '.... x..o .o.. x... | .... x..o .o.. x.oo', kick: 'x... ..o. ..x. ....' }, lamps: two('Am7 | D9 | Am7 | E7'), express: { hat: 'xoxx xoxx xoxx xoxx', tomL: 'x..x x..x x..x x..x' }, snore: 'r:4 A1{shake}:2. | . | r:4 A1{shake}:2. | .', snore2: 'r:4 E3{shake}:2. | . | r:4 E3{shake}:2. | .',
    } },
  },
  intro: 'I',
  form: 'A A2 B N W B2 T',
}), 'subway-b', { title: 'Nine Lives to Five', tempo: 1, down: 3, awake: 'all' });
