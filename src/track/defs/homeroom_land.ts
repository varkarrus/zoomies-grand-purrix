// HOMEROOM STRETCH, part 8: the ground, the sea the start street comes from, more town, and everything too far away to matter except to the eye.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, CROSS_Z, fence, flat, GREY, HILL_EDGE, INK, RED, ROSE, slab, WHITE, Y, type XZ } from './homeroom_plan.ts';
import { farSakura, sakura } from './homeroom_river.ts';
import { hip } from './homeroom_town.ts';

/** The mountain at the end of every postcard of this town. It has ears; nobody remembers building them. */
function mountain(k: TrackKit): void {
  k.mat('mountain', { color: '#8fb6dc', ink: 0.5, glsl: 'float h = wpos.y, r = noise(vec2(atan(n.z, n.x)*9., h*.02)); albedo = mix(vec3(.50,.70,.72), vec3(.56,.66,.86), smoothstep(20., 90., h)); albedo = mix(albedo, vec3(1.,.98,1.), smoothstep(-3., 3., h - 128. - 26.*r)); albedo *= .97 + .05*noise(wpos.xz*.04);' });
  k.deco(() => { const at: V3 = [-150, -8, -760]; k.lathe([[300, 0], [210, 38], [140, 88], [92, 134], [60, 172], [44, 184], [0, 178]], { mat: 'mountain', at, sides: 40 }); for (const q of [-1, 1]) k.cone(30, 52, { mat: 'mountain', at: [at[0] + q * 46, 160, at[2]], rot: [0, 0, -q * 14], sides: 5 }); });
}
/** Round green hills in a ring behind the houses, some of them pink. */
function hills(k: TrackKit): void {
  k.deco(() => { const H: [number, number, number, number][] = [[-300, 40, 90, 46], [-330, 150, 80, 36], [-290, -90, 100, 58], [-262, -200, 70, 40], [310, 20, 95, 52], [330, 140, 84, 38], [290, -110, 90, 50], [250, -210, 84, 44], [120, -330, 120, 40], [-60, -400, 130, 44], [-240, -360, 120, 52]];
    H.forEach(([x, z, r, h], i) => { k.ball(r, { mat: 'lawn', tint: i % 2 ? '#d8f0d0' : WHITE, at: [x, -4, z], squash: h / r, seg: 22 }); for (let j = 0; j < 5; j++) { const a = j * 1.3 + i, d = r * (0.25 + 0.13 * j); farSakura(k, x + Math.sin(a) * d, -5 + h * Math.sqrt(1 - (d / r) ** 2), z + Math.cos(a) * d, i + j, 1.5); } }); });
}
function sea(k: TrackKit): void {
  k.box(1100, 1, 620, { mat: 'water', at: [0, -4, 482] }); k.box(520, 3, 4, { mat: 'block', at: [0, -1.6, 171] });
  k.deco(() => { // a red gate that stands in the water, islands, a lighthouse with whiskers
    const at: V3 = [30, -4, 268]; for (const q of [-1, 1]) k.cyl(2.4, 34, { mat: 'gloss', tint: '#e2503f', at: [at[0] + q * 17, at[1], at[2]], r2: 2, sides: 12 }); k.box(52, 3, 4, { mat: 'gloss', tint: '#e2503f', at: [at[0], at[1] + 34, at[2]] }); k.box(56, 1.8, 5, flat(INK, [at[0], at[1] + 37, at[2]])); k.box(38, 2.4, 3, { mat: 'gloss', tint: '#e2503f', at: [at[0], at[1] + 26, at[2]] });
    for (const [x, z, r] of [[-190, 330, 46], [210, 380, 60], [120, 470, 40]] as const) { k.ball(r, { mat: 'lawn', at: [x, -8, z], squash: 0.42, seg: 18 }); for (let i = 0; i < 4; i++) farSakura(k, x + (i - 1.5) * r * 0.36, -8 + r * 0.38, z, i, 1.4); }
    k.cyl(6, 34, { mat: 'wall', tint: WHITE, at: [210, 14, 380], r2: 4, sides: 16 }); for (let i = 0; i < 2; i++) k.cyl(5.7 - i * 0.6, 6, flat(RED, [210, 20 + i * 12, 380], { r2: 5.2 - i * 0.6, sides: 16 })); k.cyl(4.6, 5, { mat: 'glow', tint: '#fff0b0', at: [210, 48, 380], sides: 12 }); k.cone(6, 6, flat(RED, [210, 53, 380], { sides: 12 }));
  });
}
/** More of the town than anybody needs, so that it never ends where one can see it. */
function suburbs(k: TrackKit): void {
  const out: [string, number, number, number][] = []; let n = 0;
  for (const [x0, x1, z0, z1] of [[-232, -140, -60, 150], [180, 244, -90, 150], [132, 168, -96, -30]] as const) for (let x = x0; x <= x1; x += 32) for (let z = z0; z <= z1; z += 30) { n++; if (n % 7 === 3) continue; out.push([n % 9 === 5 ? 'flats' : `far${(n * 5) % 4}`, x + ((n * 7) % 5) - 2, z + ((n * 3) % 5) - 2, (n % 4) * 90]); }
  for (const [name, x, z, r] of out) k.place(name, { at: [x, 0, z], rot: r });
  for (const [x, z] of [[-140, 96], [-98, 82], [-68, 16], [-100, -24], [-60, -30], [-40, 100], [84, 84], [110, 84], [122, 8], [138, 86], [84, 30], [-34, 80], [-36, 46]] as XZ[]) sakura(k, x, 0, z, Math.abs(x), 0.8);
}
/** The mouth of a tunnel for the tram: a round hole in a wall of stone, looking at +z, to be put 0.7 in front of the wall it leads into. `wide`: for a tram that comes out at an angle. */
function mouth(k: TrackKit, at: V3, rot: number, wide = 1): void {
  k.group({ at, rot, scale: [wide, 1, 1] }, () => k.deco(() => { const o: XZ[] = [[-9, -1], [-9, 15], [9, 15], [9, -1], [5, -1], [5, 7.5]]; for (let i = 1; i < 10; i++) { const a = (i / 10) * Math.PI; o.push([Math.cos(a) * 5, 7.5 + Math.sin(a) * 5]); } o.push([-5, 7.5], [-5, -1]); k.extrude(o, 2, { mat: 'retain', at: [0, 0, 0] }); k.box(20, 1.4, 3, flat(CREAM, [0, 15, 0])); k.box(10.4, 13, 0.4, flat('#2a2440', [0, -0.6, -0.3])); }));
}
/** What the tram comes out of in the east: a department store with a hole in it. */
function store(k: TrackKit): void {
  k.box(60, 62, 46, { mat: 'wall', tint: '#e9d6ee', at: [160, 0, CROSS_Z], grad: 0.15 }); hip(k, 63, 49, 9, 34, { mat: 'tiled', tint: '#5a78a8', at: [160, 62, CROSS_Z], top2: 20 }); mouth(k, [129.3, 0.4, CROSS_Z], -90);
  k.sign({ at: [129.8, 46, CROSS_Z], rot: -90, size: [38, 13], text: 'MEWTSUKOSHI', fg: WHITE, bg: ROSE, border: WHITE }); k.deco(() => { for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) k.box(0.5, 5, 4.6, { mat: 'glow', tint: f === 1 ? '#ffe9bd' : '#cdefff', at: [129.8, 19 + f * 7, CROSS_Z - 17 + i * 6.8] }); k.ball(9, { mat: 'gloss', tint: RED, at: [150, 88, CROSS_Z], seg: 16 }); k.cyl(0.3, 18, flat(GREY, [150, 66, CROSS_Z], { sides: 5 })); });
}

