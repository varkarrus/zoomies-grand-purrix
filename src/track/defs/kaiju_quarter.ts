// Fifty-Foot Kittens, houses to run through: whole quarters that stand in the road and weigh nothing, towers one had better not lean on, the fair in the stadium, and what floats at eye level round the mast.
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road, TrackKit } from '../kit.ts';
import { paint } from './kaiju_beasts.ts';
import { building, clod, slices, terrace, type Ground } from './kaiju_city.ts';
import { after, dust, hinged } from './kaiju_fall.ts';
import { FRONT, type TownPlan } from './kaiju_places.ts';
import { HOUSE, POST } from './kaiju_plan.ts';

const RAD = Math.PI / 180;
/** Where something stands `side` units right of the middle of a road, and which way the road goes there. */
const spot = (r: Road, s: number, side: number, lift = 0): { at: V3; yaw: number } => { const f = r.at(s); return { at: [f.pos.x + f.right.x * side, f.pos.y + f.right.y * side + lift, f.pos.z + f.right.z * side], yaw: Math.atan2(f.tan.x, f.tan.z) / RAD }; };

/** Letters of a street plan. Whatever has 'mug' in its name is houses, and counts as one on the slip. */
const PLAN: Record<string, string> = { a: 'mug red house', b: 'mug blue house', c: 'mug green house', t: 'mug high-rise', f: 'mug block of flats', o: 'mug office', h: 'mug town hall', s: 'fish stall', v: 'news van', T: 'tram', B: 'bus' };
export function houses(k: TrackKit): void {
  // at the measure of the town every one of these is a whole block: rows of narrow houses round a yard, on a pavement of their own. A paw goes through them as through a sandcastle
  const plate = (w: number, d: number, tint: Hex = '#b9a4c0'): void => { k.box(w, 0.05, d, paint(tint, [0, 0, 0])); clod(k, w, d); }, tree = (x: number, z: number, r = 0.15): void => { k.ball(r, { mat: 'leaf', at: [x, 0.05 + r * 1.5, z], seg: 5, solid: false }); };
  const old: [string, number][] = [['mug red house', 3], ['mug blue house', 14], ['mug green house', 29]];
  for (const [name, i] of old) k.knockKind(name, { build: () => { plate(2.1, 1.9); terrace(k, -0.98, 0.98, 0.04, 0.56, 0.62, 0.85, 1.55, i, 0.5); k.group({ rot: 180 }, () => terrace(k, -0.98, 0.98, 0.04, 0.56, 0.62, 0.85, 1.7, i + 40, 0.56)); for (const x of [-0.6, 0.05, 0.62]) tree(x, 0, 0.12); }, radius: 0.95, height: 1.9, sound: 'wood' });
  k.knockKind('mug high-rise', { build: () => { plate(2, 2); building(k, [0, 0.04, 0], 1.6, 5.1, 1.6, 5, { hue: '#d3b2e6' }); for (const r of [0, 90, 180, 270]) k.group({ rot: r }, () => slices(k, [0, 0.04, 0.8], 0, 1.5, 3.6, 7 + r, { wide: 0.8, low: 0.35, out: 0.16 })); }, radius: 0.95, height: 5.2, sound: 'wood' });
  k.knockKind('mug town hall', { build: () => { plate(3.1, 2, '#c9b6c6'); building(k, [0, 0.04, -0.1], 2.7, 0.95, 1.1, 3, { hue: '#ffe0a0', bare: true }); for (const s of [-1, 1]) { building(k, [s * 1.15, 0.04, 0.1], 0.5, 1.2, 1.3, 3, { hue: '#ffe0a0', bare: true }); k.prism(0.6, 0.35, 1.4, { mat: 'tiles', at: [s * 1.15, 1.26, 0.1], solid: false }); tree(s * 0.55, 0.75, 0.13); } building(k, [0, 0.04, 0.12], 0.56, 3.1, 0.56, 6, { hue: '#ffe0a0', bare: true }); k.cone(0.46, 1.1, { ...paint('#6fbf8a', [0, 3.2, 0.12], 45), sides: 4 }); k.box(0.02, 0.5, 0.02, paint('#ffd23f', [0, 4.2, 0.12])); for (const s of [-1, 1]) { k.cyl(0.19, 0.03, { mat: 'glow', tint: '#fff3c8', at: [0, 2.7, 0.12 + s * 0.3], rot: [s * 90, 0, 0], sides: 12, solid: false }); k.box(0.02, 0.14, 0.02, paint('#3a2342', [0, 2.7, 0.12 + s * 0.33])); k.box(0.1, 0.02, 0.02, paint('#3a2342', [0.04, 2.7, 0.12 + s * 0.33])); } }, radius: 1.3, height: 4.4, sound: 'wood' });
  // the market: rows of awnings no larger than a claw, a hall with a glass roof, and the sign of the house
  k.knockKind('fish stall', { build: () => { plate(2, 1.8, '#c6b0b4'); k.box(1.1, 0.4, 0.7, { mat: 'old', tint: '#a9d3e2', at: [0, 0.04, -0.4], solid: false }); k.cyl(0.36, 1.04, { ...paint('#8fd0dc', [0.52, 0.44, -0.4], [0, 0, 90]), sides: 10 }); for (let i = 0; i < 5; i++) k.box(0.03, 0.76, 0.76, paint('#fff4e8', [-0.52 + i * 0.26, 0.06, -0.4])); for (let i = 0; i < 15; i++) { const x = -0.8 + (i % 5) * 0.4, z = 0.18 + Math.floor(i / 5) * 0.27; k.box(0.26, 0.03, 0.17, paint(['#e8553c', '#ffd23f', '#35b6c0', '#fff4e8', '#ff8fb8'][(i * 7 + 2) % 5], [x, 0.24, z], [12, 0, 0])); k.box(0.2, 0.09, 0.1, paint('#8a6a5a', [x, 0.05, z])); } k.box(0.02, 0.9, 0.02, paint('#5a4a6a', [0, 0.4, 0.02])); k.ball(0.2, { ...paint('#ff9a3c', [0, 1.42, 0.02], 0, { scale: [1.6, 0.8, 0.4] }), seg: 7 }); k.cone(0.16, 0.24, { ...paint('#ff9a3c', [-0.46, 1.42, 0.02], [0, 0, -90]), sides: 4 }); }, radius: 0.95, height: 1.7, sound: 'wood' });
  k.knockKind('news van', { build: () => { plate(1.9, 1.9, '#8d82a4'); for (let i = 0; i < 6; i++) { const x = -0.62 + (i % 3) * 0.62, z = i < 3 ? 0.45 : -0.45, c = i === 1 ? '#e2503f' : i === 4 ? '#ffd23f' : '#ffffff'; k.box(0.2, 0.2, 0.5, paint(c, [x, 0.08, z])); k.box(0.205, 0.05, 0.46, paint('#e2503f', [x, 0.13, z])); k.box(0.18, 0.08, 0.05, paint('#4d3a6a', [x, 0.18, z + 0.24])); k.box(0.21, 0.06, 0.1, paint('#33284a', [x, 0.05, z - 0.14])); if (i % 2) { k.box(0.015, 0.5 + 0.2 * (i % 3), 0.015, paint('#5a4a6a', [x, 0.28, z - 0.1])); k.cone(0.15, 0.08, { ...paint('#ffffff', [x, 0.8 + 0.2 * (i % 3), z - 0.1], [130, 0, 0]), sides: 8 }); } } k.box(0.05, 1.5, 0.05, paint('#e0523f', [0, 0.05, 0])); k.cone(0.26, 0.14, { ...paint('#fff4e8', [0, 1.5, 0], [120, 0, 0]), sides: 9 }); }, radius: 0.9, height: 1.7, sound: 'metal' });
  k.knockKind('dish', { build: () => { k.cone(0.7, 0.9, { ...paint('#8d82ab', [0, 0, 0]), sides: 5 }); k.cyl(0.12, 1.1, { ...paint('#5a4a6a', [0, 0.4, 0]), sides: 5 }); k.cone(1.15, 0.55, { ...paint('#fff4e8', [0, 1.7, 0.15], [125, 0, 0]), sides: 14 }); k.ball(0.16, { mat: 'glow', tint: '#ff5a5a', at: [0, 2.05, 0.6], seg: 6, solid: false }); }, radius: 0.95, height: 2.2, sound: 'metal' });
}
/** A quarter of town, drawn as a plan: every line is a row across the road, the first one is met first; a letter is something to run through, a figure or a dot a gap (what is painted there: kaiju_places.ts). One cannot help meeting somebody. */
export function quarter(k: TrackKit, r: Road, from: number, rows: string[], o: { gap?: number; step?: number } = {}): void {
  rows.forEach((row, j) => [...row].forEach((c, i) => { const kind = PLAN[c]; if (!kind) return; const p = spot(r, from + j * (o.step ?? 3.4), (i - (row.length - 1) / 2) * (o.gap ?? 2.5), 0.03); k.knock(kind, p.at, { rot: p.yaw + 180 }); })); // square on their blocks, the streets between them are painted
}
/** Everything the list of places has to be run through, on the roads that wear it. */
export function settle(k: TrackKit, plan: TownPlan, roads: Record<string, Road>): void { for (const [name, r] of Object.entries(roads)) for (const p of plan[name].places) if (p.rows) quarter(k, r, p.at!, p.rows, { step: p.step }); }
export function quarters(k: TrackKit, R: { boulevard: Road; downtown: Road; terraces: Road; lineA: Road; lineB: Road; bridge: Road }): void {
  houses(k); settle(k, FRONT, { street: R.boulevard, town: R.downtown, bowl: R.terraces, span: R.bridge, line: R.lineA, lineb: R.lineB });
  for (const [x, z, i] of [[-125, 193, 0], [-120, 196, 1], [-128, 197, 2], [-114, 193.5, 0], [-109, 194, 1]]) { k.place(`crowd${i}`, { at: [x, 0, z], rot: 230, solid: false }); k.place('parsley', { at: [x + 2.4, 0, z + 2.6], rot: x * 9, solid: false }); } // they wait on the quay to see the front paws come round the bend
  for (const [x, z] of [[-117, -101], [-121, -99.4], [-119, -80], [-124, -78]]) k.knock('dish', [x, HOUSE.top, z]);
}

