// Long, Long Ago: the tune of the front, unlearned. Going back in time, everybody knows a little less of it.
//
//   future   The machines know it so well that three of them play it at once, half a bar apart. It has only five notes, and five such notes get along
//            with each other in any order, which the machines have calculated. While they think (C) one sees a bar fill up. It stops at 99.
//   park     The Sunday band is packing up. The cornets are in their cases, so the tune goes for a walk with the horn, from the left side of the
//            park to the right, and a tin whistle runs round it like a dog. The man with the big drum is one beat late at the end. Always.
//   stone    Nobody has made it up yet. Someone has a bone with holes in it, finds the first note, then two more, then half a line. Something
//            with a very long neck hears it and answers. By the refrain he has got it, and the rest is history.
// On the last lap something bright in the sky gets louder and louder. It comes down where C begins, and it is soft.
import { arrange, copy, only } from '../arrange.ts';
import { refrain, tune } from './time.ts';
import day from './time.ts';

const finds = ['Db5{scoop}:2 r:2', 'Db5:4 Db5:8 Eb5:8 r:2', 'Db5:4 Db5:8 Eb5:8 F5!:4 r:4', '(F5)Eb5{vib}:2. r:4', 'F5:4 F5:8 Eb5:8 Db5:4 r:4', 'Db5:4 Bb4:8 Ab4:8 Bb4{scoop}:2', 'Ab4:4 Bb4:8 Db5:8 Eb5:4 F5:8 Eb5:8', '(Eb5)Db5{vib}:2. r:4'];
/** The dog of the tune: in the bars where the tune holds its breath it does everything at once. */
const dogA = ['r:2 Ab5^:8 Bb5^ Db6^:4', 'r:2 F6:8 Db6 Bb5 Ab5', 'r:2 Ab5^:8 Bb5^ Db6^:4', 'r:4 Eb6:8 F6 Eb6 Db6 Bb5 Ab5', 'r:2 F6^:8 Db6^ F6^:4', 'r:2 Bb5:8 Db6 F6:4', 'r:2 Eb6^:8 Db6^ Bb5^:4', 'Db6:8 Ab5 Bb5 Db6 F6{trill2}:4 Ab5:4'];
const dogB = ['r:2 r:8 Bb5 Db6 F6', 'r:2 r:8 Ab5 Db6 F6', 'r:2 r:8 Bb5 Db6 Eb6', 'Eb6{trill2}:2 r:2', 'r:2 r:8 Bb5 Db6 F6', 'r:2 r:8 F6 Db6 Bb5', 'Bb5:8 Db6 Eb6 Db6 Eb6:4 Ab5:4', 'Db6:8 Ab5 Bb5 Db6 F6^:4 r:4'];

export default arrange(day, 'time-b', 'Once Upon a Time, Later', {
  tempo: 0.9, down: 0, awake: 'all', // the logs were cut in D flat, and nobody is going to cut them again
  versions: ['future', 'park', 'stone'], form: 'A C B D C',
  band: { cornet: null, cornet2: null, euphonium: null, bone: null, reeds: null, bird: { vol: 1.2 } },
  over: {
    tracks: {
      bar99: { inst: 'chipThin', vol: 0.4, stem: 'lead', version: 'future', pan: -0.3, echo: 0.2 },
      horn: { inst: 'horn', vol: 1.05, stem: 'lead', version: 'park' }, dog: { inst: 'tinWhistle', vol: 0.55, stem: 'lead', version: 'park', pan: 0.25 }, oops: { kit: 'orchestra', vol: 0.9, version: 'park' },
      bone: { inst: 'boneFlute', vol: 1.68, stem: 'lead', version: 'stone' }, neck: { inst: 'trombone', vol: 0.6, stem: 'lead', version: 'stone', pan: -0.5, rev: 0.6 },
      comet: { inst: 'riser', vol: 0.75, stem: 'final', version: 'stone', pan: 0.2 }, wool: { inst: 'boom', vol: 0.8, stem: 'final', version: 'stone' },
    },
    sections: {
      A: {
        horn: { notes: tune, oct: -1, pan: [-0.8, 0] }, dog: { notes: dogA, pan: [0.8, -0.4, 0.5, -0.6, 0.2] },
        bone: finds, neck: ['r:2 Db3{scoop}:4 >Ab3:4', 'r:2 r:4 Ab3{fall}:4', '.', 'r:4 Ab3{scoop}:4 >Eb4{vib}:2', '.', '.', '.', 'r:4 Db3{scoop}:4 >Ab3{fall}:2'],
        comet: '. | . | . | . | . | . | Db5:1 | Eb5:1',
      },
      B: {
        horn: { notes: refrain, oct: -1, pan: [0, 0.8] }, dog: { notes: dogB, pan: [-0.6, 0.6, -0.4, 0.8] },
        bone: refrain.join(' | ').replace('Db5:2.', '(Eb5)Db5{vib}:2.'), neck: { notes: ['.', '.', '.', 'r:2 Ab3{scoop}:2', '.', '.', '.', 'r:4 Db3{scoop}:4 >Ab3{fall}:2'], vol: 0.8 },
        comet: { notes: '. | . | Eb5:1 | F5:1 | . | . | Ab5:1 | Bb5:1', vol: [0.6, 1] },
      },
      C: {
        bar99: 'Bb4^ Db5^ F5^ Ab5^ | Ab5^ C6^ Eb6^ . | Eb6^ . Eb6^ . Eb6^ . Eb6^ . | Eb6^ . Eb6^ . Eb6^ Eb6^ Ab6!^ .',
        horn: 'F4:2 Db4:4 Bb3:4 | Ab3:2. r:4 | Bb3:2 Db4:4 F4:4 | Eb4{vib}:2. r:4', dog: { notes: '. | r:4 Ab5:8 C6 Eb6:4 r:4 | . | r:4 Eb6:8 C6 Ab5:4 r:4', vol: 0.8 },
        bone: { notes: 'F5:2 Db5:4 Bb4:4 | Ab4{vib}:2. r:4 | Bb4:2 Db5:4 F5:4 | Eb5{vib}:2. r:4', vol: 0.9 }, neck: { notes: '. | r:2 Ab3{scoop}:2 | . | r:2 Ab3{scoop}:4 >Eb4:4', vol: 0.8 },
        wool: 'Db1:1 | . | . | .',
      },
      D: {
        horn: 'Ab3 Bb3 Db4 Eb4 | Bb3 Db4 Eb4 F4 | Db4 Eb4 F4 Ab4 | Bb4!:2 Ab4!^:4 r:4', dog: 'r:2 Db6:8 Eb6 F6:4 | r:2 Bb5:8 Db6 F6:4 | r:2 Db6:8 F6 Ab6:4 | Gb6{trill2}:2 Ab6!^:4 r:4',
        oops: { kick: '. | . | . | . . . X', crash: '. | . | . | . . . o' },
        bone: 'Ab4 Bb4 Db5 Eb5 | Bb4 Db5 Eb5 F5 | Db5 Eb5 F5 Ab5 | Bb5!:2 Ab5!^:4 r:4', neck: '. | . | . | r:2. Ab3{scoop,fall}:4',
        comet: { notes: 'Db6:1 | Eb6:1 | F6:1 | Ab6:1', vol: [0.8, 1.3] },
      },
    },
  },
  change: (s) => {
    copy(s, 'robot', 'robot2', { beats: 2, up: -12, vol: 0.62, pan: -0.55 }); copy(s, 'robot', 'robot3', { beats: 4, up: 12, vol: 0.28, pan: 0.6, inst: 'chipPulse' });
    only(s, 'robot2 robot3', 'A B');
  },
});
