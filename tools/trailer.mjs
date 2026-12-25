// The trailer, cut to the bars of the title song.   node tools/film.mjs tools/trailer.mjs dist/trailer.mp4     (--draft first: small, quick, with a contact sheet)
// Tiptoe (intro and A), the cat is spotted (B), everywhere at once (C, B2), and then everybody pretends that nothing happened (T).
// `at` = lap and distance of the cat in front of the camera, so a shot survives small changes to a track; bots drive, with a fixed seed. Lost? node tools/film.mjs --scout <track>
const BAR = (60 / 132) * 4, FPS = 60; let bars = 0;
const shot = (n, s) => { const a = Math.round(bars * BAR * FPS), b = Math.round((bars += n) * BAR * FPS); return { seed: 7, cc: 150, cam: 'chase', ...s, take: (b - a) / FPS }; };

export const shots = [
  // I (4 bars): the dark
  shot(2, { black: true, say: 'Somewhere in this house,', sayAt: 0.3 }),
  shot(2, { black: true, say: 'a cat has just sat up.', sayAt: 0.2 }),
  // A (8): on tiptoe
  shot(2, { track: 'kitchen', cam: 'fly' }),
  shot(2, { track: 'garden', cam: 'fly', from: 6 }),
  shot(1, { track: 'dojo', cam: 'fly' }),
  shot(1, { track: 'library', cam: 'fly', from: 3 }),
  shot(2, { track: 'kitchen', from: -3.75, near: [1.1, 1.1, 2.9, 36, -9] }),
  // B (8): spotted
  shot(1, { track: 'kitchen', from: 0.1, say: 'Run.' }),
  shot(1, { track: 'kitchen', way: 'rack', at: [1, 27] }),
  shot(1, { track: 'harbor', cat: 'patches', at: [1, 213], say: 'Leap.' }),
  shot(1, { track: 'washday', cat: 'saffron', at: [1, 1165] }),
  shot(1, { track: 'library', cat: 'sesame', way: 'shelves', at: [1, 43], say: 'Climb the walls.' }),
  shot(1, { track: 'library', cat: 'sesame', way: 'chandelier', at: [1, 36] }),
  shot(1, { track: 'garden', cat: 'bean', at: [1, 930], say: 'Knock things over.' }),
  shot(1, { track: 'catmas', cat: 'duchess', at: [2, 330], near: [1.0, 1.1, 2.7, 34, -6, 0.62], say: 'Feel nothing.' }),
  // C (8): everywhere
  shot(1, { track: 'washday', cat: 'saffron', at: [1, 430] }),
  shot(1, { track: 'harbor', cat: 'patches', at: [1, 880] }),
  shot(1, { track: 'alley', cat: 'lucky', at: [1, 640] }),
  shot(1, { track: 'subway', cat: 'domino', at: [1, 165] }),
  shot(1, { track: 'scaffold', cat: 'bjorn', at: [1, 950] }),
  shot(1, { track: 'dojo', cat: 'void', at: [1, 905] }),
  shot(1, { track: 'tomb', cat: 'noodle', at: [1, 500] }),
  shot(1, { track: 'aquarium', cat: 'miso', at: [1, 40] }),
  // B2 (8): and it gets stranger
  shot(1, { track: 'catmas', cat: 'bean', at: [1, 190] }),
  shot(1, { track: 'cardboard', cat: 'boxcar', at: [1, 962] }),
  shot(1, { track: 'purrspective', cat: 'schrody', at: [1, 761] }),
  shot(1, { track: 'threeam', cat: 'loaf', at: [1, 880] }),
  shot(1, { track: 'yarnbow', cat: 'biscuit', at: [1, 215] }),
  shot(1, { track: 'yarnbow', cat: 'nebula', at: [1, 830] }),
  shot(2, { track: 'yarnbow', cat: 'biscuit', at: [3, 60] }),
  // T (4): nothing happened
  shot(3, { black: true, logo: true }),
  shot(1, { black: true, say: 'All rights reserved by the cat.', sayAt: 0.1 }),
];
const at = (a, b) => [a * BAR, b * BAR]; // bars of the song: I 0-4, A 4-12, A2 12-20, B 20-28, C 28-36, A3 36-44, B2 44-52, T 52-56
export const music = { id: 'title', cuts: [at(0, 12), at(20, 36), at(44, 56)], gain: 0.9, sfx: 0.55, tail: 1.2 };
