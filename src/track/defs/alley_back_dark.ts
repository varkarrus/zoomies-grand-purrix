// Unplugged, part 1: the power cut. The front paints its street full of neon; this kit takes the same calls and leaves everything switched off, until the leader begins the
// last lap and the lights come back one street at a time. Whatever burns with a flame does not mind.
import type { DeepPartial, Hex, LightData, MatSpec, MotionContext, StyleSpec, SurfSpec, SurfType, V3 } from '../../core/types.ts';
import { TrackKit } from '../kit.ts';
import type { Rot } from '../kit.ts';
import { SKYLINE } from './alley_signs.ts';

/** Seconds of the last lap until the whole town has light again: a little less than the leader needs, so that it comes on in front of him. */
const DAWN = 27;
/** The districts in the order in which one gets there: u0, u1, v0, v1 on the map, then the share of DAWN at which the power reaches its corner, and how much later it gets to the far end along u and along v. The first that fits counts. */
const GRID: [number, number, number, number, number, number, number][] = [
  [-15, 40, -135, -67, 0.01, 0, 0], [-260, 40, -200, -96, 0.18, -0.14, 0], [-260, -76, -96, 29, 0.24, 0, 0], [-76, 84, -26, 26, 0.36, 0.12, 0], [84, 186, -30, 29, 0.5, 0.06, 0],
  [186, 320, -70, 79, 0.58, 0, 0.1], [26, 320, 29, 140, 0.84, -0.13, 0], [-80, 30, 26, 140, 0.86, 0, 0], [-80, 130, -67, -26, 0.92, 0, 0],
];
/** At which share of DAWN the light comes back at a place on the map. */
export function dawn(u: number, v: number): number { const g = GRID.find(([a, b, c, d]) => u >= a && u <= b && v >= c && v <= d); return g ? g[4] + (g[5] * (u - g[0])) / (g[1] - g[0]) + (g[6] * (v - g[2])) / (g[3] - g[2]) : 0.95; }
/** Whether there is power at a place. It stutters before it stays. */
export function power(share: number, t: number, c: MotionContext): boolean { const x = c.finalT - share * DAWN; return c.finalT >= 0 && x > 0 && (x > 1.1 || Math.sin(t * 31 + share * 90) + Math.sin(t * 17) > 0.2); }

const f = (x: number): string => x.toFixed(3);
/** The same for the shaders: `lampOn` = 0 without, 1 with power. A wall belongs to the street it looks at. */
const POWER = `float lampOn = 0.; if (uWear.x > 0.) { vec3 lampP = wpos + n*4.; float lampU = -lampP.x, lampV = lampP.z, lampT = .95; ${GRID.map(([a, b, c, d, s, du, dv], i) => `${i ? 'else ' : ''}if (lampU > ${f(a)} && lampU < ${f(b)} && lampV > ${f(c)} && lampV < ${f(d)}) lampT = ${f(s)} + ${f(du / (b - a))}*(lampU - ${f(a)}) + ${f(dv / (d - c))}*(lampV - ${f(c)});`).join(' ')}
  float lampX = uWear.x - lampT; lampOn = lampX <= 0. ? 0. : lampX > .04 ? 1. : step(.45, hash21(vec2(floor(time*13.), floor(lampT*25.)))); }`;

/** What needs no plug: flames, paper lanterns with a candle inside, headlamps, and what is only pale paint. */
const FLAMES = /^(fire|ember|flame|candle\w*|p-st-lantern|taxiLamp|beam|p-st-swing|p-home-\w*|vapour|steam|gullet|broth|spark2?)$/;
type Paint = MatSpec & { surf?: SurfType | SurfSpec };

export interface Lit { at: V3; rot: V3; o: Omit<Parameters<TrackKit['sign']>[0], 'at' | 'rot'> }

/** The kit with the mains switched off. */
export class DarkKit extends TrackKit {
  /** Signs that will light up again, by street. */
  readonly lit = new Map<number, Lit[]>(); private aboard = false;
  /** Writing that would tell people the wrong thing tonight: what it says instead, or '' for "take it down". */
  readonly says: Record<string, string>;
  constructor(info: ConstructorParameters<typeof TrackKit>[0], style: DeepPartial<StyleSpec>, says: Record<string, string>) { super(info, style); this.says = says; }