export function land(k: TrackKit): void {
  slab(k, [[-262, 172], [262, 172], [262, -290], [48, -290], [48, -197], [-262, -197]], -8, 0, { mat: 'retain', top: 'ground' }); slab(k, [[-460, -260], [-262, -300], [-262, 200], [-460, 200]], -8, -0.4, { mat: 'lawn' }); slab(k, [[262, -300], [460, -300], [460, 200], [262, 200]], -8, -0.4, { mat: 'lawn' });
  mountain(k); hills(k); sea(k); store(k); mouth(k, [62.7, 0.4, -131.2], 90); mouth(k, [20, 0.8, -146.7], 180, 1.8); mouth(k, [-91.6, -0.4, -154.2], 84);
  // nobody needs to go further out than this
  fence(k, [[-160, 0, 168], [160, 0, 168], [160, 0, -96]], 30); fence(k, [[128, 0, -106], [128, 0, -186], [118, 0, -190]], 30); fence(k, [[-160, 0, 168], [-160, 0, -90], [-196, 0, -100], [-196, 0, -196]], 30); fence(k, [[HILL_EDGE - 78, Y.hill, -88], [HILL_EDGE - 78, Y.hill, HILL_EDGE]], 20);
}
/** Called once houses and trees are defined. */
export function further(k: TrackKit): void { suburbs(k); }
