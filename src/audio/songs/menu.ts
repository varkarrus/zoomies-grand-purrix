// The menus: the title theme after hours. The same tiptoeing tune, slower, over softer chords, played by a hotel-bar trio for one guest who
// is asleep on the piano. Forty-eight bars, every eight of them led by somebody else, so that choosing a cat may take as long as it takes.
//   A A2 A3  the tiptoe tune (title.ts, A): vibraphone alone, then with fingers that wander, then with a muted trumpet at the next table
//   B B2     the Zoomies motif, one step per beat, in F: flute and vibraphone, later trumpet and flute
//   C        the guitarist says a few words
import { motif, song } from '../sequencer.ts';

const hook = motif('F4', 'major', 'bar').split(' | ');

export default song({
  id: 'menu', title: 'Nine Lives, Two Olives',
  bpm: 96, swing: 0.63, key: 'D minor', space: 'club', reverb: 0.9, echo: { beats: 1, feedback: 0.25, tone: 2200 },
  tracks: {
    brushes: { kit: 'brush', vol: 0.95 },
    bass: { inst: 'uprightBass', vol: 0.78, late: 6 },
    comp: { inst: 'piano', vol: 0.58, pan: -0.35, voicing: 'rootless', range: 'C3 C5', late: 10, vel: 66 },
    cloud: { inst: 'epiano', vol: 0.36, pan: 0.25, voicing: 'rootless', range: 'A3 A4', vel: 58, strum: 22 },
    velvet: { inst: 'strings', vol: 0.2, voicing: 'open', range: 'C4 F5', vel: 60 },
    vibes: { inst: 'vibraphone', vol: 0.8, stem: 'lead', pan: 0.1, late: 12, vel: 82 },
    flute: { inst: 'flute', vol: 0.6, stem: 'lead', pan: -0.12, late: 14, vel: 76 },
    guitar: { inst: 'jazzGuitar', vol: 0.95, stem: 'lead', pan: -0.18, late: 14 },
    mute: { inst: 'mutedTrumpet', vol: 0.44, stem: 'lead', pan: -0.3, late: 16, rev: 0.35, vel: 74 },
  },
  sections: {
    A: { bars: 8, play: {
      vibes: [
        'A4:4. r:8 C5:4. r:8', 'F4+D5:4. Db5:8 C5:4 A4:4', 'A4:4. r:8 C5:4. r:8', 'A4+F5:4. E5:8 Eb5:4 D5:4',
        'G4+E5:4. r:8 D5:4. r:8', 'G4+C5:4. B4:8 C5:4 A4:4', 'A4:4. G4:8 F4:4 E4:4', 'D4:2 r:2',
      ],
      bass: 'D2:2 A2:4. A2:8 | G2:2 D2:4. F#2:8 | D2:2 A2:4 C3:4 | Bb2:2 Eb2:4. D2:8 | E2:2 Bb2:4. G2:8 | A2:2 E2:4 C#2:4 | D2:2 A2:4. F2:8 | Bb2:2 A2:2',
      comp: 'r:2 *Dm9^:8 r:4. | r:4. *G9sus4:8+4 r:4 | r:2. *Dm9^:8 r:8 | r:4. *Bbmaj9^:8 r:8 *Ebmaj7:4 r:8 | r:2 *Em7b5^:8 r:4. | r:4. *A7#9:8+4 r:4 | r:2 *Dm69^:8 r:4. | r:4 *Bb13:4. *A7#9:8 r:4',
      cloud: '*Dm9:1 | *G9sus4:1 | *Dm9:1 | *Bbmaj9:2 *Ebmaj7:2 | *Em7b5:1 | *A7#9:1 | *Dm6:1 | *Bb13:2 *A7b13:2',
      brushes: { swish: 'x . x .', snare: '. x . x | . x . x | . x . x | . x . [o.o]', phat: '. x . x', kick: 'o . . .' },
    } },

    // The same walk home, by way of the garden wall.
    A2: { bars: 8, like: 'A', play: {
      vibes: [
        'A4:4 r:8 C5:4 r:4.', 'F4+D5:4. Db5:8 C5:8 A4 G4 A4', 'r:8 A4 C5:4 r:8 C5 D5 E5', 'A4+F5:4. E5:8 Eb5:8 D5 Bb4 D5',
        'G4+E5:4 r:8 D5:8 Bb4:4. r:8', 'G4+C5:4. B4:8 C5:8 E5 G5 F5', '(D#5)E5:4. A4:8 F4:4 E4:4', 'D4:4 r:4 F4:8t A4 C5 E5:4',
      ],
      bass: 'D2:2 F2:4 A2:4 | G2:2 F2:4 A2:4 | D3:4. C3:8 A2:4 F2:4 | Bb2:2 Eb2:4 D2:4 | E2:2 G2:4 Bb2:4 | A2:4. G2:8 E2:4 C#2:4 | D2:2 F2:4 A2:4 | D2:4 F2 G2 C2',
      comp: 'r:4. *Dm9^:8 r:2 | r:2 *G9sus4^:8 r:4. | r:4. *Dm9:8+4 r:4 | r:2. *Ebmaj7^:8 r:8 | r:4. *Em7b5:8+4 r:4 | r:2 *A7#9^:8 r:4. | r:4. *Dm69^:8 r:2 | r:4 *Dm9^:8 r:4. *C13^:8 r:8',
      cloud: '*Dm9:1 | *G9sus4:1 | *Dm9:1 | *Bbmaj9:2 *Ebmaj7:2 | *Em7b5:1 | *A7#9:1 | *Dm6:1 | *Dm7:2 *Gm7:4 *C13:4',
      brushes: { swish: 'x . x .', snare: '. x . x | . x . [x.o] | . x . x | . x [..o] x', phat: '. x . x', kick: 'o . . . | o . o .' },
    } },

    // The motif, and nobody is in a hurry.
    B: { bars: 8, play: {
      flute: [...hook, ...hook.slice(0, 3), 'C5:2 r:2'],
      vibes: { notes: 'A4+C5:4 r:4 r:8 A4:8 C5:4 | F4+A4:4 r:4 r:8 A4 C5 E5 | Bb4+D5:4 r:4 r:8 D5 Bb4 A4 | E4+A4:4. G4:8 E4:4 r:4 | F4+A4:4 r:4 r:8 A4 D5 F5 | E4+C5:4 r:4 r:8 F#4 A4 C5 | F4+B4:4 r:4 r:8 A4 B4 D5 | F4+Bb4:2 C#5:8t E5 G5 Bb5:4', vel: 66, vol: 0.85 },
      velvet: '*Fadd9:1 | *Dm7:1 | *Gm7:1 | *C:1 | *Dm7:1 | *D7:1 | *G9:1 | *C7sus4:2 *A7:2',
      bass: 'F2:2 C3:4. A2:8 | D3:2 A2:4 F2:4 | G2:2 D3:4. A2:8 | C3:2 G2:4 E2:4 | Bb2:2 F2:4. A2:8 | F#2:2 A2:4 D3:4 | G2:2 D2:4. B2:8 | C3:2 A2:4 C#3:4',
      comp: 'r:2. *F69^:8 r:8 | r:4. *Dm9:8+4 r:4 | r:2. *Gm9^:8 r:8 | r:4. *C13:8+4 r:4 | r:2. *Bbmaj9^:8 r:8 | r:4. *D9:8+4 r:4 | r:2. *G13^:8 r:8 | r:4 *C9sus4^:8 r:8 *A7b13:2',
      brushes: { swish: 'x . x .', snare: '. o . x | . x . [x.o]', phat: '. x . x', bell: 'o . . . | . | o . . . | .', kick: 'o . . .' },
    } },

    // Somebody at the next table has an opinion, and keeps it short.
    A3: { bars: 8, like: 'A', play: {
      mute: ['r:2 r:8 F5{scoop}:8 D5:4', 'r:1', 'r:2 r:8 E5 F5 A5', '>D5{fall}:4 r:2.', 'r:4. G5:8 Bb5:4 G5:4', 'r:1', 'r:2 r:8 C5 B4 A4', 'r:8 F4 Ab4 C5 >C#5{vib}:4. r:8'],
      bass: 'D2 F2 A2 C3 | G2 D3 C3 A2 | D2 E2 F2 A2 | Bb2 F2 Eb2 D2 | E2 G2 Bb2 D3 | C#3 E3 A2 G2 | F2 A2 D3 C3 | Bb2 F2 A2 C#3',
      comp: '. *Dm9^ . . | . . *G9sus4^ . | r:4. *Dm9^:8 r:2 | . . *Ebmaj7^ . | . *Em7b5^ . . | r:4. *A7#9:8+4 r:4 | . . *Dm69^ . | . *Bb13^ . *A7#9^',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '........ | ....o..o | ........ | ..o.o...', kick: 'o . o .' },
    } },

    // The guitarist looks up from his soup.
    C: { bars: 8, play: {
      guitar: [
        'r:8 D4 F4 A4 Bb4:4. A4:8', 'G4:4. E4:8 r:8 F4 G4 A4', 'C5:4. A4:8 G4:4 E4:4', 'D4:8 F4 A4 C5 D5:4 r:4',
        'r:8 E5 D5 Bb4 G4:4. E4:8', 'C#4:8 E4 G4 Bb4 A4:4. G4:8', 'F4:4. E4:8 >D4:4 A4:4', 'Bb4:8 A4 F4 D4 >E4:4 r:4',
      ],
      vibes: { notes: '. | r:2. E5+Bb5:4 | . | r:2. A5:8 F5 | . | r:2. C#5+G5:4 | . | r:2 r:8 A4 C5 E5', vel: 56, vol: 0.8 },
      cloud: '*Gm7:1 | *C9:1 | *Fmaj7:1 | *Bbmaj7:1 | *Em7b5:1 | *A7b9:1 | *Dm7:1 | *Gm7:2 *C9:2',
      bass: 'G2 Bb2 D3 F3 | E3 C3 G2 Bb2 | A2 F2 A2 C3 | Bb2 D3 C3 A2 | G2 Bb2 E2 D2 | C#2 E2 A2 G2 | F2 E2 D2 F2 | G2 D2 C2 E2',
      comp: 'r:2. *Gm9^:8 r:8 | r:4. *C13^:8 r:2 | r:2. *Fmaj9^:8 r:8 | r:2 r:8 *Bbmaj9^:8 r:4 | r:2. *Em7b5^:8 r:8 | r:2 r:8 *A7b9^:8 r:4 | r:2. *Dm9^:8 r:8 | r:4 *Gm9^:4 r:8 *C13^:8 r:4',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '........ | ....o..o | ......o. | ..o.o...', kick: 'o . o .' },
    } },

    // Last orders. The bar stays open.
    B2: { bars: 8, like: 'B', play: {
      mute: { notes: [...hook, ...hook.slice(0, 3), 'C5:2 C#5{vib}:2'], vol: 1.1 },
      flute: { notes: 'A5:2 F5:2 | A5:2 C6:2 | D6:2 Bb5:2 | A5:2 G5:2 | F5:2 A5:2 | F#5:2 C6:2 | B5:2 A5:2 | Bb5:2 G5:2', vel: 62, vol: 0.8 },
      vibes: { notes: 'r:2 r:8 F4 A4 C5 | r:2 r:8 F5 E5 C5 | r:2 r:8 F4 Bb4 D5 | r:4 E5:8t D5 Bb4 A4:4 r:4 | r:2 r:8 F4 A4 D5 | r:2 r:8 E5 C5 A4 | r:2 r:8 F4 A4 B4 | r:2 E4+C#5:2', vel: 64, vol: 0.85 },
      bass: 'F2:2 C3:4. A2:8 | D3:4 C3 A2 F2 | G2:2 D3:4. A2:8 | C3:4 Bb2 G2 E2 | Bb2:2 F2:4. A2:8 | F#2:4 A2 C3 D3 | G2:2 D2:4. B2:8 | C3:4 G2 A2 C#2',
      comp: 'r:2. *F69^:8 r:8 | r:4. *Dm9:8+4 r:4 | r:2. *Gm9^:8 r:8 | r:4. *C13:8+4 r:4 | r:2. *Bbmaj9^:8 r:8 | r:4. *D9:8+4 r:4 | r:2. *G13^:8 r:8 | r:4 *C9sus4^:8 r:8 *A7b9:2',
      brushes: { ride: 'x.xx x.xx', phat: '. x . x', snare: '....o... | ....o..o | ....o... | ..o.o.oo', kick: 'o . o .' },
    } },
  },
  form: 'A A2 B A3 C B2',
});