  override mat(name: string, spec: Paint): string {
    if (FLAMES.test(name)) return super.mat(name, spec);
    const g = spec.glsl ?? ''; let after = '';
    if (spec.shade === 'glow') after = 'albedo = mix((albedo*.09 + dot(albedo, vec3(.33))*vec3(.05, .07, .14)), albedo, lampOn);';
    else if (g.includes('float pane =')) after = `float home = step(.93, hash21(floor(vec2(uv.x, -uv.y)*vec2(4., 3.)) + floor(vec2(wpos.x + wpos.z, wpos.y)*.021)))*(.8 + .2*sin(time*7. + wpos.x)); emissive = mix(emissive*vec3(.75, .42, .16)*home, emissive, lampOn); albedo = mix(albedo*mix(1., mix(.16, 1., home), pane), albedo, lampOn);`;
    else if (/vec3 lit = /.test(g)) after = 'emissive = mix(dot(emissive, vec3(.34))*vec3(.62, .5, .42)*.55, emissive, lampOn);'; // wet streets: the reflections of lanterns, not of neon
    else if (g || spec.emissive) after = `emissive *= mix(${spec.tex || spec.surf ? '.45' : '.14'}, 1., lampOn);${g.includes('albedo = c') ? ' albedo *= mix(.35, 1., lampOn);' : ''}`;
    return super.mat(name, after ? { ...spec, glsl: `${g} ${POWER} ${after}` } : spec);
  }

  override mover(name: string, o: Parameters<TrackKit['mover']>[1]): number { return super.mover(name, { ...o, build: () => { const was = this.aboard; this.aboard = true; try { o.build(); } finally { this.aboard = was; } } }); }

  /** Lamps of the front burn again on the last lap; those with a flame always do. */
  override light(at: V3, color: Hex, o: { intensity?: number; radius?: number; flicker?: LightData['flicker']; look?: string } = {}): this { return super.light(at, color, { ...o, ...(o.look === undefined ? { look: 'lit' } : o.look === 'any' ? { look: undefined } : {}) }); }
  /** A candle, a lantern: burns in the dark, and a little less when nobody needs it. */
  flame(at: V3, o: { radius?: number; intensity?: number; color?: Hex } = {}): this { return this.light(at, o.color ?? '#ffa24d', { radius: o.radius ?? 26, intensity: o.intensity ?? 1.3, flicker: 'candle', look: 'any' }); }

