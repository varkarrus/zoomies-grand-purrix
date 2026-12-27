// Tomb of Bastet: "Sandbox of the Gods". Built by people who had the right idea about cats.
//
// Idea: everything grows out of one scale, D hijaz (D Eb F# G A Bb C). An oud has the tune and the low brass keeps answering it from behind a
// wall, over a darbuka that has been dancing for four thousand years. B is the film orchestra that always turns up in the desert. In C the
// innermost door opens: the Zoomies motif as a hymn to the goddess, bent into hijaz (A Bb D' | A Bb F#' | Eb' D' Bb | A), one step per breath.
// Its last note stays where it is while the room turns around it, so that the fifth of D becomes the third of F, and the hymn goes on up the
// wall. In D somebody charms a snake with it; the snake is a bass synthesizer. In E the tune and the hymn turn out to fit together, and F
// finally has the motif as it really is (D F G' | D F Bb' ...): first under the tune of the film orchestra, and then above it.
import { rep, shift, song } from '../sequencer.ts';

/** The whole string section in octaves, as it should be. */
export const octaves = (tune: string[]): string[] => tune.map((bar) => bar.replace(/([A-G][#b]?)(\d)/g, (_, n: string, o: string) => `${n}${Number(o) - 1}+${n}${o}`));

// The tune. It always leaves room at the end of its second bar for somebody to answer.
export const hook = [
  'r:8 A4!:8 A4:8 Bb4:16 A4:16 G4:8 F#4:8 G4:8 A4:8', 'F#4!:4 Eb4:8 D4:8 r:2',
  'r:8 G4!:8 G4:8 A4:16 G4:16 F#4:8 Eb4:8 F#4:8 G4:8', 'Eb4!:4 D4:8 C4:8 r:2',
  'r:8 A4!:8 A4:8 Bb4:16 A4:16 Bb4:8 C5:8 D5:4', 'Eb5!:8 D5:8 C5:8 Bb4:8 A4:4 r:4',
  'Bb4!:16 A4:16 G4:8 A4!:16 G4:16 F#4:8 G4!:16 F#4:16 Eb4:8 F#4!:16 Eb4:16 D4:8', 'Eb4:8 D4:8 C4:8 Eb4:8 D4!:4 r:4',
];
export const offbeats = ['. *D^ . =^ . =^ . =^', '. *D^ . =^ . =^ . =^', '. *Eb^ . =^ . =^ . =^', '. *Cm^ . =^ . =^ . =^', '. *D^ . =^ . *Gm^ . =^', '. *Cm^ . =^ . *D^ . =^', '. *Gm^ . *D^ . *Eb^ . *D^', '. *Cm^ . =^ *D^ . . .'];
export const strut = [
  'D2! . . D2 . . Eb2 . D2! . . C2 . . D2 .', 'D2! . . D2 . . Eb2 . D2! . . . . . . .', 'Eb2! . . Eb2 . . G2 . Bb2! . . G2 . . Eb2 .', 'C2! . . C2 . . Eb2 . C2! . . . . . . .',
  'D2! . . D2 . . A2 . G2! . . G2 . . Bb2 .', 'C2! . . C2 . . C#2 . D2! . . D2 . . F#2 .', 'G2! . G2 . D2! . D2 . Eb2! . Eb2 . D2! . F#2 .', 'C2! . . C2 . . Eb2 . D2! . . . D2^ . . .',
];
/** The same steps with an octave thrown in, for when the floor starts to move. */
const bounce = strut.map((b) => b.replace(/^(\S+) \. \./, '$1 . D3?'));
// The low brass, behind the wall.
const answer = ['.', 'r:2 D3^:8 Eb3^:8 D3!:4', '.', 'r:2 C3^:8 D3^:8 Eb3!:4', '.', 'r:2 r:8 A2^:8 Bb2^:8 C3^:8', '.', 'r:2 D3!^:4 r:4'];

// The tune of the film orchestra, and what is under it.
export const film = [
  'D5:2+8 Eb5:16 D5:16 C5:8 Bb4:8', 'C5:2+8 D5:16 C5:16 Bb4:8 A4:8', 'A4:4. Bb4:8 C5:4 Eb5:4', 'D5:2. r:4',
  'G5:2+8 A5:16 G5:16 F5:8 Eb5:8', 'Eb5:4. D5:8 C5:8 Bb4:8 A4:8 G4:8', 'F#4:8 G4:8 A4:8 Bb4:8 C5:8 D5:8 Eb5:8 F#5:8', 'G5:4 F#5:8 Eb5:8 D5:4 r:4',
];
export const filmChords = ['*Gm:1', '*Cm7:1', '*F7:1', '*Bbmaj7:1', '*Ebmaj7:1', '*Cm7:1', '*D7:1', '*D7sus4:4 *D7b9:2.'];
export const filmBass = [
  'G2! . . G2 . . D2 . G2! . . Bb2 . . A2 .', 'C2! . . C2 . . G2 . C3! . . Bb2 . . G2 .', 'F2! . . F2 . . C2 . F2! . . A2 . . C3 .', 'Bb1! . . Bb1 . . F2 . Bb2! . . A2 . . F2 .',
  'Eb2! . . Eb2 . . Bb1 . Eb2! . . G2 . . Bb2 .', 'C2! . . C2 . . Eb2 . G2! . . Eb2 . . C2 .', 'D2! . . D2 . . F#2 . A2! . . C3 . . A2 .', 'D2! . . D2 . . A1 . D2! . D2 . D2 D2 D2 D2',
];
// The hymn, for three rows of priests. After its last note the room turns by a minor third, and the hymn with it.
export const hymn = ['A3:4 Bb3:4 D4:2', 'A3:4 Bb3:4 F#4:2', 'Eb4:4 D4:4 Bb3:2', 'A3:1'];
export const priests = ['D3+F#3+A3:4 D3+G3+Bb3:4 F#3+A3+D4:2', 'D3+F#3+A3:4 D3+G3+Bb3:4 A3+D4+F#4:2', 'G3+Bb3+Eb4:4 G3+Bb3+D4:4 Eb3+G3+Bb3:2', 'C3+F3+A3:1'];
const strings = ['*D:4 *Gm/D:4 *D:2', '*D:4 *Gm/D:4 *D:2', '*Eb:4 *Gm:4 *Eb:2', '*F:1'];
const turn = (bars: string[], last: string): string[] => [...bars, ...bars.slice(0, 3).map((b) => shift(b, 3)), last];
const twice = [...hymn, ...hymn.slice(0, 3), 'A3:2. r:4'];
// The motif as it really is.
const motif = ['D4:4 F4:4 G4:2', 'D4:4 F4:4 Bb4:2', 'A4:4 G4:4 F4:2', 'D4:1'];

export const maqsum = { // the rhythm all of Cairo walks to: dum tek . tek dum . tek .
  kick: 'X... .... X... .... | X... ..x. X... .... | X... .... X... .... | X.x. .... X... ..x.',
  snare: '..X. ..X. .... X... | ..X. .... .... X..x | ..X. ..X. .... X... | .... ..X. .... XxXx | ..X. ..X. .... X... | ..X. ...x .... X..x | ..X. ..X. .xX. .xX. | .... ..X. ..xx XXXX',
  rim: '...o oo.o .o.o .oo. | ...o oo.o .o.o .oo. | ...o oo.o oo.o .oo. | ...o oo.o .ooo ....', hat: 'x.oo x.oo x.oo x.oo',
};
const baladi = { // its heavier brother: dum dum . tek dum . tek .
  kick: 'X.X. .... X... .... | X.X. ..x. X... .... | X.X. .... X... .... | X.X. .... X... ..x.',
  snare: '.... ..X. .... X... | .... ..X. .... X..x | .... ..X. ..x. X... | .... ..X. .... XxXx | .... ..X. .... X... | .... ..X. ..x. X..x | .... ..X. .xX. .xX. | .... ..X. ..xx XXXX',
  rim: '...o oo.o .o.o .oo. | ...o oo.o .o.o .oo. | ...o oo.o oo.o .oo. | ...o oo.o .ooo ....', hat: 'x.xx x.xx x.xx x.xx',
};
const party = { kick: 'X x x x', clap: '. x . x | . x . x | . x . x | . x . [xx]', ohat: '..x. ..x. ..x. ..x.', hat: 'o.oo o.oo o.oo o.oo' };

export default song({
  id: 'tomb', title: 'Sandbox of the Gods',
  bpm: 124, key: 'D phrygianDominant', space: 'cathedral', reverb: 0.5, echo: { beats: 0.75, feedback: 0.34, tone: 2400 },
  tracks: {
    hands: { kit: 'hands', vol: 0.62, fx: { low: -1, high: 6 } },
    club: { kit: 'electro', vol: 0.62, fx: { high: 5 } },
    bass: { inst: 'synthBass', vol: 1, fx: { hp: 48, mid: 2 } },
    snake: { inst: 'acidBass', vol: 0.8, pan: 0.1, fx: { hp: 60 } },
    stab: { inst: 'pizzicato', vol: 0.42, pan: -0.4, voicing: 'triad', range: 'G3 G4' },
    qanun: { inst: 'mandolin', vol: 0.34, pan: 0.42, range: 'G3 D5', arp: { rate: 16, mode: 'updown', octaves: 1 } },
    flick: { inst: 'mandolin', vol: 0.55, pan: 0.38 },
    harp: { inst: 'harp', vol: 0.36, pan: 0.35, range: 'D4 D5', arp: { rate: 16, mode: 'updown', octaves: 2 } },
    bone: { inst: 'trombone', vol: 0.8, pan: -0.15 },
    tuba: { inst: 'tuba', vol: 0.75 },
    horn: { inst: 'horn', vol: 0.62, pan: 0.2 },
    choir: { inst: 'choir', vol: 0.6 },
    ooh: { inst: 'choirOoh', vol: 0.32, voicing: 'triad', range: 'C3 D4' },
    light: { inst: 'glassPad', vol: 0.3 },
    draught: { inst: 'windHowl', vol: 0.28, pan: -0.5 },
    door: { inst: 'boom', vol: 0.7 },
    // tunes
    oud: { inst: 'oud', vol: 1.15, stem: 'lead', echo: 0.15, fx: { high: 2 } },
    film: { inst: 'strings', vol: 0.95, stem: 'lead', fx: { mid: 2 } },
    ney: { inst: 'ney', vol: 1, stem: 'lead', echo: 0.15 },
    charm: { inst: 'oboe', vol: 1.1, stem: 'lead', echo: 0.15 },
    horns: { inst: 'trumpet', vol: 0.95, stem: 'lead' },
    // last lap: the wedding party from next door
    mizmar: { inst: 'oboe', vol: 0.95, stem: 'final', pan: -0.3 },
    crowd: { kit: 'hands', vol: 0.9, stem: 'final', pan: 0.2 },
  },
  sections: {
    // The door falls in. Dust. Then: somebody down there is already playing.
    I: { bars: 4, play: {
      door: 'D1!:1 | r:1 | r:1 | r:1', choir: 'D4+A4:4. Eb4+Bb4:8 D4+A4:2 | . | . | .',
      bone: ['D3!:4. Eb3:8 D3:2', '.', '.', answer[1]], tuba: { notes: ['D3!:4. Eb3:8 D3:2', '.', '.', answer[1]], oct: -1 },
      oud: ['r:2 r:8 D4:16 Eb4 F#4 G4 A4 Bb4', 'C5:16 D5 Eb5:8 D5:16 C5 Bb4:8 C5:16 Bb4 A4:8 G4:16 F#4 Eb4 F#4', 'D4!:4 r:2.', '.'],
      hands: { crash: 'X . . . | . | . | .', kick: 'X... .... .... .... | X... .... X... .... | X... .... X... .... | X... ..x. X... ....', snare: '.... .... ...x xxXX | .... X... .... X.xx | ..X. ..X. .... X... | ..X. ..X. ..xx XXXX', rim: '. | ..o. ..o. ..o. ..o. | ...o oo.o .o.o .oo. | ...o oo.o .... ....', hat: 'x.oo x.oo x.oo x.oo' },
      club: { kick: '. | . | x x x x | x x x .' },
      bass: ['D2:1', '.', strut[0], strut[1]], stab: ['. | .', offbeats[0], offbeats[1]],
    } },

    // The oud has the tune. Something large agrees with it.
    A: { bars: 8, play: {
      oud: [...hook.slice(0, 5), 'Eb5!:8 D5:8 C5:8 Bb4:8 A4{roll}:4 r:4', hook[6], hook[7]],
      bone: answer, tuba: { notes: answer, oct: -1 }, stab: offbeats, bass: strut,
      hands: maqsum, club: { kick: 'x x x x' },
      mizmar: ['.', 'r:2 A5:16 Bb5 D6 - A5 Bb5 F#6 -', '.', 'r:2 Eb6:16 D6 Bb5 - A5 - - -', '.', 'r:2 D5:16 Eb5 F#5 A5 D6 - - -', '.', 'r:2 D6{trill}:2'],
      crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // The strings have followed the sound down the stairs, and so has a bass drum.
    A2: { bars: 8, like: 'A', play: {
      film: { notes: hook, vol: 0.85 }, oud: { notes: hook, vol: 0.75 },
      ney: ['.', 'r:2 A5:8 Bb5:16 A5:16 G5:8 F#5:8', 'G5:4 r:2.', 'r:2 G5:8 A5:16 G5:16 F#5:8 Eb5:8', 'D5:4 r:2.', 'r:2 r:8 D5:16 Eb5 F#5 A5 Bb5 C6', 'D6{fall}:4 r:2.', 'r:2 r:8 D5:8 A4:16 Bb4 C5 C#5'],
      ooh: ['*D:1', '-:1', '*Eb:1', '*Cm:1', '*D:2 *Gm:2', '*Cm:2 *D:2', '*Gm:2 *Eb:4 *D:4', '*Cm:2 *D:2'], bass: bounce,
      club: { ...party, crash: ['X . . .', rep(7, '.')] },
    } },

    // The desert at night, in colour, with full orchestra.
    B: { bars: 8, play: {
      film: { notes: octaves(film), vol: 0.75 }, bass: filmBass, qanun: filmChords, ooh: filmChords,
      flick: ['.', '.', '.', 'r:4 F5:16 D5 Bb4 D5 F5 Bb5 F5 D5 C5 D5 Eb5 F5', '.', '.', '.', 'r:2. D5:16 C5 Bb4 A4'],
      horn: ['r:2 G3:4 Bb3:4', 'Eb4:2 C4:2', 'C4:2 A3:2', 'r:4 D4:4 F4:4 D4:4', 'Bb3:2 Eb4:4 G4:4', 'Bb3:2. r:4', 'A3:2 C4:2', 'D4:2. r:4'],
      hands: { // malfuf, the wrapped one: dum . . tek . . tek .
        kick: 'X... .... X... ....', snare: '...X ..X. ...X ..X. | ...X ..X. ...X ..X. | ...X ..X. ...X ..X. | ...X ..X. ...X XxXx', rim: '.oo. oo.o .oo. oo.o', hat: 'x.oo x.oo x.oo x.oo',
      },
      club: { kick: 'X..x ..x. x..x ..x.', clap: '. x . x', ohat: '.... .... .... ..x.', hat: 'o.oo o.oo o.oo o.oo', crash: ['X . . .', rep(3, '.'), 'x . . .', rep(3, '.')] },
      mizmar: ['.', '.', '.', 'D6{trill}:2. r:4', '.', '.', 'r:2 A5:8 Bb5:8 C6:8 D6:8', 'D6{trill}:2. r:4'],
      crowd: { clap: '.... x... .... x.x.', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // The innermost chamber. After four bars the floor becomes the wall.
    C: { bars: 8, play: {
      choir: turn(priests, 'F#3+A3+C4:1'), bone: { notes: turn(hymn, 'C4:1'), oct: -1, vol: 0.6 }, harp: turn(strings, '*D7:1'),
      light: 'A4+D5:1 | -:1 | Bb4+D5:1 | A4+C5:1 | C5+F5:1 | -:1 | Bb4+Db5:1 | A4+C5:1',
      ney: { notes: ['r:2 A5{scoop,vib}:2', '-:4 G5:16 F#5:16 Eb5:8 D5:2', 'r:2 Bb5{scoop}:4. A5:16 G5:16', 'A5{vib}:2. r:4', 'r:2 C6{scoop,vib}:2', '-:4 Bb5:16 A5:16 Gb5:8 F5:2', 'r:2 Gb5{scoop,vib}:2', '-:2. r:4'], vol: 0.8 },
      bass: 'D2:4. D2:8 r:2 | D2:4. D2:8 r:4 D2:4 | Eb2:4. Eb2:8 r:2 | F2:4. F2:8 r:4 F2:4 | F2:4. F2:8 r:2 | F2:4. F2:8 r:4 F2:4 | Gb2:4. Gb2:8 r:2 | D2:4. D2:8 r:2',
      hands: { tomL: 'x... .... ..x. x... | x... .... ..x. ....', rim: '..o. ..o. ..o. .oo. | ..o. ..o. ..o. ..o. | ..o. ..o. ..o. .oo. | ..o. ..o. .oo. oooo', hat: 'x . . . | . . x .', snare: '. | . | . | . | . | . | . | .... .... ...x xxXX' },
      draught: 'A4:1 | -:1 | Bb4:1 | A4:1 | C5:1 | -:1 | Db5:1 | C5:1', door: 'D1:1 | r:1 | r:1 | r:1 | F1:1 | r:1 | r:1 | r:1',
      crowd: { tamb: 'o.oo o.oo o.oo o.oo' },
    } },

    // A snake is being charmed. The snake is a bass synthesizer.
    D: { bars: 4, play: {
      charm: ['A4:8 Bb4:8 D5:4 A4:8 Bb4:8 F#5:4', 'Eb5:8 D5:8 Bb4:4 A4{trill}:2', 'A4:16 Bb4 D5:8 A4:16 Bb4 F#5:8 A4:16 Bb4 D5:8 A4:16 Bb4 G5:8', 'A4:16 Bb4 D5:8 F#5:16 G5 A5:8 Bb5{trill}:4 r:4'],
      snake: { notes: ['D2 D2 D3! D2 >Eb2 D2 D2 F#2! D2 D2 >G2 D2 F#2! D2 >Eb2 C2', 'D2 D2 D3! D2 >Eb2 D2 D2 F#2! D2 D2 >A2 D2 G2! F#2 >Eb2 C2', 'D2 D3! D2 D2 >Eb2 D3! D2 D2 >F#2 D3! D2 D2 >G2 D3! D2 >A2', 'Bb2! D2 >A2 D2 G2! D2 >F#2 D2 Eb2! D2 >D3! D3 D3! . . .'], cut: [260, 700, 2200, 8000] },
      hands: {
        kick: 'X... ..X. .... X... | X..X .... X... .... | X... X... X... X... | X.X. X.X. X... ....', snare: '..X. x..x X.xx ..Xx | .x.. X.xx .xXx X.X. | .xxx .xxx .xxx .xxx | .x.x .x.x xxxx X...', rim: '.o.o .oo. .x.. oo.. | ..o. .o.. o... .o.o | . | .', hat: 'x.oo x.oo x.oo x.oo | x.oo x.oo x.oo x.oo | x.xx x.xx x.xx x.xx | xxxx xxxx xxxx ....',
      },
      club: { kick: 'X X X X | X X X X | X X X X | XxXx XxXx X...', clap: '. | . | x... x... x... x... | x.x.x.x.xxxx....' },
      crowd: { clap: '. x . x | . x . x | x x x x | xxxx xxxx x...' },
    } },

    // It turns out that the tune and the hymn were always the same dance.
    E: { bars: 8, play: {
      oud: { notes: hook, vol: 0.85 }, film: { notes: octaves(hook), oct: 1, vol: 0.75 },
      choir: { notes: [...priests, ...priests.slice(0, 3), 'F#3+A3:2. r:4'], vol: 0.9 }, bone: { notes: twice, oct: -1, vol: 1.2 }, horn: twice,
      bass: bounce, stab: ['. *D^ . *Gm^ . *D^ . =^', '. *D^ . *Gm^ . *D^ . =^', '. *Eb^ . *Gm^ . *Eb^ . =^', '. *Cm^ . =^ . =^ . =^', '. *D^ . *Gm^ . =^ . =^', ...offbeats.slice(5)],
      hands: baladi, club: { ...party, crash: ['X . . .', rep(3, '.'), 'x . . .', rep(3, '.')] },
      mizmar: ['.', 'r:2 A5:16 Bb5 D6 - A5 Bb5 F#6 -', '.', 'r:2 Eb6:16 D6 Bb5 - A5 - - -', '.', 'r:2 D5:16 Eb5 F#5 A5 D6 - - -', '.', 'r:2 D6{trill}:2'],
      crowd: { clap: '.... x... .... x.x. | .... x... ..x. x...', tamb: 'xoxo xoxo xoxo xoxo' },
    } },

    // And this is what the hymn was trying to say. First under the film orchestra, then over it.
    F: { bars: 8, like: 'B', play: {
      film: { notes: [...octaves(film.slice(0, 4)), 'D5:4 F5:4 G5:2', 'D5:4 F5:4 Bb5:2', 'A5:4 G5:4 F#5:2', 'D5:2. r:4'], vol: [0.75, 0.75, 1.1, 1.1] },
      horns: ['. | . | . | r:2. C5:4', 'D5:4 F5:4 G5{vib}:2', 'D5:4 F5:4 Bb5!{vib}:2', 'A5:4 G5:4 F#5{vib}:2', 'D5{vib}:2. r:4'],
      horn: { notes: [...motif, ...film.slice(4).map((b) => shift(b, -12))], vol: 1.3 },
      choir: { notes: [...motif, 'G4:1', 'G4:1', 'G4:2 F#4:2', 'G4:4 F#4:2 r:4'], vol: 1.3 }, bone: { notes: [...motif, 'G4:1', 'G4:1', 'A4:1', 'G4:4 F#4:2 r:4'], oct: -1, vol: 1.2 },
      ooh: ['*Gm:1', '*Bb/C:1', '*F:1', '*Bb:1', '*Eb:1', '*Cm:1', '*D7sus4:2 *D7:2', '*D7sus4:4 *D7b9:2.'],
      club: { ...party, crash: ['X . . .', rep(3, '.'), 'X . . .', rep(3, '.')] },
      mizmar: ['D6{trill}:2. r:4', 'r:2 D6:16 F6 G6 - F6 D6 C6 Bb5', 'C6{trill}:2. r:4', 'r:2 D5:16 F5 G5 - D5 F5 Bb5 -', 'A5:16 G5 F5 - D5 - - - . . . . . . . .', 'r:2 D5:16 F5 G5 - D5 F5 Bb5 -', 'A5:16 G5 F#5 - D5 - - - A5:8 Bb5:8 C6:8 D6:8', 'D6{trill}:2. r:4'],
    } },
  },
  intro: 'I',
  form: 'A A2 B C D E F',
});
