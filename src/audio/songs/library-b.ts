// Fugue in Shh Minor: the fugue in socks at closing time. The same piece, page for page, and this time everybody really does whisper.
//
// The subject goes round on a piano with a blanket on it, somebody breathes the answer through a flute, somebody else plucks the third entry with
// one claw. When they cannot hold it any longer (X) they hold it: the whole riot takes place on a celesta, on brushes and on tiptoe, at the
// volume of a dropped feather, with a clarinet yawning a long tune of its own through the middle of it. The only ones who may make a noise are
// the two at the desk. Ink pad, stamp; ink pad, stamp. LATE. They start politely on four, and by the second riot they are the loudest rhythm section
// in the building, one left, one right, and neither of them looks up. In the last bars somebody has to sneeze. It builds. It passes. It
// does not pass.
//   last lap: the trolley. One of its wheels squeaks, in time, quietly.
import { arrange } from '../arrange.ts';
import { rep } from '../sequencer.ts';
import day from './library.ts';

/** The ink pad (left hand) and the stamp (right hand). */
const pad = '..x. .... ..x. ....', thump = '.... X... .... X...', LATE = { tomH: pad, kick: thump, snare: thump };
const frantic = { tomH: '..x. ..x. ..x. ..xx', kick: 'X... X..X .X.. X...', snare: 'X... X..X .X.. X...' };
const yawn = ['D4{vib}:2. F4:4', 'C4{vib}:1', 'Bb3:2. Eb4:4', 'A3{vib}:1', 'G3:2 C4:2', 'D4{vib}:1', 'Eb4:2 G4:2', 'F#4:2 D4:4 r:4'];

