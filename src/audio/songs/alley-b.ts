// The Fuse Box Is Only a Box: neon noir funk after the neon. Everything that had a plug has gone; the key has stayed, one can find it in the dark.
//
// What is left in the alley: a double bass on E, its lowest string, a cardboard box, the rain, which was the electric piano's idea all along, and
// somebody on the second floor who hums the saxophone's tune over the washing-up because she thinks that nobody can hear. The windows are open.
// The second time round the neighbours hum along (A2), and when the chorus comes she forgets herself and opens her mouth (B). In the side street
// somebody plays to the candles (C). Then the current comes back: every sign, every synthesiser, at full volume, in the middle of the motif, for
// two bars and one step (Z). Pop. One hears the whole street say "ohh". And the box says: again, from the chorus.
//   last lap: the lights return street by street, and the machines with them: first a tube, then an arpeggio, then the lead synth she was humming.
import { afterDark, motif, rep, song } from '../sequencer.ts';
import { bright, strut } from './alley.ts';

/** She hums: one n for every note, however it is spelt. `la`: what she sings when she thinks that she is alone. */
const hum = (bars: string[], la = ['n']): { notes: string[]; words: string } => ({ notes: bars, words: bars.map((b) => (b.match(/(?<![A-Za-z{])[A-G][#b]?\d/g) ?? []).map((_, i) => la[i % la.length]).join(' ') || '.').join(' | ') });
const la = ['nya', 'na', 'nyao', 'nya', 'na', 'nyan', 'na', 'na'];
/** Fingers on cardboard. */
const box = { kick: 'X... ..x. ..x. .... | x... ..x. .xx. ...o', snare: '.... X..o .o.. X..o', tomM: '..o. .... .... ..o.', tomL: '.o.. .... ...o ....' };
const drizzle = { hat: 'x.xo x.xx x.xo x.xx', tomH: '.... .... ..x. ....', tomM: '.... ...x .... ....' };
const under = 'Em7 | A7 | Cmaj7 | B7 | Em7 | A7 | C F7 | B7';

export default afterDark(song({
  id: 'alley-b', title: '',
  bpm: 94, swing: 0.6, swingOn: 16, key: 'E minor', space: 'plate', reverb: 1.05, echo: { beats: 0.75, feedback: 0.3, tone: 2000 },
  tracks: {
    box: { kit: 'toy', vol: 1 },
    rain: { kit: 'rain', vol: 0.85, pan: 0.2 },
    mains: { kit: 'electro', vol: 1.15 },
    snaps: { kit: 'brush', vol: 0.9, stem: 'music', pan: -0.3 },
    bass: { inst: 'uprightBass', vol: 1.25 },
    street: { inst: 'choirOoh', vol: 0.5, pan: -0.25, range: 'F3 F4', voicing: 'triad', rev: 0.4 },
    candle: { inst: 'nylonGuitar', vol: 0.6, pan: 0.35, voicing: 'rootless', range: 'E3 E4' },
    neon: { inst: 'epiano', vol: 0.7, pan: -0.3, voicing: 'rootless', range: 'C3 D4' },
    slap: { inst: 'slapBass', vol: 0.9 },
    fizz: { inst: 'downer', vol: 0.5 },
    hum: { inst: 'catsune', vol: 1.1, stem: 'lead', pan: -0.05, rev: 0.3 },
    far: { inst: 'mutedTrumpet', vol: 0.8, stem: 'lead', pan: 0.25, rev: 0.55 },
    synth: { inst: 'sawLead', vol: 1.35, stem: 'lead', pan: 0.05 },
    tube: { kit: 'electro', vol: 1.1, stem: 'final', pan: 0.15 },
    sign: { inst: 'synthPluck', vol: 1.5, stem: 'final', pan: 0.35, echo: 0.3, voicing: 'close', range: 'E4 E5', arp: { rate: 16, mode: 'up', octaves: 1 } },
    siren: { inst: 'squareLead', vol: 1.35, stem: 'final', pan: -0.3, echo: 0.2 },
  },
  sections: {
    // Click. Click, click. No.
    I: { bars: 4, play: {
      synth: ['B4 D5 E5!{fall} - - . . . . . . . . . . .', '.', '.', '.'], neon: '*Em9^:4 r:2. | . | . | .', mains: { kick: 'X... | . | . | .', hat: 'xxxx x... .... .... | . | . | .' }, fizz: 'r:8 C7:4. r:2 | . | . | .',
      rain: { hat: '. | x... ..x. x... .xx. | x.x. x.xx x.x. x.xx | x.xo x.xx x.xo x.xx', tomM: '. | .... ...x .... .... | .... ...x .... .... | .... ...x .... ....', tomL: '.... .... .... x... | . | . | .' },
      snaps: { rim: '.... .... x... .... | x... x... .... .... | . | .', snap: '. | . | .... x... .... x... | .... x... .... x...' },
      bass: '. | . | r:2. A1:8 C#2:8 | B1:4 r:4 B1:8 D#2:8 F#2:8 B1:8', box: { kick: '. | . | . | X... ..x. ..x. ....', snare: '. | . | . | .... x... ..o. xoxX' },
    } },

    // Second floor, left.
    A: { bars: 8, play: {
      hum: { ...hum(strut), vol: 1.75 }, box, rain: drizzle, snaps: { snap: '.... x... .... x...' },
      bass: [
        'E1 - - . E2 . D2 . E1 - . G1 . A1 . B1', 'A1 - - . A2 . G2 . A1 - . C#2 . E2 . D2', 'C2 - - . C3 . B2 . C2 - . E2 . G2 . C2', 'B1 - - . B2 . A2 . B1 - . D#2 . F#2 . D#2',
        'E1 - - . E2 . B1 . E1 - . G1 . A1 Bb1 B1', 'A1 - - . A2 . E2 . A1 - . G2 . E2 . C#2', 'C2 - - . G2 . C2 . F1 - . F2 . C2 . A1', 'B1 - - . B2 . A2 . B1 - . F#2 . D#2 . D2',
      ],
      siren: { notes: [motif('E5', 'minor', 'beat'), '.', motif('E5', 'minor', 'beat'), '.'], vel: 88 }, tube: { hat: '.... ..xx .... .xxx | . | .x.. .... ..xx .xxx | .', rim: '. | .... .... .... x...' },
    } },

    // A window opens. Then all of them.
    A2: { bars: 8, like: 'A', play: {
      street: under.split('|').map((b) => { const c = b.trim().split(' '); return c.length > 1 ? `*${c[0]}:2 *${c[1]}:2` : `*${c[0]}:1`; }).join(' | ').replace(/:1$/, ':2 r:2'),
      candle: '. . . . *Em9^ . . *Em9^ . . . . . . . . | . . . . *A13^ . . *A13^ . . . . . . *A13^ . | . . . . *Cmaj9^ . . *Cmaj9^ . . . . . . . . | . . . . *B7^ . . *B7^ . . . . *B7^ . . . | . . . . *Em9^ . . *Em9^ . . . . . . . . | . . . . *A13^ . . *A13^ . . . . . . *A13^ . | . . . . *Cmaj9^ . . . . . . . *F13^ . . . | . . . . *B7^ . . *B7^ . . . . *B7^ . . .',
      box: { ...box, snare: '.... X..o .o.. X..o | .... X..o .o.. X.oo', tomH: '...o .... .... .o..' }, snaps: { snap: '.... x... .... x...', tamb: '..o. ..o. ..o. ..o.' },
      tube: { hat: 'x.xx x.xx x.xx x.xx', rim: '.... x... .... x...' }, sign: '*Em7:1 | *A7:1 | *Cmaj7:1 | *B7:1 | *Em7:1 | *A7:1 | *Cmaj7:2 *F7:2 | *B7:1',
    } },

    // La la nyaaa. (She does not know about the windows.)
    B: { bars: 8, play: {
      hum: { ...hum(bright, la), vol: 1.05 },
      street: '*Gm:2 *Bb:2 | *F:2 *Bb:2 | *Gm:2 *Bb:2 | *F#dim7:2 *Gm:2 | *Cm:2 *Eb:2 | *Bb:2 *Eb:2 | *Cm7:2 *D7:2 | *Em7:4. r:8 r:4 *B7:4',
      candle: ['*Ebmaj7^ . . *Ebmaj7^ . . *Ebmaj7^ . *Bb^ . . *Bb^ . . *Bb^ .', '*F9^ . . *F9^ . . *F9^ . *Bb6^ . . *Bb6^ . . *Bb6^ .', '*Ebmaj7^ . . *Ebmaj7^ . . *Ebmaj7^ . *F7^ . . *F7^ . . *F7^ .', '*F#dim7^ . . *F#dim7^ . . *F#dim7^ . *Gm7^ . . *Gm7^ . . *Gm7^ .', '*Ab6^ . . *Ab6^ . . *Ab6^ . *Eb^ . . *Eb^ . . *Eb^ .', '*Bb7^ . . *Bb7^ . . *Bb7^ . *Eb6^ . . *Eb6^ . . *Eb6^ .', '*Cm7^ . . *Cm7^ . . *Cm7^ . *D7^ . . *D7^ . . *D7^ .', '*Em7^ . . . . . . . . . *B7^ . . . *B7^ .'],
      bass: [
        'Eb2 - - . Eb2 . Bb1 . D2 - - . D2 . Bb1 .', 'C2 - - . F2 . C2 . Bb1 - - . Bb2 . F2 D2', 'Eb2 - - . Eb2 . Bb1 . F2 - - . F2 . C2 F2', 'F#2 - - . C2 . A1 . G1 - - . G2 . D2 G1',
        'Ab1 - - . Ab2 . Eb2 . G1 - - . G2 . Eb2 .', 'F1 - - . F2 . Bb1 . Eb2 - - . Eb2 . Bb1 D2', 'C2 - - . C3 . G2 . D2 - - . D3 . A2 F#2', 'E1 - - . E2 . G2 A2 Bb2 A2 G2 E2 . D2 B1 .',
      ],
      box: { kick: [rep(7, 'X... .x.. x... .x..'), 'X... .... ..x. ....'].join(' | '), snare: [rep(3, '..X. ..Xo ..X. ..Xo'), '..X. ..Xo ..Xo ooXX', rep(3, '..X. ..Xo ..X. ..Xo'), '.... X..o .oxx X.xx'].join(' | '), hat: 'x.x. x.x. x.x. x.x.' }, rain: drizzle, snaps: { snap: '..x. ..x. ..x. ..x.', tamb: 'x.xx x.xx x.xx x.xx' },
      tube: { hat: 'xxxx xxxx xxxx xxxx', kick: 'x... x... x... x...', clap: '.... x... .... x...' }, sign: '*Eb:2 *Bb:2 | *F7:2 *Bb:2 | *Eb:2 *F7:2 | *F#dim7:2 *Gm7:2 | *Ab:2 *Eb:2 | *Bb7:2 *Eb:2 | *Cm7:2 *D7:2 | *Em7:2 *B7:2',
      siren: { notes: ['.', motif('G5', 'minor', 'beat'), '.', '. . . . . . . . D6 F6 G6 - D6 F6 Bb6 -', '.', 'F6 Ab6 Bb6 - F6 Ab6 Bb6 - G6 Bb6 C7 - Bb6 G6 F6 -', '.', '.'], vel: 84 },
    } },

    // A saucer with a candle in it. Somebody has found a trumpet, and it needs no current at all.
    C: { bars: 8, play: {
      far: { notes: ['(A#4)B4:4 D5:4 E5{vib}:2', 'B4:4 D5:4 G5{scoop,vib}:2', 'F#5:4 E5:4 D5{vib}:2', 'B4{vib}:2. r:4', 'B4:4 D5:4 E5{vib}:2', 'B4:4 D5:4 F#5{vib}:2', 'G5:4 F#5:4 E5{vib}:2', 'D#5{vib}:2. r:4'], vol: 1.1 },
      hum: hum(['.', '.', '.', 'r:2 r:8 F#4:8 A4:8 B4:8', 'G4:4. F#4:8 E4:2', 'E4:4. r:8 r:8 G4:8 E4:8 C#4:8', 'B3:4 D4:4 F#4:4. E4:8', 'D#4:8 F#4:8 A4:8 C5:8 B4:4 r:4']),
      candle: '*Cmaj9:1 | *G6:1 | *Am69:1 | *B7sus4:2 *B7:2 | *Em7:1 | *C#m7b5:1 | *Cmaj7#11:1 | *B7:1',
      bass: { notes: 'C2:2. G2:8 C2:8 | B1:2. D2:8 B1:8 | A1:2. E2:8 A1:8 | B1:2 F#2:4 B1:4 | E2:2. B1:8 D2:8 | C#2:2. G2:8 C#2:8 | C2:2. G2:8 F#2:8 | B1:4 B1:8 D#2:8 F#2:8 A2:8 F#2:8 D#2:8', vel: 84 },
      rain: { hat: 'x.xo x.xx x.xo x.xx', tomH: '.... .... ..x. ....', tomM: '.... ...x .... ....', tomL: 'x... .... .... ....' }, snaps: { snap: '.... x... .... x...' },
      box: { kick: 'x... .... ..o. .... | x... .... .... ..o.', snare: [rep(7, '.... o... .... o...'), 'o.o. o.o. oxox xXXX'].join(' | ') },
      tube: { hat: '.... ..xx .... .xxx | .', vol: [0.8, 1] }, sign: { notes: '*Cmaj7:1 | *G:1 | *Am7:1 | *B7:1 | *Em7:1 | *C#m7b5:1 | *Cmaj7:1 | *B7:1', vol: 1.1 },
    } },

    // It's back! It's ba
    Z: { bars: 4, play: {
      synth: { notes: ['B4 D5 E5! - B4 D5 G5! - F#5 E5 D5 - B4 - - -', 'B4 D5 E5! - B4 D5 G5! - F#5! . . . . . . .', '.', '.'], vol: 1 },
      neon: '*Em9!^:8. *Em9:16+4 *Em9^:8. *Em9:16+4 | *Em9!^:8. *Em9:16+4 *A13!^:8 r:4. | . | .', slap: ['E1! . E2! . E1? G1 . A1 Bb1! . B1 . D2! . E2! .', 'E1! . E2! . E1? G1 . A1 A1! . . . . . . .', '.', '.'],
      mains: { kick: 'X... x... X... x... | X... x... X... .... | . | .', clap: '.... X... .... X... | .... X... .... .... | . | .', hat: 'xxxx xxxx xxxx xxxx | xxxx xxxx x... .... | . | .', ohat: '..x. ..x. ..x. ..x. | ..x. ..x. .... .... | . | .' },
      fizz: '. | r:2 r:8 C7:4. | . | .', street: { notes: '. | . | D4+F#4+B4{fall}:2 r:2 | .', vol: 1.8 },
      rain: { hat: '. | . | x.xo x.xx x.xo x.xx | x.xo x.xx x.xo x.xx', tomM: '. | . | .... ...x .... .... | .... ...x .... ....' }, snaps: { snap: '. | . | .... x... .... x... | .... x... .... x...' },
      box: { kick: '. | . | .... .... x... .... | X... ..x. ..x. ....', snare: '. | . | . | .... x..o xoxx xXXX' }, bass: '. | . | r:2 r:8 B1:8 D2:8 E2:8 | D2:4 C2:8 A1:8 Bb1:4 D2:4',
      siren: { notes: [motif('E5', 'minor', 'beat'), 'B5 D6 E6 - B5 D6 G6 - F#6 . . . . . . .', '.', '.'], vel: 90 }, tube: { hat: 'xxxx xxxx xxxx xxxx | xxxx xxxx x... .... | x... .... .... ..xx | .x.x x.xx xxxx xxxx' },
    } },

    // Well then: by hand. The whole street.
    B2: { bars: 8, like: 'B', play: {
      hum: { ...hum(bright, ['nya', 'nya', 'nyao', 'na', 'nya', 'nyan', 'nya', 'na']), vol: 1.1 },
      far: { notes: ['F4 - A4 Bb4! - - - . F4 - Bb4 D5! - - - .', 'C5 - Bb4 A4! - - - . F4 - - - - - . .', 'F4 - A4 Bb4! - - - . F4 - Bb4 D5! - - - .', 'C5 - Bb4 A4! - - C5 - F5!{vib} - - - - Eb5 D5 F5', 'Eb5 - G5 Ab5! - - - . Eb5 - G5 Bb5! - - - .', 'Bb5 - Ab5 F5! - - - . Eb5 - - - - - . .', 'G5 - A5 Bb5!{vib} - - - - A5 - G5 F#5 - D5 A4 -', 'B4!{fall} - - - - . . . . . . . . . . .'], vol: 0.95 },
      rain: { hat: 'xxxo xxxx xxxo xxxx', tomH: '..x. .... ..x. ....', tomM: '.... ...x .... ...x', cow: '.... x... .... x...' },
    } },
  },
  intro: 'I',
  form: 'A A2 B C Z B2',
}), 'alley-b', { title: 'The Fuse Box Is Only a Box', tempo: 1, down: 0, awake: 'all' });