/**
 * Towers that have seen enough. They stand beside the kerb and tremble; whoever brushes past, or jumps against one, sends it over backwards onto its neighbours' roofs, where it stays until the race is over.
 * They have to be put up before the rows of houses, which then leave room.
 */
export function nervous(k: TrackKit, G: Ground, list: [Road, number, number, number, Hex, string][]): void {
  list.forEach(([road, s, side, h, hue, text], i) => {
    const w = 5.4, f = road.at(s), out = f.w + 1, p = (d: number): V3 => [f.pos.x + f.right.x * side * d, -0.1, f.pos.z + f.right.z * side * d], yaw = Math.atan2(f.right.x * side, f.right.z * side) / RAD, mid = p(out + w / 2); if (!G.take(mid[0], mid[2], yaw, w + 0.4, w)) throw new Error(`no room for the nervous tower '${text}'`);
    const name = `nervous ${i}`, since = after(name), zone = p(out + w / 2 - 1.2); F.remember(k, name, [zone[0], h / 2, zone[2]], [w + 1.2, h, w + 2.6], yaw);
    hinged(k, name, { at: p(out + w), yaw, angle: 77, since, delay: 0.05, dur: 1.15, sway: 1.1, build: () => {
      k.box(w, h - 1.4, w, { mat: 'tower', tint: hue, at: [0, 0, -w / 2] }); k.box(w + 0.3, 0.3, w + 0.3, paint('#fff4e8', [0, h - 1.5, -w / 2])); k.cone(w * 0.72, 1.9, { ...paint('#d9705a', [0, h - 1.2, -w / 2], 45), sides: 4 });
      k.sign({ at: [0, 4.6, -w - 0.06], rot: 180, size: [w - 0.6, 2.5], text, font: 'hand', fg: '#3a2342', bg: '#ffd23f' });
      // one worried look at the traffic
      for (const e of [-1, 1]) { k.box(1.1, 1.4, 0.12, { mat: 'glow', tint: '#fffbe0', at: [e * 1.2, h - 4.2, -w - 0.04], solid: false }); k.box(0.45, 0.6, 0.14, paint('#3a2342', [e * 1.2, h - 4, -w - 0.08])); } k.box(1, 0.35, 0.12, paint('#3a2342', [0, h - 5.3, -w - 0.05]));
    } });
    const d = p(out + w + h * 0.5); dust(k, `dust ${name}`, { at: [d[0], 0, d[2]], since, delay: 0.95, size: 2.6, n: 6, spread: [5, 0, 5] });
    k.zone('trigger', [zone[0], h / 2, zone[2]], [w + 1.2, h, w + 2.6], { rot: yaw, name: 'sfx:topple', when: (t, c) => since(t, c) < 0.3 });
  });
}