  override sign(o: Parameters<TrackKit['sign']>[0]): this {
    const flat = !this.aboard && Array.isArray(o.rot) && o.rot[0] === -90, text = o.text !== undefined && o.text in this.says ? this.says[o.text] : o.text; if (text === '' || (!text && /arrow|chevrons/.test(o.icon ?? ''))) return this; // arrows for the other direction
    const s = { ...o, ...(text === undefined ? {} : { text }), ...(flat ? { rot: [-90, (o.rot as V3)[1] + 180, (o.rot as V3)[2]] as V3 } : {}) }; if (!o.glow) return super.sign(s);
    if (!this.aboard) { const h = this.place3(o.at, s.rot), w = Math.round(dawn(-(h.at[0] + 4 * h.out[0]), h.at[2] + 4 * h.out[2]) * 14) / 14, { at: _a, rot: _r, ...r } = s, L = this.lit.get(w) ?? []; L.push({ at: [h.at[0] + h.out[0] * 0.07, h.at[1] + h.out[1] * 0.07, h.at[2] + h.out[2] * 0.07], rot: h.rot, o: { ...r, text: o.text } }); this.lit.set(w, L); }
    return super.sign({ ...s, glow: 0, fg: dim(s.fg), ...(s.border ? { border: dim(s.border) } : {}) });
  }
  /** Mugs, clocks and plates show their faces to whoever comes along, and that is from the other side now. */
  override knock(kind: string, at: V3, o: { rot?: number; scale?: number; color?: Hex } = {}): this { if (Math.abs(at[0] + 80.8) < 2.4 && Math.abs(at[2] - 97.3) < 2) return this; /* two tins fewer at the foot of the stairs: a boost pad lies there */ return super.knock(kind, at, { ...o, rot: (o.rot ?? 0) + 180 }); }
  /** Signs of our own: exactly as written, for this direction. */
  own(o: Parameters<TrackKit['sign']>[0]): this { return super.sign(o); }
  /** Where a sign ends up in the world, how it is turned, and which way it looks. */
  private place3(at: V3, rot: Rot | undefined): { at: V3; rot: V3; out: V3 } {
    let a: V3 = [0, 0, 0], b: V3 = a, c: V3 = a; const w = this.toWorld(at), sub = (p: V3): V3 => { const l = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]) || 1; return [(p[0] - w[0]) / l, (p[1] - w[1]) / l, (p[2] - w[2]) / l]; };
    this.group({ at, rot }, () => { a = sub(this.toWorld([1, 0, 0])); b = sub(this.toWorld([0, 1, 0])); c = sub(this.toWorld([0, 0, 1])); });
    const D = 180 / Math.PI, x = Math.asin(Math.max(-1, Math.min(1, -c[1]))); return { at: w, out: c, rot: Math.abs(c[1]) > 0.9999 ? [x * D, Math.atan2(-a[2], a[0]) * D, 0] : [x * D, Math.atan2(c[0], c[2]) * D, Math.atan2(a[1], b[1]) * D] }; // yaw, pitch, roll, as the kit reads them
  }
  /** Hangs up every sign once more, lit, a hair in front of the dark one; call last. */
  relight(): this {
    for (const [share, L] of this.lit) super.mover(`lit ${share}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(0, power(share, t, c) ? 0 : -900, 0); q.identity(); }, build: () => { for (const s of L) super.sign({ at: s.at, rot: s.rot, ...s.o }); } }); return this;
  }
}
/** A tube without current. */
const dim = (c: Hex): Hex => `#${[1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.36 + [58, 64, 92][k] * 0.6).toString(16).padStart(2, '0')).join('')}`;

const MOON: V3 = [-1, 0.27, 0.01];
/** The front's evening, for the last lap. */
const NEON = {
  sky: { top: '#150b34', mid: '#5a2a7c', bottom: '#2a1748', stars: { amount: 0 }, clouds: { color: '#4a2a78', shadow: '#1d1040', amount: 0.42 }, disc: { dir: MOON, size: 0.15, color: '#ffd98a', glow: 0.6 } }, fog: { color: '#43246b', near: 60, far: 460, max: 0.8 },
  sun: { dir: [0.35, 0.8, -0.5], color: '#a8b8ff', intensity: 0.42, shadow: '#2a1a5c', shadowStrength: 0.5 }, ambient: { sky: '#8f78e0', ground: '#ff6fa8', intensity: 0.6 }, shade: { rimColor: '#ff9adf' }, ink: { color: '#130a28' }, bloom: { strength: 0.85 }, grade: { saturation: 1.15 },
} satisfies DeepPartial<StyleSpec>;
/** Midnight without neon: for the first time in years there are stars over the alley, and the moon has to do the work of nine hundred signs. */
export const OUTAGE = {
  sky: { top: '#050a26', mid: '#17306a', bottom: '#33508c', stars: { amount: 1, twinkle: 0.8 }, clouds: { color: '#3d568f', shadow: '#101c44', amount: 0.12, style: 'streaks' }, disc: { dir: MOON, size: 0.15, color: '#fff2cf', glow: 0.9, kind: 'cateye' },
    // the skyline is only an outline, with a candle here and there; the searchlights are off
    glsl: SKYLINE.replace('float an = ', 'float px = uWear.x; float an = ').replace('*step(0., y)*.4;', '*step(0., y)*.4*px;').replace('c = mix(c, wall, step(y, h));', 'c = mix(c, mix(vec3(.028, .045, .13)*(1.35 - .3*f) + vec3(1., .6, .25)*step(.988, q)*step(.18, fract(g.x))*step(fract(g.x), .82)*step(.34, fract(g.y))*.5, wall, px), step(y, h));') },
  fog: { color: '#22386f', near: 70, far: 520, max: 0.72 }, sun: { dir: [-0.62, 0.62, 0.3], color: '#b9ccff', intensity: 0.8, shadow: '#141b4c', shadowStrength: 0.62 }, ambient: { sky: '#6f8ae0', ground: '#d99a6a', intensity: 0.52 },
  shade: { rim: 0.5, rimColor: '#a8c4ff', hatchStrength: 0.16 }, ink: { color: '#0a0d24', glow: 0.12 }, bloom: { strength: 0.8, threshold: 0.9, radius: 0.8 }, grade: { exposure: 1.12, contrast: 1.06, saturation: 1.1, vignette: 0.3, paper: 0.2, chroma: 0.05 },
  ambientFx: [{ kind: 'fireflies', amount: 0.25, color: '#ffc46a' }], looks: { lit: NEON }, wear: (c) => ['', 'lit', c.finalT < 0 ? 0 : Math.min(1, c.finalT / DAWN)],
} satisfies DeepPartial<StyleSpec>;