export default arrange(day, 'library-b', 'Fugue in Shh Minor', {
  tempo: 0.85, down: 3,
  band: {
    clock: { vol: 2 }, hush: { vol: 1.7 }, toes: { inst: 'feltPiano', vol: 1.5 }, cel: { inst: 'flute', vol: 1.7, rev: 0.4 }, harps: { inst: 'pizzicato', vol: 1.6 },
    cont: { inst: 'nylonGuitar', vol: 0.45 }, brk: { kit: 'brush', vol: 0.85 }, growl: { inst: 'uprightBass', vol: 1.25 }, saws: { inst: 'mutedGuitar', vol: 0.8 },
    tutti: { inst: 'celesta', vol: 1.35, pan: 0.05 }, choir: { inst: 'choirOoh', vol: 0.5 }, books: null, up: { vol: 0.22 },
    mice: { inst: 'musicBox', vol: 1 }, dash: { kit: 'brush', vol: 0.8 }, bell: { inst: 'glockenspiel', vol: 0.6 },
  },
  over: {
    tracks: {
      desk: { kit: 'toy', vol: 0.8, pan: -0.45, rev: 0.25 }, desk2: { kit: 'toy', vol: 0.7, pan: 0.5, rev: 0.25 }, wood: { kit: 'taiko', vol: 0.4, stem: 'drums', rev: 0.3 },
      yawn: { inst: 'clarinet', vol: 1, stem: 'lead', pan: -0.12 }, nose: { inst: 'meow', vol: 1, stem: 'lead', pan: 0.3 },
      trolley: { kit: 'hands', vol: 0.75, stem: 'final', fx: { lp: 2400 } }, wheel: { kit: 'clinic', vol: 1.4, stem: 'final', pan: 0.4 },
    },
    sections: {
      // Two of them come on duty.
      I: { desk: { tomH: '. | ..x. .... .... .... | . | .', kick: '. | .... X... .... .... | . | .', snare: '. | .... X... .... .... | . | .' }, desk2: { tomH: '. | . | . | .... .... ..x. ....', kick: '. | . | . | .... .... .... X...', snare: '. | . | . | .... .... .... X...' } },
      E: { desk: { tomH: '.... .... ..x. ....', kick: '.... .... .... X...', snare: '.... .... .... X...' }, desk2: { tomH: [rep(4, '.'), rep(4, '..x. .... .... ....')], kick: [rep(4, '.'), rep(4, '.... X... .... ....')], snare: [rep(4, '.'), rep(4, '.... X... .... ....')] }, trolley: { tomL: 'x.x. x.x. x.x. x.x.', rim: '..o. ..o. ..o. ..o.' }, wheel: { cow: '.... .... x... ....' } },
      F: { desk: LATE, desk2: { tomH: [rep(4, '.'), rep(3, '.... ..x. .... ..x.'), '..x. x.x. x.x. x.xx'], kick: [rep(4, '.'), rep(3, '.... .... X... ....'), 'X... X... X... X...'] }, trolley: { tomL: 'x.x. x.x. x.x. x.x.', rim: '..o. ..o. ..o. ..o.' }, wheel: { cow: '.... .... x... ....' } },
      X: { desk: frantic, desk2: { tomH: '.x.. .x.. ..x. x...', kick: '..X. ..X. X..X ..X.', cow: '.... .... .... X...' }, wood: { rim: 'x.xx .xx. x.xx .x.x' }, yawn, trolley: { tomL: 'xoxo xoxo xoxo xoxo', rim: '..x. ..x. ..x. ..x.' }, wheel: { cow: 'x... .... x... ....' } },
      Q: { desk: { tomH: '. | ..x. .... .... ....', kick: '. | .... o... .... ....', snare: '. | .... o... .... ....' } },
      G: { desk: { tomH: '..x. .... .... ....', kick: '.... X... .... ....', snare: '.... X... .... ....' }, desk2: { tomH: '.... .... ..x. ....', kick: '.... .... .... X...', snare: '.... .... .... X...' }, trolley: { tomL: 'x.x. x.x. x.x. x.x.', rim: '..o. ..o. ..o. ..o.' }, wheel: { cow: '.... .... x... ....' } },
      H: { desk: LATE, desk2: { tomH: [rep(4, '.'), rep(2, '.... ..x. .... ..x.'), 'x.x. x.x. x.x. x.x.', 'xxxx xxxx xxxx xxxx'], kick: [rep(4, '.'), rep(2, '.... .... X... ....'), 'X... X... X... X...', 'X.X. X.X. X.X. XXXX'] }, trolley: { tomL: 'x.x. x.x. x.x. x.x.', rim: '..o. ..o. ..o. ..o.' }, wheel: { cow: '.... .... x... ....' } },
      Y: { desk: frantic, desk2: { tomH: '.x.. .x.. ..x. x...', kick: '..X. ..X. X..X ..X.', snare: '.... ..X. .... ..X.', cow: '.... .... .... X...' }, wood: { rim: 'x.xx .xx. x.xx .x.x' }, yawn, trolley: { tomL: 'xoxo xoxo xoxo xoxo', rim: '..x. ..x. ..x. ..x.' }, wheel: { cow: 'x... .... x... ....' } },
      Z: { desk: { tomH: [rep(7, '..x. ..x. ..x. ..xx'), '.'], kick: [rep(7, 'X... X..X .X.. X...'), 'X... X... X... ....'], snare: [rep(7, 'X... X..X .X.. X...'), 'X... X... X... ....'] }, desk2: { tomH: [rep(7, '.x.. .x.. ..x. x...'), '.'], kick: [rep(7, '..X. ..X. X..X ..X.'), 'X... X... X... ....'] }, wood: { rim: [rep(7, 'x.xx .xx. x.xx .x.x'), '.'] }, trolley: { tomL: [rep(7, 'xoxo xoxo xoxo xoxo'), '.'], rim: [rep(7, '..x. ..x. ..x. ..x.'), '.'] }, wheel: { cow: [rep(7, 'x... .... x... ....'), '.'] } },
      // Ah ... aah ... aaah ... (no) ... tchi.
      W: { nose: '. | r:2. D4?{scoop}:4 | r:2. G4{scoop}:4 | r:2 r:8 Bb5!^:8 r:4', wood: { hat: '. | . | . | .... .... ..x. ....' }, desk: { tomH: '. | . | . | .... .... .... ..x.', kick: '. | .... o... .... .... | . | .', snare: '. | .... o... .... .... | . | .' }, trolley: { tomL: '. | . | x.x. x.x. x.x. x.x. | %' }, wheel: { cow: '. | . | .... .... x... .... | %' } },
    },
  },
  // the new players have other arms: a double bass ends at E, and a bell on a desk is small
  change: (s) => {
    const move = (name: string, by: number, below = Infinity): void => { const t = s.tracks.find((x) => x.name === name)!; t.notes = t.notes.map((n) => (n.midi < below ? { ...n, midi: n.midi + by } : n)); };
    move('growl', 12, 31); move('bell', 12);
  },
});
