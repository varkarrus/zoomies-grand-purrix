// NINE-VOLT ALLEY. Midnight, rain, neon. 3.6 units per metre outdoors; indoors everybody is a giant.
//
// The lap is a figure of eight on two levels, given in map coordinates (u right, v up, so x = -u and z = v; see alley_city.ts). Lap 1365, about 36 s at 150 cc.
//   s    0  market square, finish line at v -72, u 0 north; over the red bridge UNDER the fish (y 0)         [wide, fast: the whole city hangs above you]
//   s  120  hotel corner (r 26), alley v 90 east                                                             [items; three ways up lie side by side]
//   s  214  three flights of fire escape (iron, carpet, planks), two leaps across the street (y 0 to 33)     [climbing, tricky]
//   s  400  round the wet roofs under the moon (r 28, r 28), up a ramp: the longest leap of the lap (45), over to the tin roofs, v 0 west (y 33, 32)   [calm, then not; three gates, the fish ahead]
//   s  654  leap onto the tail of THE NEON FISH, along its back through the ribs of its fin (y 31), out of its mouth
//   s  844  in through the window of the noodle bar, along the counter (y 20), left past the stove: tick, tock, the middle is always free
//   s 1019  out of the hatch, under the railway, down into the street (y 0), left (r 32)
//   s 1111  taxi street v -150 east: between them, or over their roofs (each carries an item box); left (r 30) under the railway into the market
//
// Other ways, all of them edged in cyan (the race is pink). Gains between split and merge at 150 cc, skill 0.95, average of ten laps:
//   scratch    hotel > first flight      wall-run on a scratching board, the first lesson                                             0.6 s
//   shaft      fork > roofs              the street below the stairs, then six kicks up between two walls                             0.8 s
//   paw        bridge > second flight    onto the waving paw of the lucky cat, across the cat's roof                                  1.5 s
//   billboard  tin roofs > bar corner    SCRATCH & WIN: slide, two hoardings with a bounce on a net between them, a rice cake         1.1 s
//   tightrope  tin roofs > landing       HIGH ROAD: trampoline, power line, three straw hats, a tray, the hood over the stove         2.1 s
//   wok        stove > last corner       tossed out of the hatch onto the roofs next door, past the karaoke bar                       1.7 s
//   steam      landing > gate            glide into a gust (they blow in turn), along the gallery, round the corner                   0.9 s
//   rails      hatch > last corner       BIRDS ONLY, with a feather: up onto the railway, across the tracks, onto the same roofs      1.1 s
//   floor      window > landing          no short cut: the way out for whoever falls off the counter
// A feather (up 13.6) has been tried every seven units of the lap. Two more places where it pays: in the market it hops along the net under the belly of the fish; at its mouth it flies in over the customers and onto their hats
// (hence the tall window). Keep the belly slick, or cats climb into the fish.
// Last lap: power surge (alley_dress.ts). 9000 VOLT ALLEY; hoops of light chase the cats down both streets, lightning jumps from house to house, and the fish wakes up and swims, swishing its tail (alley_fish.ts).
//
// Files: alley_city (ground, houses, stairs, shaft, railway), alley_fish (fish, pond, net, hoardings, lucky cat), alley_bar (noodle bar), alley_street (market, taxis, steam, gallery, karaoke),
// alley_signs (sign helpers, skyline), alley_dress (what stands and hangs about, place by place), alley_goodies (items, kibble, boost pads, tour).
// Pure show, nothing in them is solid: alley_guests (people and kitchen wall of the noodle bar), alley_screen (the kitten that hunts taxis), alley_cab (taxis; only the old ramp shape is solid), alley_train (last train, airship),
// alley_shows (rooftop cinema, catwalk), alley_life (pond, painted roofs, landings, things to push over, greenhouse), alley_clay (soft shapes and the few materials all of these share).
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { alleyMats, arc, BLOCK, city, climb, fireEscapes, FLIGHTS, ground, KICKER, N, node, P, railway, RAILS, ROOF, SHAFT, TOP, W } from './alley_city.ts';
import { backV, backY, bridgeY, bubbles, fish, fishMats, luckyCat, netY, pond, WIRE } from './alley_fish.ts';
import { barMats, barNodes, BENCH, HAT, HATS, HOOD, MOCHI, noodleBar, TRAY, WOK } from './alley_bar.ts';
import { alley, DECK, gallery, GALLERY, galleryNodes, karaoke, lane, LINE, market, steam, streetMats, taxis, VENTS, VENT_V } from './alley_street.ts';
import { alleySide, catRoof, dressMats, escapes, gantry, landing, moonRoofs, powerSurge, square, taxiSide, tinRoofs, trainRoofs } from './alley_dress.ts';
import { goodies } from './alley_goodies.ts';
import { signMats, SKYLINE } from './alley_signs.ts';
import { cabMats } from './alley_cab.ts';
import { clayMats } from './alley_clay.ts';
import { screen, screenMats } from './alley_screen.ts';
import { airship, train, trainMats } from './alley_train.ts';
import { catwalk, cinema, showMats } from './alley_shows.ts';
import { landings, pondLife, pushables, roofGarden, tinPaint } from './alley_life.ts';

