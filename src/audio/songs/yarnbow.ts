// Yarnbow Road, the end of everything.
//
// The Zoomies motif ends on a question: 5 6 1' | 5 6 3' | 2' 1' 6 | 5. Here, at the end of the last cup, somebody finally answers it:
// 5 6 1' | 5 6 5' | 4' 3' 2' | 1'. The rest of the song is about earning that answer once more, bigger.
//   A A2  the question and the answer in C major, over basses that only ever climb
//   B     the yarn comes apart: seven strands, seven instruments met along the way, one bar of the minor motif each
//   C     knitted back together, a semitone higher in every bar, until the road ends
//   D     a jump into the dark. A music box remembers the title theme, in the title's own D minor; a violin tries it in major
//   E F   and there is the road again: D major, everybody, and above the tune the strings sing the same tune at half speed
import { deg, motif, rep, shift, song } from '../sequencer.ts';

export const ask = 'G4_:4 A4_:8 >C5:2+8 | G4_:4 A4_:8 >E5:2+8 | D5_:4 C5_:8 A4:2+8 | G4:2. r:4';
export const answer = 'G4_:4 A4_:8 >C5:2+8 | G4_:4 A4_:8 >G5{vib}:2+8 | F5_:4 E5_:8 D5_:4. B4_:8 C5:8 | -:2. r:4';
export const farewell = 'G4_:4 A4_:8 >C5:2+8 | C5_:4 D5_:8 >G5:2+8 | A5{vib}:4 G5_:8 E5:8+4 D5_:4 | C5:2 r:2';

export const push = (...chords: string[]): string => chords.map((c) => { const [a, b] = c.split(' '); return b ? `*${a}:4. =:8 *${b}:4. =:8` : `*${a}:4. =:4. =:4`; }).join(' | ');
/** Falling stars: sixteenths in threes, which run across the beat. The third and the ninth of the chord decide its colour. */
export const fall = (root: string, t = '3', n = '2'): string => deg(root, `5'! ${t}' ${n}' ${t}'! ${n}' 5 ${n}'! 5 ${t} 5'! ${t}' ${n}' 5! ${t} ${n} 5`);
export const fall2 = (a: string, at: string, b: string, bt: string): string => `${deg(a, `5'! ${at}' 2' 5! ${at}' 2' 5! ${at}`)} ${deg(b, `5'! ${bt}' 2' 5! ${bt}' 2' 5! ${bt}`)}`;
export const pulse = (...roots: string[]): string => roots.map((r) => `${r} ${r} ${shift(r, 12)} ${r} ${r} ${shift(r, 12)} ${r} ${shift(r, 12)}`).join(' | ');

