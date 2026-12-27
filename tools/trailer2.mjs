// The trailer of There and Cat Again, cut to the bars of Homeroom Stretch.   node tools/film.mjs tools/trailer2.mjs dist/trailer2.mp4     (--draft first: small, quick, with a contact sheet)
// There (sixteen new tracks, two bars each), and cat again (their other sides and those of the old ones, a bar each).
// `at` = lap and distance of the cat in front of the camera, so a shot survives small changes to a track; bots drive, with a fixed seed. Lost? node tools/film.mjs --scout <track>
const BAR = (60 / 174) * 4, FPS = 60; let bars = 0;
const shot = (n, s) => { const a = Math.round(bars * BAR * FPS), b = Math.round((bars += n) * BAR * FPS); return { seed: 7, cc: 150, cam: 'chase', ...s, take: (b - a) / FPS }; };
const there = (say, track, cat, at, o = {}) => shot(2, { track, cat, at: [1, at], say, small: true, sayAt: 0.12, ...o }), again = (track, cat, at, o = {}) => shot(1, { track, cat, at: [1, at], ...o });

export const shots = [
  // I (4 bars)
  shot(2, { black: true, say: 'Somewhere in this house,', sayAt: 0.1 }),
  shot(2, { black: true, say: 'a cat flap goes clack.', sayAt: 0.1 }),
  // V2 (8): Sunbeam Cup
  there('Second Breakfast', 'second', 'boxcar', 40),
  there('Backyard Burrow', 'burrow', 'bilbo', 48),
  there('Homeroom Stretch', 'homeroom', 'sashimi', 236),
  there('Cloud Nine Lives', 'cloud', 'biscuit', 420),
  // P (8): Red Dot Cup
  there('Catlantis', 'catlantis', 'miso', 372),
  there('Once Upon a Tail', 'west', 'saffron', 60),
  there('Barley There', 'barley', 'patches', 285),
  there('Purrmafrost', 'ice', 'noodle', 239),
  // C (8): Spotlight Cup
  there('Cirque du Sommeil', 'circus', 'duchess', 315, { seed: 3 }),
  there('Raining Cats', 'noir', 'domino', 1035),
  there('Needle Drop', 'needle', 'miso', 850),
  there('Fifty-Foot Kittens', 'kaiju', 'loaf', 1228, { seed: 11, near: [1.5, 0.5, 4.4, 58, 6, 1.15] }),
  // C2 (8): Moonbeam Cup
  there('Time Flies', 'time', 'biscuit', 205),
  there('Silent Pill', 'vet', 'ceviche', 1085),
  there('Planet Mewton', 'mewton', 'nebula', 960),
  there('Bad Manors', 'manors', 'duchess', 70),
  // N (4)
  shot(2, { black: true, say: 'Then it came back another way.', sayAt: 0.1 }),
  again('kitchen-b', 'meowna', 1015),
  again('cloud-b', 'nebula', 760),
  // F (8)
  again('burrow-b', 'bilbo', 150),
  again('needle-b', 'noodle', 720),
  again('ice-b', 'bjorn', 330),
  again('alley-b', 'lucky', 690),
  again('kaiju-b', 'loaf', 606, { seed: 5 }),
  again('mewton-b', 'schrody', 420),
  again('catlantis-b', 'miso', 965),
  again('yarnbow-b', 'ceviche', 1150),
  // T (4)
  shot(3, { black: true, logo: true, under: 'There and Cat Again' }),
  shot(1, { black: true, say: 'Nobody had noticed.', sayAt: 0.1 }),
];
const at = (a, b) => [a * BAR, b * BAR]; // bars of the song: I 0-4, V 4-12, V2 12-20, P 20-28, C 28-36, C2 36-44, N 44-48, D 48-56, R 56-60, F 60-68, F2 68-76, T 76-80
export const music = { id: 'homeroom', cuts: [at(0, 4), at(12, 48), at(68, 80)], gain: 0.9, sfx: 0.5, tail: 1.2 };