export const track: TrackDef = {
  info: INFO.alley,
  build() {
    const k = new TrackKit(INFO.alley, {
      sky: { top: '#150b34', mid: '#5a2a7c', bottom: '#2a1748', clouds: { color: '#4a2a78', shadow: '#1d1040', amount: 0.42, style: 'streaks' }, disc: { dir: [-1, 0.27, 0.01], size: 0.15, color: '#ffd98a', glow: 0.6, kind: 'cateye' }, glsl: SKYLINE }, fog: { color: '#43246b', near: 60, far: 460, max: 0.8 },
      sun: { dir: [0.35, 0.8, -0.5], color: '#a8b8ff', intensity: 0.42, shadow: '#2a1a5c', shadowStrength: 0.5 }, ambient: { sky: '#8f78e0', ground: '#ff6fa8', intensity: 0.6 },
      shade: { rim: 0.5, rimColor: '#ff9adf', hatchStrength: 0.16 }, ink: { color: '#130a28', glow: 0.18 }, bloom: { strength: 0.85, threshold: 0.9, radius: 0.8 }, grade: { exposure: 1.08, contrast: 1.08, saturation: 1.15, vignette: 0.3, paper: 0.2, chroma: 0.12 },
      ambientFx: [{ kind: 'rain', amount: 0.8, color: '#b9c8ff' }],
    });
    alleyMats(k); fishMats(k); barMats(k); streetMats(k); signMats(k); dressMats(k); clayMats(k); screenMats(k); cabMats(k); trainMats(k); showMats(k); k.mat('steelTrain', { color: '#c9d2ea', spec: 0.8 }); k.mat('trainGlass', { color: '#ffe9b0', emissive: 0.7 });
    ground(k); city(k); fireEscapes(k); railway(k); pond(k); fish(k); bubbles(k); luckyCat(k); noodleBar(k); market(k); alley(k); taxis(k); steam(k); gallery(k); karaoke(k);
    square(k); alleySide(k); escapes(k); moonRoofs(k); tinRoofs(k); catRoof(k); landing(k); trainRoofs(k); taxiSide(k); gantry(k); powerSurge(k); screen(k); train(k); airship(k); cinema(k); catwalk(k); pondLife(k); tinPaint(k); landings(k); pushables(k); roofGarden(k);

    k.rail(WIRE, { mat: 'cyan', r: 0.16 }); k.bouncePad(P(103, 32, -10), { r: 3, power: 31 });
    k.start(P(0, 0, LINE), N, { width: 13 }); goodies(k);

    // ---- the race
    const flight = (i: number, v0: number, v1: number) => [0, 6, 14, 22, 30].map((d) => node(FLIGHTS[i].u + d, FLIGHTS[i].y + climb(d), v0 + ((v1 - v0) * d) / 30, 5.5, d === 14 ? { tag: `flight${i + 1}` } : {}));
    const fishBack = [58, 46, 34, 22, 10, -2, -14, -26, -38, -50].map((u) => (u === 34 || u === 22 ? node(u, backY(u), backV(u) + 1.7, 3) /* past the root of the fin, not over it */ : node(u, backY(u), backV(u), u > 50 ? 6 : 3.6)));
    const start = [node(0, 0, LINE, 8), node(0, 0, -58, 8), node(0, 0, -43, 8), node(0, 0, -27, 8, { tag: 'bridge' })], corner = [node(-2, 0, 28, 8), node(-3, 0, 48, 8), ...arc(23, 64, 26, 270, 360, 0, 7.5, 4).map((n, i) => (i === 4 ? { ...n, tag: 'hotel' } : n)), node(40, 0, 90, 7), node(60, 0, 89, 7, { tag: 'fork' }), node(74, 0, 91, 6.5)];
    const kick = (u: number): number => (KICKER.h * (KICKER.u - u)) / (KICKER.u - KICKER.end);
    const roofs = [...arc(232, 66.5, 28, 15, 90, ROOF, 7.5, 3), node(260, ROOF, 47, 7.5), ...arc(232, 28, 28, 90, 180, ROOF, 7.5, 4), node(214, ROOF, 0, 7.5), node(203, ROOF, 0, 7.5, { tag: 'join' }), node(KICKER.u, ROOF, 0, 7.5), node(190, ROOF + kick(190), 0, 7, { jump: 'hold' })];
    const tin = [...[[181, 40.4, -0.4], [171, 42.6, -1.2], [161, 38.6, -3]].map(([u, y, v]) => node(u, y, v, 7, { air: true })), node(152, 32, -4.6, 7), node(138, 32, -3, 7, { tag: 'tin' }), node(122, 32, 0, 7), node(106, 32, 0, 7), node(88.5, 32, 0, 6.5, { jump: 'hold' })];
    const street = [node(-198, 0, -100, 8, { tag: 'landing' }), node(-198, 0, -110, 8), ...arc(-166, -118, 32, 270, 180, 0, 8, 4, { tag: 'vents' }), node(-140, 0, -150.1, 9), node(-110, 0, -150.1, 9), node(-80, 0, -150.1, 9), node(-54, 0, -150.1, 9, { tag: 'taxi' }), ...arc(-30, -120, 30, 180, 90, 0, 8, 4).map((n, i) => (i === 3 ? { ...n, tag: 'last' } : n)), node(0, 0, -106, 8), node(0, 0, -92, 8, { tag: 'gate' })];
    k.main([...start, node(0, bridgeY(-10), -10, 7.5), node(0, bridgeY(10), 10, 7.5), ...corner, ...flight(0, 94.5, 94), node(122.5, 11, 92, 5.5, { jump: 'hold' }), node(141, 11, 86.4, 5.5), ...flight(1, 85.5, 86.2), node(183.6, 22, 88, 5.5, { jump: 'hold' }), node(204, 22.1, 93.6, 5.5), ...flight(2, 94.5, 94.5).slice(1), ...roofs, ...tin, ...fishBack, node(-60, backY(-60), 0, 3.6, { jump: 'hold' }), ...barNodes(), node(-200.2, TOP, -61, 5, { tag: 'hatch' }), node(-200, TOP, -64.5, 5, { jump: 'hold' }), ...[[-199.8, 23.6, -72.5], [-199.3, 22.6, -82], [-198.7, 15.6, -91]].map(([u, y, v]) => node(u, y, v, 6, { air: true })) /* the arc of a real leap, or the tracker takes leapers for birds */, ...street]);
    lane(k, [node(0, 0, -100, 8), node(0, 0, -83, 8), node(0, 0, -66, 8)], 'lane'); lane(k, [node(0, 0, -66, 8), node(0, 0, -44, 8), node(0, 0, -25.8, 8)], 'laneCobble'); lane(k, [node(-1.9, 0, 25.6, 8), ...corner, node(83, 0, 94.5, 6.5)], 'lane'); lane(k, [node(232.6, ROOF, 94.5, 7.5), ...roofs.slice(1, -1)], 'laneRoof'); lane(k, [node(-198, 0, -67.5, 8), ...street.slice(0, -2), node(0, 0, -100, 8)], 'lane');

    // ---- other ways round
    const alt = k.alt.bind(k);
    alt('scratch', { from: 'hotel', to: 'flight1', weight: 0.5, skill: 0.25 }, [node(28, 0, 94, 3), node(36, 0, 97.2, 3, { jump: 'hold' }), node(47, 4.6, 98.9, 2, { wall: 'L' }), node(76, 5, 98.9, 2, { jump: 'hold' }), node(97, climb(13), 95.6, 4)]);
    // up the shaft instead of the fire escapes: along the street below them, then kick
    const { u: su, a: sa, gap } = SHAFT, A = sa + 0.6, B = sa + gap - 0.6; const kicks = [9, 13.3, 17.6, 21.9, 26.2, 30.5];
    alt('shaft', { from: 'fork', to: 'join', weight: 0.45, skill: 0.4 }, [
      node(84, 0, 85, 4), node(100, 0, 83.5, 4), node(150, 0, 83.5, 4), node(190, 0, 83.5, 4), ...arc(202, 63.5, 20, 0, 90, 0, 4, 4), node(su, 0, 50, 3.5), node(su, 0, 41.5, 3, { jump: 'hold' }), node(su, 0, 36.6, 3, { jump: 'hold' }) /* once more for whoever comes round the corner askew */, node(su, 3.6, A, 3.5, { climb: true }), node(su, kicks[0], A, 3.5, { jump: 'hold' }),
      ...kicks.slice(1).flatMap((y, i) => [node(su, y - 1.3, i % 2 ? A : B, 3.5, { climb: true }), node(su, y, i % 2 ? A : B, 3.5, { jump: 'hold' })]), node(su, ROOF, 24, 3), node(su - 2, ROOF, 17, 5), node(su - 9, ROOF, 6, 5),
    ]);
    // the lucky paw: off the bridge, up to the roof, across it, and in at the second flight
    alt('paw', { from: 'bridge', to: 'flight2', weight: 0.35, skill: 0.45 }, [
      node(2.5, bridgeY(-15), -15, 3), node(9.8, 2.66, 0.5, 2.5, { jump: 'hold' }), node(17, 5, 12.6, 2.5), node(20.2, 5, 17.2, 2.5, { jump: 'hold' }), node(22, BLOCK, 42, 3), node(29, BLOCK, 53, 3.5), node(42, BLOCK, 61, 4), node(76, BLOCK, 66, 5), node(104, BLOCK, 67, 5), node(116, BLOCK, 70.6, 4), node(125, BLOCK, 75.8, 3.5), node(129.6, BLOCK, 78.7, 3, { air: true }), node(144, 11.1, 85, 4), // well clear of the corner of the next house: whoever brushed it ran along the wall and kicked off over the stairs
    ]);
    // the low road: slide down to the hoardings, run along both, in at the side window, and a rice cake throws you up onto the counter
    alt('billboard', { from: 'tin', to: 'corner0', weight: 0.45, skill: 0.35 }, [
      node(131, 32, 9, 4), node(121, 31.4, 16, 4), node(105, 28, 21.6, 3), node(87.5, 24.3, 23.4, 3, { air: true }), node(76, 21.5, 24.4, 2, { wall: 'R' }), node(29.5, 20.6, 24.4, 2, { air: true }), node(6, netY(23), 23, 3, { air: true }), node(-24, 11.4, 24.4, 2, { wall: 'R' }), node(-60, 11.4, 24.4, 2, { jump: 'hold' }),
      node(-82, BENCH, 20, 3), node(-96, BENCH, 17.6, 4), node(-MOCHI[0], BENCH + 1.6, MOCHI[2], 3, { air: true }), node(-129, TOP, 6.6, 3), node(-145, TOP, 2.6, 4),
    ]);
    // the high road: bounce onto the power line, then from hat to hat
    alt('tightrope', { from: 'tin', to: 'landing', weight: 0.35, skill: 0.5 }, [
      node(122, 32, -6, 4), node(112, 32, -9.5, 3), node(104, 32.3, -10, 2, { air: true }), node(85, 39.2, -14.6, 1, { rail: true }), ...WIRE.slice(2, -1).map(([x, y, z]) => node(-x, y + 0.16, z, 1, { rail: true })), node(-73.5, 36.2, -15, 1, { jump: 'hold' }),
      ...HATS.flatMap((u) => [node(u + 3, HAT + 0.3, -15.5, 2.5), node(u - 1, HAT + 0.3, -15.5, 2.5, { air: true })]), node(TRAY + 4, HAT, -15.2, 2.5), node(TRAY - 7, HAT, -17, 2.5, { air: true }), node(-189.5, HOOD.y, -23.5, 3.5), node(-197, HOOD.y, -31, 4), node(-200.4, HOOD.y, -40, 4), node(-200.4, HOOD.y, -50.6, 4, { air: true }), node(-199, 0, -88, 5),
    ]);
    // stir-fried cat: the wok throws you out of the hatch, over the corner and onto the roofs
    const nextDoor = [node(-142, DECK, -113, 4), node(-121, DECK, -115, 4), node(-100, DECK, -117.5, 4), node(-90, DECK, -122, 4), node(-80, DECK, -129.5, 3.5, { jump: 'hold' }), node(-45, 0, -143.4, 4), ...arc(-30, -120, 23.4, 180, 128, 0, 4, 3)];
    alt('wok', { from: 'stove', to: 'last', weight: 0.35, skill: 0.4 }, [node(-197.4, TOP, -48, 2.5), node(-WOK[0], TOP + 1.2, WOK[2], 2.5, { air: true }), node(-179.5, DECK, -86, 4), node(-172, DECK, -98, 4), node(-159, DECK, -109, 4), ...nextDoor]);
    // BIRDS ONLY: out of the hatch and UP, by feather; grab the mat, vault onto the railway, trot across the tracks and drop onto the same roofs
    const up = (d: number, y: number) => node(-200.2, y, -61 - d, 3, { air: true }), track = RAILS + 3.5;
    alt('rails', { from: 'hatch', to: 'last', needs: 'feather', weight: 0.9, skill: 0.2 }, [
      up(0.5, TOP), up(7, 26.4), up(14, 31), up(19, 33), node(-200, 33.4, -82.6, 3, { climb: true }), node(-200, track, -83.8, 3), node(-197.6, track, -90, 3.5), node(-191.5, track, -96.4, 3, { air: true }), node(-166, DECK, -109.5, 4), ...nextDoor,
    ]);
    // a lift from the steam, along the gallery and round the corner
    alt('steam', { from: 'vents', to: 'gate', weight: 0.4, skill: 0.3 }, [node(-196.6, 0, -125.5, 4), node(-190, 0, -134.6, 4), node(-179, 0, -139.4, 4), node(VENTS[0] - 20, 0, VENT_V - 0.2, 3, { jump: 'glide' }), ...galleryNodes(3.2)]);
    // whoever falls off the counter leaves by the delivery door
    alt('floor', { from: 'window', to: 'landing', weight: 0 }, [node(-100, TOP, 1.8, 3), node(-112.8, TOP, -0.2, 2.6), node(-119.4, TOP, -3.2, 2.2), node(-126.6, TOP, -7.5, 2, { air: true }), node(-129, TOP - 3, -8.8, 2, { air: true }), node(-132, 0.6, -8.8, 4), node(-154, 0.6, -8.8, 4), node(-170, 0.6, -9.6, 4), node(-180, 0.6, -14, 4), node(-184.6, 0.6, -24, 4), node(-184.4, 0.6, -38, 4), node(-193, 0.6, -52, 4), node(-195, 0, -72, 4)]); // close to the counter's front, where people land: a rescue way further off would not know them

    return k.killBelow(-22).finish();
  },
};