export default song({
  id: 'yarnbow', title: 'All Nine Lives at Once',
  bpm: 160, key: 'C major', space: 'dream', reverb: 0.55, echo: { beats: 0.75, feedback: 0.42, tone: 3600 },
  tracks: {
    // rhythm section
    kit: { kit: 'rock', vol: 0.79 },
    party: { kit: 'electro', vol: 0.5 },
    drum: { kit: 'orchestra', vol: 0.8 },
    bass: { inst: 'fingerBass', vol: 0.85 },
    deep: { inst: 'subBass', vol: 0.6 },
    // the sky
    stars: { inst: 'fmPluck', vol: 0.32, pan: 0.38, echo: 0.35, vel: 72 },
    keys: { inst: 'piano', vol: 0.42, pan: -0.3, range: 'E3 E5', vel: 84 },
    bed: { inst: 'strings', vol: 0.42, pan: 0.2 },
    choir: { inst: 'choir', vol: 0.42, voicing: 'open', range: 'F3 F5' },
    ooh: { inst: 'choirOoh', vol: 0.45, voicing: 'open', range: 'F3 F5' },
    harp: { inst: 'harp', vol: 0.55, pan: -0.25 },
    felt: { inst: 'feltPiano', vol: 0.5, voicing: 'open', range: 'D3 D5' },
    chimes: { inst: 'tubularBells', vol: 0.4, pan: 0.3 },
    air: { inst: 'riser', vol: 0.4 }, gone: { inst: 'downer', vol: 0.5 }, floor: { inst: 'boom', vol: 0.7 },
    // the tune
    lead: { inst: 'sawLead', vol: 1.39, stem: 'lead', echo: 0.2 },
    wall: { inst: 'superSaw', vol: 0.52, stem: 'lead' }, // stands behind the lead when it matters
    glow: { inst: 'violin', vol: 0.6, stem: 'lead', pan: 0.12 },
    hero: { inst: 'trumpet', vol: 0.69, stem: 'lead', pan: -0.2 },
    sky: { inst: 'strings', vol: 0.9, stem: 'lead', pan: 0.1 },
    box: { inst: 'musicBox', vol: 0.95, stem: 'lead', rev: 0.4, echo: 0.2 },
    // seven strands
    s1: { inst: 'mutedTrumpet', vol: 1.09, stem: 'lead', pan: -0.5 },
    s2: { inst: 'accordion', vol: 0.92, stem: 'lead', pan: 0.5 },
    s3: { inst: 'koto', vol: 1.09, stem: 'lead', pan: -0.35 },
    s4: { inst: 'ney', vol: 1.09, stem: 'lead', pan: 0.35 },
    s5: { inst: 'celesta', vol: 1.04, stem: 'lead', pan: -0.2 },
    s6: { inst: 'chipPulse', vol: 0.8, stem: 'lead', pan: 0.2, echo: 0.2 },
    // last lap: the constellations join in
    cats: { inst: 'meowChoir', vol: 0.42, stem: 'final' },
    rush: { inst: 'glockenspiel', vol: 0.38, stem: 'final', pan: -0.4 },
    hooves: { kit: 'breaks', vol: 0.5, stem: 'final' },
  },
  sections: {
    // Three, two, one: the first two steps of the tune, one stair higher every bar, until they arrive in C.
    I: { bars: 4, play: {
      hero: 'C5:8 D5:8 F5:2. | D5:8 E5:8 G5:2. | E5:8 G5:8 A5:2. | F5:8 G5:8 Bb5:4. r:8 r:4',
      sky: { notes: 'C6:8 D6:8 F6:2. | D6:8 E6:8 G6:2. | E6:8 G6:8 A6:2. | F6:8 G6:8 Bb6:4. r:8 r:4', vol: 0.5 },
      choir: { notes: '*F:1 | *G:1 | *Am7:1 | *Bb:2 *G9sus4:2', vol: [0.7, 1.2] },
      keys: push('Fadd9', 'G6', 'Am7', 'Bbadd9 G9sus4'),
      stars: [fall('F4'), fall('G4'), fall('A4', 'b3', '4'), fall2('Bb4', '3', 'G4', '4')],
      bass: `${pulse('F2', 'G2', 'A2')} | Bb2 Bb2 F3 Bb2 G2 G2 A2 B2`,
      air: '. | . | . | C7:1',
      kit: { kick: 'x...x...x...x...', tomL: 'x..x............', tomM: '......x..x......', tomH: '............x.x.', snare: '. | . | . | ....X..xx.xxXxxx', crash: 'X | x | x | X' },
    } },

    // The question. The answer.
    A: { bars: 8, play: {
      lead: [ask, answer],
      keys: push('Cadd9', 'Cadd9', 'Fmaj9', 'Gsus4 G', 'Am7', 'G6', 'Dm7 G7sus4', 'C C7'),
      stars: [fall('C5'), fall('C5'), fall('F4'), fall2('G4', '4', 'G4', '3'), fall('A4', 'b3', '4'), fall('G4'), fall2('D5', 'b3', 'G4', '4'), fall2('C5', '3', 'C5', 'b7')],
      bed: '. | . | . | r:2 D5:8 E5:8 F5:8 G5:8 | A5:2. G5:4 | B5:2 D6:2 | A5:2 C6:4 B5:4 | G5:2 Bb5:2',
      bass: 'C2 . C2 G2 . C3 G2 D2 | E2 . E2 G2 . C3 G2 E2 | F2 . F2 C3 . F3 C3 F#2 | G2 . G2 D3 . G3 D3 G#2 | A2 . A2 E3 . A2 G2 A2 | B2 . B2 D3 . G3 D3 B2 | D3 . D3 A2 G2 . G2 B2 | C3 . C3 G2 E2 . E2 E2',
      kit: {
        kick: 'x.....x...x.....', hat: '7.4.6.4.7.4.6.4.', crash: 'X | . | . | . | x | . | . | .',
        snare: '....X..o....X... | ....X..o....X..o | ....X..o....X... | ....X..o....X.xx | ....X..o....X... | ....X..o....X..o | ....X..o....X... | ....X..ox.xxX.xx',
      },
      cats: '. | . | . | r:2 G4:4 B4:4 | E4+A4+C5:1 | D4+G4+B4:1 | F4+A4+D5:2 F4+G4+C5:2 | E4+G4+C5:2 E4+Bb4+C5:2',
      rush: [motif('C6', 'major', 'beat'), 'G6 . A6 . C7 . . . A6 . G6 . E6 . . .', motif('C6', 'major', 'beat'), '.'],
      hooves: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // The same question over a different sky, and an answer that goes one step too high and has to laugh about it.
    A2: { bars: 8, play: {
      lead: [ask, farewell], glow: { notes: [ask, farewell], oct: 1 },
      hero: 'r:2 r:8 C4:8 F4 A4 | B4:4 r:4 r:8 D4:8 G4 B4 | C5:4 r:4 r:8 E4:8 D4 C4 | Bb3:4. C4:8 D4:4 E4:4 | F4:4 r:4 r:8 C4:8 F4 A4 | Bb4:4 r:4 r:8 D4:8 F4 Bb4 | C5:2 A4:2 | G4:2 G#4:2',
      keys: push('Fadd9', 'G6', 'Am7', 'Gm7 C9', 'Fadd9', 'Bb69', 'C G9sus4', 'C E7'),
      choir: '*Fadd9:1 | *G6:1 | *Am7:1 | *Gm7:2 *C7:2 | *Fadd9:1 | *Bbadd9:1 | *C:2 *G7sus4:2 | *C:2 *E7:2',
      stars: [fall('F4'), fall('G4'), fall('A4', 'b3', '4'), fall2('G4', 'b3', 'C5', '3'), fall('F4'), fall('Bb4'), fall2('C5', '3', 'G4', '4'), fall2('C5', '3', 'E4', '3')],
      bass: 'F2 F2 F3 F2 C3 F2 A2 F#2 | G2 G2 G3 G2 D3 G2 B2 G#2 | A2 A2 E3 A2 C3 A2 G2 F#2 | G2 G2 Bb2 G2 C2 C2 D2 E2 | F2 F2 F3 F2 C3 F2 A2 F2 | Bb2 Bb2 F3 Bb2 D3 Bb2 F2 F#2 | G2 G2 G3 G2 G2 G2 A2 B2 | C3 C3 G2 C3 G#2 G#2 E2 G#2',
      kit: {
        kick: 'x..x..x...x.....', ride: 'x.x.x.x.x.x.x.x.', bell: 'o...o...o...o...', tamb: '..o...x...o...x.', crash: 'X | . | . | . | x | . | . | .',
        snare: '....X..o....X..o | ....X..o....X... | ....X..o....X..o | ....X..o....X.xx | ....X..o....X..o | ....X..o....X... | ....X..o....X..o | ....X..x..xxx.XX',
      },
      cats: '*F:1 | . | . | .',
      rush: [motif('C6', 'major', 'beat'), 'G6 . A6 . C7 . . . A6 . G6 . E6 . . .', motif('C6', 'major', 'beat'), '.'],
      hooves: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // Seven strands.
    B: { bars: 8, play: {
      s1: 'E5:8 G5:8 A5:4 E5:8 G5:8 C6:4 | . | . | . | . | . | . | B5:8 A5:8 G#5:4 E5:4 r:4',
      s2: '. | B5:8 A5:8 G5:4 E5:2 | . | . | . | . | . | B4:8 A4:8 G#4:4 E4:4 r:4',
      s3: '. | . | C5:8 D5:8 F5:4 C5:8 D5:8 A5:4 | . | . | . | . | r:4 B4:8 D5:8 E5:4 r:4',
      s4: '. | . | . | G5:8 F5:8 D5:4 C5:2 | . | . | . | .',
      s5: '. | . | . | . | A5:8 C6:8 D6:4 A5:8 C6:8 F6:4 | . | . | r:4 B5:8 D6:8 E6:4 r:4',
      s6: '. | . | . | . | . | E6:8 D6:8 C6:4 A5:2 | . | r:4 B5:8 D6:8 E6:4 r:4',
      glow: { notes: '. | . | . | . | . | . | B5:8 D6:8 E6:4 B5:8 D6:8 G6:4 | F6:8 E6:8 D6:4 B5:4 r:4', vol: 2.2 },
      ooh: '*Am9:1 | *G6:1 | *Fmaj7:1 | *C:1 | *Dm9:1 | *G9sus4:1 | *Em7:1 | *E7sus4:2 *E7:2',
      harp: 'A3 E4 A4 B4 C5 B4 A4 E4 | G3 D4 G4 A4 B4 A4 G4 D4 | F3 C4 E4 G4 A4 G4 E4 C4 | E3 C4 D4 G4 C5 G4 D4 C4 | D3 A3 C4 E4 F4 E4 C4 A3 | G3 D4 F4 A4 C5 A4 F4 D4 | E3 B3 D4 G4 B4 G4 D4 B3 | G#3 B3 D4 E4 G#4 B4 E5 .',
      bass: 'A2:4. A2:8 r:4 E2:4 | G2:4. G2:8 r:4 D3:4 | F2:4. F2:8 r:4 C3:4 | E2:4. E2:8 r:4 G2:4 | D2:4. D2:8 r:4 A2:4 | G2:4. G2:8 r:4 D2:4 | E2:4. E2:8 B2:4 D3:4 | E2:4. B2:8 G#2:4 E2:4',
      kit: { kick: 'x.........x.....', snare: '........X....... | ........X.....o. | ........X....... | ........X..o.oo. | ........X....... | ........X.....o. | ........X....... | ....x...X.xxXxXX', ride: 'x...x...x...x...', hat: '..o...o...o...o.', crash: 'X | . | . | . | . | . | . | .' },
      hooves: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // Knit one, purl two: left hand, right hand, and the road goes up.
    C: { bars: 8, play: {
      lead: 'C5:8 D5:8 F5:2. | D5:8 E5:8 F#5:2. | D5:8 E5:8 G5:2. | E5:8 F#5:8 G#5:2. | E5:8 G5:8 A5:2. | F5:8 G5:8 Bb5:2. | G5:8 A5:8 C6:2. | A5:8 B5:8 C#6:4. r:8 r:4',
      hero: 'r:2 F4:8 G4:8 A4:4 | r:2 F#4:8 A4:8 C5:4 | r:2 G4:8 A4:8 B4:4 | r:2 G#4:8 B4:8 D5:4 | r:2 A4:8 C5:8 E5:4 | r:2 Bb4:8 D5:8 F5:4 | r:2 C5:8 E5:8 G5:4 | E5:8 G5:8 A5:4. r:8 r:4',
      bed: { notes: 'F4+A4+C5:1 | F#4+A4+C5:1 | G4+B4+D5:1 | G#4+B4+D5:1 | A4+C5+E5:1 | Bb4+D5+F5:1 | C5+E5+G5:1 | C#5+E5+A5:2 r:2', vol: [0.7, 1.4] },
      choir: { notes: '. | . | . | . | *Am:1 | *Bb:1 | *C:1 | *A7:2 r:2', vol: [0.6, 1.3] },
      keys: push('F', 'D7', 'G', 'E7', 'Am', 'Bbadd9', 'C') + ' | *A7:4. =:8 r:2',
      stars: [fall('F4'), fall('D5'), fall('G4'), fall('E5'), fall('A4', 'b3', '4'), fall('Bb4'), fall('C5'), `${deg('A4', "5'! 3' 2' 5! 3' 2' 5 3")} . . . . . . . .`],
      bass: `${pulse('F2', 'F#2', 'G2', 'G#2')} | A2 A2 E3 A2 A2 E3 A2 E3 | Bb2 Bb2 F3 Bb2 Bb2 F3 Bb2 F3 | C3 C3 G3 C3 C3 G3 C3 G3 | C#3 C#3 C#3 C#3 . . . .`,
      air: '. | . | . | . | . | . | A7:1 | -:2 r:2',
      kit: {
        kick: rep(7, 'x...x...x...x...') + ' | x...x...........', hat: '..x...x...x...x. | ..x...x...x...x. | ..x...x...x...x. | ..x...x...x...x. | x.x.x.x.x.x.x.x. | x.x.x.x.x.x.x.x. | . | .',
        snare: '. | . | ....x.......x... | ....x.......x.xx | x...x...x...x... | x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx | xxxxxxxxX.......', crash: 'x | . | . | . | x | . | . | ........X.......',
      },
      cats: '. | . | . | . | E4+A4+C5:1 | F4+Bb4+D5:1 | G4+C5+E5:1 | A4+C#5+E5:2 r:2',
      hooves: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },

    // No railings. Obviously.
    D: { bars: 12, play: {
      box: 'A5:2 C6:2 | D6:2. C#6:4 | C6:2 A5:2 | A5:2 C6:2 | F6:2. E6:4 | Eb6:2 D6:2 | E6:2 D6:2 | C#6:1 | r:1 | r:1 | r:1 | r:1',
      ooh: { notes: '*Dm9:1 | -:1 | *Bbmaj7:1 | *Gm9:1 | *Bbmaj7:1 | *Ebmaj7:1 | *Em7b5:1 | *A7sus4:2 *A7:2 | *Gmaj9:1 | *F#m7:1 | *Em9:1 | *A7sus4:1', vol: [0.5, 0.8, 1.2] },
      harp: 'D3 A3 D4 E4 F4 A4 F4 E4 | F3 A3 D4 E4 F4 A4 F4 E4 | Bb2 F3 A3 D4 F4 A4 F4 D4 | G2 D3 F3 Bb3 D4 F4 D4 Bb3 | Bb2 F3 A3 D4 F4 A4 F4 D4 | Eb3 Bb3 D4 G4 Bb4 G4 D4 Bb3 | E3 Bb3 D4 G4 Bb4 G4 D4 Bb3 | A2 E3 A3 D4 E4 C#4 A3 E3 | G2 D3 A3 B3 D4 F#4 D4 B3 | F#2 C#3 A3 C#4 E4 A4 E4 C#4 | E2 B2 G3 B3 D4 F#4 D4 B3 | A2 E3 G3 D4 E4 G4 E4 D4',
      deep: 'D2:1 | F2:1 | Bb1:1 | G1:1 | Bb1:1 | Eb2:1 | E2:1 | A1:1 | G1:1 | F#1:1 | E1:1 | A1:1',
      glow: { notes: '. | . | . | . | . | . | . | . | A4_:4 B4_:8 D5:2+8 | A4_:4 B4_:8 >F#5{vib}:2+8 | E5_:4 D5_:8 B4:2+8 | A4:1', vol: 2.2 },
      felt: '. | . | . | . | . | . | . | . | *Gmaj7:1 | *F#m7:1 | *Em9:1 | *A7sus4:1',
      gone: { notes: 'C7:1 | -:1 | . | . | . | . | . | . | . | . | . | .' }, floor: 'D1:1 | -:1 | . | . | . | . | . | . | . | . | . | .',
      drum: { tri: 'x... | . | ..o. | . | x... | . | ..o. | . | x... | . | ..x. | .', kick: '. | . | . | . | . | . | . | . | x... | x... | x... | x.x.' },
      hooves: { kick: 'x.x.......xx....', snare: '....o..o.o..o..o', hat: 'x.x.x.x.x.x.x.x.', vol: [0.3, 1] },
    } },

    // The stairs from the beginning, one tone higher, because this time they lead somewhere else.
    E: { bars: 4, play: {
      lead: 'D5:8 F5:8 G5:2. | E5:8 G5:8 A5:2. | F5:8 G5:8 Bb5:4 F5:8 G5:8 Bb5:4 | G5:8 A5:8 C6:4. r:8 r:4',
      hero: 'Bb4:8 D5:8 D5:2. | C5:8 E5:8 E5:2. | D5:8 F5:8 F5:4 D5:8 F5:8 F5:4 | E5:8 F5:8 G5:4. r:8 r:4',
      bed: { notes: 'G4+Bb4+D5+F5:1 | A4+C5+E5+G5:1 | Bb4+D5+F5+C6:1 | C5+E5+G5+D6:2+8 r:4.', vol: [0.6, 1.5] },
      choir: { notes: '*Gm7:1 | *Am7:1 | *Bbadd9:1 | *Cadd9:2 r:2', vol: [0.7, 1.4] },
      keys: push('Gm7', 'Am7', 'Bbadd9') + ' | *Cadd9:4. =:4 r:4.',
      stars: [fall('G4', 'b3', '4'), fall('A4', 'b3', '4'), fall('Bb4'), `${deg('C5', "5'! 3' 2' 5! 3' 2' 5 3")} . . . . . . . .`],
      bass: `${pulse('G2')} | A2 A2 E3 A2 A2 E3 A2 E3 | Bb2 Bb2 F3 Bb2 Bb2 F3 Bb2 F3 | C3 C3 G3 C3 C3 . . .`,
      air: '. | . | D7:1 | -:2. r:4',
      kit: { kick: 'x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x.x.x.......', snare: 'x...x...x...x... | x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx | xxxxxxxxX.......', crash: 'x | . | . | ........X.......', vol: [0.55, 1.1] },
      cats: { notes: 'D4+G4+Bb4:1 | E4+A4+C5:1 | F4+Bb4+D5:1 | G4+C5+E5:2 r:2', vol: [0.7, 1.2] },
      hooves: { kick: 'x.x.......xx....', snare: 'xxxxxxxxxxxxxxxx', hat: 'x.x.x.x.x.x.x.x.', vol: [0.5, 1] },
    } },

    // Home. The strings begin the tune at half speed; by the time they reach the answer, so has everybody else.
    F: { bars: 8, play: {
      lead: shift([ask, answer], 2), wall: shift([ask, answer], 2),
      hero: 'F#4_:4 G4_:8 A4:2+8 | F#4_:4 G4_:8 D5:2+8 | B4_:4 B4_:8 G4:2+8 | E4:2. r:4 | F#4_:4 F#4_:8 B4:2+8 | E4_:4 E4_:8 C#5:2+8 | B4_:4 A4_:8 G4:2+8 | F#4:2. r:4',
      sky: 'A5_:2 B5_:2 | D6:1 | A5_:2 B5_:2 | F#6:1 | E6_:2 D6_:2 | B5:1 | A5:1 | A5:1',
      keys: push('Dadd9', 'Dadd9', 'G69', 'Asus4 A', 'Bm7', 'A', 'Em7 A7sus4', 'D D7'),
      choir: '*D:1 | *D:1 | *G6:1 | *Asus4:2 *A:2 | *Bm7:1 | *Aadd9:1 | *Em7:2 *A7sus4:2 | *D:2 *D7:2',
      stars: [fall('D5'), fall('D5'), fall('G4'), fall2('A4', '4', 'A4', '3'), fall('B4', 'b3', '4'), fall('A4'), fall2('E5', 'b3', 'A4', '4'), fall2('D5', '3', 'D5', 'b7')],
      chimes: 'D5:1 | . | . | . | B4:1 | . | . | .',
      bass: `D2 D2 D3 D2 D2 D3 A2 D3 | F#2 F#2 D3 F#2 A2 F#2 D3 F#2 | G2 G2 G3 G2 D3 G2 B2 G#2 | A2 A2 E3 A2 C#3 A2 E3 A#2 | B2 B2 F#3 B2 D3 B2 A2 B2 | C#3 C#3 E3 C#3 A2 C#3 E3 C#3 | E3 E3 B2 E3 A2 A2 B2 C#3 | D3 D3 A2 D3 F#2 F#2 A2 F#2`,
      kit: {
        kick: 'x...x...x...x...', ohat: '..x...x...x...x.', crash: 'X | . | . | . | x | . | . | .',
        snare: '....X.......X..o | ....X.......X... | ....X.......X..o | ....X.......X.xx | ....X.......X..o | ....X.......X... | ....X.......X..o | ....X..x..x.X.xx',
      },
      party: { clap: '....x.......x...', tamb: 'o.x.o.x.o.x.o.x.', kick: 'o...o...o...o...' }, drum: { kick: 'X | . | . | . | x | . | . | .' },
      cats: 'A4:2 B4:2 | D5:1 | A4:2 B4:2 | F#5:1 | E5:2 D5:2 | B4:1 | A4:1 | A4:1',
      rush: [motif('D6', 'major', 'beat'), 'A6 . B6 . D7 . . . B6 . A6 . F#6 . . .', motif('D6', 'major', 'beat'), '.'],
      hooves: { kick: 'x.x.......xx....', snare: '....x..o.o..x..o', hat: 'x.x.x.x.x.x.x.x.' },
    } },
    // Once more, with the violin on the roof.
    F2: { bars: 8, like: 'F', play: {
      lead: shift([ask, farewell], 2), wall: shift([ask, farewell], 2), glow: { notes: shift([ask, farewell], 2), oct: 1, vol: 1.25 },
      hero: 'D4_:4 D4_:8 B4:2+8 | D4_:4 E4_:8 A4:2+8 | B4_:4 A4_:8 F#4:2+8 | E4:4. F#4:8 D4:4 r:4 | D4_:4 D4_:8 B4:2+8 | G4_:4 G4_:8 C5:2+8 | F#5_:4 D5_:8 B4:8+4 A4_:4 | F#4:2 r:2',
      sky: 'A5_:2 B5_:2 | D6:1 | A5_:2 B5_:2 | A6{vib}:1 | G6_:2 F#6_:2 | E6:1 | D6:1 | -:2 r:2',
      keys: push('Gadd9', 'A7sus4', 'Bm7', 'Am7 D9', 'G69', 'C69', 'D A9sus4', 'D'),
      choir: '*Gadd9:1 | *A7sus4:1 | *Bm7:1 | *Am7:2 *D7:2 | *G6:1 | *Cadd9:1 | *D:2 *A7sus4:2 | *D:1',
      stars: [fall('G4'), fall('A4', '4'), fall('B4', 'b3', '4'), fall2('A4', 'b3', 'D5', '3'), fall('G4'), fall('C5'), fall2('D5', '3', 'A4', '4'), fall('D5')],
      chimes: 'D5:1 | . | . | . | D5:1 | . | . | .',
      kit: {
        kick: 'x...x...x...x... | x...x...x...x..x | x...x...x...x... | x...x...x.x.x...', ride: 'x.o.x.o.x.o.x.o.', bell: '..x...x...x...x.', crash: 'X | . | x | . | X | . | x | .',
        snare: '....X..o....X..o | ....X..o....X.oo | ....X..o....X..o | ....X..x..x.XxXx | ....X..o....X..o | ....X..o....X.oo | ....X..x....X..x | X.xxX.xxX.xxXXXX', tomL: '. | . | . | . | . | . | . | x...x...x.......',
      },
      bass: 'G2 G2 G3 G2 D3 G2 B2 G#2 | A2 A2 E3 A2 D3 A2 E3 A#2 | B2 B2 F#3 B2 D3 B2 A2 G#2 | A2 A2 E3 A2 D2 D2 E2 F#2 | G2 G2 G3 G2 D3 G2 B2 G2 | C3 C3 G3 C3 E3 C3 G2 G#2 | A2 A2 A2 A2 A2 A2 B2 C#3 | D3 D3 A2 D3 F#2 F#2 A2 C#3',
      cats: 'A4:2 B4:2 | D5:1 | A4:2 B4:2 | A5:1 | G5:2 F#5:2 | E5:1 | D5:1 | -:2 r:2',
    } },

    // A lap of honour that turns, without anybody noticing, into the start of the next one.
    T: { bars: 4, like: 'F', play: {
      lead: 'D5:1 | -:2. r:4 | . | .', wall: 'D5:1 | -:2. r:4 | . | .',
      hero: [motif('D4', 'major', 'half'), 'r:4 A4:8 B4:8 D5:8 E5:8 F#5:4 | G5:2. r:4'],
      sky: 'D6:1 | -:1 | r:4 D6:8 E6:8 F#6:4 A6:4 | G6{vib}:2. r:4',
      keys: push('Dadd9', 'G6', 'Dadd9', 'G9sus4'), choir: '*D:1 | *G:1 | *D:1 | *G9sus4:1', stars: [fall('D5'), fall('G4'), fall('D5'), fall('G4', '4')], chimes: 'D5:1 | . | A4:1 | G4:1',
      bass: 'D3 D3 A2 D3 D3 A2 D3 A2 | D3 D3 B2 D3 D3 B2 D3 B2 | D3 D3 A2 D3 F#3 D3 A2 F#2 | G2 G2 D3 G2 G2 G2 A2 B2',
      kit: { kick: 'x..x..x...x..... | x..x..x...x..... | x..x..x...x..... | x...x...x...x...', snare: '....X..o....X..o | ....X..o....X.oo | ....X..o....X..o | ....X..xx.xxXxXX', ride: 'x.x.x.x.x.x.x.x.', crash: 'X | . | x | .', tomH: '. | . | . | ........x.......' }, drum: { kick: 'X | . | x | .' },
      cats: 'F#4+A4+D5:1 | G4+B4+D5:1 | F#4+A4+D5:1 | G4+C5+D5:2. r:4',
    } },
  },
  intro: 'I',
  form: 'A A2 B C D E F F2 T',
});
