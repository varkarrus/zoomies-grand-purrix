// Needle Drop, the nine buttons on the mixer: what one lands on, and what can be read off them.
//
// Rows are the parts of the song (drums, band, tune), columns are who plays them. The button whose version is playing is lit, the other two of its row are dim, and while the crossfader has the song in the house none of the row is.
// Only people play them. The session knows who that is and leaves in ctx.fired what they did: 'by people:<zone>' and 'by robots:<zone>' = when somebody last came into that zone, 'flash:<zone>' = the same, but twice a second at most,
// 'at:<zone>' = how far a fader is pushed. Whoever presses last wins, whichever half of the screen they have; a repeat presses the same buttons again.
// None of it is solid: what a cat bounces off is a block of its own that never moves, and no race depends on who is watching.
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { MIXER, PADS, beats } from './needle_plan.ts';

export type Version = 'funk' | 'cats' | 'chip';
const LAYERS = ['drums', 'music', 'lead'] as const, COLUMNS: [Version, string][] = [['funk', '#ff9a2b'], ['cats', '#ff3dc4'], ['chip', '#41e07a']]; const COLOURS = COLUMNS.map((c) => c[1]);
const zone = (layer: string, v: Version): string => `my-music:${layer}:${v}`, HOUSE = 'by people:fader:all:house', AT = 'at:fader:all:house', NEVER = -1e6, LONG = 9;
const pressed: Record<string, Record<Version, string>> = Object.fromEntries(LAYERS.map((l) => [l, Object.fromEntries(COLUMNS.map(([v]) => [v, `by people:${zone(l, v)}`])) as Record<Version, string>]));
const when = (c: MotionContext, key: string): number => c.fired?.[key] ?? NEVER;
/** How far the song has been faded to house since `then`. */
const housed = (c: MotionContext, then: number): number => (when(c, HOUSE) > then ? c.fired![AT] ?? 0 : 0);

/** How much of what is heard in this row comes from that button, 0 to 1. A song begins with its first version. */
function share(t: number, c: MotionContext, layer: string, v: Version): number {
  let on: Version = 'funk', last = NEVER, was: Version | null = null, before = NEVER;
  for (const [x] of COLUMNS) { const at = when(c, pressed[layer][x]); if (at > last) { if (last > NEVER || on !== x) { was = on; before = last; } on = x; last = at; } else if (at > before) { was = x; before = at; } }
  const k = last === NEVER ? 1 : F.ease(0, 0.16, t - last); return v === on ? k * (1 - housed(c, last)) : v === was ? (1 - k) * (1 - housed(c, before)) : 0;
}
/** Down at once, back with a little too much spring. */
const sunk = (a: number): number => (a < 0 || a > 0.9 ? 0 : a < 0.07 ? a / 0.07 : Math.exp(-(a - 0.07) * 6.5) * Math.cos((a - 0.07) * 13));

/** `S` = from one button to the next. The state of all nine comes out of the matrix texture of the movers: x = lit, y = seconds since the flash, z = since a robot was on it; the tenth row has the beat. */
const paint = (first: number, S: number): { pars: string; glsl: string } => ({
  pars: `uniform highp sampler2D uRigid;
vec3 button(int i){ int row = ${first} + i; ivec2 p = ivec2((row & 255)*3, row >> 8); return abs(vec3(texelFetch(uRigid, p, 0).w, texelFetch(uRigid, p + ivec2(1, 0), 0).w, texelFetch(uRigid, p + ivec2(2, 0), 0).w)); }`,
  glsl: `{ float col = floor(uv.x/${S.toFixed(2)} + .5), row = floor(uv.y/100. + .5); vec2 q = vec2(uv.x - col*${S.toFixed(2)}, uv.y - row*100.); int r = int(row)*3; vec3 me = button(r + int(col)), c = albedo;
  float edge = ${(S / 2 - 0.6).toFixed(2)} - max(abs(q.x), abs(q.y)), z = fwidth(edge) + .04, far = length(q), flash = exp(-3.4*me.y)*step(me.y, 8.), robot = exp(-2.6*me.z)*step(me.z, 8.);
  float ring = 0.; for (int i = 0; i < 3; i++) { float a = button(r + i).y, R = 2. + 62.*a; ring = max(ring, smoothstep(2.4, .5, abs(length(vec2(uv.x - float(i)*${S.toFixed(2)}, q.y)) - R))*smoothstep(.62, .2, a)); }
  float b = button(9).x, wave = smoothstep(1.1, .3, abs(far - 1.5 - 9.*b))*smoothstep(1., .45, b)*me.x; // the one that plays breathes with every second beat
  float frame = smoothstep(.55 + z, .55, edge), line = smoothstep(.55, .55 + z, edge)*smoothstep(1.15 + z, 1.15, edge);
  float level = mix(.30, 1.16, me.x) + .34*flash + .10*robot*(1. - me.x) + .16*wave;
  vec3 lit = mix(c, vec3(1., .97, .9), .20*me.x + .22*flash); albedo = lit*level; albedo = mix(albedo, c*mix(.62, 1.5, me.x), line); albedo *= 1. - .45*frame;
  albedo = mix(albedo, mix(c, vec3(1., .98, .92), .62)*1.35, ring*.62); if (n.y < .5) albedo = c*mix(.2, .72, me.x); }`,
});