/** Strings of pennants over the terraces, and what the shops of the town have to say along the outer edge (`outer` -1 = that is on the left). */
export function fair(k: TrackKit, r: Road, outer = -1): void {
  const C: Hex[] = ['#ff4f8a', '#ffd23f', '#35d6d0', '#fff4e8', '#8f7bff'], W = 9.6, H = 9, sag = (x: number): number => H - 2.1 * (1 - (x / W) ** 2);
  k.prop('pennants', () => { for (const s of [-1, 1]) { k.cyl(0.14, H, { ...paint('#5a4a6a', [s * W, 0, 0]), sides: 5 }); k.ball(0.3, { mat: 'glow', tint: '#ffe9a0', at: [s * W, H + 0.2, 0], seg: 6, solid: false }); } k.tube([-1, -0.5, 0, 0.5, 1].map((u): V3 => [u * W, sag(u * W), 0]), 0.06, { ...paint('#5a4a6a', [0, 0, 0]), sides: 4 }); for (let i = 0; i < 13; i++) { const x = -W + 1 + i * 1.44; k.extrude([[-0.5, 0], [0.5, 0], [0, -1.25]], 0.05, paint(C[i % 5], [x, sag(x), 0])); } }, { shadow: false });
  for (let s = 46; s < 205; s += 26) { const p = spot(r, s, 0); k.place('pennants', { at: p.at, rot: p.yaw, solid: false }); }
  const ads: [string, Hex, Hex][] = [['BOX & SONS, BUILDERS', '#ffd23f', '#3a2342'], ['COLD TUNA!', '#2c5d9e', '#ffffff'], ['FLAT PACK TOWERS', '#e2503f', '#ffffff'], ['PURR FM', '#d8346a', '#fff3b8'], ['HAVE YOU SEEN MY BUS?', '#fff4dc', '#3a2342'], ['HARD HATS, HALF PRICE', '#2f9e6f', '#ffffff'], ['NAPS ARE FREE', '#4a2f6a', '#ffd23f']];
  ads.forEach(([text, bg, fg], i) => { const f = r.at(56 + i * 22), p = spot(r, 56 + i * 22, outer * (f.w + 1.15)), rot = Math.atan2(-outer * f.right.x, -outer * f.right.z) / RAD; k.group({ at: p.at, rot }, () => { k.box(9.4, 2.1, 0.24, paint('#5a4a6a', [0, 0.4, -0.16])); k.sign({ at: [0, 1.45, 0], size: [9, 1.8], text, font: 'display', fg, bg }); }); });
}