/** The nine of them. `back`: for whoever comes from the other side. `pace`: how fast the clock of this side runs that the motions are given. */
export function pads(k: TrackKit, o: { words?: string[][]; back?: boolean; pace?: number; colours?: string[] } = {}): void {
  const s = PADS.size, half = s / 2 - 0.6, H = PADS.y + 0.04 /* the knobs beside them are as high as the buttons are solid */, pace = o.pace ?? 1, words = o.words ?? [['KICK', 'MEOW', '8 BIT'], ['BASS', 'CHOIR', 'CHIP'], ['SAX', 'PURR', 'BLIP']], place = (r: number, c: number): V3 => [PADS.x + (1 - c) * s, MIXER.y, PADS.z0 + (r + 0.5) * s]; let first = -1;
  LAYERS.forEach((layer, r) => COLUMNS.forEach(([v], c) => {
    const p = place(r, c), name = zone(layer, v); k.box(half * 2, PADS.y, half * 2, { mat: 'lamp', at: p, surf: { type: 'bounce', power: PADS.power }, only: 'collision' });
    k.zone('trigger', [p[0], p[1] + 0.4, p[2]], [s - 1, 1.4, s - 1], { name }); // as low as that: whoever flies over a button has not pressed it
    const flash = `flash:${name}`, robots = `by robots:${name}`, slot = k.mover(`says ${name}`, { solid: false, castShadow: false, motion: (t, q, a, x) => { a.identity(); const now = t / pace, since = (key: string): number => Math.min(LONG, Math.max(0, now - when(x, key))); q.set(share(now, x, layer, v), since(flash), since(robots)); }, build: () => {} }); if (first < 0) first = slot + 1;
  }));
  k.mover('says the beat', { solid: false, castShadow: false, motion: (t, q, a, x) => { a.identity(); const b = beats(t, x) / 2; q.set(b - Math.floor(b), 0, 0); }, build: () => {} });
  k.mat('button', { color: '#ffffff', shade: 'glow', scale: 1, ...paint(first, s) });
  LAYERS.forEach((layer, r) => COLUMNS.forEach(([v], c) => {
    const p = place(r, c), name = zone(layer, v), flash = `flash:${name}`, tint = (o.colours ?? COLOURS)[c] as Hex, text = words[r][c], turn: V3 = [-90, o.back ? 0 : 180, 0], at = (y: number): V3 => [0, y, o.back ? -2.4 : 2.4], cap = G.shape(), U = c * s, V = r * 100, h = half;
    G.quad(cap, [-h, H, h], [h, H, h], [h, H, -h], [-h, H, -h], [U + h, V + h, U - h, V - h]);
    for (const [x0, z0, x1, z1] of [[-h, h, h, h], [h, h, h, -h], [h, -h, -h, -h], [-h, -h, -h, h]]) G.quad(cap, [x0, 0, z0], [x1, 0, z1], [x1, H, z1], [x0, H, z0], [U, V, U, V]);
    const height = (t: number, x: MotionContext): number => p[1] - (H - 0.08) * Math.max(-0.4, sunk(t / pace - when(x, pressed[layer][v])));
    k.mover(name, { solid: false, castShadow: false, motion: (t, q, a, x) => { a.identity(); q.set(p[0], height(t, x), p[2]); }, build: () => { k.add(cap, { mat: 'button', tint, solid: false }); k.sign({ at: at(H + 0.06), rot: turn, size: [11, 5], text, font: 'display', fg: '#2a1048' }); } });
    // its name lights up when somebody lands on it
    k.mover(`${name} name`, { solid: false, castShadow: false, motion: (t, q, a, x) => { a.identity(); const g = t / pace - when(x, flash); q.set(p[0], g >= 0 && g < 0.7 ? height(t, x) : -400, p[2]); }, build: () => { k.sign({ at: at(H + 0.13), rot: turn, size: [11, 5], text, font: 'display', fg: '#ffffff' }); } });
  }));
}
/** Painted on the slab, where the crossfader is: lit as long as at least one row plays house. */
export function houseOn(k: TrackKit, o: { at: V3; rot: V3; size: [number, number] }): void {
  const last = (c: MotionContext, layer: string): number => Math.max(...COLUMNS.map(([v]) => when(c, pressed[layer][v])));
  k.mover('says house', { solid: false, castShadow: false, motion: (_t, q, a, c) => { a.identity(); q.set(0, when(c, HOUSE) > NEVER && LAYERS.some((l) => housed(c, last(c, l)) > 0.5) ? 0.05 : -400, 0); }, build: () => { k.sign({ ...o, text: 'HOUSE', font: 'display', fg: '#ffffff', glow: 1.3 }); } });
}