/** Round the mast: a remark in four parts on the outer kerb, people in balloons who came to look one in the eye, and the light that says that everybody is listening. */
export function eyeLevel(k: TrackKit, r: Road): void {
  const words: [number, string, Hex][] = [[46, 'DO NOT', '#ffd23f'], [62, 'LOOK', '#ffd23f'], [78, 'DOWN', '#ffd23f'], [98, 'you looked', '#fff4dc'], [120, 'HATS, 104th FLOOR', '#ffe0ea']];
  for (const [s, text, bg] of words) { const f = r.at(s), p = spot(r, s, f.w + 2.6), rot = Math.atan2(-f.tan.x - f.right.x * 0.35, -f.tan.z - f.right.z * 0.35) / RAD; k.group({ at: p.at, rot }, () => { for (const u of [-1.7, 1.7]) k.box(0.16, 3, 0.16, paint('#5a4a6a', [u, -0.9, -0.2])); k.box(5, 2.4, 0.2, paint('#5a4a6a', [0, 1.5, -0.16])); k.sign({ at: [0, 2.7, 0], size: [4.7, 2.1], text, font: text === 'you looked' ? 'hand' : 'display', fg: '#3a2342', bg }); }); }
  const B: [number, number, number, Hex, Hex][] = [[312, 45, 43, '#ff7a5a', '#fff4e8'], [70, 46, 49, '#35b6c0', '#ffe08a'], [150, 47, 55, '#ffd23f', '#e2503f'], [225, 44, 62, '#b48ae0', '#fff4e8']];
  B.forEach(([a, R, y, hue, band], i) => k.mover(`balloon ${i}`, { solid: false, motion: (t, p, q) => { p.set(POST.x + R * Math.sin(a * RAD) + Math.sin(t * 0.4 + i), y + 1.1 * Math.sin(t * 0.7 + i * 2), POST.z + R * Math.cos(a * RAD)); q.setFromAxisAngle({ x: 0, y: 1, z: 0 } as never, t * 0.15 + i); }, build: () => {
    k.ball(4, { ...paint(hue, [0, 5, 0], 0, { scale: [1, 1.12, 1] }), seg: 14 }); k.torus(3.98, 0.32, { ...paint(band, [0, 5, 0]), seg: 20, sides: 5 }); k.cyl(0.9, 1.6, { ...paint(hue, [0, -0.6, 0]), r2: 2.2, sides: 10 }); k.box(1.5, 1, 1.5, { mat: 'sisal', at: [0, -3.4, 0], solid: false }); for (const u of [-0.6, 0.6]) for (const w of [-0.6, 0.6]) k.box(0.05, 2, 0.05, paint('#5a4a6a', [u, -2.5, w]));
    for (const [u, w, c] of [[-0.35, 0.2, '#ffd46a'], [0.3, -0.1, '#5ab0c8'], [0, 0.45, '#ff7a5a']] as const) { k.cyl(0.16, 0.5, { ...paint(c, [u, -2.5, w]), sides: 5 }); k.ball(0.15, { ...paint('#ffd9b8', [u, -1.85, w]), seg: 6 }); }
  } }));
  k.sign({ at: [-114.9, 46.2, -82], rot: 90, size: [14, 4.6], text: 'ON AIR', font: 'display', fg: '#ffffff', bg: '#e02f3a', glow: 1.2 }); k.box(0.5, 5.2, 14.6, paint('#4a2f6a', [-115.25, 43.6, -82])); for (const z of [-87, -77]) k.box(0.3, 5, 0.3, paint('#5a4a6a', [-115.3, 48.4, z]));
  k.sign({ at: [-125.5, 49.3, -82], rot: [100.4, 0, -90], size: [9, 4.4], text: 'LOVELY.\nA BIT HIGHER', font: 'hand', fg: '#3a2342', bg: '#ffd23f' }); // under the road, for whoever comes up the front of the house and looks at nothing else
}
